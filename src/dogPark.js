// PetSafe Downtown Dog Park, between South Central Street, Summit Hill Drive
// and the creek. The 2016 survey places the piers, pergola, lamps and poles,
// the aerial of October 2025 the fences and paths. Photographs of 2018 and
// 2019 give the looks. See references/dog-park.md for what is a guess.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lamplit, shade } from './crossover.js';
import { boulder } from './krutchBanks.js';
import { wallArt } from './signs.js';

const IRON = '#131416', BRICK = '#8a3a29', CAP = '#bda183', TIMBER = '#15161a', WEATHERED = '#726960', STEEL = '#8d9294';
const GREEN = '#0f4a3b', TAN = '#a5835c', PAPER = '#dcdcd8', STONE = '#c2b3a0', SOIL = '#a18870', WORN = '#87825a';

// A frame for each entrance: x runs to the right as you face it from the
// street and z back toward the street, from the middle between its piers.
const frame = (x, z, right) => {
  const turn = Math.atan2(-right[1], right[0]), c = Math.cos(turn), s = Math.sin(turn);
  return { x, z, turn, at: (a, b) => [x + a * c + b * s, z - a * s + b * c] };
};
export const GATEWAY = frame(286.05, -653.67, [-.503, .864]); // Summit Hill Drive and Central Street
export const PLAZA = frame(310, -582.8, [.423, .906]);        // across from Commerce Avenue
const HALF = 1.59, GATE = 1.24, BACK = 1.83;

// Where the fences run. The low one has pickets, the one along the creek is chain link.
const g = GATEWAY.at, p = PLAZA.at;
const west = [g(1.15, -2.1), [290.5, -645], [293.9, -633], [297.2, -623], [300.8, -612], [303, -603.5], [304.1, -586.6]];
const north = [g(-1.15, -2.1), [290.5, -655.5], [294.7, -657.6], [298.6, -663.5], [309.4, -668.6]];
const south = [[307.9, -574.9], [309, -572.9], [321.2, -546.3], [336.5, -559], [339.3, -569.5]];
// The fence between the two sides leaves the pergola's middle columns and
// meets the back fence at JOIN, where the April 2023 aerial shows its line.
const JOIN = [331.61, -592.4];
export const CHAIN = [[339.3, -569.5], JOIN, [330.4, -596], [321.5, -617.5], [311.3, -643.3], [313.4, -655.2], [309.4, -668.6]];
const PERGOLA = [317.95, -586.3, Math.atan2(-.909, .417)], COLUMNS = [-3.55, 0, 3.55].flatMap(u => [-2.15, 2.15].map(v => [u, v]));
const column = v => [PERGOLA[0] + .909 * v, PERGOLA[1] - .417 * v];
// Behind the middle entrance two fences run together to a point, and one goes on from there.
export const TIP = [314.2, -585.2];
export const DIVIDER = [TIP, column(-2.15), column(2.15), JOIN];
const PIERS = [[...g(-HALF, 0), GATEWAY.turn], [...g(HALF, 0), GATEWAY.turn], [304.1, -586.6, .43],
  [309.3, -584.3, PLAZA.turn], [310.7, -581.3, PLAZA.turn], [307.9, -574.9, PLAZA.turn]];
// A point so far from a pier along its side of the yard
const side = (x, d) => { const a = p(x, 0), l = Math.hypot(TIP[0] - a[0], TIP[1] - a[1]); return a.map((v, k) => v + (TIP[k] - v) * d / l); };
// Fences round the two small yards between the double gates, each gap a gate.
const YARDS = [
  [g(-1.15, -2.1), g(-HALF, 0)], [g(1.15, -2.1), g(HALF, 0)], [g(-HALF, 0), g(-.51, 0)], [g(.77, 0), g(HALF, 0)],
  [g(-1.15, -2.1), g(-.79, -2.1)], [g(.49, -2.1), g(1.15, -2.1)],
  [[304.1, -586.6], [309.3, -584.3]], [[310.7, -581.3], [307.9, -574.9]],
  [p(-HALF, 0), p(-.64, 0)], [p(.64, 0), p(HALF, 0)],
  // the yard's two sides, each with a gate into its own side of the park
  [p(-HALF, 0), side(-HALF, .9)], [side(-HALF, 2.1), TIP], [p(HALF, 0), side(HALF, .9)], [side(HALF, 2.1), TIP],
  [TIP, DIVIDER[1]], [DIVIDER[1], DIVIDER[2]]
];
// Gate leaves, all standing open: hinge, the far edge when open
const swing = (at, x, z, angle, l = 1.16) => [at(x, z), at(x + Math.cos(angle) * l, z + Math.sin(angle) * l)];
const inner = (x, turn) => { const a = side(x, .92), b = side(x, 2.08), t = Math.atan2(b[1] - a[1], b[0] - a[0]) + turn; return [a, [a[0] + Math.cos(t) * 1.14, a[1] + Math.sin(t) * 1.14]]; };
export const LEAVES = [swing(g, -.47, -.04, -1.75), swing(g, .45, -2.14, -1.25), swing(p, -.6, .05, 2.6),
  inner(-HALF, -1.9), inner(HALF, 1.9)];

