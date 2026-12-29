// Krutch Park's planted banks, the concrete walls that hold them above
// the parking lot, the laid stone round the water and the waterfall.
// Heights come from the 2016 survey. Form and materials come from the
// photographs listed in references/market-square.md.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { grade } from './krutchGround.js';
import { rng } from './common.js';

const mix = (a, b, f) => a + (b - a) * f;
export const WATER = 36.56; // the upper pond, as in city.js
const FOOT = 35.2; // below the lot beside the walls

// The top of each wall along its middle: [u, v, height].
export const WALL = .3;
export const northWall = [[44.1, 17.95, 38.11], [44.1, 21.1, 38.11], [43.3, 22.9, 38.1],
  [41.8, 23.85, 38.06], [40, 24.1, 38], [37.42, 24.1, 37.92]];
export const westWall = [[37.42, 24.1, 37.92], [37.42, 45, 37.88], [37.46, 58.9, 37.85], [38.1, 60.6, 37.8],
  [38.95, 61.42, 37.76], [41, 61.5, 37.8], [45, 61.5, 37.87], [46.5, 61.5, 38.05], [51.2, 61.5, 38.08],
  [52.4, 61.5, 37.92], [54.2, 61.5, 37.9]];

// Each row crosses a bank, from [u, v, height] at one edge to the other.
// A missing height takes the terrain, so the edge meets the ground, and
// a height below 1 is measured up from it.
// By Union Avenue, from the sidewalk up to the curved wall.
const north = [
  [[32.4, 18.5], [32.1, 21.2], [32.15, 24]],
  [[32.95, 18.3], [33.05, 21, 36.88], [33.1, 24, 36.86]],
  [[34.5, 17.8], [34.5, 20, 36.95], [34.45, 22, 37.25], [34.4, 24, 37.28]],
  [[36.3, 17.75], [36.3, 20, 37.15], [36.15, 22, 37.62], [35.9, 24, 37.6]],
  [[38.5, 17.75], [38.5, 20, 37.15], [38.45, 22, 37.7], [38.3, 24.05, 37.75]],
  [[40.5, 17.75], [40.5, 20, 37.1], [40.4, 22.2, 37.68], [40.1, 24.05, 37.75]],
  [[42.3, 17.8], [42.3, 19.5, 36.95], [42, 21.5, 37.5], [41.6, 23.85, 37.72]],
  [[44.05, 17.85], [44.05, 19, 36.6], [43.9, 21.1, 37.2], [43.2, 22.85, 37.6]]
];
// From the path and the upper pond east to the wall above the lot. The
// lowered samples drag down the ground beside the fall too, so there the
// bed starts further west, where the terrain still has its survey height.
const east = [
  [[32.15, 24], [33.1, 24, 36.86], [34.4, 24, 37.28], [35.9, 24, 37.6], [37.4, 24, 37.7]],
  [[31.8, 26], [33.35, 26, 36.86], [34.4, 26, 37.02], [36, 26, 37.35], [37.4, 26, 37.6]],
  [[30.8, 28.5], [32.2, 28.5, 36.86], [34, 28.5, 36.99], [36, 28.5, 37.25], [37.4, 28.5, 37.55]],
  [[29.9, 30.8], [31.2, 30.8, 36.86], [32.6, 30.8, 36.98], [34.5, 30.8, 37.2], [37.4, 30.8, 37.62]],
  [[29.5, 31.9], [30.7, 32.1, 36.84], [32.3, 32.2, 37.02], [33.6, 32.2, 37.3], [35.1, 32.2, 37.5], [37.4, 32.2, 37.68]],
  [[32.3, 33.4, 36.4], [32.75, 33.4, 37.18], [33.7, 33.4, 37.42], [35.2, 33.4, 37.62], [37.4, 33.4, 37.7]],
  [[32.3, 34.6, 36.4], [32.75, 34.6, 37.12], [33.8, 34.6, 37.52], [35.5, 34.6, 37.7], [37.4, 34.6, 37.72]],
  [[31.98, 36.1, 36.47], [32.5, 36.1, 36.94], [34.28, 36.1, 37.68], [36.2, 36.1, 37.74], [37.4, 36.1, 37.72]],
  [[31.82, 38.9, 36.49], [32.51, 38.9, 37.06], [34.5, 38.9, 37.72], [36.2, 38.9, 37.78], [37.4, 38.9, 37.75]],
  [[30.83, 41.1, 36.49], [31.57, 41.1, 37.01], [33.24, 41.1, 37.45], [35.5, 41.1, 37.7], [37.4, 41.1, 37.7]],
  [[30.76, 42.6, 36.44], [31.35, 42.6, 36.98], [33.74, 42.6, 37.35], [35.4, 42.6, 37.5], [37.4, 42.6, 37.6]],
  [[31.34, 44.45, 36.45], [31.9, 44.45, 36.89], [33.79, 44.45, 37.2], [35.2, 44.45, 37.35], [37.4, 44.45, 37.5]],
  [[33.88, 46.44, 36.49], [34.2, 46.44, 36.79], [35, 46.44, 36.98], [36, 46.44, 37.15], [37.4, 46.44, 37.4]],
  [[35.1, 48.5, 36.44], [35.55, 48.5, 36.78], [36.3, 48.5, 36.98], [37.4, 48.5, 37.3]],
  [[36.2, 50.4, 36.42], [36.6, 50.4, 36.76], [37.4, 50.4, 37.12]],
  [[35.95, 53, 36.38], [36.45, 53, 36.74], [37.4, 53, 37.06]],
  [[35.55, 55.1, 36.36], [36.1, 55.1, 36.72], [37.4, 55.1, 37.02]],
  [[34.5, 57.5, 36.45], [35.4, 57.5, 36.78], [37.4, 57.5, 37.0]],
  [[35.75, 59, 36.65], [36.4, 59, 36.86], [37.5, 59, 37.0]],
  [[36.9, 60, 36.72], [37.3, 60, 36.9], [37.85, 60, 37.02]]
];
// Below the south wall. Cobbles cover it from the island to the pines.
const south = [
  [[38.45, 61.05, 37.1], [38.55, 61.5, 36.92], [38.75, 61.95, 36.74]],
  [[38.93, 61.42, 37.2], [39.1, 62, 36.98], [39.2, 62.6, 36.74]],
  [[39.6, 61.5, 37.3], [39.7, 62.6, 37], [39.7, 63.4, 36.7]],
  [[41, 61.5, 37.4], [40.8, 63.2, 37], [40.4, 64.6, 36.52]],
  [[42.5, 61.5, 37.46], [42.2, 63.4, 37.05], [41.4, 65.35, 36.46]],
  [[44, 61.5, 37.56], [43.8, 63.4, 37.12], [43.5, 65.05, 36.45]],
  [[46, 61.5, 37.66], [46, 63.5, 37.02], [45.8, 66.05, 36.4]],
  [[48, 61.5, 37.66], [48, 63.5, 37.12], [48, 65.5, 36.62], [47.45, 67.5, 36.34]],
  [[49.5, 61.5, 37.66], [49.6, 64, 37.2], [49.6, 67, 36.62], [48.15, 69.6, 36.16]],
  [[51, 61.5, 37.68], [51.2, 64.5, 37.38], [51, 68, 36.88], [49.6, 70.8, 36.4], [47.85, 72.3, 36]],
  [[52.5, 61.5, 37.7], [52.7, 64.5, 37.6], [52.6, 68, 37.3], [51.6, 71.2, .12], [50.2, 73.4]],
  [[54.2, 61.5, 37.7], [54.2, 65, 37.56], [54.2, 68, 37.5], [53.9, 71.2, .14], [53.5, 72.5, -.12], [53.4, 73, -.14]]
];
// Round the south side of the pump house, back down to the terrain. The
// last rows run under the grass, so the soil ends in one clean edge.
const corner = [
  [[54.2, 68, 37.5], [53.9, 71.2, .14], [53.5, 72.5, -.12], [53.4, 73, -.14]],
  [[55.4, 67.8, 37.26], [55.4, 70.2, .14], [55.2, 71.6, -.12], [55.1, 72.4, -.14]],
  [[57, 67.8, -.14], [57, 69, -.14], [57, 70, -.14], [57, 71, -.14]]
];

