// The downtown GLBs form a regular 4 × 4 grid. In repeat mode the address
// stays unique even when the same source file is used kilometres away.
export const SIZE = 256, WEST = -512, NORTH = -640, SIDE = 4;
// Reflect every other copy so each of its four edges meets the same
// surveyed height profile, including west and north of the original.
export function repeatAxis(i, side = SIDE) {
  const copy = Math.floor(i / side), local = i - copy * side;
  return copy % 2 ? [side - 1 - local, -1] : [local, 1];
}
const key = (i, j) => i + ',' + j;
export const column = x => Math.floor((x - WEST) / SIZE);
export const row = z => Math.floor((z - NORTH) / SIZE);

export function downtown(blocks, repeat) {
  const tiles = new Map(blocks.map(block => {
    const [x, z] = block.box;
    return [key(column(x), row(z)), block];
  }));
  return (i, j) => {
    const [u, sx] = repeat ? repeatAxis(i) : [i, 1];
    const [v, sz] = repeat ? repeatAxis(j) : [j, 1];
    const block = tiles.get(key(u, v));
    if (!block) return;
    const x = WEST + i * SIZE, z = NORTH + j * SIZE;
    const [left, top, right, bottom] = block.box;
    const dx = x - (sx > 0 ? left : -right), dz = z - (sz > 0 ? top : -bottom);
    return { ...block, key: key(i, j), x, z, dx, dz, sx, sz };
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
    eyeY: height + TARGET, eyeZ: height * TILT,
    top: (TILT + t) / (1 - TILT * t), bottom: (TILT - t) / (1 + TILT * t),
    side: Math.hypot(1, TILT) * aspect * t / (1 - TILT * t),
  };
}

// Project the part's actual vertical range, including roofs and ground
// below the survey. Keep a 24 m lead for page selection before entry.
export function maySeePart({ boundsMin: lo, boundsMax: hi }, tile, view, x, z) {
  const sx = tile.sx ?? 1, sz = tile.sz ?? 1;
  const u = (x - tile.dx) * sx, v = z - tile.dz + view.eyeZ;
  const far = Math.max(0, view.eyeY - lo[1]), near = Math.max(0, view.eyeY - hi[1]);
  const across = far * view.side + 24;
  const north = sz > 0 ? lo[2] : -hi[2], south = sz > 0 ? hi[2] : -lo[2];
  return !(hi[0] < u - across || lo[0] > u + across ||
    south < v - far * view.top - 24 || north > v - near * view.bottom + 24);
}

// Look one second ahead, limited to a single block. A jump between addresses
// or a pause is not a usable velocity sample.
export function forecast(dx, dz, ms) {
  const distance = Math.hypot(dx, dz);
  if (!distance || distance > 64 || !(ms > 0 && ms <= 200)) return;
  const scale = Math.min(1000 / ms, SIZE / distance);
  return { dx: dx * scale, dz: dz * scale };
}

function candidates(lookup, x, z, view, lead) {
  const u = x + (lead?.dx || 0), v = z + (lead?.dz || 0);
  if (lookup.query) {
    const across = Math.max(192, view?.across || 0) + 56;
    const ahead = Math.max(192, view?.ahead || 0) + 56;
    return lookup.query((x + u) / 2, (z + v) / 2, across + Math.abs(u - x) / 2, ahead + Math.abs(v - z) / 2);
  }
  const tiles = [];
  for (let j = row(Math.min(z, v)) - 1; j <= row(Math.max(z, v)) + 1; j++) {
    for (let i = column(Math.min(x, u)) - 1; i <= column(Math.max(x, u)) + 1; i++) {
      const tile = lookup(i, j);
      if (tile) tiles.push(tile);
    }
  }
  return tiles;
}

// Clip the motion segment against a block expanded by the view. On a
// diagonal the corner of the view can cross a block and leave it within a
// second, so testing only the endpoint misses some arrivals.
function entryTime(x, z, lead, view, west, north, east, south) {
  const { dx, dz } = lead;
  const left = west - view.across - x, right = east + view.across - x;
  const top = north - view.ahead - z, bottom = south + view.ahead - z;
  if ((!dx && (left > 0 || right < 0)) || (!dz && (top > 0 || bottom < 0))) return Infinity;
  const enter = Math.max(0, dx ? (dx > 0 ? left : right) / dx : 0, dz ? (dz > 0 ? top : bottom) / dz : 0);
  const exit = Math.min(1, dx ? (dx > 0 ? right : left) / dx : 1, dz ? (dz > 0 ? bottom : top) / dz : 1);
  return enter <= exit ? enter : Infinity;
}

