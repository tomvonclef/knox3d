// The paired brick buildings between the History Center and Church Avenue.
// In the survey both rise in two steps, with the same metal roof and an
// equipment court below the ridge. The one on Market carries a solar array.
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { roofColor } from './roofColor.js';

const A = .415, C = Math.cos(A), S = Math.sin(A);
const BRICK = '#76362b', LIGHT = '#d4cbbd', BAND = '#b3afa5', METAL = '#343234';
const RIM = '#51514e', GLASS = '#374a57', PITCH = '#597781';
const W = 18.75, D = 22.5, LEDGE = 52.21, TERRACE = 56.21, EAVE = 60.43, RIDGE = 66.59;
const brick = G => G.set(BRICK, .91, 0, 0, 16);
const box = (G, a, b, n, s, bottom, top) =>
  G.box((a + b) / 2, (top + bottom) / 2, (n + s) / 2, b - a, top - bottom, s - n);
function panel(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}
function windowBay(G, random, x, y, w, h, panes = 3) {
  G.set(METAL, .48, .42);
  panel(G, x, y, w, h, .038);
  for (let k = 0; k < panes; k++) {
    G.set(shade(GLASS, .72 + random() * .62), .23, .39, random() < .19 ? -.15 : 0);
    panel(G, x + ((k + .5) / panes - .5) * w, y, w / panes - .074, h - .15, .067);
  }
  G.set(METAL, .51, .27);
  panel(G, x, y - .38, w, .071, .093);
}

// A metal fanlight with a stone keystone tops each opening. The longer
// frontage spans six bays, with paired groups of windows on the floors above.
function opening(G, x, floor, door) {
  const spring = 39.61, r = 2.79, n = 18;
  const at = (i, R, z) => [x + R * Math.cos(i * Math.PI / n), spring + R * Math.sin(i * Math.PI / n), z];
  for (let i = 0; i < n; i++) {
    G.set('#293638', .21, .37, -.036).tri([x, spring, .055], at(i, r, .055), at(i + 1, r, .055));
    G.set(LIGHT).quad(at(i, r, .21), at(i, r + .28, .21), at(i + 1, r + .28, .21), at(i + 1, r, .21));
    G.set(BAND).quad(at(i, r, .21), at(i + 1, r, .21), at(i + 1, r, .037), at(i, r, .037));
    G.set(METAL).quad(at(i, r * .67, .092), at(i, r * .71, .092),
      at(i + 1, r * .71, .092), at(i + 1, r * .67, .092));
  }
  for (let i = 1; i < 6; i++) G.set(METAL).bar([x, spring, .115], at(i * 3, r, .115), .05, 4);
  G.set(LIGHT).box(x, spring + r + .1, .223, .32, .78, .29);
  G.set(METAL).box(x, spring - .02, .119, r * 2, .14, .13);
  for (const d of [-1, 1]) {
    const u = x + d * (r + .144);
    G.set(LIGHT).box(u, (floor + spring) / 2, .097, .28, spring - floor, .245)
      .box(u, spring, .129, .43, .14, .29);
  }
  const h = spring - floor;
  G.set(door ? '#372f29' : METAL);
  panel(G, x, floor + h / 2, 2 * r, h, .043);
  const w = 2 * r / 6;
  for (let j = -2.5; j < 3; j++) {
    G.set(door ? '#283436' : GLASS, .28, .32, door ? -.097 : -.048);
    panel(G, x + j * w, floor + (h - .83) / 2, w - .089, h - 1.08, .078);
  }
  G.set(LIGHT).box(x, spring - .56, .11, r * 2, .98, .19);
  G.set(door ? '#a09483' : BAND).box(x, spring - .51, .164, r * 2 - .25, .66, .135);
  G.set(RIM).box(x, spring - 1.05, .121, r * 2, .093, .24);
  if (door) {
    G.set('#ab8f5e', .47, .45);
    for (const d of [-1, 1]) G.box(x + d * .127, floor + 1.15, .141, .032, .63, .09);
  }
}

