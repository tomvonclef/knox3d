// South College on the Hill. Local x follows the long axis toward
// the parking stalls. Local z faces the lawn and Ayres Hall.
import { campusPosts, collegePosts } from './campusLamps.js';
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { paintSign, signArrow } from './signs.js';

const Q = Math.PI / 2, A = .443 - Q, C = Math.cos(A), S = Math.sin(A);
const X = -447.586, Z = 586.429;
const point = (x, z) => [X + x * C + z * S, Z - x * S + z * C];
const grade = (W, x, z) => W.groundAt(...point(x, z));
const LEFT = -13.92, RIGHT = 16.23, L = -5.26, R = 7.56, MID = 1.155;
const FRONT = 5.53, BACK = -6.58, FORE = 6.141, REAR = -7.182;
const RIDGE = -.528, SILL = 45.038, ENTRIES = [-6.934, 9.244];
const sides = [-1, 1];
const ivory = G => G.set('#f3ead5', .76, 0);
const stone = (G, color = '#c6b7a2') => G.set(color, .89, 0, 0, 15);
const brick = G => G.set('#985c42', .91, 0, 0, 28);
const metal = G => G.set('#36363c', .62, .38);
function pane(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}
function slab(G, l, r, n, s, lo, hi) {
  G.box((l + r) / 2, (lo + hi) / 2, (n + s) / 2, r - l, hi - lo, s - n);
}

// Views 139 and 141 resolve one ring of radial bricks on the top
// storey and two below. Keep the colour sequence independent of G.r.
export function collegeArch(G, x, top, upper) {
  const radius = 1.41, angle = Math.asin(.604 / radius), n = 15;
  const height = upper ? .113 : .226;
  const at = (j, rise, z) => {
    const a = angle * (2 * j / n - 1);
    return [x + (radius + rise) * Math.sin(a),
      top + .247 - radius + (radius + rise) * Math.cos(a), z];
  };
  const reds = ['#97583b', '#a56849', '#8a4e37', '#a36047'];
  for (let j = 0; j < n; j++) {
    const a = at(j, 0, .041), b = at(j + 1, 0, .041);
    ivory(G).quad([a[0], top, .032], [b[0], top, .032], b, a);
    G.set('#522f25').quad(a, b, at(j + 1, 0, .089), at(j, 0, .089));
    G.set('#c9a481').quad(at(j, 0, .082), at(j + 1, 0, .082),
      at(j + 1, height, .082), at(j, height, .082));
    for (let r = 0; r < (upper ? 1 : 2); r++) {
      const lo = r * .113 + .005, hi = lo + .102;
      const l = j + .064, h = j + .936;
      G.set(reds[(j + 2 * r + Math.floor(j / 3)) % 4], .91)
        .quad(at(l, lo, .089), at(h, lo, .089), at(h, hi, .089), at(l, hi, .089));
    }
  }
}

