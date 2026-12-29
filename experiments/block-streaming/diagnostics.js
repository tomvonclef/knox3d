const thresholdMs = 33, limit = 120;

function append(items, item) {
  if (items.length === limit) items.shift();
  items.push(item);
}

// Capture only slow intervals. The render that could have held up this
// callback belongs to the previous frame. Queue completion also includes
// browser scheduling delay, so it cannot measure GPU execution time.
export function createDiagnostics(queue, sample) {
  const events = [], tasks = [];
  let previous, bytes, textures, size, renderMs, loads;
  let total = 0, probing = false, lastProbe = -Infinity;
  async function probe(event) {
    if (!queue?.onSubmittedWorkDone || probing || event.now - lastProbe < 250) return;
    lastProbe = event.now;
    probing = true;
    const start = performance.now();
    try {
      await queue.onSubmittedWorkDone();
      event.queueDrainMs = performance.now() - start;
    } catch {
      // A lost device is handled by the renderer.
    } finally {
      probing = false;
    }
  }
  return {
    get total() { return total; },
    reset() { previous = loads = undefined; },
    loaded(ms, id) { (loads ??= []).push({ id, ms }); },
    rendered(ms) { renderMs = ms; },
    longTask({ startTime, duration }) { append(tasks, { startTime, duration }); },
    frame(now, bufferBytes, textureCount, textureBytes) {
      const ms = now - previous;
      if (ms > thresholdMs) {
        const event = {
          now, ms, renderMs, callbackDelayMs: performance.now() - now, queueDrainMs: null,
          loads: loads ?? [], ...sample?.(), bufferBytes, textures: textureCount,
          bufferDeltaBytes: bytes == null || bufferBytes == null ? null : bufferBytes - bytes,
          textureDeltaBytes: size == null || textureBytes == null ? null : textureBytes - size,
          textureDelta: textures == null || textureCount == null ? null : textureCount - textures,
        };
        total++;
        append(events, event);
        void probe(event);
      }
      previous = now;
      bytes = bufferBytes;
      textures = textureCount;
      size = textureBytes;
      loads = undefined;
      return ms;
    },
    // PerformanceObserver can deliver a task after the delayed callback.
    // Match it at export time using the same clock as requestAnimationFrame.
    diagnostics() {
      return { thresholdMs, total, events: events.map(event => ({
        ...event,
        longTasks: tasks.filter(({ startTime, duration }) =>
          startTime < event.now + event.callbackDelayMs && startTime + duration > event.now - event.ms),
      })) };
    },
  };
}
