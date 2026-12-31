// St. John's Episcopal Cathedral. The crossing is at (0, 0) in this
// frame, with Walnut Street on the left and Cumberland along the front.
import * as T from 'three';
import { Geo, mix, propMat } from './common.js';
import { turningYield } from './fixtures.js';
import { paintSign, signArrow } from './signs.js';

const X = 156.4, Z = 72.3, A = .424, C = Math.cos(A), S = Math.sin(A);
const at = (u, v) => [X + C * u + S * v, Z - S * u + C * v];
const point = (u, h, v) => [X + C * u + S * v, h, Z - S * u + C * v];
const Q = Math.PI / 2, sides = [-1, 1];
const iron = '#252831', gray = '#85858a', pale = '#b5b7bc', glass = '#292932';
const stone = G => G.set('#8e939a', .91, 0, 0, 13);
const tile = G => G.set('#884d46', .85, 0, 0, 21);
const trim = G => G.set(pale, .84);
const rail = G => G.set('#94979a', .47, .54);
const front = 18.75, west = -11.19;
const towers = [-8.63, 8.24], vTower = 16.27, radius = 2.36;

// The jambs continue around the arch in three projecting orders.
function arch(G, x, y, w, height, tint = glass, pad = .135, depth = .1) {
  const r = w / 2, spring = y + height - .69 * w;
  function contour(d, z) {
    const out = [[x - r - d, y, z], [x + r + d, y, z]];
    for (let j = -6; j <= 6; j++) {
      const s = 1 - Math.abs(j) / 6;
      out.push([x - Math.sign(j) * (r + d) * (1 - s * s), spring + (.69 * w + d) * s * (1.36 - .36 * s), z]);
    }
    return out;
  }
  const edge = contour(0, .033);
  G.set(tint, .46, .14, -.046);
  for (let i = 1; i + 1 < edge.length; i++) G.tri(edge[0], edge[i], edge[i + 1]);
  let last = edge;
  for (const [d, z, color] of [[.39, .73, '#767374'], [.58, .62, '#85817d'], [1, 1, pale], [1, 0, '#88817b']]) {
    const next = contour(pad * d, depth * z);
    G.set(color);
    for (let i = 1; i < next.length; i++) G.quad(last[i - 1], last[i], next[i], next[i - 1]);
    last = next;
  }
  trim(G).box(x, y, .073, w + 2 * pad, .115, .177);
}

function doorway(G, y, h, w) {
  arch(G, 0, y, w, h, '#282429', .45, .31);
  const top = y + 2.27, a = w / 2 - .27;
  G.set('#590e0f', .52).box(0, (top + y) / 2, .057, a * 2, top - y, .068);
  G.set('#481a17').box(0, (top + y) / 2, .09, .039, top - y, .04);
  for (const d of sides) {
    G.set(iron).box(.103 * d, y + .97, .13, .056, .35, .068);
    trim(G);
    for (const r of [a + .095, a + .335]) {
      G.cyl(d * r, (top + y) / 2, .217, .117, top - y, 8);
      for (const k of [top - .08, y + .111]) G.cyl(d * r, k, .215, .155, .18, 8);
    }
    G.tor(d * .337, top + .51, .115, .302, .073, 4, 14, 0);
  }
  trim(G).tor(0, top + .998, .115, .205, .072, 4, 12, 0)
    .box(0, top, .16, w + .25, .17, .26);
}

function grouped(G, x, y) {
  arch(G, x, y, 2.04, 3.17, '#736f6b', .184, .19);
  G.push(x, 0, .037);
  for (const k of [-1, 0, 1]) arch(G, .713 * k, y + .12, k ? .39 : .614, k ? 1.81 : 2.74, '#343239', .055, .09);
  G.pop();
}

// The Cumberland window is recessed behind the gable. The two halves
// of the arch share a spring height and meet at the center of the ridge.
const sill = 36.55, spring = 38.68, opening = 2.95;
// Trace from the left spring (-1) through the apex (0) to the right
// spring (+1). Keep the two returns centered as the mouldings widen.
function pointed(t, r, y, height, sweep, z) {
  const a = (1 - Math.abs(t)) * sweep;
  return [Math.sign(t) * r * (Math.cos(a) - Math.cos(sweep)) / (1 - Math.cos(sweep)),
    y + height * Math.sin(a) / Math.sin(sweep), z];
}

function curve(t, offset, z) {
  const radius = 4.67 + offset, sweep = Math.acos(1 - (opening + offset) / radius);
  return pointed(t, opening + offset, spring, radius * Math.sin(sweep), sweep, z);
}

