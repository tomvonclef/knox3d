import { hydrant } from './fixtures.js';
import { label } from './terminalSigns.js';
import { U, terminalPoint as at, terminalUV as uv, westDock, tables, depotPath, depotGrade, depotSlab, depotWells, curbBack, wellEdge } from './terminalPlan.js';
// Southern Railway buildings below the Gay Street viaduct: passenger station and platform roof,
// freight office (with crow-stepped gables), freight shed (now Jackson Terminal), and old flour mill.
// Roof planes, eaves and outlines come from LiDAR; gables, windows and doors come from
// photographs solved against those roofs. Estimated: the freight office porch posts,
// the ends of the iron fence, the shed's north side, and the posts and
// braces of the platform roof. Local frame: u runs east-northeast along the tracks, v across them away
// from Depot Avenue, in meters.
import { Geo, rng } from './common.js';
import { shade, lit, plank, street } from './crossover.js';
import { mirrorGlass } from './reflections.js'; import { hole, solid, rect } from './market.js'; import { glazed } from './courtblock.js';
import { side, up, belt, teeth, ring, disc, rubble, poly } from './church.js';
const O = [0, -800], TURN = Math.atan2(-U[1], U[0]), Q = Math.PI / 2;
const CREAM = '#867f7a', BUFF = '#a8a7a5', COPE = '#b3aba0', ROCK = '#877b73', GREEN = '#16271f', SLATE = '#666563', PIPE = '#a59a8b', RED = '#693631', DOOR = '#4a2422', DARK = '#23282a';
const tint = (G, c, k = 1) => G.set(shade(c, k), .9, 0, 0, 23), cope = (G, k = 1) => G.set(shade(COPE, k), .85, 0, 0, 15), slate = (G, c = SLATE, k = 1) => G.set(shade(c, k), .88, 0, 0, 21);
const fan = (G, ...P) => { for (let i = 1; i + 1 < P.length; i++) up(G, P[0], P[i], P[i + 1]); };
// a wall cut round its openings: [x, y, w, h, head], x at the middle, y at the foot, head 0 flat, 1 low arch, 2 round
const cut = (G, x0, x1, y0, y1, holes, d = .32) => { const s = rect(Math.min(x0, x1), y0, Math.max(x0, x1), y1); for (const h of holes) s.holes.push(hole(...h.slice(0, 4), h[4] || 0)); solid(G, s, -d, d); };
// a gable in steps: half-width `w` at the top, `n` steps of `dw` by `dh` below it, down to `bot`, stone on every tread
function stepped(G, paint, c, top, w, dw, dh, n, bot, holes, t = .36) {
  // Give aligned corners the same exact rise and run in the float
  // mesh. Rounding each vertex independently can leave a sliver
  // across three steps that collapses when rotated into city space.
  const snap = v => Math.round(v * 65536) / 65536;
  dw = snap(dw);
  dh = snap(dh);
  const p = [[-w - n * dw, bot], [w + n * dw, bot]]; for (let k = n; k >= 0; k--) { p.push([w + k * dw, top - k * dh]); if (k) p.push([w + (k - 1) * dw, top - k * dh]); }
  const l = p.slice(2).reverse().map(([x, y]) => [-x, y]);
  const s = poly([...p, ...l].map(([x, y]) => [snap(c + x), snap(y)]));
  for (const h of holes) s.holes.push(hole(...h.slice(0, 4), h[4] || 0));
  paint(); solid(G, s, -t, t); cope(G);
  for (let k = 0; k <= n; k++) for (const e of k ? [-1, 1] : [0]) { const a = k ? w + (k - 1) * dw : -w, b = w + k * dw; G.box(c + e * (a + b) / 2 + e * .03, top - k * dh + .05, -t / 2, b - a + .14, .15, t + .16); }
}
// sashes in an opening: a heavy bar with a light over it when `tr` is set, a stone sill
function sash(G, r, [x, y, w, h, head], { tr = 0, sill = '#a39a8c', frame = '#1c2622', nx = 1, z = -.2, blind = .16, out = .22 } = {}) {
  const b = tr ? h - tr : h; glazed(G, r, x, y + b / 2, w, b, nx, 2, { z, frame, blind, cloth: '#8f897c' }); if (tr) { G.set(frame, .5, .1).box(x, y + b, z + .05, w, .12, .12); glazed(G, r, x, y + b + tr / 2 + .03, w, tr - .06, nx, 1, { z, frame, blind: 0 }); }
  if (head) { G.set(frame, .6).box(x, y + h - .04, z + .02, w, .1, .06); } if (sill) G.set(sill, .85, 0, 0, 15).box(x, y - .07, out / 2 - .08, w + .26, .14, out);
}
// a panelled door with glass in its upper half and a light over it
function door(G, r, [x, y, w, h], { col = DOOR, z = -.22, leaves = w > 1.35 ? 2 : 1, light = .55 } = {}) {
  G.set('#1a1d1c', .7).box(x, y + h / 2, z - .06, w, h, .05); const H = h - light, lw = w / leaves; if (light) glazed(G, r, x, y + H + light / 2, w, light, leaves, 1, { z: z + .02, frame: GREEN, blind: 0 });
  for (let i = 0; i < leaves; i++) { const c = x - w / 2 + (i + .5) * lw; G.set(shade(col, .9 + r() * .2), .6, .05).box(c, y + H / 2, z, lw - .03, H, .07).set(shade(col, .72), .65).box(c, y + .5, z + .04, lw - .3, .7, .02); glazed(G, r, c, y + H * .66, lw - .3, H * .5, 1, 1, { z: z + .06, frame: shade(col, .8), blind: 0 }); G.set('#8c7a4c', .4, .7).box(c + (i ? -1 : 1) * (lw / 2 - .1), y + 1.02, z + .07, .04, .2, .05); }
}
// the rock-faced base under every wall, with a dressed course on top, stepping over doors
function base(G, r, a, b, y0, y1, gaps, col = ROCK, z = .09) { let x = a; for (const [c, w] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[b, 0]])) { const e = c - w / 2; if (e - x > .1) { rubble(G, r, x, e, y0, y1 - .14, col, z); G.set(shade(col, 1.18), .9, 0, 0, 15).box((x + e) / 2, y1 - .07, z / 2, e - x, .14, z + .1); } x = c + w / 2; } }
const pipe = (G, x, y1, y0, z = .14) => { G.set(PIPE, .7).box(x, y1 - .22, z, .34, .4, .28).box(x, (y1 - .4 + y0) / 2, z - .02, .12, y1 - .4 - y0, .12); for (let y = y1 - 1.6; y > y0 + .5; y -= 2.3) G.box(x, y, z - .05, .22, .05, .1); };
// a green gutter cornice on close brackets round a block
function cornice(G, u0, u1, v0, v1, y, e, r) {
  G.set(GREEN, .7); belt(G, u0, u1, v0, v1, y - .72, y - .3, .06); belt(G, u0, u1, v0, v1, y - .3, y - .18, e - .22); G.set(shade(GREEN, 1.25), .6); belt(G, u0, u1, v0, v1, y - .18, y, e); G.set(shade(GREEN, .75), .75);
  for (const k of [0, 1, 2, 3]) { const [a, b, p] = k < 2 ? [v0, v1, k ? u1 : u0] : [u0, u1, k === 2 ? v0 : v1]; side(G, k, p, s => teeth(G, Math.min(s * a, s * b) + .1, Math.max(s * a, s * b) - .1, y - .4, e * .42, .62, .13, .24, e * .72)); }
}
// curved timber brackets under wide eaves
const strut = (G, x, y, out, col = GREEN) => { G.set(col, .8); G.box(x, y - .75, .07, .14, 1.5, .14).box(x, y - .08, out / 2, .14, .16, out).bar([x, y - 1.35, .1], [x, y - .14, out - .2], .085); };
const vent = (G, u, v, y, turn, t) => { G.push(u, y, v, 0, turn); G.set('#3a3c3e', .7, .2).cyl(0, 0, 0, .4, .9, 12, 1, Q + t).set('#131415', .9).cyl(0, -.02 * Math.sin(t), .03, .34, .9, 12, 1, Q + t); G.pop(); };

