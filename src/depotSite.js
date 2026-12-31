// The building site south of West Depot as it stood in December 2026: two
// tower cranes, drill rig and plant. Its fence is in depotClosure.js.
// This is temporary. Remove depotSite() from landmarks.js, with the walls
// from depotSiteWalk(), when the flats are finished. Crane positions are
// triangulated from the owner's December 28 photographs. Plant inside the
// fence is placed from a single view and is approximate.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lamplitPaving, shade } from './crossover.js';
import { paintSign } from './signs.js';
import { all, atlasCopco, cat, keller, mdt, potain, stowers, sunbelt } from './depotLogos.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { closure, closureWalls, cloths } from './depotClosure.js';
import { HAUL, SITE, cornerPoint as A, inSite, millPoint as M, toCorner, toMill } from './depotPlan.js';

const RED = '#5f1c23', YELLOW = '#c39320';
export const CRANES = [{ at: [130.74, -949], slew: 59.75, tip: [110.34, -913], trolley: 37.1, hook: 43, bob: 36.3 }, { at: [66.7, -899.55], slew: 59.9, tip: [31.9, -895.15], trolley: 29.7, hook: 42.4, bob: 36.5 }]
  .map(c => { const d = [c.tip[0] - c.at[0], c.tip[1] - c.at[1]], jib = Math.hypot(...d); return { ...c, jib, aim: d.map(v => v / jib) }; });
