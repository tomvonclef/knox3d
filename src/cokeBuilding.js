// The brick building with the big soft-drink sign at South Central, map part
// 370, and the walled yard between it and the tracks. Read off the owner's
// December 28, 2026 photographs IMG_8369, 8370, 8373, 8374 and 8407, whose
// cameras agree with each other and with the 2016 laser survey to about
// 10 cm on the yard's stepped wall. The roof, the back of the yard and what
// the wall and the parked cars hide are estimates.
//
// The sign belongs to its owner (LICENSE.md). It is drawn in depotLogos.js.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, shade, street } from './crossover.js';
import { mirrorGlass } from './reflections.js';
import { rect, solid } from './market.js';
import { poly, up } from './church.js';
import { paintSign } from './signs.js';
import { cokeSign } from './depotLogos.js';
import { cornerPoint as A } from './depotPlan.js';
import { COKE_FRONT as F, COKE_SIDE as N, PLAQUE, STUBS, WALK_EDGE, YARD_WALL, cokeFront, cokeWall } from './tracksPlan.js';
import { roofColor } from './roofColor.js';

const PLUM = '#4b393b', BRICK = '#4d3a34', PALE = '#aaa69b', GRAY = '#4d5156', CAP = '#a8a395', IRON = '#15171a', YARD = '#4b322d', FLOOR = 22.8, TURN = 38.2 * Math.PI / 180;
// Parapet of the wall toward the tracks: [u where it ends, height].
const STEPS = [[3.95, 32.24], [5.6, 31.82], [6.25, 32.12], [7.8, 31.7], [N, 31.36]];
// Upstairs windows and the two storefronts, u from the corner.
const UPPER = [[1.52, 2.45], [3.57, 4.5], [5.61, 6.57], [7.67, 8.59], [9.73, 10.7]], SHOPS = [[.95, 4.9], [5.55, 6.5], [7.25, 11.2]];

function trackWall(g) {
  const X = u => N - u, top = STEPS.flatMap(([u, y], i) => [[X(i ? STEPS[i - 1][0] : 0), y], [X(u), y]]);
  g.set(PLUM, .93, 0, 0, 43); solid(g, poly([[0, FLOOR], [N, FLOOR], ...top]), -.35, .35);
  // Brown metal cap on every step, and the raised block at the corner.
  g.set('#4a3b34', .6, .3); STEPS.forEach(([u, y], i) => { const a = i ? STEPS[i - 1][0] : 0; g.box(X((a + u) / 2), y + .03, -.15, u - a + .06, .06, .46); }); g.box(X(.24), 32.36, -.15, .2, .2, .4);
  // Green border under the sign, and brick teeth down the corner.
  g.set('#3d4843', .9, 0, 0, 43); const [a, b, c, d] = SIGN; for (const [x, y, w, h] of [[(a + b) / 2, d + .085, b - a + .34, .17], [(a + b) / 2, c - .085, b - a + .34, .17], [a - .085, (c + d) / 2, .17, d - c], [b + .085, (c + d) / 2, .17, d - c]]) g.box(X(x), y, .004, w, h, .01);
  // Gutter and downspout at the east end.
  g.set('#8d8b84', .6, .2).box(.4, 30.75, .1, .9, .14, .16).cyl(.12, 27, .12, .05, 7.5, 8);
}
// Sign in u and y: east is larger.
const SIGN = [2.2, 7.3, 28.46, 30.7];