function gable(G, half, eave, crest, z) {
  // Return the masonry from the roof pitch to the arch. A separate
  // backing wall stops half a meter behind the front face.
  stone(G).box(0, (29 + sill) / 2, z - .25, 2 * half, sill - 29, .5);
  const high = x => [x, crest - Math.abs(x) * (crest - eave) / half, z];
  for (const d of sides) {
    const a = d * opening, b = d * half;
    stone(G).quad([a, sill, z], [b, sill, z], high(b), high(a));
    stone(G).quad([b, sill, z - .5], [b, sill, z], high(b), [b, eave, z - .5]);
    for (let j = 0; j < 16; j++) {
      const p = curve(d * j / 16, 0, z), q = curve(d * (j + 1) / 16, 0, z);
      stone(G).quad(p, q, high(q[0]), high(p[0]));
    }
  }
}

// A small dark bevel around each opening separates the glass from
// the sloping stone edge. The outline is star-shaped about the fan.
function pane(G, x, y, points, tint, width) {
  const rim = (p, delta, z) => {
    const [u, v] = p, k = delta / Math.hypot(u - x, v - y);
    return [u + k * (u - x), v + k * (v - y), z];
  };
  for (let j = 0; j < points.length; j++) {
    const a = points[j], b = points[(j + 1) % points.length];
    G.set(tint, .34, .28, -.14).tri([x, y, 0], rim(a, 0, 0), rim(b, 0, 0));
    G.set('#49454a').quad(rim(a, 0, 0), rim(b, 0, 0), rim(b, .016, .021), rim(a, .016, .021));
    trim(G).quad(rim(a, .016, .021), rim(b, .016, .021), rim(b, width, .046), rim(a, width, .046));
  }
}

function foil(G, x, y, n, radius) {
  const points = [];
  for (let j = 0; j < n * 8; j++) {
    const a = j * 2 * Math.PI / (n * 8), r = radius * (.76 + .24 * Math.cos(n * a));
    points.push([x + r * Math.sin(a), y - r * Math.cos(a)]);
  }
  pane(G, x, y, points, '#635d64', .059);
}

function rose(G) {
  G.push(-.12, 0, front);
  // Recess the glass 22 cm. Follow both jambs up to the pointed head.
  const edge = (d, z) => {
    const row = [[-opening - d, sill, z]];
    for (let j = -16; j <= 16; j++) row.push(curve(j / 16, d, z));
    row.push([opening + d, sill, z]);
    return row;
  };
  let last = edge(0, -.253);
  for (let i = 1; i < last.length; i++) {
    G.set(i === 1 || i === last.length - 1 ? '#675e60' : '#868389')
      .tri([0, spring - .3, -.253], last[i - 1], last[i]);
  }
  G.set('#655f64').tri([0, spring - .3, -.253], last.at(-1), last[0]);
  for (const [d, z, color] of [[0, -.106, '#625e60'], [.068, -.06, '#a4a09b'],
    [.085, -.091, '#686262'], [.175, .025, '#8c8884'], [.222, .053, pale],
    [.269, .013, '#8d8985'], [.42, .081, '#a09993'], [.437, 0, '#797576']]) {
    const next = edge(d, z);
    for (let j = 1; j < next.length; j++) {
      G.set(color).quad(last[j - 1], last[j], next[j], next[j - 1]);
    }
    last = next;
  }
  G.push(0, 40.68, -.225);
  const half = [[.19, -.612], [.279, -1.084], [.344, -1.125], [.41, -1.23],
    [.454, -1.344], [.464, -1.475], [.431, -1.61], [.337, -1.729], [.196, -1.812]];
  const petal = [[0, -.647], ...half, [0, -1.846], ...half.map(([x, y]) => [-x, y]).reverse()];
  for (let i = 0; i < 7; i++) {
    G.push(0, 0, 0, 0, 0, i * 2 * Math.PI / 7);
    pane(G, 0, -1.31, petal, ['#897974', '#82706d', '#7a7075', '#746e76', '#72707b', '#827779', '#906f67'][i], .069);
    G.pop();
  }
  foil(G, 0, 0, 7, .493);
  trim(G).tor(0, 0, .007, 1.922, .042, 5, 56, 0);
  for (const d of sides) foil(G, d * 2.24, -1.189, 4, .586);
  G.pop();
  G.set('#746f73', .35, .24, -.119).box(0, 37.59, -.229, 5.89, 2.06, .025);
  trim(G).box(0, spring, -.115, 5.95, .16, .308)
    .box(0, 37.58, -.184, 5.91, .058, .078).box(0, sill, -.065, 6.47, .13, .38);
  for (let j = -2.5; j <= 2.5; j++) {
    const x = j * .943;
    G.set('#86858b').cyl(x, 37.565, .038, .091, 1.93, 10);
    for (const [h, r, height, scale] of [[36.595, .154, .103, 1], [36.686, .136, .083, .7],
      [38.36, .121, .062, 1], [38.476, .104, .17, 1.94], [38.59, .215, .077, 1]]) {
      trim(G).cyl(x, h, .038, r, height, 10, scale);
    }
  }
  G.pop();
}