// The compressor on its trailer inside the Central fence: IMG_8367 and 8368.
const PACKS = [[-16.1, 27.75]];
// Of both cranes: the height and width of the slab, and half the mast's.
const BASE = { top: .8, wide: 6.2, mast: 1.08 };
const steel = (g, c = '#8d9092') => g.set(c, .45, .6);
const facing = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]);
// A topless crane, measured on the northern one in IMG_8360 at 30 px a metre:
// winch deck and cab on the collar, a short round post, the jib and the plate
// counter-jib meeting at a low block. Local x runs out along the jib.
function crane(g, W, { at: [x, z], slew, aim, jib, trolley: t, hook, bob }) {
  const y = W.groundAt(x, z), red = (k = 1) => g.set(shade(RED, k), .55, .15), turn = Math.atan2(-aim[1], aim[0]), side = BASE.mast, grey = (k = 1) => g.set(shade('#8f9496', k), .5, .4);
  g.set('#8b877e', .9, 0, 0, 15).box(x, y + BASE.top - .45, z, BASE.wide, .9, BASE.wide);
  // Mast: four stout legs, a ring every bay and one brace a face, turning.
  g.push(x, 0, z, 0, turn); const y0 = y + .7, bays = Math.round((slew - y0) / 2.95), h = (slew - y0) / bays, C = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(p => p.map(v => v * side));
  red(); for (const [a, b] of C) g.box(a, (y0 + slew) / 2, b, .19, slew - y0, .19);
  for (let j = 0; j < bays; j++) for (let k = 0; k < 4; k++) { const p = C[k], q = C[(k + 1) % 4], u = j % 2 ? p : q, v = j % 2 ? q : p; g.bar([u[0], y0 + j * h, u[1]], [v[0], y0 + (j + 1) * h, v[1]], .055, 5, 1, true); g.bar([p[0], y0 + (j + 1) * h, p[1]], [q[0], y0 + (j + 1) * h, q[1]], .06, 5, 1, true); }
  // Caged ladder flights with a grated landing every other bay.
  for (let j = 1, i = 0; j < bays; j += 2, i++) {
    const h0 = y0 + j * h, h1 = Math.min(slew, h0 + 2 * h), e = i % 2 ? 1 : -1; g.set('#4c5153', .7, .3).box(e * .5, h0 + .02, 0, .98, .05, 1.9); grey(.8); g.box(e * .02, h0 + 1, 0, .03, .03, 1.9);
    grey(1.15); const p = v => [-e * .55 + e * .9 * v, h0 + (h1 - h0) * v, -.62 + .1 * v]; for (const w of [-.2, .2]) { const a = p(0), b = p(1); g.bar([a[0], a[1], a[2] + w], [b[0], b[1], b[2] + w], .022, 4, 1, true); }
    for (let r = 1; r < 19; r++) { const a = p(r / 19); g.box(a[0], a[1], a[2], .025, .025, .4); } for (let r = 4; r < 19; r += 3) { const a = p(r / 19); g.tor(a[0] + e * .1, a[1] + .1, a[2] + .34, .36, .011, 3, 9, Math.PI / 2 + e * .2); }
  }
  g.push(0, slew, 0);
  // Collar plates, the ring and the two decks.
  red(.92); for (const e of [-1, 1]) g.box(0, -.35, e * side, 2.36, .9, .1).box(e * side, -.35, 0, .1, .9, 2.36); red(.85).box(0, .2, 0, 2.6, .2, 2.6).cyl(0, .55, 0, 1.15, .55, 18, 1.1); red().cyl(0, 2.05, 0, .72, 2.7, 18).cyl(0, .95, 0, .84, .2, 18);
  g.set('#3b3f41', .75, .3).box(-2.3, .32, 0, 3.1, .07, 2.6).box(2, .3, 1.1, 2, .07, 1.2).box(1.1, .3, -1.35, 2.6, .07, .7); red(.9); for (const e of [-1.3, 1.3]) g.box(-2.3, .24, e, 3.15, .16, .1); g.box(-3.85, .24, 0, .1, .16, 2.6);
  grey(.86).box(-2.7, 1.25, .1, 1.5, 1.75, 1.35).box(-1.5, .85, .1, .6, .9, 1).cyl(-1.4, .95, -.75, .34, .8, 14, 1, Math.PI / 2); g.set('#2c3032', .7).box(-2.7, 1.25, .785, .02, 1.6, .012).box(-2.7, 1.25, -.585, .02, 1.6, .012);
  const rail = (a, b, H = 1.05) => { grey(1.05); const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.1)); for (const k of [.55, 1]) g.bar([a[0], a[1] + H * k, a[2]], [b[0], b[1] + H * k, b[2]], .02, 4, 1, true); for (let i = 0; i <= n; i++) { const p = a.map((v, k) => v + (b[k] - v) * i / n); g.bar(p, [p[0], p[1] + H, p[2]], .02, 4, 1, true); } };
  rail([-3.85, .36, -1.3], [-3.85, .36, 1.3]); for (const e of [-1.3, 1.3]) rail([-3.85, .36, e], [-1.3, .36, e]); rail([-.2, .34, -1.7], [2.4, .34, -1.7]);
  // Glass cab hung out under the jib, its back a white panel.
  g.push(2.75, 1.62, 1.35); g.set('#c9ccc9', .5, .1).box(-.72, .02, 0, .62, 2.35, 1.35).box(.15, -1.14, 0, 1.9, .12, 1.35); red().box(-1.02, .1, 0, .12, 2.5, 1.2); g.set('#182328', .07, .6); solid(g, poly([[-.45, -1.05], [.85, -1.05], [1.12, -.2], [1.02, .95], [.75, 1.14], [-.45, 1.14]]), -.66, 1.32); grey(.95).box(.2, 1.22, 0, 1.7, .06, 1.36); g.pop();
  // Jib: one upper chord over two lower ones, bays of 3.2 m, a post and two
  // braces to each. It stands 3.6 m over the collar and rises a little.
  const m = Math.round((jib - 1.5) / 3.25), low = u => 3.6 + (u / jib) * .1, U = i => 1.5 + (jib - 1.5) * i / m, H = i => i === 0 ? 1.75 : i === m ? 1.7 : 2.05, w = .72;
  red(); for (const e of [-w, w]) g.bar([.4, low(0), e], [jib, low(jib), e], .1, 6, 1, true); g.bar([.2, 5.35, 0], [U(1), low(U(1)) + 2.05, 0], .1, 6, 1, true).bar([U(1), low(U(1)) + 2.05, 0], [jib - .6, low(jib) + 1.85, 0], .085, 6, .85, true);
  for (let i = 0; i <= m; i++) { const u = U(i), top = [u, low(u) + H(i), 0]; for (const e of [-w, w]) { g.bar([u, low(u), e], top, .05, 4, 1, true); if (i < m) g.bar(top, [U(i + 1), low(U(i + 1)), e], .055, 4, 1, true).bar(top, [u + (U(i + 1) - u) * .5, low(u), e], .04, 4, 1, true); } g.bar([u, low(u), -w], [u, low(u), w], .05, 4, 1, true); if (i < m) { const v = U(i + 1), n = (u + v) / 2; g.bar([u, low(u), w], [n, low(n), -w], .035, 4, 1, true).bar([n, low(n), -w], [v, low(v), w], .035, 4, 1, true); } }
  g.set('#4b5052', .7, .3).box(jib * .5, low(0) + .02, -w - .22, jib - 4, .04, .4); grey(); g.bar([2, low(0) + .95, -w - .42], [jib - 2, low(jib) + .95, -w - .42], .014, 3, 1, true); for (const i of [3, 6, 9]) if (i < m) red(.9).box(U(i), low(U(i)) + 2.12, 0, .95, .16, .3);
  g.set('#1d1f21', .7); for (const e of [-.3, .3]) g.bar([1.2, low(0) - .28, e], [t, low(t) - .1, e], .014, 3, 1, true);
  // The low block where jib, braces and counter-jib meet.
  red(); for (const e of [-.5, .5]) { solid(g, poly([[-.95, 3.35], [1.1, 3.35], [1.1, 3.75], [.85, 5.45], [-.45, 5.45], [-.95, 3.95]]), e - .07, .14); g.bar([-.3, 5.3, e], [-6.9, 3.75, e * 1.2], .15, 5); } g.box(.2, 5.42, 0, 1.4, .14, 1.15);
  // Plate counter-jib, deep at the weights, with pleated slabs below.
  for (const e of [-.68, .68]) solid(g, poly([[-.6, 3.95], [-.6, 3.1], [-8, 2.35], [-8.4, 1.75], [-13.3, 1.55], [-13.55, 2.9], [-8.2, 3.45]]), e - .06, .12); red(.94).box(-4.3, 3.2, 0, 7.4, .1, 1.3, 0, 0, .1).box(-10.9, 3, 0, 5.2, .1, 1.5, 0, 0, .06); red(.6).box(-10.9, 1.7, 0, 5, .08, 1.3, 0, 0, .04);
  for (let i = 0; i < 6; i++) { red(i % 2 ? .86 : .98); solid(g, poly([[-9.2 - i * .6, 1.75], [-9.8 - i * .6, 1.72], [-9.8 - i * .6, -.62], [-9.2 - i * .6, -.6]]), -.62 + (i % 2) * .04, 1.24); } grey(.9).box(-9.17, .55, 0, .05, 2.3, 1.2);
  for (const e of [-.86, .86]) { rail([-13.6, 3, e], [-7.4, 3.5, e], 1.15); g.set('#4b5052', .7, .3).box(-10.6, 3.12, e, 6, .05, .34, 0, 0, .06); } rail([-13.6, 3, -.86], [-13.6, 3, .86], 1.15);
  // Trolley, falls, hook block and the sling below it.
  const T0 = low(t); red().box(t, T0 - .18, 0, 2, .3, 1.75).box(t, T0 - .5, 0, 1.1, .5, .9); grey(.8).box(t + 1.2, T0 - .3, 1.05, 1, .05, .5); const f = hook - slew; g.set('#26282a', .6); for (const e of [-.8, .8]) g.bar([t + e, T0 - .4, 0], [t + e * .35, f + .5, 0], .018, 4); red().box(t, f, 0, .95, .95, .38); g.set('#26282a', .6).tor(t, f - .72, 0, .17, .05, 5, 10, 0).bar([t, f - .85, 0], [t, bob - slew, 0], .035, 4);
  g.pop(); g.pop();
  return { x, z, y: slew, turn, jib, low, U };
}
function digger(g, x, y, z, turn, s = 1, lift = .3) {
  g.push(x, y, z, 0, turn, 0, s); g.set('#25272a', .85, .1); for (const e of [-1, 1]) { g.box(0, .42, e * 1.05, 3.4, .74, .55); for (const c of [-1.7, 1.7]) g.cyl(c, .42, e * 1.05, .37, .55, 12, 1, Math.PI / 2); }
  g.set(YELLOW, .5, .1).box(-.5, 1.6, 0, 2.6, 1, 2.3).box(-1.6, 1.75, 0, .7, 1.2, 2.3); g.set('#17191b', .6).box(-.2, .98, 0, 1.6, .3, 1.6); g.set('#1d272c', .1, .5).box(.55, 2.2, .68, 1.4, 1.5, .9); g.set(YELLOW, .5, .1).box(.5, 3, .68, 1.5, .1, .95);
  const a = [.7, 1.9, -.35], b = [3.3, 4.2 + lift, -.35], c = [5.1, 1.9 + lift, -.35]; g.bar(a, b, .22, 4).bar(b, c, .17, 4); steel(g).bar([1, 1.7, -.35], [2.4, 3.4 + lift, -.35], .07, 6); g.set('#3b3630', .8).box(5.1, 1.5 + lift, -.35, .8, .8, .95, 0, 0, .4); g.pop();
}
function rig(g, x, y, z, turn, s = 1) {
  g.push(x, y, z, 0, turn, 0, s); g.set('#25272a', .85, .1); for (const e of [-1, 1]) g.box(0, .5, e * 1.5, 5, .95, .8); g.set('#24457e', .5, .1).box(-.7, 1.9, 0, 5.4, 1.8, 2.9); g.set('#1d272c', .1, .5).box(1.6, 2.6, 1, 1.4, 1.7, 1);
  g.set(YELLOW, .5, .1).box(3, 10.8, 0, .95, 20, .95); g.set(shade(YELLOW, .8), .55, .1).box(3.6, 9.3, 0, .35, 17, .4); g.truss(2.4, 18.6, .5, .5, 4, 9, .035, 2.1, 0); g.set('#2f3336', .7, .2).box(3.2, 21, 0, 1.7, .5, .7).cyl(3.9, 9, 0, .13, 12, 10).bar([.4, 3, 0], [2.7, 10, 0], .13, 6); g.pop();
}