// Glass in dark gray sashes inside a pale frame. rows are the heights where
// bars run across, cols how many panes wide.
function panes(g, a, b, c, d, z, { rows = [], cols = 1, glass = '#3a3a3b', glow = 0, frame = GRAY, w = .07 } = {}) {
  const x = (a + b) / 2, y = (c + d) / 2; g.set(glass, .1, .5, glow).box(x, y, z - .05, b - a, d - c, .012); g.set(frame, .65);
  for (const e of [a + w / 2, b - w / 2]) g.box(e, y, z, w, d - c, .07); for (const e of [c + w / 2, d - w / 2]) g.box(x, e, z, b - a, w, .07);
  for (let i = 1; i < cols; i++) g.box(a + (b - a) * i / cols, y, z, .035, d - c, .05); for (const r of rows) g.box(x, r, z, b - a, .035, .05);
}
// One bay of a storefront: transom, then doors or a window over a panel.
function bay(g, a, b, z, glow, doors) {
  const x = (a + b) / 2; panes(g, a, b, 25.72, 26.85, z, { rows: [26.28], cols: b - a > 1.5 ? 4 : 2, glow, w: .06 }); g.set(GRAY, .7).box(x, 25.63, z + .03, b - a, .18, .14);
  if (!doors) { panes(g, a, b, 24.2, 25.54, z, { rows: [24.86], cols: 2, glow, w: .06 }); g.set(GRAY, .75).box(x, 23.7, z, b - a, 1, .1).box(x, 24.17, z + .05, b - a, .07, .16); g.set('#43474b', .75).box(x, 23.78, z + .055, b - a - .3, .42, .02); return; }
  for (let i = 0; i < doors; i++) { const p = a + (b - a) * i / doors, q = a + (b - a) * (i + 1) / doors, m = (p + q) / 2; panes(g, p + .02, q - .02, 24.28, 25.52, z, { rows: [24.95], glow, w: .11 }); g.set(GRAY, .7).box(m, 23.8, z, q - p - .04, .96, .07); g.set('#43474b', .7).box(m, 23.82, z + .038, q - p - .34, .55, .012); g.set('#b4a77e', .35, .7).box(i ? p + .09 : q - .09, 24.42, z + .06, .035, .24, .05); }
}
// What shows through the glass after dark: a string of lights in the last
// shop. The first one is painted in tracksSigns.js.
function inside(g) {
  const r = rng(8407), dab = (x, y, w, h, c, glow) => g.set(shade(c, .22), .7, 0, -glow).box(x, y, -.158, w, h, .004);
  for (let u = 7.45; u < 11; u += .055) if ((u < 8.4 || u > 8.62) && (u < 9.92 || u > 10.14)) dab(u, 26.02 + .1 * Math.sin(u * 5.2) + r() * .12, .018, .018, '#ffd59a', 9);
  // Upstairs: blinds in the first window, a lamplit ceiling and bare brick in the last two.
  const up = -.103, pane = (x, y, w, h, c, k) => g.set(shade(c, .25), .7, 0, -k).box(x, y, up, w, h, .004); for (let i = 0; i < 16; i++) pane(1.985, 29.55 - i * .066, .66, .05, i % 2 ? '#7f9ca4' : '#6a868f', .5); for (let i = 0; i < 7; i++) pane(1.75 + i * .08, 28.25 + r() * .2, .05, .2, '#6d8790', .35); pane(8.13, 28.52, .64, .36, '#7a5a40', .4); pane(8.13, 28.2, .64, .24, '#a87a50', .5); for (let i = 0; i < 40; i++) pane(9.97 + r() * .5, 28.2 + Math.floor(r() * 16) * .08, .1, .055, '#8a7f6f', .15 + r() * .25);
}
function streetFront(g) {
  const s = poly([[0, FLOOR], [F, FLOOR], [F, 32.2], [0, 32.2]]); for (const [a, b] of UPPER) s.holes.push(rect(a, 28, b, 29.77)); for (const [a, b] of SHOPS) s.holes.push(rect(a, 23.3, b, 27.05));
  g.set(BRICK, .93, 0, 0, 40); solid(g, s, -.36, .36); g.set('#6b6962', .8, 0, 0, 15).box(F / 2, 32.244, -.17, F, .1, .5);
  // Brick teeth at the corner, where a neighbor was torn off or never built.
  g.set('#543831', .94); for (let y = 23.6; y < 32; y += .29) g.box(.05, y, .03, .12, .15, .08);
  for (const [a, b] of UPPER) {
    const x = (a + b) / 2; g.set(PALE, .75); for (const e of [a + .05, b - .05]) g.box(e, 28.88, .01, .1, 1.77, .1); g.box(x, 29.71, .01, b - a, .12, .1).box(x, 27.96, .05, b - a + .2, .1, .22);
    panes(g, a + .1, b - .1, 28.01, 29.65, -.06, { frame: '#25292c', w: .06, glass: '#3a4248' }); g.set('#25292c', .7).box(x, 28.85, -.05, b - a - .2, .07, .08);
  }
  // Riveted steel lintel across both storefronts.
  g.set('#454e56', .55, .35).box((F + .65) / 2, 27.225, .02, F - .65, .35, .1).box((F + .65) / 2, 27.39, .05, F - .65, .03, .16).box((F + .65) / 2, 27.06, .05, F - .65, .03, .16); g.set('#4a535b', .5, .4); for (let u = 1.55; u < F; u += 1.02) g.cyl(u, 27.2, .08, .085, .04, 12, 1, Math.PI / 2).cyl(u, 27.2, .11, .04, .03, 8, 1, Math.PI / 2);
  // Pale wooden frames round the shops, their bays, and the floor inside.
  for (const [i, [a, b]] of SHOPS.entries()) { const x = (a + b) / 2; g.set(PALE, .8); for (const e of [a + .05, b - .05]) g.box(e, 25.2, -.02, .1, 3.7, .24); g.box(x, 26.96, -.02, b - a, .19, .26); if (i !== 1) for (const e of i ? [8.5, 10.03] : [2.17, 3.68]) g.box(e, 25.15, -.02, .1, 3.5, .2); g.set('#77736a', .9, 0, 0, 15).box(x, 23.3, -.05, b - a, .16, .5); }
  const lit = -.3; bay(g, 1.08, 2.12, -.12, lit); bay(g, 2.22, 3.63, -.12, lit, 2); bay(g, 3.73, 4.77, -.12, lit * .4); bay(g, 5.68, 6.37, -.2, -.08, 1); bay(g, 7.38, 8.45, -.12, -.06); bay(g, 8.55, 9.98, -.12, -.06, 2); bay(g, 10.08, 11.07, -.12, -.06); inside(g);
  // Speaker, small camera and a lantern that is lit after dark.
  g.set('#26282a', .7).box(.38, 26.78, .16, .46, .3, .26, 0, .2).box(.46, 26.52, .16, .12, .08, .16); g.set(IRON, .6, .3).box(.47, 26.4, .1, .13, .1, .16).box(.47, 26, .1, .1, .03, .12); g.set('#ffcf8c', .4, 0, -9).cyl(.47, 26.18, .11, .075, .32, 6, 1.2);
}
// The wall steps back at its east end.
function behind(g, W) {
  const e = cokeWall(N), step = A(-14.5, 110.4), back = A(-8.1, 110.8), x0 = A(-8.1, 117.5); g.set(PLUM, .93, 0, 0, 43);
  face(g, step, e, len => { g.box(len / 2, 27.05, -.15, len, 8.5, .3); }); face(g, back, step, len => { g.box(len / 2, 27.05, -.15, len, 8.5, .3); g.set('#8d8b84', .6, .2).box(len / 2, 30.8, .1, len, .14, .16); });
  const y = 31.05, P = q => [q[0], y, q[1]], a = cokeFront(.3), b = cokeFront(F); g.set(roofColor(W, 592), .95, 0, 0, 15); up(g, P(a), P(b), P(A(-14.5, 117.5)), P(cokeWall(N, -.3))); up(g, P(step), P(A(-14.5, 117.5)), P(x0), P(back));
  // Three units with fans, where the aerial shows them. Brown boards hide
  // them from the tracks.
  for (const t of [109.28, 111.78, 115.23]) g.roofUnit(() => { const [x, z] = A(-22.8, t); g.push(x, 0, z, 0, TURN); g.set('#8f8879', .5, .4).box(0, 31.49, 0, 1.16, .89, 1.27).set('#403e3a', .5, .4).cyl(0, 31.95, 0, .471, .062, 12); g.pop(); });
  { const q0 = A(-14.6, 106.1), q1 = A(-24.1, 106.15); face(g, q0, q1, len => { const X = s => (s + 14.6) / -9.5 * len; g.set('#4c3f35', .92, 0, 0, 0); solid(g, poly([[0, 31], [X(-24.1), 31], [X(-24.1), 33.02], [X(-18.73), 33.08], [X(-18.7), 32.8], [0, 32.72]]), -.05, .05); g.set('#352b25', .95); for (const y of [31.55, 31.98, 32.4]) g.box(len / 2, y, .002, len - .1, .018, .01, 0, 0, .004); g.set('#3f352d', .8).box(X(-21.4), 33.07, -.03, X(-24.1) - X(-18.7), .04, .12); }); }
  // The saloon’s party wall behind it steps down to the east, with two stacks.
  const p = A(-8.1, 117.35), q = A(-30.7, 117.25); face(g, p, q, len => {
    const X = s => (s + 8.1) / -22.6 * len, steps = [[-8.1, 33.05], [-12.6, 33.4], [-18, 33.9], [-28.1, 34.2], [-30.45, 34.72]]; g.set('#3d2b27', .93, 0, 0, 40); solid(g, poly([[X(-8.1), 31], [X(-30.45), 31], ...steps.slice(1).reverse().flatMap(([s, y], i, S) => [[X(s), y], [X(i + 1 < S.length ? S[i + 1][0] : -8.1), y]])]), -.28, .3);
    g.set('#4a3b34', .6, .3); steps.slice(1).forEach(([s, y], i) => { const e = steps[i][0]; g.box(X((s + e) / 2), y + .03, -.1, X(s) - X(e), .06, .46); }); g.set('#3f2c27', .93, 0, 0, 40).box(X(-22.5), 34.4, -.6, 1.15, .5, .6).box(X(-24.55), 34.7, -.7, 1.35, 1.5, .7).box(X(-17), 34.25, -.6, 1.2, .55, .6); g.set('#8f8c85', .85).box(X(-24.55), 35.48, -.7, 1.45, .08, .8);
  });
}