// The island round the concrete landing, from just behind the stones at
// the water to the landing's edge. The terrain sinks below the stream here.
const island = [
  [[29.5, 61.85, 36.42], [30.05, 61.75, 36.7]],
  [[28.25, 62.5, 36.42], [29.2, 62.25, 36.62], [30.25, 62, 36.72]],
  [[28.05, 63.45, 36.4], [29.2, 63.35, 36.62], [30.25, 63.2, 36.7]],
  [[28.7, 64.75, 36.41], [29.7, 64.8, 36.6], [30.65, 64.8, 36.65]],
  [[29.3, 65.95, 36.42], [30.4, 65.95, 36.56], [31.45, 65.95, 36.61]],
  [[28.75, 67.2, 36.38], [30.4, 66.8, 36.52], [32, 66.45, 36.59]],
  [[30.3, 67.95, 36.36], [31.4, 67.4, 36.48], [32.55, 66.85, 36.58]],
  [[32, 67.5, 36.37], [32.6, 67.2, 36.47], [33.1, 66.95, 36.57]],
  [[34, 67.02, 36.42], [34.1, 67, 36.5], [34.2, 66.95, 36.57]],
  [[35.6, 66.55, 36.4], [35.45, 66.4, 36.5], [35.35, 66.3, 36.58]],
  [[37.3, 66.1, 36.4], [36.5, 65.85, 36.52], [35.75, 65.6, 36.6]],
  [[36.75, 65.8, 36.42], [36.35, 65.45, 36.54], [35.95, 65.1, 36.62]]
];