const LAMPS = [[318.3, -579.5, 2.3], [302.8, -647, 2.3], [314.5, -603.7, 2.3]], GLOBE = 4.95;
export const dogParkLamps = W => LAMPS.map(([x, z]) => [x, W.groundAt(x, z) + GLOBE, z]);
// Benches and fountains as surveyed on foot for OpenStreetMap: x, z, turn of the seat
const BENCHES = [[291.55, -655.5, 2.3], [289.1, -650.6, 1.2], [304.9, -607.5, 1.25], [312.7, -631.1, -1.25], [314.9, -568.2, 1.15], [331.6, -561.1, -2.4]];
const FOUNTAINS = [[315.1, -583.1], [314, -586.6]];
const POLES = [[289.83, -632.43, 30.5], [300.24, -658.63, 29]]; // steel power poles; their wires are left out
const SIGN = frame(308.05, -576.6, [-.574, .819]);
const WASTE = [312.4, -575.9], BIN = [316.2, -575.5];
const ROCKS = [[318.7, -593.6, .75, .42], [319.9, -592.1, .9, .5], [321, -590.4, .65, .4], [322.9, -586.7, .7, .36],
  [323.8, -585, .95, .55], [324.7, -583.1, .6, .4], [314, -567, .5, .3], [314.9, -566, .38, .24]];
const SHRUBS = [[...p(1.95, .75), .5], [309.7, -578.3, .42], [308.5, -575.9, .45], [307.35, -575.7, .46],
  [...g(-2.6, .35), .62], [...g(-3.7, -.2), .6], [...g(2.7, .3), .68], [...g(3.9, .1), .66]];

const brick = G => G.set(BRICK, .9, 0, 0, 16), cap = G => G.set(CAP, .85, 0, 0, 15), iron = G => G.set(IRON, .45, .35);
const along = (a, b, s) => a.map((v, k) => v + (b[k] - v) * s), far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const split = (a, b, step) => { const n = Math.max(1, Math.round(far(a, b) / step)); return Array.from({ length: n }, (_, i) => [along(a, b, i / n), along(a, b, (i + 1) / n)]); };
const spans = (line, step) => line.slice(1).flatMap((b, i) => split(line[i], b, step));
// A flat outline carried d deep, without a bevel
function slab(G, pts, d, x = 0, y = 0, z = 0, ry = 0) {
  const e = new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(...q))), { depth: d, bevelEnabled: false });
  e.translate(0, 0, -d / 2);
  return G.add(e, G.tf(x, y, z, 1, 1, 1, 0, ry, 0));
}

// Two rails close together at the top, one near the foot and short pointed
// pickets between the long ones, so that a small dog can't slip through.
function pickets(G, W, a, b, posts, { leaf = false, every = .13 } = {}) {
  const y = q => W.groundAt(...q), up = (q, h) => [q[0], y(q) + h, q[1]], l = far(a, b), turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  iron(G);
  for (const h of [GATE - .018, GATE - .17, .2]) G.bar(up(a, h), up(b, h), .024, 4, 1, true);
  for (const q of [a, b]) {
    const key = q.map(v => v.toFixed(2)).join(); if (posts.has(key)) continue; posts.add(key);
    const w = leaf ? .04 : .064, low = leaf ? .08 : -.25, high = leaf ? GATE : GATE + .05;
    G.box(q[0], y(q) + (low + high) / 2, q[1], w, high - low, w, 0, turn);
    if (!leaf) G.box(q[0], y(q) + high + .01, q[1], .078, .02, .078, 0, turn);
  }
  const n = Math.round(l / every);
  for (let i = 0; i < n; i++) {
    if (i) { const q = along(a, b, i / n); G.bar(up(q, leaf ? .1 : .04), up(q, GATE - .03), .011, 4, 1, true); }
    const q = along(a, b, (i + .5) / n); G.bar(up(q, leaf ? .1 : .04), up(q, .34), .011, 4, 1, true).bar(up(q, .34), up(q, .4), .017, 4, 0, true);
  }
}

