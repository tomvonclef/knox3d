// The corner of Depot and Central in front of the old White Lily mill:
// the stuccoed 1920s shops with brick quoins, the plain brick warehouse
// behind them, and the sheds and stepped parapet above.
// Local x runs into the block along Depot, z down Central to the tracks.
// Walls and roof levels are fitted to the survey. The mapped outline sits
// 1.3 m too far north. Openings come from the owner's December 28, 2026
// photographs.
import { cornerPoint } from './depotPlan.js';
import * as T from 'three';
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { mirrorGlass } from './reflections.js';
import { hole, rect, solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';

const TURN = 38.2 * Math.PI / 180, C = Math.cos(TURN), S = Math.sin(TURN), O = [160.2, -986.9], Q = Math.PI / 2;
export { cornerPoint };
export const SHOPS = { front: .45, party: 15.05, mill: 1.25, depot: -14.05, step: -6 };
const { front: F, party: E, mill: M, depot: N, step: K } = SHOPS;
const STUCCO = '#b5a890', QUOIN = '#4f332b', TRIM = '#5c5853', BROWN = '#5a4a42', RED = '#7f1f25', BLOCK = '#62403d';
const stucco = (g, k = 1) => g.set(shade(STUCCO, k), .93, 0, 0, 41);
const block = (g, k = 1) => g.set(shade(BLOCK, k), .92, 0, 0, 40);
const brick = (g, k = 1, c = QUOIN) => g.set(shade(c, k), .92, 0, 0, 16);
const glass = (g, c = '#222b30', glow = 0) => g.set(c, .08, .55, glow);

// parts 727 to 729 of the map
export const lilyPart = ([[ring], , , , seed]) => seed === 299 && [1523, 1636, 1715].includes(ring[0]);

// Brick surround: soldier lintel, sill, and jambs that step in and out
// every three courses, widening at the bottom.
function quoins(g, a, b, y0, y1, { lintel = .27, sill = .1, step = .23, foot = 1 } = {}) {
  brick(g).box((a + b) / 2, y1 + lintel / 2, .03, b - a + .42, lintel, .06);
  const n = Math.max(4, Math.round((b - a + .42) / .085)), w = (b - a + .42) / n;
  for (let i = 0; i < n; i++) brick(g, .74 + .5 * ((i * 5 + 2) % 7) / 7).box(a - .21 + (i + .5) * w, y1 + lintel / 2, .064, w - .012, lintel - .02, .012);
  const m = Math.max(3, Math.round((y1 - y0) / step)), h = (y1 - y0) / m;
  for (let i = 0; i < m; i++) {
    const wide = i % 2 ? .13 : .25, k = wide + (foot && i < 2 ? .1 * (2 - i) : 0);
    for (const [x, e] of [[a, -1], [b, 1]]) brick(g, .86 + .3 * ((i * 3 + (e > 0)) % 5) / 5).box(x + e * k / 2, y0 + (i + .5) * h, .03, k, h - .004, .06);
  }
  if (sill) brick(g, .85).box((a + b) / 2, y0 - sill / 2, .06, b - a + (foot ? .72 : .5), sill, .13);
}

// Eight small panes over one large one, in weathered gray sashes.
function sash(g, r, a, b, y0, y1, nx = 4, ny = 2) {
  const x = (a + b) / 2, m = (y0 + y1) / 2 + .06, z = -.15, on = r() < .22 ? -.22 : 0;
  g.set(TRIM, .6, .1); for (const k of [a + .05, b - .05]) g.box(k, (y0 + y1) / 2, z + .03, .1, y1 - y0, .1);
  for (const [y, h] of [[y1 - .05, .1], [m, .07], [y0 + .06, .12]]) g.box(x, y, z + .03, b - a, h, .1);
  glass(g, on ? '#574b3a' : ['#2a3438', '#38444a', '#4c585b'][r() * 3 | 0], on).box(x, (m + y1) / 2, z, b - a - .1, y1 - m - .1, .012);
  glass(g, on ? '#574b3a' : '#242d31', on).box(x, (y0 + m) / 2, z - .03, b - a - .1, m - y0 - .1, .012);
  g.set(TRIM, .6, .1); for (let i = 1; i < nx; i++) g.box(a + .1 + (b - a - .2) * i / nx, (m + y1) / 2, z + .012, .022, y1 - m - .1, .025);
  for (let i = 1; i < ny; i++) g.box(x, m + (y1 - m) * i / ny, z + .012, b - a - .1, .022, .025);
}
function diamond(g, x, y, h = .42, w = .3) { brick(g, .95); solid(g, poly([[x - w, y], [x, y - h], [x + w, y], [x, y + h]]), .004, .05); }

// Parapet: brick band under a gray cap, one course lower at the ends.
function parapet(g, a, b, y, ends = 1) {
  const e = ends * .78, run = (x0, x1, h) => {
    brick(g, .9).box((x0 + x1) / 2, h - .16, .035, x1 - x0, .24, .07);
    for (let i = 0, n = Math.round((x1 - x0) / .3); i < n; i++) brick(g, .7 + .6 * ((i * 7) % 5) / 5).box(x0 + (i + .5) * (x1 - x0) / n, h - .16, .073, (x1 - x0) / n - .02, .2, .01);
    g.set('#66635e', .75, .1).box((x0 + x1) / 2, h, -.1, x1 - x0 + .04, .09, .5);
  };
  if (!ends) return run(a, b, y);
  run(a, a + e, y - .26); run(b - e, b, y - .26); run(a + e, b - e, y);
}

function display(g, a, b, y0, y1, frame, z = -.12) {
  const x = (a + b) / 2;
  g.set(frame, .6, .1); for (const k of [a + .045, b - .045]) g.box(k, (y0 + y1) / 2, z + .03, .09, y1 - y0, .14);
  g.box(x, y1 - .04, z + .03, b - a, .08, .14).box(x, y0 + .04, z + .06, b - a + .04, .09, .22);
  glass(g, '#1d262b', -.1).box(x, (y0 + y1) / 2, z, b - a - .16, y1 - y0 - .14, .012);
}
function panelled(g, a, b, y0, y1, col, z = -.1) {
  g.set(col, .6, .08).box((a + b) / 2, (y0 + y1) / 2, z, b - a, y1 - y0, .1).set(shade(col, .82), .6, .08).box((a + b) / 2, (y0 + y1) / 2, z + .052, b - a - .24, y1 - y0 - .2, .012);
}
function shopDoor(g, a, b, y0, y1, z, col, leaves = 1) {
  for (let i = 0; i < leaves; i++) {
    const p = a + (b - a) * i / leaves + .01, q = a + (b - a) * (i + 1) / leaves - .01, x = (p + q) / 2;
    g.set(col, .55, .1); for (const k of [p + .06, q - .06]) g.box(k, (y0 + y1) / 2, z, .12, y1 - y0, .06);
    g.box(x, y1 - .07, z, q - p, .14, .06).box(x, y0 + .22, z, q - p, .44, .06);
    glass(g, '#151c20').box(x, (y0 + .44 + y1 - .14) / 2, z, q - p - .22, y1 - y0 - .58, .015);
    g.set('#a68e5d', .3, .7).box(i ? p + .09 : q - .09, y0 + 1.03, z + .06, .03, .2, .05);
  }
}

function centralFront(g, r, y) {
  // Outline steps from two floors at the corner to three beside the mill.
  const low = 33.98, high = 37.72, wall = poly([[N, 24.9], [M, 24.9], [M, high], [K, high], [K, low], [N, low]]);
  const lower = [[-12.68, -11.6], [-10.42, -9.38], [-8.16, -7.1], [-4.44, -3.38], [-2.08, -1.02], [.2, 1.02]];
  const upper = [[-4.76, -3.76], [-2.42, -1.36], [-.24, .78]];
  const shops = [[-12.62, -7.02, 28.8], [-4.52, .95, 28.72]];
  for (const [a, b] of lower) wall.holes.push(hole((a + b) / 2, 30.12, b - a, 1.82));
  for (const [a, b] of upper) wall.holes.push(hole((a + b) / 2, 33.86, b - a, 1.68));
  for (const [a, b, t] of shops) wall.holes.push(hole((a + b) / 2, 25, b - a, t - 25));
  stucco(g); solid(g, wall, -.34, .34);
  for (const [a, b] of lower) { quoins(g, a, b, 30.12, 31.94); sash(g, r, a, b, 30.12, 31.94); }
  for (const [a, b] of upper) { quoins(g, a, b, 33.86, 35.54); sash(g, r, a, b, 33.86, 35.54); }
  for (const [a, b, t] of shops) quoins(g, a, b, y + .45, t, { lintel: .4, sill: 0, step: .3 });
  diamond(g, -9.85, 33.22); diamond(g, -2.05, 36.88);
  parapet(g, N, K, 34.18); parapet(g, K, M, 37.92);
  // Marble plinth, stained toward the sidewalk.
  for (const [a, b] of [[N, -12.62], [-7.02, -4.52], [.95, M]]) g.set('#858278', .85, 0, 0, 35).box((a + b) / 2, y + .28, .03, b - a, .62, .08);
  // The bar at the corner: red fascia and stall risers around a recess.
  {
    const [a, b, t] = shops[0], f = '#38322f', back = -1.35;
    g.set(f, .6, .1).box((a + b) / 2, t - .05, -.12, b - a, .1, .24).box((a + b) / 2, 28.33, -.1, b - a, .07, .22);
    glass(g, '#1b2024').box((a + b) / 2, 28.56, -.16, b - a, .4, .012);
    for (let i = 0; i < 5; i++) g.set('#b9b19e', .7).box(a + .28 + i * .27, 28.56, -.145, .17, .36, .015);
    g.set(f, .6, .1); for (let i = 0; i <= 12; i++) g.box(a + (b - a) * i / 12, 28.56, -.13, .045, .42, .05);
    g.set(RED, .5, .05).box((a + b) / 2, 28.06, -.03, b - a - .1, .46, .1);
    for (const [p, q] of [[a + .06, -11.28], [-8.62, b - .06]]) { display(g, p, q, y + .92, 27.82, f); panelled(g, p, q, y + .06, y + .9, RED); }
    g.set('#1a1817', .9).box(-9.95, (y + 27.84) / 2, back - .05, 2.7, 27.84 - y, .06).box(-9.95, 27.84, back / 2, 2.7, .05, -back);
    for (const [x, e] of [[-11.28, 1], [-8.62, -1]]) { glass(g, '#1b2328', -.06).box(x, (y + .9 + 27.8) / 2, back / 2, .02, 26.9 - y, -back - .1); g.set(f, .6, .1).box(x, y + .45, back / 2, .08, .9, -back).box(x, (y + 27.8) / 2, back + .03, .1, 27.8 - y, .1); }
    shopDoor(g, -10.95, -9.05, y + .02, 27.55, back + .02, f, 2);
    g.set('#76716a', .9, 0, 0, 1).box(-9.95, y - .02, back / 2, 2.6, .07, -back);
  }
  // Lobby of the flats, painted brown, with a wide window beside the door.
  {
    const [a, b, t] = shops[1], back = -1.15;
    g.set(BROWN, .6, .08).box((a + b) / 2, t - .05, -.12, b - a, .1, .24).box((a + b) / 2, 27.98, -.08, b - a, .3, .2);
    glass(g, '#20282d', -.05).box((a + b) / 2, 28.4, -.16, b - a, .52, .012);
    g.set(BROWN, .6, .08); for (let i = 0; i <= 5; i++) g.box(a + (b - a) * i / 5, 28.4, -.13, .07, .54, .07);
    display(g, a + .06, -3.1, y + .92, 27.84, BROWN); panelled(g, a + .06, -3.1, y + .04, y + .9, BROWN);
    display(g, -1.1, b - .06, y + .92, 27.84, BROWN); panelled(g, -1.1, b - .06, y + .04, y + .9, BROWN);
    for (const [x, e] of [[-3.1, 1], [-1.1, -1]]) { glass(g, '#1b2328', -.1).box(x, (y + .9 + 27.8) / 2, back / 2, .02, 26.9 - y, -back - .1); g.set(BROWN, .6, .08).box(x, y + .45, back / 2, .08, .9, -back); }
    g.set('#1c1a18', .9).box(-2.1, 27.84, back / 2, 2, .05, -back).set('#ffe9bd', .4, 0, -1).cyl(-2.1, 27.8, back / 2, .09, .03, 12);
    shopDoor(g, -2.75, -1.45, y + .02, 27.5, back, BROWN); g.set(BROWN, .6, .08).box(-2.1, 27.68, back, 2, .34, .08).box(-2.95, (y + 27.8) / 2, back, .3, 27.8 - y, .08).box(-1.27, (y + 27.8) / 2, back, .34, 27.8 - y, .08);
    g.set('#c2b697', .9, 0, 0, 1).box(-2.1, y - .02, back / 2, 1.95, .07, -back);
    // Entry phone with a blue key safe on the last quoin.
    g.set('#2d2f31', .4, .4).box(1.12, y + 1.45, .1, .2, .3, .07).set('#2550a4', .5, .1).box(1.02, y + 1.5, .15, .14, .2, .05).set('#9a9d9d', .4, .6).box(1.16, y + 1.45, .14, .1, .24, .01);
  }
  for (const x of [-12.9, -.55]) g.set('#d8d8d2', .5).sph(x, 32.75, .1, .06, 8, 5);
}

function depotFront(g, r, W) {
  // z points at Depot and x runs back toward the corner here.
  const top = 33.98, y = s => W.groundAt(...cornerPoint(s, N - .8)), wall = rect(-E, 24.9, -F - .34, top); // butts behind the Central front
  const upper = [[1.16, 2.5], [3.5, 4.6], [5.76, 6.96], [8.6, 9.9], [10.9, 12.2], [13.2, 14.45]], small = [[5.72, 7.02], [8.55, 9.65], [10.85, 11.95]];
  for (const [a, b] of upper) wall.holes.push(hole(-(a + b) / 2, 30.04, 1.05, 1.84));
  for (const [a, b] of small) wall.holes.push(hole(-(a + b) / 2, 27.78, .84, .84));
  wall.holes.push(hole(-13.7, 25, .98, 3.44), hole(-2.04, 25, 1.96, 3.62));
  stucco(g, .93); solid(g, wall, -.34, .34);
  for (const [a, b] of upper) { const x = -(a + b) / 2; quoins(g, x - .525, x + .525, 30.04, 31.88, { sill: 0 }); sash(g, r, x - .525, x + .525, 30.04, 31.88); }
  brick(g, .85).box(-7.75, 29.99, .055, 14.2, .1, .12);
  for (const [a, b] of small) { const x = -(a + b) / 2; quoins(g, x - .42, x + .42, 27.78, 28.62, { lintel: .3, step: .2 }); glass(g, '#11171a').box(x, 28.2, -.16, .84, .84, .02); g.set('#2a2827', .6, .2); for (const k of [-.21, 0, .21]) g.box(x + k, 28.2, -.08, .025, .84, .025); g.box(x, 28.2, -.08, .84, .025, .025); }
  quoins(g, -14.19, -13.21, y(13.7) + .3, 28.44, { sill: 0, foot: 0 }); shopDoor(g, -14.17, -13.23, y(13.7) + .06, 28.05, -.2, '#3a3532'); g.set('#3a3532', .6).box(-13.7, 28.24, -.2, .98, .36, .07);
  diamond(g, -4.13, 33.18, .42, .34); diamond(g, -11.6, 33.18, .42, .34);
  parapet(g, -E, -F, 34.18);
  // The bar's side window under a second red fascia.
  { const a = -3.02, b = -1.06, f = '#38322f', q = y(2); quoins(g, a, b, q + .4, 28.62, { lintel: .36, sill: 0, step: .32 }); g.set(f, .6, .1).box(-2.04, 28.26, -.1, b - a, .07, .2); for (let i = 0; i < 6; i++) g.set(i ? '#b9b19e' : f, .7).box(a + .3 + i * .27, 28.44, -.14, .17, .26, .015); glass(g).box(-2.04, 28.44, -.16, b - a, .34, .012);
    g.set(RED, .5, .05).box(-2.04, 27.99, -.03, b - a - .08, .44, .1); display(g, a + .04, b - .04, q + .76, 27.74, f); panelled(g, a + .04, b - .04, q + .08, q + .74, RED); }
  for (let s = F; s < E - .1; s += 1.46) g.set('#858278', .85, 0, 0, 35).box(-(s + .73), y(s + .73) + .1, .03, 1.47, .5, .08);
  // Painted downspout against the warehouse.
  g.set('#77736b', .6, .2).box(-E + .22, 32.9, .16, .34, .36, .28).cyl(-E + .22, (y(E) + 32.7) / 2, .13, .065, 32.7 - y(E), 10);
  g.set('#3a332f', .7).box(-7.55, 28.86, .08, .18, .26, .14); g.set('#cfcdc5', .5).sph(-8.3, 28.35, .14, .07, 8, 5); 
}

// Two stuccoed rooms with deep gray gutters on the upper roof.
function rooms(g, r) {
  const mem = c => g.set(c, .93, 0, 0, 15), y0 = 33.3;
  mem('#8c8881').box((F + E) / 2, y0, (N + K) / 2, E - F - .5, .1, K - N - .4); mem('#8a867f').box((F + E) / 2, 36.9, (K + M) / 2, E - F - .5, .1, M - K - .3);
  // The third floor stands on the wall between the two roofs.
  stucco(g, .95).box((F + .34 + E) / 2, 35.55, K + .17, E - F - .34, 4.35, .34); g.push(0, 0, K, 0, Math.PI); parapet(g, -E, -F, 37.92, 0); 
  { const a = -4.1, b = -2.35; g.set(TRIM, .6, .1).box((a + b) / 2, 34.6, .03, b - a, 1.35, .08); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) glass(g, '#46535a').box(a + .22 + i * .44, 34.3 + j * .62, .075, .38, .54, .012); } g.pop();
  for (const [a, b, c, d, y1, k] of [[4.35, 10.95, -4.3, M, 40.72, 0], [10.9, E, -7.6, M, 42.1, 1]]) {
    stucco(g, .97 - k * .03).box((a + b) / 2, (36 + y1) / 2 - (k ? 1.4 : 0), (c + d) / 2, b - a, y1 - 36 + (k ? 2.8 : 0), d - c);
    g.set('#5b5955', .7, .15).box((a + b) / 2 - .1, y1 + .02, (c + d) / 2 - .12, b - a + .55, .3, d - c + .5); mem('#85817a').box((a + b) / 2 - .1, y1 + .2, (c + d) / 2 - .12, b - a + .45, .08, d - c + .4);
    const x = b - .25; g.set('#5b5955', .7, .15).box(x, y1 - .32, c - .16, .28, .36, .26).cyl(x, (y1 + 34) / 2, c - .1, .07, y1 - 34.4, 10);
  }
  for (const s of [8.05, 6.5, 4.87]) { g.set(TRIM, .6, .1).box(s, 38.6, -4.32, .76, .86, .06); glass(g, '#1a2226').box(s, 38.6, -4.36, .58, .68, .02); }
  g.set('#33322f', .6, .1).box(11.6, 39.1, -7.62, 1.02, 1.86, .06); glass(g, '#11181d').box(11.6, 39.1, -7.66, .86, 1.7, .02); g.set('#33322f', .6).box(11.6, 39.1, -7.68, .86, .05, .02);
}

