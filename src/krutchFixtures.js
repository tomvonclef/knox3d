// Krutch Park's monument, gate columns, lamps, benches, sculpture pads,
// pump house, play fountain and the bed by the hotel. Coordinates are the
// park's u and v. Evidence for each position is in
// references/market-square.md.
import { grade, world } from './krutchGround.js';
import { boulder, footing, pebble, surface } from './krutchBanks.js';
import { krutchArt } from './krutchArt.js';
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
// bronze keeps its pose and outline. krutchLettering.js has the inscriptions.
export const MONUMENT = [26.9, 95.79, 35.4 * Math.PI / 180, 1.4], PEDESTAL = { side: 1.4, top: 37.17 };
function monument(W, g) {
  const [u, v, turn, w] = MONUMENT, foot = grade(W, u, v), { top } = PEDESTAL;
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
    if (u < 37) name(g, top);
  } else {
    g.cyl(0, shaft + .02, 0, .24, .05, 18, 1.22).set('#8f8b80', .85, 0, 0, 15).cyl(0, top - .035, 0, .33, .07, 18, .96);
  }
  g.pop();
}

// A barrel of iron lattice arches over the gate, from cap to cap.
function arch(g) {
  const [a, b, top] = columns[0], [c, d] = columns[1], L = Math.hypot(c - a, d - b), n = 20;
  const at = (i, z) => { const t = i / n * Math.PI, x = L / 2 - Math.cos(t) * (L / 2 + .08), o = z * .34; return [a + (c - a) * x / L - (d - b) / L * o, top + Math.sin(t) * 1.86, b + (d - b) * x / L + (c - a) / L * o]; };
  g.set('#1d1e20', .6, .4);
  for (const z of [-1, -.5, 0, .5, 1]) for (let i = 0; i < n; i++) g.bar(at(i, z), at(i + 1, z), Math.abs(z) === 1 ? .034 : .018, 4, 1, true);
  for (let i = 1; i < n; i++) g.bar(at(i, -1), at(i, 1), .016, 4, 1, true);
}
// The park's name, cut in a slanted hand into the cap to the left of the
// gate as seen from Clinch. No lettering can be read on the other cap.
const NAME = [[[.36, 1.6], [.16, .1], [-.04, -.36], [.36, -.56], [.8, -.42]], [[.78, .98], [.22, .5], [.82, 0]], [[1.05, .92], [.94, 0]], [[.98, .48], [1.2, .86], [1.46, .86]],
  [[1.74, .92], [1.62, .22], [1.82, 0], [2.14, .3], [2.32, .92]], [[2.32, .92], [2.22, .14], [2.46, 0]], [[2.88, 1.4], [2.68, .22], [2.84, 0], [3.06, .16]], [[2.54, .94], [3.1, .98]],
  [[3.84, .78], [3.58, .92], [3.26, .5], [3.36, .06], [3.62, 0], [3.88, .22]], [[4.34, 1.6], [4.06, 0]], [[4.12, .48], [4.46, .9], [4.66, .74], [4.56, .12], [4.84, 0]]];
function name(g, top) {
  g.set('#3a362f', .95);
  for (const line of NAME) for (let i = 1; i < line.length; i++) g.bar(...[line[i - 1], line[i]].map(([x, y]) => [x * .112 - .2, top - .15 + y * .068, .4]), .011, 4, 1, true);
}

// Black steel benches on both walks, facing the lawn: [u, v, turn].
export const BENCH = .98;
export const benches = [[92.6, 87.5, 0], [82.2, 87.5, 0], [74.4, 87.5, 0], [71.1, 62.5, Math.PI], [98.9, 62.4, Math.PI]];
function bench(W, g, [u, v, turn]) {
  g.push(u, grade(W, u, v), v, 0, turn).set('#191a1c', .45, .55);
  // Steel straps run from the rolled front edge back over the seat and up.
  const profile = [[.37, -.31], [.44, -.29], [.41, .12], [.46, .2], [.85, .32], [.83, .37]];
  for (let k = 0; k < 20; k++) {
    const x = (k - 9.5) * .093 + Math.sign(k - 9.5) * .015;
    for (let i = 1; i < profile.length; i++) {
      const [b, a] = profile[i - 1], [d, c] = profile[i];
      g.box(x, (b + d) / 2, (a + c) / 2, .05, .012, Math.hypot(d - b, c - a) + .008, Math.atan2(b - d, c - a));
    }
  }
  for (const x of [-.96, 0, .96]) {
    // a leg set into the ground, a looped arm and the back post
    for (const [p, q] of [[[-.04, -.24], [.62, -.24]], [[.62, -.24], [.66, -.18]], [[.66, -.18], [.66, .2]], [[-.04, .27], [.4, .15]], [[.4, .15], [.84, .32]]])
      g.bar([x, p[0], p[1]], [x, q[0], q[1]], .017, 6, 1);
  }
  g.bar([-.96, .4, -.24], [.96, .4, -.24], .015, 5, 1).bar([-.96, .39, .13], [.96, .39, .13], .015, 5, 1).pop();
}

