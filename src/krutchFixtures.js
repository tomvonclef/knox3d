// Krutch Park's monument, gate columns, lamps, sculpture pads, pump
// house and play fountain. Coordinates are the park's u and v. Evidence
// for each position is in references/market-square.md.
import { A, grade, world } from './krutchGround.js';
import { boulder, footing, surface } from './krutchBanks.js';
import { rng } from './common.js';

// Lamp posts: the first globe was measured, the others stand at the
// mapped or photographed post with the same light above the ground.
const measured = [25.46, 56.05, 41.375], GLOBE = 5.1;
export const lampPosts = [
  measured,
  // around the lower pond, from the December 2019 view
  [24.2, 98.5], [28.6, 90.6], [30.7, 80], [32.1, 99.9], [44.7, 92.7], [42, 100.1], [48.6, 73.1],
  // OpenStreetMap: round the lawn of the extension
  [67.1, 80.7], [67, 69], [76.2, 83.6], [93.9, 83.7], [76.2, 65.6], [94.2, 65.7]
];
const globe = (W, [u, v, y]) => y ?? footing(W, u, v) + GLOBE;
export const krutchLamps = W => lampPosts.map(p => world(p[0], globe(W, p) + .014, p[1]));

function lamp(W, g, p) {
  const [x, z] = p, y = footing(W, x, z), top = globe(W, p);
  g.set('#242427', .57, .38).cyl(x, y + .06, z, .3, .18, 14)
    .cyl(x, y + .19, z, .252, .08, 14, .9).cyl(x, y + .317, z, .218, .19, 14, .56).cyl(x, (y + top - .026) / 2, z, .083, top - .709 - y, 10, .752);
  for (const h of [y + .194, y + .469, top - .457, top - .36]) g.cyl(x, h, z, .124, .071, 10);
  g.cyl(x, top - .269, z, .084, .158, 10, 1.75).cyl(x, top + .226, z, .212, .118, 10, .485);
  g.set('#eae2bf', .413, .023, -.739).sph(x, top, z, .193, 10, 7, 1.183);
}

// The Rotary Centennial Sculpture stands on a limestone pedestal turned
// to face the corner of Market and Clinch. A plain stand-in for the
// bronze keeps its pose and outline. The inscriptions are not drawn.
export const MONUMENT = [26.9, 95.79, 35.4 * Math.PI / 180, 1.4];
function monument(W, g) {
  const [u, v, turn, w] = MONUMENT, foot = grade(W, u, v), top = 37.17;
  g.push(u, 0, v, 0, -turn);
  const low = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => grade(W, u + a * .8, v + b * .8))) - .12;
  const stone = () => g.set('#cfc8b8', .86, 0, 0, 5);
  stone().box(0, (low + foot + .2) / 2, 0, w + .1, foot + .2 - low, w + .1)
    .box(0, foot + .225, 0, w + .03, .05, w + .03)
    .box(0, (foot + .25 + top - .26) / 2, 0, w - .11, top - .51 - foot, w - .11);
  // A raised border round the panel on each side.
  for (let k = 0; k < 4; k++) {
    const h = top - .51 - foot, y = (foot + .25 + top - .26) / 2, d = w / 2 - .052;
    g.push(0, 0, 0, 0, k * Math.PI / 2);
    for (const s of [-1, 1]) g.box(s * (w / 2 - .12), y, d, .13, h, .035).box(0, y + s * (h / 2 - .05), d, w - .36, .1, .035);
    g.pop();
  }
  stone().box(0, top - .235, 0, w - .03, .05, w - .03).box(0, top - .11, 0, w + .02, .22, w + .02);
  // Bronze: a man seated on a globe, his head bent over the child
  // lying across his lap.
  const bronze = () => g.set('#40372b', .5, .5, 0, 5);
  const dark = () => g.set('#332c23', .55, .48, 0, 5);
  g.push(0, top, 0);
  bronze().box(0, .035, 0, 1.06, .07, 1.06);
  dark().sph(0, .4, -.14, .37, 14, 10, .95);
  bronze();
  const limb = (a, b, r, k = .85) => g.bar(a, b, r, 9, k).sph(...b, r * k, 8, 6);
  // The suit coat in one piece, from the seat up to the collar.
  const coat = [[.5, .3, .25, -.13], [.6, .335, .285, -.13], [.74, .33, .275, -.13], [.9, .31, .24, -.13], [1.03, .335, .215, -.12],
    [1.13, .335, .185, -.09], [1.2, .255, .15, -.05], [1.26, .12, .1, -.01], [1.3, .06, .065, .015]].map(([y, a, b, c]) =>
    Array.from({ length: 19 }, (_, i) => { const t = i % 18 / 9 * Math.PI; return [a * Math.cos(t), y, c + b * Math.sin(t)]; }));
  const cloth = [[], []];
  const facing = coat.map((ring, i) => ring.map((p, j) => {
    const a = coat[Math.max(0, i - 1)][j], b = coat[Math.min(coat.length - 1, i + 1)][j], c = ring[(j + 17) % 18], d = ring[(j + 1) % 18];
    const e = b.map((n, k) => n - a[k]), f = d.map((n, k) => n - c[k]);
    const n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], L = Math.hypot(...n);
    const s = n[0] * p[0] + n[2] * (p[2] - coat[i][0][2]) < 0 ? -1 : 1;
    return n.map(k => k * s / L);
  }));
  for (let i = 1; i < coat.length; i++) for (let j = 1; j < 19; j++) for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i, j], [i - 1, j - 1], [i, j], [i - 1, j]]) {
    cloth[0].push(coat[a][b]); cloth[1].push(facing[a][b]);
  }
  g.add(surface(...cloth));
  for (const s of [-1, 1]) {
    limb([s * .13, .7, .02], [s * .19, .66, .42], .125, .8);
    limb([s * .19, .66, .42], [s * .2, .14, .44], .095, .72);
    dark().box(s * .2, .105, .51, .12, .08, .29);
    bronze();
    limb([s * .27, 1.14, -.05], [s * .35, .86, .06], .098, .82);
  }
  limb([-.35, .86, .06], [-.02, .9, .33], .078, .72);
  limb([.35, .86, .06], [.12, .8, .38], .078, .72);
  g.cyl(0, 1.26, .0, .068, .13, 9).sph(.01, 1.395, .06, .108, 14, 10, 1.24, .3);
  // the child
  limb([.27, .93, .26], [-.05, .84, .33], .105, .9);
  g.sph(.3, 1.06, .22, .083, 10, 8, 1.1);
  limb([-.05, .84, .34], [-.3, .83, .39], .06, .8);
  limb([-.3, .83, .39], [-.45, .72, .4], .046, .8);
  g.pop().pop();
}

