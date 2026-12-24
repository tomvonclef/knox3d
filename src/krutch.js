// Krutch Park. Local u east along Union, v south along Market Street.
// W.city.ponds supplies three water surfaces. Follow their actual edges
// with low stone banks. Two channels too small for the original area
// filter lead past the island and under the downstream footbridge.
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';

const X = 100, Z = -223, A = .423, C = Math.cos(A), S = Math.sin(A);
const world = (u, y, v) => [X + C * u + S * v, y, Z - S * u + C * v];
const grade = (W, u, v) => W.groundAt(X + C * u + S * v, Z - S * u + C * v);
const point = ([u, v], h) => [u, h, v];
const mix = (a, b, f) => a + (b - a) * f;
const paving = g => g.set('#a9a49b', .89, 0, 0, 15);
const lamp = [25.46, 56.05];
export const KRUTCH_LAMPS = [world(lamp[0], 41.389, lamp[1])];

// OSM 1308877353, 1308877355. Width and bearing from both outlines,
// vertical profile from the returns on the spans and their approaches.
const bridges = [
  [28.68, 57.17, 31.2, 61.4, 2.329, 36.775, 36.84, 36.81],
  [43., 74.18, 47.54, 74.695, 2.476, 36.23, 36.266, 36.225]
];

// Limits of the paths at the two stone abutments. The west crossing
// leads onto the small round concrete landing in the middle of the fork.
function walks(W, g) {
  const decks = [], fences = [];
  const deck = (a, b, y, h, width) => decks.push([...world(a[0], y, a[1]), ...world(b[0], h, b[1]), width]);
  const edge = (a, b, y, h, height) => {
    const [x, , z] = world(a[0], 0, a[1]), [xx, , zz] = world(b[0], 0, b[1]);
    fences.push([x, z, xx, zz, Math.min(y, h) - .09, height + .09 + Math.abs(y - h)]);
  };
  for (const [i, [u, v, r, s, width, y, top, end]] of bridges.entries()) {
    const L = Math.hypot(r - u, s - v), c = (r - u) / L, d = (s - v) / L, half = width / 2;
    const at = (t, q = 0) => [u + c * t - d * q, v + d * t + c * q];
    const section = (a, b, ya, yb, span) => {
      const p = at(a), q = at(b);
      deck(p, q, ya, yb, width);
      if (!g) return;
      const [l, m, n, o] = [at(a, -half), at(a, half), at(b, half), at(b, -half)];
      paving(g).quad(point(l, ya), point(m, ya), point(n, yb), point(o, yb));
      const low = span ? .173 : .947;
      g.set('#76716d', .92, 0, 0, 5)
        .quad(point(l, ya), point(o, yb), point(o, yb - low), point(l, ya - low))
        .quad(point(n, yb), point(m, ya), point(m, ya - low), point(n, yb - low));
      if (span) {
        g.quad(point(o, yb - low), point(n, yb - low), point(m, ya - low), point(l, ya - low));
      } else {
        const t = a < 0 ? b : a, h = a < 0 ? yb : ya;
        const left = at(t, -half), right = at(t, half);
        g.quad(point(left, h), point(right, h), point(right, h - low), point(left, h - low));
      }
    };
    const apron = i ? 2.009 : 2.881;
    section(-apron, 0, grade(W, ...at(-apron)) + .028, y, false);
    section(0, L / 2, y, top, true);
    section(L / 2, L, top, end, true);
    if (i) section(L, L + 2.028, end, grade(W, ...at(L + 2.028)) + .028, false);
    else deck(at(L - .037), at(L + .746), end, end, width - .28);
    for (const side of [-1, 1]) {
      const offset = (half - .083) * side;
      edge(at(0, offset), at(L, offset), y, end, .233);
      if (g) {
        const start = at(0, offset), mid = at(L / 2, offset), finish = at(L, offset);
        const p = point(start, y + .065), q = point(mid, top + .065), r = point(finish, end + .065);
        g.set('#807367', .88, 0, 0, 5).bar(p, q, .115).bar(q, r, .115);
        for (const t of [0, L]) {
          const h = t === 0 ? y : end;
          const [a, b] = at(t, offset);
          g.set('#a49684', .91, 0, 0, 5).box(a, h - .229, b, .343, .929, .344, 0, -Math.atan2(d, c));
        }
      }
    }
    if (g) {
      for (let k = 1; k < 8; k++) {
        const t = L * k / 8, h = (k < 4 ? mix(y, top, k / 4) : mix(top, end, (k - 4) / 4)) + .002;
        g.set('#6c655d').bar(point(at(t, .114 - half), h), point(at(t, half - .114), h), .009, 4, 1, true);
      }
    }
  }

  // 1308943826. The top falls from 36.81 at the mouth of the bridge
  // to about 36.62 by the channel. Share that plane with the walk strips.
  const pad = [[30.2, 62], [30.2, 63.2], [30.6, 64.8], [31.4, 66], [32.5, 66.9], [33.6, 67.1],
    [34.8, 66.9], [35.5, 66.2], [35.8, 65.6], [36, 65], [36, 64.4], [35.7, 63.7], [35.1, 63],
    [34.7, 62.6], [33.9, 62.3], [33.1, 62.1], [32.6, 61.5], [32.2, 60.8]];
  const h = v => 36.81 - .034 * Math.max(v - 61.8, 0);
  const mid = [33.069, 64.411];
  if (g) {
    for (let i = 0; i < pad.length; i++) {
      const a = pad[i], b = pad[(i + 1) % pad.length], p = point(a, h(a[1])), q = point(b, h(b[1]));
      paving(g).tri(point(mid, h(mid[1])), p, q);
      g.set('#71675f', .83, 0, 0, 5).quad(p, q, point(b, 35.63), point(a, 35.63));
    }
  }
  // Fit each walk strip inside both cross-sections at its ends. The
  // first overlaps the bridge's short extension into the landing.
  const chord = v => {
    const cuts = [];
    for (let k = 0; k < pad.length; k++) {
      const [x, z] = pad[k], [r, s] = pad[(k + 1) % pad.length];
      if ((z > v) !== (s > v)) cuts.push(mix(x, r, (v - z) / (s - z)));
    }
    return [Math.min(...cuts), Math.max(...cuts)];
  };
  for (let j = 0; j < 24; j++) {
    const a = 61.04 + j * .25, b = a + .25, p = chord(a), q = chord(b);
    const left = Math.max(p[0], q[0]), right = Math.min(p[1], q[1]);
    const center = (left + right) / 2;
    deck([center, a], [center, b], h(a), h(b), right - left);
  }
  // The east edge of the planted bank drops sharply towards the
  // parking area. Stop at its foot before the coarse terrain grid
  // would take a walker underneath the slope.
  const toe = [[36.9, 33], [38.45, 38.9], [37.27, 42.6], [35.92, 46.44]];
  for (let i = 1; i < toe.length; i++) edge(toe[i - 1], toe[i], 35.13, 35.13, 2.55);

  // OSM 1308877352. Tie the outer edge of the west path into the
  // planted strip beside the water. The survey stays nearly level
  // here as the four-metre ground grid drops towards the stream.
  let prev;
  for (const [v, x, bank, h] of [
    [47.5, 28.2, 31.68, 36.794], [49, 29.6, 31.97, 36.763],
    [50.2, 30.5, 32.18, 36.72], [51.3, 31.1, 32.18, 36.725],
    [52.5, 31.4, 32.04, 36.758], [53.3, 31.2, 31.92, 36.763],
    [54.5, 30.3, 31.53, 36.737], [56.5, 29.68, 30.96, 36.768]
  ]) {
    // The last section ends flush with the north side of the apron.
    const left = Math.max(x - 1.88, 29.64 + (v - 56.57) * .596);
    const a = [left, v > 56 ? 36.774 : grade(W, left, v) + .021, v], b = [x, h, v];
    const row = [a, b, [bank - .28, h + .05, v], [bank, 36.255, v]];
    if (g && (!prev || v === 56.5)) {
      for (let i = 1; i < row.length; i++) {
        const p = row[i - 1], q = row[i];
        g.set('#655c49', .933, 0, 0, 5).quad(p, q, [q[0], 35.18, v], [p[0], 35.18, v]);
      }
    }
    if (prev) {
      const dv = v - prev[0][2], n = Math.ceil(dv / .312);
      for (let i = 0; i < n; i++) {
        const f = (i + .5) / n, u = mix(prev[0][0], a[0], f), t = mix(prev[0][2], v, f);
        deck([u, t], [mix(prev[1][0], x, f), t], mix(prev[0][1], a[1], f), mix(prev[1][1], h, f), dv / n);
      }
      if (g) {
        paving(g).quad(prev[0], a, b, prev[1]);
        g.set('#667535', .965, 0, 0, 5).quad(prev[1], b, row[2], prev[2]);
        g.set('#554631', .97, 0, 0, 5).quad(prev[2], row[2], row[3], prev[3]);
      }
    }
    prev = row;
  }
  edge([lamp[0] - .131, lamp[1]], [lamp[0] + .131, lamp[1]], grade(W, ...lamp), grade(W, ...lamp), 4.99);
  return [decks, fences];
}