// Telehandler: long boom lying over four big wheels, cab at one side.
function handler(g, x, y, z, turn, c, s = 1) {
  g.push(x, y, z, 0, turn, 0, s); for (const a of [-1.45, 1.45]) for (const e of [-.95, .95]) { g.set('#1b1c1d', .9).cyl(a, .58, e, .58, .4, 16, 1, Math.PI / 2); g.set(shade(c, .9), .5, .1).cyl(a, .58, e * 1.1, .27, .36, 10, 1, Math.PI / 2); }
  g.set(c, .5, .1).box(0, 1, 0, 4, .75, 1.2).box(-.2, 1.25, .75, 1.7, .9, .6).box(-1.9, 1.65, 0, .7, .7, 1.1); g.bar([-2.4, 2, -.1], [3.1, 1.55, -.1], .24, 4); g.set(shade(c, .85), .5, .1).bar([3, 1.56, -.1], [4, 1.45, -.1], .19, 4); g.set('#17191b', .6).box(.1, 2.1, .72, 1.35, 1.35, .75); g.set(c, .5, .1).box(.1, 2.82, .72, 1.45, .08, .85); steel(g, '#4a4d4f').box(4.1, .85, 0, .1, 1.1, 1.3).box(4.6, .35, -.35, 1.1, .06, .12).box(4.6, .35, .35, 1.1, .06, .12); g.pop();
}
// Spoil: lumpy cones beside the haul road, red clay and then a darker pile, and
// two lower ones west. Middle along and back from Depot, radii, height, colour, seed.
export const HEAPS = [[[119.6, -49.8], 4.8, 5.4, 3.3, '#6a4527', 1], [[111.4, -52.8], 4, 3.4, 2.2, '#4f3f31', 4], [[34, -33], 3.4, 2.6, 1.3, '#6a4a31', 7], [[101, -30], 4, 3, 1.4, '#6d4b31', 9]];
const ROUND = 30, RINGS = 12;
// A corner of a pile's mesh: spoke i, and ring j out from the top.
function heapCorners(W, [[u, w], rx, rz, h, , seed]) {
  const n = ROUND, m = RINGS; return (i, j) => { const a = i / n * Math.PI * 2, k = j / m, q = k * (1 + .16 * Math.sin(a * 2 + seed) + .09 * Math.sin(a * 5 + seed * 3)), [x, z] = M(u + Math.cos(a) * q * rx, w + Math.sin(a) * q * rz); return [x, W.groundAt(x, z) + .06 + h * Math.max(0, (1 - k ** 1.15) + (noise(x * 1.7, z * 1.7) - .5) * .28 * (1 - k)), z]; };
}
// A fine mesh, its colour varied point by point.
function heap(g, W, pile) {
  const n = ROUND, m = RINGS, P = heapCorners(W, pile);
  g.set(pile[4], .98, 0, 0, 36); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (j) tint(g, x => .72 + .5 * x, P(i, j + 1), P(i, j), P(i + 1, j), P(i + 1, j + 1)); else g.tri(P(i, 1), P(i, 0), P(i + 1, 1));
}
const sheet3 = (g, x, y, z, turn, l, h, w, c) => { g.push(x, y, z, 0, turn); g.set(c, .7, .2).box(0, h / 2 + .1, 0, l, h, w); for (let i = 0; i < l * 3.4; i++) for (const e of [-1, 1]) g.set(shade(c, i % 2 ? .82 : 1.06), .7, .2).box(-l / 2 + (i + .5) / 3.4, h / 2 + .1, e * (w / 2 + .012), .15, h - .25, .03); g.pop(); };

