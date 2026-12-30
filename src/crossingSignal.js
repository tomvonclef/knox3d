// The railroad signal on the south side of the grade crossing on Central: a
// tall mast with a walkway and lamps out over the street, a service cage, a
// ladder, and the gate on a post of its own in front. With it stand the
// concrete blocks beside the tracks. Read off the owner's December 28, 2026
// photographs IMG_8369 to 8371, whose sight lines cross within 5 cm here.
// The far sides and the works inside the boxes are estimates.
import { Geo, rng } from './common.js';
import { lamplitPaving, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { cornerPoint as A } from './depotPlan.js';

export const MAST = [-11.87, 69.47], GATE = [-11.25, 67.55], ARM = 6.45;
const TURN = 38.2 * Math.PI / 180, ALLOY = '#979690', DULL = '#7a7d7e';
// Works in frame A turned to the map: x is s, z is t, y is height.
const place = (g, s, t) => { const [x, z] = A(s, t); return g.push(x, 0, z, 0, TURN); };
const alloy = (g, c = ALLOY) => g.set(c, .42, .45);

// A lamp on a black disc. e is 1 when it faces downtown and -1 toward Depot.
function lamp(g, x, y, z, e) {
  g.set('#111214', .75).cyl(x, y, z, .255, .02, 24, 1, Math.PI / 2); g.set('#c3c4c0', .4, .35).push(x, y, z - e * .01, e > 0 ? -Math.PI / 2 : Math.PI / 2).lathe([[.17, 0], [.155, .09], [.09, .15], [.02, .165]], 18).pop();
  g.set('#5a1216', .22, .15, -.12).cyl(x, y, z + e * .018, .15, .02, 20, 1, Math.PI / 2);
  // The hood is a short open tube, cut away below.
  g.set('#0e0f11', .8); const n = 12, a0 = -.35, a1 = Math.PI + .35, q = (a, r, d) => [x + Math.cos(a) * r, y + Math.sin(a) * r, z + e * d]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, long = v => .02 + .29 * Math.max(.25, Math.sin(Math.max(0, Math.min(Math.PI, v)))); const p = [q(a, .165, .02), q(b, .165, .02), q(b, .175, long(b)), q(a, .175, long(a))]; g.quad(...p).quad(...[...p].reverse()); }
}
// Two lamps on a cross pipe. at is the middle, half the space between them.
function pair(g, x, y, z, half, e) { alloy(g).cyl(x, y + .33, z, .028, half * 2 + .1, 8, 1, 0, 0, Math.PI / 2); for (const k of [-half, half]) { alloy(g).cyl(x + k, y + .3, z, .035, .1, 8); lamp(g, x + k, y, z + e * .03, e); } }