export function krutchWalk(W) {
  return walks(W);
}

// Angular fieldstone and flatter slabs. All variations are local, so
// changing the number of stones leaves the rest of the city untouched.
function stone(g, rand, x, y, z, a, b, h, angle, base) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const ring = [], foot = [], cap = [];
  const n = 6 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const phi = Math.PI * 2 * (i + rand() * .231) / n;
    const dx = a * Math.cos(phi) * (.889 + rand() * .192), dz = b * Math.sin(phi) * (.868 + rand() * .205);
    const u = c * dx - s * dz, v = s * dx + c * dz;
    ring.push([x + u, y + h * (rand() * .248 - .104), z + v]);
    const r = .48 + rand() * .304;
    cap.push([x + u * r, y + h * (.69 + rand() * .28), z + v * r]);
    foot.push([x + u * .742, base, z + v * .742]);
  }
  const colour = ['#917660', '#947f69', '#a49078', '#826e5a', '#bcaa90', '#8c7d68', '#a18870'];
  g.set(colour[Math.floor(rand() * colour.length)], .913, 0, 0, 5);
  const high = [x, y + h, z];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    g.tri(cap[j], cap[i], high).quad(cap[i], cap[j], ring[j], ring[i]).quad(ring[i], ring[j], foot[j], foot[i]);
  }
}