function finial(G, x, h, v, s) {
  G.set('#774333', .52, .31).cyl(x, h + s * .25, v, .065 * s, .86 * s, 7)
    .box(x, h + s * .424, v, .465 * s, .125 * s, .132 * s)
    .box(x, h + s * .426, v, .132 * s, .123 * s, .466 * s);
}

function cap(G, x, z, r, eave, apex) {
  tile(G);
  const p = j => [x + (j % 4 < 2 ? -r : r), eave, z + (j % 4 === 0 || j % 4 === 3 ? -r : r)];
  for (let j = 0; j < 4; j++) G.tri(p(j), p(j + 1), [x, apex, z]);
  finial(G, x, apex, z, 1);
}

function hall(G, x, z, w, d, eave, crest, angle = 0, window = false) {
  G.push(x, 0, z, 0, angle);
  const inset = window ? .5 : 0;
  stone(G).box(0, (29 + eave) / 2, -inset / 2, w, eave - 29, d - inset);
  const r = w / 2, l = d / 2;
  for (const t of sides) {
    if (window && t === 1) gable(G, r, eave, crest, l);
    else stone(G).tri([-r, eave, l * t], [r, eave, l * t], [0, crest, l * t]);
    tile(G).quad([r * t, eave, l], [r * t, eave, -l], [0, crest, -l], [0, crest, l]);
    G.set('#745747').box(r * t, eave, 0, .16, .128, d);
    for (const k of sides) trim(G).bar([r * t, eave, l * k], [0, crest, l * k], .141);
  }
  G.set('#7c4c41').bar([0, crest, -l], [0, crest, l], .103, 7);
  G.pop();
}

function cornice(G, size, y, n) {
  const r = size / 2;
  for (let j = 0; j < 4; j++) {
    G.push(0, 0, 0, 0, j * Q).push(0, 0, r);
    for (let k = 1; k < n; k++) {
      const x = (k / n - .5) * (size - .65);
      stone(G).box(x, y + .61, -.236, .674, .73, .493);
      trim(G).box(x, y + .99, -.235, .724, .097, .552);
    }
    for (let k = 0; k < n * 3; k++) {
      const x = ((k + .5) / (3 * n) - .5) * (size - .26);
      trim(G).box(x, y - .225, .075, .211, .296, .223);
    }
    G.pop().pop();
  }
  for (const t of sides) for (const k of sides) {
    stone(G).box((r - .29) * t, y + .61, (r - .29) * k, .59, .73, .59);
    trim(G).box((r - .29) * t, y + .989, (r - .29) * k, .665, .094, .665);
  }
  trim(G).box(0, y, 0, size + .33, .175, size + .33);
  stone(G).box(0, y + .18, 0, size, .247, size);
  G.set('#797671').box(0, y - .415, 0, size + .129, .078, size + .129);
}

function crossing(G) {
  G.push(-.08, 0, -.06);
  stone(G).box(0, 45.53, 0, 13.72, 11.27, 13.72);
  cornice(G, 13.84, 51.21, 9);
  cap(G, -.12, .06, 6.19, 51.65, 57.61);
  for (let j = 0; j < 4; j++) {
    G.push(0, 0, 0, 0, j * Q).push(0, 0, 6.86);
    trim(G).box(0, 49, .089, 13.83, .164, .269);
    for (let k = -2; k <= 2; k++) {
      const x = k * 2.57;
      arch(G, x, 46.69, 1.04, 1.66, '#252639', .128, .124);
      arch(G, x, 49.26, .899, 1.13, '#22222a', .18, .154);
      for (let i = 0; i < 4; i++) G.set('#676268').box(x, 49.4 + i * .207, .11, .882 - i * .055, .052, .093);
    }
    G.pop().pop();
  }
  G.pop();
}