const COBBLES = [[40.2, 61.7], [53, 61.7], [53.1, 63.4], [51.7, 65.7], [50.4, 67.9], [48.9, 70.4],
  [48, 70.2], [47.6, 67.8], [45.9, 66.3], [43.6, 65.3], [41.6, 65.6], [40.2, 64.4]];
const inside = (P, u, v) => {
  let hit = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [c, d] = P[j];
    if ((b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b)) hit = !hit;
  }
  return hit;
};

// A grid of points between the rows, evenly spaced along each of them.
function loft(W, rows, across, step) {
  const even = row => {
    const P = row.map(([u, v, h = -.09]) => [u, h < 1 ? grade(W, u, v) + h : h, v]), d = [0];
    for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
    return Array.from({ length: across }, (_, j) => {
      const t = d.at(-1) * j / (across - 1);
      let i = 1;
      while (i < P.length - 1 && d[i] < t) i++;
      const f = Math.min(1, (t - d[i - 1]) / (d[i] - d[i - 1]));
      return P[i - 1].map((a, k) => mix(a, P[i][k], f));
    });
  };
  const R = rows.map(even), grid = [R[0]];
  for (let i = 1; i < R.length; i++) {
    const n = Math.max(1, Math.round(Math.hypot(R[i][0][0] - R[i - 1][0][0], R[i][0][2] - R[i - 1][0][2]) / step));
    for (let k = 1; k <= n; k++) grid.push(R[i - 1].map((p, j) => p.map((a, c) => mix(a, R[i][j][c], k / n))));
  }
  // Raked straw is never a plane. Leave the edges where they were set.
  for (let i = 1; i + 1 < grid.length; i++) for (let j = 1; j + 1 < across; j++) {
    const p = grid[i][j];
    p[1] += .024 * Math.sin(p[0] * 2.7 + p[2] * 1.3) + .019 * Math.sin(p[2] * 3.9 - p[0] * 1.7);
  }
  return grid;
}

const made = new WeakMap();
export function krutchBeds(W) {
  if (!made.has(W)) made.set(W, [loft(W, north, 8, .6), loft(W, east, 9, .6), loft(W, south, 11, .55), loft(W, corner, 7, .6), loft(W, island, 6, .5)]);
  return made.get(W);
}