// [u, v, water, rise to upper edge]. Build a continuous toe underneath
// each group of stones. Some four-metre terrain triangles dip over a
// metre below the outer edge of a pond before reaching the bank.
function bank(W, g, rand, line) {
  const edge = [];
  for (let k = 0; k + 1 < line.length; k++) {
    const a = line[k], b = line[k + 1];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .758);
    for (let i = 0; i < n; i++) edge.push(a.map((v, j) => mix(v, b[j], i / n)));
  }
  edge.push(line.at(-1));
  const rows = edge.map(([u, v, y, rise], i) => {
    const a = edge[Math.max(0, i - 1)], b = edge[Math.min(edge.length - 1, i + 1)];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]), dx = Math.sin(angle), dz = -Math.cos(angle);
    const offset = d => [u + d * dx, v + d * dz];
    const l = offset(-.088), m = offset(.389), n = offset(.998);
    const h = y + rise, floor = Math.min(grade(W, ...l) - .173, y - .238);
    return [point(l, floor), point(l, h - .092), point(m, h - .071), point(n, grade(W, ...n) - .086)];
  });
  for (let i = 0; i + 1 < edge.length; i++) {
    const r = rows[i], t = rows[i + 1];
    g.set('#746355', .96, 0, 0, 5).quad(r[0], t[0], t[1], r[1]).quad(r[1], t[1], t[2], r[2]);
    g.set('#665043', .94, 0, 0, 5).quad(r[2], t[2], t[3], r[3]);
    const a = edge[i], b = edge[i + 1], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    const y = (a[2] + b[2]) / 2, top = (a[3] + b[3]) / 2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]), angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const w = length * (.479 + rand() * .162), d = .237 + rand() * .133;
    const h = .079 + rand() * .068;
    stone(g, rand, x, y + top - .075, z, w, d, h, angle + (rand() - .5) * .409, y + top - .225);
    if (top > .245) stone(g, rand, a[0], y + .069, a[1], w, d * .918, .099, angle, y - .125);
  }
  for (const r of [rows[0], rows.at(-1)]) g.quad(r[0], r[1], r[2], r[3]);
}