// Crushed stone and worn earth, laid 3.5 cm over the lawn. Their edges dip into
// the grass, which leaves a ragged outline. Each line is x, z and half the width.
const TRACKS = [[[291.5, -650.5, 1.6], [292, -646.5, 1], [295.2, -633.8, .85], [298.5, -623.4, .8], [302, -612, .8], [304.3, -604, .75], [305.8, -591, 1]],
  [[313.9, -578.6, 1], [313.6, -573.5, .75], [315.5, -567, .75], [318.4, -560, .7], [321.8, -552.4, .75], [330.6, -557.9, .6], [331.7, -561.1, 1.3]]];
const EARTH = [[303.6, -616, 1.5], [305.6, -608, 3], [308, -600, 3.9], [309.6, -594, 2.5]];
function reach(line, x, z) { // how far inside the nearest stretch
  return Math.max(...line.slice(1).map((b, i) => {
    const a = line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    return a[2] + (b[2] - a[2]) * t - Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
  }));
}
function tracks(G, W) {
  const D = .5, wave = (x, z) => .5 * Math.sin(x * 2.3 + z * 1.1) + .5 * Math.sin(z * 2.9 - x * 1.7);
  const rise = (d, x, z, ragged) => Math.min(.035, (d + wave(x, z) * ragged) * .09);
  const lay = (inside, color, pattern, x0, x1, z0, z1, ragged) => {
    G.set(color, 1, 0, 0, pattern);
    const at = (x, z) => { const up = rise(inside(x, z), x, z, ragged); return [x, W.groundAt(x, z) + up, z, up]; };
    // the same diagonals as the ground's own triangles
    for (let x = x0; x < x1; x += D) for (let z = z0; z < z1; z += D) {
      const a = at(x, z), b = at(x + D, z), c = at(x, z + D), d = at(x + D, z + D);
      for (const t of [[a, c, b], [d, b, c]]) if (t.some(q => q[3] > 0)) G.tri(...t.map(q => q.slice(0, 3)));
    }
  };
  const stone = (x, z) => Math.max(...TRACKS.map(line => reach(line, x, z)));
  lay(stone, STONE, 36, 289, 335, -653, -549, .12);
  // The earth thins out into the grass over a meter and a half, in shreds
  // and in steps of color from the soil's to the lawn's.
  const d = .25, speck = (x, z) => .5 * Math.sin(x * 5.1 + 1.7 * Math.sin(z * 3.3)) + .5 * Math.sin(z * 4.3 + 1.9 * Math.sin(x * 2.9)) + .6 * wave(x * .7, z * .7);
  const bare = (x, z) => { const k = Math.min(reach(EARTH, x, z) / 1.5, (.1 - stone(x, z)) * 4) + .34 * speck(x, z); return [x, W.groundAt(x, z) + Math.min(.03, k * .0375), z, k]; };
  const soil = (t, k) => G.set('#' + new T.Color(WORN).lerp(new T.Color(SOIL), Math.ceil(Math.min(1, Math.max(0, k)) * 5) / 5).getHexString(), 1, 0, 0, 36).tri(...t.map(q => q.slice(0, 3)));
  const two = (x, z, e) => { const a = bare(x, z), b = bare(x + e, z), c = bare(x, z + e), f = bare(x + e, z + e); return [[a, c, b], [f, b, c]]; };
  for (let x = 299; x < 315; x += D) for (let z = -619.5; z < -589; z += D) {
    const fine = [[0, 0], [d, 0], [0, d], [d, d]].flatMap(([a, b]) => two(x + a, z + b, d)), all = fine.flat().map(q => q[3]);
    // whole squares where the soil is bare, quarters where it thins out
    if (Math.min(...all) > .8) { for (const t of two(x, z, D)) soil(t, 1); continue; }
    for (const t of fine) if (t.some(q => q[3] > 0)) soil(t, (t[0][3] + t[1][3] + t[2][3]) / 2.4);
  }
}

function pier(G, W, [x, z, turn]) {
  const y = W.groundAt(x, z), h = 1.69;
  G.push(x, y, z, 0, turn);
  brick(G).box(0, (h - .1 - .3) / 2, 0, .72, h - .1 + .3, .72);
  cap(G).box(0, h - .065, 0, .86, .09, .86).cyl(0, h, 0, .86 / Math.SQRT2, .04, 4, .3, 0, Math.PI / 4);
  G.pop();
}