// ---- the passenger station
const M = -30.62, S0 = { W0: 4.1, W1: 9, X0: 20, X1: 52.6, E1: 63.6, E0: 68.5, sv: -23.95, nv: -37.25, SV: -22.62, NV: -38.7 }, TOPW = 35.62, FL = 23.2;
const DECK = [33.4, 39.2, 28.55];                                     // the footbridge from Depot Avenue to the upper floor
function station(G, W, r) {
  const { W0, W1, X0, X1, E1, E0, sv, nv, SV, NV } = S0, c = [26.25, 46.35], paint = (k = 1) => () => tint(G, CREAM, k), P = paint();
  // upper floor: tall sashes with a light over each, under a smooth lintel course
  const row = xs => xs.map(x => [x, 29.95, 1.46, 3.35]), three = [11.6, 14.55, 17.5], mirror = x => X0 + X1 - x, four = m => [-4.75, -1.6, 1.55, 4.7].map(d => m + d);
  // Under the shades of the transoms each window is a pair of dark casements,
  // and a white bar crosses at the transom (IMG_8354).
  const pair = ([x, y, w, h]) => {
    const b = h - 1.05, z = -.13; sash(G, r, [x, y, w, h], { tr: 1.05, blind: 0 }); cope(G, 1.2).box(x, y + b + .02, .02, w + .22, .15, .2).box(x, y + h + .15, .03, w + .3, .3, .09);
    G.set('#1d2424', .6, .05).box(x, y + b / 2, z, .17, b, .1); for (const e of [-1, 1]) { G.box(x + e * (w / 2 - .06), y + b / 2, z, .12, b, .1).box(x + e * w * .25, y + b * .74, z - .02, .03, b * .5, .04); for (const k of [.5, .74]) G.box(x + e * w * .25, y + b * k, z - .02, w * .42, k < .6 ? .06 : .03, .05); }
    G.set('#352b25', .9).box(x, y + b + .55, -.17, w - .14, .86, .02); G.set('#4b3f36', .85); for (const e of [-1, 1]) for (const k of [-1, 1]) G.bar([x + e * w * .25 - w * .21, y + b + .55 - k * .4, -.15], [x + e * w * .25 + w * .21, y + b + .55 + k * .4, -.15], .012, 3);
  };
  const upper = (s, list) => { for (const h of list) pair(h); for (const [a, b] of s) { cope(G, .97).box((a + b) / 2, 33.44, .03, b - a, .2, .1); G.box((a + b) / 2, 29.72, .02, b - a, .12, .1); } };
  for (const k of [3, 2]) {
    const flip = k === 2, low = flip ? [[45.2, 24.95, 3.3, 2.65], [50.3, 24.95, 1.6, 2.65], [40.9, 24.95, 1.5, 2.65], [22.2, 24.95, 1.6, 2.65], [27.6, 24.95, 3.3, 2.65], [31.6, 24.95, 1.5, 2.65]] : [[22.7, 23.86, 3.2, 3.3], [28.8, 23.86, 3.4, 3.3], [36.3, 23.86, 2.3, 3.1, 2], [41.3, 24.95, 1.4, 2.2], [45, 23.86, 2.7, 3.2], [50, 24.95, 1.6, 2.2]];
    // the tall middle, with a stepped gable at each end of it
    side(G, k, flip ? NV : SV, s => { const f = h => [s * h[0], ...h.slice(1)], up4 = [...four(c[0]), ...four(c[1]), ...(flip ? [] : [34.1, 36.3, 38.5])]; const hi = up4.map(x => [s * x, 29.95, up4.length > 8 && x > 33 && x < 40 ? 1.2 : 1.46, 3.35]), lo = low.map(f), a = Math.min(s * X0, s * X1), b = Math.max(s * X0, s * X1); if (flip) hi.push([s * 36.3, 28.56, 2.2, 4.7]);
      P(); cut(G, a, b, FL, 34, [...hi, ...lo]); upper([[a, b]], flip ? hi.slice(0, 8) : hi); cope(G, .92).box((a + b) / 2, 27.55, .02, b - a, .5, .07);
      for (const h of lo) h[1] < 24.5 ? (h[4] ? (door(G, r, [h[0], h[1], h[2], 2.4], { light: 0 }), disc(G, h[0], h[1] + 1.95, 1.1, -.3, .05), P(), ring(G, h[0], h[1] + 1.95, 1.42, 1.14, 0, .06)) : (door(G, r, [h[0] - h[2] * .24, h[1], h[2] * .5, h[3]], { light: .8 }), sash(G, r, [h[0] + h[2] * .27, h[1] + .9, h[2] * .44, h[3] - .9], { sill: 0 }), G.set(GREEN, .7).box(h[0] + h[2] * .27, h[1] + .45, -.2, h[2] * .46, .9, .06))) : sash(G, r, h, { tr: .7, nx: h[2] > 2 ? 3 : 1 });
      base(G, r, a, b, FL, 24.85, lo.filter(h => h[1] < 24.5).map(h => [h[0], h[2] + .1]));
      // parapet and gables, the slits narrow and dark
      P(); cut(G, a, b, 34, TOPW, []); cope(G).box((a + b) / 2, TOPW + .05, -.16, b - a, .14, .5); for (const m of c) stepped(G, P, s * m, 41.9, .5, .71, .78, 8, 34.05, [[s * m, 35.75, .42, 3.5, 2], [s * m - .92, 35.75, .42, 2.7], [s * m + .92, 35.75, .42, 2.7]]);
      for (const m of c) { for (const [d, h] of [[0, 3.4], [-.92, 2.7], [.92, 2.7]]) G.set(DARK, .3, .3).box(s * m + d, 35.75 + h / 2, -.24, .42, h, .04); cope(G).box(s * m, 38.52, .015, 5.4, .1, .06).box(s * m, 35.68, .05, 2.6, .13, .16); }
      for (const u of [X0 + .5, 32.9, 39.7, X1 - .5]) if (!flip || u < 33 || u > 39.8) pipe(G, s * u, 34.95, 24.2); });
    // the lower ends of the main block, three windows a side
    for (const [a, b, xs] of [[W1, X0, three], [X1, E1, three.map(mirror)]]) side(G, k, flip ? nv : sv, s => { const hi = row(xs).map(h => [s * h[0], ...h.slice(1)]), lo = (a > 30) === flip ? [[xs[0], 24.95, 1.7, 1.8], [xs[1] - .2, 23.86, 1.5, 2.9], [xs[2], 24.95, 1.7, 1.8]] : [[14.1, 23.86, 1.1, 2.5], [17.6, 24.95, 1.5, 1.8]].map(h => a > 30 ? [mirror(h[0]), ...h.slice(1)] : h), L = lo.map(h => [s * h[0], ...h.slice(1)]), p = Math.min(s * a, s * b), q = Math.max(s * a, s * b);
      P(); cut(G, p, q, FL, 34, [...hi, ...L]); upper([[p, q]], hi); for (const h of L) h[1] < 24.5 ? door(G, r, h) : sash(G, r, h, {}); base(G, r, p, q, FL, 25.05, L.filter(h => h[1] < 24.5).map(h => [h[0], h[2] + .1])); P(); cut(G, p, q, 34, TOPW, []); cope(G).box((p + q) / 2, TOPW + .05, -.16, q - p, .14, .5); pipe(G, s * (a < 30 ? W1 + .6 : E1 - .6), 34.95, 29.6); });
    // the pavilions' long walls
    for (const [a, b, w] of [[W0, W1, 6.2], [E0, E1, 65.9]]) side(G, k, flip ? nv : sv, s => { const h = [s * w, a < 30 && !flip ? 23.86 : 25, a < 30 && !flip ? 1.1 : 1.7, a < 30 && !flip ? 2.75 : 1.75], p = Math.min(s * a, s * b), q = Math.max(s * a, s * b); P(); cut(G, p, q, FL, 29.6, [h]); h[1] < 24.5 ? door(G, r, h) : sash(G, r, h); base(G, r, p, q, FL, 25.05, h[1] < 24.5 ? [[h[0], h[2] + .1]] : []); });
  }
  // end walls: the pavilions' stepped gables over a skirt of slate, the main block's gables behind and above them
  for (const k of [0, 1]) {
    side(G, k, k ? E0 : W0, s => { const m = s * M, a = m - 6.65, b = m + 6.65, lo = k ? [[m - 3.3, 25, 1.75, 1.7], [m + 3.1, 25, 1.75, 1.7]] : [[s * -33.85, 23.86, 1.5, 2.9], [s * -27.5, 25, 2, 1.75]], sl = [[m - .85, 30.9, .46, 2.4], [m, 30.9, .42, 3, 2], [m + .85, 30.9, .46, 2.4]];
      P(); cut(G, a, b, FL, 29.75, lo); for (const h of lo) h[1] < 24.5 ? door(G, r, h) : sash(G, r, h, { nx: 2 }); base(G, r, a, b, FL, 25.05, lo.filter(h => h[1] < 24.5).map(h => [h[0], h[2] + .1]));
      const win = k ? [[m - 2.95, 30, 1.15, 1.85], [m + 2.95, 30, 1.15, 1.85]] : []; stepped(G, P, m, 37.2, .53, .765, .81, 8, 29.7, [...sl, ...win]); for (const h of sl) k ? tint(G, CREAM, .86).box(h[0], h[1] + h[3] / 2, -.16, h[2], h[3], .1) : sash(G, r, h, { sill: 0, blind: .8 }); for (const h of win) sash(G, r, h);
      cope(G).box(m, 30.82, .05, 2.9, .13, .16).box(m, 34.05, .015, 7.6, .09, .06).box(m, 29.82, .03, 13.3, .13, .12); if (!k) ring(G, m, 33.72, .42, .28, 0, .05); });
    side(G, k, k ? E1 : W1, s => { const m = s * M, sl = [[m - .87, 37.2, .55, 1.72], [m, 37.2, .46, 2.45, 2], [m + .87, 37.2, .55, 1.72]]; P(); cut(G, m - 6.63, m + 6.63, 29, 35.6, []); stepped(G, P, m, 42, .45, .772, .8, 8, 35.55, sl); for (const h of sl) sash(G, r, h, { sill: 0, blind: 0 }); cope(G).box(m, 37.12, .05, 3, .13, .16).box(m, 39.45, .015, 5.4, .09, .06); ring(G, m, 39.42, .42, .28, 0, .05); });
    // the step where the middle stands out past its ends
    side(G, k, k ? X1 : X0, s => { P(); for (const [a, b] of [[sv, SV], [NV, nv]]) { G.box(s * (a + b) / 2, 29.4, -.2, b - a - .02, 12.4, .4); cope(G).box(s * (a + b) / 2, TOPW + .05, -.2, b - a, .14, .52); P(); } G.box(s * M, 35, -.3, sv - nv, 1, .3); });
  }
  cornice(G, X0, X1, NV, SV, 34.36, .98); cornice(G, W1, X0, nv, sv, 34.36, .85); cornice(G, X1, E1, nv, sv, 34.36, .85);
  // slate: the ridge along the block, a hipped middle, a gable roof behind every stepped front
  slate(G); const Y = (top, k, v) => top - k * Math.abs(v - M);
  for (const e of [-1, 1]) {
    const v = d => M + e * d; for (const [a, b] of [[W1 + .3, c[0]], [c[1], E1 - .3]]) fan(G, [a, 40.75, M], [b, 40.75, M], [b, 40.75 - 6.6, v(6.6)], [a, 40.75 - 6.6, v(6.6)]);
    fan(G, [29.7, 42.25, M], [42.9, 42.25, M], [c[1], 40.35, v(1.9)], [c[1], 34.5, v(7.75)], [c[0], 34.5, v(7.75)], [c[0], 40.35, v(1.9)]);
    for (const m of c) for (const f of [-1, 1]) fan(G, [m, 40.4, v(7.75)], [m, 40.4, v(.4)], [m + f * 6, 34.7, v(.4)], [m + f * 6, 34.7, v(7.75)]);
    // the pavilions' roofs run on down as the skirt along the ends of the block
    for (const [a, w, x] of [[W0 + .3, W1, X0], [E0 - .3, E1, X1]]) { const o = a < 30 ? 1 : -1, y = d => 36.05 - .945 * d, E = 9.25; fan(G, [a, y(0), M], [w, y(0), M], [w, y(6.65), v(6.65)], [a - o * .3, y(6.65), v(6.65)], [a, y(6.6), v(6.6)]); fan(G, [a - o * .3, y(6.65), v(6.65)], [x, y(6.65), v(6.65)], [x, y(8), v(8)], [x + o * 1.2, y(E), v(E)], [a - o * 3.4, y(E), v(E)]); up(G, [x, y(8), v(8)], [x + o * 1.2, y(E), v(E)], [x + o * 1.2, y(E), v(8)]); }
  }
  for (const [a, o] of [[W0, -1], [E0, 1]]) fan(G, [a, 29.76, M - 6.65], [a, 29.76, M + 6.65], [a + o * 3.1, 27.31, M + 9.25], [a + o * 3.1, 27.31, M - 9.25]);
  G.set(shade(SLATE, .7), .7, .2).bar([W1 + .3, 40.78, M], [c[0], 40.78, M], .08, 5).bar([c[1], 40.78, M], [E1 - .3, 40.78, M], .08, 5).bar([29.7, 42.28, M], [42.9, 42.28, M], .08, 5); for (const [a, b] of [[29.7, c[0]], [42.9, c[1]]]) for (const e of [-1, 1]) G.bar([a, 42.28, M], [b, 40.38, M + e * 1.9], .07, 5);
  for (const m of c) for (const e of [-1, 1]) G.bar([m, 40.43, M + e * .6], [m, 40.43, M + e * 7.7], .07, 5); for (const [a, o] of [[W0, -1], [E0, 1]]) for (const e of [-1, 1]) G.bar([a, 29.79, M + e * 6.65], [a + o * 3.1, 27.35, M + e * 9.25], .07, 5);
  for (const [u, v] of [[13, 1], [17.4, 1], [34, 1], [38.6, 1], [57, 1], [36.3, -1]]) vent(G, u, M + v * 1.7, (u > 26 && u < 46 ? 42.25 : 40.75) - 1.62, v > 0 ? 0 : Math.PI, .78);
  // eaves of the skirt: gutter, boards, short dark brackets
  const eave = (k, plane, a, b, wall) => side(G, k, plane, s => { const p = Math.min(s * a, s * b), q = Math.max(s * a, s * b), n = Math.round((q - p) / 2.6); G.set('#a69c8d', .6).box((p + q) / 2, 27.24, .02, q - p + .1, .16, .16).set('#7f776a', .85, 0, 0, 3).box((p + q) / 2, 27.12, -wall / 2, q - p, .06, wall); G.set(GREEN, .8); for (let i = 0; i <= n; i++) { const x = p + 1.6 + (q - p - 3.2) * i / n; G.box(x, 26.72, -wall + .16, .12, .8, .12).bar([x, 26.4, -wall + .2], [x, 27, -wall + 1.1], .06); } });
  for (const [a, o, x] of [[W0, -1, X0], [E0, 1, X1]]) { eave(o < 0 ? 0 : 1, a + o * 3.1, M - 9.25, M + 9.25, 3.1); for (const k of [2, 3]) eave(k, M + (k === 3 ? 9.25 : -9.25), a + o * 3.1, x - o * 1.2, 2.6); }
  // north door: a bay over an arch, and the bridge that lands on it from Depot Avenue
  const [a, b, d] = DECK, m = (a + b) / 2; side(G, 2, NV - .32, s => { P(); cut(G, s * a, s * b, FL, 34, [[s * m, 28.56, 2.2, 4.7], [s * m, FL, 3.4, 3.9, 2]]); door(G, r, [s * m, 28.56, 2.2, 4.7], { col: GREEN, light: 1.6 }); for (const e of [-1, 1]) tint(G, CREAM, 1.04).box(s * m + e * 2.6, 31.4, .06, .56, 5.6, .14); cope(G).box(s * m, 33.42, .06, b - a + .1, .22, .2); tint(G, CREAM, 1.02).box(s * m, 35.35, -.1, b - a, 1.5, .5); cope(G).box(s * m, 36.14, -.1, b - a + .16, .16, .66).box(s * m, 35.4, .17, 4.4, .8, .05); });
  const q = -62.6, y1 = 28.2, soffit = 27.35; G.set('#8f8678', .92, 0, 0, 15); plank(G, [a, y1, q], [a, d, -47], [b, d, -47], [b, y1, q], .5); plank(G, [a, d, -47], [a, d, NV], [b, d, NV], [b, d, -47], .5);
  for (const u of [a + .17, b - .17]) { tint(G, CREAM).box(u, (soffit + d + 1.1) / 2, (NV - 60.6) / 2, .34, d + 1.1 - soffit, 60.6 + NV); cope(G).box(u, d + 1.15, (NV - 60.6) / 2, .5, .14, 60.6 + NV).box(u, d + .02, (NV - 60.6) / 2, .44, .12, 60.6 + NV); G.push(u + .17, 0, 0, 0, -Q); tint(G, CREAM, .97); cut(G, -44.9, NV, FL, soffit, [[-41.6, FL + .01, 3.6, 3.95, 2]], .34); G.pop(); }
  for (const [e, f] of [[-44.9, -43.6], [-54.4, -53]]) tint(G, CREAM, .95).box(m, (FL + soffit) / 2, (e + f) / 2, b - a - .1, soffit - FL, f - e);
}