function outside(G, random, a, b, count, grade, street, terraceStart = 0, terraceEnd = 0) {
  face(G, a, b, (L, at) => {
    const l = terraceStart, r = L - terraceEnd;
    function belt(y, h, d, c, x = 0, end = L) {
      G.set(c).box((x + end) / 2, y, d / 2, end - x, h, d + .04);
    }
    belt(43.44, .31, .148, BAND);
    belt(47.49, .29, .149, BAND);
    belt(51.56, .32, .15, BAND);
    belt(55.6, .32, .16, BAND, l, r);
    belt(56.68, .16, .28, RIM, l, r);
    for (let k = 0; k < count; k++) {
      const x = L * (k + .5) / count;
      const [u, v] = at(x, .26), bottom = grade(u, v) - .11;
      opening(G, x, bottom, street && (k === 0 || k === count - 1 || k === 2));
      for (let j = 0; j < (x < l || x > r ? 2 : 3); j++) {
        const y = 44.85 + j * 4.05, wide = !street && (k + j) % 3 !== 0;
        for (const off of wide ? [0] : [-1.46, 1.46]) {
          const w = wide ? 4.86 : 2.45;
          windowBay(G, random, x + off, y, w, 2.35, wide ? 4 : 2);
          G.set(LIGHT).box(x + off, y + 1.23, .077, w + .44, .22, .208);
          if (street && off > 0) G.set(LIGHT).box(x, y + 1.25, .098, .21, .38, .23);
        }
      }
    }
    // Dark, tapered wall lanterns sit between the fanlights. The brackets
    // and lanterns are separate from the pairs of street lights on Gay.
    if (street) for (let k = 1; k < count; k++) {
      const x = L * k / count;
      G.set(METAL, .56, .36).box(x, 39.19, .087, .155, .43, .17)
        .box(x, 39.23, .34, .075, .067, .62).cyl(x, 39.26, .61, .057, .46, 5)
        .cyl(x, 39.5, .61, .125, .078, 5, 1.42)
        .cyl(x, 40.10, .61, .258, .14, 5, .34);
      G.set('#cabfa6', .34, .1, -.29).cyl(x, 39.8, .61, .144, .51, 5, 1.47);
    }
    // The outermost corner has a parapet and a dark picket rail above it.
    if (l || terraceEnd) {
      const x = l ? 0 : r, w = l || terraceEnd;
      belt(52.7, .18, .19, RIM, x, x + w);
      G.set(METAL).box(x + w / 2, 53.17, -.14, w, .057, .079);
      for (let i = 0; i < 24; i++) panel(G, x + w * (i + .5) / 24, 52.97, .036, .39, -.14);
    }
  });
}

function floorPlate(G, market) {
  // On Gay the back wall steps twice toward the Church Avenue plaza.
  const l = market ? -W : -16.08, k = market ? -W : -12.84;
  function body(x, r, z, s, y, h) {
    box(brick(G), x, r, z, s, y, h - .123);
    box(G.set('#86857d', .87, 0, 0, 15), x, r, z, s, h - .123, h);
  }
  if (market) {
    body(-W, W, -D, D, 31.83, LEDGE);
    body(-W, W, -D, 15, LEDGE, TERRACE);
    body(-W + 7.5, W, 15, D, LEDGE, TERRACE);
  } else {
    body(-W, W, -D, 8.1, 31.83, LEDGE);
    body(-W, W - 7.5, -D, -15, LEDGE, TERRACE);
    body(-W, W, -15, 8.1, LEDGE, TERRACE);
    body(l, W, 8.1, 19.67, 31.83, TERRACE);
    body(k, W, 19.67, D, 31.83, TERRACE);
  }
  // Caps to the two terrace levels.
  const d = market ? -1 : 1;
  brick(G).box(W * d - .165 * d, 52.43, -d * 18.75, .33, .52, 7.5)
    .box(d * 14.835, 52.43, -d * (D - .165), 7.17, .52, .33);
  for (const [a, b] of [
    [[-W, -D], [market ? W : W - 7.5, -D]], [[W, market ? -D : -15], [W, D]],
    [[W, D], [market ? -W + 7.5 : k, D]], [[-W, market ? 15 : 8.1], [-W, -D]],
    [[d * (W - 7.5), -d * D], [d * (W - 7.5), -d * 15]],
    [[d * (W - 7.5), -d * 15], [d * W, -d * 15]],
  ]) face(G, a, b, L => brick(G).box(L / 2, 56.45, .16, L, .51, .32));
}