function gateway(G, W) {
  const y = W.groundAt(GATEWAY.x, GATEWAY.z);
  G.push(GATEWAY.x, y, GATEWAY.z, 0, GATEWAY.turn);
  G.set(TIMBER, .7);
  for (const s of [-1, 1]) G.box(s * HALF, 2.58, 0, .24, 1.8, .24).cyl(s * HALF, 3.5, 0, .17, .04, 4, .4, 0, Math.PI / 4);
  const beam = [[-2.52, 3.31], [-2.52, 3.19], [-2.08, 2.97], [2.08, 2.97], [2.52, 3.19], [2.52, 3.31]];
  for (const s of [-1, 1]) slab(G, beam, .09, 0, 0, s * .17);
  // The name board, and the sign that hangs on two wires below it. The
  // painted faces are in signs(), 2 cm in front of these.
  G.set(TAN, .8).box(.1, 3.14, .225, 1.07, .22, .02);
  slab(G, scallops(.3), .025, .08, 2.66, 0); slab(G, BANNER, .03, .08, 2.66, .03);
  G.set('#3a3c3e', .5, .5); for (const x of [-.32, .46]) G.bar([x, 2.78, .03], [x, 2.98, .03], .004, 4, 1, true);
  // carts that the city empties, as they stood in 2019
  for (const [x, color, lid] of [[-1.45, '#4b3b2c', '#26282b'], [1.5, '#25282b', '#1b1d1f']]) cart(G, x, .95, color, lid);
  // a notice too small to read on the inner gate
  G.pop();
  const [a, b] = LEAVES[1], m = along(a, b, .45), t = Math.atan2(a[1] - b[1], b[0] - a[0]);
  G.set(PAPER, .7).box(m[0], y + .98, m[1], .34, .16, .066, 0, t);
}
function cart(G, x, z, color, lid) {
  G.set(color, .75);
  G.push(x, 0, z).cyl(0, .52, 0, .33, .9, 4, 1.22, 0, Math.PI / 4).box(0, .93, .02, .6, .08, .62);
  G.set(lid, .7).box(0, 1.005, .02, .64, .07, .68).box(0, 1.03, -.36, .5, .05, .08);
  G.set('#101112', .8); for (const s of [-1, 1]) G.cyl(s * .27, .13, -.24, .13, .07, 10, 1, 0, 0, Math.PI / 2);
  G.pop();
}
const scallops = r => Array.from({ length: 72 }, (_, i) => { const t = i / 72 * Math.PI * 2, k = i % 2 ? r : r - .014; return [Math.cos(t) * k, Math.sin(t) * k]; });
const BANNER = [[-.58, -.135], [.6, -.135], [.48, 0], [.6, .135], [-.58, .135]];

function pergola(G, W) {
  const [x, z, turn] = PERGOLA, y = W.groundAt(x, z);
  G.push(x, y, z, 0, turn);
  for (const [u, v] of COLUMNS) {
    brick(G).box(u, 1.05, v, .6, 2.7, .6);
    cap(G).box(u, 2.45, v, .7, .1, .7);
  }
  const plank = k => G.set(shade(WEATHERED, k), .95, 0, 0, 3);
  const beam = [[-4.67, 2.79], [-4.67, 2.7], [-4.25, 2.5], [4.25, 2.5], [4.67, 2.7], [4.67, 2.79]];
  for (const v of [-2.15, 2.15]) for (const s of [-.13, .13]) slab(plank(1), beam, .06, 0, 0, v + s);
  const rafter = [[-2.97, 3.01], [-2.97, 2.95], [-2.72, 2.77], [2.72, 2.77], [2.97, 2.95], [2.97, 3.01]];
  for (let i = 0; i < 27; i++) slab(plank(.9 + i * 7 % 5 * .04), rafter, .045, -4.42 + i * .34, 0, 0, Math.PI / 2);
  for (let i = 0; i < 11; i++) plank(.84).box(0, 3.025, -2.6 + i * .52, 9.1, .035, .05);
  G.set('#1c1c1d', .6, .4); for (const [u, v] of COLUMNS) G.box(u, 2.64, v + Math.sign(v) * .17, .1, .12, .03);
  G.pop();
}

