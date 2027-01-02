// What streetBeds.js and railBeds.js share when they move the corners of the
// ground grid, which are 4 m apart. Each decides for itself which ones may move.

// The corners of the triangle at x, z. Each cell is cut from northeast to southwest.
export function triangleAt(x, z, HALF) {
  const SIDE = HALF / 2 + 1, p = (x + HALF) / 4, q = (z + HALF) / 4, i = Math.floor(p), j = Math.floor(q), k = j * SIDE + i;
  return [p - i + q - j < 1 ? k : k + SIDE + 1, k + 1, k + SIDE];
}

// Counts height y for corner k. A point d meters away counts less the farther it is.
export function weigh(sum, k, d, y) {
  const w = 1 / (d * d + .5), t = sum.get(k) || { w: 0, y: 0 };
  t.w += w; t.y += w * y; sum.set(k, t);
  return t;
}

// Moves corners to the heights in moved. What the other maps say of the ground
// follows. Roofs and decks stay. The cells of surf in hold.decks stay as they are. Those in hold.tops and of navH in
// hold.feet may rise but not fall. Returns the cells of navH that did not follow.
export function moveCorners(W, moved, HALF, lawnCells, hold) {
  const SIDE = HALF / 2 + 1, tops = new Map(), feet = new Map(), held = new Set();
  const top = k => W.groundAt((k % HALF) * 2 + 1 - HALF, Math.floor(k / HALF) * 2 + 1 - HALF);
  const foot = k => W.groundAt((k % (HALF / 2)) * 4 + 2 - HALF, Math.floor(k / (HALF / 2)) * 4 + 2 - HALF);
  for (const k of moved.keys()) {
    const i = k % SIDE, j = Math.floor(k / SIDE);
    for (let a = 2 * i - 2; a < 2 * i + 2; a++) for (let b = 2 * j - 2; b < 2 * j + 2; b++) tops.set(b * HALF + a, top(b * HALF + a));
    for (const a of [i - 1, i]) for (const b of [j - 1, j]) feet.set(b * HALF / 2 + a, foot(b * HALF / 2 + a));
  }
  for (const [k, y] of moved) W.ground[k] = y;
  for (const [k, y] of tops) if (!hold?.decks.has(k)) { const now = top(k); W.surf[k] = W.surf[k] - y < 1 && !hold?.tops.has(k) ? now : Math.max(W.surf[k], now); }
  for (const [k, y] of feet) { const now = foot(k); if (hold?.feet.has(k) && now < W.navH[k]) { held.add(k); continue; } if (W.navH[k] - Math.max(y, now) < 1.4) { W.navH[k] = now; lawnCells.add(k); } }
  return held;
}