// Machines and materials: whatever a walker has to go round or step onto. The
// walls in depotSiteWalk are measured from this mesh.
function plant(g, W) {
  const r = rng(77), Y = (x, z) => W.groundAt(x, z) + .1, ALONG = -facing([90.2, -962.4], [126.8, -991.6]), D = 37.8 * Math.PI / 180, at = (u, w) => { const [x, z] = M(u, w); return [x, Y(x, z), z]; };
  rig(g, 138.7, Y(138.7, -935.2), -935.2, 2.3, .52); digger(g, 133.6, Y(133.6, -953.4), -953.4, 1.1, .92, -.6); digger(g, 160.9, Y(160.9, -944.4), -944.4, 2.75, .8, -.2); digger(g, 139.5, Y(139.5, -922.5), -922.5, 1.2, .72, .3); { const p = at(93, -28); digger(g, ...p, 2.6, .8, -1); } { const p = at(38, -40); digger(g, ...p, 2.9, .9, .1); }
  handler(g, 139, Y(139, -930.3), -930.3, .5, '#a9862e', .92); handler(g, 124.5, Y(124.5, -923.2), -923.2, .5 + Math.PI, '#1f6b50', 1.05);
  // Two big compressors on trailers just inside the Central fence.
  for (const [s, t] of PACKS) {
    const [x, z] = A(s, t), y = Y(x, z); g.push(x, y, z, 0, 38.2 * Math.PI / 180 - Math.PI / 2, 0, .82); g.set('#202325', .8, .1).box(0, .62, 0, 5.4, .55, 1.95); g.set('#b98a22', .5, .1).box(.38, 1.32, 0, 4.64, .95, 2); g.set('#33383b', .7, .1).box(-2.32, 1.32, 0, .76, .95, 2.01).box(0, 2.02, 0, 5.45, .5, 1.94).box(-1, 2.3, 0, 3.2, .08, 1.8);
    g.set('#1c1e20', .8); for (const e of [-1, 1]) { for (const c of [-.62, 1.9]) { for (let i = 0; i < 10; i++) g.box(c, .93 + i * .085, e * 1.006, c < 0 ? .82 : 1.25, .034, .014); } for (const c of [-1.05, -.14, 1.18]) g.box(c, 1.32, e * 1.004, .014, .93, .01); g.box(.55, 1.36, e * 1.008, .4, .3, .012); for (let i = 0; i < 4; i++) g.box(-2.1 + i * .2 + 1.4, 1.93 + i * .075, e * .975, 2.2, .03, .012); }
    for (const e of [-1, 1]) { g.set('#d9dbda', .6).box(.55, 1.38, e * 1.017, .34, .2, .006); g.set('#2f8299', .6).cyl(-2.3, 1.52, e * 1.01, .22, .02, 18, 1, Math.PI / 2); for (let i = 0; i < 12; i++) g.set(i % 2 ? '#c9c4bc' : '#8b2620', .5).box(-2.5 + i * .45, .87, e * .99, .45, .06, .01); g.set('#c9ccce', .6).box(-1.9, .45, e * .985, .16, .17, .01); g.set('#17191a', .9); for (const a of [-1.45, -.1]) g.cyl(a, .4, e * .85, .43, .25, 16, 1, Math.PI / 2); }
    g.set('#1f2224', .8, .1).bar([2.7, .5, -.6], [4.1, .45, 0], .05, 4).bar([2.7, .5, .6], [4.1, .45, 0], .05, 4).cyl(3.9, .32, 0, .04, .64, 6); g.pop();
  }
  // White and black skid steer backed up beside it, its bucket to the gate.
  { const [x, z] = A(-19.9, 26.5), y = Y(x, z); g.push(x, y, z, 0, 38.2 * Math.PI / 180 + .35, 0, .82); for (const a of [-.55, .55]) for (const e of [-.72, .72]) g.set('#151617', .95).cyl(a, .42, e, .42, .3, 14, 1, Math.PI / 2).set('#c4c2ba', .6).cyl(a, .42, e * 1.02, .2, .3, 10, 1, Math.PI / 2); g.set('#c9c9c4', .5, .1).box(-.2, .85, 0, 2, .55, 1.05).box(-1, 1.2, 0, .5, .6, 1.2); g.set('#181a1b', .5, .2).box(0, 1.65, 0, 1.15, 1.1, .95).box(0, 2.23, 0, 1.25, .06, 1.02); for (const e of [-.68, .68]) { g.set('#c9c9c4', .5, .1).bar([-1.05, 1.62, e], [.9, 1.35, e], .09, 4).bar([.9, 1.35, e], [1.35, .45, e], .08, 4); } g.set('#232526', .7, .3); solid(g, poly([[1.25, .08], [2, .05], [1.55, .16], [1.42, .62], [1.25, .66]]), -.9, 1.8); g.pop(); }
  // Water tote on blocks, plywood boxes, a maroon skip, white pipe, forms.
  { const [x, z] = [144.3, -955.5], y = Y(x, z); g.push(x, y, z, 0, D); g.set('#6a675f', .95, 0, 0, 15).box(-.35, .2, 0, .3, .4, .9).box(.35, .2, 0, .3, .4, .9); g.set('#26292b', .7).box(0, .47, 0, 1.2, .12, 1.02); g.set('#c4b98f', .55).box(0, 1.02, 0, 1.12, .95, .95); steel(g, '#8d8f8c'); for (let i = 0; i < 8; i++) for (const e of [-1, 1]) g.cyl(-.56 + i * .16, 1.03, e * .5, .011, 1, 5).cyl(e * .59, 1.03, -.48 + i * .137, .011, 1, 5); for (let k = 0; k < 5; k++) { for (const e of [-1, 1]) g.box(0, .55 + k * .24, e * .5, 1.18, .02, .02).box(e * .59, .55 + k * .24, 0, .02, .02, 1); } g.pop(); }
  { const [x, z] = [141.8, -952.5], y = Y(x, z); g.push(x, y, z, 0, D); g.set('#b6b8b5', .6).box(0, .45, 0, 1.3, .75, .9); g.set('#2a2c2d', .8).box(0, .06, 0, 1.4, .1, 1); g.pop(); }
  for (const [x, z, l, h, d, c] of [[137.2, -953.4, 2.3, 2.1, 1.2, '#7f6238'], [135.7, -952, 1.6, 2.15, .12, '#7a5d36'], [132.3, -955.4, 4.6, 2.6, 2.2, '#4a1d1c'], [139.6, -953, 1.6, 1.9, 1.2, '#7f6238']]) { g.push(x, Y(x, z), z, 0, D + Math.PI / 2); g.set(c, .85, 0, 0, 0).box(0, h / 2, 0, l, h, d); g.set(shade(c, .8), .85).box(0, h - .025, 0, l + .06, .08, d + .06); g.pop(); }
  { const [x, z] = [135.5, -955.3], y = Y(x, z); g.push(x, y + .3, z, 0, D + .5); g.set('#d8d9d6', .45).cyl(0, 0, 0, .2, 2.2, 16, 1, 0, 0, Math.PI / 2, true); g.set('#8f9290', .6).tor(1.1, 0, 0, .2, .025, 5, 16, 0, Math.PI / 2); g.pop(); }
  // Stacked steel-edged forms and masonry along the corner of Depot.
  for (const [u, w, l, n] of [[131.4, -40.2, 2.4, 6], [131.2, -37, 2.4, 9], [134.8, -37.4, 2.4, 10], [134.9, -34, 2.4, 12], [138.6, -34.4, 2.4, 12]]) { const [x, y, z] = at(u, w); g.push(x, y, z, 0, D + Math.PI / 2); for (let i = 0; i < n; i++) g.set(shade('#8b887d', .82 + r() * .3), .85).box((r() - .5) * .12, .1 + i * .19, (r() - .5) * .08, l, .15, 1.15).set('#5e574a', .95, 0, 0, 3).box(-.7, .01 + i * .19, 0, .09, .05, 1.1).box(.7, .01 + i * .19, 0, .09, .05, 1.1); g.pop(); }
  for (const [u, w] of [[129.8, -41.4], [130.4, -39.9]]) { const [x, y, z] = at(u, w); g.set('#918d80', .95, 0, 0, 15); for (let i = 0; i < 8; i++) g.box(x + (i % 2) * .42, y + .1 + (i >> 2) * .21, z + (i >> 1 & 1) * .22, .4, .19, .2, 0, D); }
  // Pipe, cream and blue boxes, the settling tank, rebar cages, timber.
  { const [x, z] = [147.6, -937.1], y = Y(x, z); g.push(x, y, z, 0, .58); for (const [i, k] of [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2]]) g.set(shade('#6d5846', .8 + r() * .5), .85).cyl(0, .16 + k * .26, (i - 2) * .31, .15, 6, 10, 1, 0, 0, Math.PI / 2); g.pop(); }
  { const [x, y, z] = at(118, 27.2); sheet3(g, x, y, z, D, 6.1, 2.5, 2.45, '#b3a988'); g.push(x, y, z, 0, D); g.set('#1d2a55', .6); for (const [a, h, w, t] of [[.5, 1.5, .1, -.28], [.86, 1.5, .1, .28], [.68, 1.35, .3, 0], [1.25, 1.5, .1, 0], [1.75, 1.5, .1, 0], [1.5, 1.5, .45, 0]]) g.box(a, h, 1.27, w, t || w === .1 ? 1.1 : .1, .015, 0, 0, t); g.pop(); }
  sheet3(g, 126.3, Y(126.3, -911.2), -911.2, -2.26, 6, 2.5, 2.4, '#a69c86'); 
  { const [x, y, z] = at(105, -14.7); sheet3(g, x, y, z, D, 6, 2.5, 2.4, '#a89f7c'); g.push(x, y, z, 0, D); g.set('#17181a', .9).box(-3.005, 1.35, 0, .02, 2.3, 2.2); g.set('#a89f7c', .7, .2).box(-3.2, 1.35, -1.75, .05, 2.4, 1.12, 0, .25); g.set('#8d9290', .6, .3).box(-3.2, 1.35, 1.75, .05, 2.4, 1.12, 0, -.35); g.set('#5f8f3f', .7).box(-3.6, 1.05, -1.3, .4, .5, .06); g.pop(); const [a, b, c] = at(100.9, -13.2); for (let i = 0; i < 9; i++) g.set(shade('#b9b7ae', .8 + r() * .3), .95).box(a + (r() - .5) * 1.6, b + .1 + (i > 5 ? .16 : 0), c + (r() - .5) * .8, .6, .17, .36, 0, r() * 3); }
  { const x = 95.3, z = -951.6, y = Y(x, z); g.push(x, y, z, 0, .93, 0, .82); steel(g, '#8a877c'); for (const a of [-2.7, 2.7]) for (const b of [-1.2, 1.2]) g.box(a, 1.6, b, .2, 3.2, .2); g.set('#a9a285', .6, .15).box(0, 4.7, 0, 7.4, 1.7, 2.9); for (const e of [-1, 1]) g.quad([-3.7 * e, 3.85, 1.45 * e], [3.7 * e, 3.85, 1.45 * e], [2.2 * e, 2.6, .5 * e], [-2.2 * e, 2.6, .5 * e]).quad([-3.7 * e, 5.55, 1.45 * e], [3.7 * e, 5.55, 1.45 * e], [3 * e, 6, .7 * e], [-3 * e, 6, .7 * e]); g.box(0, 5.98, 0, 6, .05, 1.4).box(-1.4, 6.1, 0, .9, .2, .8).box(1.6, 6.1, 0, .9, .2, .8); for (const a of [-1.2, 1.2]) g.box(a, 4.2, 0, .22, 2.4, 3); g.pop(); }
  const cage = (u, w, L, turn, k) => { const [x, y, z] = at(u, w); g.push(x, y + .45 + k * .8, z, 0, turn); g.set(shade('#4a3328', .8 + r() * .4), .85, .3); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.bar([-L / 2, Math.sin(a) * .4, Math.cos(a) * .4], [L / 2, Math.sin(a) * .4, Math.cos(a) * .4], .016, 3, 1, true); } for (let i = 0; i <= L / .3; i++) g.tor(-L / 2 + i * .3, 0, 0, .4, .01, 3, 10, 0, Math.PI / 2, 0); g.pop(); };
  for (const [u, w, k] of [[76.5, -18.2, 0], [76.5, -19.1, 0], [76.5, -18.65, 1], [77, -20, 0]]) cage(u, w, 7, D, k); cage(110, -34, 6, D, 0); cage(110, -35, 6, D, 0);
  { const [x, y, z] = at(16.5, -23.4); g.push(x, y, z, 0, D); g.set('#c79a1d', .55, .1).box(0, .75, 0, 3, 1.3, 1.6); g.set('#8f7a4a', .9).box(-3, .55, .1, 1.9, 1.1, 1.3); g.pop(); } { const [x, y, z] = at(22, -24); g.push(x, y, z, 0, D); g.set('#a7834e', .9, 0, 0, 3).box(0, .5, 0, 6, 1, .12); g.pop(); } { const [x, y, z] = at(28.5, -26.5); g.push(x, y, z, 0, D); g.set('#2c5b45', .8).box(0, .7, 0, 2.6, 1.3, 1.6); g.pop(); }
  for (const [u, w] of [[60, -36], [94, -38]]) for (let i = 0; i < 14; i++) { const [x, y, z] = at(u, w); g.push(x, y, z, 0, D + .3); g.set(shade('#a8885a', .8 + r() * .4), .9, 0, 0, 3).box((r() - .5) * .2, .06 + (i / 5 | 0) * .13, (i % 5) * .32, 4.8, .11, .29); g.pop(); }
}

