// The Henley Street Crossover and what stands around it: the enclosed footbridge, its stair hall and lift tower, the glass canopies that lead
// to it, the conference center, and the hotel with the tower beside it, at either end. Every size is from the LiDAR and the map; the look is from photographs.
import * as T from 'three';
import { Geo, U, propMat, rng, clamp } from './common.js';
import { roofColor } from './roofColor.js';
// the bridge's own axes: s runs east along Clinch from the stair, v to the south, y is height
const BX = -164.816, BZ = 40.823, BR = .6031, STEEL = '#2c3743', PALE = '#cdd5d0', BRICK = '#7d4434', STONE = '#a99f90', INOX = '#c3c6c6';
const line = pts => s => { let i = 0; while (i + 2 < pts.length && s > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1); };
const floorY = line([[0, 29.05], [12, 29.2], [58, 29.95]]), roofY = line([[16, 32.14], [26, 32.37], [38, 32.6], [54, 32.86], [66, 33]]);

// a slab between four corners given clockwise from above, `th` thick
export function plank(G, a, b, c, d, th) { const lo = p => [p[0], p[1] - th, p[2]], [A, B, C, D] = [a, b, c, d].map(lo); G.quad(a, d, c, b).quad(A, B, C, D); for (const [p, q, P, Q] of [[a, b, A, B], [b, c, B, C], [c, d, C, D], [d, a, D, A]]) G.quad(p, q, Q, P); }
const span = (G, s0, s1, v0, v1, y0, y1, th) => plank(G, [s0, y0, v0], [s1, y1, v0], [s1, y1, v1], [s0, y0, v1], th);

// glass on a pair of light steel trusses, along x from 0 to L, w wide; posts where asked, each [x, side, ground]
function canopy(G, F, L, w, y, posts, { deep = .95, bay = 1.5, col = PALE, r = .07 } = {}) {
  const n = Math.max(2, Math.round(L / bay)), b = L / n, h = w / 2; for (const v of [-h + .2, h - .2]) { G.set(col, .5, .35, 0, 5).box(L / 2, y - .1, v, L, .13, .1).box(L / 2, y - deep, v, L, .13, .1); for (let i = 0; i <= n; i++) { G.box(i * b, y - deep / 2, v, .07, deep, .07); if (i < n) i % 2 ? G.bar([i * b, y - .12, v], [i * b + b, y - deep, v], .036, 4, 1, true) : G.bar([i * b, y - deep, v], [i * b + b, y - .12, v], .036, 4, 1, true); } }
  for (let i = 0; i <= n; i++) { G.set(col, .5, .35, 0, 5).box(i * b, y - .07, 0, .07, .12, w); if (i % 2 === 0) G.box(i * b, y - deep, 0, .07, .08, w - .4); if (i < n) F.set('#b9ccc3', .2, 0, .1, 31).quad([i * b + .04, y, -h], [i * b + .04, y, h], [i * b + b - .04, y, h], [i * b + b - .04, y, -h]); }
  for (const [x, sd, g] of posts) { G.set(col, .5, .35, 0, 5).cyl(x, (g + y - deep) / 2, sd * (h - .2), r * 1.4, y - deep - g + .3, 10).set('#8b867b', .9, 0, 0, 15).cyl(x, g + .15, sd * (h - .2), r * 3.2, .5, 12); }
}