function roof(G, market, random, WORLD) {
  const w = market ? 16.46 : 16.34, d = market ? 20.08 : 20.12;
  const x = w - 6.24, z = d - 6.24;
  box(brick(G), -w, w, -d, d, LEDGE, 60.26);
  // Gravel at 530. The sampled color at 520 mixes in the teal slopes around
  // its membrane, which is nearly white in the 2021, 2023 and 2025 aerials.
  box(G.set(market ? '#d2cec6' : roofColor(WORLD, 539)), -w, w, -d, d, 60.26, 60.35);
  const corners = (u, v, h) => [[-u, h, -v], [u, h, -v], [u, h, v], [-u, h, v]];
  const a = corners(w, d, EAVE), b = corners(x, z, RIDGE), p = corners(x, z, 60.34);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    G.set(PITCH, .56, .27, 0, 19).quad(a[i], b[i], b[j], a[j]);
    G.set('#626360').quad(b[i], p[i], p[j], b[j]);
    G.set('#9aafa8', .59, .32).bar(b[i], b[j], .076, 4);
    // Same brick and paired dark sashes continue up inside the setback.
    const q = a[j], r = a[i];
    face(G, [q[0], q[2]], [r[0], r[2]], L => {
      G.set(METAL).box(L / 2, EAVE - .2, .066, L + .14, .41, .37);
      G.set(BAND).box(L / 2, 59.37, .063, L, .26, .19)
        .box(L / 2, 56.95, .063, L, .25, .19);
      const n = Math.round(L / 4.56);
      for (let j = 0; j < n; j++) windowBay(G, random, (j + .5) * L / n, 58.15, 2.88, 2.17);
    });
  }
  // The low corner exposes two faces of the same inset floor. On Market
  // the upper railing stops at the end of that short terrace on each side.
  const side = market ? -1 : 1;
  for (const [start, end, pos, neg] of [
    [[side * w, -15 * side], [side * w, -d * side], [side * W, -15 * side], [side * w, -15 * side]],
    [[side * w, -d * side], [11.25 * side, -d * side], [11.25 * side, -D * side], [11.25 * side, -d * side]],
  ]) {
    face(G, start, end, L => {
      windowBay(G, random, L / 2, 53.95, L - .94, 2.25, 4);
      G.set(BAND).box(L / 2, 55.2, .064, L, .25, .18)
        .box(L / 2, 52.71, .064, L, .25, .18);
    });
    face(G, pos, neg, L => {
      G.set(METAL).box(L / 2, 57.12, 0, L, .058, .085);
      for (let i = 0; i < 10; i++) panel(G, L * (i + .5) / 10, 56.9, .039, .47, 0);
    });
  }
  // Step around the shafts and the narrow channel inside the west slope.
  // The plant well is five meters below the membrane. On both buildings the
  // LiDAR resolves its two tall screens and a partition up to the main roof.
  G.set(market ? '#d6d5cd' : '#aaa69e', .85, 0, 0, 15);
  for (const [l, r, n, s] of [
    [-x, x, -z, -4.52], [-7.67, x, -4.52, 5.06], [-7.67, -1.23, 5.06, 8.19],
    [1.09, 2.64, 5.06, 11.99], [5.21, x, 5.06, 8.21],
  ]) box(G, l, r, n, s, 60.33, 65.44);
  G.set('#83908e', .59, .25);
  box(G, 3.25, 8.94, 12.61, 13.02, 60.33, 63.91);
  box(G, 8.6, 8.94, 8.2, 12.61, 60.33, 63.91);
  for (const [u, v, width, h] of [[6.49, 10.37, 3.31, 61.98], [-5.7, 10.9, 4.2, 61.42]]) {
    G.roofUnit(() => {
      G.set('#777b7b', .58, .3).box(u, (60.34 + h) / 2, v, width, h - 60.34, 2.61);
      G.set('#505659').box(u, h + .035, v, width - .22, .09, 2.33);
    });
  }
  if (market) {
    // Gaps around the vents, end strip and central access in the 2025 aerial.
    G.set('#233448', .26, .37);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) {
      if ((!j && i > 1) || (i === 3 && j === 11) || (i === 4 && j === 7)
        || (i === 7 && (j === 3 || (j >= 5 && j <= 9)))) continue;
      const u = -7.75 + j * 1.46, v = -11.15 + i * 2.25;
      G.quad([u - .59, 65.65, v - .96], [u - .59, 65.65, v + .96],
        [u + .59, 65.51, v + .96], [u + .59, 65.51, v - .96]);
    }
  }
}