// The drawn height of a planted bank, or null outside all of them.
// The bounds of each cell are kept: planting asks thousands of times.
const bounds = new WeakMap();
function cells(W) {
  if (!bounds.has(W)) bounds.set(W, krutchBeds(W).flatMap(grid => grid.slice(1).flatMap((row, i) => row.slice(1).map((p, j) => {
    const q = [grid[i][j], row[j], p, grid[i][j + 1]], u = q.map(p => p[0]), v = q.map(p => p[2]);
    return { q, west: Math.min(...u), east: Math.max(...u), north: Math.min(...v), south: Math.max(...v) };
  }))));
  return bounds.get(W);
}
export function bedAt(W, u, v) {
  let best = null;
  for (const { q, west, east, north, south } of cells(W)) {
    if (u < west || u > east || v < north || v > south) continue;
    for (const [a, b, c] of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
      const D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(D) < 1e-9) continue;
      const s = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (v - c[2])) / D;
      const t = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (v - c[2])) / D;
      if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue;
      best = Math.max(best ?? -Infinity, s * a[1] + t * b[1] + (1 - s - t) * c[1]);
    }
  }
  return best;
}
export const footing = (W, u, v) => bedAt(W, u, v) ?? grade(W, u, v);

// Triangles with their own normals, turned to face the same way.
export function surface(points, normals) {
  for (let i = 0; i < points.length; i += 3) {
    const [a, b, c] = points.slice(i, i + 3), e = b.map((v, k) => v - a[k]), f = c.map((v, k) => v - a[k]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const m = normals[i].map((v, k) => v + normals[i + 1][k] + normals[i + 2][k]);
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) {
      [points[i + 1], points[i + 2]] = [points[i + 2], points[i + 1]];
      [normals[i + 1], normals[i + 2]] = [normals[i + 2], normals[i + 1]];
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals.flat(), 3));
  return g;
}

function skin(grid) {
  const m = grid.length, n = grid[0].length;
  const normal = grid.map((row, i) => row.map((p, j) => {
    const a = grid[Math.max(0, i - 1)][j], b = grid[Math.min(m - 1, i + 1)][j];
    const c = row[Math.max(0, j - 1)], d = row[Math.min(n - 1, j + 1)];
    const e = b.map((v, k) => v - a[k]), f = d.map((v, k) => v - c[k]);
    const q = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const L = Math.hypot(...q) * Math.sign(q[1]) || 1;
    return q.map(v => v / L);
  }));
  return normal;
}

function drape(g, grid) {
  const m = grid.length, n = grid[0].length, normal = skin(grid);
  const soil = [[], []], turned = [[], []];
  for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) {
    const at = [[i - 1, j - 1], [i, j - 1], [i, j], [i - 1, j - 1], [i, j], [i - 1, j]];
    const u = (grid[i][j][0] + grid[i - 1][j - 1][0]) / 2, v = (grid[i][j][2] + grid[i - 1][j - 1][2]) / 2;
    const to = inside(COBBLES, u, v) ? turned : soil;
    for (const [a, b] of at) { to[0].push(grid[a][b]); to[1].push(normal[a][b]); }
  }
  g.set('#664a38', .97, 0, 0, 36).add(surface(...soil));
  if (turned[0].length) g.set('#4b4137', .97, 0, 0, 36).add(surface(...turned));
  // Close the edges down into the terrain.
  const rim = [...grid.map(r => r[0]), ...grid.at(-1).slice(1), ...grid.slice(0, -1).reverse().map(r => r.at(-1)), ...grid[0].slice(0, -1).reverse()];
  g.set('#5c4030', .97, 0, 0, 36);
  for (let i = 1; i < rim.length; i++) {
    const a = rim[i - 1], b = rim[i];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) > .01) g.quad(a, b, [b[0], b[1] - .6, b[2]], [a[0], a[1] - .6, a[2]]);
  }
}