// One short branch with exposed stones around the concrete landing,
// and a longer channel falling 75 cm toward the pond beside Clinch.
function channel(W, g, rand, rows) {
  const left = [], right = [];
  for (const [u, v, x, z, h, rise] of rows) {
    left.push([u, v, h, rise]);
    right.push([x, z, h, rise]);
  }
  bank(W, g, rand, left.reverse());
  bank(W, g, rand, right);
  for (let k = 0; k < rows.length - 1; k++) {
    const [u, v, x, z, h] = rows[k], [a, b, c, d, y] = rows[k + 1];
    g.set('#3e5751', .177, .343, 0, 5).quad([u, h, v], [a, y, b], [c, y, d], [x, h, z]);
    if (Math.abs(h - y) < .095) continue;
    for (const f of [.21, .58, .864]) {
      const w = rand() * .23 + .18;
      stone(g, rand, mix(u, x, f), h + .02, mix(v, z, f), w, w * .837, .046 + rand() * .133, f * 4, h - .22);
    }
  }
}

// Tree canopies obscure the stream from above. Near the first pool
// 3DEP has water returns near 36.52 and a bank rising to 37.75 several
// metres inside the mapped outline. Keep the outer mask for navigation.
// Each surveyed section runs from west to east across the planted slope.
function slopes(W, g) {
  const strip = (sections, colours) => {
    let previous;
    for (const [v, ...section] of sections) {
      const row = section.map(([x, h]) => [x, h ?? grade(W, x, v) - .103, v]);
      if (previous) for (let i = 1; i < row.length; i++) {
        g.set(colours[i - 1], .977, 0, 0, 5).quad(previous[i - 1], row[i - 1], row[i], previous[i]);
      }
      previous = row;
    }
  };
  strip([
    [31, [31.8], [32.2, 36.746], [33.3, 36.76], [34.5, 36.639], [35.2]],
    [32.99, [31.2], [31.7, 36.992], [33.5, 37.306], [35.1, 37.181], [36.9]],
    [34.3, [31.54, 36.516], [32.2, 36.986], [33.8, 37.414], [35.5, 37.28], [37.4]],
    [36.1, [31.98, 36.473], [32.5, 36.937], [34.28, 37.681], [36.57, 37.396], [38]],
    [38.9, [31.82, 36.486], [32.51, 37.06], [34.97, 37.723], [37.21, 37.353], [38.42]],
    [41.1, [30.83, 36.486], [31.57, 37.014], [33.24, 37.408], [36.56, 37.178], [37.66]],
    [42.6, [30.76, 36.437], [31.35, 36.978], [33.74, 37.314], [35.41, 37.102], [37.21]],
    [44.45, [31.34, 36.454], [31.9, 36.892], [33.79, 37.192], [34.8, 36.877], [36.1]],
    [46.44, [33.88, 36.493], [34.2, 36.792], [34.56, 36.893], [34.96, 36.752], [35.87]],
    [47.83, [34.85], [35.16], [35.6], [35.92], [36.29]]
  ], ['#53412b', '#5d532c', '#615336', '#4e452c']);

}