function bridge(G, F, W) {
  const g = (s, v) => W.groundAt(BX + s * Math.cos(BR) + v * Math.sin(BR), BZ - s * Math.sin(BR) + v * Math.cos(BR)), S0 = -13.2, S1 = 57.8, N = 23, b = (S1 - S0) / N, H = 1.62; G.push(BX, 0, BZ, 0, BR); F.push(BX, 0, BZ, 0, BR);
  const st = () => G.set(STEEL, .55, .45, 0, 5);
  for (let k = 0; k <= N; k++) { const s = S0 + k * b, e = s + b, f = floorY(s), t = roofY(s), f1 = floorY(e), t1 = roofY(e), far = s > 7.5, r0 = s < -6.2; // inside the stair hall the hall's own roof covers it
    for (const v of [-H, H]) { if (!(r0 && v > 0)) { st().box(s, (f + t) / 2 - .3, v, .17, t - f + .5, .17); if (far) st().box(s, f - .55, v, .13, 1, .13); } if (k === N) continue;
      st(); if (!(r0 && v > 0)) G.bar([s, t - .16, v], [e, t1 - .16, v], .1, 4, 1, true); G.bar([s, f - .22, v], [e, f1 - .22, v], .14, 4, 1, true); if (far) { G.bar([s, f - 1, v], [e, f1 - 1, v], .12, 4, 1, true); if (v < 0) G.bar([s, f, v], [e, t1 - .2, v], .06, 4, 1, true); else G.bar([s, t - .2, v], [e, f1, v], .06, 4, 1, true); G.bar([s, f - .25, v], [e, f1 - 1, v], .05, 4, 1, true); }
      // white perforated sheet: full height over the street, waist high by the stair; and a skirt over the girder
      const m = Math.sign(v), hi = far ? 2.62 : .98; { if (r0 && v > 0) G.set(STEEL, .55, .45, 0, 5).box(s, f + .5, v - .13, .08, 1.12, .08); for (const q of [0, 1]) { const a = s + q * b / 2 + .06, c = s + (q + 1) * b / 2 - .06, fa = floorY(a), fc = floorY(c), P = (o, lo, up) => F.quad([a, fa + lo, o], [c, fc + lo, o], [c, fc + up, o], [a, fa + up, o]); F.set('#e6e9e4', .5, .1, 0, 30); P(v - m * .13, .07, hi); if (far) P(v + m * .11, -1.02, -.1); }
        G.set('#33383c', .4, .5).bar([s, f + 1.08, v - m * .2], [e, f1 + 1.08, v - m * .2], .034, 6, 1, true); G.set(INOX, .3, .8).bar([s, f + .1, v - m * .13], [e, f1 + .1, v - m * .13], .02, 4, 1, true); } }
    if (k === N) continue; G.set('#b4aca0', .92, 0, 0, 15); span(G, s, e, -1.56, 1.56, f, f1, .2); st().bar([s, f - .4, -H], [s, f - .4, H], .09, 4, 1, true); if (far) st().bar([s, f - 1, -H], [s, f - 1, H], .07, 4, 1, true).bar([s, f - 1, -H], [e, f1 - 1, H], .04, 4, 1, true);
    if (r0) continue; st().bar([s, t - .14, -H], [e, t1 - .14, H], .035, 4, 1, true).bar([s, t - .14, H], [e, t1 - .14, -H], .035, 4, 1, true); for (let j = 0; j < 3; j++) { const a = s + j * b / 3, c = a + b / 3, ya = roofY(a), yc = roofY(c); st().box(a, ya - .06, 0, j ? .05 : .1, .1, 3.5); F.set(j & 1 ? '#c3d3cb' : '#bccdc5', .22, 0, .12, 31).quad([a + .03, ya + .02, -1.76], [a + .03, ya + .02, 1.76], [c - .03, yc + .02, 1.76], [c - .03, yc + .02, -1.76]); } }
  // what it stands on: brick piers with stone caps by the stair, concrete hammerheads either side of the street
  for (const s of [-4.5, 3.5]) { const y = g(s, 0) - .4, t = floorY(s) - .35; G.set('#8d8475', .95, 0, 0, 13).box(s, y + .8, 0, 1.25, 1.6, 2.5).set(BRICK, .92, 0, 0, 16).box(s, (y + 1.6 + t) / 2, 0, 1.05, t - y - 1.6, 2.3).set(STONE, .9, 0, 0, 15).box(s, t - .12, 0, 1.3, .24, 2.6).box(s, y + 1.66, 0, 1.3, .12, 2.55); }
  for (const s of [11.6, 53.4]) { const y = g(s, 0) - .4, t = floorY(s) - 1.08; G.set('#b3aa9c', .92, 0, 0, 15).box(s, (y + t) / 2, 0, 1, t - y, 1.5).box(s, y + .3, 0, 1.5, .6, 2.1); G.box(s, t - .3, 0, 1.15, .6, 4.1); for (const m of [-1, 1]) G.box(s, t - .78, m * .95, 1.1, .5, .9, m * -.42, 0, 0); }
  // ---- the lift tower: brick on a rough stone foot, a pale rim round a sunken roof
  { const s = -15.7, v = -4.1, y = g(s, v) - .5; G.set('#8f8778', .95, 0, 0, 13).box(s, y + 1.1, v, 5.12, 2.2, 4.32).set(STONE, .9, 0, 0, 15).box(s, y + 2.26, v, 5.2, .14, 4.4).set(BRICK, .92, 0, 0, 16).box(s, (y + 2.3 + 33.3) / 2, v, 4.92, 33.3 - y - 2.3, 4.12); for (const [x, z, w, d] of [[s, v - 2.06, 5, .3], [s, v + 2.06, 5, .3], [s - 2.46, v, .3, 4.3], [s + 2.46, v, .3, 4.3]]) G.set(BRICK, .92, 0, 0, 16).box(x, 33.45, z, w, .4, d).set('#c2bbae', .85, 0, 0, 15).box(x, 33.75, z, w + .12, .2, d + .12);
    G.set('#8b8a84', .95, 0, 0, 15).box(s, 33.4, v, 4.7, .1, 3.9).set('#9a9c9a', .6, .4).box(s + .9, 33.7, v - .4, 1.1, .5, .9); for (const c of [27.6, 31.6]) G.set(STONE, .9, 0, 0, 15).box(s, c, v, 5, .16, 4.2);
    for (const [y0, z, k] of [[y + .5, v - 2.17, 1], [29.05, v + 2.1, 1]]) G.set('#3a3f44', .5, .5).box(s + 1.1, y0 + 1.1, z, 1.7, 2.3, .1).set('#8d9294', .3, .8).box(s + .7, y0 + 1.05, z, .72, 2.1, .16).box(s + 1.48, y0 + 1.05, z, .72, 2.1, .16); G.set('#454b50', .6, .4).box(s - 1.2, 30.2, v - 2.09, 1, 1.4, .08); for (let i = 0; i < 6; i++) G.box(s - 1.2, 29.65 + i * .22, v - 2.13, 1, .05, .06, .5, 0, 0); }
  // ---- the stair hall: a landing, one long flight down to the plaza between brick walls, and a glass roof on tall posts
  { const TOP = 29.05, x0 = -13, x1 = -5.9, gy = Math.max(g(x1, 3.6), g(x1 + 1, 3.6)) + .02, n = 27, rise = (TOP - gy) / n, run = (x1 - x0) / n, a = 2.35, c = 4.75; G.set('#b4aca0', .92, 0, 0, 15).box(-15.6, TOP - .12, 1.55, 5.2, .24, 6.5); G.set(STEEL, .6, .4, 0, 5); for (const s of [-18, -15.6, -13.2]) G.box(s, TOP - .45, 1.4, .2, .45, 6.2);
    for (let i = 0; i < n; i++) { const y = TOP - (i + 1) * rise, x = x0 + (i + .5) * run; G.set(i & 1 ? '#aca497' : '#b1a99c', .92, 0, 0, 15).box(x, y - .11, (a + c) / 2, run + .03, .22, c - a).set('#5b564e', .9).box(x - run / 2 + .02, y + .005, (a + c) / 2, .04, .012, c - a); } // a worn dark nosing
    for (const v of [a - .16, c + .16]) { const gr = g(-9, v) - .4, top = x => TOP + .3 - (x - x0) / (x1 - x0) * (TOP - gy); for (let i = 0; i < 7; i++) { const p = x0 + i * (x1 - x0) / 7, q = p + (x1 - x0) / 7, u = v - .15, w = v + .15, ty = top(p), tz = top(q); G.set(BRICK, .92, 0, 0, 16).quad([p, gr, w], [q, gr, w], [q, tz, w], [p, ty, w]).quad([q, gr, u], [p, gr, u], [p, ty, u], [q, tz, u]); G.set(STONE, .9, 0, 0, 15); span(G, p, q, v - .21, v + .21, ty + .11, tz + .11, .12); }
      G.set(BRICK, .92, 0, 0, 16).box(x1 + .02, gr + (top(x1) - gr) / 2, v, .3, top(x1) - gr, .3).set(STONE, .9, 0, 0, 15).box(x1 + .02, top(x1) + .06, v, .44, .14, .44); G.set(INOX, .28, .85); for (let j = 1; j < 6; j++) G.bar([x0, top(x0) + .1 + j * .165, v], [x1, top(x1) + .1 + j * .165, v], j > 4 ? .028 : .012, 5, 1, true); for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; G.bar([x, top(x), v], [x, top(x) + .93, v], .024, 5, 1, true); } }
    G.set(BRICK, .92, 0, 0, 16).box(-15.6, (g(-15.6, 4.6) - .4 + TOP - .24) / 2, 4.62, 5.2, TOP - .24 - g(-15.6, 4.6) + .4, .34).set('#33383c', .4, .5).bar([-18.1, TOP + 1.05, 4.62], [-13, TOP + 1.05, 4.62], .034, 6).bar([-18.1, TOP + 1.05, -1.7], [-18.1, TOP + 1.05, 4.62], .034, 6); F.set('#e6e9e4', .5, .1, 0, 30).quad([-18, TOP + .06, 4.62], [-13.05, TOP + .06, 4.62], [-13.05, TOP + 1, 4.62], [-18, TOP + 1, 4.62]).quad([-18.1, TOP + .06, -1.7], [-18.1, TOP + .06, 4.6], [-18.1, TOP + 1, 4.6], [-18.1, TOP + 1, -1.7]);
    F.quad([-13.1, TOP + .06, 1.62], [-13.1, TOP + .06, 2.05], [-13.1, TOP + 1, 2.05], [-13.1, TOP + 1, 1.62]); G.set('#33383c', .4, .5).bar([-13.1, TOP + 1.05, 1.5], [-13.1, TOP + 1.05, 2.19], .034, 6);
    const south = s => 4.55 + (s + 18.2) * .19, P = [-18.1, -15.05, -12, -9, -6]; for (const s of P) { const v = south(s) - .15, y = s < -13 ? TOP - .2 : g(s, v) - .3; G.set(STEEL, .55, .45, 0, 5).cyl(s, (y + 32.05) / 2, v, .1, 32.05 - y, 10).box(s, 32.02, (v - 2) / 2, .12, .22, v + 2); if (s > -13) G.set('#9b9284', .9, 0, 0, 15).cyl(s, y + .45, v, .24, .5, 12); }
    for (const [u, w] of [[-18.1, -6]]) G.set(STEEL, .55, .45, 0, 5).bar([u, 32.02, south(u) - .15], [w, 32.02, south(w) - .15], .1, 4).box((u + w) / 2, 32.02, -1.95, w - u, .22, .12).box((u + w) / 2, 32.02, 1.62, w - u, .16, .1); const m = 12; for (let i = 0; i < m; i++) { const p = -18.2 + i * 12.2 / m, q = p + 12.2 / m; G.set(STEEL, .55, .45, 0, 5).bar([p, 32.14, -2], [p, 32.2, south(p)], .035, 4, 1, true); F.set(i & 1 ? '#c3d3cb' : '#bccdc5', .22, 0, .12, 31).quad([p + .03, 32.2, -2.05], [p + .03, 32.27, south(p)], [q - .03, 32.27, south(q)], [q - .03, 32.2, -2.05]); } }
  // ---- the dark roof over the walk to the convention center: a broad slab, a lower one along its side, skylight boxes across both
  { const dk = roofColor(W, 467), hi = 29.24, lo = 28.05, sof = '#a19c92'; const slab = (s0, s1, v0, v1, y, th) => { G.set(dk, .85, 0, 0, 5).box((s0 + s1) / 2, y - .03, (v0 + v1) / 2, s1 - s0 - .3, .06, v1 - v0 - .3); G.set('#4a4e53', .6, .35, 0, 5); for (const [x, z, w, d] of [[(s0 + s1) / 2, v0 + .1, s1 - s0, .2], [(s0 + s1) / 2, v1 - .1, s1 - s0, .2], [s0 + .1, (v0 + v1) / 2, .2, v1 - v0], [s1 - .1, (v0 + v1) / 2, .2, v1 - v0]]) G.box(x, y - th / 2 + .1, z, w, th + .06, d); G.set(sof, .85, 0, 0, 3).box((s0 + s1) / 2, y - th + .06, (v0 + v1) / 2, s1 - s0 - .3, .05, v1 - v0 - .3); };
    slab(-63.3, -28.8, -8.35, -.6, hi, .55); slab(-63.3, -18.3, -.6, 2.75, lo, .45); slab(-28.8, -18.3, -2.75, -.6, lo, .45);
    for (const s of [-60.2, -50.9, -41.5, -32.3, -23]) { const b0 = s > -28 ? lo : hi; G.set('#b3a698', .85, 0, 0, 15); for (const m of [-1, 1]) G.box(s + m * .78, (b0 + 29.92) / 2, -2.35, .2, 29.92 - b0, 3.6).box(s, (b0 + 29.92) / 2, -2.35 + m * 1.7, 1.7, 29.92 - b0, .2); G.set('#23282c', .15, .6).box(s, 29.72, -2.35, 1.4, .06, 3.2);
      for (const v of s > -28 ? [-2.3, 2.3] : [-7.7, -.9, 2.3]) { const y = g(s, v), t = (v > 0 || s > -28 ? lo : hi) - .5; G.set('#4a4e53', .55, .4, 0, 5).cyl(s, (y + t) / 2, v, .13, t - y + .4, 12).set('#9b9284', .9, 0, 0, 15).box(s, y + .2, v, .62, .7, .62); } G.set('#4a4e53', .55, .4, 0, 5).box(s, (s > -28 ? lo : hi) - .55, s > -28 ? -1.6 : -4.4, .2, .3, s > -28 ? 1.9 : 7.4).box(s, lo - .5, 1, .2, .28, 3.2); G.set('#fff1d2', .5, 0, -.55).box(s + 2.4, lo - .42, 1, 1.2, .05, .16).box(s + 2.4, (s > -28 ? lo : hi) - .52, s > -28 ? -1.6 : -4.4, 1.2, .05, .16); } }
  G.pop(); F.pop();
}