// ---- the freight office: one tall room between two long low wings
const F0 = { a: -45.1, b: -31.9, sv: -30.95, nv: -40.55, w: -69.9, e: -25.2, x: -12.9 }, FC = -38.5, FM = -35.65;
// Depot Avenue, looking south. The three groups of openings line up
// with the gable axis on this side. The track side has a different plan.
function depotFront(G, r, paint) {
  const frame = '#583539', stone = '#c6bdb3';
  // The maroon sash and projecting meeting rail are visible from the walk.
  function windowTrim([x, y, w, h]) {
    G.set(frame, .6).box(x, y + h / 2, -.1, w, .065, .105)
      .box(x, y + .045, -.1, w, .09, .09);
    for (const s of [-1, 1]) G.box(x + s * (w / 2 - .038), y + h / 2, -.12, .076, h, .1);
  }
  const high = [-3.82, -1.23, 0, 1.23, 3.82].map(x =>
    [x, 29.4, Math.abs(x) > 3 ? 1.12 : x ? .67 : .98, 1.84]);
  const low = [-3.82, 3.82].map(x => [x, 25.55, 1.13, 2.04, 1]);
  const entry = [0, 23.86, 3.06, 4, 1];
  paint();
  cut(G, -6.6, 6.6, FL, 32.1, [...high, ...low, entry]);
  base(G, r, -6.6, 6.6, FL, 25.38, [[0, 3.1]], stone);
  cope(G, 1.12).box(0, 31.35, .02, 13.2, .21, .12)
    .box(0, 29.33, .02, 3.42, .14, .26);
  for (const h of high) {
    sash(G, r, h, { frame, blind: 0, sill: Math.abs(h[0]) > 3 ? stone : 0 });
    windowTrim(h);
  }

  // Shallow segmental brick hoods follow the rise of the cut openings.
  // Keep the projecting key separate from the arched transom below.
  function hood([x, y, w, h], span, depth) {
    const rise = .16 * w, radius = ((w / 2) ** 2 + rise ** 2) / (2 * rise);
    const edge = offset => Array.from({ length: 17 }, (_, i) => {
      const t = span * (i / 16 - .5);
      return [x + t, y + h + offset + Math.sqrt(radius ** 2 - t ** 2) - radius];
    });
    cope(G, 1.06);
    solid(G, poly([...edge(depth), ...edge(depth + .115).reverse()]), -.015, .13);
  }
  for (const h of low) {
    const [x, y, w, height] = h;
    hood(h, 1.48, .22);
    windowTrim(h);
    glazed(G, r, x, y + height / 2, w, height, 1, 2, { z: -.18, frame, blind: 0 });
    G.set(frame).box(x, y + height / 2, -.14, .035, height, .05);
    cope(G).box(x, y - .075, .04, 1.32, .15, .21);
  }
  hood(entry, 3.57, .36);
  cope(G, 1.18);
  solid(G, poly([[-.13, 27.88], [.13, 27.88], [.2, 28.51], [-.2, 28.51]]), -.02, .23);
  glazed(G, r, 0, 27.42, entry[2], 1.02, 4, 1, { frame, z: -.21, blind: 0, on: 0 });
  cope(G).box(0, 23.88, .05, 3.06, .12, .78);
  G.set('#382f2e').box(0, 23.955, .49, 1.65, .025, .75);
  for (const s of [-1, 1]) {
    const x = s * .69;
    cope(G).box(s * 1.46, 25.45, -.08, .14, 3.18, .26);
    G.set(frame, .55).box(x, 25.4, -.23, 1.38, 3.08, .12);
    glazed(G, r, x, 25.49, 1.17, 2.69, 1, 1, { frame, z: -.16, blind: 0, on: 0 });
    G.set('#6c4141').box(x, 24.04, -.11, 1.34, .2, .085)
      .box(s * .055, 25.46, -.1, .09, 2.96, .09);
    G.set('#9e8971', .36, .65).box(s * .15, 25.06, -.075, .035, .38, .055);
    G.set('#2b2220').cyl(s * 2.32, 25.63, .04, .12, .08, 12, 1, Q);
    pipe(G, s * 5.45, 31.52, 25.36);
    G.bar([s * 5.45, 25.36, .12], [s * 5.45, 25.16, .29], .065, 8)
      .bar([s * 5.45, 25.16, .29], [s * 5.45, 23.81, .29], .065, 8);
  }
  // Alternating fabric panels continue over the lip of the canopy.
  const half = 1.59, edge = 1.2;
  for (let i = 0; i < 21; i++) {
    const a = half * (2 * i / 21 - 1), b = a + 2 * half / 21;
    G.set(i % 2 ? '#957771' : '#c6bba5', .88)
      .quad([a, 26.32, edge], [b, 26.32, edge], [b, 27.13, .03], [a, 27.13, .03])
      .quad([a, 26.14, edge], [b, 26.14, edge], [b, 26.32, edge], [a, 26.32, edge]);
  }
  for (const x of [-half, half]) {
    G.set('#aa9982').tri([x, 26.32, edge], [x, 27.13, .03], [x, 26.32, .03]);
    G.set(frame).bar([x, 26.3, edge], [x, 27.12, .02], .035, 6)
      .bar([x, 26.3, edge], [x, 26.3, .02], .035, 6);
  }
  const slits = [-1.23, 0, 1.23].map(x => [x, 33.74, x ? .63 : .88, 2.78]);
  // The uppermost 2016 returns are at 39.63 m, below the apparent
  // peak in the street photograph. Include the coping in that height.
  stepped(G, paint, 0, 39.51, .48, .9, .86, 7, 32.1, slits);
  for (const h of slits) {
    sash(G, r, h, { frame, sill: 0, blind: 0 });
    windowTrim(h);
  }
  cope(G, 1.23).box(0, 36.59, .05, 6.26, .14, .16)
    .box(0, 33.65, .045, 12.25, .18, .28)
    .box(0, 33.49, .04, 11.6, .1, .17)
    .box(0, 32.26, .04, 11.6, .11, .18);
  for (const x of [-5.85, 5.85]) {
    paint();
    G.box(x, 32.94, .12, .79, 1.52, .29);
    cope(G).box(x, 33.69, .14, 1, .16, .4).box(x, 32.54, .16, .86, .12, .32);
  }
  paint();
  ring(G, 0, 36.64, .93, .8, 0, .1);
  tint(G, BUFF, .72);
  disc(G, 0, 36.66, .48, .02, .03);
  cope(G).box(0, 37.56, .11, .22, .82, .17);
  G.set('#181519', .56);
  label(G, 'SOUTHERN DEPOT', 32.98, .07, 4.86, .4);
}