// Small segmental arches above the double-hung windows. Each light
// is three panes wide, with a deeper meeting rail half way up.
function window(G, x, y, h = 2.277) {
  const top = y + h / 2;
  pane(ivory(G), x, y, 1.208, h + .181, .026);
  collegeArch(G, x, top, y > 52);
  const glass = y > 52 ? '#91a6af' : y > 49 ? '#70878b' : '#364949';
  pane(G.set(shade(glass, .49 + G.r() * .894), .19, .31), x, y, 1.023, h, .044);
  for (const d of sides) pane(ivory(G), x + d * .171, y, .029, h, .061);
  for (let j = 1; j < 4; j++) pane(ivory(G), x, y + h * (.25 * j - .5), 1.083, j === 2 ? .077 : .027, .069);
  ivory(G).box(x, y - h / 2 - .092, .039, 1.345, .117, .128);
}
// The lower tie plates have scalloped edges and a raised central bolt.
// Alternating facet slopes let the highlights move with the sun.
export function collegeAnchor(G, x, y, big) {
  G.set('#71777b', .58, .44);
  if (big) {
    const rim = i => {
      const a = i * Math.PI / 20, r = i % 2 ? .198 : .218;
      return [x + r * Math.cos(a), y + r * Math.sin(a), i % 2 ? .013 : .039];
    };
    for (let i = 0; i < 40; i++) G.tri([x, y, .069], rim(i), rim(i + 1));
  } else G.cyl(x, y, .069, .118, .105, 12, 1, Q);
  G.set('#87898b', .52, .48).cyl(x, y, big ? .069 : .126, big ? .039 : .026, .034, 8, 1, Q);
}
function trim(G, x, w, eave) {
  brick(G).box(x, eave - .716, .049, w, .121, .12);
  ivory(G).box(x, eave - .52, .117, w, .172, .255);
  const count = Math.floor(w / .65);
  for (let i = 0; i < count; i++) {
    const u = x + w * ((i + .5) / count - .5);
    ivory(G).box(u, eave - .365, .531, .119, .178, .696);
  }
}
function wall(G, x, w, eave) {
  pane(brick(G), x, (eave + 39.4) / 2, w, eave - 39.4, 0);
  brick(G).box(x, 44.77, .026, w, .174, .071);
  trim(G, x, w, eave);
}
function longFace(G, back) {
  const t = back ? -1 : 1;
  G.push(0, 0, back ? REAR : FORE, 0, back ? Math.PI : 0);
  wall(G, t * MID, R - L, 56.594);
  for (const x of [-3.085, -.566, 2.846, 5.367]) {
    for (const y of [46.765, 50.337, 54.037]) window(G, t * x, y);
    if (back) window(G, t * x, 43.319, 1.625);
  }
  for (const x of [-4.58, -1.994, .21, 2.168, 4.246, 6.841]) {
    collegeAnchor(G, t * x, 55.732);
    if (x !== .21) collegeAnchor(G, t * x, 52.221, x > -4 && x < 6);
  }
  for (const x of [-3.085, 5.366]) collegeAnchor(G, t * x, 48.411);
  G.pop();
  G.push(0, 0, back ? BACK : FRONT, 0, back ? Math.PI : 0);
  for (const k of sides) {
    const x = MID + k * 10.74;
    wall(G, t * x, 8.665, 56.111);
    for (const u of [MID + k * 8.073, MID + k * 12.862]) {
      for (const y of [50.323, 54.011]) window(G, t * u, y, y > 52 ? 2.163 : 2.277);
      if (back || Math.abs(u) > 10) window(G, t * u, 46.766);
      if (back) window(G, t * u, 43.319, 1.625);
    }
    for (const y of [48.407, 52.215, 55.31]) for (const u of [x, MID + k * 14.488]) {
      collegeAnchor(G, u * t, y, y < 54);
    }
    metal(G).cyl(t * (MID + k * 6.531), 48.319, .13, .071, 14.221, 6);
  }
  G.pop();
}
function endFace(G, north) {
  const t = north ? 1 : -1;
  G.push(north ? LEFT : RIGHT, 0, RIDGE, 0, -t * Q);
  wall(G, 0, FRONT - BACK, 56.111);
  for (const d of sides) window(G, d * 3.321, 54.023, 2.165);
  for (const u of [-3.329, -1.119, 1.119, 3.329]) {
    window(G, t * u, 50.316);
    if (north || Math.abs(u) > 2) window(G, t * u, 46.765);
  }
  if (north) {
    window(G, 4.577, 50.316);
    pane(ivory(G), -3.326, 43.137, 1.255, 1.732, .021);
    for (let i = 0; i < 10; i++) metal(G).box(-3.326, 42.429 + .157 * i, .063, 1.153, .113, .09, -.35);
    G.set('#c1b9a8').box(-1.129, 43.026, .048, 1.013, 2.169, .099);
    metal(G).box(-1.525, 43.048, .13, .131, .055, .064).box(-1.129, 44.307, .12, .366, .168, .244);
  }
  if (!north) {
    // The parking end has four anchors per course. Only the corner
    // pair lines up with the small disks along the eave.
    for (const x of [-5.47, -1.28, 1.28, 5.57]) collegeAnchor(G, x, 55.49, false);
    for (const x of [-5.47, -4.16, -1.39, 5.57])
      for (const y of [48.29, 52.113]) collegeAnchor(G, x, y, true);
  } else for (const x of [-5.553, -2.378, .061, 2.372, 5.557]) {
    for (const y of [48.419, 52.216, 55.339]) collegeAnchor(G, x, y, y < 53);
  }
  G.pop();
}
function envelope(G) {
  for (const back of [true, false]) {
    longFace(G, back);
    endFace(G, back);
  }
  for (const x of [L, R]) for (const [n, s] of [[REAR, BACK], [FRONT, FORE]]) {
    slab(brick(G), x - .027, x + .027, n - .012, s + .012, 39.403, 56.562);
  }
  // The north flue rises through the end hip.
  brick(G).box(-14.151, 49.367, -5.183, .896, 17.971, 1.317);
  stone(G, '#9f947f').box(-14.151, 58.361, -5.183, .957, .091, 1.349);
}

