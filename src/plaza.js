// First Tennessee Plaza's foot and roof, and the low buildings behind it. The shaft itself is facade.js's glass wall on the outline in traced.json: two notched
// ends and, for its first fifteen rows of panes, slots in its long sides. Heights and outlines are from the LiDAR (2016); the slots, the bands and the glass
// roofs' ends from photographs. The glazing at street level, the connector to the garage and the yellow building's sides and State Street front are guesses.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';
import { face, lit, shade } from './crossover.js'; import { glazed } from './courtblock.js';
import { roofColor } from './roofColor.js';
// DECK: the two runs of railing, either side of the footbridge, whose drawn deck is 6 m wide about u = 42.4.
// APRON: the level deck behind the coping, as u0, u1, v0 and height. By the garage the LiDAR drops from 31.45 to 31.09 m.
const DECK = [[4, 39.4], [45.4, 53.3]], APRON = [[4, 51.6, 70, 31.45], [48, 51.6, 64, 31.45, 70], [51.6, 53.4, 70, 31.09]], WALL = [[507.6, 26.9, 494.6, .5], [480.8, 44.4, 507.6, 26.9]], RY = .4217, BAND = '#4a4b4d', RAIL = '#2b2f33', ROW = 1.848, BAY = 1.553;

// a wall of mirror glass from `a` to `b`: panes in the shaft's own grid. y0 and y1 may be functions of the way along, for a wall under a slope
function glassWall(G, r, a, b, y0, y1, { col = '#4e6068', top = 38.5, back = 0, dark = 0 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / BAY)), lo = typeof y0 === 'function' ? y0 : () => y0, hi = typeof y1 === 'function' ? y1 : () => y1;
  face(G, a, b, () => {
    for (let i = 0; i < n; i++) {
      const x0 = L * i / n, x1 = L * (i + 1) / n, b0 = lo(x0), b1 = lo(x1), t0 = hi(x0), t1 = hi(x1), low = Math.min(b0, b1), high = Math.max(t0, t1);
      for (let k = Math.floor((low - top) / ROW); top + k * ROW < high; k++) {
        const s0 = top + k * ROW, s1 = s0 + ROW, c = (x, s, l, h) => [x, Math.min(Math.max(s, l), h), -back], A = c(x0, s0, b0, t0), B = c(x1, s0, b1, t1), C = c(x1, s1, b1, t1), E = c(x0, s1, b0, t0); if (C[1] - B[1] < .02 && E[1] - A[1] < .02) continue;
        // A pane cut by a sloping eave can end in a point on either side.
        G.set(shade(dark ? '#1c2124' : col, .84 + r() * .3), .05 + r() * .03, dark ? .6 : .92);
        if (C[1] > B[1]) G.tri(A, B, C);
        if (E[1] > A[1]) G.tri(A, C, E);
        if (s0 > Math.max(b0, b1) + .05 && s0 < Math.min(t0, t1)) G.set(RAIL, .4, .6).box((x0 + x1) / 2, s0, .015 - back, x1 - x0, .07, .05);
      }
    }
    for (let i = 0; i <= n; i++) { const x = L * i / n, h = hi(x) - lo(x); if (h > .1) G.set(RAIL, .4, .6).box(Math.min(Math.max(x, .04), L - .04), lo(x) + h / 2, .02 - back, .075, h, .07); }
  });
}
// the dark metal band that runs round under the shaft's glass
const band = (G, a, b, y0 = 36.45, y1 = 38.5) => face(G, a, b, L => { G.set(BAND, .42, .55, 0, 5).box(L / 2, (y0 + y1) / 2, .06, L + .12, y1 - y0, .14).set(shade(BAND, .7), .4, .6).box(L / 2, y1 - .05, .1, L + .2, .12, .24).box(L / 2, y0 + .05, .1, L + .2, .1, .22); });
// a glass roof leaning on the shaft: from height h1 at its wall (v1) to h0 at v0, with a metal band across it, and a wall of glass under each end
function lean(G, r, u0, u1, v1, h1, v0, h0, foot, { bands = [], south = 1 } = {}) {
  const n = Math.round((u1 - u0) / BAY), len = Math.hypot(v0 - v1, h1 - h0), m = Math.max(2, Math.round(len / 2.45)), P = (u, t, o = 0) => { const k = o / len, dv = v0 - v1, dh = h0 - h1; return [u, h1 + dh * t + Math.abs(dv) * k, v1 + dv * t + (h1 - h0) * Math.sign(dv) * k]; };
  const quad = (a, b, c, d) => south > 0 ? G.quad(a, b, c, d) : G.quad(b, a, d, c), cut = [0, 1, ...bands.flat()].concat(Array.from({ length: m - 1 }, (_, i) => (i + 1) / m).filter(t => !bands.some(([a, b]) => t > a - .06 && t < b + .06))).sort((a, b) => a - b);
  for (let j = 0; j + 1 < cut.length; j++) {
    const t0 = cut[j], t1 = cut[j + 1], solid = bands.some(([a, b]) => (t0 + t1) / 2 > a && (t0 + t1) / 2 < b);
    for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; if (solid) G.set(shade(BAND, .95 + r() * .1), .42, .55, 0, 5); else G.set(shade('#4e6068', .8 + r() * .3), .05 + r() * .04, .9); quad(P(a, t1), P(b, t1), P(b, t0), P(a, t0)); }
    if (j) G.set(RAIL, .4, .6).bar(P(u0, t0, .03), P(u1, t0, .03), .05, 4);
  }
  for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, w = i === 0 || i === n ? .13 : .05; G.set(RAIL, .4, .6).bar(P(u, 0, .03), P(u, 1, .03), w, 4); }
  const V = Math.abs(v0 - v1), a = [u1, south > 0 ? v0 : v1], b = [u1, south > 0 ? v1 : v0], c = [u0, a[1]], d = [u0, b[1]], y = south > 0 ? s => h0 + (h1 - h0) * s / V : s => h1 + (h0 - h1) * s / V;
  glassWall(G, r, a, b, foot, y); glassWall(G, r, d, c, foot, s => y(V - s));
}
function tower(G, W) {
  const r = rng(27), h = (u, v) => W.groundAt(355.5 + u * Math.cos(RY) + v * Math.sin(RY), 30.3 - u * Math.sin(RY) + v * Math.cos(RY));
  // the plan at street level, walked with the outside on the left hand of `face`: west end with its notch, the sides with their slots
  const W1 = [[.6, .8], [.6, 10.5], [6.8, 15.78], [6.8, 18.32], [.6, 23.6], [.6, 33.3]], S1 = [[.6, 33.3], [2.65, 33.3], [4.14, 32.47], [5.65, 32.47]], S2 = [[45.25, 32.47], [46.76, 32.47], [48.25, 33.3], [50.3, 33.3]], E1 = [[50.3, 33.3], [50.3, 23.6]], E2 = [[50.3, 10.5], [50.3, .8]], N1 = [[50.3, .8], [48.25, .8], [46.76, 1.63], [45.25, 1.63]], N2 = [[5.65, 1.63], [4.14, 1.63], [2.65, .8], [.6, .8]];
  const low = (a, b) => Math.min(h(...a), h(...b), h((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - .3;
  for (const run of [W1, S1, S2, E1, E2, N1, N2]) for (let i = 0; i + 1 < run.length; i++) { const a = run[i], b = run[i + 1]; band(G, a, b); glassWall(G, r, a, b, run === E1 || run === E2 || run === N1 ? 31.6 : low(a, b), 36.5, { dark: 1, top: 36.5, back: .05 }); }
  // the slots end under a slope of glass, one row high
  for (const [q, s] of [[[2.65, 5.65, 4.14, 5.65], -1], [[45.25, 48.25, 45.25, 46.76], -1], [[2.65, 5.65, 4.14, 5.65], 1], [[45.25, 48.25, 45.25, 46.76], 1]]) { const v = s < 0 ? .8 : 33.3, w = s < 0 ? 1.63 : 32.47; G.set('#4e6068', .05, .92).quad([q[0], 66.2, v], [q[1], 66.2, v], [q[3], 66.2 - ROW, w], [q[2], 66.2 - ROW, w]); }
  // the two glass roofs: a small one over Church Avenue's side, a great one to the south
  lean(G, r, 5.7, 45.2, .8, 43.25, -8.2, 34.45, 31.6, { bands: [[.6, .78]], south: -1 }); lean(G, r, 5.7, 45.2, 33.3, 54.3, 51.3, 36.9, 31.2);
  glassWall(G, r, [45.2, -8.2], [5.7, -8.2], 23, 34.45, { dark: 1, top: 34.45 }); glassWall(G, r, [5.7, -8.2], [5.7, .8], 27, 31.6, { dark: 1, top: 34.45 });
  band(G, [5.7, 51.3], [45.2, 51.3], 35, 36.9); glassWall(G, r, [5.7, 51.3], [45.2, 51.3], 31, 35.05, { dark: 1, top: 35 });
  // the terrace at the east corner and the link to the garage
  G.set('#a39a88', .9, 0, 0, 15).box(48.9, 27.2, 9, 7.4, 8.8, 34.6); face(G, [52.6, -8.3], [45.2, -8.3], L => { G.set('#a39a88', .9, 0, 0, 15).box(L / 2, 31.9, -.1, L, 1.7, .3); for (let i = 0; i < 3; i++) G.set('#1c2124', .1, .5).box(1.35 + i * 2.4, 28, .02, 2, 4.6, .08); });
  G.set('#a39a88', .9, 0, 0, 15).box(52.6, 35.3, 16.4, 6, 7.6, 11.4).box(52.6, 34, 24, 6, 4.8, 4).set('#8e8b84', .92).box(50.5, 39.13, 16.4, 12.4, .06, 11.2);
  // a white space frame over the west door, two layers of tube a pyramid deep
  const inside = (u, v) => u > .1 && u < 6.6 - Math.max(0, Math.abs(v - 17.05) - 1.27) * 1.176, K = '#eceae4', y0 = 38.2, y1 = 39.7, lo = [], hi = [], g = 1.32;
  for (let i = 0; i < 6; i++) for (let j = -5; j <= 5; j++) { const u = .25 + i * g, v = 17.05 + j * g; if (inside(u, v)) lo.push([u, y0, v]); if (inside(u + g / 2, v + g / 2) && inside(u + g / 2 - .5, v + g / 2)) hi.push([u + g / 2, y1, v + g / 2]); } G.set(K, .5, .1);
  // Each clipped grid row is continuous and its nodes are in order. One
  // tube per row avoids pairs of coincident end caps at the internal nodes.
  for (const layer of [lo, hi]) for (const axis of [0, 2]) {
    const rows = new Map();
    for (const point of layer) {
      const row = rows.get(point[axis]);
      if (row) row[1] = point; else rows.set(point[axis], [point]);
    }
    for (const [a, b] of rows.values()) if (b) G.bar(a, b, .05, 4);
  }
  for (const a of hi) for (const b of lo) if (Math.abs(Math.hypot(a[0] - b[0], a[2] - b[2]) - g * .707) < .1) G.bar(a, b, .035, 3); G.set('#dfe3e2', .3, .05); for (const a of hi) for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.tri([a[0] + p * g / 2, y1 + .05, a[2] + q * g / 2], [a[0], y1 + .6, a[2]], [a[0] - q * g / 2, y1 + .05, a[2] + p * g / 2]);
  // the plaza south of it is a deck: its edge over the street, with a gap in the rail for the footbridge
  // these slabs stop at the back of the retaining wall, so no two faces share a plane
  G.set('#9e988c', .92, 0, 0, 15); for (const [u0, u1, v0, y, v1 = 75.8] of APRON) G.box((u0 + u1) / 2, (y + 26.55) / 2, (v0 + v1) / 2, u1 - u0, y - 26.55, v1 - v0);
  face(G, [4, 77.1], [53.4, 77.1], L => { G.set('#a39d90', .92, 0, 0, 15).box(L / 2, 27.2, -.65, L, 9.1, 1.3).set('#6f6b63', .95); for (let i = 1; i < 8; i++) G.box(i * L / 8, 27.2, .005, .05, 9.1, .02); G.set('#8d887c', .9, 0, 0, 15).box(L / 2, 31.62, -.6, L + .1, .3, 1.5); });
  for (const [a, b] of DECK) { G.set('#3a3d40', .5, .5); const n = Math.round((b - a) / 2.2); for (let i = 0; i <= n; i++) G.box(a + (b - a) * i / n, 32.3, 76.5, .05, 1.1, .05); for (const y of [32.05, 32.4, 32.83]) G.box((a + b) / 2, y, 76.5, b - a, .045, .045); }
  // on the roof: a drum for the lifts and a gray box
  G.set('#55585b', .7, .2, 0, 5).cyl(25.4, 128.23, 17, 8.4, 3.54, 8, 1, 0, Math.PI / 8).set(roofColor(W, 536, 3790), .8).box(25.4, 130.1, 17, 12.6, .2, 12.6);
  // The 2016 lift box is 10 m square with its roof at 135.75. The larger
  // white sign screen in the 2025 photos rises to 139 m on its 12 m plinth.
  G.set('#8d9092', .85).box(25.4, 132.96, 16.9, 10, 5.52, 10);
  for (let i = 0; i < 4; i++) {
    G.push(25.4, 0, 16.9, 0, i * Math.PI / 2);
    G.set('#d6d8d9', .6, .14).box(0, 134.53, 5.91, 11.78, 8.66, .16);
    G.set('#9a9da0', .55, .3).box(0, 138.93, 5.91, 12.04, .14, .25);
    for (const x of [-4, -2, 0, 2, 4]) G.box(x, 134.53, 6, .035, 8.66, .04);
    G.pop();
  }
}
// The yellow building on State Street: painted render over two stories at the front and three at the back, a stepped gable at each end, a low roof between
function yellow(G, W) {
  const r = rng(804), Y = '#d6c196', TRIM = '#8a6a4c', DK = '#3a3a38', h = (u, v) => W.groundAt(462.6 + u * .9167 + v * .3996, 14.3 - u * .3996 + v * .9167), lowest = 13.5, wall = (a, b, y1, f) => face(G, a, b, L => { G.set(Y, .92, 0, 0, 15).box(L / 2, (y1 + lowest) / 2, -.15, L, y1 - lowest, .3); f?.(L); }), win = (x, y, w, t, nx = 1, ny = 2) => glazed(G, r, x, y, w, t, nx, ny, { z: .02, frame: '#5a4a3a', sill: '#b89f74', blind: .25 });
  // the back, measured square on in a photograph: x runs from its south corner
  const steps = [[0, 1.95, 24.2], [1.95, 3.95, 25.1], [3.95, 11, 25.7], [11, 13.6, 25.05]];
  face(G, [34, .5], [34, -13.1], () => { for (const [a, b, t] of steps) { G.set(Y, .92, 0, 0, 15).box((a + b) / 2, (t + lowest) / 2, -.15, b - a, t - lowest, .3); G.set(shade(Y, .82), .85).box((a + b) / 2, t + .03, -.15, b - a + .1, .09, .42); }
    win(3.28, 21.5, 1.3, 2.6); win(10.15, 21.5, 1.25, 2.6); win(6.7, 20.85, 1.2, 1.3, 2, 1); win(7.85, 23.75, 1.2, 1.3, 1, 2); const g = h(34.5, -5) - .1; G.set('#4a3c30', .8, 0, 0, 5).box(5, (17.9 + g) / 2, .02, 2.8, 17.9 - g, .1).set('#5d4a39', .8); for (let i = 1; i < 6; i++) G.box(5, g + (17.9 - g) * i / 6, .08, 2.7, .03, .03); G.set('#2f2b28', .7).box(8.15, (17.1 + g) / 2, .03, .95, 17.1 - g, .1).set(shade(Y, .7), .9).box(5, 18, .05, 3.1, .16, .16); G.set('#a79878', .6, .2).bar([12.9, g, .1], [12.9, 24.6, .1], .06, 6); });
  // the long sides under the eaves, and the short wall where the building steps in by a parking bay
  wall([0, .5], [34, .5], 24.35, L => { for (const x of [7, 12.4, 17.8, 23.2, 28.6]) win(x, 21.7, 1.25, 1.9); G.set('#8b8478', .5, .4).box(L / 2, 24.33, .12, L, .14, .2); for (const x of [9.8, 24.2]) G.bar([x, 19.4, .1], [x, 24.3, .1], .05, 6); }); wall([34, -13.1], [23.6, -13.1], 24.8, () => { for (const x of [2.4, 6.4]) win(x, 21.4, 1.25, 2.2); }); wall([23.6, -13.1], [23.6, -15.2], 24.8); wall([23.6, -15.2], [0, -15.2], 24.8, () => { for (const x of [3, 7.6, 12.2, 16.8, 21]) win(x, 21.9, 1.25, 2); });
  // the front on State Street
  wall([0, -15.2], [0, .5], 25.85, L => { const g = h(-1, -7); G.set(shade(Y, .82), .85).box(L / 2, 25.88, -.1, L + .1, .1, .5).set(TRIM, .8, 0, 0, 5).box(L / 2, 23.05, .06, L, .34, .12); for (const x of [2, 5.95, 9.85, 13.8]) win(x, 24.2, 1.5, 1.35, 2, 1); for (const x of [2.3, 6, 13.3]) glazed(G, r, x, g + 1.75, 2.9, 2.3, 3, 1, { z: .02, frame: '#4a3c30', blind: 0 }); G.set('#3b2f28', .6).box(9.65, g + 1.3, .03, 1.9, 2.6, .1).set('#24282a', .1, .4).box(9.65, g + 1.5, .08, 1.5, 1.7, .03); });
  // dark roll roofing in two low slopes, behind parapets whose backs are bare brick
  const R = (a, b, c, d) => G.set(roofColor(W, 812), .95, 0, 0, 15).quad(a, b, c, d); R([.3, 24.05, .3], [33.8, 24.05, .3], [33.8, 25.4, -7], [.3, 25.4, -7]); R([33.8, 24.2, -13], [.3, 24.2, -13], [.3, 25.4, -7], [33.8, 25.4, -7]); G.set(roofColor(W, 812), .95, 0, 0, 15).box(11.9, 24, -14, 23.2, .1, 2.1);
  G.set('#7a4737', .92, 0, 0, 16).box(.38, 25.05, -7.3, .12, 1.5, 15.2).box(33.62, 24.9, -7, .1, 1.3, 7).box(24.9, 25.2, -12.6, 1.3, 1.9, .9).set(DK, .8).box(24.9, 26.2, -12.6, 1.5, .1, 1.1);
}
// the wall that holds the car park south of it up over the lower one: a curb a meter wide on top, as the ground under it takes two to fall
function retaining(G) { for (const [a, b, t0, t1] of [[[507.6, 26.9], [494.6, .5], 19, 19.95], [[480.8, 44.4], [507.6, 26.9], 19.2, 19]]) face(G, a, b, L => { G.set('#9a958a', .92, 0, 0, 15); const q = (z, k) => k > 0 ? G.quad([0, 12, z], [L, 12, z], [L, t1, z], [0, t0, z]) : G.quad([L, 12, z], [0, 12, z], [0, t0, z], [L, t1, z]); q(.3, 1); q(-1.2, -1); G.quad([0, t0, .3], [L, t1, .3], [L, t1, -1.2], [0, t0, -1.2]).quad([0, 12, -1.2], [0, 12, .3], [0, t0, .3], [0, t0, -1.2]).quad([L, 12, .3], [L, 12, -1.2], [L, t1, -1.2], [L, t1, .3]); for (let i = 1; i < Math.floor(L / 4.6); i++) G.set('#6f6b63', .95).box(i * L / Math.floor(L / 4.6), 15.6, .3, .04, 6.6, .02); }); }
// a hoarding on one steel post, in the car park below the yellow building; its two posters are plain color
function hoarding(G, W) {
  const g = W.groundAt(513.3, -22) - .3; G.push(513.3, 0, -22, 0, -.025).set('#5b4033', .75, .2, 0, 5).cyl(0, (g + 23.4) / 2, 0, .55, 23.4 - g, 14).box(0, 23.7, 0, 14.4, .55, .5).set('#4a4d50', .6, .4).box(0, 23.25, 1.5, 14.8, .06, .8).box(0, 23.25, -1.5, 14.8, .06, .8);
  for (const s of [1, -1]) { G.push(0, 0, 0, 0, s > 0 ? 0 : Math.PI).set('#c9ccca', .6).box(0, 26.2, .45, 14.7, 4.5, .1).set(s > 0 ? '#43678c' : '#b9b3a2', .75, 0, 0, 5).box(0, 26.2, .52, 14.4, 4.2, .04).set(s > 0 ? '#7d9ab3' : '#7f8f7a', .75, 0, 0, 5).box(0, 24.9, .545, 14.4, 1.2, .02); for (let i = -3; i <= 3; i++) G.set('#4a4d50', .6, .4).bar([i * 2.2, 23.3, .4], [i * 2.2, 23.3, 1.9], .04, 4).bar([i * 2.2, 23.6, .25], [i * 2.2, 28.3, .25], .06, 4); G.pop(); } G.pop();
}
// Lettering visible from Gay Street, the courthouse lawn and the far side of the river in 2025.
function towerSigns(plaza) {
  const horizon = paintSign(384, 384, '#d6d8d9', p => {
    p.fillStyle = '#00539a'; p.fillRect(79, 8, 226, 226);
    p.fillStyle = '#bc2d3c'; p.beginPath(); p.moveTo(141, 8);
    p.quadraticCurveTo(249, 28, 305, 188); p.lineTo(305, 8); p.fill();
    p.beginPath(); p.moveTo(141, 8); p.quadraticCurveTo(249, 28, 305, 188);
    p.strokeStyle = 'white'; p.lineWidth = 15; p.stroke();
    p.fillStyle = 'white'; p.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 27 : 68, a = i * Math.PI / 5;
      p.lineTo(168 + Math.sin(a) * r, 145 - Math.cos(a) * r);
    }
    p.fill();
    p.fillStyle = '#074980'; p.font = 'bold 70px Arial, sans-serif';
    p.fillText('FIRST', 192, 278); p.fillText('HORIZON', 192, 347, 348);
  }, .8);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, sign = new T.Mesh(new T.PlaneGeometry(6.52, 6.52), horizon);
    sign.position.set(25.4 + Math.sin(a) * 6.06, 135.25, 16.9 + Math.cos(a) * 6.06);
    sign.rotation.y = a; sign.name = 'first_horizon'; plaza.add(sign);
  }
}

// Riverview Tower. The scan picks out the silver spandrels every 3.81 m,
// three balconies at each end and four terraces on alternate long sides.
// The lowest rows extend the rhythm down to the street by eye.
function riverview(W, add) {
  const G = new Geo(), r = rng(602), radius = 9.5, base = 20.3, walls = [];
  function outline(north, south) {
    const edge = [];
    for (const s of [-1, 1]) {
      const a = s < 0 ? north : south, b = s < 0 ? south : north;
      edge.push([s * (33 - a), s * a]);
      for (let i = -4; i <= 4; i++) {
        const t = i * Math.PI / 16;
        edge.push([s * (20.56 + radius * Math.cos(t)), -s * radius * Math.sin(t)]);
      }
      edge.push([s * (33 - b), -s * b]);
    }
    return edge;
  }
  const edge = outline(12.4, 12.4);
  const wall = (x, z, u, v, lo, hi) => G.quad([x, lo, z], [u, lo, v], [u, hi, v], [x, hi, z]);
  for (let k = -4; k <= 16; k++) {
    // First band centered at 46.86. The terrace parapets reach the tops of the bands.
    const y = 46.86 + k * 3.81 - .665, top = k === 16 ? 111.2 : y + 3.81;
    const north = k < 14 ? 16.55 : k < 16 ? 14.52 : 12.4;
    const south = k < 13 ? 16.55 : k < 15 ? 14.52 : 12.4;
    const ring = outline(north, south);
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length];
      const round = Math.min(Math.abs(x), Math.abs(u)) > 26;
      const balcony = round && (x < 0 ? k >= 9 && k <= 11 : k >= 6 && k <= 8);
      if (k === -4) {
        G.set('#555963', .7, .23, 0, 5);
        wall(x, z, u, v, base, y);
      }
      // Stop at the first terrace. The curved ends have balconies.
      if (k === 12 && !round) G.recordWall(walls, x, z, u, v, base, top);
      G.set(balcony ? '#9ca2ac' : '#78808c', .23, .65);
      wall(x, z, u, v, y, y + (balcony ? 2.1 : 1.33));
      if (balcony) {
        G.set('#88aeb5', .12, .4);
        wall(x, z, u, v, y + 2.1, y + 2.83);
        G.set('#1b242e', .7, .2);
        wall(x, z, u, v, y + 2.83, top);
      } else {
        const n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / 1.55));
        const dx = (u - x) / n, dz = (v - z) / n;
        for (let j = 0; j < n; j++) {
          G.set(shade(round ? '#416272' : '#263744', .87 + r() * .25), .12, .8, r() < .12 ? -.32 : 0);
          wall(x + dx * j, z + dz * j, x + dx * (j + 1), z + dz * (j + 1), y + 1.33, top);
        }
      }
    }
    if (k >= 12 && k <= 15) {
      const s = k % 2 ? -1 : 1, z = s < 0 ? north : south;
      const b = 33 - z, d = k < 14 ? 14.52 : 12.4;
      G.set('#787d80').quad([-s * b, top, s * z], [s * b, top, s * z], [s * (33 - d), top, s * d], [s * (d - 33), top, s * d]);
      G.set('#737781', .36, .48);
      wall(-s * b, s * z, s * b, s * z, top, top + 1.33);
      for (const side of [-1, 1]) wall(side * b, s * z, side * (33 - d), s * d, top, top + 1.33);
    }
  }
  for (let i = 0; i < edge.length; i++) {
    const [x, z] = edge[i], [u, v] = edge[(i + 1) % edge.length];
    G.set('#737781', .49, .35, 0, 5);
    wall(x, z, u, v, 111.2, 115.25);
    G.set(roofColor(W, 17, 4222)).tri([x, 115.25, z], [u, 115.25, v], [0, 115.25, 0]);
  }
  G.set('#868786', .83, 0, 0, 5).box(0, 116.31, 0, 22.4, 2.16, 18.19);
  G.set(roofColor(W, 17, 4504)).box(0, 117.42, 0, 22.65, .16, 18.43).set('#afa99b').cyl(-6.32, 124.05, .45, .11, 13.35, 6, .37);
  const m = add(G, 444.66, 0, 116.1, .431);
  m.name = 'riverview_tower'; m.material = lit();
  m.userData.solidWalls = walls;
  const group = new T.Group();
  group.name = 'riverview_tower_signs'; group.position.copy(m.position); group.rotation.copy(m.rotation);
  m.parent.add(group);
  const truist = paintSign(736, 220, '#281f35', p => {
    p.fillStyle = '#f4eee9'; p.font = 'bold 134px Arial, sans-serif';
    p.fillText('TRUIST', 270, 117, 488);
    // The two T stems run inward from the frame.
    p.strokeStyle = p.fillStyle; p.lineWidth = 17;
    p.strokeRect(551, 33, 154, 154);
    for (const x of [609, 647]) {
      p.fillRect(x - 9, 57, 18, 106);
      p.fillRect(x < 628 ? 551 : x, 101, 58, 18);
    }
  }, 1.5);
  // Wrap the signs around the screen and the top west balcony.
  function curved(w, h) {
    const curve = new T.PlaneGeometry(w, h, 16), pos = curve.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const a = pos.getX(i) / radius;
      pos.setXYZ(i, (radius + .13) * Math.sin(a), pos.getY(i), (radius + .13) * Math.cos(a));
    }
    curve.computeVertexNormals();
    return curve;
  }
  const cgi = paintSign(256, 112, '#777c86', p => {
    p.fillStyle = '#c31831'; p.font = 'bold 107px Arial, sans-serif'; p.fillText('CGI', 128, 58, 247);
  }, .33);
  const mark = new T.Mesh(curved(3.05, 1.38), cgi);
  mark.position.set(-20.56, 89.15, 0); mark.rotation.y = -Math.PI / 2;
  mark.name = 'cgi'; group.add(mark);
  const curve = curved(10.8, 3.85);
  for (const s of [-1, 1]) {
    const sign = new T.Mesh(curve, truist);
    sign.position.set(20.56 * s, 113.24, 0); sign.rotation.y = s * Math.PI / 2;
    sign.name = 'truist'; group.add(sign);
  }
  const south = new T.Mesh(new T.PlaneGeometry(10.8, 3.85), truist);
  south.position.set(0, 113.24, 12.52);
  south.name = 'truist'; group.add(south);
}