function signBoard(G, W) {
  const y = W.groundAt(SIGN.x, SIGN.z), wood = (k, grain = 3) => G.set(shade(WEATHERED, k), .95, 0, 0, grain);
  G.push(SIGN.x, y, SIGN.z, 0, SIGN.turn);
  for (const x of [-.5, .55]) wood(1.04, 0).box(x, .78, 0, .09, 2, .09).box(x, 1.775, 0, .115, .03, .115).box(x, 1.81, 0, .1, .02, .1);
  for (const [w, top] of BOARDS) wood(.95).box(0, top - .12, .065, w, .24, .04);
  G.pop();
}
const BOARDS = [[1.7, 1.69], [1.26, 1.4], [1.7, 1.11]]; // width and top

function lamp(G, W, [x, z, turn]) {
  G.push(x, W.groundAt(x, z), z, 0, turn);
  iron(G).cyl(0, .05, 0, .2, .3, 12).cyl(0, .35, 0, .15, .34, 12, .6).cyl(0, 2.55, 0, .07, 4.1, 10, .8);
  G.cyl(0, 4.66, 0, .1, .14, 10, 1.3).cyl(0, 5.2, 0, .1, .1, 10, .4).sph(0, 5.27, 0, .03, 6, 4);
  G.set('#e6e2d2', .4, .02, -.74).lathe([[.1, 4.73], [.17, 4.82], [.2, 4.95], [.17, 5.07], [.09, 5.16]], 12);
  // The solar panel leans out from the post, its battery behind it.
  iron(G).bar([0, 3.3, 0], [0, 3.2, .52], .022, 4).bar([0, 4.55, 0], [0, 4.5, .12], .022, 4);
  G.push(0, 3.86, .31, -.3).box(0, 0, 0, .68, 1.5, .035).set('#10192b', .25, .3).box(0, 0, .02, .62, 1.44, .035).pop();
  G.set('#7c8082', .6).box(0, 3.75, .12, .3, .46, .16);
  G.pop();
}

// The kind of bench is a guess: no photograph shows one.
function bench(G, W, [x, z, turn]) {
  G.push(x, W.groundAt(x, z), z, 0, turn); iron(G);
  for (const s of [-.72, .72]) G.box(s, .2, .17, .05, .48, .05).box(s, .4, -.17, .05, .88, .05).box(s, .42, 0, .05, .04, .38);
  for (let i = 0; i < 4; i++) G.box(0, .455, .18 - i * .11, 1.6, .025, .085);
  for (let i = 0; i < 3; i++) G.box(0, .6 + i * .11, -.205, 1.6, .085, .025);
  G.pop();
}
function fountain(G, W, [x, z]) {
  G.push(x, W.groundAt(x, z), z, 0, PLAZA.turn);
  G.set('#85888a', .35, .6).box(0, .45, 0, .32, 1.1, .36).box(0, .98, .06, .36, .06, .5).cyl(0, 1.06, -.06, .02, .1, 6);
  G.cyl(0, .12, .42, .17, .3, 12).set('#3c4043', .3, .5).cyl(0, .275, .42, .14, .02, 12); // the dogs' bowl
  G.pop();
}
function waste(G, W) {
  let [x, z] = WASTE; G.push(x, W.groundAt(x, z), z, 0, PLAZA.turn);
  G.set('#8a775f', .95, 0, 0, 3).box(0, .6, 0, .1, 1.7, .1).cyl(0, 1.47, 0, .08, .05, 4, .2, 0, Math.PI / 4);
  G.set('#14523a', .55).box(0, 1.12, .12, .27, .46, .14).box(0, 1, .22, .2, .14, .08).set('#0b0c0c', .8).box(0, .955, .235, .12, .05, .08);
  G.pop();
  [x, z] = BIN; G.push(x, W.groundAt(x, z), z); G.set('#131416', .6, .2).cyl(0, .42, 0, .25, .9, 14, 1.15).cyl(0, .89, 0, .31, .06, 14);
  for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; G.box(Math.cos(t) * .283, .42, Math.sin(t) * .283, .03, .84, .03, 0, -t); }
  G.pop();
}
function shrub(G, W, r, [x, z, R]) {
  const y = W.groundAt(x, z) + R * .95;
  G.set('#4a3b2c', .95); for (let i = 0; i < 5; i++) { const t = i * 1.26; G.bar([x, y - R, z], [x + Math.cos(t) * R * .5, y, z + Math.sin(t) * R * .5], .012, 4, .5, true); }
  for (let i = 0, n = 230; i < n; i++) {
    const c = 1 - 1.8 * (i + .5) / n, s = Math.sqrt(1 - c * c), a = i * 2.39996, d = R * (.55 + r() * .5), l = .035 + R * .07, t = r() * 6.28, q = r() * 2 - 1;
    const [u, v, w] = [x + Math.cos(a) * s * d, y + c * d * .85, z + Math.sin(a) * s * d];
    G.set(shade(['#43592b', '#566b34', '#3a4d2a'][(r() * 3) | 0], .8 + r() * .5), .95);
    G.tri([u + Math.cos(t) * l, v + q * l * .6, w + Math.sin(t) * l], [u - Math.sin(t) * l, v + l * .7, w + Math.cos(t) * l], [u - Math.cos(t) * l, v - l * .5, w - Math.sin(t) * l]);
  }
}