// Two overlapping standing-seam hips. The short central ridge runs
// at right angles to the long ridge, 42 cm above it in the survey.
function hip(G, w, d, run, low, high, pitch, short = false) {
  const r = w - run;
  const color = short ? '#3d3940' : '#454650';
  slab(ivory(G), -w + .044, w - .044, -d + .044, d - .044, low - .263, low - .097);
  slab(metal(G), -w, w, -d, d, low - .116, low);
  for (const s of sides) {
    const a = [-w, low, s * d], b = [w, low, s * d];
    const p = [-r, high, 0], q = [r, high, 0];
    G.set(color, .58, .36).quad(a, b, q, p)
      .tri([s * w, low, -d], [s * w, low, d], [s * r, high, 0]);
    metal(G).bar(a, p, .048, 4, 1, true).bar(b, q, .048, 4, 1, true);
    const n = Math.round(2 * w / pitch);
    for (let i = 1; i < n; i++) {
      const x = w * (2 * i / n - 1), t = Math.min(1, (w - Math.abs(x)) / run);
      const f = h => [x, low + (high - low) * t + h, s * d * (1 - t)];
      G.quad([x, low, s * d], [x, low + .039, s * d], f(.039), f(0));
    }
    const m = Math.round(2 * d / pitch);
    for (let i = 1; i < m; i++) {
      const z = d * (2 * i / m - 1), t = 1 - Math.abs(z) / d;
      const f = h => [s * (w - run * t), low + (high - low) * t + h, z];
      G.quad([s * w, low, z], [s * w, low + .04, z], f(.04), f(0));
    }
  }
  metal(G).bar([-r, high, 0], [r, high, 0], .059, 5);
}
function roof(G) {
  G.push(1.183, 0, -.572);
  hip(G, 15.96, 7.056, 6.963, 56.115, 59.902, .503);
  G.push(0, 0, 0, 0, Q);
  hip(G, 7.691, 6.976, 6.635, 56.594, 60.325, .504);
  G.pop();
  for (const [u, v] of [[-.48, -3.74], [.28, -4.35], [1.86, -3.41]]) {
    const y = 60.32 - (Math.abs(v) - .8) * .542;
    G.set('#92918f', .49, .37).cyl(u, y + .208, v, .171, .718, 7)
      .cyl(u, y + .551, v, .231, .061, 7);
  }
  G.pop();
}
function doorway(G) {
  const h = SILL + 2.151;
  ivory(G).box(0, h - 1.086, .034, 1.61, 2.179, .09)
    .tor(0, h, .062, .735, .085, 5, 16, 0, 0, 0, Math.PI);
  for (let i = 0; i < 12; i++) {
    const p = j => [.729 * Math.cos(j * Q / 6), h + .728 * Math.sin(j * Q / 6), .033];
    G.set('#3a4849', .18, .32).tri([0, h, .033], p(i), p(i + 1));
  }
  for (let i = -2; i <= 2; i++) pane(ivory(G), i * .218, h + .294, .032, .787 - i * i * .038, .068);
  for (const d of sides) {
    const x = d * .38;
    pane(G.set('#d8cfb9'), x, SILL + 1.031, .689, 2.068, .092);
    for (const side of sides) for (let j = 0; j < 3; j++) {
      const u = x + .143 * side, y = SILL + .394 + j * .654;
      pane(G.set('#bcae98'), u, y, .219, .542, .103);
      pane(ivory(G), u, y - .009, .175, .491, .112);
    }
    G.set('#4c3622', .52, .45).box(d * .092, SILL + .91, .133, .124, .308, .038)
      .box(d * .092, SILL + .91, .176, .03, .248, .058);
  }
}
function porch(G, end) {
  const span = end ? 1.756 : 2.071, reach = end ? 2.067 : 2.971;
  doorway(G);
  for (const s of sides) {
    const x = s * span;
    slab(brick(G), x - .244, x + .244, -.045, reach + .248, 41.26, 45.793);
    slab(stone(G, '#d6c1a4'), x - .266, x + .266, -.078, reach + .279, 45.793, 45.9);
    for (const z of [.299, reach]) {
      ivory(G).box(x, 45.976, z, .538, .152, .548)
        .cyl(x, 47.076, z, .173, 2.111, 10, .81)
        .cyl(x, 46.107, z, .229, .127, 10, .79)
        .cyl(x, 48.067, z, .153, .169, 10, 1.461)
        .box(x, 48.174, z, .478, .114, .482);
    }
  }
  const w = span + .446, d = reach + .497;
  slab(ivory(G), -w + .262, w - .262, -.045, d - .219, 48.192, 48.379);
  slab(ivory(G), -w + .144, w - .144, -.056, d - .115, 48.379, 48.581);
  G.push(0, 0, (d - .118) / 2);
  hip(G, w, (d + .118) / 2, d * .462, 48.687, 49.061, .435, true);
  metal(G).cyl(0, 48.132, 0, .036, .264, 5).cyl(0, 48.027, 0, .123, .071, 6);
  G.set('#ffe7a4', .34, .13, -.81).sph(0, 47.914, 0, .102, 8, 5, 1.3);
  G.pop();
}
// The four accessible-parking posts line the grassy side of the walk,
// one pair on each side of the short path to the doors.
const stalls = [[22.345, 2.398], [22.661, 6.566], [22.649, 12.05], [22.979, 16.616]];
const BENCH = [.641, 14.509], SIGN = [1.11, 11.886];
// At the north corner the sidewalk bends between a low curved brick
// planter and the raised concrete edge of the uphill bed. Dimensions
// follow the survey and the view from below the globe lamp.
function gardenWalk(G, deck, fence) {
  // Each station gives x, paving edges, then finished height.
  const paving = [
    [-31.165, -10.241, -6.126, 41.694], [-30.289, -10.145, -6.15, 41.709],
    [-29.381, -10.032, -6.182, 41.725], [-28.665, -9.912, -6.203, 41.742],
    [-27.922, -9.672, -6.221, 41.752], [-27.342, -9.433, -6.238, 41.753],
    [-26.781, -9.179, -6.252, 41.754], [-26.341, -8.974, -6.272, 41.755],
    [-25.341, -10.352, -6.694, 41.756], [-24.17, -10.344, -6.674, 41.757],
    [-23.109, -10.331, -6.787, 41.759], [-22.38, -10.297, -7.128, 41.765],
    [-21.61, -10.214, -7.61, 41.778], [-20.244, -10.132, -8.398, 41.816]
  ];
  // The last turn in the seat runs across the path, ending in a
  // squared pier. Wrap the brick courses and coping around this end.
  const bench = paving.slice(0, 8).map(([x, z]) => [x, z]);
  bench.push([-26.341, -7.927]);
  const lip = paving.slice(7).map(([x, , z]) => [x, z]);
  const strip = (points, dx, dz, top, masonry) => {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1], [u, v] = points[i];
      const offset = (j, f, h) => {
        const [a, b] = points[j];
        const turn = masonry && j === points.length - 1;
        return [a + (turn ? .238 : dx) * f, h, b + (turn ? 0 : dz) * f];
      };
      const a0 = offset(i - 1, .5, 0), b0 = offset(i, .5, 0);
      fence(a0[0], a0[2], b0[0], b0[2], 41.31, top - 41.31);
      if (!G) continue;
      const a = (f, h) => offset(i - 1, f, h), b = (f, h) => offset(i, f, h);
      const color = masonry ? '#864a39' : '#aea698';
      const side = (f, lo, hi) => G.quad(a(f, lo), b(f, lo), b(f, hi), a(f, hi));
      G.set(color, .93, 0, 0, masonry ? 16 : 15);
      side(0, 41.21, top);
      side(1, 41.21, top);
      G.quad(a(0, top), a(1, top), b(1, top), b(0, top));
      if (i === 1) G.quad(a(0, 41.21), a(0, top), a(1, top), a(1, 41.21));
      if (i === points.length - 1) G.quad(b(0, 41.21), b(0, top), b(1, top), b(1, 41.21));
      if (!masonry) continue;
      G.set('#c5b6a2', .98);
      for (let j = 0; j < 5; j++) side(-.009, top - .104 - .078 * j, top - .094 - .078 * j);
      const n = Math.ceil(Math.hypot(u - x, v - z) / .097);
      for (let j = 0; j < n; j++) {
        const p = (f, t, h) => a(f, h).map((v, k) => v * (1 - t) + b(f, h)[k] * t);
        const l = (j + .451) / n, r = (j + .549) / n;
        G.quad(p(0, l, top + .002), p(1, l, top + .002), p(1, r, top + .002), p(0, r, top + .002));
        G.quad(p(-.009, l, top), p(-.009, r, top), p(-.009, r, top - .098), p(-.009, l, top - .098));
      }
    }
  };
  strip(bench, .083, -.214, 42.123, true);
  strip(lip, .063, .243, 42.052, false);
  for (let i = 1; i < paving.length; i++) {
    const [x, l0, r, h] = paving[i - 1], [u, p, q, k] = paving[i];
    const l = i === 8 ? -10.352 : l0;
    const left = Math.max(l, p), right = Math.min(r, q), mid = (left + right) / 2;
    // Leave the turned end of the brick seat outside the walk width.
    if (i === 8) {
      const tip = -7.926, center = (tip + right) / 2;
      deck(x, h, center, x + .239, h, center, right - tip);
      deck(x + .239, h, mid, u, k, mid, right - left);
    } else {
      deck(x, h, mid, u, k, mid, right - left);
    }
    if (!G) continue;
    stone(G, i % 3 ? '#bbb6ab' : '#b5b0a7').quad([x, h, l], [x, h, r], [u, k, q], [u, k, p]);
    const skirt = (x, z, u, v, h, k) => G.quad([x, h, z], [u, k, v], [u, 41.214, v], [x, 41.214, z]);
    skirt(x, l, u, p, h, k);
    skirt(x, r, u, q, h, k);
    if (i === 1 || i === 8) skirt(x, l, x, i === 8 ? l0 : r, h, h);
    if (i === paving.length - 1) skirt(u, p, u, q, k, k);
  }
}

