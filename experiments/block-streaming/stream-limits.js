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

// Pair one geometry request with one material. A failing read must cancel
// an upload waiting for a frame before we drain the two operations.
export async function loadPair(signal, geometry, material) {
  const group = new AbortController();
  const request = AbortSignal.any([signal, group.signal]);
  const jobs = [geometry(request), material(request)];
  try {
    await Promise.all(jobs);
  } catch (error) {
    group.abort(error);
    await Promise.allSettled(jobs);
    throw error;
  }
}

// The local Vite server sends identity-encoded 206 responses. Hold slots
// through the body, including when an evicted asset is still draining.
export function rangePool(slots, read = fetch) {
  const requests = queue();
  return async (url, init) => {
    const { signal } = init;
    signal?.throwIfAborted();
    if (slots) slots--;
    else await requests.wait(signal);
    const timeout = deadline(signal);
    try {
      signal?.throwIfAborted();
      const response = await read(url, { ...init, signal: timeout });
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