// Low copper roof of the saloon behind its corner gable: ridge toward Central,
// hipped at the back. The survey has its ridge at 35.5.
function copper(g) {
  const P = (s, t, y) => { const [x, z] = A(s, t); return [x, y, z]; }, a = P(-30.9, 117.5, 34.72), b = P(-24.6, 117.5, 34.72), c = P(-26.1, 120.4, 35.52), d = P(-30.9, 120.4, 35.52), e = P(-24.6, 123.2, 34.72), f = P(-30.9, 123.2, 34.72); g.set('#6a7672', .6, .3); up(g, a, b, c, d); up(g, d, c, e, f); up(g, b, e, c);
  g.set('#515d59', .6, .3); for (let i = 1; i < 12; i++) { const k = i / 12, s = -30.9 + 6.3 * k, hip = Math.max(0, (s + 26.1) / 1.5); g.bar(P(s, 117.5, 34.75), P(s, 120.4 - 2.9 * hip, 35.55 - .8 * hip), .018, 4); } g.set('#8b8778', .8).bar(P(-31.1, 117.4, 34.7), P(-24.5, 117.4, 34.7), .07, 4);
}

// --- the yard ---
const ground = (W, s, t) => W.groundAt(...A(s, t));
// A piece of wall along s with its pale cap, cut out of brick courses.
function stub(g, W, t, a, b, top, deep = .5, cap = .15) {
  const x0 = Math.max(a, b), x1 = Math.min(a, b), low = Math.min(ground(W, x0, t), ground(W, x1, t)) - .3; face(g, A(x0, t), A(x1, t), len => { g.set(YARD, .93, 0, 0, 40).box(len / 2, (low + top - cap) / 2, -deep / 2, len, top - cap - low, deep); g.set('#3c2a27', .94, 0, 0, 40).box(len / 2, top - cap - .13, .004, len, .2, .012); g.set(CAP, .85, 0, 0, 15).box(len / 2, top - cap / 2, -deep / 2, len + .14, cap, deep + .14); });
}
// Iron fence between two points of the plan: three rails and square pickets.
function rails(g, W, a, b, y0, y1, white) {
  const p = A(...a), q = A(...b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / .127)); g.push((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, 0, Math.atan2(p[1] - q[1], q[0] - p[0]));
  g.set(IRON, .55, .3); for (const h of [y0 + .5, y1 - .28, y1 - .02]) g.box(0, h, 0, L, .045, .045); for (let i = 0; i <= n; i++) g.box(-L / 2 + L * i / n, (y0 + y1) / 2, 0, .022, y1 - y0, .022); for (const e of [-L / 2, L / 2]) g.box(e, (y0 + y1) / 2, 0, .07, y1 - y0 + .06, .07); if (white) g.set('#d5d6d1', .6).bar([-L / 2, y1 + .04, 0], [L / 2, y1 + .04, 0], .022, 6); g.pop();
}
// Corrugated roof on open rafters between four corners [s, t, y], the first
// two along its low or front edge.
function shed(g, a, b, c, d, dark = '#2a2623') {
  const P = (u, v) => { const m = (p, q, k) => p.map((n, i) => n + (q[i] - n) * k), [s, t, y] = m(m(a, b, u), m(d, c, u), v), [x, z] = A(s, t); return [x, y, z]; }, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / .23);
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + .5) / n, u2 = (i + 1) / n, lift = q => [q[0], q[1] + .035, q[2]]; g.set(shade('#858886', .9 + (i * 5 % 7) * .025), .5, .4); g.quad(P(u0, 0), P(u0, 1), lift(P(u1, 1)), lift(P(u1, 0))).quad(lift(P(u1, 0)), lift(P(u1, 1)), P(u2, 1), P(u2, 0)); g.quad(P(u2, 0), P(u2, 1), lift(P(u1, 1)), lift(P(u1, 0))).quad(lift(P(u1, 0)), lift(P(u1, 1)), P(u0, 1), P(u0, 0)); }
  g.set(dark, .95, 0, 0, 3); const m = Math.round(L / .43), drop = (q, k) => [q[0], q[1] - k, q[2]]; for (let i = 0; i <= m; i++) { const u = Math.min(.995, Math.max(.005, i / m)); g.bar(drop(P(u, .01), .13), drop(P(u, .99), .13), .06, 4); } for (const v of [.03, .97]) g.bar(drop(P(0, v), .27), drop(P(1, v), .27), .08, 4);
}
const CORE = new T.IcosahedronGeometry(1, 2), GREENS = ['#30441f', '#3b5228', '#4a6331', '#27391b'], GOLDS = ['#c3ad3a', '#a3a238', '#83913a'];
// Clipped evergreen: a dark core under a skin of small pointed leaves.
function hedge(g, W, r, s, t, w, h, d, gold = 0) {
  const [x, z] = A(s, t), y = W.groundAt(x, z); g.push(x, y, z, 0, TURN - .387); g.set('#1b2714', .97).add(CORE, g.tf(0, h * .45, 0, w * .41, h * .44, d * .41));
  const n = Math.round(2300 * (w * d + (w + d) * h) / 3); for (let i = 0; i < n; i++) {
    // A point on a rounded box, then a leaf that leans out from it.
    const a = r() * 6.283, v = r() * 1.62 - .6, c = Math.sqrt(Math.max(.02, 1 - Math.max(0, v) ** 4)), box = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** .45, k = .93 + r() * .1, p = [Math.cos(a) * c * w / 2 * k * box, Math.max(.05, h * (.5 + .5 * v * k)), Math.sin(a) * c * d / 2 * k * box], q = .02 + r() * .014, e = a + (r() - .5) * 2.4, f = .2 + v * .7 + (r() - .5) * .9, m = [Math.cos(e) * q * 2, f * q * 2, Math.sin(e) * q * 2], o = [-Math.sin(e) * q * .55, (r() - .5) * q * .6, Math.cos(e) * q * .55], top = gold && p[1] > h * (1 - gold) + (r() - .5) * .3;
    g.set(shade((top ? GOLDS : GREENS)[r() * (top ? 3 : 4) | 0], .6 + r() * .75), .6); const mid = p.map((u, i) => u + m[i] * .45); g.tri(p, mid.map((u, i) => u - o[i]), p.map((u, i) => u + m[i])).tri(p, p.map((u, i) => u + m[i]), mid.map((u, i) => u + o[i]));
  }
  g.pop();
}
// The side of the building with the mural closes the yard. It has no
// windows (IMG_8407). Its parapet falls to the south in steps.
function eastWall(g) {
  const T0 = 78.5, X = t => t - T0, tops = [[78.5, 33.05], [84, 32.75], [90, 32.5], [96.85, 32.12], [102.5, 31.98], [103.5, 32.25], [110.7, 31.78]]; face(g, A(-8.24, T0), A(-8.24, 110.7), len => {
    g.set('#43332f', .95, 0, 0, 40); solid(g, poly([[0, FLOOR], [len, FLOOR], ...tops.slice(1).reverse().flatMap(([t, y], i, S) => [[X(t), y], [X(i + 1 < S.length ? S[i + 1][0] : T0), y]])]), -.16, .16); g.set('#6f6c65', .85, 0, 0, 15); tops.slice(1).forEach(([t, y], i) => g.box((X(t) + X(tops[i][0])) / 2, y + .05, -.12, t - tops[i][0], .1, .4)); g.set('#a5a39b', .6, .2).cyl(X(105.1), 27.7, .1, .06, 7.8, 10).box(X(105.1), 31.65, .1, .3, .3, .24);
    const r = rng(371); for (let i = 0; i < 170; i++) { const x = r() * len, y = 24.5 + r() * 7; g.set(shade('#2d2422', .8 + r() * .5), .95).box(x, (Math.floor(y / .0725) + .5) * .0725, .002, .2 * (1 + (r() * 3 | 0)), .06, .006); }
  });
}
function yard(g, W) {
  eastWall(g);
  const { t, east, west, top } = YARD_WALL; stub(g, W, t, east, west, top, .4); { const p = PLAQUE; stub(g, W, p.north, p.east, p.s, p.top, .3, .13); }
  STUBS.forEach(([t, a, b, y]) => stub(g, W, t, a, b, y, .62));
  // Fences: in line with each stub to the one before, then back to it.
  const floor = (s, t) => ground(W, s, t) + .06, mid = i => STUBS[i][1] - .4, F1 = (a, b, h, white) => rails(g, W, a, b, Math.min(floor(...a), floor(...b)), h, white);
  F1([west + .02, 80.75], [west + .02, 82.5], 26.7); F1([west + .02, 82.5], [STUBS[0][1], 82.5], 26.7); for (const i of [1, 2]) { F1([mid(i - 1), STUBS[i - 1][0] + .62], [mid(i - 1), STUBS[i][0] + .15], 26.42); F1([mid(i - 1), STUBS[i][0] + .15], [STUBS[i][1], STUBS[i][0] + .15], 26.42, true); }
  // The gate stands back from the walk, in line with the next stub.
  F1([-19.35, 91.02], [-19.35, 94.95], 26.35); F1([-19.35, 94.95], [-20.62, 94.95], 26.4); F1([mid(3), 95.37], [mid(3), 99.65], 26.2); F1([mid(3), 99.65], [STUBS[4][1], 99.65], 26.2); F1([-23.1, 100.12], [-23.1, 103.55], 25.97);
  { const [x, z] = A(-20.3, 94.88); g.push(x, 0, z, 0, TURN + Math.PI); g.set('#c76a2a', .7).box(-.05, 25.16, .03, .34, .62, .02).box(-.05, 25.5, .03, .2, .1, .02); g.set('#cfd0cb', .6).cyl(-.05, 24.62, .03, .2, .02, 20, 1, Math.PI / 2); g.pop(); }
  // Turf, the red deck behind it and what stands on the deck.
  g.set('#3f8a48', .95);
  { const P = (a, b, h = .05) => { const [x, z] = A(a, b); return [x, W.groundAt(x, z) + h, z]; }, west2 = v => v < 82.5 ? -15.1 : v < 86.4 ? -16.33 : v < 90.6 ? -17.7 : v < 95 ? -19.35 : -21; for (let v = 80.8; v < 97.9; v += 1.72) { const v1 = Math.min(98, v + 1.72), e = west2((v + v1) / 2), n = 6; for (let i = 0; i < n; i++) { const a = -8.4 + (e + 8.4) * i / n, b = -8.4 + (e + 8.4) * (i + 1) / n; up(g, P(a, v), P(b, v), P(b, v1), P(a, v1)); } } }
  face(g, A(-10, 98.2), A(-22.4, 98.2), len => { g.set('#8f8c83', .9, 0, 0, 15).box(len / 2, 23.7, -.1, len, .42, .2); g.set('#6e2f26', .8, 0, 0, 3).box(len / 2, 23.98, -.35, len, .3, .3).box(len / 2, 24.08, -3.7, len, .1, 6.9); });
  face(g, A(-13, 104.9), A(-21, 104.9), len => { for (let x = .05; x < len; x += .1) g.set(shade('#7f8481', .85 + (Math.round(x * 10) % 2) * .22), .5, .4).box(x, 25.6, 0, .1, 2.9, .05); g.set('#23201f', .9).box(6.6, 25.6, .06, .16, 2.9, .1).box(7.5, 25.6, .06, 1.1, 2.9, .06); g.set('#d3d3cc', .7).box(5.6, 24.55, .5, 1.15, 1.3, .04); g.set('#a32026', .5).box(6.75, 24.35, 1, .1, 1, .4); });
  shed(g, [-9.55, 80.75, 27.69], [-14.65, 80.75, 27.7], [-14.65, 85, 28.16], [-9.55, 85, 28.08]); shed(g, [-13, 99.3, 27.22], [-20.95, 99.3, 27.22], [-20.95, 105.4, 26.62], [-13, 105.4, 26.62], '#4c3b2d');
  for (const [s, t, h] of [[-9.8, 84.8, 27.8], [-14.4, 84.8, 27.85], [-13.3, 99.6, 26.95], [-17, 99.6, 26.95], [-20.8, 99.6, 26.95]]) { const [x, z] = A(s, t), y = W.groundAt(x, z); g.set('#6b563f', .95, 0, 0, 3).box(x, (y + h) / 2, z, .13, h - y, .13, 0, TURN); }
  { const a = A(-21, 99.2), b = A(-21, 105.45); g.set('#c9c8c1', .7).bar([a[0], 27.12, a[1]], [b[0], 26.5, b[1]], .09, 4); }
  // String lights over the deck, lit after dark.
  const r = rng(8374); for (const [t0, y] of [[96.6, 26.35], [98.6, 26.25]]) { const a = A(-12, t0), b = A(-20.9, t0 + .5); let last; for (let i = 0; i <= 14; i++) { const k = i / 14, p = [a[0] + (b[0] - a[0]) * k, y - .5 * Math.sin(k * Math.PI * 2) ** 2, a[1] + (b[1] - a[1]) * k]; g.set('#17181a', .8); if (last) g.bar(last, p, .008, 3, 1, true); g.cyl(p[0], p[1] - .06, p[2], .018, .07, 6); g.set('#ffe9bd', .4, 0, -9).sph(p[0], p[1] - .13, p[2], .035, 7, 5); last = p; } }
  // Mulch and clipped evergreens between the fence and the walk.
  const bed = (t0, t1, inner) => { const n = Math.ceil((t1 - t0) / 1.1); for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, P = (s, t, h) => { const [x, z] = A(s, t); return [x, W.groundAt(x, z) + h, z]; }; g.set(shade('#2a2019', .9 + (i % 3) * .1), .98, 0, 0, 36); up(g, P(WALK_EDGE(a), a, .15), P(WALK_EDGE(b), b, .15), P(inner(b), b, .22), P(inner(a), a, .22)); } };
  bed(82.95, 86.95, t => t < 86.25 ? -16.3 : -17.25); bed(86.2, 90.5, t => t < 86.85 ? -18.1 : -17.65); bed(90.5, 91.05, () => -19.75); bed(95.3, 99.5, () => -20.95); bed(99.5, 103.6, t => t < 100.2 ? -23.36 : -23.1);
  for (const [s, t, w, h, d, k] of [[-16.95, 83.9, .95, .95, 1.3, .1], [-17.35, 85.3, .9, .9, 1.3, 0], [-18.05, 87.2, .75, .78, 1.4, 0], [-18.45, 88.2, .95, .82, 1.3, 0], [-18.8, 88.95, .76, 1.45, .76, .4], [-19.05, 89.75, .9, .86, 1.2, 0], [-21.85, 96, .85, .9, 1.3, 0], [-22.1, 97.2, .95, 1.15, 1.2, .1], [-22.5, 98.4, .85, .95, 1.2, 0], [-23.75, 100.4, .75, .95, 1.2, 0], [-24.05, 101.6, .85, 1.25, 1.1, 0], [-24.4, 102.8, .8, .9, 1.1, 0]]) hedge(g, W, r, s, t, w, h, d, k);
}
// The low wall with a plaque beside the storefront, and the brick step.
function plaque(g, W) {
  const { s, north, top } = PLAQUE; face(g, A(s, north), A(s, 105.97), len => { g.set(YARD, .93, 0, 0, 40).box(len / 2, (22.9 + top - .13) / 2, -.15, len, top - .13 - 22.9, .3); g.set(CAP, .85, 0, 0, 15).box(len / 2 - .03, top - .065, -.13, len + .06, .13, .44); g.set('#22242a', .5, .4).box(1.38, 25.07, .02, .55, .46, .03); g.set('#8b8a83', .5, .5); for (let i = 0; i < 9; i++) g.box(1.38, 25.17 - i * .04, .037, .42 - (i % 3) * .05, .012, .004); g.box(1.38, 25.23, .037, .2, .03, .004); });
  const [a, b] = [A(-24.9, 103.95), A(-24.9, 105.95)]; face(g, a, b, len => { g.set('#8a857b', .93, 0, 0, 46).box(len / 2, 23.5, .45, len, .5, .9); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) g.set(shade('#9a8f84', .8 + ((i * 5 + j * 3) % 6) * .06), .92).box(len * (i + .5) / 8, 23.755, .1 + j * .2, len / 8 - .015, .02, .185); g.set('#a19d94', .9, 0, 0, 15).box(.35, 23.512, .92, .65, .46, .12).box(len - .35, 23.512, .92, .65, .46, .12); });
}

