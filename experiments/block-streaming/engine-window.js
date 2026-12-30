// Optional entry for forks with the block scheduler. The npm GLB preview
// never imports this module or the separately bundled engine.
export * from './infinity.js';
import {
  createBlockStream, updateBlockStream, confirmBlockFrame, retryBlockLoads, disposeBlockStream,
} from '@babylonjs/lite';
import { column, row, SIZE } from './window.js';
import { buildAllowance, buildSlots, deadline, inTurn, nextTask, rangePool } from './stream-limits.js';

function queryTiles(lookup, { min, max }, emit) {
  // The engine stages a placement with the candidate that admitted it.
  const asked = performance.now();
  function candidate(tile) {
    const { x, z, box, key, id, gpuBytes, copyBytes = 0 } = tile;
    const bounds = { min: [x, 0, z], max: [x + (box[2] - box[0]), 0, z + (box[3] - box[1])] };
    return emit({ key, source: id, bounds, sourceBytes: gpuBytes - copyBytes, placementBytes: copyBytes, data: { tile, asked } });
  }
  if (lookup.query) {
    const tiles = lookup.query((min[0] + max[0]) / 2, (min[2] + max[2]) / 2, (max[0] - min[0]) / 2, (max[2] - min[2]) / 2);
    for (const tile of tiles) if (!candidate(tile)) return;
  } else {
    // Include both sides of exact grid seams.
    for (let j = row(min[2]) - 1; j <= row(max[2]); j++) {
      for (let i = column(min[0]) - 1; i <= column(max[0]); i++) {
        if (!candidate(lookup(i, j))) return;
      }
    }
  }
}

export function engineWindow(engine, city, lookup, budgetBytes, predict, adaptive, onLoad) {
  const active = new Map(), loading = new Map();
  const stats = { loaded: 0, released: 0, budgetBytes, retainedCopyBytes: 0, reservedBytes: 0, deferred: 0 };
  const pacing = { limitedFrames: 0, queuedUploads: 0 };
  const builds = buildSlots(), bootstrap = rangePool(6), refine = rangePool(6, fetch, 'low');
  let view;
  const stream = createBlockStream(engine, {
    budgetBytes, maxViews: 1, maxCandidates: 96, maxPlacements: 24,
    maxSourcesLoading: 3, maxPlacementsLoading: 6, useSpareUploadBudget: true,
    warmDistance: 16, retainDistance: 56, maxPredictions: predict ? 5 : 0,
    leadSeconds: 1, maxLeadDistance: SIZE,
    query: ({ search }, emit) => queryTiles(lookup, search, emit),
    async prepare({ data: { tile } }, signal, upload) {
      const start = performance.now();
      loading.set(tile.id, { tile });
      try {
        const source = await city.prepare(tile, signal, {
          deadline, builds, jobs: 4, schedule: inTurn(async (...args) => { await nextTask(); return upload(...args); }),
          ranges(part) {
            let read = bootstrap;
            // Only fully pinned files can use the larger range without reading fine pages.
            const initialRangeBytes = part.exact || part.pages === 1 ? 2 * 1024 * 1024 : 128 * 1024;
            return { initialRangeBytes, fetch: async (url, init) => {
              const response = await read(url, init);
              await nextTask();
              return response;
            }, ready() { read = refine; } };
          },
        });
        return { source, start };
      } finally { loading.delete(tile.id); }
    },
    async stage({ data: { tile, asked } }, prepared, signal) {
      // Time a copy from when it joined the download, or from when that began if later.
      const start = Math.max(asked, prepared.start);
      loading.set(tile.key, { tile });
      try {
        const asset = await prepared.source.instantiate(tile, signal);
        return { tile, asset, start };
      } finally { loading.delete(tile.key); }
    },
    show(placement) {
      const { tile, asset, start } = placement;
      asset.place(0, 0);
      active.set(tile.key, placement);
      stats.loaded++;
      onLoad(performance.now() - start, tile.id);
    },
    remove({ tile, asset }) {
      if (active.delete(tile.key)) stats.released++;
      asset.dispose();
    },
    release: ({ source }) => source.dispose(),
    onError(error, { source }) {
      console.warn('Block load failed', source, error);
    },
  });
  const counts = stream.stats;
  // The engine retires failed sources and individual copies independently.
  const failed = { get size() { return counts.failed; } };
  const pending = { get size() { return counts.loading; }, values: () => loading.values() };
  return {
    stats, active, failed, pending,
    get pacing() { return { ...pacing }; },
    get missingVisible() { return counts.missingVisible; },
    move(x, z, { across, ahead }, jump) {
      // A click and a held key can both move the camera before the next update.
      view = { id: 'camera', focus: [x, 0, z], jump: jump || view?.jump,
        bounds: { min: [x - across, 0, z - ahead], max: [x + across, 0, z + ahead] } };
    },
    update(nowMs, intervalMs, renderMs) {
      // All additions await their build slot, so callbacks resume only
      // after reconciliation has cancelled obsolete placements.
      builds.frame(0);
      updateBlockStream(stream, [view], { nowMs, intervalMs: adaptive ? intervalMs : null, renderMs: adaptive ? renderMs : null });
      view.jump = false;
      builds.frame(buildAllowance(counts));
      if (counts.limited) pacing.limitedFrames++;
      pacing.queuedUploads = counts.queuedUploads;
      if (counts.truncated) throw new Error('City query exceeded its candidate limit');
    },
    confirm() {
      confirmBlockFrame(stream);
      stats.reservedBytes = counts.reservedBytes;
      stats.retainedCopyBytes = counts.retainedCopyBytes;
      stats.deferred = counts.deferredVisible;
    },
    retry() { retryBlockLoads(stream); },
    stop() { disposeBlockStream(stream).catch(console.error); },
  };
}