// Salvaged classical columns on either side of the walk from Clinch.
// The surveyed tops are 38.55 on the tall pair and 37.58 on the others.
export const columns = [
  [35.95, 101.15, 38.55, 1], [39.2, 101.35, 38.57, 1],
  [33, 102.9, 37.6], [32.05, 104.9, 37.57], [41.4, 103, 37.6], [43, 104.9, 37.61]
];
function column(W, g, u, v, top, tall) {
  const y = grade(W, u, v);
  g.push(u, 0, v, 0, Math.atan2(u - 37.5, 8) * .5);
  g.set('#aaa598', .9, 0, 0, 15).box(0, y + .04, 0, .72, .36, .72);
  const shaft = tall ? top - .39 : top - .11;
  g.set('#b3aea1', .88, 0, 0, 15).cyl(0, y + .265, 0, .33, .09, 18, .92).cyl(0, y + .345, 0, .285, .07, 18, .93);
  g.cyl(0, (y + .38 + shaft) / 2, 0, .262, shaft - y - .38, 18, tall ? .83 : .9);
  if (tall) {
    g.cyl(0, shaft + .02, 0, .236, .05, 18, 1.1).cyl(0, shaft + .085, 0, .24, .08, 18, 1.38);
    g.set('#a39e90', .92, 0, 0, 15).box(0, shaft + .15, 0, .69, .05, .69).box(0, top - .11, 0, .8, .22, .8);
  } else {
    g.cyl(0, shaft + .02, 0, .24, .05, 18, 1.22).set('#8f8b80', .85, 0, 0, 15).cyl(0, top - .035, 0, .33, .07, 18, .96);
  }
  g.pop();
}

// Three benches on the south walk look across the lawn, with a bin by
// the first. street.js adds them to the shared furniture.
export const benches = [[92.6, 87.35], [82.2, 87.35], [74.4, 87.35]], bin = [96.2, 87.4];
export const krutchSeats = benches.map(([u, v]) => { const [x, , z] = world(u, 0, v); return [x, z, A + Math.PI]; });

// Dark mesh on a low fence beside the Holston.
export const SCREEN = [[63.4, 93.4], [105, 93.4]];
function screen(W, g) {
  const [[a, v], [b]] = SCREEN, n = 17, at = i => a + (b - a) * i / n;
  for (let i = 0; i <= n; i++) {
    const u = at(i), y = grade(W, u, v);
    g.set('#33373a', .5, .4).cyl(u, y + .72, v, .03, 1.56, 6);
    if (!i) continue;
    const p = at(i - 1), h = grade(W, p, v), quad = [[p, h + .05, v], [u, y + .05, v], [u, y + 1.45, v], [p, h + 1.45, v]];
    g.set('#191c1d', .95).quad(...quad.map(([x, k, z]) => [x, k, z + .012])).quad(...quad.map(([x, k, z]) => [x, k, z - .012]).reverse());
    g.set('#33373a', .5, .4).bar([p, h + 1.47, v], [u, y + 1.47, v], .02, 5, 1, true);
  }
}