// Dark red warehouse with ribbon windows under the coping only.
function warehouse(g, r, W) {
  const a = E, b = 38.7, c = -14.1, d = .4, top = 48.36, y = s => W.groundAt(...cornerPoint(s, c - .6));
  g.push(0, 0, c, 0, Math.PI);
  const wall = rect(-b, 25.4, -a, top), rib = [[16.1, 20.45, 4], [21.2, 27.3, 5], [28.1, 31.85, 3]];
  for (const [p, q] of rib) wall.holes.push(hole(-(p + q) / 2, 45.1, q - p, 1.38));
  wall.holes.push(hole(-30.85, 29.35, 3.1, 3.15), hole(-34.05, 25.5, 1.02, 2.95), hole(-31.2, 25.5, 1.24, 3.05));
  g.set(BLOCK, .92, 0, 0, 40); solid(g, wall, -.34, .34);
  for (const [p, q, n] of rib) {
    g.set('#3a2c29', .9).box(-(p + q) / 2, 45.8, -.3, q - p, 1.38, .03); const w = (q - p) / n;
    for (let i = 0; i < n; i++) { g.set('#a7a394', .85).box(-q + (i + .5) * w, 45.75, -.25, w - .13, 1.24, .03).set('#8b877b', .85); for (let k = 1; k < 4; k++) g.box(-q + i * w + .065 + (w - .13) * k / 4, 45.75, -.225, .02, 1.24, .02); }
    block(g, .8).box(-(p + q) / 2, 45.05, .03, q - p + .1, .1, .1);
  }
  g.set('#39424a', .7, .15).box(-30.85, 30.92, -.2, 3.1, 3.15, .05); for (const k of [-.52, .52]) g.set('#2c343b', .7).box(-30.85 + k, 30.92, -.17, .04, 3.15, .02);
  g.set('#2e2724', .8).box(-34.05, 26.97, -.22, 1.02, 2.95, .05).box(-31.2, 27.02, -.22, 1.24, 3.05, .05); g.set('#77736b', .9, 0, 0, 15).box(-31.2, y(31.2) + .06, .2, 1.4, .18, .6);
  for (const s of [31.17, 29.03]) g.set('#9c9b94', .7).box(-s, 38.24, .03, .24, .3, .06);
  for (let s = a; s < b - .1; s += 2.36) g.set('#6b655d', .9, 0, 0, 15).box(-(s + 1.18), y(s + 1.18) + .06, .025, 2.37, .36, .06);
  g.pop();
  block(g, .95).box(a + .17, 40.8, (c + d) / 2, .34, 15.1, d - c).box(b - .17, 36.9, (c + d) / 2, .34, 23, d - c).box((14.4 + b) / 2, 37, d - .17, b - 14.4, 22.6, .34);
  g.set('#6b665f', .75, .1); for (const [x, z, w, l] of [[(a + b) / 2, c + .2, b - a + .1, .5], [(a + b) / 2, d - .2, b - a + .1, .5]]) g.box(x, top + .04, z, w, .09, l); for (const x of [a + .2, b - .2]) g.box(x, top + .04, (c + d) / 2, .5, .09, d - c);
  g.set('#8d8a84', .93, 0, 0, 15).box((a + b) / 2, 47.66, (c + d) / 2, b - a - .6, .12, d - c - .6);
  g.set('#a29f98', .8).box(25.9, 48.05, -11.7, 3.6, .8, 3.2);
}