// Posts stand 3 m apart, and closer where the ground between two of them leaves
// the straight rail by more than 5 cm, so that nothing slips under the fence.
export function panels(W, a, b) {
  const y = s => W.groundAt(...along(a, b, s)), off = [.25, .5, .75].some(s => Math.abs(y(s) - y(0) - (y(1) - y(0)) * s) > .05);
  if (!off || far(a, b) < .6) return [[a, b]];
  const middle = along(a, b, .5); return [...panels(W, a, middle), ...panels(W, middle, b)];
}

// Posts, rails and the diamond mesh, drawn as wires because a game can't
// stream anything see-through. They stand 12 cm apart instead of some 7.
function chainLink(G, W, line) {
  const y = q => W.groundAt(...q), up = (q, h) => [q[0], y(q) + h, q[1]], low = .04, tall = BACK - low, gap = .12;
  const post = q => G.cyl(q[0], y(q) + BACK / 2 - .1, q[1], .03, BACK + .25, 6);
  iron(G);
  line.slice(1).forEach((end, i) => {
    const start = line[i], L = far(start, end), all = split(start, end, 3).flatMap(([a, b]) => panels(W, a, b)), stops = [...all.map(([a]) => far(start, a)), L];
    // the wires follow the straight rails from post to post, not the ground between
    const at = (u, t) => {
      const k = Math.max(0, Math.min(all.length, stops.findIndex(v => v > u - 1e-6) || 1) - 1), q = along(start, end, u / L), f = (u - stops[k]) / (stops[k + 1] - stops[k]), [a, b] = all[k];
      return [q[0], y(a) + (y(b) - y(a)) * f + low + t, q[1]];
    };
    const wire = (u, t, v, w) => { // bent at a post only where the rail bends
      const m = stops.find(k => k > Math.min(u, v) + .01 && k < Math.max(u, v) - .01 && Math.abs(at(k, 0)[1] - at(u, 0)[1] - (at(v, 0)[1] - at(u, 0)[1]) * (k - u) / (v - u)) > .03);
      if (m === undefined) { G.bar(at(u, t), at(v, w), .0035, 3, 1, true); return; }
      const h = t + (w - t) * (m - u) / (v - u); wire(u, t, m, h); wire(m, h, v, w);
    };
    if (i) post(start);
    all.forEach(([a, b], k) => {
      if (k) post(a);
      G.bar(up(a, BACK), up(b, BACK), .021, 6, 1, true).bar(up(a, low), up(b, low), .004, 3, 1, true);
    });
    for (let k = gap / 2 - tall; k < L; k += gap) {
      const from = Math.max(0, k), to = Math.min(L, k + tall);
      if (to - from > .02) { wire(from, from - k, to, to - k); wire(L - from, from - k, L - to, to - k); }
    }
  });
}

export function dogParkGeo(G, W) {
  const posts = new Set(), r = rng(2010);
  for (const line of [west, north, south]) for (const [a, b] of spans(line, 2.4)) pickets(G, W, a, b, posts);
  for (const [a, b] of YARDS) for (const s of split(a, b, 2.4)) pickets(G, W, ...s, posts);
  for (const [a, b] of LEAVES) pickets(G, W, a, b, new Set(), { leaf: true });
  for (const row of PIERS) pier(G, W, row);
  tracks(G, W); gateway(G, W); pergola(G, W); signBoard(G, W); waste(G, W);
  for (const row of LAMPS) lamp(G, W, row);
  for (const row of BENCHES) bench(G, W, row);
  for (const row of FOUNTAINS) fountain(G, W, row);
  for (const row of SHRUBS) shrub(G, W, r, row);
  for (const [x, z, a, h] of ROCKS) boulder(G, r, x, W.groundAt(x, z) + h * .25, z, a, h, a * .7, r() * 6.28, shade('#a39a86', .85 + r() * .25));
  for (const [x, z, h] of POLES) G.set(STEEL, .6, .45).cyl(x, W.groundAt(x, z) + h / 2 - .25, z, .3, h + .5, 12, .5);
  chainLink(G, W, CHAIN); chainLink(G, W, DIVIDER.slice(-2));
  return G;
}