export function cokeBuilding(W, add) {
  const g = new Geo(); face(g, cokeWall(N), cokeWall(0), () => trackWall(g)); face(g, cokeFront(0), cokeFront(F), () => streetFront(g)); behind(g, W); copper(g); yard(g, W); plaque(g, W);
  const mesh = add(g, 0, 0, 0), eye = A(-31, 108); mesh.name = 'coca_cola_building'; mesh.material = street({ pale: .4, mirror: mirrorGlass([eye[0], 26, eye[1]], 24, .32) });
  const [a, b, c, d] = SIGN, [x, z] = cokeWall((a + b) / 2, .012), sign = new T.Mesh(new T.PlaneGeometry(b - a, d - c), paintSign(1600, 736, '#7e2529', p => { p.scale(2, 2); cokeSign(p); }, .12)); sign.name = 'coca_cola_wall_sign'; sign.position.set(x, (c + d) / 2, z); sign.rotation.y = TURN + Math.PI + Math.atan(.0327); sign.receiveShadow = true; mesh.add(sign); return mesh;
}

// What stops a walker, for pipeline/2g_walk.mjs. The gate is shut.
export function cokeWalk() {
  const line = (a, b, h, y = 23.2) => [...A(...a), ...A(...b), y, h], wall = (a, b) => [...a, ...b, 22.8, 9], { t, east, west } = YARD_WALL, mid = i => STUBS[i][1] - .4, back = STUBS[0][0] + .3, out = [wall(cokeFront(0), cokeFront(F)), wall(cokeWall(N), cokeWall(0)), wall(cokeWall(N), A(-14.5, 110.4)), wall(A(-14.5, 110.4), A(-8.1, 110.8)), line([east + .4, t], [west, t], 4.2), line([west, t], [west, back], 3.5), line([west, back], [STUBS[0][2], back], 3.5), line([PLAQUE.s, PLAQUE.north], [PLAQUE.s, 105.95], 3.3), line([PLAQUE.east, PLAQUE.north], [PLAQUE.s, PLAQUE.north], 3.3), line([-23.1, 99.65], [-23.1, 103.55], 3)];
  for (const i of [1, 2]) out.push(line([mid(i - 1), STUBS[i - 1][0] + .3], [mid(i - 1), STUBS[i][0] + .3], 3.2), line([mid(i - 1), STUBS[i][0] + .3], [STUBS[i][2], STUBS[i][0] + .3], 3.2));
  out.push(line([-19.35, 90.7], [-19.35, 94.95], 3.2), line([-19.35, 94.95], [STUBS[3][2], 94.95], 3.2), line([mid(3), 94.95], [mid(3), 99.65], 3), line([mid(3), 99.65], [STUBS[4][2], 99.65], 3)); return [[], out];
}