// Corrugated bin room with the salvage yard's old sign, and the brick
// elevator heads behind it.
function headhouse(g) {
  const x0 = 14.35, x1 = 25.4, z0 = .32, z1 = 5.4, y0 = 46.3, y1 = 52.75, yellow = '#a5a18c';
  g.set(yellow, .7, .15).box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  for (let i = 0; i < 28; i++) g.set(shade(yellow, i % 2 ? .82 : 1.06), .7, .15).box(x0 + (i + .5) * (x1 - x0) / 28, (y0 + y1) / 2, z0 - .012, .13, y1 - y0, .05);
  for (let i = 0; i < 13; i++) g.set(shade(yellow, i % 2 ? .82 : 1.06), .7, .15).box(x0 - .012, (y0 + y1) / 2, z0 + (i + .5) * (z1 - z0) / 13, .05, y1 - y0, .13);
  g.set('#8f8b7c', .6, .2).box((x0 + x1) / 2, y1 + .06, (z0 + z1) / 2, x1 - x0 + .4, .16, z1 - z0 + .4);
  block(g, 1).box((x0 + 31) / 2, 49.6, 10.1, 31 - x0, 6.6, 8.6).box(17.4, 53.6, 7.95, 5.4, 3.3, 4.9);
  g.set('#393635', .7, .1).box(17.4, 55.36, 7.95, 5.9, .26, 5.4).set('#5f5b55', .8).box((x0 + 31) / 2, 52.96, 10.1, 31 - x0 + .2, .12, 8.8);
  g.set('#2f3a42', .2, .4).box(x0 - .02, 50, 6.55, .05, 1.1, 1.2).set('#c8c5bc', .7).box(x0 - .04, 50, 5.92, .06, 1.2, .1);
  g.set('#6a6864', .5, .5).cyl(22, 55, 8.2, .025, 4.2, 5).cyl(22, 57.4, 8.2, .012, 1.4, 4);
}