// Current view first, then nearby blocks, predicted arrivals and finally
// the 56 m retention band. Distances are to each block's nearest edge.
export function nearby(lookup, x, z, view, lead) {
  const tiles = [];
  const u = x + (lead?.dx || 0), v = z + (lead?.dz || 0);
  for (const tile of candidates(lookup, x, z, view, lead)) {
    const [left, top, right, bottom] = tile.box;
    const west = tile.x, east = west + (right - left);
    const north = tile.z, south = north + (bottom - top);
    const dx = Math.max(west - x, 0, x - east), dz = Math.max(north - z, 0, z - south);
    const distance = Math.hypot(dx, dz);
    const margin = view ? Math.max(dx - view.across, dz - view.ahead) : Infinity;
    const fx = Math.max(west - u, 0, u - east), fz = Math.max(north - v, 0, v - south);
    const future = Math.hypot(fx, fz);
    const visible = margin <= 0;
    const arrival = lead && view && !visible ? entryTime(x, z, lead, view, west, north, east, south) : Infinity;
    const predicted = lead && (future < 192 || arrival <= 1);
    const priority = visible ? 0 : distance < 192 ? 1 : predicted ? 2 : 3;
    if (priority < 3 || margin < 56 || distance < 248) {
      const score = priority === 2 ? Math.min(arrival, 2 + future) : priority === 1 ? future : distance;
      tiles.push({ ...tile, distance, visible, priority, needed: priority < 3, score });
    }
  }
  return tiles.sort((a, b) => a.priority - b.priority || a.score - b.score || a.distance - b.distance);
}