// The 2010 Gay view confirms a rectangular ATM blade and an oval cafe
// blade. It predates the tenant changes, so their faces stay unlettered.
function brackets(G) {
  for (const [v, h, oval] of [[-22.24, 38.27, true], [-15, 38.91, false]]) {
    G.set(METAL, .52, .35)
      .bar([W, h + .75, v], [W + 1.69, h + .75, v], .039)
      .bar([W, h + 1.1, v], [W + .85, h + .75, v], .035);
    for (const d of [-.38, .38]) G.bar([W + 1 + d, h + .75, v], [W + 1 + d, h + .22, v], .026);
    if (oval) {
      G.push(W + 1, h, v);
      G.set('#3d3238');
      const rim = (i, z) => [.74 * Math.cos(i * Math.PI / 8), .46 * Math.sin(i * Math.PI / 8), z];
      for (let i = 0; i < 16; i++) G.quad(rim(i, -.077), rim(i + 1, -.077), rim(i + 1, .077), rim(i, .077));
      for (const d of [-1, 1]) {
        G.set('#1d2932');
        const p = i => rim(i, d * .077);
        for (let i = 0; i < 16; i++) G.tri([0, 0, d * .077], p(i), p(i + 1));
      }
      G.pop();
    } else {
      G.set('#39554e').box(W + 1, h, v, 1.72, .69, .13);
      G.set('#dbd7c0').box(W + 1, h, v, 1.61, .56, .17);
    }
  }
}

// Shared Clinch / Gay frame, also used by the History Center across the alley.
const EAST = 65.56, SOUTH = 51.25;
function map(u, v) { return [171.9 + C * u + S * v, -122.8 - S * u + C * v]; }
const CURB = 35.44, SEGMENTS = 36;
const bedEdge = (i, inset = 0) => {
  const a = (i % SEGMENTS) * 2 * Math.PI / SEGMENTS;
  return [55.5 + (8.35 - inset) * Math.cos(a), 79.79 + (5.59 - inset) * Math.sin(a)];
};