// Too slight to stop anyone.
function tape(g, W) {
  const Y = (x, z) => W.groundAt(x, z) + .1, at = (u, w) => { const [x, z] = M(u, w); return [x, Y(x, z), z]; };
  // Pink survey stakes joined by striped tape, and delineator posts.
  const stakes = [[133.2, -49.5], [144.4, -49.4], [146.8, -47.7], [148, -44.4]].map(p => at(...p)); g.set('#c9485f', .7); for (const [x, y, z] of stakes) g.box(x, y + .9, z, .06, 1.8, .06); for (let i = 1; i < 4; i++) { const [a, b] = [stakes[i - 1], stakes[i]]; for (let k = 0; k < 12; k++) { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 1.62 - .9 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; g.set(k % 2 ? '#d9d5cc' : '#c8421e', .7).bar(p(k / 12), p((k + 1) / 12), .022, 4, 1, true); } }
  for (const [x, z] of [[143.9, -951.95], [142.9, -951.5], [139.6, -955], [139.2, -954.4]]) { const y = Y(x, z); g.set('#17191a', .9).box(x, y + .04, z, .4, .08, .4).set('#cf4420', .6).cyl(x, y + .58, z, .055, 1.05, 10, .8).set('#dedcd4', .5).cyl(x, y + .75, z, .056, .1, 10).cyl(x, y + .93, z, .054, .1, 10); }
}

