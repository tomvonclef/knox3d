// Project solid facade quads onto a vertical plane one meter ahead of
// the eye. A strip uses the less favourable height and the greater depth
// of its two ends. Perspective along each straight edge is monotone, so
// these bounds hold everywhere between them.
export function facadeVisibility(maxDepth = 800) {
  const walls = [], bins = Array.from({ length: 96 }, () => []);
  let x, y, z, dx, dz, enabled;
  const bin = u => Math.floor((u + 3) * 16);
  function add(rows, twoSidedMesh = null) {
    for (const [a, b, c, d, lo, hi] of rows) {
      walls.push({ a, b, c, d, lo, hi, twoSidedMesh, left: 0, right: 0, bottom: 0, top: 0, far: 0 });
    }
  }
  function update(eye, near) {
    for (const list of bins) list.length = 0;
    ({ x, y, z } = eye);
    const n = near.normal, length = Math.hypot(n.x, n.z);
    enabled = false;
    if (length < .1) return;
    const clearance = near.distanceToPoint(eye);
    dx = n.x / length;
    dz = n.z / length;
    for (const span of walls) {
      const { a, b, c, d, lo, hi, twoSidedMesh } = span;
      const u = a - x, v = b - z, s = c - x, t = d - z;
      const p = u * dx + v * dz, q = s * dx + t * dz;
      const closest = Math.min(p, q), far = Math.max(p, q);
      if (closest < 2 || far > maxDepth) continue;
      if (twoSidedMesh && (!twoSidedMesh.visible || !twoSidedMesh.layers.isEnabled(0) || !twoSidedMesh.material.visible)) continue;
      // Never use a near-clipped wall, even when the camera pitches.
      if (closest * length + n.y * (n.y < 0 ? hi - y : lo - y) + clearance <= .2) continue;
      let left = (t * dx - s * dz) / q, right = (v * dx - u * dz) / p;
      // Project a two-sided wall once. Generated facades still need the
      // original winding because the city draws only their front faces.
      if (twoSidedMesh && left > right) {
        const swap = left;
        left = right;
        right = swap;
      }
      if (right <= left || left >= 3 || right <= -3) continue;
      enabled = true;
      span.left = left;
      span.right = right;
      span.far = far;
      span.bottom = (lo - y) / (lo > y ? closest : far);
      span.top = (hi - y) / (hi > y ? far : closest);
      for (let i = Math.max(0, bin(left)); i <= Math.min(95, bin(right)); i++) bins[i].push(span);
    }
  }
  function hides({ min, max }) {
    if (!enabled) return false;
    const a = min.x - x, b = min.z - z, c = max.x - x, d = max.z - z;
    const close = (dx > 0 ? a : c) * dx + (dz > 0 ? b : d) * dz;
    if (!(close > 2)) return false;
    const far = (dx > 0 ? c : a) * dx + (dz > 0 ? d : b) * dz;
    const bottom = (min.y - y) / (min.y < y ? close : far);
    const top = (max.y - y) / (max.y > y ? close : far);
    let left = Infinity, right = -Infinity;
    for (let i = 0; i < 4; i++) {
      const u = i & 1 ? a : c, v = i & 2 ? b : d;
      const slope = (v * dx - u * dz) / (u * dx + v * dz);
      left = Math.min(left, slope);
      right = Math.max(right, slope);
    }
    if (bin(left) < 0 || bin(right) >= bins.length) return false;
    // Every strip must cover the entire vertical extent and sit in front
    // of the nearest corner. Even a narrow gap keeps the object visible.
    while (left <= right) {
      let end = left;
      for (const w of bins[bin(left)]) {
        if (w.left < left && w.right > end && w.far < close && w.bottom < bottom && w.top > top) end = w.right;
      }
      if (end === left) return false;
      left = end;
    }
    return true;
  }
  return { add, update, hides };
}
