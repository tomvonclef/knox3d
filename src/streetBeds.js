// Streets that run beside a retaining wall or under a wide deck. The ground's
// heights are 4 m apart, so the bank behind a wall reached into the lane, and
// under a deck the survey's ground had been drawn up toward it. The LiDAR shows
// the pavement level from curb to curb, with the step right behind it. Here the
// ground under such a stretch moves to that level. See references/street-beds.md.
//
// Each row: half the street's width, then x, z and the height of the pavement
// along its middle.

import { deckShapes, sampleDeck } from './decks.js';
import { westernSpans } from './westernBridge.js';

// Under Knoxville Station only the ends of each street are in the open. The
// line between them is straight, which is an estimate.
export const UNDER_STATION = [
  [4.05, 491.5, -237.7, 14.2,  525.8, -180.8, 15.05,  528.2, -176.4, 15.1], // Neyland Drive, southbound
  [4.05, 537.4, -183.7, 14.1,  535.7, -186.6, 14.15,  503.3, -244.6, 15.4], // Neyland Drive, northbound
  [2.3, 482.9, -232.6, 14.05,  494.9, -207.9, 14.5,  514.7, -174.2, 15.1,  516.7, -169.6, 15.2], // ramp to Neyland Drive, southbound
  [2.3, 551.2, -195.7, 12.95,  511.9, -249.7, 14.55], // ramp to Neyland Drive, northbound
  [4.05, 536.6, -269.6, 12.2,  539.3, -265.9, 12.15,  556.3, -243.1, 12.05,  578.4, -205.9, 11.8], // James White Parkway, southbound
  [2.3, 587.1, -212, 11.65,  571.3, -243.6, 12.1,  552.9, -273.9, 12.65], // James White Parkway, northbound
  [2.3, 600.7, -217, 11.35,  591.4, -233, 11.6,  563.6, -279.7, 12.4], // ramp beside it
];
export const BESIDE_WALLS = [
  [4, -441.2, -137.9, 17.14,  -446.4, -153, 17.53,  -458.2, -187, 19.25,  -463.4, -202.2, 19.64], // World's Fair Park Drive above the railroad cut
  [4, -472.2, -229.4, 20.08,  -481.8, -265.1, 21.6], // under Western Avenue
  [4, -482.6, -335.6, 22.43,  -480.5, -346.5, 22.34,  -473.6, -365.5, 22.5,  -462.4, -382.6, 23.14,  -448.6, -392.3, 24.11,  -445.4, -393.4, 24.33], // under Broadway's ramps
  [8, -242.7, 347.3, 10.55,  -250.5, 349.7, 9.93,  -270.1, 355.3, 8.58,  -290, 359.9, 7.86], // Cumberland Avenue under the railroad
  [3.5, -234.1, -180.3, 26.09,  -249.8, -198.3, 26.57,  -253, -204.1, 26.84,  -253.5, -211.4, 27.39,  -250, -219.9, 28.26], // from Henley Street to Summit Hill Drive
  [7.5, -463.8, -249.1, 28.24,  -453.8, -248.4, 27.8,  -443.9, -248.2, 27.42,  -434, -250, 27.12,  -424.1, -251.3, 26.98], // Western Avenue, east of the bridge over the railroad
  [10.65, -591.9, -213, 32.62,  -611.1, -207.5, 32.95], // and west of it
  [7.5, -945.1, -267.7, 30.05,  -950.3, -273.7, 29.65,  -962.7, -283.7, 28.97], // Western Avenue, west of the bridge over I-40
  [6.5, 596.2, 697.6, 25.47,  604.7, 717.9, 25.31], // South Gay Street
  [3.5, 79.1, 494.9, 7.18,  76, 497, 7.21,  70, 502.7, 7.23], // ramp from Neyland Drive to Henley Street
];

// A corner of the ground beside a stretch may carry another street at its own
// height, such as the start of a ramp. That one stays.
function otherStreet(W, x, z) {
  for (const [p, w, kind, , bridge] of W.city.roads) if (!bridge && kind <= 5) for (let i = 0; i + 3 < p.length; i += 2) {
    const a = p[i] / 10, b = p[i + 1] / 10, u = p[i + 2] / 10 - a, v = p[i + 3] / 10 - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)));
    if (Math.hypot(a + u * t - x, b + v * t - z) < w / 20 + 1 && ![...UNDER_STATION, ...BESIDE_WALLS].some(row => nearest(row, a + u * t, b + v * t).d < 1)) return true;
  }
}

const GUTTER = .4, STEP = .5, WIDE = 16, BENCH = 1;

