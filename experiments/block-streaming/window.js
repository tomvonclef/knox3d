// The downtown GLBs form a regular 4 × 4 grid. In repeat mode the address
// stays unique even when the same source file is used kilometres away.
export const SIZE = 256, WEST = -512, NORTH = -640, SIDE = 4;
const wrap = n => ((n % SIDE) + SIDE) % SIDE;
const key = (i, j) => i + ',' + j;
export const column = x => Math.floor((x - WEST) / SIZE);
export const row = z => Math.floor((z - NORTH) / SIZE);

export function downtown(blocks, repeat) {
  const tiles = new Map(blocks.map(block => {
    const [x, z] = block.box;
    return [key(column(x), row(z)), block];
  }));
  return (i, j) => {
    const block = tiles.get(key(repeat ? wrap(i) : i, repeat ? wrap(j) : j));
    if (!block) return;
    const x = WEST + i * SIZE, z = NORTH + j * SIZE;
    return { ...block, key: key(i, j), x, z, dx: x - block.box[0], dz: z - block.box[1] };
  };
}

// Project the top corners onto y = -5 (lowest downtown ground). Limit the
// half-width to one block so even a target at a seam fits the 3 × 3 window.
export const TILT = .7, TARGET = 30;
export function footprint(height, aspect) {
  const drop = height + TARGET + 5;
  const width = drop * Math.hypot(1, TILT) * aspect;
  const t = Math.min(Math.tan(.75 / 2), SIZE / (width + SIZE * TILT));
  return {
    fov: 2 * Math.atan(t),
    across: width * t / (1 - TILT * t),
    ahead: drop * (TILT + t) / (1 - TILT * t) - height * TILT,
  };
}

// Preload by nearest edge, plus any ground in view. The wider retention
// band prevents small movements near a loading threshold from churning assets.
export function nearby(lookup, x, z, view) {
  const tiles = [];
  for (let j = row(z) - 1; j <= row(z) + 1; j++) {
    for (let i = column(x) - 1; i <= column(x) + 1; i++) {
      const tile = lookup(i, j);
      if (!tile) continue;
      const dx = Math.max(tile.x - x, 0, x - tile.x - SIZE);
      const dz = Math.max(tile.z - z, 0, z - tile.z - SIZE);
      const distance = Math.hypot(dx, dz);
      // Keep the same 56 m buffer around the view as around the preload circle.
      const margin = view ? Math.max(dx - view.across, dz - view.ahead) : Infinity;
      if (margin < 56 || distance < 248) tiles.push({ ...tile, distance, needed: margin <= 0 || distance < 192 });
    }
  }
  return tiles.sort((a, b) => a.distance - b.distance);
}

// A request occupies a slot until it settles, even after abort(). A decoder
// already uploading to the GPU can finish late and must still release its work.
export function blockWindow(lookup, load) {
  const active = new Map(), pending = new Map(), failed = new Map();
  let wanted = [], retained = new Set();
  const stats = { loaded: 0, released: 0 };
  function release(asset) {
    asset.dispose();
    stats.released++;
  }
  async function start(tile) {
    const { key } = tile, request = new AbortController();
    pending.set(key, { tile, request });
    try {
      const asset = await load(tile, request.signal);
      stats.loaded++;
      if (request.signal.aborted || !retained.has(key)) release(asset);
      else active.set(key, { tile, asset });
    } catch (error) {
      if (!request.signal.aborted) failed.set(key, tile.id + ' · ' + error.message);
    } finally {
      pending.delete(key);
      pump();
    }
  }
  function pump() {
    for (const tile of wanted) {
      if (pending.size >= 2) break;
      const { key } = tile;
      if (!active.has(key) && !pending.has(key) && !failed.has(key)) start(tile);
    }
  }
  return {
    active, pending, failed, stats,
    retry() { failed.clear(); pump(); },
    stop() {
      wanted = [];
      for (const { request } of pending.values()) request.abort();
    },
    move(x, z, view) {
      const tiles = nearby(lookup, x, z, view);
      retained = new Set(tiles.map(t => t.key));
      wanted = tiles.filter(t => t.needed);
      for (const [key, { asset }] of active) {
        if (retained.has(key)) continue;
        active.delete(key);
        release(asset);
      }
      for (const [key, { request }] of pending) if (!retained.has(key)) request.abort();
      for (const key of failed.keys()) if (!retained.has(key)) failed.delete(key);
      pump();
    },
  };
}