// Views 139, 141 and 145. Follow the two curb returns independently
// so the flush entrance between them stays open to the parking stalls.
export function collegeCurb(G, W) {
  const p = (x, z, h) => [x, grade(W, x, z) + h, z];
  function curb(line) {
    let prev;
    for (let i = 0; i < line.length; i++) {
      const [x, z] = line[i], a = line[Math.max(0, i - 1)], b = line[Math.min(i + 1, line.length - 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      const row = [[-.082, -.062], [-.082, .093], [-.062, .115],
        [.062, .115], [.082, .093], [.082, -.062]].map(([r, h]) => p(x - r * dz / len, z + r * dx / len, h));
      if (prev) for (let j = 0; j < 5; j++) {
        stone(G, j === 2 ? '#d5cdbb' : '#afa999')
          .quad(prev[j], prev[j + 1], row[j + 1], row[j]);
      }
      if (!i || i === line.length - 1) {
        const face = i ? row : row.slice().reverse();
        for (let j = 1; j < 5; j++) stone(G).tri(face[0], face[j], face[j + 1]);
      }
      prev = row;
    }
  }
  curb([[21.23, 7.45], [21.92, 7.45], [22.26, 7.39], [22.55, 7.21],
    [22.79, 6.95], [22.92, 6.63], [22.94, 6.35], [22.89, 5.4], [22.79, 4.3],
    [22.72, 3.18], [22.58, 2.24], [22.43, 1.86], [22.19, 1.61], [21.85, 1.42]]);
  curb([[21.43, 10.63], [22.02, 10.63], [22.35, 10.68], [22.66, 10.81],
    [22.89, 11.05], [23.02, 11.36], [23.04, 11.72], [23.05, 12.55], [23.09, 13.7],
    [23.14, 14.8], [23.19, 15.9], [23.23, 17.1], [23.25, 17.75]]);

  // Two blue-grey warning plates. Short strips follow the slope, with
  // a dark seam between the panels. Each stud is a low four-sided cap.
  for (const z of [8.77, 9.66]) {
    for (let j = 0; j < 4; j++) {
      const a = z + .004 + j * .22, b = a + .22;
      G.set('#8797a1', .62, .32).quad(p(22.44, a, .017), p(22.44, b, .017),
        p(23.05, b, .017), p(23.05, a, .017));
    }
    G.set('#52606a', .57, .35);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 15; j++) {
      const x = 22.475 + .06 * i, v = z + .039 + .058 * j, top = p(x, v, .026);
      const rim = [p(x - .015, v, .016), p(x, v + .015, .016),
        p(x + .015, v, .016), p(x, v - .015, .016)];
      for (let k = 0; k < 4; k++) G.tri(rim[k], rim[(k + 1) % 4], top);
    }
  }
  for (const [x, z] of [[23.6, 10.3], [23.74, 9.54]]) {
    G.set('#655f57', .72, .28);
    const ring = i => p(x + .158 * Math.cos(i * Q / 4), z - .158 * Math.sin(i * Q / 4), .014);
    for (let i = 0; i < 16; i++) G.tri(p(x, z, .014), ring(i), ring(i + 1));
  }
}

function approaches(W, G) {
  const decks = [], fences = [];
  const deck = (x, h, z, u, k, v, w) => {
    const [a, b] = point(x, z), [c, d] = point(u, v);
    decks.push([a, h, b, c, k, d, w]);
  };
  const fence = (x, z, u, v, h, tall) => fences.push([...point(x, z), ...point(u, v), h, tall]);
  for (const x of ENTRIES) {
    const edge = FRONT + 3.237;
    const h = grade(W, x, 10.737) + .041;
    deck(x, SILL, FRONT, x, SILL, edge, 3.674);
    deck(x, SILL, edge, x, h, 10.737, 3.674);
    for (const d of sides) fence(x + d * 2.071, FRONT, x + d * 2.071, edge, 44.362, 3.89);
    if (G) {
      G.push(x, 0, FRONT);
      porch(G, false);
      G.pop();
      slab(stone(G), x - 1.879, x + 1.879, FRONT - .04, edge, 44.173, SILL);
      const u = x - 1.837, v = x + 1.837;
      stone(G, '#b5ab9d').quad([u, SILL, edge], [u, h, 10.737], [v, h, 10.737], [v, SILL, edge]);
      for (const a of [u, v]) G.quad([a, SILL, edge], [a, h, 10.737], [a, h - .45, 10.737], [a, SILL - .43, edge]);
    }
  }
  // The parking-side hood rests on a deep, solid brick base on
  // the downhill side. The nearby bend of the walk is at lawn level.
  const end = RIGHT + 2.316;
  deck(RIGHT, SILL, RIDGE, end, SILL, RIDGE, 3.031);
  for (const d of sides) fence(RIGHT, RIDGE + d * 1.756, end, RIDGE + d * 1.756, 41.73, 6.55);
  fence(end, RIDGE - 1.756, end, RIDGE + 1.756, 41.73, 3.308);
  if (G) {
    G.push(RIGHT, 0, RIDGE, 0, Q);
    porch(G, true);
    G.pop();
    slab(brick(G), RIGHT - .031, end, RIDGE - 1.884, RIDGE + 1.884, 41.48, SILL - .129);
    slab(stone(G), RIGHT - .047, end + .018, RIDGE - 1.915, RIDGE + 1.915, SILL - .129, SILL);
  }
  for (const [x, z] of stalls) fence(x, z - .09, x, z + .09, grade(W, x, z) - .139, 2.39);
  for (const [x, z] of [BENCH, SIGN]) fence(x - .917, z, x + .917, z, grade(W, x, z) - .143, 1.46);
  fence(-23.32, 7.211, -17.011, 7.211, 44.124, 1.861);
  fence(-17.95, -6.97, -16.32, -6.97, 41.388, 1.761);
  gardenWalk(G, deck, fence);
  return [decks, fences];
}

// The globe lamps follow the walks. Restrict the building furniture
// to the black bench in the planting bed and the north bike racks.
function furniture(G, W) {
  G.push(BENCH[0], grade(W, ...BENCH), BENCH[1]);
  for (const d of sides) {
    metal(G).box(.909 * d, .243, 0, .044, .511, .469)
      .box(.909 * d, .664, -.134, .041, .469, .042)
      .box(.909 * d, .618, .034, .059, .043, .447);
  }
  for (let i = -14; i <= 14; i++) {
    G.box(i * .063, .456, 0, .046, .061, .487)
      .box(i * .063, .682, -.239, .046, .454, .036, -.113);
  }
  metal(G).box(0, .914, -.268, 1.925, .04, .059);
  G.pop();
  for (let j = 0; j < 8; j++) {
    const x = -23.32 + j * .901, z = 7.211, h = grade(W, x, z);
    metal(G).tor(x, h + .504, z, .331, .029, 4, 10, 0, Q, 0, Math.PI);
    for (const d of sides) G.cyl(x, h + .186, z + d * .331, .029, .644, 5);
  }
  // Utility cabinets below the chimney.
  for (const x of [-17.658, -16.799]) {
    const y = grade(W, x, -6.97);
    G.set('#858780', .66, .26).box(x, y + .557, -6.97, .857, 1.449, .891);
    pane(ivory(G), x, y + 1.049, .279, .107, -6.508);
  }
}
export function collegeBeds(row) {
  row(point, -22.68, 5.716, -14.67, 5.716, 4.11, 1.496);
  row(point, -14.19, 7.042, -10.028, 7.042, 1.082, .729);
  row(point, 12.207, 6.841, 15.173, 6.841, .989, .733);
  row(point, -4.131, 10.36, 5.209, 10.36, .924, .59);
  row(point, -3.918, 12.93, 4.902, 12.93, .572, .553);
  // Rounded topiary at both corners of the porch. The upper growth
  // narrows towards the tip, well above the waist-high foundation bed.
  for (const [x, z] of [[15.26, 6.43], [18.146, 3.792]]) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 4, u = .626 * Math.cos(a), v = .626 * Math.sin(a);
      row(point, x - u, z - v, x + u, z + v, 3.67, 1.013);
    }
    row(point, x, z, x, z, 4.34, 1.155);
  }
  // Groundcover follows the curved concrete border on the uphill
  // side of the north walk. Leave a gap at the utility cabinets.
  row(point, -28.59, -5.635, -26.51, -5.741, .672, .56);
  row(point, -26.13, -5.882, -25.17, -6.111, .706, .569);
  row(point, -25.17, -6.111, -23.247, -6.142, .688, .61);
  row(point, -22.837, -6.283, -20.348, -7.728, .735, .634);
  row(point, -27.827, -4.824, -23.77, -5.092, .572, .739);
  row(point, -23.48, -5.103, -20.055, -6.525, .728, .748);
  row(point, -26.885, -3.784, -20.027, -4.819, .512, .737);
  // The clipped broadleaf hedge is opposite, beyond the globe lamp.
  row(point, -26.126, -11.294, -22.61, -11.257, 2.29, .858);
}