function office(G, W, r) {
  const { a, b, sv, nv, w, e, x } = F0, P = () => tint(G, BUFF), stone = '#bcb2a8', T1 = 32.1;
  for (const k of [3, 2]) {
    if (k === 2) {
      G.push(FC, 0, nv, 0, Math.PI);
      depotFront(G, rng(1904), P);
      G.pop();
    } else side(G, k, sv, s => { const f = h => [s * h[0], ...h.slice(1)], hi = [[-43, 29.3, 1.25, 1.95], [-40.35, 29.3, .72, 1.95], [-39.05, 29.3, 1, 1.95], [-37.75, 29.3, .72, 1.95], [-35.1, 29.3, 1.15, 1.95]].map(f), lo = [[-42.9, 25.45, 1.05, 2.15, 1], [-38.95, 23.86, 3, 4.35, 1], [-34.9, 25.45, 1, 2.15, 1]].map(f), p = Math.min(s * a, s * b), q = Math.max(s * a, s * b), m = s * FC;
      P(); cut(G, p, q, FL, T1, [...hi, ...lo]); for (const h of hi) sash(G, r, h); for (const h of [lo[0], lo[2]]) { sash(G, r, h); P(); ring(G, h[0], h[1] + h[3] - .4, .78, .62, 0, .07); }
      const D = lo[1]; tint(G, BUFF, .8).box(D[0], 25.3, -.36, 3, 3, .04); door(G, r, [D[0], 23.86, 1.9, 2.95], { light: .5 }); G.set(GREEN, .7).box(D[0], 26.9, -.18, 3, .16, .14); glazed(G, r, D[0], 27.55, 2.96, 1.1, 5, 1, { z: -.24, frame: GREEN, blind: 0 }); P(); for (const o of [-1, 1]) G.box(D[0] + o * 1.25, 25.3, -.2, .5, 3, .3); ring(G, D[0], 26.7, 1.95, 1.8, 0, .06);
      { G.set('#123f33', .8, 0, 0, 14); const y0 = 26.15, y1 = 27.1, h = 1.65; G.quad([D[0] - h, y0, 1.25], [D[0] + h, y0, 1.25], [D[0] + h, y1, .05], [D[0] - h, y1, .05]).quad([D[0] - h, y0 - .2, 1.25], [D[0] + h, y0 - .2, 1.25], [D[0] + h, y0, 1.25], [D[0] - h, y0, 1.25]); for (const o of [-1, 1]) G.tri([D[0] + o * h, y0, 1.25], [D[0] + o * h, y1, .05], [D[0] + o * h, y0, .05]); }
      base(G, r, p, q, FL, 25.4, [[D[0], 2.05]], stone);
      // the gable above the gutter: a panel with a moulded edge, a pier at each end, three slits under a blind arch
      const sl = [[m - 1.12, 33.62, .74, 2.68], [m, 33.62, .9, 2.85], [m + 1.12, 33.62, .74, 2.68]]; stepped(G, P, m, 39.65, .5, .9, .87, 7, T1 - .1, sl); for (const h of sl) sash(G, r, h, { sill: 0, blind: .1 });
      cope(G).box(m, 33.58, .06, 12.2, .12, .2).box(m, 33.32, .03, 10.6, .07, .1).box(m, 32.62, .03, 10.6, .07, .1).box(m, 36.5, .02, 5.6, .1, .08); for (const o of [-1, 1]) { P(); G.box(m + o * 6.1, 32.9, .08, .75, 1.5, .24); cope(G).box(m + o * 6.1, 33.74, .1, 1, .24, .42).box(m + o * 6.1, 33.5, .08, .86, .12, .32); }
      P(); ring(G, m, 36.62, .98, .82, 0, .1); tint(G, BUFF, .85); disc(G, m, 36.62, .5, 0, .02); cope(G).box(m, 37.5, .08, .2, .75, .16).box(m, 37.92, .08, .1, .3, .12); pipe(G, m + 5.1, T1 - .3, 24.1); });
    // the wings: a door to every pair of narrow windows, all with low arched heads, under a wide eave on brackets
    side(G, k, k === 3 ? sv - .12 : nv + .12, s => { const H = [], D = []; for (const u of [-52.3, -60.9, -69.4]) { if (u > -69) D.push([s * u, 23.86, 1.55, 2.85]); H.push([s * (u + 3.4), 25.45, .85, 2.05, 1], [s * (u + 5), 25.45, .85, 2.05, 1]); } const p = Math.min(s * w, s * a), q = Math.max(s * w, s * a); P(); cut(G, p, q, FL, 28.92, [...H, ...D]); for (const h of H) sash(G, r, h); for (const h of D) door(G, r, h, { leaves: 1 }); base(G, r, p, q, FL, 25.4, D.map(h => [h[0], 1.6]), stone);
      const E = [[s * -30.45, 25.4, 1.9, 2.2], [s * -27.65, 25.4, 1.9, 2.2]], p1 = Math.min(s * b, s * e), q1 = Math.max(s * b, s * e); P(); cut(G, p1, q1, FL, 28.92, E); for (const h of E) sash(G, r, h, { nx: 2, sill: 0, blind: .6 }); base(G, r, p1, q1, FL, 25.4, [], stone);
      for (const [i, j] of [[-68.2, -46.2], [-31, -14]]) for (let u = i; u <= j; u += u < -46 ? 3.14 : 2.8) if (u < e + .4) strut(G, s * u, 27.72, 2);
      // beyond the east wall the stone base runs on by itself, with a dip in it and two ways through, and carries posts under the end of the roof
      for (const [i, j, t] of [[-25.2, -24.4, 25.45], [-22.2, -20.3, 25.45], [-20.3, -18.3, 25], [-18.3, -16.5, 25.45], [-14.4, x, 25.45]]) { const c0 = Math.min(s * i, s * j), c1 = Math.max(s * i, s * j); G.set(shade(stone, .8), .95, 0, 0, 15).box((c0 + c1) / 2, (FL + t - .1) / 2, -.3, c1 - c0, t - .1 - FL, .5); base(G, r, c0, c1, FL, t, [], stone); G.push((c0 + c1) / 2, 0, -.6, 0, Math.PI); rubble(G, r, (c0 - c1) / 2, (c1 - c0) / 2, FL, t - .1, stone, .02); G.pop(); G.set(shade(stone, 1.18), .9, 0, 0, 15).box((c0 + c1) / 2, t + .03, -.28, c1 - c0 + .06, .14, .82); }
      for (const u of [-24.8, -21.2, -17.4, x - .4]) { const z = u > -14; G.set(GREEN, .75).box(s * u, z ? 26.55 : 26.9, -.28, .2, z ? 2.3 : 2.95, .2); for (const o of z ? [-s] : [-1, 1]) G.bar([s * u, 26.9, -.28], [s * u + o * 1.1, 27.95, -.28], .06); G.bar([s * u, 27.2, -.28], [s * u, 28.1, 1.5], .06); } G.set(GREEN, .75).box(s * (e - 14.6) / 2, 28.36, -.28, -14.6 - e, .22, .2).box(s * -13.7, 27.62, -.28, 2, .16, .2); });
  }
  // the wings' ends: the east wall under the porch, its lights high up; the west wall by the viaduct
  side(G, 1, e, () => { const L = [[33.4, 26.4, 1.05, 1.1, 1], [35, 26.4, 1.05, 1.1, 1], [36.6, 26.4, 1.05, 1.1, 1], [39.3, 26.4, 1.1, 1.1, 1]]; P(); cut(G, -sv + .1, -nv - .1, FL, 28.92, [...L, [37.9, 23.86, 1.05, 2.4, 1]]); for (const h of L) sash(G, r, h, { blind: 0, sill: 0 }); door(G, r, [37.9, 23.86, 1.05, 2.4], { col: '#2c4a38' }); });
  side(G, 0, w, () => { P(); cut(G, nv + .1, sv - .1, FL, 28.92, []); base(G, r, nv + .1, sv - .1, FL, 25.4, [], stone); });
  G.set(shade(stone, .8), .95, 0, 0, 15); for (const [i, j] of [[sv - .5, -34.2], [-36.6, nv + .5]]) { side(G, 1, x, () => { base(G, r, -i, -j, FL, 25.2, [], stone); G.set(shade(stone, .85), .95, 0, 0, 15).box(-(i + j) / 2, 24.1, -.3, i - j, 1.9, .5); }); } G.set('#8b8579', .92, 0, 0, 20).box((e + x) / 2, 23.72, FM, x - e, .4, sv - nv);
  // Close the end walls along the pitch, under the slate. A level
  // wall high enough to fill the peak breaks through at the corners.
  for (const [k, u] of [[1, e], [0, w]]) side(G, k, u, s => {
    const c = s * FM;
    P();
    solid(G, poly([[c - 4.62, 28.92], [c + 4.62, 28.92], [c, 31.25]]), -.32, .32);
  });
  // wing roofs: gables shingled at both ends over a narrow skirt
  const R = 31.35, Y = d => R - .493 * d, E = 7.12, g = 4.66; for (const [i, j, o] of [[-70, a, -1], [b, -15.4, 1]]) {
    const n = o > 0 ? j : i, f = o > 0 ? i : j;
    const gutterStart = f - o * .87, gutterEnd = n + o * 3;
    slate(G, '#55575b'); for (const h of [-1, 1]) { fan(G, [f, R, FM], [n + o * .45, R, FM], [n + o * .45, Y(g), FM + h * g], [f, Y(g), FM + h * g]); fan(G, [f, Y(g), FM + h * g], [n, Y(g), FM + h * g], [n + o * 3, Y(E), FM + h * E], [gutterStart, Y(E), FM + h * E], [gutterStart, Y(4.9), FM + h * 4.9]); } fan(G, [n, Y(g), FM - g], [n, Y(g), FM + g], [n + o * 3, Y(E), FM + E], [n + o * 3, Y(E), FM - E]);
    G.set('#3c3f3e', .9, 0, 0, 8).tri([n, Y(g) - .02, FM + o * g], [n, Y(g) - .02, FM - o * g], [n, R - .1, FM]); G.set('#212624', .8, 0, 0, 17).box(n + o * .03, 30.3, FM, .08, 1.1, .75); for (const h of [-1, 1]) { G.set('#a69c8d', .7).bar([n + o * .45, R - .12, FM], [n + o * .45, Y(g) - .1, FM + h * g], .11); }
    G.set('#47484a', .7, .2).bar([f, R + .03, FM], [n + o * .45, R + .03, FM], .08, 5); for (const h of [-1, 1]) G.set('#a69c8d', .6).box((gutterStart + gutterEnd) / 2, 27.78, FM + h * E, Math.abs(gutterEnd - gutterStart), .17, .16).set('#6f6a5f', .85, 0, 0, 3).box((f + n + o * 3) / 2, 27.7, FM + h * (E - 1.2), Math.abs(n + o * 3 - f), .05, 2.4); G.set('#a69c8d', .6).box(n + o * 3, 27.78, FM, .16, .17, 2 * E).set('#6f6a5f', .85, 0, 0, 3).box(n + o * 1.5, 27.7, FM, 3, .05, 2 * E); }
  for (const u of [-51, -57.5, -63.5, -29]) for (const h of [-1, 1]) {
    if (u === -29 && h < 0) continue; // uninterrupted slate facing Depot Avenue
    vent(G, u, FM + h * 1.9, Y(1.9) + .03, h > 0 ? 0 : Math.PI, .46);
  }
  for (const u of [-66.1, -49.3]) for (const h of [-1, 1]) { const v = FM + h * 4.1; P(); G.box(u, 29.8, v, .72, 2.4, .72); cope(G).box(u, 30.75, v, .86, .14, .86).box(u, 31, v, .92, .2, .92); G.set('#1b1a19', 1).box(u, 31.12, v, .5, .04, .5); }
  // Green end brackets return to the masonry underneath the overhang.
  for (const u of [a, b]) for (const h of [-1, 1]) {
    const v = FM + h * 4.91;
    G.set(GREEN, .75).box(u, 27.61, v + h, .16, .15, 2.14)
      .box(u, 27.02, v, .16, 1.3, .18)
      .bar([u, 26.48, v], [u, 27.59, v + h * 1.76], .095);
  }
  // the tall roof runs across between the gables, down to the gutter, with a brick dormer each way
  cornice(G, a, b, nv, sv, T1, .85); slate(G, '#494b4f'); for (const h of [-1, 1]) { fan(G, [FC, 38.6, nv + .3], [FC, 38.6, sv - .3], [FC + h * 6.75, 32.1, sv - .3], [FC + h * 6.75, 32.1, nv + .3]); }
  G.set('#3a3a39', .7, .2).bar([FC, 38.64, nv + .3], [FC, 38.64, sv - .3], .08, 5); vent(G, FC + 1.5, -33.7, 37.2, Q, .77);
  for (const k of [0, 1]) side(G, k, k ? b : a, s => { const m = s * -35.72; P(); cut(G, m - 1.88, m + 1.88, T1 - .1, 35.2, [[m, 32.4, 1.25, 1.95]], .3); solid(G, poly([[m - 1.88, 35.15], [m + 1.88, 35.15], [m + 1.05, 35.35], [m + .3, 36.2], [m - .3, 36.2], [m - 1.05, 35.35]]), -.3, .3); sash(G, r, [m, 32.4, 1.25, 1.95], { blind: 0 }); ring(G, m, 34.42, 1, .82, 0, .06); cope(G).box(m, 34.36, .02, 3.8, .12, .1).box(m, 36.26, -.14, .8, .14, .46).box(m, 35.2, .08, .18, 1.3, .12); for (const o of [-1, 1]) G.box(m + o * 1.5, 35.26, -.14, .92, .14, .46).bar([m + o * 1.05, 35.36, -.14], [m + o * .32, 36.2, -.14], .1);
    G.set('#2f3230', .9, 0, 0, 8); for (const o of [-1, 1]) G.tri([m + o * 1.8, 32.1, -.2], [m + o * 1.8, 35.1, -.2], [m + o * 1.8, 35.1, -3.2]); slate(G, '#494b4f'); G.quad([m - 1.9, 35.1, -.2], [m, 35.9, -.2], [m, 35.9, -4], [m - 1.9, 35.1, -3.2]).quad([m, 35.9, -.2], [m + 1.9, 35.1, -.2], [m + 1.9, 35.1, -3.2], [m, 35.9, -4]);
    const h = [m + (k ? -1 : 1) * 3.6, 30.1, .95, 1.1]; P(); cut(G, Math.min(s * nv, s * sv), Math.max(s * nv, s * sv), FL, T1, [h]); sash(G, r, h, { blind: 0 }); });
}