// The paired Walnut views place the red doors behind the face of the
// tower. Each order returns to its own pair of shafts at the spring.
function portal(G) {
  const floor = 35.29, lintel = 37.62, spring = 37.39;
  const profile = (r, h, z) => Array.from({ length: 25 }, (_, i) =>
    pointed(i / 12 - 1, r, spring, h - spring, 1.175, z));
  // Connect successive mouldings from the back of the reveal outward.
  let last;
  for (const [r, top, z, col] of [[.85, 38.87, -.59, gray], [.85, 38.87, -.391, '#645f59'],
    [.923, 38.98, -.327, pale], [.976, 39.073, -.356, '#726b64'],
    [1.041, 39.178, -.192, '#898581'], [1.11, 39.249, -.129, pale],
    [1.173, 39.322, -.182, '#575350'], [1.21, 39.384, -.05, '#706a65'],
    [1.294, 39.514, .042, pale], [1.431, 39.68, 0, '#a3a19e']]) {
    const row = profile(r, top, z);
    if (last) {
      G.set(col);
      for (let j = 1; j < row.length; j++) G.quad(last[j - 1], last[j], row[j], row[j - 1]);
      for (const j of [0, row.length - 1]) {
        const down = ([x, , v]) => [x, floor, v];
        G.quad(last[j], row[j], down(row[j]), down(last[j]));
      }
    } else {
      for (let j = 1; j < row.length; j++) G.set('#9a948b').tri([0, spring, z], row[j - 1], row[j]);
    }
    last = row;
  }
  for (let j = 1; j < last.length; j++) {
    const a = last[j - 1], b = last[j];
    stone(G).quad(a, b, [b[0], 39.72, 0], [a[0], 39.72, 0]);
  }
  const h = (floor + lintel) / 2;
  G.set('#751615', .55).box(0, h, -.604, 1.70, lintel - floor, .086);
  G.set('#421618').box(0, h, -.555, .027, lintel - floor, .035);
  trim(G).box(0, lintel, -.524, 1.755, .076, .172);
  G.push(0, lintel, -.556);
  for (const d of sides) {
    foil(G, .284 * d, .392, 4, .204);
    trim(G).tor(.284 * d, .392, .01, .252, .034, 5, 18, 0);
  }
  foil(G, 0, .806, 4, .172);
  G.pop();
  for (const d of sides) {
    const x = d * .42;
    G.set('#661514').box(x, h + .418, -.55, .593, .943, .035)
      .box(x, h - .46, -.55, .593, .533, .035);
    for (const k of sides) G.set('#501310').bar([x, lintel - .11, -.528],
      [x + k * .299, lintel - .21, -.528], .022, 4);
    G.set(iron).box(.074 * d, floor + .941, -.501, .047, .325, .09);
    for (const [r, z] of [[1.017, -.19], [1.302, -.015]]) {
      G.set(gray).cyl(d * r, 36.319, z, .112, 2.082, 10);
      trim(G).cyl(d * r, 35.437, z, .159, .293, 10)
        .cyl(d * r, 37.306, z, .121, .164, 10, 1.48)
        .box(d * r, 37.413, z, .341, .079, .33);
    }
  }
  // Copper cap, four dark corner posts and warm glass.
  G.set(iron).box(0, 40.125, .215, .067, .08, .452);
  G.push(0, 40.184, .398);
  G.set('#f0c998', .37, .04, -.78).box(0, 0, 0, .215, .259, .215);
  for (const x of sides) for (const z of sides) {
    G.set(iron).box(x * .112, 0, z * .112, .025, .336, .025);
  }
  for (const d of sides) G.set(iron).box(0, d * .142, 0, .28, .041, .28);
  G.set('#426054', .52, .42).cyl(0, .278, 0, .217, .235, 4, .134, 0, Math.PI / 4)
    .cyl(0, .416, 0, .034, .099, 7);
  G.pop();
}

function belfries(G) {
  for (const x of towers) {
    const t = Math.sign(x);
    G.push(x, 0, vTower);
    // Leave a recess deep enough for the door reveals, without a
    // second stone wall across the glass or the two leaves.
    const depth = .68;
    stone(G).box(-t * depth / 2, 37.226, 0, 2 * radius - depth, 12.55, 2 * radius);
    G.push(t * (radius - depth / 2), 0, 0, 0, t * Q);
    stone(G).box(0, (39.72 + 43.501) / 2, 0, 2 * radius, 43.501 - 39.72, depth)
      .box(0, (30.951 + 35.29) / 2, 0, 2 * radius, 35.29 - 30.951, depth);
    for (const d of sides) stone(G).box(d * (radius + 1.431) / 2, (35.29 + 39.72) / 2,
      0, radius - 1.431, 39.72 - 35.29, depth);
    G.pop();
    cornice(G, radius * 2, 43.51, 3);
    cap(G, 0, 0, 2.08, 43.86, 46.61);
    G.push(0, 0, radius);
    G.set('#484653').cyl(0, 40.37, .07, .46, .08, 20, 1, Q);
    trim(G).tor(0, 40.37, .103, .51, .119, 6, 20, 0);
    G.pop().push(t * radius, 0, 0, 0, t * Q);
    portal(G);
    for (const k of [-1, 0, 1]) arch(G, k * .593, 41.28, .313, .858, '#444448', .071);
    G.pop().pop();
  }
}