// Gray party wall of the mill above the shops, with a parapet in steps.
function millGable(g, r) {
  g.push(0, 0, M, 0, Math.PI);
  const steps = [[.35, 44.75], [.72, 44.75], [.72, 45.6], [1.05, 45.6], [1.05, 46.3], [1.55, 46.3], [1.55, 46.95], [12.6, 46.95], [12.6, 46.5], [13.2, 46.5], [13.2, 46.05], [13.9, 46.05], [13.9, 45.5], [14.6, 45.5]];
  const wall = poly([[-.35, 33], ...steps.map(([s, y]) => [-s, y]), [-14.6, 33]]); wall.holes.push(hole(-2.4, 39.6, 1.2, 2.24, 1));
  g.set('#62605f', .92, 0, 0, 23); solid(g, wall, -.9, .96);
  g.set('#5a5755', .8, 0, 0, 15); for (let i = 0; i + 1 < steps.length; i += 2) g.box(-(steps[i][0] + steps[i + 1][0]) / 2, steps[i][1] + .05, -.1, steps[i + 1][0] - steps[i][0] + .16, .13, .56);
  sash(g, r, -3, -1.8, 39.6, 41.66, 4, 2); g.set('#4c4a49', .9, 0, 0, 15).box(-2.4, 39.55, .1, 1.45, .12, .2).box(-11.25, 44.1, .062, .62, .9, .02);
  // Patches where the paint has come away from the brick.
  for (let i = 0; i < 16; i++) { const x = -(1.6 + r() * 11), y = 42.8 + r() * 3.4; g.set(['#86827e', '#5b5553', '#7a4f41'][r() * 3 | 0], .95).box(x, y, .064, .16 + r() * .5, .07 + r() * .1, .008); }
  g.pop();
}