function ponds(W, g) {
  const rand = rng(130887);
  // The long reaches use the same simplified OSM boundaries as
  // city.dat, in park coordinates. Leave gaps at the shared weirs.
  const shore = (y, path) => bank(W, g, rand, path.map(([u, v, rise]) => [u, v, y, rise]));
  shore(36.56, [[31.454, 47.06, .231], [28.482, 42.212, .193], [27.047, 36.631, .222],
    [29.427, 33.536, .249], [32.314, 32.971, .237]]);
  shore(36.56, [[32.314, 32.971, .237], [31.80, 34.3, .34], [32.18, 36.1, .358],
    [32., 38.9, .362], [31.05, 41.1, .38], [30.95, 42.6, .364], [31.58, 44.45, .303],
    [34.026, 46.463, .29]]);
  // From the upper pool into the stream. The two ends of the step
  // coincide with the two adjoining planes at their actual heights.
  g.set('#66756a', .283, .249).quad([31.454, 36.56, 47.06], [34.026, 36.56, 46.463],
    [34.026, 36.34, 46.463], [31.454, 36.34, 47.06]);
  shore(36.34, [[34.026, 46.463, .424], [36.374, 50.261, .35], [35.63, 55.081, .21], [34., 57.673, .329]]);
  shore(36.34, [[32.561, 59.95, .23], [27.868, 62.334, .219], [27.69, 63.46, .186], [28.999, 65.913, .225],
    [28.342, 67.372, .174], [30.216, 68.326, .146], [37.8, 66.271, .212]]);
  shore(36.34, [[42.841, 67.32, .195], [32.741, 70.998, .137], [27.849, 70.66, .149],
    [25.884, 69.665, .168], [25.273, 67.855, .162], [26.372, 65.17, .131], [24.818, 63.264, .18],
    [25.571, 60.861, .239], [30.805, 57.515, .207], [32.179, 50.566, .341], [31.454, 47.06, .342]]);
  shore(35.59, [[43.943, 81.195, .376], [44.161, 86.557, .417], [42.473, 89.087, .29],
    [40.713, 89.83, .171], [40.056, 91.289, .178], [38.684, 91.658, .121], [34.713, 89.761, .149],
    [34.18, 86.56, .205], [36.173, 83.838, .345], [40.309, 80.985, .262], [40.71, 79.849, .351]]);

  // OSM 685712788 and 685712787. Water heights below the second
  // bridge are 35.75–35.85. Both ends meet the original open water.
  channel(W, g, rand, [
    [32.561, 59.95, 34, 57.673, 36.34, .277], [33.31, 61.31, 35.9, 59.1, 36.589, .193],
    [33.952, 62.072, 37.9, 60.9, 36.677, .136], [34.81, 62.398, 38.85, 62.1, 36.663, .141],
    [35.863, 63.531, 39.6, 63.5, 36.594, .151],
    [36.18, 65, 40.026, 64.336, 36.43, .187], [37.8, 66.271, 40.708, 65.482, 36.34, .207]
  ]);
  channel(W, g, rand, [
    [42.841, 67.32, 40.708, 65.482, 36.34, .189], [43.67, 67.96, 43.5, 65.2, 36.32, .192],
    [44.28, 68.42, 45.8, 66.2, 36.27, .221], [44.8, 68.8, 47.4, 67.6, 36.21, .194],
    [45.39, 70.45, 48.1, 69.6, 36.04, .212], [45.7, 71.7, 47.6, 72.4, 35.87, .226],
    [45.1, 73.4, 47.2, 73.6, 35.82, .142], [43.2, 76, 46.6, 75.7, 35.78, .139],
    [42.1, 78.4, 45, 78.6, 35.72, .267], [40.71, 79.849, 43.943, 81.195, 35.59, .324]
  ]);
  // Low stones beside the west approach. The larger one was prominent
  // in the early park view and still returns 37.2 in the 2016 survey.
  stone(g, rand, 27.162, 36.901, 59.311, .635, .458, .301, -.423, 36.11);
  stone(g, rand, 26.711, 36.794, 59.65, .384, .439, .211, .194, 36.2);
  stone(g, rand, 27.641, 36.714, 59.873, .394, .294, .172, .612, 36.04);
}

function post(W, g) {
  const [x, z] = lamp, y = grade(W, x, z);
  g.set('#242427', .57, .38).cyl(x, y + .091, z, .252, .239, 10)
    .cyl(x, y + .317, z, .179, .294, 10, .603).cyl(x, (y + 41.349) / 2, z, .083, 40.666 - y, 8, .752);
  for (const h of [y + .194, y + .469, 40.918, 41.015]) g.cyl(x, h, z, .124, .071, 9);
  g.cyl(x, 41.106, z, .084, .158, 10, 1.75).cyl(x, 41.601, z, .212, .118, 10, .485);
  g.set('#eae2bf', .413, .023, -.739).sph(x, 41.375, z, .193, 9, 6, 1.183);
}

export function krutch(W, add) {
  const g = new Geo();
  slopes(W, g);
  ponds(W, g);
  walks(W, g);
  post(W, g);
  const mesh = add(g, X, 0, Z, A);
  mesh.name = 'krutch_park';
  mesh.material = lit();
}