const galleryY = line([[0, 29.95], [40, 29.95], [56, 29.5], [67.8, 28.84]]);
// from the bridge's east end a glazed gallery climbs with the pavement along the conference center, then glass canopies cross Locust Street
function gallery(G, F, W) {
  const A = [-117.2, 8.1], L = 67.8, dx = .9133, dz = -.4073, ry = Math.atan2(-dz, dx), n = 21, b = L / n, g = (s, v) => W.groundAt(A[0] + dx * s - dz * v, A[1] + dz * s + dx * v), f = galleryY, t = line([[0, 32.9], [22, 33.12], [48, 33.3], [67.8, 33.12]]); G.push(A[0], 0, A[1], 0, ry); F.push(A[0], 0, A[1], 0, ry);
  for (let k = 0; k <= n; k++) { const s = k * b, e = s + b, y = g(s, -1.5), deep = f(s) - y > 1.1; G.set(STEEL, .55, .45, 0, 5).box(s, (f(s) - .3 + t(s)) / 2, -1.5, .14, t(s) - f(s) + .3, .14).box(s, t(s) - .08, -.15, .1, .12, 3.05); if (k % 3 === 1 && deep) G.set('#b3aa9c', .92, 0, 0, 15).box(s, (y - .4 + f(s) - .5) / 2, -.6, .55, f(s) - .5 - y + .4, 1.1).box(s, f(s) - .62, -.2, .6, .4, 2.7);
    if (k === n) break; G.set('#b4aca0', .92, 0, 0, 15); span(G, s, e, -1.6, 1.3, f(s), f(e), .22); G.set(STEEL, .55, .45, 0, 5).bar([s, f(s) - .32, -1.52], [e, f(e) - .32, -1.52], .13, 4, 1, true).bar([s, t(s) - .1, -1.5], [e, t(e) - .1, -1.5], .08, 4, 1, true); if (deep || f(e) - g(e, -1.5) > .5) { F.set('#e6e9e4', .5, .1, 0, 30).quad([s + .1, f(s) + .07, -1.42], [e - .1, f(e) + .07, -1.42], [e - .1, f(e) + 1, -1.42], [s + .1, f(s) + 1, -1.42]); G.set('#33383c', .4, .5).bar([s, f(s) + 1.08, -1.4], [e, f(e) + 1.08, -1.4], .034, 6, 1, true); }
    for (let j = 0; j < 3; j++) { const a = s + j * b / 3, c = a + b / 3; if (j) G.set(STEEL, .55, .45, 0, 5).box(a, t(a) - .05, -.15, .045, .08, 3.05); F.set(j & 1 ? '#c3d3cb' : '#bccdc5', .22, 0, .12, 31).quad([a + .03, t(a) + .02, -1.7], [a + .03, t(a) + .02, 1.34], [c - .03, t(c) + .02, 1.34], [c - .03, t(c) + .02, -1.7]); } }
  G.pop(); F.pop();
}
const run = (G, F, W, a, b, w, y, posts, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), c = Math.cos(ry), s = Math.sin(ry), h = w / 2 - .2; for (const q of [G, F]) q.push(a[0], 0, a[1], 0, ry); canopy(G, F, L, w, y, posts.map(([x, v]) => [x, v, W.groundAt(a[0] + x * c + v * h * s, a[1] - x * s + v * h * c) - .15]), o); G.pop(); F.pop(); };