// West Depot Avenue. Along the low curb, dirt collects in a narrow
// seam and fans out unevenly onto the slabs beneath the trees.
function depotPaving(G, point) {
  const { start, panels, rail } = depotPath, edge = rail - .11;
  const r = rng(4019);
  const litter = ['#443325', '#67482b', '#84623d', '#946333', '#b68b52', '#5c4a32'];
  for (let i = 0; i < panels; i++) {
    const a = start + i * depotSlab + .006, b = a + depotSlab - .012;
    G.set(shade('#9c9287', .87 + .21 * r()), .97, 0, 0, 35);
    // One pour across the whole width. Only cut the curb side of a
    // panel where it meets a tree well. Keep the cross joints shaded.
    const well = depotWells.find(w => w.left < b && w.right > a);
    const cuts = [a, a + .10, b - .10, b];
    if (well) {
      for (const u of [well.left, well.right]) if (u > a && u < b) cuts.push(u);
      cuts.sort((x, y) => x - y);
    }
    const inWell = u => well && u >= well.left && u <= well.right;
    let prev;
    for (const u of cuts) {
      const joint = .81 + .19 * Math.min(1, (u - a) / .10, (b - u) / .10);
      const bands = [[edge, .12], [edge - .035 - .041 * r(), .27], [edge - .2 - .24 * r(), 1]];
      if (well) bands.push([wellEdge, 1]);
      bands.push([curbBack, 1]);
      const row = bands.map(([v, tone]) => ({ p: point(u, v), tone: tone * joint }));
      if (prev) {
        const count = inWell((prev[0].p[0] + u) / 2) ? row.length - 1 : row.length;
        for (let j = 1; j < count; j++) {
          const corners = [prev[j - 1], row[j - 1], row[j], prev[j]];
          let n = G.c.length;
          G.quad(...corners.map(v => v.p));
          for (const k of [0, 1, 2, 0, 2, 3]) {
            for (let c = 0; c < 3; c++) G.c[n++] *= corners[k].tone;
          }
        }
      }
      prev = row;
    }
    G.set('#615649', .98, 0, 0, 15);
    for (const u of [a, b]) {
      const v = inWell(u) ? wellEdge : curbBack;
      G.quad(point(u, v), point(u, edge), point(u, edge, -.02), point(u, v, -.02));
    }
    if (well) {
      // Stop the vertical lip at each expansion joint.
      const l = Math.max(a, well.left), h = Math.min(b, well.right);
      G.quad(point(l, wellEdge), point(h, wellEdge), point(h, wellEdge, -.02), point(l, wellEdge, -.02));
    }

    // Dry fragments curl up from the edge. Only a few scatter across
    // the clear path. Keep each piece on its own slab, out of the joints.
    const count = 54 + Math.floor(r() * 36);
    for (let j = 0; j < count; j++) {
      const u = a + .046 + (b - a - .092) * r();
      const angle = r() * 2 * Math.PI, size = .012 + .024 * r() ** 2;
      const d = size + (j < 6 ? (well ? edge - wellEdge - .08 : 2.7) * r() : .25 * r() ** 8);
      const x = Math.cos(angle) * size, z = Math.sin(angle) * size;
      const tip = point(u + x, edge - d + z, .003 + size * .32);
      const tail = point(u - x, edge - d - z, .002);
      G.set(litter[Math.floor(r() * litter.length)], 1)
        .tri(tip, tail, point(u - .57 * z, edge - d + .57 * x, .002));
      if (size > .023) G.tri(tail, tip, point(u + .44 * z, edge - d - .44 * x, .003));
    }
  }
}

// The concrete outside the clear walk ends in a bevelled stone curb.
// Leave the darker base exposed at the seven street trees and joints.
function streetCurb(G, point) {
  const { start, panels, curb } = depotPath;
  const back = curbBack, r = rng(726);
  const surface = (a, b, v, w, h = 0, k = h) =>
    G.quad(point(a, v, h), point(b, v, h), point(b, w, k), point(a, w, k));
  for (let i = 0; i < panels; i++) {
    const u = start + i * depotSlab, end = u + depotSlab;
    const b = end - .006;
    // Return the face below the road where the terrain falls away.
    for (const [left, right, joint] of [[u, b, false], [b, end, true]]) {
      G.set(joint ? '#55493f' : shade('#938676', .86 + .21 * r()), .94, 0, 0, 15);
      surface(left, right, back, curb + .025);
      surface(left, right, curb + .025, curb, 0, -.024);
      surface(left, right, curb, curb, -.024, -.39);
    }
  }
  // The base lies 2 cm below the walk. Scatter small pieces of mulch
  // directly on it, keeping the edges of the recess visible.
  const mulch = ['#372818', '#483326', '#704d30', '#85643f', '#88674b', '#a2845d'];
  for (const { left, right } of depotWells) {
    G.set('#685b4c', .97);
    surface(left, right, back, back, -.02, 0);
    for (const u of [left, right]) G.quad(point(u, wellEdge), point(u, back),
      point(u, back, -.02), point(u, wellEdge, -.02));
    for (let j = 0; j < 125; j++) {
      const u = left + .06 + r() * (right - left - .12);
      const v = back + .06 + r() * (wellEdge - back - .12);
      const a = 2 * Math.PI * r(), length = .01 + .031 * r();
      const x = Math.cos(a) * length, z = Math.sin(a) * length;
      G.set(mulch[Math.floor(r() * mulch.length)], 1)
        .tri(point(u - x, v - z, -.019), point(u + x, v + z, -.015),
          point(u + .66 * z, v - .66 * x, -.019));
    }
  }
  G.set('#685b4c', .97);
  for (const u of [start, start + panels * depotSlab]) {
    G.quad(point(u, back), point(u, curb + .025), point(u, curb, -.024), point(u, back, -.024));
    G.quad(point(u, back, -.024), point(u, curb, -.024), point(u, curb, -.39), point(u, back, -.39));
  }
}

// The looped pickets stand on a low concrete curb along the drop.
function depotBank(G) {
  const { start, end, rail } = depotPath;
  const point = (u, v, h = 0) => [u, depotGrade(u) + h, v];
  const slope = Math.atan2(depotGrade(end) - depotGrade(start), end - start);
  const strip = (a, b, v, w, h, depth) => {
    const mid = (a + b) / 2;
    G.box(mid, depotGrade(mid) + h, v, (b - a) / Math.cos(slope), depth, w, 0, 0, slope);
  };
  G.set('#67533e', .98, 0, 0, 36);
  strip(start, end, (curbBack + rail) / 2, rail - curbBack, -.51, .98);
  streetCurb(G, point);
  depotPaving(G, point);
  G.set('#766853', .95, 0, 0, 15);
  strip(start, end, rail, .22, -.42, 1.04);
  const iron = '#19191b', panels = Math.round((end - start) / 2.4);
  G.set(iron, .62, .35);
  for (const h of [.21, 1.1]) strip(start, end, rail, .038, h, .054);
  for (let i = 0; i <= panels; i++) {
    const u = start + i * (end - start) / panels;
    G.box(...point(u, rail, .68), .085, 1.19, .085)
      .box(...point(u, rail, 1.285), .1, .036, .1)
      .box(...point(u, rail, .115), .14, .034, .14);
    if (i === panels) break;
    const pitch = (end - start) / panels / 9;
    for (let j = 0; j < 9; j++) {
      const c = u + (j + .5) * pitch;
      let prev = point(c - .073, rail, .21);
      for (let k = 0; k <= 8; k++) {
        const a = k * Math.PI / 8;
        const next = point(c - .073 * Math.cos(a), rail, 1.19 + .083 * Math.sin(a));
        G.bar(prev, next, .011, 5, 1, true);
        prev = next;
      }
      G.bar(prev, point(c + .073, rail, .21), .011, 5, 1, true);
    }
  }

  // The two fixtures are on the street side, outside the clear path.
  hydrant(G, ...point(-26.7, -65.72), Math.PI);
  G.push(...point(-36.1, -66.1), 0, -Q);
  G.set('#596062', .6, .5).cyl(0, .05, 0, .106, .1, 10)
    .cyl(0, .63, 0, .044, 1.2, 8).cyl(0, 1.15, 0, .068, .14, 8);
  G.set('#42474a', .55, .4).box(0, 1.34, 0, .21, .27, .14)
    .cyl(0, 1.47, 0, .106, .14, 12, 1, Q);
  G.set('#1c2428').box(0, 1.42, .075, .15, .1, .018);
  G.pop();

  // The small parking board faces people coming from Gay Street.
  const u = -47.3;
  G.push(u, depotGrade(u) - .17, rail, 0, -Q);
  G.set(iron).box(0, .94, -.02, .046, 1.84, .046);
  G.set('#2e3844').box(0, 1.86, .02, .63, .45, .033);
  G.set('#e9e2ce');
  for (const s of [-1, 1]) {
    G.box(.296 * s, 1.86, .041, .009, .423, .008)
      .box(0, 1.86 + .207 * s, .041, .59, .009, .008);
  }
  for (const [text, y, width] of [['SOUTHERN', 2.005, .55], ['DEPOT', 1.91, .35],
    ['PARKING', 1.815, .49], ['AHEAD', 1.72, .35]]) label(G, text, y, .046, width, .065);
  G.pop();
}

