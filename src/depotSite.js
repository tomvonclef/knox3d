// The building site south of West Depot as it stood in December 2026: two
// tower cranes, water-filled barriers, bannered fence, drill rig and plant.
// This is temporary. Remove depotSite() from landmarks.js, with the walls
// from depotSiteWalk(), when the flats are finished. Crane positions are
// triangulated from the owner's December 28 photographs. Plant inside the
// fence is placed from a single view and is approximate.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lamplit, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';
import { HAUL, SITE, cornerPoint as A, inSite, millPoint as M, toCorner, toMill } from './depotPlan.js';

const ORANGE = '#cc5524', RED = '#8e1f22', BLUE = '#1d3365', YELLOW = '#c39320';
// Outer edge of the closure: along Depot, round the corner and down
// Central to the gate, then on to the railroad.
export const LINES = { depot: [M(5.1, -11.35), M(140.4, -11.7)], corner: [A(-26, -20.3), A(-14.9, -16.75)], central: [A(-14.5, -15.6), A(-14.95, 16)], tracks: [A(-14.95, 22.4), A(-15.4, 34.5)] };
// Fence without barriers, from the last block to the railroad and along it.
const RAIL = [A(-15.5, 35), A(-21.2, 49), A(-66, 47.6)];
export const CRANES = [{ at: [125, -947.5], slew: 59.1, aim: [-.438, .899], jib: 36.5, trolley: 33.5, drop: 18.4 }, { at: [65.6, -899.7], slew: 61.1, aim: [-.987, .162], jib: 35, trolley: 24.3, drop: 20.1 }];
// Two openings in the barriers along Depot, closed by mesh gates, and the
// stretches of the fence behind that carry a printed banner. All are u.
export const GAPS = [[67.5, 70.8], [87.4, 95.2]];
const FENCE = [[4.6, 19.4], [19.4, 33.1, 1], [33.5, 66.9, 1], [66.9, 68.5], [68.5, 71.8], [71.8, 85.6, 1], [85.6, 89.5], [97.8, 140.4, 1]];
const steel = (g, c = '#8d9092') => g.set(c, .45, .6);
const facing = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const along = ([a, b], d) => { const t = d / length(a, b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

// Low sloping sides, upright top and two fork slots through each section.
function barrier(g, r) {
  const L = 1.82, side = [[-.3, 0], [.3, 0], [.3, .13], [.13, .5], [.11, 1], [-.11, 1], [-.13, .5], [-.3, .13]];
  g.set(shade(ORANGE, .88 + r() * .24), .62); g.push(-L / 2, 0, 0, 0, Math.PI / 2); solid(g, poly(side), 0, L); g.pop();
  g.set('#4a1c10', .8); for (const e of [-1, 1]) for (const x of [-.4, .4]) g.box(x, .68, e * .122, .34, .1, .012);
  g.set(shade(ORANGE, .72), .7); for (const e of [-1, 1]) { g.box(0, .22, e * .262, .46, .16, .05); for (const x of [-.78, .78]) g.box(x, .52, e * .15, .06, .86, .05); }
  g.set('#7a3318', .8); for (const e of [-1, 1]) g.box(0, .36, e * .215, .3, .075, .012);
  g.set(ORANGE, .62).cyl(L / 2 + .02, .5, 0, .06, .94, 8);
}
function panel(g, L, h, wire) {
  steel(g); for (const x of [0, L]) g.cyl(x, h / 2, 0, .022, h, 6); for (const y of [.08, h - .03]) g.cyl(L / 2, y, 0, .02, L, 6, 1, 0, 0, Math.PI / 2);
  if (!wire) return; steel(g, '#7d8183'); const s = .16;
  for (let c = -h; c < L; c += s) { const p = Math.max(0, c), q = Math.min(L, c + h); if (q - p > .02) g.bar([p, p - c, 0], [q, q - c, 0], .0035, 3, 1, true).bar([L - p, p - c, 0], [L - q, q - c, 0], .0035, 3, 1, true); }
}

// Everything that closes the site off, once for the mesh and the walkers.
// blocks: [middle, turn, run], fences: [name, from, to, banner, side they
// stand on], leaves: [from, to] of single mesh panels.
const layout = (() => {
  const blocks = [], fences = []; let run = 0;
  for (const [name, line] of Object.entries(LINES)) {
    const [a, b] = line, L = length(a, b), turn = facing(a, b), n = Math.floor(L / 1.88); run++;
    for (let i = 0; i < n; i++) { const p = along(line, (i + .5) * L / n), u = toMill(...p)[0]; if (name === 'depot' && GAPS.some(q => u > q[0] - .5 && u < q[1] + .8)) { run++; continue; } blocks.push([p, turn, run]); }
    if (name === 'depot') for (const [u0, u1, banner] of FENCE) fences.push([name, M(u0, -11.4), M(u1, -11.4), banner, 1]);
    else if (name === 'tracks') { const c = along(line, 2.9); fences.push([name, a, c, 0, 1], [name, c, b, 1, 1]); }
    else if (name === 'central') { const c = along(line, 25.2); fences.push([name, a, c, 1, 1], [name, c, b, 0, 1]); }
    else fences.push([name, a, b, 0, 1]);
  }
  // The last block turns in toward the curb, and the fence behind it
  // runs back to the station's iron railing.
  blocks.push([M(4.7, -12.2), facing(M(5.02, -11.4), M(4.38, -13)), 0]);
  // The contractor's gravel yard across Ogden has its own banner.
  fences.push(['rail', RAIL[0], RAIL[1], 0, 1], ['yard', RAIL[2], RAIL[1], 1, -1], ['yard', M(102.95, 31), M(102.95, 12.2), 1, 1]);
  const chain = P => P.slice(1).map((q, i) => [P[i], q]);
  // Gate leaves on Central stand open, swung in beside the haul road.
  const leaves = [...chain([M(102.3, 11.9), M(102.3, 9.3), M(103.6, 6.9), M(105.6, 4.1), M(105.9, .6)]), ...chain([M(4.5, -12.05), M(5.3, -15.4), M(6.2, -18.7)]), [M(89.5, -12), M(91.2, -14.6)], [[162.84, -959.95], [160.19, -958.82]], [[158.35, -965.1], [156.6, -963.2]]];
  return { blocks, fences, leaves };
})();
// A fence stands .62 m behind the line of its barriers.
const setBack = (a, b, s) => { const turn = facing(a, b); return [Math.sin(turn) * -.62 * s, Math.cos(turn) * -.62 * s]; };

function closure(g, W, faces) {
  const r = rng(1228);
  for (const [[x, z], turn, run] of layout.blocks) { const t = turn + (run ? (r() - .5) * .03 : 0); g.push(x, W.walkAt(x, z), z, 0, t); barrier(g, r); g.pop(); }
  for (const [name, a, b, banner, s] of layout.fences) {
    const L = length(a, b), turn = facing(a, b), m = Math.max(1, Math.round(L / 3.05)), w = L / m, off = setBack(a, b, s);
    for (let i = 0; i < m; i++) { const [x, z] = along([a, b], i * w); g.push(x - off[0], W.walkAt(x, z) + .02, z - off[1], 0, turn); panel(g, w, 2.45, !banner); g.pop(); if (banner) faces.push([name, i, w, [a, b], off, 1, turn]); }
  }
  for (const [a, b] of layout.leaves) { g.push(a[0], W.walkAt(...a), a[1], 0, facing(a, b)); panel(g, length(a, b), 2.4, true); g.pop(); }
}

function crane(g, W, { at: [x, z], slew, aim, jib, trolley: t, drop }) {
  const y = W.groundAt(x, z), red = (k = 1) => g.set(shade(RED, k), .55, .15), turn = Math.atan2(-aim[1], aim[0]);
  g.set('#8b877e', .9, 0, 0, 15).box(x, y + .35, z, 6.2, .9, 6.2);
  red(); g.truss(y + .7, slew - 1.2, 1.55, 1.55, 4, Math.round((slew - y) / 2.95), .085, x, z, Math.PI / 4 + turn);
  // Ladder flights with a grated landing every other bay.
  for (let h = y + 6, i = 0; h < slew - 3; h += 5.9, i++) { steel(g, '#75797b').box(x + .25, h, z, 1.7, .05, 1); for (const e of [-.18, .18]) g.bar([x - .5 + e, h - 5.7, z + (i % 2 ? .5 : -.5)], [x - .3 + e, h, z + (i % 2 ? -.4 : .4)], .02, 4); }
  g.push(x, slew, z, 0, turn);
  red(.9).cyl(0, -.7, 0, 1.3, 1, 14, 1.1).box(0, .1, 0, 2.5, .8, 2.3); red().box(.1, 1.3, 0, 1.5, 2, 1.3);
  g.bar([-1.2, .5, -.8], [.5, 5.4, 0], .16, 4).bar([-1.2, .5, .8], [.5, 5.4, 0], .16, 4).bar([1.3, 2.4, -.6], [.5, 5.4, 0], .14, 4).bar([1.3, 2.4, .6], [.5, 5.4, 0], .14, 4);
  // Cab under the jib on the near side.
  g.set('#d3d5d2', .5, .1).box(1.5, .75, 1.75, 1.9, 2.1, 1.3); g.set('#1b262b', .08, .6).box(2.12, .85, 1.75, .8, 1.7, 1.34).box(1.5, .95, 2.42, 1.4, 1.2, .02);
  steel(g, '#5e6163').box(-.6, .15, -1.9, 2.6, .1, 1.3).box(-.6, 1.1, -2.5, 2.6, .05, .05);
  // Triangular jib: two lower chords, one above, and zigzag webs.
  const bays = Math.round(jib / 1.9), u = i => 1.2 + (jib - 1.2) * i / bays, H = i => i > bays - 2 ? .7 : 1.75;
  red(); for (const e of [-.62, .62]) g.bar([1.2, 2.2, e], [jib, 2.2, e], .09, 4); g.bar([1.2, 4.6, 0], [u(2), 3.95, 0], .1, 4).bar([u(2), 3.95, 0], [jib - 1.6, 3.95, 0], .09, 4).bar([jib - 1.6, 3.95, 0], [jib, 2.9, 0], .08, 4);
  for (let i = 0; i < bays; i++) { const m = (u(i) + u(i + 1)) / 2; for (const e of [-.62, .62]) g.bar([u(i), 2.2, e], [m, 2.2 + H(i), 0], .045, 4, 1, true).bar([m, 2.2 + H(i), 0], [u(i + 1), 2.2, e], .045, 4, 1, true); g.bar([u(i), 2.2, i % 2 ? .62 : -.62], [u(i + 1), 2.2, i % 2 ? -.62 : .62], .035, 4, 1, true); }
  for (const p of [jib * .42, jib * .54]) red(.85).box(p, 3.2, .36, 2.5, 1.25, .04);
  // Counter-jib, winch and slab weights.
  red(); for (const e of [-.75, .75]) g.bar([-1, 2.2, e], [-14.2, 2.2, e], .16, 4); g.bar([.5, 5.4, 0], [-8, 3.5, 0], .13, 4).bar([-8, 3.5, 0], [-13.6, 3.4, 0], .13, 4).box(-11.6, 2.9, 0, 4.4, 1.3, 1.3);
  red(.95).box(-11.7, .75, 0, 3.1, 2.9, 1.1); steel(g, '#6f7375').box(-6, 2.32, 0, 9, .06, 1.6); for (const e of [-.85, .85]) for (const h of [2.85, 3.35]) g.box(-6, h, e, 9, .04, .04);
  g.set('#3c4042', .6, .3).cyl(-4.4, 2.8, 0, .42, 1.1, 12, 1, Math.PI / 2);
  // Trolley, falls and hook block.
  const low = 1.95 - drop; red().box(t, 1.95, 0, 1.4, .3, 1.5); g.set('#26282a', .6); for (const e of [-.35, .35]) g.bar([t + e, 1.8, 0], [t + e, low + .4, 0], .018, 4); red().box(t, low, 0, .95, .9, .35); g.set('#26282a', .6).tor(t, low - .7, 0, .16, .05, 5, 10, 0).bar([t, low - .8, 0], [t, low - 7.6, 0], .03, 4);
  g.pop();
  return { x, z, y: slew, turn };
}

function digger(g, x, y, z, turn, s = 1, lift = .3) {
  g.push(x, y, z, 0, turn, 0, s); g.set('#25272a', .85, .1); for (const e of [-1, 1]) { g.box(0, .42, e * 1.05, 3.4, .74, .55); for (const c of [-1.7, 1.7]) g.cyl(c, .42, e * 1.05, .37, .55, 12, 1, Math.PI / 2); }
  g.set(YELLOW, .5, .1).box(-.5, 1.6, 0, 2.6, 1, 2.3).box(-1.6, 1.75, 0, .7, 1.2, 2.3); g.set('#17191b', .6).box(-.2, .98, 0, 1.6, .3, 1.6); g.set('#1d272c', .1, .5).box(.55, 2.2, .68, 1.4, 1.5, .9); g.set(YELLOW, .5, .1).box(.5, 3, .68, 1.5, .1, .95);
  const a = [.7, 1.9, -.35], b = [3.3, 4.2 + lift, -.35], c = [5.1, 1.9 + lift, -.35]; g.bar(a, b, .22, 4).bar(b, c, .17, 4); steel(g).bar([1, 1.7, -.35], [2.4, 3.4 + lift, -.35], .07, 6); g.set('#3b3630', .8).box(5.1, 1.5 + lift, -.35, .8, .8, .95, 0, 0, .4); g.pop();
}
function rig(g, x, y, z, turn, s = 1) {
  g.push(x, y, z, 0, turn, 0, s); g.set('#25272a', .85, .1); for (const e of [-1, 1]) g.box(0, .5, e * 1.5, 5, .95, .8); g.set('#24457e', .5, .1).box(-.7, 1.9, 0, 5.4, 1.8, 2.9); g.set('#1d272c', .1, .5).box(1.6, 2.6, 1, 1.4, 1.7, 1);
  g.set(YELLOW, .5, .1).box(3, 10.8, 0, .85, 20, .85); g.set(shade(YELLOW, .8), .55, .1).box(3.6, 9.3, 0, .35, 17, .4); g.truss(2.4, 18.6, .5, .5, 4, 9, .035, 2.1, 0); g.set('#2f3336', .7, .2).box(3.2, 21, 0, 1.7, .5, .7).cyl(3.9, 9, 0, .3, 12, 10).bar([.4, 3, 0], [2.7, 10, 0], .13, 6); g.pop();
}

// Telehandler: long boom lying over four big wheels, cab at one side.
function handler(g, x, y, z, turn, c, s = 1) {
  g.push(x, y, z, 0, turn, 0, s); for (const a of [-1.45, 1.45]) for (const e of [-.95, .95]) { g.set('#1b1c1d', .9).cyl(a, .58, e, .58, .4, 16, 1, Math.PI / 2); g.set(shade(c, .9), .5, .1).cyl(a, .58, e * 1.1, .27, .36, 10, 1, Math.PI / 2); }
  g.set(c, .5, .1).box(0, 1, 0, 4, .75, 1.2).box(-.2, 1.25, .75, 1.7, .9, .6).box(-1.9, 1.65, 0, .7, .7, 1.1); g.bar([-2.4, 2, -.1], [3.1, 1.55, -.1], .24, 4); g.set(shade(c, .85), .5, .1).bar([3, 1.56, -.1], [4, 1.45, -.1], .19, 4); g.set('#17191b', .6).box(.1, 2.1, .72, 1.35, 1.35, .75); g.set(c, .5, .1).box(.1, 2.82, .72, 1.45, .08, .85); steel(g, '#4a4d4f').box(4.1, .85, 0, .1, 1.1, 1.3).box(4.6, .35, -.35, 1.1, .06, .12).box(4.6, .35, .35, 1.1, .06, .12); g.pop();
}
// Spoil: a lumpy cone on a fine mesh, its colour varied point by point.
function heap(g, W, [u, w], rx, rz, h, c, seed) {
  const n = 30, m = 12, P = (i, j) => { const a = i / n * Math.PI * 2, k = j / m, q = k * (1 + .16 * Math.sin(a * 2 + seed) + .09 * Math.sin(a * 5 + seed * 3)), [x, z] = M(u + Math.cos(a) * q * rx, w + Math.sin(a) * q * rz); return [x, W.groundAt(x, z) + .06 + h * Math.max(0, (1 - k ** 1.15) + (noise(x * 1.7, z * 1.7) - .5) * .28 * (1 - k)), z]; };
  g.set(c, .98, 0, 0, 36); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (j) tint(g, x => .72 + .5 * x, P(i, j + 1), P(i, j), P(i + 1, j), P(i + 1, j + 1)); else g.tri(P(i, 1), P(i, 0), P(i + 1, 1));
}
const sheet3 = (g, x, y, z, turn, l, h, w, c) => { g.push(x, y, z, 0, turn); g.set(c, .7, .2).box(0, h / 2 + .1, 0, l, h, w); for (let i = 0; i < l * 3.4; i++) for (const e of [-1, 1]) g.set(shade(c, i % 2 ? .82 : 1.06), .7, .2).box(-l / 2 + (i + .5) / 3.4, h / 2 + .1, e * (w / 2 + .012), .15, h - .25, .03); g.pop(); };

function plant(g, W) {
  const r = rng(77), Y = (x, z) => W.groundAt(x, z) + .1, ALONG = -facing([90.2, -962.4], [126.8, -991.6]), D = 37.8 * Math.PI / 180, at = (u, w) => { const [x, z] = M(u, w); return [x, Y(x, z), z]; };
  // Beside the haul road on Central: red clay, then a darker pile beyond.
  heap(g, W, [140.6, -47.6], 3.2, 2.9, 1.65, '#6b4428', 1); heap(g, W, [128.5, -48.6], 3, 2.2, 1.2, '#473a30', 4); heap(g, W, [34, -33], 3.4, 2.6, 1.3, '#6a4a31', 7); heap(g, W, [101, -30], 4, 3, 1.4, '#6d4b31', 9);
  rig(g, 130.3, Y(130.3, -927), -927, 2.39, .61); digger(g, 137.8, Y(137.8, -957.1), -957.1, -1.15, .8, .2); digger(g, 157.5, Y(157.5, -944.5), -944.5, 2.6, .85, .2); digger(g, 143.5, Y(143.5, -934.5), -934.5, 1.9, .9, .3); { const p = at(93, -28); digger(g, ...p, 2.6, .8, -1); } { const p = at(38, -40); digger(g, ...p, 2.9, .9, .1); }
  handler(g, 134.6, Y(134.6, -923.9), -923.9, 2.4, '#b98d1f', .95); handler(g, 120.3, Y(120.3, -917.5), -917.5, 2.3, '#1f7a58', 1.1);
  // Two big compressors on trailers just inside the Central fence.
  for (const [s, t] of [[-18.2, 25.6], [-18.2, 31.2]]) { const [x, z] = A(s, t), y = Y(x, z); g.push(x, y, z, 0, 38.2 * Math.PI / 180 + Math.PI / 2, 0, .82); g.set('#2b2e30', .8, .1).box(0, .62, 0, 5.4, .55, 1.95); g.set('#c28e1c', .5, .1).box(.75, 1.32, 0, 3.9, .95, 2); g.set('#303436', .7, .1).box(-1.95, 1.32, 0, 1.5, .95, 2.01).box(0, 2, 0, 5.45, .45, 1.9); g.set('#1c1e20', .8); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) g.box(1.35, .96 + i * .09, e * 1.005, 1.05, .035, .01); for (const e of [-1, 1]) { g.set('#23282c', .6).box(-.5, 1.35, e * 1.01, 1.1, .5, .012); g.set('#d9dbda', .6).box(-.5, 1.42, e * 1.018, .72, .1, .006).box(-.5, 1.28, e * 1.018, .72, .04, .006); g.set('#2f78a0', .6).box(.18, 1.35, e * 1.012, .16, .6, .01).cyl(-1.95, 1.5, e * 1.01, .24, .02, 18, 1, Math.PI / 2); g.set('#8b2620', .5); for (let i = 0; i < 5; i++) g.box(-2 + i * .95, .88, e * .99, .45, .05, .01); g.set('#17191a', .9); for (const a of [-.5, .5]) g.cyl(a, .38, e * .85, .38, .25, 14, 1, Math.PI / 2); } g.set('#1f2224', .8, .1).bar([-2.7, .5, -.6], [-4.1, .45, 0], .05, 4).bar([-2.7, .5, .6], [-4.1, .45, 0], .05, 4).cyl(-3.9, .32, 0, .04, .64, 6); g.pop(); }
  // Water tote on blocks, plywood boxes, a maroon skip, white pipe, forms.
  { const [x, z] = [155.3, -963.5], y = Y(x, z); g.push(x, y, z, 0, D); g.set('#6a675f', .95, 0, 0, 15).box(-.35, .2, 0, .3, .4, .9).box(.35, .2, 0, .3, .4, .9); g.set('#26292b', .7).box(0, .47, 0, 1.2, .12, 1.02); g.set('#c4b98f', .55).box(0, 1.02, 0, 1.12, .95, .95); steel(g, '#8d8f8c'); for (let i = 0; i < 8; i++) for (const e of [-1, 1]) g.cyl(-.56 + i * .16, 1.03, e * .5, .011, 1, 5).cyl(e * .59, 1.03, -.48 + i * .137, .011, 1, 5); for (let k = 0; k < 5; k++) { for (const e of [-1, 1]) g.box(0, .55 + k * .24, e * .5, 1.18, .02, .02).box(e * .59, .55 + k * .24, 0, .02, .02, 1); } g.pop(); }
  { const [x, z] = [151.9, -960.6], y = Y(x, z); g.push(x, y, z, 0, D); g.set('#b6b8b5', .6).box(0, .45, 0, 1.3, .75, .9); g.set('#2a2c2d', .8).box(0, .06, 0, 1.4, .1, 1); g.pop(); }
  for (const [x, z, l, h, d, c] of [[146.6, -958.6, 2.3, 1.7, 1.2, '#93703f'], [147.1, -960.9, 1.4, 1.75, .12, '#8b6a3c'], [148, -962.6, 2, 1.25, 1.6, '#4a1d1c'], [144.5, -957.2, 2, 1.5, 1.2, '#93703f']]) { g.push(x, Y(x, z), z, 0, D + Math.PI / 2); g.set(c, .85, 0, 0, 0).box(0, h / 2, 0, l, h, d); g.set(shade(c, .8), .85).box(0, h - .025, 0, l + .06, .08, d + .06); g.pop(); }
  { const [x, z] = [146.6, -961.8], y = Y(x, z); g.push(x, y + .3, z, 0, D + .5); g.set('#d8d9d6', .45).cyl(0, 0, 0, .2, 2.2, 16, 1, 0, 0, Math.PI / 2, true); g.set('#8f9290', .6).tor(1.1, 0, 0, .2, .025, 5, 16, 0, Math.PI / 2); g.pop(); }
  // Stacked steel-edged forms and masonry along the corner of Depot.
  for (const [u, w, l, n] of [[148.6, -43.4, 2.4, 4], [148.4, -40.4, 2.4, 6], [148.5, -37.4, 2.4, 8], [148.6, -33.8, 2.4, 8], [148.8, -30, 2.4, 6]]) { const [x, y, z] = at(u, w); g.push(x, y, z, 0, D + Math.PI / 2); for (let i = 0; i < n; i++) g.set(shade('#8b887d', .82 + r() * .3), .85).box((r() - .5) * .12, .1 + i * .19, (r() - .5) * .08, l, .15, 1.15).set('#5e574a', .95, 0, 0, 3).box(-.7, .01 + i * .19, 0, .09, .05, 1.1).box(.7, .01 + i * .19, 0, .09, .05, 1.1); g.pop(); }
  for (const [u, w] of [[147.2, -44.9], [146.3, -43.6]]) { const [x, y, z] = at(u, w); g.set('#918d80', .95, 0, 0, 15); for (let i = 0; i < 8; i++) g.box(x + (i % 2) * .42, y + .1 + (i >> 2) * .21, z + (i >> 1 & 1) * .22, .4, .19, .2, 0, D); }
  // Pink survey stakes joined by striped tape, and delineator posts.
  const stakes = [[151.6, -47.6], [141.4, -44.5], [144.5, -41.6], [146.8, -37]].map(p => at(...p)); g.set('#c9485f', .7); for (const [x, y, z] of stakes) g.box(x, y + .9, z, .06, 1.8, .06); for (let i = 1; i < 4; i++) { const [a, b] = [stakes[i - 1], stakes[i]]; for (let k = 0; k < 12; k++) { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 1.62 - .9 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; g.set(k % 2 ? '#d9d5cc' : '#c8421e', .7).bar(p(k / 12), p((k + 1) / 12), .022, 4, 1, true); } }
  for (const [x, z] of [[154.4, -961.4], [154.2, -962], [148.7, -961.1], [148.5, -960.4]]) { const y = Y(x, z); g.set('#17191a', .9).box(x, y + .04, z, .4, .08, .4).set('#cf4420', .6).cyl(x, y + .58, z, .055, 1.05, 10, .8).set('#dedcd4', .5).cyl(x, y + .75, z, .056, .1, 10).cyl(x, y + .93, z, .054, .1, 10); }
  // Pipe, cream and blue boxes, the settling tank, rebar cages, timber.
  { const [x, z] = [140, -932.5], y = Y(x, z); g.push(x, y, z, 0, D - .25); for (const [i, k] of [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2]]) g.set(shade('#6d5846', .8 + r() * .5), .85).cyl(0, .16 + k * .26, (i - 2) * .31, .15, 6, 10, 1, 0, 0, Math.PI / 2); g.pop(); }
  { const [x, y, z] = at(118, 27.2); sheet3(g, x, y, z, D, 6.1, 2.5, 2.45, '#b3a988'); g.push(x, y, z, 0, D); g.set('#1d2a55', .6); for (const [a, h, w, t] of [[.5, 1.5, .1, -.28], [.86, 1.5, .1, .28], [.68, 1.35, .3, 0], [1.25, 1.5, .1, 0], [1.75, 1.5, .1, 0], [1.5, 1.5, .45, 0]]) g.box(a, h, 1.27, w, t || w === .1 ? 1.1 : .1, .015, 0, 0, t); g.pop(); }
  sheet3(g, 126, Y(126, -913.5), -913.5, ALONG + 1.2, 6, 2.5, 2.4, '#a69c86'); { const [x, y, z] = at(72.3, -18.6); sheet3(g, x, y, z, D, 6, 2.5, 2.4, '#27558a'); }
  { const [x, y, z] = at(100.4, -15); sheet3(g, x, y, z, D, 6, 2.5, 2.4, '#a89f7c'); g.push(x, y, z, 0, D); g.set('#17181a', .9).box(-3.005, 1.35, 0, .02, 2.3, 2.2); g.set('#a89f7c', .7, .2).box(-3.5, 1.35, 1.2, 1.05, 2.4, .05).box(-3.4, 1.35, -1.25, .9, 2.4, .05, 0, .5); g.set('#5f8f3f', .7).box(-2.98, .75, .3, .05, .5, .6); g.pop(); const [a, b, c] = at(94, -13.2); for (let i = 0; i < 9; i++) g.set(shade('#b9b7ae', .8 + r() * .3), .95).box(a + (r() - .5) * 1.6, b + .1 + (i > 5 ? .16 : 0), c + (r() - .5) * .8, .6, .17, .36, 0, r() * 3); }
  { const x = 95.3, z = -951.6, y = Y(x, z); g.push(x, y, z, 0, .93, 0, .64); steel(g, '#8a877c'); for (const a of [-2.7, 2.7]) for (const b of [-1.2, 1.2]) g.box(a, 1.6, b, .2, 3.2, .2); g.set('#a9a285', .6, .15).box(0, 4.7, 0, 7.4, 1.7, 2.9); for (const e of [-1, 1]) g.quad([-3.7 * e, 3.85, 1.45 * e], [3.7 * e, 3.85, 1.45 * e], [2.2 * e, 2.6, .5 * e], [-2.2 * e, 2.6, .5 * e]).quad([-3.7 * e, 5.55, 1.45 * e], [3.7 * e, 5.55, 1.45 * e], [3 * e, 6, .7 * e], [-3 * e, 6, .7 * e]); g.box(0, 5.98, 0, 6, .05, 1.4).box(-1.4, 6.1, 0, .9, .2, .8).box(1.6, 6.1, 0, .9, .2, .8); for (const a of [-1.2, 1.2]) g.box(a, 4.2, 0, .22, 2.4, 3); g.pop(); }
  const cage = (u, w, L, turn, k) => { const [x, y, z] = at(u, w); g.push(x, y + .45 + k * .8, z, 0, turn); g.set(shade('#4a3328', .8 + r() * .4), .85, .3); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.bar([-L / 2, Math.sin(a) * .4, Math.cos(a) * .4], [L / 2, Math.sin(a) * .4, Math.cos(a) * .4], .016, 3, 1, true); } for (let i = 0; i <= L / .3; i++) g.tor(-L / 2 + i * .3, 0, 0, .4, .01, 3, 10, 0, Math.PI / 2, 0); g.pop(); };
  for (const [u, w, k] of [[76.5, -18.2, 0], [76.5, -19.1, 0], [76.5, -18.65, 1], [77, -20, 0]]) cage(u, w, 7, D, k); cage(110, -34, 6, D, 0); cage(110, -35, 6, D, 0);
  { const [x, y, z] = at(16.5, -23.4); g.push(x, y, z, 0, D); g.set('#c79a1d', .55, .1).box(0, .75, 0, 3, 1.3, 1.6); g.set('#8f7a4a', .9).box(-3, .55, .1, 1.9, 1.1, 1.3); g.pop(); } { const [x, y, z] = at(22, -24); g.push(x, y, z, 0, D); g.set('#a7834e', .9, 0, 0, 3).box(0, .5, 0, 6, 1, .12); g.pop(); } { const [x, y, z] = at(28.5, -26.5); g.push(x, y, z, 0, D); g.set('#2c5b45', .8).box(0, .7, 0, 2.6, 1.3, 1.6); g.pop(); }
  for (const [u, w] of [[60, -36], [94, -38]]) for (let i = 0; i < 14; i++) { const [x, y, z] = at(u, w); g.push(x, y, z, 0, D + .3); g.set(shade('#a8885a', .8 + r() * .4), .9, 0, 0, 3).box((r() - .5) * .2, .06 + (i / 5 | 0) * .13, (i % 5) * .32, 4.8, .11, .29); g.pop(); }
}