// Concrete pads for the sculptures loaned each year. The works belong
// to their artists, change every spring and are left out.
export const pads = [[45.5, 80.3, 1.5, 1.5, .35], [32.5, 93.6, 1.8, 1.15, .1], [41.4, 94.2, 1.2, 1.2, .5],
  [33.5, 78.8, 1.3, 1.3, .3], [56.2, 84.9, 1.5, 1.5, .1], [28.5, 45.5, 1.35, 1.7, .55]];
export const padCorners = ([u, v, w, l, turn]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [
  u + (Math.cos(turn) * a * w + Math.sin(turn) * b * l) / 2, v + (Math.cos(turn) * b * l - Math.sin(turn) * a * w) / 2]);

// Large weathered boulders set by the paths. [u, v, long, high, wide, turn, ground]
const boulders = [[31.4, 53.6, .6, .46, .45, .4, 36.74], [30.75, 48.35, .5, .36, .42, 1.2, 36.78], [27.1, 58.95, .72, .5, .52, -.42],
  [26.55, 59.75, .44, .33, .4, .2], [27.75, 59.85, .42, .3, .33, .6], [42.35, 72.5, .7, .46, .5, .3],
  [48.7, 71.9, .62, .44, .5, 1.4], [49.6, 72.6, .5, .36, .42, .2]];

// The hipped metal roof stands about 40 cm outside the walls. No
// photograph shows a door, so the lot side is left plain.
export const PUMP = [54.15, 60.3, 58.35, 67.9];
function pumpHouse(g) {
  const [a, b, c, d] = PUMP, eave = 39.06, ridge = 39.87, o = .42, foot = 35.3;
  g.set('#25332a', .74, .08, 0, 19);
  for (const [u, v, w, l] of [[a, (b + d) / 2, .16, d - b], [c, (b + d) / 2, .16, d - b], [(a + c) / 2, b, c - a, .16], [(a + c) / 2, d, c - a, .16]])
    g.box(u, (foot + eave) / 2, v, w, eave - foot, l);
  const [A, B, D, E] = [[a - o, eave, b - o], [c + o, eave, b - o], [c + o, eave, d + o], [a - o, eave, d + o]];
  const m = (a + c) / 2, P = [m, ridge, b + 2.1], Q = [m, ridge, d - 2.1];
  g.set('#83868a', .62, .28, 0, 19).tri(A, P, B).quad(B, P, Q, D).tri(D, Q, E).quad(E, Q, P, A);
  g.set('#5b5f61', .6, .3).bar(P, Q, .045, 5);
  for (const [p, q] of [[A, P], [B, P], [D, Q], [E, Q]]) g.bar(p, q, .038, 5);
  const low = p => [p[0], p[1] - .15, p[2]];
  g.set('#4a4d4e', .65, .2);
  for (const [p, q] of [[A, B], [B, D], [D, E], [E, A]]) g.quad(p, q, low(q), low(p));
  g.set('#39403a', .85).quad(low(A), low(B), low(D), low(E));
  // the small white window toward the stream
  g.set('#d6d5cc', .7).box(a - .1, 38.47, 62.65, .07, .62, .62).set('#22282b', .25, .3).box(a - .14, 38.47, 62.65, .02, .38, .38);
}

// Rose bushes in the four beds round the monument, red all summer.
export const roses = [];
{
  const rand = rng(1905);
  for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const [r, a] of [[1.75, .55], [1.8, 1.02], [2.35, .78], [2.6, .4], [2.6, 1.17]])
    roses.push([26.9 + s * r * Math.cos(a), 94.7 + t * r * Math.sin(a), .52 + rand() * .22, .44 + rand() * .1]);
}
// Two walks cross at the monument, with a bed of roses in each quarter.
// Outlines from OpenStreetMap 1308877357 and 1308877360–63.
const quarters = [[[27.3, 91.6], [27.2, 93.2], [28.3, 94.1], [29.9, 94.3], [29.5, 92.9], [28.8, 92.2], [27.9, 91.7]],
  [[29.9, 95.1], [28.3, 95], [27.3, 96.1], [27.2, 97.8], [28.6, 97.3], [29.3, 96.6], [29.8, 95.8]],
  [[26.4, 91.6], [26.5, 93.2], [25.5, 94.4], [23.8, 94.4], [24.2, 93.1], [25, 92.2], [25.9, 91.7]],
  [[23.8, 95], [25.3, 95.1], [26.4, 96], [26.4, 97.7], [25.6, 97.5], [24.8, 96.9], [24.1, 96.1]]];