// One surface over the old lots: churned earth, stone at the gates and
// along the haul road. Colour follows the ground without seams.
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, h = z - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const tint = (g, tone, ...p) => { const n = g.c.length; g.quad(...p); for (let i = n; i < g.c.length; i += 3) { const k = tone(noise(g.p[i] * 1.3, g.p[i + 2] * 1.3)); g.c[i] *= k; g.c[i + 1] *= k; g.c[i + 2] *= k; } };
const haul = (u, w) => { let best = -9; for (let i = 1; i < HAUL.length; i++) { const [a, b, r0] = HAUL[i - 1], [c, d, r1] = HAUL[i], dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((u - a) * dx + (w - b) * dz) / (dx * dx + dz * dz))); best = Math.max(best, r0 + (r1 - r0) * t - Math.hypot(u - a - dx * t, w - b - dz * t)); } return best; };
function earth(g, W) {
  const { u0, w0, w1, end } = SITE, n = 98, m = 34, c = new T.Color(), DIRT = new T.Color('#5b5147'), WET = new T.Color('#3c3732'), CLAY = new T.Color('#6e5b49'), STONE = new T.Color('#8f8d88'), high = (x, z) => Math.max(...[[0, 0], [.8, 0], [-.8, 0], [0, .8], [0, -.8]].map(([a, b]) => W.groundAt(x + a, z + b)));
  const at = (i, j) => { const w = w0 + (w1 - w0) * j / m, u = u0 + (end(w) - u0) * i / n, [x, z] = M(u, w), k = haul(u, w), edge = Math.min(1, Math.min(i, n - i) / 2, Math.min(j, m - j) / 2); return { u, w, p: [x, high(x, z) + .1 + edge * (k > 0 ? -.02 : .16 * (noise(x * .55, z * .55) - .45) + .05 * noise(x * 2, z * 2)), z] }; };
  g.set('#ffffff', .98, 0, 0, 36);
  const tone = v => { const [x, , z] = v.p, k = Math.max(0, Math.min(1, haul(v.u, v.w) * .8 + .62 + (noise(x * .9, z * .9) - .5) * 1.5)), q = noise(x * .21 + 7, z * .21), s = noise(x * 1.4, z * 1.4); c.copy(DIRT).lerp(WET, Math.max(0, Math.min(1, q * 2.2 - .75))).lerp(CLAY, Math.max(0, .75 - q * 2) * .8).multiplyScalar(.8 + s * .4); return c.lerp(STONE, k * .9); };
  const sheet = (n, m, at) => { const row = j => Array.from({ length: n + 1 }, (_, i) => at(i, j)); let a = row(0);
    for (let j = 1; j <= m; j++) { const b = row(j); for (let i = 0; i < n; i++) for (const t of (i + j) % 2 ? [[a[i], a[i + 1], b[i + 1]], [a[i], b[i + 1], b[i]]] : [[a[i], a[i + 1], b[i]], [a[i + 1], b[i + 1], b[i]]]) { const k = g.c.length; g.set('#ffffff', .98, 0, 0, t.reduce((a, v) => a + haul(v.u, v.w), 0) > -1.5 ? 45 : 47); g.tri(...t.map(v => v.p)); t.forEach((v, q) => { const e = tone(v); g.c[k + q * 3] = e.r; g.c[k + q * 3 + 1] = e.g; g.c[k + q * 3 + 2] = e.b; }); } a = b; } };
  sheet(n, m, at);
  // Past the end of the platform the site runs on to the railroad.
  const N2 = 46, M2 = 9; sheet(N2, M2, (i, j) => { const w = w1 + (SITE.w2 - w1) * j / M2, u = SITE.u2 + (end(w) - SITE.u2) * i / N2, [x, z] = M(u, w), edge = Math.min(1, Math.min(i, N2 - i) / 2, Math.min(j, M2 - j) / 2); return { u, w, p: [x, high(x, z) + .1 + edge * .15 * noise(x * .55, z * .55), z] }; });
  // The yard at Ogden, between its walk, the painted corner and the garage.
  const grey = v => c.set('#77756f').multiplyScalar(.72 + .5 * noise(v[0] * 1.1, v[2] * 1.1)), Y0 = [102.55, 3.2], K = 14, N = 26, q0 = (i, j) => { const [x, z] = M(Y0[0] + (125.2 - Y0[0]) * i / K, Y0[1] + 39 * j / N); return [x, high(x, z) + .07, z]; };
  g.set('#ffffff', .98, 0, 0, 45); for (let j = 0; j < N; j++) for (let i = 0; i < K; i++) for (const t of [[q0(i, j), q0(i, j + 1), q0(i + 1, j + 1)], [q0(i, j), q0(i + 1, j + 1), q0(i + 1, j)]]) { const k = g.c.length; g.tri(...t); t.forEach((v, q) => { const e = grey(v); g.c[k + q * 3] = e.r; g.c[k + q * 3 + 1] = e.g; g.c[k + q * 3 + 2] = e.b; }); }
  // Loose stone where the trucks turn in from Central.
  const r = rng(8368); for (let i = 0; i < 2600; i++) { const u = 155 - 13 * r() * r(), w = -54.2 + (r() - .5) * (8.4 - (155 - u) * .3), [x, z] = M(u, w), y = W.groundAt(x, z) + .1, s = .025 + r() * r() * .075, t = r() * 6.283; if (toCorner(x, z)[0] > -14.2) continue; const q = [0, 2.1, 4.2].map(o => [x + Math.cos(t + o) * s, y, z + Math.sin(t + o) * s]), k = [x, y + s * 1.1, z]; g.set(shade('#85837e', .7 + r() * .6), .97); for (let o = 0; o < 3; o++) g.tri(q[(o + 1) % 3], q[o], k); }
}