// One surface over the old lots: churned earth, stone at the gates and
// along the haul road. Colour follows the ground without seams.
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, h = z - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const tint = (g, tone, ...p) => { const n = g.c.length; g.quad(...p); for (let i = n; i < g.c.length; i += 3) { const k = tone(noise(g.p[i] * 1.3, g.p[i + 2] * 1.3)); g.c[i] *= k; g.c[i + 1] *= k; g.c[i + 2] *= k; } };
const haul = (u, w) => { let best = -9; for (let i = 1; i < HAUL.length; i++) { const [a, b, r0] = HAUL[i - 1], [c, d, r1] = HAUL[i], dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((u - a) * dx + (w - b) * dz) / (dx * dx + dz * dz))); best = Math.max(best, r0 + (r1 - r0) * t - Math.hypot(u - a - dx * t, w - b - dz * t)); } return best; };
function earth(g, W) {
  const { u0, w0, w1, end } = SITE, n = 98, m = 34, c = new T.Color(), DIRT = new T.Color('#5b5147'), WET = new T.Color('#3c3732'), CLAY = new T.Color('#6e5b49'), STONE = new T.Color('#8a8883'), high = (x, z) => Math.max(...[[0, 0], [.8, 0], [-.8, 0], [0, .8], [0, -.8]].map(([a, b]) => W.groundAt(x + a, z + b)));
  const at = (i, j) => { const w = w0 + (w1 - w0) * j / m, u = u0 + (end(w) - u0) * i / n, [x, z] = M(u, w), k = haul(u, w), edge = Math.min(1, Math.min(i, n - i) / 2, Math.min(j, m - j) / 2); return { u, w, p: [x, high(x, z) + .1 + edge * (k > 0 ? -.02 : .16 * (noise(x * .55, z * .55) - .45) + .05 * noise(x * 2, z * 2)), z] }; };
  g.set('#ffffff', .98, 0, 0, 36);
  const tone = v => { const [x, , z] = v.p, k = Math.max(0, Math.min(1, haul(v.u, v.w) + .5 + (noise(x * .9, z * .9) - .5) * 1.6)), q = noise(x * .21 + 7, z * .21), s = noise(x * 1.4, z * 1.4); c.copy(DIRT).lerp(WET, Math.max(0, Math.min(1, q * 2.2 - .75))).lerp(CLAY, Math.max(0, .75 - q * 2) * .8).multiplyScalar(.8 + s * .4); return c.lerp(STONE, k * .9); };
  const sheet = (n, m, at) => { const row = j => Array.from({ length: n + 1 }, (_, i) => at(i, j)); let a = row(0);
    for (let j = 1; j <= m; j++) { const b = row(j); for (let i = 0; i < n; i++) for (const t of (i + j) % 2 ? [[a[i], a[i + 1], b[i + 1]], [a[i], b[i + 1], b[i]]] : [[a[i], a[i + 1], b[i]], [a[i + 1], b[i + 1], b[i]]]) { const k = g.c.length; g.tri(...t.map(v => v.p)); t.forEach((v, q) => { const e = tone(v); g.c[k + q * 3] = e.r; g.c[k + q * 3 + 1] = e.g; g.c[k + q * 3 + 2] = e.b; }); } a = b; } };
  sheet(n, m, at);
  // Past the end of the platform the site runs on to the railroad.
  const N2 = 46, M2 = 9; sheet(N2, M2, (i, j) => { const w = w1 + (SITE.w2 - w1) * j / M2, u = SITE.u2 + (end(w) - SITE.u2) * i / N2, [x, z] = M(u, w), edge = Math.min(1, Math.min(i, N2 - i) / 2, Math.min(j, M2 - j) / 2); return { u, w, p: [x, high(x, z) + .1 + edge * .15 * noise(x * .55, z * .55), z] }; });
  // The yard at Ogden, between its walk, the painted corner and the garage.
  const grey = v => c.set('#77756f').multiplyScalar(.72 + .5 * noise(v[0] * 1.1, v[2] * 1.1)), Y0 = [102.55, 3.2], K = 14, N = 26, q0 = (i, j) => { const [x, z] = M(Y0[0] + (125.2 - Y0[0]) * i / K, Y0[1] + 39 * j / N); return [x, high(x, z) + .07, z]; };
  for (let j = 0; j < N; j++) for (let i = 0; i < K; i++) for (const t of [[q0(i, j), q0(i, j + 1), q0(i + 1, j + 1)], [q0(i, j), q0(i + 1, j + 1), q0(i + 1, j)]]) { const k = g.c.length; g.tri(...t); t.forEach((v, q) => { const e = grey(v); g.c[k + q * 3] = e.r; g.c[k + q * 3 + 1] = e.g; g.c[k + q * 3 + 2] = e.b; }); }
  // Loose stone where the trucks turn in from Central.
  const r = rng(8368); for (let i = 0; i < 4200; i++) { const u = 153 - 12 * r() * r(), w = -51.4 + (r() - .5) * (6.8 - (153 - u) * .3), [x, z] = M(u, w), y = W.groundAt(x, z) + .1, s = .025 + r() * r() * .075, t = r() * 6.283; if (toCorner(x, z)[0] > -17) continue; const q = [0, 2.1, 4.2].map(o => [x + Math.cos(t + o) * s, y, z + Math.sin(t + o) * s]), k = [x, y + s * 1.1, z]; g.set(shade('#85837e', .7 + r() * .6), .97); for (let o = 0; o < 3; o++) g.tri(q[(o + 1) % 3], q[o], k); }
}

