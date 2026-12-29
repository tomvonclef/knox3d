// Muroran Drive is a two-way service drive. Its outline, including the
// turn at the loading court, is shared with pipeline/2h_widths.py.
import pavement from './muroranPavement.json' with { type: 'json' };
import { PAINT } from './crossings.js';

export function onMuroran(x, z) {
  if (x < -366 || x > -332 || z < -163 || z > -87) return false;
  let hit = false;
  for (let i = 0, j = pavement.length - 1; i < pavement.length; j = i++) {
    const [a, b] = pavement[i], [c, d] = pavement[j];
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) hit = !hit;
  }
  return hit;
}

const yellow = [
  [-339.42, -102.08], [-339.42, -106.42], [-339.83, -110.33],
  [-340.75, -112.83], [-342.42, -117.25], [-344.08, -120.33],
  [-346.92, -127.42], [-349.92, -134.5], [-352.33, -140.58],
  [-352.92, -144.33], [-353, -147.25], [-352.5, -150.08],
  [-351.58, -151.83], [-350.25, -153.25], [-348.25, -154.75],
  [-345.83, -156.33], [-342.75, -157.83]
];

export function muroranPaint(bar, vert, groundAt) {
  // Centers of the first and last stripe, count, half-bar and width.
  for (const [x, z, u, v, count, dx, dz, width] of [
    [-344.25, -100.33, -335.75, -98.83, 10, .27, -1.37, .49],
    [-358.5, -158.67, -361.17, -154.58, 5, 1.13, .74, .6],
    [-330.36, -88.31, -334.83, -84, 8, .96, .99, .48]
  ]) {
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), X = x + (u - x) * t, Z = z + (v - z) * t;
      bar(X - dx, Z - dz, X + dx, Z + dz, width, null);
    }
  }
  bar(-343.33, -103.92, -340.17, -103.08, .47, null);

  // Share the width at each vertex so there are no cracks on the bend.
  const half = .075;
  let prev;
  for (const [i, [x, z]] of yellow.entries()) {
    const [a, b] = yellow[Math.max(i - 1, 0)], [u, v] = yellow[Math.min(i + 1, yellow.length - 1)];
    const scale = half / Math.hypot(u - a, v - b);
    const next = [-1, 1].map(t => [x - t * (v - b) * scale, z + t * (u - a) * scale]);
    if (prev) {
      const n = Math.ceil(Math.hypot(x - a, z - b));
      for (let j = 0; j < n; j++) for (const k of [0, 1, 3, 0, 3, 2]) {
        const side = k & 1, t = (j + (k >> 1)) / n;
        const [X, Z] = prev[side].map((p, m) => p + t * (next[side][m] - p));
        vert(X, groundAt(X, Z) + .055, Z, [side ? half : -half, 0, half, -PAINT.yellow], [0, 0, 0, 0]);
      }
    }
    prev = next;
  }
}
