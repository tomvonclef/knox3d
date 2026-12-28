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

// Distances are to the nearest edge, in metres. The wider retention band
// prevents small movements near a loading threshold from churning assets.
export function nearby(lookup, x, z) {
  const tiles = [];
  for (let j = row(z) - 1; j <= row(z) + 1; j++) {
    for (let i = column(x) - 1; i <= column(x) + 1; i++) {
      const tile = lookup(i, j);
      if (!tile) continue;
      const distance = Math.hypot(Math.max(tile.x - x, 0, x - tile.x - SIZE),
        Math.max(tile.z - z, 0, z - tile.z - SIZE));
      if (distance < 248) tiles.push({ ...tile, distance });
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
      if (!request.signal.aborted) failed.set(key, error);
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
    move(x, z) {
      const tiles = nearby(lookup, x, z);
      retained = new Set(tiles.map(t => t.key));
      wanted = tiles.filter(t => t.distance < 192);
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