// Square litter bins with a sloped hood, blank here, and the gray cabinet
// at the west end of the lawn. [u, v, turn]
export const bins = [[97, 87.2, 0], [77.8, 63.2, Math.PI]], CABINET = [59, 81.3];
function bin(W, g, [u, v, turn]) {
  g.push(u, grade(W, u, v), v, 0, turn);
  g.set('#17181a', .5, .3).box(0, .57, 0, .62, 1.22, .66);
  const [a, b, c, d] = [[-.31, 1.18], [.31, 1.18], [.31, 1.3], [-.31, 1.3]];
  g.quad([a[0], a[1], -.33], [d[0], 1.24, -.33], [c[0], 1.24, -.33], [b[0], b[1], -.33]).quad([-.31, 1.24, -.33], [-.31, 1.3, .33], [.31, 1.3, .33], [.31, 1.24, -.33])
    .quad([-.31, 1.18, .33], [.31, 1.18, .33], [.31, 1.3, .33], [-.31, 1.3, .33]).quad([-.31, 1.18, -.33], [-.31, 1.18, .33], [-.31, 1.3, .33], [-.31, 1.24, -.33]).quad([.31, 1.18, -.33], [.31, 1.24, -.33], [.31, 1.3, .33], [.31, 1.18, .33]);
  g.set('#050505', .9).box(0, 1.04, -.332, .46, .15, .01).pop();
}
function cabinet(W, g) {
  const [u, v] = CABINET, y = grade(W, u, v);
  g.set('#5c5e5d', .8, .1).box(u, y + .45, v, 1.35, 1.1, .8).set('#b5b3aa', .85).box(u, y + 1.02, v, 1.42, .05, .87);
}

// A black picket fence stands behind the hedge along the alley.
export const FENCE = [63.15, 47.8, 62];
function alleyFence(W, g) {
  const [u, a, b] = FENCE, n = Math.round((b - a) / .125), at = i => a + (b - a) * i / n, y = v => grade(W, u, v);
  g.set('#17181a', .5, .4);
  for (let i = 0; i <= n; i++) {
    const v = at(i), post = i % 19 === 0 || i === n;
    g.box(u, y(v) + (post ? .55 : .56), v, post ? .05 : .016, post ? 1.16 : .96, post ? .05 : .016);
    if (i % 19 === 0 && i < n) { const w = at(Math.min(n, i + 19)); for (const h of [.14, .92]) g.bar([u, y(v) + h, v], [u, y(w) + h, w], .018, 4, 1, true); }
  }
}

// The dry creek of 2024 in the bed by the hotel. The stones follow the
// stretch that a photograph shows. Its full course is not known.
export const CREEK = [[69, 59.4], [70.2, 58.4], [71.6, 57.7], [73, 56.6], [74.2, 55.4]];
function dryCreek(W, g) {
  const rand = rng(2024);
  for (let i = 1; i < CREEK.length; i++) {
    const [a, b] = CREEK[i - 1], [c, d] = CREEK[i], L = Math.hypot(c - a, d - b), n = Math.round(L / .2);
    for (let k = 0; k < n; k++) for (const s of [-1, 0, 1]) {
      const t = (k + rand() * .7) / n, o = s * .33 + (rand() - .5) * .16, u = a + (c - a) * t - (d - b) / L * o, v = b + (d - b) * t + (c - a) / L * o;
      const r = .11 + rand() * .1;
      pebble(g, rand, u, grade(W, u, v) + .02 + Math.abs(s) * .035, v, r * 1.35, .05 + rand() * .035, r, rand() * 6.283, .3, ['#b7a78b', '#c3b59a', '#a39782', '#b09b7c'][Math.floor(rand() * 4)]);
    }
  }
}

// The park's dedication stone, a disc of pink granite set flush in the
// paving near the south pylon. krutchLettering.js has its lettering.
export const STONE = [105.1, 85.5, .85];
function dedication(W, g) {
  const [u, v, r] = STONE, at = (k, t, h) => { const a = u + k * Math.cos(t), b = v + k * Math.sin(t); return [a, grade(W, a, b) + h, b]; };
  const ring = (inner, outer, h, color) => {
    const P = [], n = 40;
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, q = (i + 1) / n * Math.PI * 2;
      P.push(at(inner, t, h), at(outer, q, h), at(outer, t, h));
      if (inner) P.push(at(inner, t, h), at(inner, q, h), at(outer, q, h));
    }
    g.set(color, .45, .02).add(surface(P, P.map(() => [0, 1, 0])));
  };
  ring(0, r - .13, .014, '#8d7a78');
  ring(r - .13, r - .115, .014, '#3d3533');
  ring(r - .115, r, .014, '#857270');
}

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