function lettering(mesh, r) {
  const plate = (name, w, h, x, y, z, turn, mat) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name; f.position.set(x, y, z); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  plate('white_lily_flats_window', 1.02, .42, F + .1, 26.95, -.07, -Q, paintSign(408, 168, '#1d262b', p => {
    p.fillStyle = '#e9e8e2'; p.save(); p.translate(204, 60); p.scale(.72, 1); p.font = '900 88px "Arial Narrow", "Helvetica Neue", sans-serif'; p.fillText('WHITE LILY', 0, 0, 500); p.restore();
    p.font = 'bold 36px "Arial Narrow", sans-serif'; p.fillText('FLATS', 204, 132, 110);
    p.strokeStyle = '#e9e8e2'; p.lineWidth = 3; for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { p.beginPath(); p.moveTo(204 + e * (74 + i * 11), 134); p.quadraticCurveTo(204 + e * (84 + i * 11), 122, 204 + e * (90 + i * 11), 124); p.moveTo(204 + e * (74 + i * 11), 134); p.quadraticCurveTo(204 + e * (84 + i * 11), 145, 204 + e * (90 + i * 11), 142); p.stroke(); }
  }, .12));
  // Only SALVAGE and the end of the word before it can be read today.
  // White slab capitals on the bar's two red fascias, a small dark jaguar
  // walking inward at each end of the long one.
  const slab = (p, text, x, y, size, w) => { p.fillStyle = '#ece7dc'; p.strokeStyle = '#ece7dc'; p.lineWidth = size * .07; p.lineJoin = 'round'; p.font = `900 ${size}px Rockwell, "Roboto Slab", Georgia, serif`; const gap = w / (text.length - 1 || 1); [...text].forEach((c, i) => { p.strokeText(c, x - w / 2 + gap * i, y); p.fillText(c, x - w / 2 + gap * i, y); }); };
  const cat = (p, x, y, d) => { p.save(); p.translate(x, y); p.scale(d, 1); p.fillStyle = '#231214'; p.beginPath(); p.ellipse(0, -2, 22, 8, 0, 0, 7); p.ellipse(25, -8, 8, 6.5, .2, 0, 7); p.fill(); p.strokeStyle = '#231214'; p.lineCap = 'round'; p.lineWidth = 6; p.beginPath(); for (const [a, b] of [[-17, -22], [-9, -6], [11, 7], [18, 23]]) { p.moveTo(a, 0); p.lineTo(b, 17); } p.stroke(); p.lineWidth = 3.5; p.beginPath(); p.moveTo(-20, -4); p.bezierCurveTo(-34, -6, -34, -20, -26, -20); p.stroke(); p.restore(); };
  plate('jaguar_room_sign', 5.44, .44, F - .026, 28.06, -9.82, -Q, paintSign(1360, 110, RED, p => { slab(p, 'THE JAGUAR ROOM', 700, 58, 56, 600); cat(p, 330, 56, 1); cat(p, 1070, 56, -1); }, .08));
  plate('cocteles_sign', 1.86, .42, 2.04, 27.99, N - .026, Math.PI, paintSign(520, 118, RED, p => slab(p, 'CÓCTELES', 260, 62, 58, 340), .08));
  plate('salvage_sign', 9.4, 2.5, 19.7, 51.25, .32 - .05, Math.PI, paintSign(940, 250, '#aca37a', p => {
    for (let i = 0; i < 48; i++) { p.fillStyle = i % 2 ? '#a0976f' : '#b4ab82'; p.fillRect(i * 19.6, 0, 19.6, 250); }
    p.fillStyle = '#56615f'; p.font = '900 150px "Arial Narrow", "Helvetica Neue", sans-serif'; p.fillText('RAIL SALVAGE', 470, 130, 900);
    p.globalAlpha = .4; for (let i = 0; i < 48; i++) { p.fillStyle = i % 3 ? '#a0976f' : '#b4ab82'; p.fillRect(i * 19.6, 0, 3, 250); }
  }, 0));
}

export function lilyCorner(W, add) {
  const g = new Geo(), r = rng(1527), y = W.groundAt(...cornerPoint(F - .8, -8)), walls = [];
  g.push(F, 0, 0, 0, -Q); centralFront(g, r, y); g.recordWall(walls, N, 0, M, 0, 29.2, 33.9); g.pop();
  g.push(0, 0, N, 0, Math.PI); depotFront(g, r, W); g.recordWall(walls, -E, 0, -F, 0, 28.7, 29.95); g.pop();
  rooms(g, r); warehouse(g, r, W); headhouse(g); millGable(g, r);
  walls.push([15.3, -13.9, 38.5, -13.9, 32.8, 44.9], [15.2, -13.9, 15.2, .1, 34.5, 48.1], [38.5, -13.9, 38.5, .1, 27, 48.1]);
  const mesh = add(g, O[0], 0, O[1], TURN); mesh.name = 'white_lily_corner'; mesh.material = street({ mirror: mirrorGlass([148.6, 29, -988.6], 20, .32) }); mesh.userData.solidWalls = walls;
  lettering(mesh, r);
}