// a wall from a to b seen from outside, where local x runs along it, z points out of it
export const face = (G, a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); G.push(a[0], 0, a[1], 0, Math.atan2(-dz, dx)); f(L, (x, o = 1.5) => [a[0] + dx / L * x - dz / L * o, a[1] + dz / L * x + dx / L * o]); G.pop(); };
export const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
export function roofTop(G, P, y, col) { G.set(col, .92, 0, 0, 15); const n = P.length; for (const [a, b, c] of T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(...p)), [])) G.tri(...[a, c, b].map(i => [P[i][0], y, P[i][1]])); return n; }

// the conference center, built as a department store in 1955: glazed tile between glass stair ends, a strip of windows under the roof, a rippling canopy
function conference(G, W) {
  const A = [-109.4, 6.1], B = [-53.9, -18.7], C = [-21.9, 52.2], D = [-77.2, 77.4], TOP = 45.3, DK = '#26352f', TEAL = '#2a5163', RED = '#5b2a2b', r = rng(55), pane = () => { const k = r(); G.set(k < .3 ? '#4d5c5a' : k < .8 ? '#2b3739' : '#6f7872', .1 + r() * .08, .55, r() < .3 ? -.14 : 0); };
  const garden = (a, b, rise) => face(G, a, b, (L, at) => { const gs = [...Array(9)].map((_, i) => W.groundAt(...at(L * i / 8, 2))), lo = Math.min(...gs) - .6, yc = gs.slice().sort((p, q) => p - q)[4] + rise, E = 9.6, n = 6, bay = (L - 2 * E) / n, HEAD = 44.35, SILL = 42.35;
    G.set(DK, .4, .35, 0, 5).box(L / 2, TOP - .42, .05, L + .3, .84, .5).box(L / 2, SILL - .06, .03, L - 2 * E, .14, .3); for (const x of [.12, E, L - E, L - .12]) G.box(x, (lo + TOP) / 2, .02, .34, TOP - lo, .46);
    // tile, bay by bay, each a shade off its neighbor, with an open joint between
    for (let i = 0; i < n; i++) { const x0 = E + i * bay, m = 4; G.set(shade(TEAL, .93 + r() * .14), .3, 0, 0, 23).box(x0 + bay / 2, (yc + SILL) / 2, -.08, bay - .05, SILL - yc, .3); for (let k = 0; k < m; k++) { pane(); G.box(x0 + (k + .5) * bay / m, (SILL + HEAD) / 2, -.06, bay / m - .07, HEAD - SILL, .06); } G.set(DK, .4, .35, 0, 5).box(x0, (SILL + HEAD) / 2, .02, .24, HEAD - SILL, .3); }
    // glass ends, with the stairs behind them
    for (const e of [0, L - E]) { const nx = 5, ny = Math.round((TOP - .84 - lo) / 2.05), w = (E - .3) / nx, h = (TOP - .84 - lo) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { pane(); G.box(e + .15 + (i + .5) * w, lo + (j + .5) * h, -.1, w, h, .05); } G.set('#c8cdc7', .45, .4, 0, 5); for (let i = 1; i < nx; i++) G.box(e + .15 + i * w, (lo + TOP - .84) / 2, -.03, .07, TOP - .84 - lo, .12); for (let j = 1; j < ny; j++) G.box(e + E / 2, lo + j * h, -.03, E - .4, j % 2 ? .06 : .16, .12);
      for (let j = 0; j + 2 < ny; j += 2) { const y0 = lo + j * h, f = j % 4 ? 1 : 0; G.set('#aeb2aa', .7).bar([e + (f ? E - 1.3 : 1.3), y0 + .3, -.06], [e + (f ? 1.3 : E - 1.3), y0 + 2 * h, -.06], .13, 4); } }
    // shop windows under the canopy, and the canopy: one thin shell in six waves
    { const y0 = lo, y1 = yc + 1, m = Math.round((L - 2 * E) / 2.1), w = (L - 2 * E) / m; for (let i = 0; i < m; i++) { pane(); G.box(E + (i + .5) * w, (y0 + y1) / 2, -.12, w, y1 - y0, .05); G.set(i % 4 ? '#8f9792' : DK, .45, .4, 0, 5).box(E + i * w, (y0 + y1) / 2, -.04, i % 4 ? .07 : .22, y1 - y0, .14); } for (let i = 0; i < n; i++) { const g0 = W.groundAt(...at(E + (i + .5) * bay, .6)); G.set('#a79f92', .85, 0, 0, 4).box(E + i * bay + 1.2, g0 + .2, .02, 2.2, 1, .2); }
      const wave = x => yc + .5 * (1 - Math.cos((x - E) / bay * Math.PI * 2)), st = n * 14; G.set('#dcd8cd', .7, 0, 0, 5); for (let i = 0; i < st; i++) { const x0 = E - .4 + (L - 2 * E + .8) * i / st, x1 = E - .4 + (L - 2 * E + .8) * (i + 1) / st; plank(G, [x0, wave(x0) + .12, -.1], [x1, wave(x1) + .12, -.1], [x1, wave(x1), 2.9], [x0, wave(x0), 2.9], .13); } } });
  garden(A, D, 4.1); garden(C, B, 4);
  // the two street sides are blank: cherry tile between the frame's posts
  for (const [a, b] of [[B, A], [D, C]]) face(G, a, b, (L, at) => { const gs = [...Array(9)].map((_, i) => W.groundAt(...at(L * i / 8))), lo = Math.min(...gs) - .6, n = 7, bay = L / n; G.set(DK, .4, .35, 0, 5).box(L / 2, TOP - .42, .05, L + .3, .84, .5); for (let i = 0; i <= n; i++) G.set(DK, .4, .35, 0, 5).box(clamp(i * bay, .1, L - .1), (lo + TOP) / 2, .02, .3, TOP - lo, .4); for (let i = 0; i < n; i++) { const g0 = W.groundAt(...at((i + .5) * bay)); G.set(shade(RED, .9 + r() * .2), .34, 0, 0, 23).box((i + .5) * bay, (g0 + 3.4 + TOP - .84) / 2, -.1, bay - .3, TOP - .84 - g0 - 3.4, .3).set('#8b8478', .9, 0, 0, 15).box((i + .5) * bay, (lo + g0 + 3.4) / 2, -.1, bay - .3, g0 + 3.4 - lo, .34); for (const y of [34, 38.6]) if (y > g0 + 4) G.set('#1d2624', .6).box((i + .5) * bay, y, .06, bay - .3, .07, .02);
      if (i === 1 || i === 5) G.set('#4a5250', .5, .5, 0, 5).box((i + .5) * bay, g0 + 1.25, .1, 2, 2.5, .1).set('#23292a', .5, .4).box((i + .5) * bay, g0 + 1.25, .16, .04, 2.4, .03); else if (i === 3) { G.set('#3b4344', .6, .4).box((i + .5) * bay, g0 + 2.1, .09, 2.8, 1.5, .08); for (let k = 0; k < 7; k++) G.set('#59615f', .6, .4).box((i + .5) * bay, g0 + 1.5 + k * .2, .15, 2.7, .05, .1, .5, 0, 0); } } });
  roofTop(G, [A, B, C, D], TOP - .55, '#b9b8b0'); for (const [a, b] of [[A, D], [C, B], [B, A], [D, C]]) face(G, a, b, L => G.set('#a7a79f', .8, .1, 0, 5).box(L / 2, TOP - .28, -.32, L, .6, .14));
  // on the roof: the lift house and plant, each its own size, on curbs, with duct runs
  { const ry = Math.atan2(24.8, 55.5); G.push(-65.5, TOP - .55, 49.5, 0, ry); G.set('#9d9c92', .85, 0, 0, 15).box(0, 2.9, 0, 9.4, 5.8, 10.6).set(roofColor(W, 568), .7, .2).box(0, 5.9, 0, 9.7, .2, 10.9).set('#5c625f', .6, .4).box(-4.75, 3, 1, .08, 2.2, 3.4).box(-4.75, 1.1, -3.2, .1, 2.1, 1); G.pop();
    for (const [x, z, w, h, d] of [[-90, 14, 3.4, 1.7, 2.3], [-83, 8, 2.2, 1.3, 2.2], [-66, 6, 5.2, 2.2, 2.6], [-52, 22, 2.4, 1.2, 1.6], [-58, 30, 3, 1.9, 2.4], [-80, 40, 1.6, 1, 1.6], [-42, 45, 4.4, 2, 2.4]]) {
      G.push(x, TOP - .55, z, 0, ry + (w > 4 ? 0 : 1.57));
      G.roofUnit(() => {
        G.set('#5f605b', .9).box(0, .12, 0, w + .2, .24, d + .2)
          .set(shade('#a9aca6', .85 + r() * .25), .55, .4, 0, 5).box(0, .24 + h / 2, 0, w, h, d)
          .set('#3f4544', .7, .3).box(w * .25, .3 + h, 0, d * .5, .14, d * .5).box(-w / 2 - .02, .2 + h / 2, 0, .06, h * .6, d * .7);
      });
      if (w > 4) G.set('#98a09d', .5, .5, 0, 5).box(w / 2 + 2, .9, 0, 4, .7, .8);
      G.pop();
    }
  }
}