function circle(W, g) {
  const at = (u, v, h) => [u, grade(W, u, v) + h, v], up = [0, 1, 0], P = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 36; j++) {
    const p = (k, t) => at(26.9 + k * .79 * Math.cos(t * Math.PI / 18), 94.7 + k * .79 * Math.sin(t * Math.PI / 18), .014);
    if (i) P.push(p(i, j), p(i + 1, j + 1), p(i, j + 1));
    P.push(p(i, j), p(i + 1, j), p(i + 1, j + 1));
  }
  g.set('#a99f90', .92, 0, 0, 35).add(surface(P, P.map(() => up)));
  for (const q of quarters) {
    const c = q.reduce((o, p) => [o[0] + p[0] / q.length, o[1] + p[1] / q.length], [0, 0]);
    g.set('#4d3a2e', .97, 0, 0, 36);
    q.forEach((p, i) => { const n = q[(i + 1) % q.length]; g.tri(at(...c, .09), at(...p, .024), at(...n, .024)); });
  }
}
function flowers(W, g) {
  const rand = rng(2005);
  for (const [u, v, h, r] of roses) for (let i = 0; i < 15; i++) {
    const a = rand() * 6.283, q = Math.sqrt(rand()) * .78, y = grade(W, u, v) + h * (.16 + .44 * Math.sqrt(1 - q * q));
    g.set(rand() < .8 ? '#a81526' : '#c43a37', .8).sph(u + Math.cos(a) * r * q, y, v + Math.sin(a) * r * q, .02 + rand() * .016, 5, 3);
  }
}

// Two staggered rows of jets, flush with the paving between the two
// pylons on Gay Street. [u, v, height]
export const FOUNTAIN = [102.9, 71.4, 105.6, 78.6];
export const jets = Array.from({ length: 20 }, (_, i) => [103.98 + (i % 2) * .56, 71.75 + i * .342, .4 + .13 * ((i * 7) % 5) / 4]);
function playFountain(W, g) {
  const [a, b, c, d] = FOUNTAIN;
  // Follow the paving, and darken it where the water runs. The edge of
  // the wet concrete wanders, further out on the side toward the street.
  const wet = Array.from({ length: 8 }, (_, i) => Array.from({ length: 41 }, (_, j) => {
    const t = j % 40 / 20 * Math.PI, r = i / 7, wave = 1 + .07 * Math.sin(3 * t + 1) + .05 * Math.sin(5 * t), k = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) ** -.55;
    const u = (a + c) / 2 + .25 + r * wave * k * 1.62 * Math.cos(t), v = (b + d) / 2 + r * wave * k * 3.75 * Math.sin(t);
    return [u, grade(W, u, v) + .016, v];
  }));
  const P = [], up = [0, 1, 0];
  for (let i = 1; i < 8; i++) for (let j = 1; j < 41; j++) {
    if (i > 1) P.push(wet[i - 1][j - 1], wet[i][j], wet[i - 1][j]);
    P.push(wet[i - 1][j - 1], wet[i][j - 1], wet[i][j]);
  }
  g.set('#7f7364', .62, 0, 0, 35).add(surface(P, P.map(() => up)));
  for (const [u, v] of jets) g.set('#2a2d2d', .45, .6).cyl(u, grade(W, u, v) + .017, v, .06, .02, 10);
  // the long drain on the lawn side
  for (let v = b + .7; v < d - .7; v += .3) g.set('#3b3d3c', .6, .4).box(a - .85, grade(W, a - .85, v) + .012, v, .24, .02, .26);
}

export function krutchFixtures(W, g) {
  for (const p of lampPosts) lamp(W, g, p);
  monument(W, g);
  for (const c of columns) column(W, g, ...c);
  for (const [u, v, w, l, turn] of pads) {
    // Level, clear of the ground at its highest corner and down into it
    // at the lowest.
    const ground = padCorners([u, v, w, l, turn]).concat([[u, v]]).map(p => footing(W, ...p));
    const top = Math.max(...ground) + .06, low = Math.min(...ground) - .1;
    g.set('#9f998c', .92, 0, 0, 15).box(u, (top + low) / 2, v, w, top - low, l, 0, turn);
  }
  const rand = rng(774);
  for (const [u, v, a, h, b, turn, y = footing(W, u, v)] of boulders)
    boulder(g, rand, u, y + h * .3, v, a, h, b, turn, rand() < .5 ? '#746a5e' : '#857a6b');
  pumpHouse(g);
  screen(W, g);
  circle(W, g);
  flowers(W, g);
  playFountain(W, g);
}
