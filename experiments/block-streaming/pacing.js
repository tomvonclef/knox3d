import { MiB } from './budget.js';

// Let regular 60 Hz frames use both download slots. After a slow frame,
// leave room for rendering and spread large texture writes across frames.
const LIMITED_BYTES = 2 * MiB;

export function createPacing() {
  const queue = new Set();
  let recovery = 0, used = 0, limitedFrames = 0, delayedUploads = 0;

  function admit(bytes) {
    // Mip chains are indivisible. Even an oversized sheet gets a turn.
    if (recovery && used && used + bytes > LIMITED_BYTES) return false;
    used += bytes;
    return true;
  }

  return {
    get maxLoads() { return recovery ? 1 : 2; },
    get stats() {
      return { maxLoads: this.maxLoads, uploadBytes: used, uploadBudgetBytes: recovery ? LIMITED_BYTES : null,
        queuedUploads: queue.size, delayedUploads, limitedFrames };
    },
    // Hidden tabs may stop getting frames while downloads keep running.
    resume() {
      if (!recovery) return;
      recovery = 0;
      for (const item of queue) {
        used += item.bytes;
        item.finish();
      }
      this.onRecovery?.();
    },
    frame(dtMs, renderMs) {
      used = 0;
      if (dtMs > 22 || renderMs > 12) recovery = 8;
      else if (!recovery) return;
      else if (recovery === 1) return this.resume();
      else recovery--;
      limitedFrames++;
      for (const item of queue) {
        if (!admit(item.bytes)) break;
        item.finish();
      }
    },
    async upload(bytes, signal) {
      signal.throwIfAborted();
      if (!queue.size && admit(bytes)) return;
      delayedUploads++;
      return new Promise((resolve, reject) => {
        const item = { bytes, finish };
        function finish() {
          queue.delete(item);
          signal.removeEventListener('abort', finish);
          if (signal.aborted) reject(signal.reason);
          else resolve();
        }
        queue.add(item);
        signal.addEventListener('abort', finish);
      });
    },
  };
}