function mast(g, W) {
  const [s, t] = MAST, floor = W.groundAt(...A(s, t)); place(g, s, t);
  g.set('#8b8982', .94, 0, 0, 15).box(.1, floor + .1, 0, 1.15, .34, 1.05); alloy(g).cyl(0, floor + .3, 0, .34, .05, 20); for (let i = 0; i < 6; i++) g.cyl(Math.cos(i * 1.047) * .27, floor + .37, Math.sin(i * 1.047) * .27, .025, .1, 6); for (let i = 0; i < 6; i++) g.box(Math.cos(i * 1.047 + .5) * .2, floor + .55, Math.sin(i * 1.047 + .5) * .2, .18, .45, .015, 0, -i * 1.047 - .5);
  alloy(g).cyl(0, (floor + 32.3) / 2 + .15, 0, .188, 32.3 - floor - .3, 20, .96).cyl(0, 32.3, 0, .22, .05, 20).cyl(.04, 32.63, 0, .105, .62, 14).cyl(.04, 32.95, 0, .13, .05, 14); g.set('#4b4e50', .7).sph(.04, 32.65, .1, .055, 10, 8, 1.7);
  for (const y of [28.62, 29.35, 29.85, 30.05, 30.4]) alloy(g, DULL).cyl(0, y, 0, .205, .05, 20).box(.23, y, 0, .1, .05, .09).box(-.23, y, 0, .1, .05, .09);
  // Two pipes and the walkway out over the street.
  for (const [y, r] of [[32.11, .1], [31.07, .108]]) { alloy(g).cyl(-.22 - ARM / 2, y, 0, r, ARM, 14, 1, 0, 0, Math.PI / 2).box(-.25, y, 0, .3, .32, .42).cyl(-ARM - .23, y, 0, r + .035, .05, 14, 1, 0, 0, Math.PI / 2).cyl(-ARM * .34, y, 0, r + .02, .1, 14, 1, 0, 0, Math.PI / 2); }
  for (const [x, w] of [[-2.24, .095], [-3.92, .085], [-5.66, .075]]) alloy(g).cyl(x, 31.6, 0, w, .95, 10); g.set('#9fa19f', .55, .4); for (const x of [-1.2, -2.35, -4.16, -5.76, -6.3]) { g.box(x, 31.52, -.5, .05, 1.1, .05).box(x, 30.94, -.25, .06, .14, .62); g.bar([x, 30.86, 0], [x, 30.9, -.56], .035, 4); } for (const y of [32.05, 31.52]) g.box(-ARM / 2 - .2, y, -.5, ARM - .1, .045, .035);
  g.set('#7d807f', .7, .35); for (let x = -.35; x > -ARM - .15; x -= .115) g.box(x, 30.96, -.3, .02, .03, .56); for (const z of [-.05, -.2, -.38, -.56]) g.box(-ARM / 2 - .2, 30.955, z, ARM, .035, .02);
  // Lamps near its end, both ways.
  pair(g, -5.4, 31.46, -.62, .42, -1); pair(g, -5.3, 31.44, .42, .4, 1);
  // Cage round the ladder's head, with a gate panel.
  g.set('#8f9290', .6, .4); for (let x = .28; x < 1.7; x += .085) g.box(x, 31.03, .05, .018, .035, 1.05); for (const z of [-.47, .05, .57]) g.box(.97, 31, z, 1.46, .07, .035); alloy(g); for (const [x, z] of [[1.68, -.47], [1.68, .57], [.95, .57], [.3, .57]]) g.box(x, 31.56, z, .045, 1.1, .045); for (const y of [31.5, 32.08]) g.box(1.68, y, .05, .04, .045, 1.05).box(.98, y, .57, 1.42, .045, .04); g.box(.65, 32.08, -.47, .85, .045, .04);
  g.hose([[1.5, 32.1, -.5], [1.02, 32.1, -.5], [.93, 32, -.5], [.93, 31.72, -.5], [1.02, 31.62, -.5], [1.5, 31.62, -.5], [1.5, 32.1, -.5]], .02, 20, 5); g.set('#a3a5a2', .55, .35).box(1.32, 31.86, -.5, .32, .48, .01);
  // Ladder on the east side, closed off below by a steel door.
  alloy(g, '#8f918e'); for (const z of [-.5, -.08]) g.box(.74, (floor + .45 + 32.6) / 2, z, .045, 32.6 - floor - .45, .07); for (let y = floor + .7; y < 32.6; y += .305) g.cyl(.74, y, -.29, .015, .42, 6, 1, Math.PI / 2); for (const y of [26, 28.75, 31.9]) for (const z of [-.5, -.08]) g.bar([.74, y, z], [.1, y, 0], .022, 5); g.set('#7c8081', .5, .4).box(.79, 26.95, -.29, .035, 2.8, .5);
  // The back of a crossbuck and of the plate below it.
  for (const e of [-1, 1]) g.set('#a9acab', .5, .4).box(.3, 30.02, .28, 1.22, .23, .012, 0, 0, e * .78); g.set('#9ea2a2', .5, .4).box(.5, 29.5, .27, .46, .44, .012); g.pop();
}

function gate(g, W) {
  const [s, t] = GATE, floor = W.groundAt(...A(s, t)); place(g, s, t);
  g.set('#8b8982', .94, 0, 0, 15).box(0, floor, 0, .8, .3, .8); alloy(g).cyl(0, floor + .18, 0, .3, .05, 18).cyl(0, (floor + 29.85) / 2, 0, .07, 29.85 - floor, 14); alloy(g, '#9fa2a0').box(.07, floor + .5, -.05, .46, .4, .42).box(.07, floor + .72, -.05, .5, .05, .46); g.set('#6d7072', .6, .3).box(-.05, floor + .36, -.27, .2, .16, .02);
  // Housing, the plate that carries the arm and the lead weight below it.
  alloy(g, '#8b8e8c').box(.26, 26.96, .02, .62, .74, .5).box(.26, 27.35, .02, .66, .05, .54); alloy(g, '#a6a8a5'); solid(g, poly([[-.12, 26.75], [.17, 26.75], [.17, 27.42], [-.06, 27.45], [-.2, 27.6], [-.34, 27.62], [-.36, 28.3], [-.62, 28.3], [-.62, 27.4], [-.5, 27.2]]), -.32, .03); g.set('#7d8080', .4, .6).cyl(0, 27.14, -.34, .07, .05, 12, 1, Math.PI / 2).cyl(0, 27.14, -.33, .14, .02, 16, 1, Math.PI / 2); g.set('#8c969b', .75, .25).box(-.04, 26.36, -.38, .48, .78, .07);
  pair(g, -.06, 28.24, -.26, .37, -1); pair(g, .26, 28.26, .34, .42, 1);
  // The arm: sixteen inches of red, sixteen of white, almost upright.
  const x0 = -.36, y0 = 27.75, top = 34.35, lean = -.06, at = y => x0 + lean * (y - y0) / (top - y0), n = 15; for (let i = 0; i < n; i++) { const a = y0 + (top - y0) * i / n, b = y0 + (top - y0) * (i + 1) / n; g.set(i % 2 ? '#cfd1ce' : '#8e1d26', .5, .05).box(at((a + b) / 2), (a + b) / 2, -.03, .13 - i * .002, b - a, .045); }
  alloy(g, '#6c5d52').box(at(27.9), 27.72, -.03, .15, .5, .1); for (const y of [30.2, 32, 33.95]) g.set('#4b1318', .3, .1, -.25).sph(at(y) + .14, y, -.05, .085, 12, 8, .75, 0, 0, .2).set('#1a1a1b', .7).box(at(y) + .09, y, -.05, .1, .09, .1);
  g.set('#17181a', .8); for (let y = 28.2; y < 33.9; y += .045) g.tor(at(y) + .085, y, -.05, .017, .005, 3, 6, 1.4);
  g.pop();
}