// Flat painted faces in an entrance's frame, each with its part of one picture
function painted(name, place, y, material, [W, H], faces) {
  const P = [], N = [], U = [];
  for (const [pts, z, [x, v, w, h], [left, top, wide, tall]] of faces) {
    const q = pts.map(a => new T.Vector2(...a));
    for (const t of T.ShapeUtils.triangulateShape(q, [])) for (const i of T.ShapeUtils.area(q) > 0 ? t : [t[0], t[2], t[1]]) {
      P.push(q[i].x, q[i].y, z); N.push(0, 0, 1);
      U.push((left + (q[i].x - x) / w * wide) / W, 1 - (top + (v - q[i].y) / h * tall) / H);
    }
  }
  const f = new T.BufferGeometry();
  for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) f.setAttribute(k, new T.Float32BufferAttribute(a, n));
  const mesh = new T.Mesh(f, material);
  mesh.name = name; mesh.position.set(place.x, y, place.z); mesh.rotation.y = place.turn; mesh.receiveShadow = true;
  return mesh;
}
const rect = (x, top, w, h) => [[x, top - h], [x + w, top - h], [x + w, top], [x, top]];

const HEAVY = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
function gatewayArt(c) {
  const text = (s, x, y, size, wide, font = `900 ${size}px ${HEAVY}`) => { c.font = font; const w = c.measureText(s).width; c.save(); c.translate(x, y); c.scale(wide / w, 1); c.fillText(s, 0, 0); c.restore(); };
  c.fillStyle = TAN; c.fillRect(0, 0, 1024, 1000);
  // Downtown Dog Park
  c.fillStyle = GREEN; c.fillRect(14, 14, 996, 182); c.fillStyle = PAPER; text('Downtown Dog Park', 512, 108, 112, 940, `bold 112px "Helvetica Neue", Arial, sans-serif`);
  // the PetSafe banner with its swallowtail
  const X = x => (x + .58) / 1.18 * 1024, Y = v => 220 + (.135 - v) / .27 * 234;
  c.fillStyle = GREEN; c.beginPath(); [[-.568, -.12], [.57, -.12], [.463, 0], [.57, .12], [-.568, .12]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); c.closePath(); c.fill();
  c.fillStyle = PAPER; text('PetSafe', 432, 342, 158, 720); text('®', 818, 292, 30, 24, `30px Arial, sans-serif`);
  // the seal behind it
  const x = 260, y = 730, R = 250, k = R / .3, ring = (r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r * k, 0, Math.PI * 2); c.fill(); };
  ring(.262, '#17181a'); ring(.256, PAPER); ring(.19, '#17181a'); ring(.185, TAN);
  c.fillStyle = '#1b1d1e';
  const arc = (s, span, sign, size) => { c.font = `600 ${size}px Georgia, "Times New Roman", serif`; return [...s].forEach((q, i) => { const t = (i / (s.length - 1) - .5) * span; c.save(); c.translate(x, y); c.rotate(t * sign); c.translate(0, -sign * .223 * k); c.fillText(q, 0, 0); c.restore(); }); };
  arc('SAFE PETS', 1.25, 1, 46); arc('HAPPY OWNERS', 1.52, -1, 38);
}
function boardArt(c) {
  const r = rng(77);
  BOARDS.forEach(([w], i) => {
    const y = i * 150, wide = w / 1.7 * 1024;
    c.fillStyle = ['#79706a', '#736a62', '#756c66'][i]; c.fillRect(0, y, 1024, 150);
    for (let j = 0; j < 46; j++) { // grain
      c.strokeStyle = j % 3 ? 'rgba(48,40,34,.3)' : 'rgba(176,166,154,.25)'; c.lineWidth = 1 + r() * 2.4; const a = y + 4 + r() * 142, s = (r() - .5) * 12;
      c.beginPath(); c.moveTo(0, a); c.bezierCurveTo(wide * .3, a + s, wide * .7, a - s, wide, a + s * .4); c.stroke();
    }
    c.fillStyle = c.strokeStyle = '#dedcd6'; c.lineWidth = 2.5; c.lineJoin = 'round';
    c.letterSpacing = i === 1 ? '0px' : '9px';
    const put = (s, x, v, size, fit) => { c.font = `300 ${size}px "Helvetica Neue", Arial, sans-serif`; const k = fit / c.measureText(s).width; c.save(); c.translate(x, v); c.scale(k, 1); c.fillText(s, 0, 0); c.strokeText(s, 0, 0); c.restore(); };
    if (i === 0) put('CITY OF KNOXVILLE', 530, y + 77, 104, 790);
    if (i === 2) put('DOWNTOWN DOGPARK', 512, y + 77, 104, 900);
    if (i === 1) { // small capitals, with a tall P and S
      put('P', 232, y + 74, 96, 52); put('ET', 302, y + 82, 74, 80); put('S', 373, y + 74, 96, 54); put('AFE', 462, y + 82, 74, 116); put('®', 545, y + 108, 30, 24);
    }
  });
}
export function dogParkSigns(W) {
  const gate = wallArt(1024, 1000, TAN, gatewayArt, .12), wood = wallArt(1024, 450, WEATHERED, boardArt, .12);
  const shift = (pts, x, y) => pts.map(([a, b]) => [a + x, b + y]);
  return [
    painted('dog_park_gateway_signs', GATEWAY, W.groundAt(GATEWAY.x, GATEWAY.z), gate, [1024, 1000], [
      [rect(-.435, 3.25, 1.07, .22), .255, [-.435, 3.25, 1.07, .22], [0, 0, 1024, 210]],
      [shift(BANNER, .08, 2.66), .065, [-.5, 2.795, 1.18, .27], [0, 220, 1024, 234]],
      [shift(scallops(.3), .08, 2.66), .0328, [-.22, 2.96, .6, .6], [10, 480, 500, 500]]
    ]),
    painted('dog_park_sign', SIGN, W.groundAt(SIGN.x, SIGN.z), wood, [1024, 450],
      BOARDS.map(([w, top], i) => [rect(-w / 2, top, w, .24), .105, [-w / 2, top, w, .24], [0, i * 150, w / 1.7 * 1024, 150]]))
  ];
}