// The nearest point of a row: how far away, and the height there. Past either
// end the height goes on at the same grade.
function nearest(row, x, z) {
  let best = { d: 1e9 };
  for (let i = 1; i + 3 < row.length; i += 3) {
    const [a, b, h, c, d, k] = row.slice(i, i + 6), u = c - a, v = d - b, s = ((x - a) * u + (z - b) * v) / (u * u + v * v);
    const t = Math.min(i + 6 < row.length ? 1 : 1e9, Math.max(i > 1 ? 0 : -1e9, s)), far = Math.hypot(a + u * t - x, b + v * t - z);
    if (far < best.d) best = { d: far, y: h + (k - h) * t, past: Math.max(0, -s, s - 1) * Math.hypot(u, v) };
  }
  return best;
}

export function streetBedLevels(W, HALF, lawnCells) {
  const SIDE = HALF / 2 + 1, at = k => [(k % SIDE) * 4 - HALF, Math.floor(k / SIDE) * 4 - HALF], sum = new Map(), moved = new Map();
  for (const row of [...UNDER_STATION, ...BESIDE_WALLS]) {
    const half = row[0] + GUTTER, mine = new Set();
    for (let i = 1; i + 3 < row.length; i += 3) {
      const [a, b, , c, d] = row.slice(i, i + 5), l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, across = Math.ceil(half / STEP);
      for (let s = 0; s <= l; s += STEP) for (let n = -across; n <= across; n++) {
        const o = n / across * half, p = (a + u * s - v * o + HALF) / 4, q = (b + v * s + u * o + HALF) / 4, i = Math.floor(p), j = Math.floor(q), k = j * SIDE + i;
        // the corners of the triangle here; each cell is cut from northeast to southwest
        mine.add(k + 1).add(k + SIDE).add(p - i + q - j < 1 ? k : k + SIDE + 1);
      }
    }
    for (const k of mine) {
      const { d, y } = nearest(row, ...at(k)); if (d > half + 1 && otherStreet(W, ...at(k))) continue;
      const w = 1 / (d * d + .5), t = sum.get(k) || { w: 0, y: 0 };
      t.w += w; t.y += w * y; sum.set(k, t);
    }
  }
  for (const [k, { w, y }] of sum) moved.set(k, y / w);
  // Between the streets under the station the ground rises at most 1 m a meter.
  for (const row of UNDER_STATION) {
    const xs = row.filter((_, i) => i % 3 === 1), zs = row.filter((_, i) => i && i % 3 === 2);
    for (let x = Math.ceil((Math.min(...xs) - WIDE) / 4) * 4; x <= Math.max(...xs) + WIDE; x += 4) for (let z = Math.ceil((Math.min(...zs) - WIDE) / 4) * 4; z <= Math.max(...zs) + WIDE; z += 4) {
      const k = (z + HALF) / 4 * SIDE + (x + HALF) / 4, { d, y, past } = nearest(row, x, z), beyond = d - row[0] - BENCH;
      if (!sum.has(k) && !past && beyond < WIDE && !otherStreet(W, x, z)) moved.set(k, Math.min(moved.get(k) ?? W.ground[k], y + Math.max(0, beyond)));
    }
  }
  // What the other maps say of the ground follows it. Decks and roofs stay.
  const tops = new Map(), feet = new Map();
  for (const [k, y] of moved) {
    if (Math.abs(y - W.ground[k]) < .03) { moved.delete(k); continue; }
    const i = k % SIDE, j = Math.floor(k / SIDE);
    for (let a = 2 * i - 2; a < 2 * i + 2; a++) for (let b = 2 * j - 2; b < 2 * j + 2; b++) tops.set(b * HALF + a, W.groundAt(a * 2 + 1 - HALF, b * 2 + 1 - HALF));
    for (const a of [i - 1, i]) for (const b of [j - 1, j]) feet.set(b * HALF / 2 + a, W.groundAt(a * 4 + 2 - HALF, b * 4 + 2 - HALF));
  }
  for (const [k, y] of moved) W.ground[k] = y;
  const { D } = deckShapes(W.city.decks), decks = new Set();
  westernSpans(D);
  for (const d of D) sampleDeck(d, 0, k => decks.add(k));
  for (const [k, y] of tops) if (!decks.has(k)) {
    const now = W.groundAt((k % HALF) * 2 + 1 - HALF, Math.floor(k / HALF) * 2 + 1 - HALF);
    W.surf[k] = W.surf[k] - y < 1 ? now : Math.max(W.surf[k], now);
  }
  for (const [k, y] of feet) { const now = W.groundAt((k % (HALF / 2)) * 4 + 2 - HALF, Math.floor(k / (HALF / 2)) * 4 + 2 - HALF); if (W.navH[k] - Math.max(y, now) < 1.4) { W.navH[k] = now; lawnCells.add(k); } }
}