// Poured wall of constant thickness, mitered where it turns.
function wall(g, line) {
  const side = line.map(([u, v], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const p = Math.atan2(v - a[1], u - a[0]), q = Math.atan2(b[1] - v, b[0] - u);
    const s = i ? p : q, t = i + 1 < line.length ? q : p, turn = Math.atan2(Math.sin(t - s), Math.cos(t - s)) / 2;
    const w = WALL / 2 / Math.cos(turn), angle = s + turn;
    return [-Math.sin(angle) * w, Math.cos(angle) * w];
  });
  const at = (i, s, y) => [line[i][0] + s * side[i][0], y ?? line[i][2], line[i][1] + s * side[i][1]];
  g.set('#a39b8d', .93, 0, 0, 15);
  for (let i = 1; i < line.length; i++) {
    g.quad(at(i - 1, -1), at(i - 1, 1), at(i, 1), at(i, -1));
    g.quad(at(i - 1, 1), at(i - 1, 1, FOOT), at(i, 1, FOOT), at(i, 1));
    g.quad(at(i, -1), at(i, -1, FOOT), at(i - 1, -1, FOOT), at(i - 1, -1));
  }
  for (const i of [0, line.length - 1]) g.quad(at(i, -1), at(i, -1, FOOT), at(i, 1, FOOT), at(i, 1));
}

// How far a line from (u, v) along (du, dv) runs before it reaches the
// middle of the wall above the lot.
export function toWall(u, v, du, dv) {
  let reach = Infinity;
  for (let i = 1; i < westWall.length; i++) {
    const [a, b] = westWall[i - 1], [c, d] = westWall[i], D = du * (d - b) - dv * (c - a);
    if (Math.abs(D) < 1e-9) continue;
    const t = ((a - u) * (d - b) - (b - v) * (c - a)) / D, s = ((a - u) * dv - (b - v) * du) / D;
    if (t > 0 && s >= 0 && s <= 1) reach = Math.min(reach, t);
  }
  return reach;
}

// Water-worn stones, a few shapes shared by all of them.
let shapes;
function pebbles() {
  return shapes ??= Array.from({ length: 5 }, (_, s) => {
    const rand = rng(880 + s), n = 7, polar = [.66, 1.26, 2.02];
    const rings = polar.map(p => Array.from({ length: n }, (_, i) => {
      const a = (i + (rand() - .5) * .5) / n * Math.PI * 2, r = Math.sin(p) ** .75 * (.88 + rand() * .22);
      return [Math.cos(a) * r, Math.cos(p) * (.93 + rand() * .14), Math.sin(a) * r];
    }));
    const top = [0, .97, 0], P = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      P.push(top, rings[0][j], rings[0][i]);
      for (const k of [1, 2]) P.push(rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k - 1][i], rings[k][j], rings[k][i]);
    }
    return surface(P, P.map(p => { const L = Math.hypot(...p); return p.map(v => v / L); }));
  });
}
const RIVER = ['#8f8574', '#a59c8c', '#7e776b', '#9d8568', '#b5aa96', '#716c62', '#a08f79', '#8a7a66', '#b09a7c', '#99958a'];
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
export function pebble(g, rand, u, y, v, a, h, b, turn, lean = 0, colour) {
  g.set(colour ?? pick(rand, RIVER), .84, 0, 0, 5);
  return g.add(pebbles()[Math.floor(rand() * 5)], g.tf(u, y, v, a, h, b, lean * (rand() - .5), turn, lean * (rand() - .5)));
}

// Boulders are bigger, so they show the planes they broke along. Each
// is a sphere cut by a dozen of them, with the edges left a little soft.
let lumps;
export function boulder(g, rand, u, y, v, a, h, b, turn, colour) {
  lumps ??= Array.from({ length: 5 }, (_, s) => {
    const r = rng(411 + s), n = 20, m = 10, unit = p => { const L = Math.hypot(...p); return p.map(k => k / L); };
    const cuts = [[...unit([.12, 1, .08]), .7], ...Array.from({ length: 12 }, () => [...unit([r() * 2 - 1, r() * 1.3 - .35, r() * 2 - 1]), .68 + r() * .24])];
    const P = [], N = [];
    const at = (i, j) => {
      const p = .001 + j / m * 2.2, t = i % n / n * Math.PI * 2, d = [Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)];
      let reach = 1.02, face = d;
      for (const [x, y, z, w] of cuts) { const k = d[0] * x + d[1] * y + d[2] * z; if (k > .05 && w / k < reach) { reach = w / k; face = [x, y, z]; } }
      return [d.map(k => k * reach), unit(face.map((k, q) => k + .22 * d[q]))];
    };
    for (let j = 1; j <= m; j++) for (let i = 1; i <= n; i++) {
      const q = [at(i - 1, j - 1), at(i - 1, j), at(i, j), at(i, j - 1)];
      for (const k of j > 1 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { P.push(q[k][0]); N.push(q[k][1]); }
    }
    return surface(P, N);
  });
  g.set(colour, .92, 0, 0, 5).add(lumps[Math.floor(rand() * 5)], g.tf(u, y, v, a, h, b, .1 * (rand() - .5), turn, .1 * (rand() - .5)));
}