// Rough blocks and the broken ends of a barrier along the edge of the road.
function blocks(g, W) {
  const r = rng(8369), rough = (s, t, turn, w, h, d, c, sink = .05) => {
    const [x, z] = A(s, t), y = W.groundAt(x, z) - sink; g.push(x, y, z, 0, TURN + turn); const nx = 7, ny = 4, nz = 4, wob = (i, j, k) => { const v = Math.sin(i * 12.9 + j * 78.2 + k * 37.7) * 43758.5; return (v - Math.floor(v) - .5); }, P = (i, j, k) => { const edge = (i === 0 || i === nx ? 1 : 0) + (j === ny ? 1 : 0) + (k === 0 || k === nz ? 1 : 0), m = edge > 1 ? .07 : .025; return [(i / nx - .5) * w * (1 - (edge > 1 ? .05 : 0)) + wob(i, j, k) * m, j / ny * h - (edge > 1 && j === ny ? .05 : 0) + (j ? wob(k, i, j) * m : 0), (k / nz - .5) * d * (1 - (edge > 1 ? .05 : 0)) + wob(j, k, i) * m]; };
    const skin = (n, m, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.set(shade(c, .82 + r() * .3), .97, 0, 0, 15); g.quad(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)); } };
    skin(nx, ny, (i, j) => P(i, j, nz)); skin(nx, ny, (i, j) => P(nx - i, j, 0)); skin(nz, ny, (k, j) => P(nx, j, nz - k)); skin(nz, ny, (k, j) => P(0, j, k)); skin(nx, nz, (i, k) => P(i, ny, nz - k)); g.pop();
  };
  rough(-8.2, 68.25, .04, 1.42, .66, .95, '#6b6a63'); rough(-9.05, 74.95, .03, 1.55, .82, .62, '#77736a'); rough(-10.3, 75.05, -.05, 1.05, .84, .55, '#7d7a71'); rough(-7.65, 76, .3, .7, .7, .5, '#6f6c64'); rough(-9.55, 74.45, .2, .42, .36, .34, '#7b5a48');
  // Bent bars where the lifting eyes were.
  { const [x, z] = A(-8.2, 68.2), y = W.groundAt(x, z) + .6; g.push(x, y, z, 0, TURN); g.set('#4a3528', .8, .3).tor(0, 0, 0, .09, .014, 5, 12, 0, 0, 0, Math.PI).tor(.3, -.01, .1, .07, .012, 5, 12, 0, .8, 0, Math.PI); g.pop(); }
}

export const signalWalk = () => { const line = (a, b, h) => [...A(...a), ...A(...b), 24.8, h], ring = (s0, s1, t0, t1, h) => [line([s0, t0], [s1, t0], h), line([s1, t0], [s1, t1], h), line([s1, t1], [s0, t1], h), line([s0, t1], [s0, t0], h)]; return [[], [...ring(-11, -12.35, 68.95, 70, 3), ...ring(-10.85, -11.7, 67.15, 67.95, 3), ...ring(-7.5, -8.9, 67.75, 68.75, 1.1), line([-7.3, 76], [-10.8, 75], 1)]]; };
export function crossingSignal(W, add) { const g = new Geo(); mast(g, W); gate(g, W); blocks(g, W); const mesh = add(g, 0, 0, 0); mesh.name = 'central_crossing_signal'; mesh.material = lamplitPaving(); return mesh; }