export function church(G) {
  hall(G, -.12, 3.72, 17.32, 30.06, 38.58, 47.32, 0, true);
  hall(G, -.055, -.05, 16.18, 22.27, 39.51, 47.34, Q);
  crossing(G);
  belfries(G);
  rose(G);
  trim(G).tor(-.12, 47.86, front, .314, .107, 5, 15, 0)
    .box(-.12, 47.69, front, .096, .946, .15).box(-.12, 47.86, front, .51, .112, .16);
  for (const d of sides) {
    G.push(-.055 + d * 11.135, 0, -.05, 0, d * Q);
    for (const k of sides) grouped(G, 4.48 * k, 36.24);
    stone(G).box(0, 38.06, .17, 4.22, 6.46, .38);
    trim(G).box(0, 41.33, .16, 4.53, .198, .55);
    G.push(0, 0, .367);
    doorway(G, 35.22, 4.68, 2.42);
    G.pop();
    for (const k of sides) {
      trim(G).box(4.75 * k, 35.41, .116, 5.33, .18, .384);
      stone(G).box(7.22 * k, 37.39, .246, 1.18, 5.97, .603);
      trim(G).box(7.22 * k, 40.39, .282, 1.35, .176, .671);
    }
    G.pop();
    G.push(-.12 + d * 8.66, 0, 10.92, 0, d * Q);
    for (const k of [-1, 0, 1]) arch(G, k * 2.03, 36.27, .893, 1.43);
    G.pop();
  }
  for (const h of [35.16, 35.86]) trim(G).box(-.12, h, front, 17.5, .138, .25);
}

// Parish rooms around the court. The southern doorway and lancet
// positions are inferred. The ridges and the narrow arcade are surveyed.
function parish(G) {
  hall(G, -.43, -21.26, 11.42, 20.1, 47.23, 50.13, Q);
  hall(G, 13.24, -20.84, 10.22, 6.89, 47.09, 48.1, Q);
  stone(G).box(10.36, 44.17, -15.78, 1.1, 16.21, .962);
  trim(G).box(10.36, 52.26, -15.78, 1.29, .273, 1.16);
  hall(G, 0, -12.05, 10.46, 9.37, 42.12, 47.62);
  stone(G).box(-8.77, 37.15, -11.43, 4.63, 10.19, 7.56);
  cap(G, -8.77, -11.52, 2.27, 42.26, 44.99);
  trim(G).box(-8.77, 42.21, -11.43, 4.87, .249, 7.68);
  G.push(-10.49, 0, -21.15, 0, -Q);
  for (const y of [35.68, 39.46, 43.18]) {
    for (let k = -2; k <= 2; k++) arch(G, 1.92 * k, y, 1.01, 2.42);
  }
  G.pop();
  G.push(.07, 0, -27, 0, Math.PI);
  for (const y of [35.89, 39.71, 43.24]) for (let i = -4; i < 5; i++) arch(G, i * 2.16, y, .993, 2.17);
  G.pop();
  stone(G).box(24.66, 37.09, -18.08, 17.78, 13.76, 13.61)
    .box(12.56, 36.51, -11.13, 6.68, 11.01, 12.69);
  G.set('#ada59c', .89, 0, 0, 15).box(24.68, 43.99, -18.11, 18.04, .242, 13.85);
  for (let i = 0; i < 3; i++) G.set(gray).box(18.66 + 4.75 * i, 44.46, -17.9, 1.76, .88, 3.7);
  hall(G, 37.94, -2.97, 12.89, 33.49, 39.13, 45.35);
  for (const d of sides) {
    G.push(37.94 + 6.455 * d, 0, -2.97, 0, d * Q);
    for (let k = -5; k < 6; k++) arch(G, 2.72 * k, 35.48, 1.16, 2.63);
    G.pop();
  }
  G.push(37.94, 0, 13.78);
  grouped(G, 0, 37.2);
  for (const k of sides) arch(G, 3.46 * k, 35.36, 1.05, 2.43);
  G.pop();
  // Open passage below the cloister roof.
  for (let j = 0; j <= 6; j++) {
    const u = 14.94 + 2.87 * j;
    stone(G).box(u, 35.64, -8.41, .531, 7.45, .541);
    trim(G).box(u, 38.79, -8.41, .684, .268, .638);
  }
  tile(G).quad([14.88, 38.93, -8.04], [32.37, 38.93, -8.04],
    [32.37, 40.24, -11.47], [14.88, 40.24, -11.47]);
  trim(G).box(23.68, 38.87, -8.16, 17.51, .269, .31);
}