function signPosts(G, W) {
  const [x, z] = SIGN, h = grade(W, x, z);
  for (const d of sides) metal(G).cyl(x + d * .701, h + .709, z, .041, 1.693, 7);
  G.set('#eb912c').box(x, h + 1.087, z, 1.321, .864, .082);
  for (const [u, v] of stalls) {
    const y = grade(W, u, v);
    metal(G).box(u, y + 1.084, v, .057, 2.281, .057);
    for (const [b, d] of [[1.986, .473], [1.576, .15], [1.166, .511]]) {
      G.set('#d5d3c9', .62, .33).box(u + .04, y + b, v, .033, d, .309);
    }
  }
}
function signs(mesh, W) {
  const plate = (name, mat, x, y, z, w, h, a = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.name = name;
    m.position.set(x, y, z);
    m.rotation.y = a;
    mesh.add(m);
  };
  const campus = paintSign(640, 420, '#f4a036', p => {
    p.fillStyle = '#464a52';
    p.fillRect(8, 46, 624, 326);
    p.fillStyle = '#b64d1b';
    p.font = 'bold 44px serif';
    p.fillText('T', 320, 25);
    p.fillStyle = '#fff';
    p.font = 'bold 56px sans-serif';
    p.fillText('South College', 320, 181);
    p.font = '38px sans-serif';
    p.fillText('Circle Drive', 320, 306);
  }, 0);
  plate('south_college_board', campus, SIGN[0], grade(W, ...SIGN) + 1.087, SIGN[1] + .05, 1.319, .864);
  const access = (p, x, y) => {
    p.fillStyle = '#164693';
    p.fillRect(x - 54, y - 59, 108, 118);
    p.fillStyle = p.strokeStyle = '#fff';
    p.beginPath(); p.arc(x - 7, y - 37, 9, 0, 4 * Q); p.fill();
    p.lineWidth = 7;
    p.beginPath(); p.arc(x - 12, y + 14, 24, .37, 4.375); p.stroke();
    p.beginPath(); p.moveTo(x - 8, y - 26); p.lineTo(x - 3, y + 6);
    p.lineTo(x + 17, y + 6); p.lineTo(x + 29, y + 28); p.lineTo(x + 38, y + 24);
    p.moveTo(x - 4, y - 8); p.lineTo(x + 16, y - 8); p.stroke();
  };
  const reserved = paintSign(240, 366, '#faf9f2', p => {
    p.strokeStyle = p.fillStyle = '#187666';
    p.lineWidth = 5; p.strokeRect(8, 8, 224, 350);
    p.font = 'bold 43px sans-serif';
    p.fillText('RESERVED', 120, 49, 196);
    p.fillText('PARKING', 120, 101, 194);
    signArrow(p, 120, 313, 161, 'both');
    access(p, 120, 211);
  }, 0);
  const fine = paintSign(240, 122, '#164693', p => {
    p.strokeStyle = p.fillStyle = '#faf9f2';
    p.lineWidth = 6; p.strokeRect(6, 6, 228, 110);
    p.font = 'bold 53px sans-serif';
    p.fillText('$200 FINE', 120, 63, 214);
  }, 0);
  const notice = paintSign(240, 396, '#faf9f2', p => {
    access(p, 120, 85);
    p.strokeStyle = p.fillStyle = '#364759';
    p.lineWidth = 3;
    p.strokeRect(6, 6, 228, 384);
    p.font = 'bold 17px sans-serif';
    ['UT Accessible Permit Required', 'in addition to state-issued', 'placard/plate'].forEach((line, j) =>
      p.fillText(line, 120, 177 + j * 24, 214));
    p.font = '15px sans-serif';
    p.fillText('For more information including visitor', 120, 266, 212);
    p.fillText('accessible parking regulations', 120, 291, 210);
    p.fillText('or call 865-974-6031', 120, 355, 209);
  }, 0);
  for (const [x, z] of stalls) {
    const h = grade(W, x, z);
    plate('south_college_reserved', reserved, x + .064, h + 1.986, z, .306, .473, Q);
    plate('south_college_fine', fine, x + .064, h + 1.576, z, .306, .15, Q);
    plate('south_college_access', notice, x + .064, h + 1.166, z, .306, .511, Q);
  }
}
export function southCollegeWalk(W) {
  return approaches(W);
}
export function southCollege(W, add) {
  const G = new Geo();
  G.r = rng(44);
  envelope(G);
  roof(G);
  approaches(W, G);
  collegeCurb(G, W);
  furniture(G, W);
  signPosts(G, W);
  campusPosts(G, W, collegePosts, X, Z, A);
  const mesh = add(G, X, 0, Z, A);
  mesh.material = lit();
  mesh.name = 'south_college';
  const p = [[LEFT, FRONT], [L, FRONT], [L, FORE], [R, FORE], [R, FRONT], [RIGHT, FRONT],
    [RIGHT, BACK], [R, BACK], [R, REAR], [L, REAR], [L, BACK], [LEFT, BACK]];
  mesh.userData.solidWalls = p.map((a, i) => [...a, ...p[(i + 1) % p.length], 39.4, i === 2 || i === 8 ? 56.594 : 56.115]);
  signs(mesh, W);
}