function churchPlaza(G, W) {
  G.push(-EAST, 0, -SOUTH);
  const grade = (u, v) => W.groundAt(...map(u, v));
  // The pale joints continue across the plaza under the crowns. Sample the
  // fall to Church Avenue at short intervals so the paving follows the land.
  function axis(start, joints, end) {
    const steps = [start];
    for (const x of [...joints.flatMap(k => [k - .42, k + .42]), end]) {
      const last = steps.at(-1), n = Math.ceil((x - last) / 1.18);
      for (let i = 1; i <= n; i++) steps.push(last + (x - last) * i / n);
    }
    return steps;
  }
  const bands = [47.51, 53.57, 59.63, 65.69, 71.75, 77.81, 83.87], lines = [75.43, 79.46, 85.47];
  const a = axis(44.35, bands, 84.47), b = axis(73.72, lines, 87.16);
  const at = (i, j) => [a[i], grade(a[i], b[j]) + .044, b[j]];
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
    const pale = bands.some(u => Math.abs(u - (a[i - 1] + a[i]) / 2) < .42)
      || lines.some(v => Math.abs(v - (b[j - 1] + b[j]) / 2) < .42);
    G.set(pale ? '#c8bca5' : '#9c6656', .91, 0, 0, pale ? 15 : 16)
      .quad(at(i - 1, j - 1), at(i - 1, j), at(i, j), at(i, j - 1));
  }
  // Level seat wall around the broad western bed. Its southwest arc and
  // height resolve in the LiDAR, the round end and paving in the aerial.
  for (let i = 0; i < SEGMENTS; i++) {
    const p = (j, h, inset = 0) => {
      const [x, z] = bedEdge(j, inset); return [x, h, z];
    };
    G.set('#8c6251', .88, 0, 0, 16).quad(p(i, 34.71), p(i, CURB), p(i + 1, CURB), p(i + 1, 34.71));
    G.set(LIGHT, .88, 0, 0, 15)
      .quad(p(i, CURB - .1, -.02), p(i, CURB, -.02), p(i + 1, CURB, -.02), p(i + 1, CURB - .1, -.02))
      .quad(p(i, CURB, -.02), p(i, CURB, .39), p(i + 1, CURB, .39), p(i + 1, CURB, -.02))
      .quad(p(i + 1, CURB - .1, .39), p(i + 1, CURB, .39), p(i, CURB, .39), p(i, CURB - .1, .39));
    G.set('#53442c', .93, 0, 0, 5).tri([55.5, 35.4, 79.79], p(i + 1, 35.36, .39), p(i, 35.36, .39));
    // The smaller bed on the east end follows the pavement slope.
    const east = j => {
      const a = j * 2 * Math.PI / SEGMENTS, u = 68.4 + Math.cos(a) * 3.23, v = 78.45 + Math.sin(a) * 2.36;
      return [u, grade(u, v) + .12, v];
    };
    G.tri([68.4, grade(68.4, 78.45) + .27, 78.45], east(i + 1), east(i));
    const q = east(i), r = east(i + 1);
    G.set(BAND, .86).quad(q, r, [r[0], r[1] - .19, r[2]], [q[0], q[1] - .19, q[2]]);
  }
  G.set(LIGHT, .9, 0, 0, 15).cyl(50.55, 35.43, 79.67, 2.79, .14, 24);
  G.set('#73564c', .91, 0, 0, 16).cyl(50.55, 35.493, 79.67, 2.43, .054, 24);
  G.pop();
}

export function gaySouthWalk(W) {
  const fences = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a = map(...bedEdge(i)), b = map(...bedEdge(i + 1));
    if (CURB - Math.min(W.groundAt(...a), W.groundAt(...b)) > .35) {
      fences.push([...a, ...b, 34.71, CURB - 34.71]);
    }
  }
  return [[], fences];
}

export function gaySouth(WORLD, add) {
  function building(market, x, z, angle) {
    const G = new Geo(), random = rng(market ? 151 : 150);
    const [sx, sz] = map(x, z);
    const c = Math.cos(angle), s = Math.sin(angle);
    const grade = (u, v) => WORLD.groundAt(sx + c * u + s * v, sz - s * u + c * v);
    floorPlate(G, market);
    outside(G, random, [W, D], [W, -D], 6, grade, true, 0, market ? 0 : 7.5);
    outside(G, random, [W, -D], [-W, -D], 5, grade, false, market ? 0 : 7.5);
    const k = market ? -W : -12.84, rear = market ? D : 8.1;
    outside(G, random, [-W, -D], [-W, rear], market ? 6 : 4, grade, market, 0, market ? 7.5 : 0);
    outside(G, random, [k, D], [W, D], market ? 5 : 4, grade, market, market ? 7.5 : 0);
    if (!market) {
      face(G, [-16.08, 8.1], [-16.08, 19.67], L => {
        for (const x of [.22 * L, .5 * L, .78 * L]) {
          for (const y of [40.9, 44.89, 48.94, 52.99]) windowBay(G, random, x, y, 1.9, 2.37, 2);
        }
        G.set(METAL);
        panel(G, L * .5, 36.66, 4.35, 3.51, .042);
      });
      brackets(G);
      churchPlaza(G, WORLD);
    }
    roof(G, market, random, WORLD);
    const mesh = add(G, sx, 0, sz, angle);
    mesh.name = market ? 'market_and_church' : 'gay_and_church';
    mesh.material = lit();
    mesh.userData.solidWalls = [
      [W, D, W, -D, 31.83, LEDGE], [W, -D, -W, -D, 31.83, LEDGE],
      [-W, -D, -W, rear, 31.83, LEDGE], [k, D, W, D, 31.83, LEDGE],
    ];
  }
  building(false, EAST, SOUTH, A);
  building(true, 18.64, 67.36, A - Math.PI / 2);
}