export function depotSite(W, add) {
  const g = new Geo(); earth(g, W); closure(g, W); for (const pile of HEAPS) heap(g, W, pile); plant(g, W); tape(g, W);
  const site = add(g, 0, 0, 0); site.name = 'depot_building_site'; site.material = lamplitPaving(); cloths(W, site);
  const plate = (name, w, h, at, mat) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name; f.applyMatrix4(at); f.receiveShadow = true; site.add(f); }, spot = (x, y, z, turn, s, ...local) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, turn, 0)), new T.Vector3(s, s, s)).multiply(new T.Matrix4().compose(new T.Vector3(...local.slice(0, 3)), new T.Quaternion().setFromEuler(new T.Euler(0, local[3] ?? (local[2] > 0 ? 0 : Math.PI), 0)), new T.Vector3(1, 1, 1)));
  const door = paintSign(1040, 600, '#c28e1c', p => { p.scale(2, 2); atlasCopco(p); }, 0); PACKS.forEach(([a, b], i) => { const [x, z] = A(a, b); for (const e of [-1, 1]) plate('depot_compressor_door_' + i + (e > 0 ? '_a' : '_b'), .84, .54, spot(x, W.groundAt(x, z) + .1, z, 38.2 * Math.PI / 180 - Math.PI / 2, .82, -1.48, 1.32, e * 1.02), door); });
  const face = (name, w, h, x, y, z, turn, s, p, mat) => { for (const e of [1, -1]) plate(name + (e > 0 ? '_a' : '_b'), w, h, spot(x, y, z, turn, s, p[0], p[1], p[2] * e, e > 0 ? 0 : Math.PI), mat); };
  face('depot_rig_name', 2.1, .52, 138.7, W.groundAt(138.7, -935.2) + .1, -935.2, 2.3, .52, [-1.4, 2.3, 1.47], paintSign(400, 100, '#24457e', keller, 0));
  face('depot_green_handler_name', 3.3, .4, 124.5, W.groundAt(124.5, -923.2) + .1, -923.2, .5 + Math.PI, 1.05, [.7, 1.76, .26], paintSign(720, 88, '#1f6b50', sunbelt, 0)); face('depot_handler_name', 1.7, .34, 139, W.groundAt(139, -930.3) + .1, -930.3, .5, .92, [-.9, 1.84, .26], paintSign(480, 96, '#7a1f22', stowers, 0));
  const mark = paintSign(200, 90, '#1c1b19', cat, 0); [[133.6, -953.4, 1.1, .92, -.6], [160.9, -944.4, 2.75, .8, -.2], [139.5, -922.5, 1.2, .72, .3]].forEach(([x, z, turn, k, lift], i) => { const q = Math.atan2(-2.3, 1.8); for (const e of [-1, 1]) { const m = spot(x, W.groundAt(x, z) + .1, z, turn, k, 3.95, 3.36 + lift, -.35 + e * .2, e > 0 ? 0 : Math.PI); m.multiply(new T.Matrix4().makeRotationZ(e > 0 ? q : -q)); plate('depot_cat_' + i + (e > 0 ? '_a' : '_b'), .62, .28, m, mark); } });
  // The cranes, each with the hirer's letters on its rail, the model on the
  // first jib panel, a plain red panel and a white one by the tip.
  const letters = paintSign(512, 210, '#000000', p => { p.clearRect(0, 0, 512, 210); all(p); }, 0); letters.alphaTest = .5; const panel = paintSign(560, 470, '#5d2025', mdt, 0), plain = paintSign(280, 235, '#5d2025', p => { p.fillStyle = '#4b181c'; for (const y of [84, 160]) p.fillRect(0, y, 280, 4); }, 0), pale = paintSign(64, 24, '#b9bdbc', () => {}, 0), maker = paintSign(96, 480, '#c9ccc9', potain, 0);
  CRANES.forEach((c, i) => {
    const k = new Geo(), { turn, low, U } = crane(k, W, c), m = add(k, 0, 0, 0); m.name = 'depot_tower_crane_' + (i + 1); m.material = lamplitPaving();
    const hang = (name, mat, w, h, x, y, z, tilt = 0) => { for (const e of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name + (i + 1) + (e > 0 ? '_a' : '_b'); f.applyMatrix4(new T.Matrix4().makeRotationY(turn).setPosition(c.at[0], c.slew, c.at[1]).multiply(new T.Matrix4().makeTranslation(x, y, z * e)).multiply(new T.Matrix4().makeRotationZ(tilt)).multiply(new T.Matrix4().makeRotationY(e > 0 ? 0 : Math.PI))); f.receiveShadow = true; m.add(f); } };
    hang('crane_letters_', letters, 2.75, 1.12, -11.6, 3.72, .9, .08); const [a, b, d] = [6, 7, 10].map(n => Math.min(n, 11)); hang('crane_model_', panel, 2.75, 2.3, U(a) + 1.55, low(20) + .95, .1); hang('crane_panel_', plain, 2.75, 2.3, U(b) + 1.55, low(24) + 1, .1); hang('crane_white_', pale, 3.8, 1.35, c.jib - 4.4, low(c.jib) + .75, .1); hang('crane_maker_', maker, .3, 1.5, 2.03, 1.68, 2.034); void d;
  });
}
// Crowns in trees.dat that stood in the old lots, beside the platform or in
// front of the station’s west windows. The December 2026 photographs show
// clear sky or an open wall at every one.
export const siteCleared = (x, z) => inSite(x, z) || x === 53.1 && z === -875.8 || x === 100.7 && z === -962.4 || x === 123.2 && z === -911.4 || x === 125.4 && z === -906.3 || x === .8 && z === -873.8 || Math.hypot(x + 18.1, z + 869) < .3;
// Walking over a pile: strips side by side along Depot, each following the
// mesh to a few centimeters and bending only where the pile does.
// They overlap, or a walker could drop through a seam once walk.js rounds them.
const STRIP = .5, OVERLAP = .06, STEP = .25, SMOOTH = .08;
function heapWalk(W, pile) {
  const P = heapCorners(W, pile), [[u, w], rx, rz] = pile, faces = [], out = [];
  for (let i = 0; i < ROUND; i++) for (let j = 0; j < RINGS; j++) for (const t of j ? [[P(i, j + 1), P(i, j), P(i + 1, j)], [P(i, j + 1), P(i + 1, j), P(i + 1, j + 1)]] : [[P(i, 1), P(i, 0), P(i + 1, 1)]]) faces.push(t);
  const top = (x, z) => { let best; for (const [a, b, c] of faces) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, r = 1 - p - q; if (Math.min(p, q, r) < -1e-6) continue; const y = p * a[1] + q * b[1] + r * c[1]; if (best === undefined || y > best) best = y; } return best; };
  const bends = (R, a, b) => { let far = SMOOTH, k = 0; for (let i = a + 1; i < b; i++) { const e = Math.abs(R[i][1] - R[a][1] - (R[b][1] - R[a][1]) * (i - a) / (b - a)); if (e > far) { far = e; k = i; } } return k ? [...bends(R, a, k), ...bends(R, k, b).slice(1)] : [R[a], R[b]]; };
  // The lobes reach a quarter past the radii.
  for (let v = w - rz * 1.25; v <= w + rz * 1.25; v += STRIP) {
    let run = []; const end = () => { if (run.length > 1) { const R = bends(run, 0, run.length - 1); for (let i = 1; i < R.length; i++) out.push([...R[i - 1], ...R[i], STRIP + OVERLAP]); } run = []; };
    for (let a = u - rx * 1.25; a <= u + rx * 1.25; a += STEP) { const [x, z] = M(a, v), y = top(x, z); if (y === undefined) end(); else run.push([x, y, z]); }
    end();
  }
  return out;
}
// The outline of each separate thing in plant() between shin and head height,
// and how high it stands there: { top, ring }. Found on a grid of 10 cm cells.
const CELL = .1, SHIN = .15, HEAD = 1.9, SLIGHT = 3;
export function plantOutlines(W) {
  const g = new Geo(); plant(g, W); const P = g.p, cells = new Map(), key = (i, j) => i * 65536 + j;
  for (let t = 0; t < P.length; t += 9) {
    const [a, b, c] = [0, 3, 6].map(k => [P[t + k], P[t + k + 1], P[t + k + 2]]), n = Math.max(1, Math.ceil(Math.max(Math.hypot(...a.map((v, k) => v - b[k])), Math.hypot(...b.map((v, k) => v - c[k])), Math.hypot(...c.map((v, k) => v - a[k]))) / (CELL * .7)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const [x, y, z] = a.map((v, k) => (v * (n - i - j) + b[k] * i + c[k] * j) / n), h = y - W.groundAt(x, z); if (h < SHIN || h > HEAD) continue;
      const k = key(Math.floor(x / CELL) + 32768, Math.floor(z / CELL) + 32768); cells.set(k, Math.max(h, cells.get(k) ?? 0));
    }
  }
  const things = [];
  for (const start of [...cells.keys()]) {
    if (!cells.has(start)) continue;
    const queue = [start], found = []; let top = cells.get(start); cells.delete(start);
    while (queue.length) { const k = queue.pop(), i = Math.floor(k / 65536), j = k % 65536; found.push([(i - 32768) * CELL, (j - 32768) * CELL]); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = key(i + a, j + b); if (!cells.has(q)) continue; top = Math.max(top, cells.get(q)); cells.delete(q); queue.push(q); } }
    if (found.length < SLIGHT) continue;
    things.push({ top, ring: hull(found.flatMap(([x, z]) => [[x, z], [x + CELL, z], [x, z + CELL], [x + CELL, z + CELL]])) });
  }
  return things;
}
// Convex, without the corners that stand out less than a cell.
function hull(points) {
  const Q = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const o = []; for (const p of L) { while (o.length > 1 && cross(o.at(-2), o.at(-1), p) <= 1e-9) o.pop(); o.push(p); } o.pop(); return o; };
  const ring = [...half(Q), ...half([...Q].reverse())];
  for (;;) { let least = CELL * .7, at = -1; for (let i = 0; i < ring.length && ring.length > 4; i++) { const a = ring.at(i - 1), b = ring[i], c = ring[(i + 1) % ring.length], d = Math.abs(cross(a, b, c)) / Math.hypot(c[0] - a[0], c[1] - a[1]); if (d < least) { least = d; at = i; } } if (at < 0) return ring; ring.splice(at, 1); }
}
// The narrowest rectangle round a ring, as a strip to walk on.
function strip(ring, y) {
  let best; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], u = ring.map(p => p[0] * d[0] + p[1] * d[1]), v = ring.map(p => p[1] * d[0] - p[0] * d[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], size = (u1 - u0) * (v1 - v0); if (!best || size < best.size) best = { size, d, u0, u1, v0, v1 }; }
  // A strip already reaches 35 cm past its ends, so hold them back.
  const { d, u0, u1, v0, v1 } = best, long = u1 - u0 > v1 - v0, [p0, p1, q] = long ? [u0, u1, (v0 + v1) / 2] : [v0, v1, (u0 + u1) / 2], back = Math.min(.35, (p1 - p0) / 2 - .05), at = p => long ? [p * d[0] - q * d[1], p * d[1] + q * d[0]] : [q * d[0] - p * d[1], q * d[1] + p * d[0]], [a, b] = [at(p0 + back), at(p1 - back)];
  return [a[0], y, a[1], b[0], y, b[1], long ? v1 - v0 : u1 - u0];
}
// What people walk over: the piles, the crane slabs and whatever is low enough
// to step onto. What stops them: the closure, the masts and everything taller.
const STEP_UP = 1;
export function depotSiteWalk(W) {
  const decks = HEAPS.flatMap(pile => heapWalk(W, pile)), walls = closureWalls(W), fence = (ring, foot, h) => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; walls.push([...a, ...b, foot, h]); });
  for (const { top, ring } of plantOutlines(W)) { const x = ring.reduce((s, p) => s + p[0], 0) / ring.length, z = ring.reduce((s, p) => s + p[1], 0) / ring.length, y = W.groundAt(x, z); if (top <= STEP_UP) decks.push(strip(ring, y + top)); else fence(ring, y, top); }
  for (const { at: [x, z], aim } of CRANES) {
    const y = W.groundAt(x, z) + BASE.top, r = BASE.wide / 2, m = BASE.mast + .1, t = Math.atan2(-aim[1], aim[0]), c = Math.cos(t), s = Math.sin(t);
    decks.push([x - r + .35, y, z, x + r - .35, y, z, BASE.wide]); fence([[-m, -m], [m, -m], [m, m], [-m, m]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]), y, 3);
  }
  return [decks, walls];
}