export function plaza(W, add) {
  const G = new Geo(), Q = new Geo(); tower(G, W); const m = add(G, 355.5, 0, 30.3, RY); m.material = lit(); m.name = 'plaza_foot';
  Q.push(462.6, 0, 14.3, 0, .4111); yellow(Q, W); Q.pop(); retaining(Q); hoarding(Q, W); const n = add(Q, 0, 0, 0); n.material = lit(); n.name = 'state_street_yellow_building';
  towerSigns(m); riverview(W, add);
}
const plazaPt = (u, v) => [355.5 + u * Math.cos(RY) + v * Math.sin(RY), 30.3 - u * Math.sin(RY) + v * Math.cos(RY)];
// The south deck for walkers: the 4 m ground grid sags toward Main Street, so these carry on level to the railing at v = 76.5.
export const plazaDeck = () => APRON.map(([u0, u1, v0, y, v1 = 76.5]) => {
  const [x0, z0] = plazaPt(u0, (v0 + v1) / 2), [x1, z1] = plazaPt(u1, (v0 + v1) / 2);
  return [x0, y, z0, x1, y, z1, v1 - v0];
});
// what a walker cannot step over here, for pipeline/2g_walk.mjs: [x0, z0, x1, z1, foot, height]
export const plazaWalk = () => [...DECK.map(q => [...q.flatMap(u => plazaPt(u, 76.5)), 31.45, 1.35]), ...WALL.map(q => [...q, 18.9, 1.1])];