const hand = '#9c9d9b';
function approaches(W, G) {
  const decks = [], fences = [], ground = (u, v) => W.groundAt(...at(u, v));
  function run(u, v, y, x, z, h, width, n, railing = true) {
    const L = Math.hypot(x - u, z - v), r = width / 2;
    const p = (t, s, k) => [mix(u, x, t) - (z - v) * s / L, k, mix(v, z, t) + (x - u) * s / L];
    decks.push([...point(u, y, v), ...point(x, h, z), width]);
    if (G) {
      const count = n || 1;
      for (let j = 0; j < count; j++) {
        const a = j / count, b = (j + 1) / count, k = mix(y, h, a), top = mix(y, h, b);
        const low = n ? top : k;
        G.set(j % 2 ? '#aaa9a5' : '#a09e9a', .93, 0, 0, 15);
        G.quad(p(a, -r, low), p(a, r, low), p(b, r, top), p(b, -r, top));
        if (n) G.quad(p(a, -r, k), p(a, r, k), p(a, r, top), p(a, -r, top));
        for (const s of [-r, r]) G.quad(p(a, s, 32), p(b, s, 32), p(b, s, top), p(a, s, low));
      }
    }
    if (!railing) return;
    for (const s of [-r + .068, r - .068]) {
      const [a, , b] = p(0, s, y), [c, , d] = p(1, s, h);
      fences.push([...at(a, b), ...at(c, d), y - .11, h - y + 1.15]);
      if (!G) continue;
      G.set(hand, .47, .5);
      const posts = Math.ceil(L / 1.7);
      for (let i = 0; i <= posts; i++) {
        const t = (i + .03) / (posts + .06), k = mix(y, h, t);
        G.bar(p(t, s, k), p(t, s, k + .91), .029, 5);
      }
      for (const k of [.49, .91]) G.bar(p(0, s, y + k), p(1, s, h + k), .035, 6);
    }
  }
  for (const t of sides) {
    const a = t > 0 ? 11.435 : west - .363;
    if (t < 0) run(a - 1.82, -.05, ground(a - 1.82, -.05) + .028, a, -.05, 35.22, 2.88, 5);
    else {
      // The court falls across the doorway. Ease that cross slope to
      // a level landing before the first tread.
      const inner = a + 1.047, outer = inner + 2.29;
      for (let j = 0; j < 4; j++) {
        const v = -1.49 + j * .72, z = v + .72, m = (z + v) / 2;
        const low = ground(outer, v) + .05, high = ground(outer, z) + .05;
        decks.push([...point(outer, (low + high) / 2, m), ...point(inner, 35.074, m), z - v]);
        if (G) G.set('#a19e98', .88, 0, 0, 15).quad([inner, 35.074, v], [inner, 35.074, z],
          [outer, high, z], [outer, low, v]);
      }
      if (G) for (const v of [-1.49, 1.39]) stone(G).quad([inner, 35.074, v], [outer, ground(outer, v) + .05, v],
        [outer, 34.36, v], [inner, 34.36, v]);
      run(inner, -.05, 35.074, a, -.05, 35.22, 2.88, 2);
    }
    const x = t < 0 ? towers[0] - radius : towers[1] + radius, top = x + 1.59 * t;
    const n = t < 0 ? 5 : 7, foot = top + n * .348 * t;
    run(foot, vTower, ground(foot, vTower) + .026, top, vTower, 35.29, 2.91, n);
    run(top, vTower, 35.29, x - t * .03, vTower, 35.29, 2.91, 0, false);
    if (G) {
      stone(G).box(x + t * .777, 34.47, vTower + 1.467, 1.61, 1.58, .181);
      rail(G).bar([x, 36.2, vTower + 1.391], [top, 36.2, vTower + 1.391], .039, 6);
    }
    if (t < 0) run(x - .795, 7.95, ground(x - .795, 7.95) + .056, x - .795, vTower - 1.455, 35.29, 1.59, 0);
  }
  return [decks, fences];
}

export function stJohnsWalk(W) {
  return approaches(W, null);
}

const lights = [
  [[-17.04, 19.5], [-19.18, 43.46, 19.5]],
  [[5.74, 21.28], [5.93, 42.96, 23.44]]
];
export const ST_JOHNS_LAMPS = lights.map(([, [x, h, v]]) => point(x, h - .08, v));
const metal = '#85888a';
const blade = [-23.42, 40.05, 19.26, 2.31, .419];
const signs = [
  blade, [-28.32, 39.92, 18.6, .742, .76], [-27.48, 39.92, 18.7, .554, .751],
  [-20.18, 40.06, 19.56, .49, .614]
];