// A request occupies a slot until it settles, even after abort(). A decoder
// already uploading to the GPU can finish late and must still release its work.
export function blockWindow(lookup, load, budgetBytes = Infinity, pacing) {
  const active = new Map(), pending = new Map(), failed = new Map();
  let wanted = [], retained = new Set(), replan, peakReleased = false;
  const stats = { loaded: 0, released: 0, budgetBytes, reservedBytes: 0, retainedCopyBytes: 0, deferred: 0 };
  // A shared MeshLoD batch grows its draw buffers to the peak number
  // of placements and keeps them until its final instance is removed.
  const batches = new Map(), planned = new Map();
  function cost(tile, count) {
    if (tile.copyBytes === undefined) return tile.gpuBytes ?? 0;
    const capacity = batches.get(tile.id)?.capacity ?? 1;
    if (count) return count < capacity ? 0 : tile.copyBytes;
    return tile.gpuBytes + (capacity - 1) * tile.copyBytes;
  }
  function unreserve(tile) {
    const batch = batches.get(tile.id);
    if (batch && --batch.count) {
      // Pending copies reserve space but only instantiated copies grow the batch.
      if (batch.count >= batch.capacity) stats.reservedBytes -= tile.copyBytes;
      else stats.retainedCopyBytes += tile.copyBytes;
      return;
    }
    stats.reservedBytes -= cost(tile, 0);
    batches.delete(tile.id);
    if (batch?.capacity > 1) {
      stats.retainedCopyBytes -= (batch.capacity - 1) * tile.copyBytes;
      peakReleased = true;
    }
  }
  let visible = [];
  function release(asset) {
    asset.dispose();
    stats.released++;
  }
  function evictUnwanted() {
    for (const [key, { asset, tile }] of active) {
      if (retained.has(key)) continue;
      active.delete(key);
      unreserve(tile);
      release(asset);
    }
  }
  async function start(tile, bytes) {
    const { key } = tile, request = new AbortController();
    let onInstantiate;
    if (tile.copyBytes !== undefined) {
      const batch = batches.get(tile.id) ?? { count: 0, capacity: 1 };
      if (batch.count && batch.count < batch.capacity) stats.retainedCopyBytes -= tile.copyBytes;
      batch.count++;
      onInstantiate = count => { batch.capacity = Math.max(batch.capacity, count); };
      batches.set(tile.id, batch);
    }
    stats.reservedBytes += bytes;
    pending.set(key, { tile, request });
    try {
      const asset = await load(tile, request.signal, onInstantiate);
      stats.loaded++;
      if (request.signal.aborted || !retained.has(key)) release(asset);
      else active.set(key, { tile, asset });
    } catch (error) {
      if (!request.signal.aborted) failed.set(key, tile.id + ' · ' + error.message);
    } finally {
      if (!active.has(key)) unreserve(tile);
      pending.delete(key);
      pump();
    }
  }
  function pump() {
    // A full eviction can make a smaller batch fit. This also runs after
    // cancelled loads finish, even if the camera has stopped moving.
    if (peakReleased && replan) return replan();
    for (const tile of wanted) {
      // In Infinity, keep the extra slot for visible work. Offscreen copies
      // could otherwise expand a batch before the next view needs the space.
      if (pending.size >= 2) {
        if (pending.size > 2 || (!tile.visible && tile.copyBytes !== undefined)) break;
        const [a, b] = pending.values();
        if (a.tile.id !== b.tile.id) break;
        if (tile.id === a.tile.id) continue;
      }
      const { key } = tile;
      if (active.has(key) || pending.has(key) || failed.has(key)) continue;
      // A request that moved offscreen must not occupy the only slot
      // for a visible block. Check current visibility, not launch priority.
      if (pending.size && pacing?.maxLoads === 1 && (!tile.visible || visible.some(t => pending.has(t.key)))) break;
      // An aborted load still owns its reservation until its cleanup finishes.
      const bytes = cost(tile, batches.get(tile.id)?.count);
      if (stats.reservedBytes + bytes > budgetBytes) break;
      // A replacement must not share a reservation with a retiring decode.
      if (pending.size && [...pending.values()].some(p => p.request.signal.aborted && p.tile.id === tile.id)) continue;
      // A predicted block in the first quarter of the sweep can arrive
      // before two serial loads finish. Use spare capacity while healthy.
      if (tile.priority === 2 && pending.size && (!pacing || tile.score > .25)) break;
      start(tile, bytes);
    }
  }
  // A stationary camera won't call move again when a slot reopens.
  if (pacing) pacing.onRecovery = pump;
  return {
    active, pending, failed, stats,
    get missingVisible() { return visible.filter(tile => !active.has(tile.key)).length; },
    retry() { failed.clear(); pump(); },
    stop() {
      if (pacing) pacing.onRecovery = undefined;
      replan = undefined;
      wanted = [];
      visible = [];
      failed.clear();
      retained.clear();
      planned.clear();
      stats.deferred = 0;
      for (const { request } of pending.values()) request.abort();
      evictUnwanted();
    },
    move: function move(x, z, view, lead) {
      const tiles = nearby(lookup, x, z, view, lead);
      visible = tiles.filter(tile => tile.visible);
      retained = new Set();
      wanted = [];
      stats.deferred = 0;
      peakReleased = false;
      let remaining = budgetBytes, predictions = 0;
      planned.clear();
      for (const tile of tiles) {
        if (!tile.needed && !active.has(tile.key) && !pending.has(tile.key)) continue;
        // A diagonal can bring a new row and column into view together.
        const corner = pacing && lead?.dx && lead.dz && tile.score <= 1;
        if (tile.priority === 2 && predictions >= (corner ? 5 : 3)) continue;
        const count = planned.get(tile.id) ?? 0;
        const bytes = cost(tile, count);
        if (bytes > remaining) {
          if (tile.visible) stats.deferred++;
          continue;
        }
        if (tile.priority === 2) predictions++;
        if (tile.copyBytes !== undefined) planned.set(tile.id, count + 1);
        remaining -= bytes;
        retained.add(tile.key);
        if (tile.needed) wanted.push(tile);
      }
      replan = stats.deferred ? () => move(x, z, view, lead) : undefined;
      evictUnwanted();
      for (const [key, { request }] of pending) if (!retained.has(key)) request.abort();
      for (const key of failed.keys()) if (!retained.has(key)) failed.delete(key);
      pump();
    },
  };
}