export function dogPark(W, add) {
  const G = new Geo();
  const main = add(dogParkGeo(G, W), 0, 0, 0); main.name = 'dog_park'; main.material = lamplit();
  main.parent.add(...dogParkSigns(W));
}

// What stops someone on foot. The gates stand open.
export function dogParkWalk(W) {
  const rows = [], wall = (a, b, h) => rows.push([...a, ...b, Math.min(W.groundAt(...a), W.groundAt(...b)) - .1, h + .1]);
  for (const line of [west, north, south]) line.slice(1).forEach((b, i) => { for (const s of split(line[i], b, 6)) wall(...s, GATE); });
  for (const [a, b] of YARDS) wall(a, b, GATE);
  for (const [a, b] of LEAVES) wall(a, b, GATE);
  for (const line of [CHAIN, DIVIDER.slice(-2)]) line.slice(1).forEach((b, i) => { for (const s of split(line[i], b, 6)) wall(...s, BACK); });
  const block = (x, z, turn, w, d, h) => { const c = Math.cos(turn), s = Math.sin(turn), q = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + (a * c + b * s) / 2, z + (b * c - a * s) / 2]); q.forEach((a, i) => wall(a, q[(i + 1) % 4], h)); };
  for (const [x, z, turn] of PIERS) block(x, z, turn, .72, .72, 1.69);
  const [x, z, turn] = PERGOLA, c = Math.cos(turn), s = Math.sin(turn);
  for (const [u, v] of COLUMNS) block(x + u * c + v * s, z - u * s + v * c, turn, .6, .6, 2.5);
  wall(SIGN.at(-.85, 0), SIGN.at(.85, 0), 1.8);
  for (const [a, b, t] of BENCHES) block(a, b, t, 1.6, .42, .88);
  for (const [a, b] of FOUNTAINS) block(a, b, PLAZA.turn, .36, .5, 1.1);
  for (const [a, b] of [...LAMPS, WASTE]) block(a, b, 0, .2, .2, 1.5);
  for (const [a, b] of POLES) block(a, b, 0, .55, .55, 3);
  block(...BIN, 0, .55, .55, .9);
  for (const x of [-1.45, 1.5]) block(...GATEWAY.at(x, .95), GATEWAY.turn, .6, .65, 1.05);
  for (const [a, b, w, h] of ROCKS) if (h > .35) block(a, b, 0, w, w, h * .9);
  return rows;
}