function street(G, W) {
  const ground = (x, v) => W.groundAt(...at(x, v));
  for (const [[u, v], [x, y, z]] of lights) {
    const h = ground(u, v), a = (u + x) / 2, b = (v + z) / 2, angle = Math.atan2(u - x, v - z);
    G.set(metal, .52, .47).cyl(u, (h + y - .63) / 2, v, .121, y - .63 - h + .2, 8, .64)
      .bar([u, y - .67, v], [a, y - .11, b], .056, 6)
      .bar([a, y - .11, b], [x, y, z], .05, 6)
      .box(x, y, z, .296, .136, .69, 0, angle);
    G.set('#f5e0ba', .41, 0, -.94).box(x, y - .08, z, .256, .08, .579, 0, angle);
  }
  // Horizontal mast from the opposite corner over Walnut Street.
  const u = -30.21, v = 18.05, h = ground(u, v);
  G.set(metal, .52, .48).cyl(u, (h + 40.45) / 2, v, .148, 40.6 - h, 8, .68)
    .bar([u, 39.94, v], [-17.82, 40.16, 19.54], .137, 8, .47);
  for (const [x, y, z, w, d] of signs) {
    G.set('#9fa09d').box(x, y, z, w, d, .06, 0, -.118);
    G.set(iron).box(x, y, z - .205, .081, .066, .414);
  }
  for (const x of [-26.12, -21.12]) {
    const z = v + (x - u) * .12, y = 39.94 + (x - u) * .018;
    G.set(iron).box(x, y - .61, z, .389, 1.081, .24);
    for (let i = 0; i < 3; i++) {
      G.set(iron).cyl(x, y - .249 - i * .34, z + .213, .154, .263, 9, 1, Q, 0, 0, true);
      G.set(i ? '#26262b' : '#ed231c', .42, .12, i ? 0 : .8)
        .cyl(x, y - .249 - i * .34, z + .129, .141, .063, 9, 1, Q);
    }
  }
  const pole = (x, z, top) => {
    const h = ground(x, z);
    G.set(metal, .47, .48).cyl(x, (top + h) / 2, z, .062, top - h + .13, 7);
  };
  pole(-12.62, 19.64, 37.43);
  G.set(iron).box(-12.62, 37.06, 19.64, .79, .439, .261).box(-12.62, 37.06, 19.64, .268, .438, .796);
  pole(7.8, 19.26, 37.28);
  G.set(gray).box(7.8, 36.86, 19.26, .806, .805, .05, 0, -.91);
  for (const v of [9.36, -6.54]) {
    pole(-14.39, v, 37.64);
    G.set('#426081').box(-14.39, 37.39, v, .377, .495, .044);
  }
}

// The hanging sign projects from the left of the great window.
function bracket(G) {
  G.push(-7.12, 38.19, 19.71, 0, -1.1);
  G.set(iron, .59, .47).box(-1.06, .46, 0, .107, 1.57, .307)
    .box(-.152, .8, 0, 1.93, .075, .094)
    .bar([-1.06, .08, 0], [-.58, .8, 0], .04)
    .tor(-.712, .973, 0, .171, .027, 4, 12, 0);
  for (const x of [-.36, .36]) G.cyl(x, .72, 0, .019, .193, 6);
  G.set(iron).box(0, 0, 0, 1.159, 1.313, .059);
  G.pop();
  G.set('#38322e').box(towers[0] - radius - .034, 36.58, 18.04, .068, .36, .57);
  G.set(gray).box(-17.04, 36.92, 19.637, .308, .56, .069);
}