// a wall signs can hang on, as city.js lists the walls it builds itself: from a, L meters toward b, ground to top
export const crossoverFronts = W => [[[-252.6, 46.8], [-200.8, 24.3], 40, 52.4]].map(([a, b, L, top]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, at = f => [a[0] + dx * L * f, a[1] + dz * L * f, -dz, dx], [x, z] = at(.5), y = W.groundAt(x - dz, z + dx); return { x, z, nx: -dz, nz: dx, L, y, H: top - y, g0: 4.6, sid: 3, seed: 7, st: 3, at, lk: {} }; });

// the hotel across Clinch: white panels, six floors of ribbon windows with curtains behind, its street corner held up on round columns over the drive
function hotel(G, W) {
  const P = [[-252.6, 46.8], [-200.8, 24.3], [-208.6, 6.6], [-217.8, 10.6], [-221.2, 2.8], [-232.1, 7], [-267.3, 22.8], [-259.5, 40.5], [-256, 39]], TOP = 52.4, F0 = 26.1, FH = 4, SILL = .95, HEAD = 3.35, CUT = 16.5, SOF = F0 + FH - .45, WH = '#e4e3dd', r = rng(91), n = P.length;
  const pane = (x, y, w, h) => { const k = r(), c = k < .5 ? shade('#98a39c', .8 + r() * .35) : k < .78 ? '#5f6f70' : '#2f3a3c'; G.set(c, .12 + r() * .1, k < .5 ? .3 : .6, r() < .28 ? -.2 : 0).box(x, y, -.26, w, h, .05); if (k > .45 && k < .7) G.set('#b7b8ae', .9).box(x - w * .3, y, -.225, w * .34, h, .02); };
  for (let e = 0; e < n; e++) face(G, P[e], P[(e + 1) % n], (L, at) => { const clinch = e === 0, end = e === 1, small = L < 6, win = clinch ? [...Array(7)].map((_, i) => [i ? .6 + (L - .6) / 7 * i + .35 : .9, (L - .6) / 7 * (i + 1) + (i === 6 ? .54 : .1)]) : end ? [[.06, 7.3], [8.2, 9.9]] : small ? [] : [...Array(Math.max(1, Math.round(L / 7.4)))].map((_, i, q) => [L / q.length * i + .5, L / q.length * (i + 1) - .5]);
    const low = Math.min(W.groundAt(...at(0)), W.groundAt(...at(L)), W.groundAt(...at(L / 2))) - .5;
    for (let k = 0; k <= 6; k++) { const y0 = k ? F0 + (k - 1) * FH + HEAD : F0 - .5, y1 = k < 6 ? F0 + k * FH + SILL : TOP, x1 = k === 0 && clinch ? L - CUT : L; if (k === 0 && end) continue; const b0 = k === 1 && (end || clinch) ? SOF - .3 : y0; // a floor's spandrel
      G.set(shade(WH, .95 + r() * .07), .5, 0, 0, 5).box(x1 / 2, (y0 + y1) / 2, -.15, x1, y1 - y0, .3); if (b0 < y0) G.box(end ? L / 2 : L - CUT / 2, (b0 + y0) / 2, -.15, end ? L : CUT, y0 - b0, .3); G.set('#8f918b', .8).box(x1 / 2, y0 + (y1 - y0) * .5, .004, x1, .018, .01); if (k === 6) G.set('#c9cac4', .5, .3, 0, 5).box(L / 2, TOP + .04, -.18, L + .1, .1, .5); }
    for (let k = 0; k < 6; k++) { if (k === 0 && end) continue; const y = F0 + k * FH, h = HEAD - SILL, hide = x => k === 0 && clinch && x > L - CUT; let p = 0; for (const [a, b] of [...win, [L, L]]) { if (a - p > .02 && !hide((a + p) / 2)) G.set(shade(WH, .94 + r() * .08), .5, 0, 0, 5).box((a + p) / 2, y + (SILL + HEAD) / 2, -.15, a - p, h, .3); p = b; if (b <= a || hide(b)) continue; const m = Math.max(1, Math.round((b - a) / 1.25)), w = (b - a) / m; for (let i = 0; i < m; i++) pane(a + (i + .5) * w, y + (SILL + HEAD) / 2, w, h); G.set('#c4c8c4', .4, .5); for (let i = 0; i <= m; i++) G.box(a + i * w, y + (SILL + HEAD) / 2, -.21, .06, h, .09); G.box((a + b) / 2, y + SILL + .62, -.21, b - a, .05, .08).box((a + b) / 2, y + SILL + .02, -.1, b - a, .05, .28); } }
    if (end) G.set('#17191d', .35, .2, 0, 5).box(13.2, (SOF - .3 + TOP) / 2, .02, 3.3, TOP - SOF + .3, .1); // a dark panel the height of the wall
    // ground floor: dark glass set back under the first
    const g1 = clinch ? L - CUT : end ? 0 : L; if (g1 > 1) { const m = Math.max(1, Math.round(g1 / 1.9)), w = g1 / m; for (let i = 0; i < m; i++) { const k = r(); G.set(k < .6 ? '#23292b' : '#3c4545', .12, .5, k > .3 ? -.18 : 0).box((i + .5) * w, (low + F0 - .5) / 2, -.75, w - .08, F0 - .5 - low, .06).set('#2b2f33', .5, .4).box(i * w, (low + F0 - .5) / 2, -.7, .1, F0 - .5 - low, .16); if (i % 4 === 0) G.set(shade(WH, .97), .5, 0, 0, 5).cyl(i * w + .4, (low + F0 - .5) / 2, -.35, .3, F0 - .5 - low, 14); } } });
  roofTop(G, P, TOP - .5, '#cfcfc9'); { const ry = Math.atan2(16, 35.5); G.push(-234.2, TOP - .5, 24.4, 0, ry); G.set('#d4d4ce', .6, .1, 0, 5).box(0, 2.7, 0, 38.6, 5.4, 12.2).set('#b9bab4', .5, .3).box(0, 5.45, 0, 38.9, .12, 12.5); for (let i = 0; i < 7; i++) G.set('#5b6163', .6, .4).box(-16.5 + i * 5.4, 3.2, 6.13, 3.4, 2.4, .06).box(-16.5 + i * 5.4, 3.2, -6.13, 3.4, 2.4, .06); G.pop(); }
  // the drive under the corner: soffit with lights, columns, a painted wall behind
  { const a = P[0], b = P[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, D = 19.2, g = (x, z) => W.groundAt(a[0] + dx * x - dz * z, a[1] + dz * x + dx * z); G.push(a[0], 0, a[1], 0, Math.atan2(-dz, dx)); G.set('#c9b79a', .7, 0, 0, 3).box(L - CUT / 2, SOF - .24, -D / 2, CUT - .3, .1, D - .3); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) G.set('#fff0d0', .5, 0, -.8).cyl(L - 3 - i * 5, SOF - .3, -2.6 - j * 4.6, .16, .04, 10);
    for (const [x, z] of [[L - .8, -.8], [L - 8.4, -.8], [L - CUT + .6, -.8], [L - .8, -9.6], [L - .8, -18.4], [L - 8.4, -9.6]]) { const y = g(x, z) - .3; G.set('#e9e8e3', .55, 0, 0, 5).cyl(x, (y + SOF - .2) / 2, z, .42, SOF - .2 - y, 18).set('#9b978d', .85).cyl(x, y + .35, z, .46, .2, 18); }
    const y = g(L - CUT, -8) - .4, m = 8; for (let i = 0; i < m; i++) G.set('#2a3133', .12, .5, -.22).box(L - CUT, (y + SOF - .2) / 2, -(i + .5) * D / m, .08, SOF - .2 - y, D / m - .1).set('#7d776b', .8).box(L - CUT + .05, (y + SOF - .2) / 2, -i * D / m, .14, SOF - .2 - y, .16);
    const cs = ['#d8892e', '#1f4d57', '#e6dcc4', '#8e3f5e', '#2d6f6a', '#c9582f', '#262b33', '#e0b13f'], y2 = g(L - 8, -D) - .3, k = 22; for (let i = 0; i < k; i++) { const w = CUT / k, c = cs[(r() * 8) | 0], t = y2 + (SOF - .3 - y2) * (.35 + r() * .5); G.set(c, .85, 0, 0, 5).box(L - CUT + (i + .5) * w, (y2 + t) / 2, -D + .3, w, t - y2, .1).set(cs[(r() * 8) | 0], .85, 0, 0, 5).box(L - CUT + (i + .5) * w, (t + SOF - .3) / 2, -D + .3, w, SOF - .3 - t, .1); } G.pop(); }
}