export function depotSite(W, add) {
  const g = new Geo(), faces = []; earth(g, W); closure(g, W, faces); plant(g, W);
  const site = add(g, 0, 0, 0); site.name = 'depot_building_site'; site.material = lamplit();
  const cloth = paintSign(1320, 440, BLUE, p => { p.save(); p.translate(300, 0); p.strokeStyle = '#16264f'; p.lineWidth = 9; for (let i = -2; i < 7; i++) { p.globalAlpha = .55; p.beginPath(); p.moveTo(70 + i * 150, 0); p.bezierCurveTo(40 + i * 150, 140, 120 + i * 140, 300, 60 + i * 150, 440); p.stroke(); } p.globalAlpha = 1;
    p.fillStyle = '#dfe3ea'; p.font = '188px Georgia, "Times New Roman", serif'; p.fillText('A', 314, 160); p.fillText('H', 418, 160); p.strokeStyle = BLUE; p.lineWidth = 15; p.beginPath(); p.moveTo(240, 196); p.bezierCurveTo(320, 150, 390, 220, 496, 166); p.stroke(); p.strokeStyle = '#dfe3ea'; p.lineWidth = 7; p.beginPath(); p.moveTo(240, 198); p.bezierCurveTo(320, 152, 390, 222, 496, 168); p.stroke();
    p.font = '31px Georgia, serif'; p.fillText('CONSTRUCTION COMPANY', 360, 278, 400); p.font = '21px sans-serif'; p.fillText('BALTIMORE  ·  VIRGINIA BEACH', 360, 322, 330); p.font = '24px sans-serif'; p.fillText('www.ahccompany.com', 360, 366, 300); p.restore(); }, 0);
  // One printed cloth covers two panels where it can. All share a mesh.
  const p = [], n = [], uv = [], q = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  for (let j = 0; j < faces.length; j++) {
    const [name, i, w0, line, inward, s, turn] = faces[j], two = faces[j + 1]?.[0] === name && faces[j + 1][1] === i + 1; if (two) j++;
    const w = w0 * (two ? 2 : 1) - .02, out = turn + (name === 'yard' ? 0 : Math.PI), c = along(line, i * w0 + w / 2), y = W.walkAt(...c) + 1.38;
    // The cloth hangs in folds between its ties and bellies out below.
    const nu = two ? 26 : 13, nv = 6, fold = (u, v) => { const x = u * w, k = j * 1.7; return .035 + .035 * Math.sin(x * 2.1 + k + v * 2.4) * (.4 + v) + .022 * Math.sin(x * 5.3 + k * 2 - v * 5) + .06 * Math.sin(Math.PI * (1 - v)) * (.6 + .4 * Math.sin(x * .8 + k)); };
    const at = (u, v) => { const d = fold(u, v), h = 1e-3, sag = (v > .99 ? -.05 : 0) * Math.abs(Math.sin(u * w * 1.03)); q.set((u - .5) * w, (v - .5) * 1.95 + sag, d).applyAxisAngle(up, out); p.push(c[0] - inward[0] * s + q.x, y + q.y, c[1] - inward[1] * s + q.z); q.set(-(fold(u + h, v) - d) / h / w, -(fold(u, v + h) - d) / h / 1.95, 1).normalize().applyAxisAngle(up, out); n.push(q.x, q.y, q.z); uv.push(two ? u : .23 + u * .5, v); };
    for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) for (const [e, f] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) at((i + e) / nu, (k + f) / nv);
  }
  const sheet = new T.BufferGeometry(); for (const [k, d, m] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) sheet.setAttribute(k, new T.Float32BufferAttribute(d, m));
  const banners = new T.Mesh(sheet, cloth); banners.name = 'depot_site_banners'; banners.receiveShadow = true; site.add(banners);
  CRANES.forEach((c, i) => { const k = new Geo(); crane(k, W, c); const m = add(k, 0, 0, 0); m.name = 'depot_tower_crane_' + (i + 1); m.material = lamplit(); });
}
// Crowns in trees.dat that stood in the old lots, beside the platform or in
// front of the station’s west windows. The December 2026 photographs show
// clear sky or an open wall at every one.
export const siteCleared = (x, z) => inSite(x, z) || x === 53.1 && z === -875.8 || x === 100.7 && z === -962.4 || x === 123.2 && z === -911.4 || x === 125.4 && z === -906.3 || x === .8 && z === -873.8;
// What stops a walker: each unbroken run of barriers, every fence and leaf.
export function depotSiteWalk(W) {
  const wall = (a, b, h) => [...a, ...b, Math.min(...[0, .25, .5, .75, 1].map(t => W.walkAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))), h], runs = new Map();
  for (const [[x, z], turn, run] of layout.blocks) { const e = [Math.cos(turn) * .91, -Math.sin(turn) * .91], from = [x - e[0], z - e[1]], to = [x + e[0], z + e[1]]; if (runs.has(run)) runs.get(run)[1] = to; else runs.set(run, [from, to]); }
  const back = ([, a, b, , s]) => { const o = setBack(a, b, s); return [a, b].map(p => [p[0] - o[0], p[1] - o[1]]); };
  return [[], [...[...runs.values()].map(([a, b]) => wall(a, b, 1.05)), ...layout.fences.map(back).map(([a, b]) => wall(a, b, 2.47)), ...layout.leaves.map(([a, b]) => wall(a, b, 2.4))]];
}