// ---- the freight shed on Jackson Avenue
const J = { a: -52.4, b: 65, v0: 60, v1: 75.8, m: 68.5, top: 33.85, k: .5, deck: 24.9 };
const BAYS = Array.from({ length: 12 }, (_, i) => 57.5 - 10.1 * i);
function shed(G, W, r) {
  const { a, b, v0, v1, m, top, k, deck } = J, P = (q = 1) => tint(G, RED, q), Y = v => top - k * Math.abs(v - m), IRON = '#3d4244', TRIM = '#6b6e6c';
  // the street side: arched freight doors, every other bay, now glazed; piers and struts between
  side(G, 3, v1, () => { const D = BAYS.filter(u => u > a + 2).map(u => [u, deck - .02, 2.5, 3.45, 1]); P(); cut(G, a, b, FL, Y(v1) - .08, D, .45);
    for (const [u, y, w, h] of D) { G.set('#191d1e', .5, .3).box(u, y + h / 2, -.42, w, h, .05); glazed(G, r, u, y + 1.15, w * .52, 2.3, 1, 1, { z: -.34, frame: '#2a3133', blind: 0 }); for (const o of [-1, 1]) glazed(G, r, u + o * w * .38, y + 1.15, w * .22, 2.3, 1, 1, { z: -.34, frame: '#2a3133', blind: 0 }); glazed(G, r, u, y + 2.85, w, 1, 3, 1, { z: -.34, frame: '#2a3133', blind: 0 }); G.set('#8b8f8c', .4, .6).box(u + .5, y + 1.1, -.28, .04, .5, .05); P(.78); G.box(u, y + .02, -.2, w, .06, .5); }
    for (let u = 62.55; u > a; u -= 5.05) { P(1.04).box(u, (FL + Y(v1) - .3) / 2, .06, .55, Y(v1) - .3 - FL, .2); G.set('#77746c', .85, 0, 0, 3).bar([u, 27.55, .12], [u, Y(v1 + 2.6) - .3, 2.6], .085).box(u, Y(v1 + 1.5) - .3, 1.5, .14, .2, 3.2, k * .93, 0, 0).box(u, 27.5, .14, .2, .4, .14); }
    P(.9).box((a + b) / 2, 24.6, .04, b - a, .3, .16); for (let u = 60; u > a; u -= 20.2) { G.set(TRIM, .6, .2).bar([u, Y(79) - .14, 3.1], [u, 28, .5], .055, 6).box(u, (deck + 28) / 2, .2, .11, 28 - deck, .11); }
    // a string of bulbs under the gutter
    for (let u = 64; u > 11; u -= .9) G.set('#d8c9a0', .5, 0, -.35).sph(u, Y(79) - .28 - .1 * Math.abs(Math.sin((u - 64) * .62)), 3, .045, 5, 4); G.set('#1d1f20', .8).box(37.5, Y(79) - .25, 3, 53, .012, .012); });
  // the ends: a plain gable with a round window to the east, brick and the station name on the west
  side(G, 1, b, s => { const p = poly([[-v1, FL], [-v0, FL], [-v0, Y(v0)], [-m, top - .08], [-v1, Y(v1)]]); p.holes.push(hole(-68.3, 30.45, 1.5, 1.5, 2)); P(); solid(G, p, -.4, .4); G.set('#20272a', .3, .4).cyl(-68.3, 31.2, -.2, .78, .06, 20, 1, Q); P(.85); G.tor(-68.3, 31.2, .02, .84, .1, 5, 24, 0); G.set('#2a3133', .6).box(-68.3, 31.2, -.12, 1.5, .06, .06).box(-68.3, 31.2, -.12, .06, 1.5, .06); P(1.06).box(-m, 29.55, .04, v1 - v0, .16, .12).box(-m, 29.2, .02, v1 - v0, .08, .08).box(-v1 + .3, 26.6, .05, .6, 6.8, .14); G.set('#17191a', .8).box(-74.9, 26.9, .02, 1.05, .46, .05); for (let i = 0; i < 6; i++) G.box(-75.3 + i * .17, 26.9, .06, .025, .5, .03); door(G, r, [-66.6, 24.6, 1.1, 2.5], { col: RED, z: .02, light: 0 }); });
  side(G, 0, a, () => {
    tint(G,'#663f32');
    solid(G,poly([[v0,FL],[v1,FL],[v1,Y(v1)],[m,top-.08],[v0,Y(v0)]]),-.4,.4);
    // Recessed mortar and the old filled opening below the nameboard.
    // Keep the bond visible in grazing views of the west pediment.
    const bricks=['#52302b','#472923','#633d2d','#36231f','#704838'];
    for(let row=-60;row<50;row++) {
      const y=29.65+row*.08;
      const span=(top-y-.16)/k, left=Math.max(v0+.01,m-span), right=Math.min(v1-.01,m+span);
      G.set('#917664').quad([left,y,.003],[right,y,.003],
        [right,y+.08,.003],[left,y+.08,.003]);
      for(let j=-35;j<36;j++) {
        const x=(j+.5*(row%2))*.24;
        if(m+x-.12<left || m+x+.12>right) continue;
        const infill=Math.abs(x)<.57 && y<32;
        const index=Math.floor(2.5+2.49*Math.sin(row*71.91+j*36.47+row*j*2.7));
        G.set(infill ? (index<2?'#826e60':'#63514a') : bricks[index])
          .quad([m+x-.115,y+.005,.008],[m+x+.115,y+.005,.008],
            [m+x+.115,y+.076,.008],[m+x-.115,y+.076,.008]);
      }
    }
    G.push(m,32.14,0);
    G.set('#252b32').box(0,0,.05,3.55,.41,.09);
    label(G.set('#eee9dc'),'JACKSON•TERMINAL',0,.105,3.34,.213);
    G.pop();
  });
  // one long roof of brown shingles, a gutter along the street, rafters showing at the ends
  G.set('#7d654f', .92, 0, 0, 21); const e0 = a - .35, e1 = b + 1.1; fan(G, [e0, top, m], [e1, top, m], [e1, Y(79.05), 79.05], [e0, Y(79.05), 79.05]); G.set('#6b5747', .92, 0, 0, 21); fan(G, [e0, top, m], [e1, top, m], [e1, Y(v0 - .4), v0 - .4], [e0, Y(v0 - .4), v0 - .4]); G.set('#5a4b3f', .85).bar([e0, top + .03, m], [e1, top + .03, m], .08, 5);
  G.set('#4c4640', .9, 0, 0, 3).quad([e0, Y(79) - .1, 79], [e1, Y(79) - .1, 79], [e1, Y(v1) - .1, v1], [e0, Y(v1) - .1, v1]); G.set(TRIM, .6, .2).box((e0 + e1) / 2, Y(79.05) - .06, 79.1, e1 - e0, .2, .16); for (const u of [e0, e1]) G.box(u, (top + Y(79)) / 2 - .06, (m + 79) / 2, .1, .26, Math.hypot(79 - m, top - Y(79)), Math.atan(k), 0, 0).box(u, (top + Y(v0)) / 2 - .06, (m + v0) / 2, .1, .26, Math.hypot(m - v0, top - Y(v0)), -Math.atan(k), 0, 0);
  // the flat-roofed part toward the tracks: piers, a few steel windows, a loading door
  for (const [k0, plane, i, j] of [[2, 44.8, -19.6, 65.5], [2, 39.1, -67, -19.6], [1, -19.6, 39.1, 44.8], [1, 65.5, 44.8, 60], [0, -67, 39.1, 60], [3, 60, -67, -52.4]]) side(G, k0, plane, s => { const p = Math.min(s * i, s * j), q = Math.max(s * i, s * j), L = q - p, H = [], n = Math.round(L / 5.05); if (n > 2) for (let c = 0; c < n; c++) { const x = p + (c + .5) * L / n, t = (c * 7 + k0) % 5; if (t !== 2) H.push(t === 4 ? [x, 24, 2.7, 3.1, 1] : [x, 25.7, 1.6, 1.9, 1]); }
    P(.94); cut(G, p, q, FL - .5, 29.6, H); for (const h of H) if (h[2] > 2) { G.set('#5b5c58', .8, .1, 0, 17).box(h[0], h[1] + h[3] / 2, -.24, h[2], h[3], .06); } else { glazed(G, r, h[0], h[1] + h[3] / 2, h[2], h[3], 4, 4, { z: -.2, frame: '#4a4b48', blind: 0 }); G.set('#8a8175', .85, 0, 0, 15).box(h[0], h[1] - .06, .03, h[2] + .2, .12, .2); }
    if (n > 2) for (let c = 0; c <= n; c++) P(1.02).box(p + c * L / n, 26.4, .05, .5, 6.4, .16); G.set('#8d8f8c', .5, .4).box((p + q) / 2, 29.62, -.1, L + .1, .14, .5); });
  G.set('#b4b2ab', .9, 0, 0, 15).box((-67 + 65.5) / 2, 29.42, 52.4, 132.3, .1, 15.1).box(-43.3, 29.42, 42, 47.2, .1, 5.8); G.set('#8f9490', .6, .3, 0, 5); for (const [u, v, w] of [[-39, 57, 2.6], [-34, 57, 2.2], [-31, 58.4, 1.5], [54, 53, 1], [5, 55, .8], [-9, 53, .8], [35, 54, .7]]) G.box(u, 29.45 + w * .3, v, w, w * .6, w * .8); G.set('#74787a', .5, .5); for (const [u, v] of [[15.5, 62], [18.5, 62], [25.5, 62], [-4, 61], [-7.8, 64], [-39.8, 62.5], [-30.5, 62.5]]) G.cyl(u, Y(v) + .5, v, .11, 1.2, 8).cyl(u, Y(v) + 1.15, v, .2, .14, 8);
  // the raised walk along the street: concrete, a ramp at one end, broad steps in two places, white pipe rails
  const con = (q = 1) => G.set(shade('#8d877b', q), .92, 0, 0, 15); con().box((a + b - 1) / 2, (FL + deck) / 2, (v1 + 78.95) / 2, b - a - 1, deck - FL, 78.95 - v1); for (const [i, j] of [[-29, 3], [11, 51.4]]) con().box((i + j) / 2, (FL + deck) / 2, 79.7, j - i, deck - FL, 1.5); plank(G, [-46, 23.8, 78.95], [-29, deck, 78.95], [-29, deck, 80.45], [-46, 23.8, 80.45], .8);
  for (const [i, j] of [[3, 11], [51.4, 60]]) for (let c = 1; c < 6; c++) con(.95 + c % 2 * .06).box((i + j) / 2, (FL + deck - c * .18) / 2, 78.95 + c * .15, j - i, deck - c * .18 - FL, c * .3); con().box(62.2, 24.4, 79.6, 4.4, 1.6, 1.4); G.set('#2c2219', 1).box(62.2, 25.2, 79.6, 4, .06, 1);
  const { left, right, back, front, top: dock } = westDock;
  con().box((left+right)/2,(dock+23)/2,(back+front)/2,right-left,dock-23,front-back);
  // Low planting strip between the stair and the covered platform.
  // End it north of the outside landing and leave the dock path open.
  con().box(-63.23,23.72,69.55,1.82,.35,6.5);
  G.set('#463a2b').box(-63.23,23.91,69.55,1.7,.06,6.35);
  for (let j=0;j<12;j++) {
    for(const d of [-1,1]) G.set(['#495931','#566533','#354a31'][j%3])
      .sph(-63.23+d*.4,24.14,66.75+j*.51,.55,9,7,.83+.11*Math.sin(j));
  }
  // Freestanding cafe furniture beneath the eastern string lights.
  // Keep a clear path along the doors and both stair openings.
  for (const u of tables) {
    const v = 79.27;
    G.set('#373735',.63,.46).cyl(u,deck+.03,v,.29,.06,18)
      .cyl(u,deck+.39,v,.046,.72,10).cyl(u,deck+.75,v,.43,.05,28);
    for (const dir of [-1,1]) {
      const x = u+dir*.72;
      G.set('#473e31',.74).box(x,deck+.45,v,.42,.045,.43);
      G.set('#333535',.58,.5);
      for (const side of [-1,1]) {
        const z=v+side*.18;
        G.bar([x-dir*.19,deck,z],[x-dir*.16,deck+.45,z],.022)
          .bar([x+dir*.17,deck,z],[x+dir*.23,deck+.85,z],.022);
      }
      for (const h of [.62,.72,.82]) G.box(x+dir*.21,deck+h,v,.038,.068,.4);
    }
  }
  G.set('#29421f', .95); for (let i = 0; i < 260; i++) { const u = 60.4 + r() * 3.7, v = 79.2 + r() * .95, h = .25 + r() * .5; G.set(['#2f4a21', '#3f5c28', '#273d1c', '#4c6a30'][r() * 4 | 0], .9).quad([u - .05, 25.2, v], [u + .05, 25.2, v], [u + (r() - .5) * .7 + .04, 25.2 + h, v + (r() - .5) * .7], [u + (r() - .5) * .7, 25.2 + h * .9, v + (r() - .5) * .7]); }
  G.set('#c9c8c2', .5, .3); for (const [i, j, y0, y1] of [[-46, -29, 23.8, deck], [-29, 3, deck, deck], [11, 51.4, deck, deck], [60, 64, deck, deck], [-62, -53.4, 25.05, 25.05]]) { const n = Math.round((j - i) / 1.9), v = i < -53 ? 79.9 : i > 59 ? 78.9 : 80.32, y = u => y0 + (y1 - y0) * (u - i) / (j - i); for (let c = 0; c <= n; c++) { const u = i + (j - i) * c / n; G.box(u, y(u) + .52, v, .05, 1.04, .05); } for (let c = 0; c < 8; c++) G.bar([i, y0 + .16 + c * .126, v], [j, y1 + .16 + c * .126, v], c === 7 ? .03 : .014, c === 7 ? 6 : 4, 1, true); }
}