// the tower beside it: dark panels, blank toward Clinch but for one narrow strip of windows and a few pairs near the top; bedroom windows along the sides
function tower(G, W) {
  const P = [[-235.2, -62.1], [-219.8, -14.8], [-216.6, -7.6], [-211.5, -9.8], [-208.5, -2.8], [-203.5, -5], [-200.3, 2.3], [-189.1, -2.4], [-214.9, -62.4], [-220.5, -60], [-223.6, -67]], n = P.length, TOP = 58.1, FH = 2.85, F0 = 26.6, r = rng(17), DK = '#29313b';
  const pane = (x, y, w, h) => { const k = r(); G.set(k < .45 ? shade('#8fa3a4', .75 + r() * .4) : k < .75 ? '#4a5b62' : '#222b30', .12, k < .45 ? .3 : .6, r() < .25 ? -.2 : 0).box(x, y, .03, w, h, .05).set('#59626b', .5, .4).box(x, y - h / 2 - .03, .05, w + .08, .06, .1).box(x, y, .06, .05, h, .05); };
  for (let e = 0; e < n; e++) face(G, P[e], P[(e + 1) % n], (L, at) => { const low = Math.min(W.groundAt(...at(.2)), W.groundAt(...at(L / 2)), W.groundAt(...at(L - .2))) - .6, m = Math.max(1, Math.round(L / 3.1)), w = L / m, big = L > 25, front = e === 6;
    G.set(DK, .6, .1, 0, 5).box(L / 2, (low + TOP) / 2, -.2, L, TOP - low, .4); for (let i = 0; i <= m; i++) G.set('#1c2229', .8).box(clamp(i * w, .03, L - .03), (low + TOP) / 2, .004, .03, TOP - low, .01); for (let k = 0; k < 11; k++) G.set('#1c2229', .8).box(L / 2, F0 + k * FH, .004, L, .03, .01); G.set('#3a434d', .5, .3, 0, 5).box(L / 2, TOP + .05, -.18, L + .06, .12, .5);
    for (let k = 0; k < 10; k++) { const y = F0 + (k + .55) * FH; if (big) for (let i = 0; i < m; i++) { if (i % 2 === 0 || i === m - 1) pane((i + .5) * w, y, 1.7, 1.6); } else if (front) { pane(2.6, y, 1.05, 1.75); if (k > 6) { pane(7, y, 1.2, 1.6); pane(8.4, y, 1.2, 1.6); } } else if (L > 7 && k > 0) pane(L - 1.6, y, 1.05, 1.75); }
    if (front) { const g = W.groundAt(...at(7.4)); G.set('#12161b', .8).box(7.4, g + 2.1, .01, 5.4, 4.2, .06).set('#3f4852', .5, .3).box(7.4, g + 4.25, .12, 5.8, .22, .3); for (const x of [4.6, 10.2]) G.box(x, g + 2.1, .12, .2, 4.3, .3); } });
  roofTop(G, P, TOP - .5, roofColor(W, 937)); { const Q = [[-219.8, -14.8], [-216.7, -7.5], [-205, -7], [-205, -20], [-217.3, -20]]; for (let e = 0; e < Q.length; e++) face(G, Q[e], Q[(e + 1) % Q.length], L => G.set(DK, .6, .1, 0, 5).box(L / 2, 60.6, -.2, L, 6, .4)); roofTop(G, Q, 63.4, roofColor(W, 937)); }
  // a low dark wall round the corner of the grass bed on Clinch
  for (const [a, b] of [[[-201, 26.6], [-191.4, 23.4]], [[-191.4, 23.4], [-189.9, 16.4]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 2); for (let i = 0; i < n; i++) { const p = [0, 1].map(k => [a[0] + (b[0] - a[0]) * (i + k) / n, a[1] + (b[1] - a[1]) * (i + k) / n]), g = p.map(q => W.groundAt(...q)); G.set('#20262c', .6, .1, 0, 5).push((p[0][0] + p[1][0]) / 2, (g[0] + g[1]) / 2, (p[0][1] + p[1][1]) / 2, 0, Math.atan2(-(b[1] - a[1]), b[0] - a[0])).box(0, .28, 0, L / n + .02, .95, .28).box(0, .78, 0, L / n + .02, .05, .36).pop(); } }
}

// where a person can walk on the crossover, and the sheets, rails and brick that stop them: read by pipeline/2g_walk.mjs
export function crossoverWalk(W) {
  const c = Math.cos(BR), q = Math.sin(BR), at = (s, v) => [BX + s * c + v * q, BZ - s * q + v * c], g = (s, v) => W.groundAt(...at(s, v)), D = [], F = [], TOP = 29.05, x0 = -13, x1 = -5.9, foot = Math.max(g(x1, 3.6), g(x1 + 1, 3.6)) + .02;
  const deck = (s0, y0, s1, y1, v, w) => { const a = at(s0, v), b = at(s1, v); D.push([a[0], y0, a[1], b[0], y1, b[1], w]); }, wall = (s0, v0, s1, v1, y, h) => F.push([...at(s0, v0), ...at(s1, v1), y, h]);
  deck(-18.1, TOP, -13, TOP, 1.42, 6.2); deck(-13, TOP, 0, TOP, 0, 3.1); deck(0, TOP, 12, floorY(12), 0, 3.1); deck(12, floorY(12), 57.8, floorY(57.8), 0, 3.1); deck(x0, TOP, x1, foot, 3.55, 2.4);
  for (const m of [-1.5, 1.5]) { wall(-13.1, m, 7.6, m, TOP, 1.1); for (const [a, b] of [[7.6, 24], [24, 41], [41, 57.8]]) wall(a, m, b, m, floorY(a), 2.65); }
  wall(-18.1, -1.7, -18.1, 4.62, TOP, 1.05); wall(-18.1, 4.62, -13, 4.62, g(-15.6, 4.6), TOP + 1.05 - g(-15.6, 4.6)); wall(-13.1, 1.5, -13.1, 2.19, TOP, 1.05); for (const [a, b, u, v] of [[-18.16, -2.04, -13.24, -2.04], [-13.24, -2.04, -13.24, -6.16], [-13.24, -6.16, -18.16, -6.16], [-18.16, -6.16, -18.16, -2.04]]) wall(a, b, u, v, g(-15.7, -4.1), 33.6 - g(-15.7, -4.1));
  for (const v of [2.19, 4.91]) for (let i = 0; i < 4; i++) { const a = x0 + (x1 - x0) * i / 4, b = a + (x1 - x0) / 4, y = g(a, v); wall(a, v, b, v, y, TOP + 1.2 - (TOP - foot) * i / 4 - y); }
  const ga = (s, v) => [-117.2 + .9133 * s + .4073 * v, 8.1 - .4073 * s + .9133 * v]; for (const [a, b] of [[0, 40], [40, 56], [56, 67.8]]) { const p = ga(a, -.15), r = ga(b, -.15); D.push([p[0], galleryY(a), p[1], r[0], galleryY(b), r[1], 2.8]); } for (let a = 0; a < 61; a += 12) F.push([...ga(a, -1.45), ...ga(a + 12 > 61 ? 61 : a + 12, -1.45), galleryY(a + 12), 1.4]);
  return [D, F];
}
// one material for all of it: a pane with a negative glow is lit from inside after dark
let LIT; export const lit = () => LIT ||= propMat({ side: T.DoubleSide, fade: true, emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);' });
// The same, but the baked pools of street light also fall on it, on the
// ground in full and up the walls less and less.
let STREET; const NIGHT = { side: T.DoubleSide, fade: true, uniforms: { uLamp: U.uLamp }, fpars: 'uniform sampler2D uLamp;', emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.); if(uNight>.01){ vec3 wp=(vec4(vHz,0.)*viewMatrix).xyz+cameraPosition; totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(wp.xz+1024.)/2048.).rgb*uNight*uNight*2.2*exp(-max(wp.y-30.,0.)*.075); }' };
export const lamplit = () => STREET ||= propMat(NIGHT);
// The same with two extras. roofs: open roofs over parts of the mesh, each
// [x0, z0, x1, z1, underside, light left] in its frame. Sky light fades with
// the distance in from an open edge, so run a box far past any side that a
// wall closes. mirror: from mirrorGlass(), what the window glass reflects.
// lamp: how much of the street light on the ground reaches the walls.
// pale: how much of it light paint and concrete keep. Below 1 it holds them
// back next to dark asphalt, as a camera does at night.
export function street({ roofs = [], mirror, lamp = 1, pale = 1, color } = {}) {
  const n = roofs.length, uniforms = { ...NIGHT.uniforms, ...(mirror?.uniforms || {}) }; let pars = NIGHT.fpars + (mirror?.pars || ''), lit = '';
  if (n) { uniforms.uRoof = { value: roofs.map(r => new T.Vector4(...r)) }; uniforms.uUnder = { value: roofs.map(r => new T.Vector2(r[4], r[5])) }; pars += ` uniform vec4 uRoof[${n}]; uniform vec2 uUnder[${n}];`;
    lit = `{ float s=1.; for(int i=0;i<${n};i++){ vec4 b=uRoof[i]; vec2 a=min(vOb.xz-b.xy,b.zw-vOb.xz); float d=min(a.x,a.y), h=uUnder[i].x-vOb.y; if(d>0.&&h>-.02) s*=mix(1.,uUnder[i].y,smoothstep(0.,1.,d/(h*.8+1.))); } reflectedLight.indirectDiffuse*=s; reflectedLight.indirectSpecular*=s; }`; }
  const m = propMat({ ...NIGHT, emis: NIGHT.emis.replace('*2.2*', `*${(2.2 * lamp).toFixed(2)}*${pale < 1 ? `mix(1.,vM.w>41.5&&vM.w<42.5?1.:${pale.toFixed(2)},smoothstep(.1,.42,dot(diffuseColor.rgb,vec3(.33))))*` : ''}`), uniforms, fpars: pars, color, f: { aomap_fragment: lit + (mirror?.lit || '') } }); if (mirror) m.userData.mirror = mirror;
  m.userData.paint = true; // the rest is lighting, and by day paint() alone gives the color
  return m;
}
// One shared material for paving, fences and signs along a lamplit street.
// Concrete also darkens by half after dark and asphalt a little, as they do
// in the owner's night photographs. Road paint (pattern 42) stays bright.
const DUSK = 'if(uNight>.01 && !(vM.w>41.5 && vM.w<42.5 || vM.w>44.5 && vM.w<45.5)) diffuseColor.rgb*=mix(1.,mix(.8,.36,smoothstep(.12,.3,dot(diffuseColor.rgb,vec3(.33)))),uNight*uNight);';
let PAVED; export const lamplitPaving = () => PAVED ||= street({ pale: .22, color: DUSK });
export function crossover(W, add) {
  const G = new Geo(), F = new Geo(); bridge(G, F, W); gallery(G, F, W); conference(G, W); hotel(G, W); tower(G, W);
  run(G, F, W, [-214.9, 29.6], [-208.2, 60.2], 5, 28.45, [[.8, -1], [.8, 1], [21.8, -1], [21.8, 1], [30.6, -1], [30.6, 1]]); // over Clinch, from the hotel's door
  run(G, F, W, [-214.4, 75], [-209.1, 85.1], 3.5, 27.05, [[1, -1], [1, 1], [10.4, -1], [10.4, 1]], { deep: .6 }); run(G, F, W, [-206.3, 70], [-200.8, 81.3], 3.5, 27.05, [[1, -1], [1, 1], [11.5, -1], [11.5, 1]], { deep: .6 });
  run(G, F, W, [-53.4, -21.3], [-24, -35.2], 4.4, 36.3, [[1.2, -1], [1.2, 1], [15, -1], [15, 1], [31, -1], [31, 1]].filter(p => p[0] !== 15)); run(G, F, W, [-23.6, -33], [-12.4, -5.6], 3.4, 36.15, [[1, 1], [8, 1], [15, 1], [22, 1], [28.4, 1]], { deep: .5 });
  const m = add(G, 0, 0, 0); m.name = 'henley_street_crossover'; m.material = lit(); // panes and sheets are thin enough to see through
  const thin = propMat({ side: T.DoubleSide, transparent: true, fade: true, color: `{ float s=dot(vOb.xz-vec2(${BX},${BZ}),vec2(.8236,-.5672)); if(vM.w>30.5){ float g=fbm(vOb.xz*.6); diffuseColor.a=.74+.16*g; diffuseColor.rgb*=.8+.32*g; } else if(vM.w>29.5){
  // a sheet punched full of holes: more of them above a line of hills, fewer below it
  float fl=29.05+.0156*max(s,0.), h=vOb.y-fl, hill=.95+1.05*vn(vec2(s*.17,2.))+.32*vn(vec2(s*.55,8.)), d=mix(.05,.24,smoothstep(-.03,.03,h-hill)); vec2 c=vec2(s,vOb.y)/.045; c.x+=mod(floor(c.y),2.)*.5; float w=fwidth(c.x)+fwidth(c.y), q=length(fract(c)-.5), R=sqrt(d/3.1416); float k=smoothstep(R-w*.35,R+w*.35,q); diffuseColor.a=mix(k,1.-d,clamp(w*1.3-.3,0.,1.)); diffuseColor.rgb*=.86+.2*fbm(vec2(s*.8,vOb.y*.5)); } }`,
    emis: 'if(vM.w>30.5) totalEmissiveRadiance+=diffuseColor.rgb*(uSunCol*.035*max(uSunDir.y,0.)+vec3(.3,.72,.6)*uNight*uNight*.3); else if(vM.w>29.5) totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.62,.72,.5),vec3(.16,.66,.6),smoothstep(.25,.7,vn(vec2((vOb.x*.8236-vOb.z*.567)*.085,3.))))*(.35+1.1*vn(vec2(floor((vOb.x*.8236-vOb.z*.567)/2.1)*3.7,1.)))*(1.25-.13*(vOb.y-29.))*uNight*uNight*.42;' }); thin.depthWrite = false;
  const f = add(F, 0, 0, 0); f.name = 'henley_street_crossover_canopies'; f.material = thin; f.castShadow = false; f.renderOrder = 2;
  // Keep the sheets with the trusses even when a block cuts through
  // the bridge. The exporter lays out the holes along the rising deck.
  m.add(f);
  f.userData.crossoverCanopies = true;
  f.userData.screenFrame = [BX, BZ, Math.cos(BR), -Math.sin(BR)];
}