// Flat-bedded sandstone. Its broken outline carries straight down.
const STONE = ['#8d826e', '#7b7161', '#998d77', '#6d6558', '#8f8168', '#837a6b', '#665f54', '#948470'];
export function slab(g, rand, u, top, v, a, b, thick, turn, lean = 0, colour) {
  const n = 7 + Math.floor(rand() * 3), c = Math.cos(turn), s = Math.sin(turn), edge = [], rim = [], foot = [];
  for (let i = 0; i < n; i++) {
    const t = (i + rand() * .5) / n * Math.PI * 2, q = 1 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) ** .72;
    const x = a * Math.cos(t) * q * (.86 + rand() * .2), z = b * Math.sin(t) * q * (.86 + rand() * .2);
    const at = (k, y) => [u + (c * x - s * z) * k, y + lean * z, v + (s * x + c * z) * k];
    edge.push(at(.94, top)); rim.push(at(1, top - .028)); foot.push(at(.95 + rand() * .06, top - thick));
  }
  const mid = edge.reduce((o, p) => o.map((w, k) => w + p[k] / n), [0, 0, 0]);
  g.set(colour ?? pick(rand, STONE), .92, 0, 0, 5);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    g.tri(mid, edge[j], edge[i]).quad(edge[i], edge[j], rim[j], rim[i]).quad(rim[i], rim[j], foot[j], foot[i]);
  }
}

function cobbles(W, g) {
  const rand = rng(40917), d = .29;
  for (let r = 0, v = 61.75; v < 70.6; v += d * .87, r++) for (let u = 40; u < 53.4; u += d) {
    const a = u + (r % 2) * d / 2 + (rand() - .5) * .14, b = v + (rand() - .5) * .14, size = .125 + rand() ** 2 * .115;
    if (!inside(COBBLES, a, b)) continue;
    const y = bedAt(W, a, b);
    if (y === null) continue;
    pebble(g, rand, a, y + size * .22, b, size * (1.05 + rand() * .35), size * (.52 + rand() * .2), size * (.76 + rand() * .22),
      rand() * Math.PI, .5);
  }
}