// Large weathered boulders set by the paths. [u, v, long, high, wide, turn, ground]
const boulders = [[31.3, 53.6, .6, .46, .45, .4, 36.62], [30.75, 48.35, .5, .36, .42, 1.2, 36.72], [27.1, 58.95, .72, .5, .52, -.42],
  [26.55, 59.75, .44, .33, .4, .2], [27.75, 59.85, .42, .3, .33, .6], [42.35, 72.5, .7, .46, .5, .3],
  [48.7, 71.9, .62, .44, .5, 1.4], [49.6, 72.6, .5, .36, .42, .2]];

// The hipped metal roof stands about 40 cm outside the walls. The door
// and an air conditioner face the lawn.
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
  g.set('#7c8083', .65, .2);
  for (const [p, q] of [[A, B], [B, D], [D, E], [E, A]]) g.quad(p, q, low(q), low(p));
  g.set('#39403a', .85).quad(low(A), low(B), low(D), low(E));
  // the small white window toward the stream
  g.set('#d6d5cc', .7).box(a - .1, 38.47, 62.65, .07, .62, .62).set('#22282b', .25, .3).box(a - .14, 38.47, 62.65, .02, .38, .38);
  // The lawn side: a flush door in its frame, the air conditioner and a meter.
  const y = 36.5;
  g.set('#1c2720', .7, .1).box(c + .09, y + 1.04, 67.2, .04, 2.1, .98).set('#2a3a30', .7, .1).box(c + .1, y + 1.02, 67.2, .05, 2.02, .88)
    .set('#9a9a92', .4, .6).box(c + .15, y + 1, 66.86, .06, .12, .03);
  g.set('#c9c5b8', .7).box(c + .2, y + 1.65, 66.4, .3, .38, .58).set('#5d5c56', .8).box(c + .356, y + 1.65, 66.44, .01, .3, .42);
  g.set('#59625c', .6, .3).box(c + .14, y + 1.5, 65.05, .14, .5, .32);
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

// Two rows of jets over a grate, flush with the paving between the two
// pylons on Gay Street. The row toward the lawn has six, and the middle
// four rise highest. [u, v, height]
export const FOUNTAIN = [102.9, 71.4, 105.6, 78.6];
export const jets = [...[.3, .74, .76, .9, .8, .32].map((h, i) => [104.34, 72.7 + i * .96, h]),
  ...Array.from({ length: 12 }, (_, i) => [104.84, 72.4 + i * .45, .26 + .05 * ((i * 5) % 4) / 3])];
// [u, v, width, length]
export const grates = [[104.6, 75, .95, 5.7], [101.95, 75.45, 1.35, 1.35], [101.95, 72.3, 1.35, 1.35]];
function playFountain(W, g) {
  const [a, b, c, d] = FOUNTAIN;
  // Follow the paving, and darken it where the water runs. The edge of
  // the wet concrete wanders, further out on the side toward the street.
  const wet = Array.from({ length: 8 }, (_, i) => Array.from({ length: 41 }, (_, j) => {
    const t = j % 40 / 20 * Math.PI, r = i / 7, wave = 1 + .07 * Math.sin(3 * t + 1) + .05 * Math.sin(5 * t), k = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) ** -.3;
    const u = 104.35 + r * wave * k * 1.3 * Math.cos(t), v = (b + d) / 2 + r * wave * k * 3.75 * Math.sin(t);
    return [u, grade(W, u, v) + .016, v];
  }));
  const P = [], up = [0, 1, 0];
  for (let i = 1; i < 8; i++) for (let j = 1; j < 41; j++) {
    if (i > 1) P.push(wet[i - 1][j - 1], wet[i][j], wet[i - 1][j]);
    P.push(wet[i - 1][j - 1], wet[i][j - 1], wet[i][j]);
  }
  g.set('#7d6850', .55, 0, 0, 35).add(surface(P, P.map(() => up)));
  // Steel grates: a strip under the jets, and two squares toward the lawn.
  for (const [u, v, w, l] of grates) {
    const y = grade(W, u, v), n = Math.round(l / .12);
    g.set('#262929', .85, .1).box(u, y + .012, v, w, .02, l);
    g.set('#565a5a', .8, .2);
    for (let k = 0; k < n; k++) g.box(u, y + .025, v + ((k + .5) / n - .5) * l, w - .05, .012, l / n * .5);
  }
}

export function krutchFixtures(W, g) {
  for (const p of lampPosts) lamp(W, g, p);
  monument(W, g);
  for (const c of columns) column(W, g, ...c);
  arch(g);
  krutchArt(W, g);
  const rand = rng(774);
  for (const [u, v, a, h, b, turn, y = footing(W, u, v)] of boulders)
    boulder(g, rand, u, y + h * .3, v, a, h, b, turn, rand() < .5 ? '#746a5e' : '#857a6b');
  pumpHouse(g);
  screen(W, g);
  circle(W, g);
  flowers(W, g);
  playFountain(W, g);
  for (const b of benches) bench(W, g, b);
  for (const b of bins) bin(W, g, b);
  cabinet(W, g);
  alleyFence(W, g);
  dryCreek(W, g);
  dedication(W, g);
}