// ---- the platform roof beside the station: a low ridge on paired posts, from under the viaduct past the car park, and the old coaches and cabooses standing beside it
const RIDGE = -11.05, RUN = [-71, 156], TRAIN = -6.2, CARS = [['cab', -48, 11.6], ['cab', -35, 11.6], ['coach', -15.4, 25, '#42525c'], ['coach', 10.6, 25, '#566470'], ['coach', 36.6, 25, '#4a322b'], ['coach', 62.6, 25, '#2c3844'], ['coach', 88.6, 25, '#96989a'], ['cab', 131, 11.6]];
function platform(G, W) {
  const n = 45, g = u => W.groundAt(...at(u, RIDGE)), y = u => 28.22 + (u + 71) * .0021, L = (RUN[1] - RUN[0]) / n, wood = (k = 1) => G.set(shade('#4a4239', k), .88, 0, 0, 3);
  for (const e of [-1, 1]) { const v = RIDGE + e * 2.86; G.set(e < 0 ? '#827d77' : '#8b8680', .92, 0, 0, 21).quad([RUN[0], y(RUN[0]), RIDGE], [RUN[1], y(RUN[1]), RIDGE], [RUN[1], y(RUN[1]) - 1.02, v], [RUN[0], y(RUN[0]) - 1.02, v]); wood(.9).quad([RUN[0], y(RUN[0]) - .1, RIDGE], [RUN[1], y(RUN[1]) - .1, RIDGE], [RUN[1], y(RUN[1]) - 1.12, v], [RUN[0], y(RUN[0]) - 1.12, v]); const m = (RUN[0] + RUN[1]) / 2, t = Math.atan2(y(RUN[1]) - y(RUN[0]), RUN[1] - RUN[0]); G.set('#8c867a', .7).box(m, y(m) - 1.09, v + e * .03, RUN[1] - RUN[0], .2, .07, 0, 0, t); wood().box(m, y(m) - .98, RIDGE + e * 1.65, RUN[1] - RUN[0], .24, .16, 0, 0, t); }
  G.set('#5c5a57', .8).bar([RUN[0], y(RUN[0]) + .02, RIDGE], [RUN[1], y(RUN[1]) + .02, RIDGE], .07, 5);
  for (let i = 0; i <= n; i++) { const u = RUN[0] + .4 + (RUN[1] - RUN[0] - .8) * i / n, b = g(u), t = y(u); wood(.94 + (i * 5 % 7) * .02); for (const e of [-1, 1]) { const v = RIDGE + e * 1.65; G.box(u, (b + t - 1) / 2 - .1, v, .2, t - .9 - b, .2).box(u, t - .58, RIDGE + e * 1.42, .1, .18, 3, e * .3425, 0, 0).bar([u, t - 1.95, v], [u, t - 1.02, v + e * .95], .05); for (const f of [-1, 1]) G.bar([u, t - 1.95, v], [u + f * .95, t - 1.08, v], .05); G.set('#7f796e', .92, 0, 0, 15).box(u, b + .1, v, .44, .5, .44); wood(); } G.box(u, t - 1.02, RIDGE, .1, .18, 3.3); if (i < n) G.set('#837d72', .92, 0, 0, 20).box(u + L / 2, (b + g(u + L)) / 2 - .12, RIDGE, L + .02, .5, 4.6, 0, 0, Math.atan2(g(u + L) - b, L)); }
}
function train(G, W, r) {
  const P = [[-68, -7.4], [-57, TRAIN], [125, TRAIN], [139, -6.5]], y0 = (u, v) => W.groundAt(...at(u, v));
  for (let i = 0; i < 3; i++) { const [a, c] = P[i], [b, d] = P[i + 1], n = Math.ceil((b - a) / 7); for (let k = 0; k < n; k++) for (const o of [-.75, .75]) { const q = t => { const u = a + (b - a) * t / n, v = c + (d - c) * t / n; return [u, y0(u, v) + .26, v + o]; }; G.set('#6b4a35', .8, .3).bar(q(k), q(k + 1), .065); } for (let u = a + .3; u < b; u += .62) { const v = c + (d - c) * (u - a) / (b - a); G.set(['#3b322a', '#463b30', '#342c26'][r() * 3 | 0], .95, 0, 0, 3).box(u, y0(u, v) + .08, v, .24, .12, 2.5, 0, (r() - .5) * .05, 0); } }
  for (const [kind, u, len, col] of CARS) { const y = W.groundAt(...at(u, TRAIN)) + .26, h = len / 2, steel = (c, k = 1) => G.set(shade(c, k), .7, .15, 0, 5); G.push(u, y, TRAIN);
    for (const e of [-1, 1]) { const x = e * (h - (len > 20 ? 3.3 : 2.3)); G.set('#1d1b1a', .85, .3).box(x, .55, 0, 2.7, .3, 1.9); for (const a of len > 20 ? [-1, 0, 1] : [-.85, .85]) for (const z of [-.75, .75]) G.set('#4b3a2e', .6, .6).cyl(x + a * (len > 20 ? 1.15 : 1), .42, z, .42, .12, 14, 1, Q); G.set('#1d1b1a', .8, .4).box(e * (h + .3), .85, 0, .8, .22, .3); }
    if (kind === 'coach') { steel(col).box(0, 2.35, 0, len, 2.5, 2.95); steel(col, .72).box(0, 1.08, 0, len, .18, 3); steel(col, 1.15).box(0, 1.98, 0, len, .08, 3.02); G.set('#1e1c1b', .8, .3).box(0, .8, 0, 8.5, .5, 2.1); steel('#33363a').cyl(0, 3.4, 0, 1.52, len, 20, 1, 0, 0, Q); for (let i = 0; i < 9; i++) G.box(-h + 1.8 + i * (len - 3.6) / 8, 4.93, 0, .5, .16, .5); G.box(0, 4.86, 0, len, .03, .4);
      for (const e of [-1, 1]) { for (let i = 0; i < 12; i++) { const x = -h + 3 + i * (len - 6) / 11; G.set(r() < .15 ? '#5d5a50' : '#161b1e', .2, .5).box(x, 2.68, e * 1.475, 1.25, .85, .03); steel(col, .8).box(x, 2.2, e * 1.49, 1.4, .06, .06).box(x, 3.15, e * 1.49, 1.4, .06, .05); } for (const x of [-h + .9, h - .9]) { steel(col, .65).box(x, 2.25, e * 1.48, .85, 2.1, .04); G.set('#161b1e', .2, .5).box(x, 2.75, e * 1.5, .5, .7, .03); } } for (const e of [-1, 1]) G.set('#141414', .9).box(e * (h + .2), 2.3, 0, .45, 2.2, 1.1); }
    else { const c = '#6e221c'; steel(c).box(0, 2.35, 0, len - 2.4, 2.35, 2.75).box(1.2, 4, 0, 2.7, 1, 2.6); steel(c, .7).box(0, 1.1, 0, len, .2, 2.8); for (let i = 0; i < 9; i++) steel('#6e221c', .82).box(-h + .8 + i * (len - 1.6) / 8, 3.66, 0, .08, .1, 3); steel('#7b2a22', .95).box(0, 3.58, 0, len - .6, .12, 3).box(1.2, 4.56, 0, 3, .1, 2.9).box(0, 3.68, 0, len - .6, .08, 1.2); for (const e of [-1, 1]) { for (const x of [-3.1, -.6, 3.4]) { G.set('#161b1e', .25, .4).box(x, 2.6, e * 1.38, .7, .85, .03); steel(c, 1.25).box(x, 2.15, e * 1.4, .84, .06, .05); } G.set('#161b1e', .25, .4).box(.5, 4.05, e * 1.31, .7, .55, .03).box(1.9, 4.05, e * 1.31, .7, .55, .03); G.set('#b9a24a', .6, .3); for (const x of [-h + .15, h - .15]) for (const z of [-1.2, -.5, .5, 1.2]) if (e > 0) G.bar([x, 1.2, z], [x, z ** 2 > 1 ? 3.5 : 2.2, z], .025); } G.box(-h + .15, 2.2, 0, .04, .04, 2.4).box(h - .15, 2.2, 0, .04, .04, 2.4); }
    G.pop(); }
}
// ---- the flour mill across Central Street, now flats: eleven bays of white panels between gray piers, and the grain silos behind
const WALL = 241.55;
function mill(G, W, r) {
  const GREY = '#78777a', WHITE = '#cbc9c2', win = { frame: '#3f4044', sill: 0, nx: 1, z: -.36, blind: .06 }, top = 44.72, PLINTH = 25.95;
  // Bays, floors, piers, vents and the plinth are read off IMG_8365 and
  // IMG_8367. The first pier is wide: [end of wall, first bay, end, bays, pier].
  const N0 = -48.4, S0 = -2.25, blocks = [[N0, -47.87, -26.75, 4, .84], [-26.75, -26.75, S0, 7, .76]], FIVE = [40.95, 37.4, 33.7, 29.95, 26.55];
  // Gray wood sashes, nine panes over nine, in a molded frame close to the
  // face of the wall. A stained stone sill stands a hand's width proud.
  const nine = ([x, y, w, h]) => {
    G.set('#47484c', .7, .03); for (const e of [-1, 1]) G.box(x + e * (w / 2 - .055), y + h / 2 - .06, -.3, .11, h - .12, .1).box(x + e * (w / 2 - .13), y + h / 2 - .06, -.315, .05, h - .12, .06);
    G.box(x, y + h - .12, -.3, w - .1, .16, .1).box(x, y + .06, -.3, w, .12, .11).box(x, y + h * .5, -.3, w - .2, .075, .08);
    for (const e of [-1, 1]) G.box(x + e * (w - .3) / 6, y + h / 2, -.318, .024, h - .2, .03); for (const k of [.18, .34, .66, .81]) G.box(x, y + h * k, -.318, w - .26, .024, .03);
    G.set('#a19a86', .9, 0, 0, 46).box(x, y - .085, -.2, w + .16, .17, .2); G.set('#837c6a', .95); for (let k = 0; k < 13; k++) G.box(x + (k / 12 - .5) * w + .02 * Math.sin(k * 5.1 + x), y - .05 - .02 * (k % 3), -.0985, .014 + .012 * (k % 3), .09 + .03 * (k % 2), .003);
  };
  // Brick steps out from both piers to meet over each bay: right side up, then
  // left side down, as the ring of the opening runs.
  const corbel = (x, m, y1) => { const n = 7, flat = m * .46, half = []; for (let k = 0; k < n; k++) { const u = m - (m - flat) * k / n, v = m - (m - flat) * (k + 1) / n, h = y1 - 2.3 * (1 - k / n) ** 1.1; half.push([u, h], [v, h]); } half.push([flat, y1]); return [...half.map(([a, h]) => [x + a, h]), ...half.reverse().map(([a, h]) => [x - a, h])]; };
  const painted = (c, k = 1) => G.set(shade(c, k), .9, 0, 0, 43);
  side(G, 0, WALL, () => blocks.forEach(([a0, a, b, n, pier], A) => { const w = (b - a - pier) / n, H = [], face = rect(a0, FL, b, top);
    for (let i = 0; i < n; i++) { const x = a + pier / 2 + (i + .5) * w, last = A && i > 4, m = (w - pier) / 2, y0 = PLINTH, y1 = A ? 43.05 : 42.82, p = poly([[x - m, y0], [x + m, y0], ...corbel(x, m, y1)]); face.holes.push(p);
      const big = k => A && !i && k < 2; for (const [k, y] of (last ? FIVE : [39.97, 35.3, 30.78, A ? 26.55 : 26.95]).entries()) H.push([x, big(k) ? y - .75 : y, big(k) ? 1.6 : k === 3 && !last ? 1.15 : 1.1, last ? 1.75 : big(k) ? 2.85 : k === 3 && !A ? 2.3 : 2.1, 1]); }
    painted(WHITE); G.push(0, 0, -.16); cut(G, a, A ? b - .5 : b, FL, top - .1, H, .26); G.pop(); for (const h of H) { r(); sash(G, r, h, A ? win : { ...win, blind: 0 }); nine(h); } if (A) for (const [i, h] of H.entries()) { const last = h[0] > S0 - 7.2, amber = [16, 17, 20, 21, 24].includes(i); if (last && (i * 7) % 5 || amber) for (let c = 0; c < 6; c++) { const pw = h[2] / 3, ph = h[3] / 2; G.set(last ? '#6fc4a8' : '#c07a28', .6, 0, last ? -.1 : -.12).box(h[0] + (c % 3 - 1) * pw, h[1] + (c < 3 ? .5 : 1.42) * ph, -.3365, pw - .1, (c < 3 ? 1 : .84) * ph - .1, .003); }}
    painted(GREY); solid(G, face, -.18, .18); G.set(shade(GREY, 1.12), .85, 0, 0, 15).box((a0 + b) / 2, top + .04, -.05, b - a0, .16, .5); tint(G, GREY, 1.04); G.box((a0 + b) / 2, top - .22, .05, b - a0, .22, .12);
    // A plinth one brick proud, its top course lighter, and an arched vent
    // under every bay where a vault opens in the walk.
    painted('#8b8987'); G.box((a0 + b) / 2, (FL + PLINTH) / 2, .13, b - a0, PLINTH - FL, .1); tint(G, GREY, 1.12); G.box((a0 + b) / 2, PLINTH - .035, .135, b - a0, .07, .115);
    for (let i = 0; i < n; i++) { const x = a + pier / 2 + (i + .5) * w; G.set('#1c1b1b', .95); G.plate([[x - .52, 24], [x + .52, 24], [x + .52, 25.27], [x + .36, 25.42], [x, 25.5], [x - .36, 25.42], [x - .52, 25.27]].map(([p, q]) => [p, q]), .012, .001, 0, 0, .187); if (i < n - 1) { G.set('#c8c5bb', .8).box(x + w / 2 + pier / 2 + .34, 29.72, -.12, .3, .05, .1); G.set('#232527', .7, .2); for (const k of [0, 1, 2]) G.box(x + w / 2 + pier / 2 + .34 + k * .07, 29.64 - k * .1, -.02, .3, .035, .2); } }
    // corbelled brick under the parapet at every pier
    for (let i = 0; i <= n; i++) { const x = a + pier / 2 + i * w, f = i === 0 || i === n ? .55 : 1; for (const [dy, q, d] of [[.42, 2.2, .16], [.66, 1.7, .14], [.9, 1.15, .12], [1.14, .6, .1]]) tint(G, GREY, 1.05).box(Math.min(b - .5, Math.max(a + .5, x)), top - dy, d / 2, q * f, .16, d); if (i && i < n) for (const y of [39, 34.43, 30.3, 26]) G.set('#2b2b30', .8).cyl(x, y, .03, .15, .05, 10, .7, Q).cyl(x, y, .08, .04, .08, 6, 1, Q); }
    if (!A) G.set('#55565b', .6, .2).cyl(b - .1, (top + 24.9) / 2 - .4, .16, .08, top - 25.7, 10).box(b - .1, top - .75, .17, .34, .5, .3).cyl(a0 + .75, (top + 24.9) / 2 - .4, .16, .07, top - 25.7, 10); }));
  // The end that faces the tracks repeats the narrow bays: four white
  // panels between gray piers, five rows of windows and a small door.
  side(G, 3, S0, () => {
    const a = WALL, b = 255.5, n = 4, pier = .76, w = (b - a - pier) / n, H = [], face = rect(a + .18, FL, b, top), x = i => a + pier / 2 + (i + .5) * w;
    const entry = [x(0) + .3, 25.3, 1.1, 2.35], foot = [[-1, PLINTH], [-1, entry[1]], [1, entry[1]], [1, PLINTH]].map(([e, y]) => [entry[0] + e * entry[2] / 2, y]);
    for (let i = 0; i < n; i++) {
      const m = (w - pier) / 2, y0 = PLINTH, y1 = 43.05;
      // The first bay's opening runs down through the plinth at the door.
      face.holes.push(poly([[x(i) - m, y0], ...(i ? [] : foot), [x(i) + m, y0], ...corbel(x(i), m, y1)]));
      for (const [k, y] of FIVE.entries()) if (i || k < 4) H.push([x(i), i === 1 && k < 4 ? y - .35 : y, i === 1 && k < 4 ? 1.5 : 1.1, i === 1 && k < 4 ? 2.4 : 1.75, 1]);
    }
    painted(WHITE); G.push(0, 0, -.16); cut(G, a + .2, b, FL, top - .1, [...H, [...entry, 1]], .26); G.pop(); // Central's own wall closes the corner
    for (const h of H) { r(); sash(G, r, h, win); nine(h); }
    door(G, r, entry, { col: '#5b524d', z: -.38 });
    painted(GREY); solid(G, face, -.18, .18); G.set(shade(GREY, 1.12), .85, 0, 0, 15).box((a + b) / 2, top + .04, -.05, b - a, .16, .5);
    // Downpipe, service conduits and one floodlight by the corner.
    G.set('#6f6f70', .6, .15).box(b - .3, top / 2 + 12, .24, .13, top - 25, .13).box(a + .2, top / 2 + 12, .24, .13, top - 25, .13);
    // Cast stars hold the ends of the tie rods on the piers.
    const star = Array.from({ length: 10 }, (_, i) => { const q = Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? .075 : .19; return [R * Math.cos(q), R * Math.sin(q)]; }); G.set('#26262a', .7, .3); for (let i = 1; i < n; i++) for (const y of [41.05, 37.35, 33.75, 29.95]) { G.push(a + pier / 2 + i * w, y, 0); G.plate(star, .03, .004, 0, 0, .012); G.pop(); }
    G.set('#a3a6a6', .4, .6); for (let k = 0; k < 5; k++) { const q = 3.42 + k * .13, y = 31.85 + k * .1; G.box(a + q, (25.4 + y) / 2, .24, .05, y - 25.4, .05).box(a + (q + .05) / 2, y, .24, q - .05, .05, .05); }
    G.set('#ffdca8', .4, 0, -1.7).box(a + 1.5, 29.3, .3, .24, .16, .1);
  });
  side(G, 2, N0, () => { tint(G, GREY, .96); G.quad([-255.5, FL, 0], [-WALL, FL, 0], [-WALL, top, 0], [-255.5, top, 0]); });
  // At the north end the extra 1.6 m is a skylit roof set back behind a continuous parapet.
  G.set('#6d6c69', .95, 0, 0, 15).box(248.65, 44.2, (N0 + S0) / 2, 13.7, .12, S0 - N0 - .2);
  G.set('#5f5753', .9, 0, 0, 15).box(249.35, 45.16, -38.1, 10.9, 2.06, 20.05);
  G.set('#50332e', .85, 0, 0, 21);
  side(G, 3, -28.08, () => solid(G, poly([[242.56, 44.23], [243.9, 44.23], [243.9, 46.19]]), -20.05, 20.05));
  G.set('#96877d', .75).box(243.94, 46.2, -38.1, .24, .12, 20.15);
  for (const v of [-46.1, -40.92, -35.73, -30.55]) {
    G.push(243.4, 45.44, v, 0, 0, .971);
    G.set('#746965', .75).box(0, .06, 0, 1.38, .14, 1.06);
    G.set('#334a5b', .2, .4).box(0, .14, 0, 1.2, .03, .91); G.pop();
  }
  for (let i = 0; i < 9; i++) G.set('#9a9c98', .6, .3).box(247 + r() * 5, 46.58, -47 + i * 2.2, 1, .8, .9);
  // The silos and the machinery beside the tracks are in millYard.js.
}
// heldSiding: true on the platform siding occupied by the vintage coaches (scenery.js keeps freight cars off it).
// lostTrack: true on mislocated map tracks (one under the parking lot, and the siding 1.3 m off in LiDAR) so scenery.js omits rails there.
export const heldSiding = (x, z) => { const [u, v] = uv(x, z); return u > -110 && u < 160 && v > -22 && v < -3.4; };
export const lostTrack = (x, z) => { const [u, v] = uv(x, z); return u > -112 && u < 80 && v > -22 && v < -13 || u > -62 && u < 134 && v > -9 && v < -5.5; };
// what people can walk on, and what stops them, for pipeline/2g_walk.mjs
export function depotWalk() {
  const p = (u, y, v) => { const [x, z] = at(u, v); return [x, y, z]; }, [a, b, d] = DECK, m = (a + b) / 2, y = J.deck, decks = [[...p(m, 28.2, -63.2), ...p(m, d, -47), b - a], [...p(m, d, -47), ...p(m, d, S0.NV), b - a], [...p(J.a, y, 77.35), ...p(J.b - 1, y, 77.35), 3.2], [...p(-46, 23.8, 79.7), ...p(-29, y, 79.7), 1.5], [...p(-29, y, 79.7), ...p(51.4, y, 79.7), 1.5], ...[7, 55.7].map((u, i) => [...p(u, 23.8, 80.1), ...p(u, y, 78.95), i ? 8.6 : 8])];
  const rail = (u0, v0, u1, v1, foot, h) => [...at(u0, v0), ...at(u1, v1), foot, h], { sv, nv, x } = F0, fences = [...[a, b].map(u => rail(u, -60.4, u, S0.NV, 27.5, 2.2)), rail(-46, 80.32, -29, 80.32, 23.7, 2.2), rail(-29, 80.32, 3, 80.32, 23.7, 2.2), rail(11, 80.32, 51.4, 80.32, 23.7, 2.2), rail(60, 78.95, 64, 78.95, 23.7, 2.2),
    ...[sv - .3, nv + .3].flatMap(v => [[-25.2, -24.4], [-22.2, -16.5], [-14.4, x]].map(([i, j]) => rail(i, v, j, v, 23.5, 2))), rail(x - .3, sv, x - .3, -34.2, 23.5, 1.8), rail(x - .3, -36.6, x - .3, nv, 23.5, 1.8), ...CARS.flatMap(([, u, l]) => [[-1.5, 1.5]].flatMap(([i, j]) => [rail(u - l / 2, TRAIN + i, u + l / 2, TRAIN + i, 23.5, 4), rail(u - l / 2, TRAIN + j, u + l / 2, TRAIN + j, 23.5, 4), rail(u - l / 2, TRAIN + i, u - l / 2, TRAIN + j, 23.5, 4), rail(u + l / 2, TRAIN + i, u + l / 2, TRAIN + j, 23.5, 4)]))];
  const { left, right, back, front, top } = westDock;
  for (let i=0;i<12;i++) {
    const u = left+(i+.5)*(right-left)/12;
    decks.push([...p(u,top,back+.35),...p(u,top,front-.35),.84]);
  }
  fences.push(rail(left,back,left,front,23.2,1.85),rail(left,front,right,front,23.2,2.9),
    rail(left,back,right,back,23.2,1.85));
  for (const u of tables) fences.push(rail(u-.9,79.27,u+.9,79.27,y,.9));
  const path = depotPath, mid = (path.curb + path.rail) / 2;
  decks.push([...p(path.start, depotGrade(path.start), mid), ...p(path.end, depotGrade(path.end), mid), path.rail - path.curb]);
  for (let u = path.start; u < path.end; u += 6) {
    const end = Math.min(u + 6, path.end);
    fences.push(rail(u, path.rail, end, path.rail, depotGrade(end), 1.4));
  }
  return [decks, fences];
}
// The station’s windows show the street in front of them.
const stationGlass = () => street({ mirror: mirrorGlass([1.2, 29.6, -890.4], 26, .13) });
// Where SOUTHERN RAILWAY stands over the door toward Depot. depotDetails.js
// paints it: [x, y, z, turn].
export function stationName() { const [a, b] = DECK, m = (a + b) / 2, v = S0.NV - .32 - .62; return [O[0] + m * Math.cos(TURN) + v * Math.sin(TURN), 35.4, O[1] - m * Math.sin(TURN) + v * Math.cos(TURN), TURN + Math.PI]; }
export function depot(W, add) {
  for (const [f, name] of [[station, 'southern_station'], [office, 'southern_freight_office'], [depotBank, 'southern_depot_walk'], [shed, 'jackson_terminal'], [platform, 'southern_station_platform'], [train, 'southern_station_coaches'], [mill, 'central_street_mill']]) { const G = new Geo(); G.push(O[0], 0, O[1], 0, TURN); f(G, W, rng(1903 + name.length)); G.pop(); const m = add(G, 0, 0, 0); m.name = name; m.material = f === mill ? street({ mirror: mirrorGlass([166.8, 32, -963.6], 24, .18), lamp: .66 }) : f === station ? stationGlass() : lit(); }
}