// Signs and flags for tracksSigns.js.
export function cokeSigns(b) {
  const P = (s, t, y) => { const [x, z] = A(s, t); return [x, y, z]; }, F0 = (u, y) => { const [x, z] = cokeFront(u, -.155); return [x, y, z]; };
  b.panel('shop', F0(1.09, 26.84), F0(4.76, 26.84), F0(4.76, 24.21), F0(1.09, 24.21));
  b.panel('cocktails', P(-18.12, 90.5, 25.42), P(-18.74, 90.5, 25.42), P(-18.74, 90.5, 24.96), P(-18.12, 90.5, 24.96));
  // A flag hangs from its short side along the pole. drop falls from each
  // point of the pole, with folds that grow toward the free end.
  const flag = (id, base, tip, from, to, long, sway, wave) => b.flag(id, (u, v) => { const k = from + (to - from) * (1 - v), p = base.map((n, i) => n + (tip[i] - n) * k), f = Math.sin(v * 9 + u * 2) * wave * u; return P(p[0] + sway[0] * u * (sway[2] ? .15 + v : 1) + f * .5, p[1] + sway[1] * u + f, p[2] - (Array.isArray(long) ? long[0] + (long[1] - long[0]) * v : long) * u + .06 * Math.sin(v * Math.PI) * u); }, 12, 8);
  flag('tennessee', [-16.8, 82.4, 27.04], [-18.25, 81.55, 28.6], .47, .97, 1.5, [-.2, 2], .08); flag('power', [-18.13, 86.3, 26.72], [-20.14, 87.25, 26.48], .42, .96, [1.42, 1.08], [-.36, -.1, 1], .06); flag('crest', [-21.45, 94.95, 26.6], [-23, 95.95, 27.86], .3, .97, 1.5, [.1, .25], .06); flag('titans', [-23.4, 99.7, 26.4], [-24.75, 100.5, 27.63], .35, .97, 1.5, [.05, .1], .12);
}
export function cokePoles(g) { for (const [a, b] of [[[-16.8, 82.4, 27.04], [-18.25, 81.55, 28.6]], [[-18.13, 86.3, 26.72], [-20.14, 87.25, 26.48]], [[-21.45, 94.95, 26.6], [-23, 95.95, 27.86]], [[-23.4, 99.7, 26.4], [-24.75, 100.5, 27.63]]]) { const [p, q] = [a, b].map(([s, t, y]) => { const [x, z] = A(s, t); return [x, y, z]; }); g.set('#1d1c1c', .6, .2).bar(p, q, .018, 7).sph(...q, .035, 8, 6); g.set('#2a2a2a', .6, .3).box(p[0], p[1], p[2], .12, .16, .12, 0, TURN); } }
