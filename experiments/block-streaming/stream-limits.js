// Waiters own no timer or network slot. Unlink them on cancellation even if
// the next animation frame or a previous transfer never completes.
function queue() {
  const waiting = new Set();
  return {
    wait(signal) {
      signal?.throwIfAborted();
      return new Promise((resolve, reject) => {
        function resume() {
          waiting.delete(resume);
          signal?.removeEventListener('abort', resume);
          if (signal?.aborted) reject(signal.reason);
          else resolve();
        }
        waiting.add(resume);
        signal?.addEventListener('abort', resume, { once: true });
      });
    },
    next() {
      const first = waiting.values().next().value;
      first?.();
      return !!first;
    },
  };
}

// A jump can expose several dozen new asset/material pairs. Only raise
// the limit while there is admitted visible work, and yield on slow frames.
export function buildAllowance({ limited, missingVisible, deferredVisible }) {
  if (limited) return 1;
  return missingVisible > deferredVisible ? 8 : 5;
}

export function buildSlots() {
  const builds = queue();
  let remaining = 0;
  return {
    frame(count) {
      remaining = count;
      while (remaining && builds.next()) remaining--;
    },
    take(signal) {
      signal.throwIfAborted();
      if (!remaining) return builds.wait(signal);
      remaining--;
    },
    refund() {
      if (!builds.next()) remaining++;
    },
  };
}

export const deadline = signal => signal ? AbortSignal.any([signal, AbortSignal.timeout(60000)]) : AbortSignal.timeout(60000);

// Start jobs in order, up to the limit at once. A failing read must cancel an
// upload waiting for a frame. Settle only after every started job has stopped.
export async function loadAll(signal, limit, jobs) {
  const group = new AbortController();
  const request = AbortSignal.any([signal, group.signal]);
  const queued = jobs.values();
  async function work() {
    for (const job of queued) {
      request.throwIfAborted();
      await job(request);
    }
  }
  const running = Array.from({ length: Math.min(limit, jobs.length) }, work);
  try {
    await Promise.all(running);
  } catch (error) {
    group.abort(error);
    await Promise.allSettled(running);
    throw error;
  }
}

// The engine accepts one pending upload per source. Hold the others here. When
// a load is cancelled each one still runs and rejects, without needing a frame.
export function inTurn(run) {
  let last = Promise.resolve();
  return (...args) => {
    const next = last.then(() => run(...args));
    last = next.catch(() => {});
    return next;
  };
}

// Parsing, decoding and uploading share the main thread with rendering. Hand over
// one download per task so that frames can run in between. Don't wait for the page
// to fall idle: while a game loop is running, Firefox then drops frames or stalls.
// Safari has no postTask and delays chained timers by several milliseconds each.
export const nextTask = inTurn(() => globalThis.scheduler?.postTask ? scheduler.postTask(() => {}) :
  new Promise(resolve => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => { port1.close(); resolve(); };
    port2.postMessage(null);
  }));

// The local Vite server sends identity-encoded 206 responses. Hold slots
// through the body, including when an evicted asset is still draining.
// Browsers open at most six connections to an HTTP/1.1 server. The priority
// decides which request takes the next free one.
export function rangePool(slots, read = fetch, priority = 'auto') {
  const requests = queue();
  return async (url, init) => {
    const { signal } = init;
    signal?.throwIfAborted();
    if (slots) slots--;
    else await requests.wait(signal);
    const timeout = deadline(signal);
    try {
      signal?.throwIfAborted();
      const response = await read(url, { ...init, priority, signal: timeout });
      if (!response.ok) {
        // MeshLoD uses the status to decide whether a retry can help.
        await response.body?.cancel();
        return new Response(null, { status: response.status });
      }
      const length = Number(response.headers.get('content-length'));
      if (response.status !== 206 || !Number.isSafeInteger(length) || length <= 0 || length > 4 * 1024 * 1024 ||
          !['identity', null].includes(response.headers.get('content-encoding'))) {
        await response.body?.cancel();
        throw new Error('Expected a bounded city range response from ' + url);
      }
      // Let the browser back the blob. MeshLoD performs the only conversion
      // to an ArrayBuffer and validates the range, length and page checksum.
      const body = await response.blob();
      return new Response(body, { status: response.status, headers: response.headers });
    } catch (error) {
      // A body read may report AbortError for an expired attempt. Preserve
      // TimeoutError so the MeshLoD retry policy can distinguish the two.
      timeout.throwIfAborted();
      throw error;
    } finally {
      if (!requests.next()) slots++;
    }
  };
}
