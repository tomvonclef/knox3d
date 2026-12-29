// One entry per source block in this scene. A cancelled placement may still
// be waiting for the same download as a surviving neighbour.
export function sharedBlocks(prepare) {
  const sources = new Map();
  return async (tile, signal, onInstantiate) => {
    signal.throwIfAborted();
    const { id } = tile;
    let entry = sources.get(id);
    if (!entry) {
      const controller = new AbortController();
      entry = { controller, users: 0, instances: 0, ready: prepare(tile, controller.signal) };
      sources.set(id, entry);
    }
    entry.users++;
    let released = false, placing = false, remove;
    function release() {
      if (released) return;
      released = true;
      remove?.();
      if (placing) entry.instances--;
      if (--entry.users) return;
      sources.delete(id);
      if (entry.source) entry.source.dispose();
      else entry.controller.abort();
    }
    signal.addEventListener('abort', release, { once: true });
    try {
      const source = await entry.ready;
      // A non-cancellable decode can finish after the last waiter left.
      if (!entry.source) {
        entry.source = source;
        if (!entry.users) source.dispose();
      }
      signal.throwIfAborted();
      signal.removeEventListener('abort', release);
      // From here even a cancelled build can grow the renderer's buffers.
      placing = true;
      entry.instances++;
      onInstantiate?.(entry.instances);
      const copy = await source.instantiate(tile);
      remove = copy.dispose;
      copy.dispose = release;
      signal.throwIfAborted();
      return copy;
    } catch (error) {
      signal.removeEventListener('abort', release);
      release();
      throw error;
    }
  };
}