// The lip of the fall, and the way the water leaves it.
export const FALL = { from: [31.4, 32.86], to: [32.43, 34.08], y: 37.36, water: WATER };
function waterfall(g) {
  const rand = rng(1982), [a, b] = FALL.from, [c, d] = FALL.to, angle = Math.atan2(d - b, c - a);
  const nu = -Math.sin(angle), nv = Math.cos(angle); // out over the pond
  const mid = [(a + c) / 2, (b + d) / 2];
  // Thin courses of broken ledge, set back a little at a time and
  // deepest behind the water. The lowest reach out over the pond's
  // edge and hide the soil behind them. [u, v, top, set back]
  const courses = [[29.45, 33.42, 36.86], [30.05, 33.18, 37.02], [30.7, 32.95, 37.16], [31.3, 32.75, 37.3], [32.05, 33.42, 37.2, .42],
    [32.4, 34.1, 37.52], [32.48, 34.75, 37.6], [32.5, 35.4, 37.46], [32.45, 36.1, 37.24], [32.42, 36.8, 37.1], [32.4, 37.5, 36.96]];
  for (const [i, [u, v, top, behind = 0]] of courses.entries()) {
    const p = courses[Math.max(0, i - 1)], q = courses[Math.min(courses.length - 1, i + 1)];
    const along = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let y = 36.46, k = 0; y < top - .02; k++) {
      const thick = .065 + rand() * .065, back = .03 * k + behind + rand() * .15 - .04 - Math.max(0, (i > 4 ? .4 : .16) - .13 * k), slip = (rand() - .5) * .3;
      y = Math.min(y + thick, top);
      slab(g, rand, u - nu * back + Math.cos(along) * slip, y, v - nv * back + Math.sin(along) * slip,
        .4 + rand() * .26, .3 + rand() * .14, thick + .035, along + (rand() - .5) * .34, (rand() - .5) * .05, behind ? '#443d33' : undefined);
    }
  }
  // The spillway, and the largest slabs lying across the top behind it.
  slab(g, rand, mid[0] - nu * .3, FALL.y, mid[1] - nv * .3, .92, .4, .11, angle, 0, '#7a6f5d');
  slab(g, rand, mid[0] - nu * 1.02, FALL.y + .22, mid[1] - nv * 1.02, 1.22, .68, .15, angle + .08, .02, '#8f846e');
  slab(g, rand, 31.35, FALL.y + .1, 31.95, .74, .46, .13, -.5, -.02, '#857a67');
  slab(g, rand, 33.05, 37.74, 34.6, .84, .5, .12, 1.5, -.03, '#8b7f69');
  // Water standing on the spillway behind the lip.
  g.set('#35403a', .12, .2).quad([a, FALL.y + .012, b], [c, FALL.y + .012, d],
    [c - nu * .52, FALL.y + .03, d - nv * .52], [a - nu * .52, FALL.y + .03, b - nv * .52]);
  // One squared block to the left. Down the east side, a boulder leans
  // over two broad steps of the same stone.
  slab(g, rand, 30.02, 37.16, 33.02, .42, .34, .5, -.2, .05, '#85827a');
  boulder(g, rand, 32.72, 36.98, 37.4, .78, .6, .55, 1.35, '#91866f');
  for (const [u, v, top, w, l, t] of [[32.42, 38.45, 36.98, .95, .5, 1.52], [32.18, 38.7, 36.86, .98, .5, 1.6], [32.02, 38.55, 36.73, .9, .46, 1.46],
    [31.98, 40, 36.84, .86, .46, 1.74], [31.72, 40.15, 36.72, .84, .44, 1.68], [31.4, 41.45, 36.74, .66, .4, 1.9]])
    slab(g, rand, u, top, v, w, l, .15, t, .02);
}

export function krutchBanks(W, g) {
  for (const bed of krutchBeds(W)) drape(g, bed);
  wall(g, northWall);
  wall(g, westWall);
  cobbles(W, g);
  waterfall(g);
}

// Lines that stop a walker: the walls, and the edges of the beds that
// rise above the terrain where the walking grid would pass beneath. The
// channel is shallow enough to wade, so the stream side needs one too.
export const bedEdges = [
  [[33.3, 20.6], [34.4, 19.1], [44.2, 19.1]],
  [[33.3, 20.6], [33.1, 26], [31.9, 28.5], [31, 30.8], [30.3, 32.3]],
  [[48.35, 69.4], [49.4, 71.2], [51.8, 72.2], [54.6, 72.3], [56, 70.6], [56, 68]],
  [[34.03, 46.46], [35.1, 48.5], [36.2, 50.4], [35.95, 53], [35.55, 55.1], [34.5, 57.5], [35.75, 59], [36.9, 60], [38.75, 61.95],
    [39.7, 63.4], [40.4, 64.6], [41.4, 65.35], [43.5, 65.05], [45.8, 66.05], [47.45, 67.5], [48.35, 69.4]],
  // Round the landing, and round the island at the water
  [[30.2, 62], [30.2, 63.2], [30.6, 64.8], [31.4, 66], [32.5, 66.9], [33.6, 67.1], [34.8, 66.9], [35.5, 66.2], [35.8, 65.6], [36, 65]],
  [[30.2, 62], [29.35, 61.6], [27.87, 62.33], [27.69, 63.46], [29, 65.91], [28.34, 67.37], [30.22, 68.33], [37.8, 66.27], [36.18, 65], [36, 65]]
];