function lettering(mesh) {
  const panel = (name, x, h, z, yaw, w, d, image) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), image);
    m.name = name;
    m.position.set(x, h, z);
    m.rotation.y = yaw;
    m.receiveShadow = true;
    mesh.add(m);
  };
  const black = '#22242c', white = '#eeeee6', red = '#ae2429';
  const cathedral = paintSign(419, 480, white, p => {
    p.fillStyle = black; p.font = 'bold 45px Georgia, serif';
    p.fillText("ST. JOHN’S", 210, 48, 370); p.fillText('CATHEDRAL', 210, 113, 375);
    p.fillText('Est. 1844', 210, 444);
    p.beginPath(); p.moveTo(124, 156); p.lineTo(296, 156);
    p.lineTo(296, 227); p.quadraticCurveTo(296, 302, 210, 391);
    p.quadraticCurveTo(124, 302, 124, 227); p.closePath();
    p.strokeStyle = black; p.lineWidth = 4; p.stroke();
    p.fillStyle = red; p.fillRect(201, 157, 18, 222); p.fillRect(124, 234, 171, 19);
    p.fillStyle = '#284684'; p.fillRect(125, 157, 76, 77);
    p.strokeStyle = white; p.beginPath(); p.moveTo(137, 169); p.lineTo(189, 222);
    p.moveTo(189, 169); p.lineTo(137, 222); p.stroke();
    p.fillStyle = white;
    for (let j = -2; j <= 2; j++) for (const d of sides) {
      const a = 163 + j * 12, b = 195 + j * d * 12;
      p.fillRect(a - 2, b - 6, 4, 12); p.fillRect(a - 6, b - 2, 12, 4);
    }
  }, 0);
  panel('st_johns_cathedral', -7.154, 38.19, 19.727, -1.1, 1.12, 1.279, cathedral);
  const plaque = paintSign(280, 176, '#332e2a', p => {
    p.fillStyle = '#dec6a0'; p.font = 'bold 41px Georgia, serif';
    ["St. John’s", 'Episcopal', 'Cathedral'].forEach((s, i) => p.fillText(s, 140, 36 + i * 52, 249));
  }, 0);
  panel('st_johns_plaque', towers[0] - radius - .075, 36.58, 18.04, -Q, .561, .352, plaque);
  const streetName = paintSign(940, 168, '#24655b', p => {
    p.strokeStyle = white; p.lineWidth = 6; p.strokeRect(4, 4, 932, 160);
    p.fillStyle = white; p.font = 'bold 107px sans-serif';
    signArrow(p, 70, 87, 84, 'left');
    p.fillText('Cumberland', 416, 92, 562);
    p.font = 'bold 47px sans-serif'; p.fillText('AVE  SW', 814, 48); p.fillText('500', 815, 117);
  }, 0);
  const yieldSign = turningYield();
  const stop = paintSign(244, 330, white, p => {
    p.fillStyle = black;
    ['LEFT TURN', 'ON RED', 'AFTER', 'STOP'].forEach((s, j) => {
      p.font = 'bold ' + [35, 49, 47, 76][j] + 'px sans-serif'; p.fillText(s, 122, 49 + j * 73, 216);
    });
  }, 0);
  const turn = paintSign(196, 246, white, p => {
    p.strokeStyle = black; p.lineWidth = 19; p.beginPath();
    p.moveTo(73, 173); p.lineTo(73, 98); p.lineTo(134, 98); p.stroke();
    p.fillStyle = black; p.beginPath(); p.moveTo(120, 72); p.lineTo(120, 124); p.lineTo(164, 98); p.fill();
    p.strokeStyle = red; p.lineWidth = 14; p.beginPath(); p.arc(98, 123, 87, 0, Math.PI * 2);
    p.moveTo(36, 61); p.lineTo(160, 185); p.stroke();
  }, 0);
  const names = ['cumberland_ave_sw', 'turning_vehicles_yield', 'left_turn_after_stop', 'no_right_turn'];
  signs.forEach(([x, h, z, w, d], i) => panel(names[i], x - .005, h, z + .037, -.118, w, d, [streetName, yieldSign, stop, turn][i]));
  const oneWay = paintSign(126, 222, white, p => {
    p.fillStyle = black; p.font = 'bold 41px sans-serif'; p.fillText('ONE', 63, 34); p.fillText('WAY', 63, 82);
    signArrow(p, 63, 155, 101, 'left');
  }, 0);
  panel('one_way', -17.04, 36.92, 19.682, 0, .295, .545, oneWay);
  const noEntry = paintSign(256, 256, white, p => {
    p.fillStyle = red; p.beginPath(); p.arc(128, 128, 123, 0, Math.PI * 2); p.fill();
    p.fillStyle = white; p.fillRect(25, 114, 206, 29);
    p.font = 'bold 34px sans-serif'; p.fillText('DO NOT', 128, 80); p.fillText('ENTER', 128, 178);
  }, 0);
  panel('do_not_enter', 7.772, 36.86, 19.282, -.91, .803, .803, noEntry);
}

// What changes the colors here after paint(). Listed in ownPaint.js, so that games can draw it up close too.
export const ST_JOHNS_PAINT = 'if (vM.w == 13.) diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb, .4);';

export function stJohns(W, add) {
  const G = new Geo();
  church(G);
  parish(G);
  approaches(W, G);
  street(G, W);
  bracket(G);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'st_johns_episcopal_cathedral';
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    scaled: { 13: [2.9, 2.4, 2.9] },
    color: ST_JOHNS_PAINT,
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
  lettering(mesh);
}
