// Krutch Park. Local u east along Union, v south along Market Street.
// W.city.ponds supplies three water surfaces. Follow their actual edges
// with low stone banks. Two channels too small for the original area
// filter lead past the island and under the downstream footbridge.
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { A, JOINTS, X, Z, grade, world } from './krutchGround.js';
import { FALL, bedEdges, footing, krutchBanks, northWall, pebble, toWall, westWall } from './krutchBanks.js';
import { BENCH, CABINET, FENCE, MONUMENT, PUMP, SCREEN, benches, bins, columns, krutchFixtures, lampPosts } from './krutchFixtures.js';
import { works } from './krutchArt.js';
import { krutchLettering } from './krutchLettering.js';
import { angleByte, byteAngle, pavings } from './sidewalks.js';
import { krutchStems } from './krutchTrees.js';
import { krutchWater } from './krutchWater.js';

const point = ([u, v], h) => [u, h, v];
const mix = (a, b, f) => a + (b - a) * f;
const inside = (P, u, v) => P.reduce((hit, [a, b], i) => {
  const [c, d] = P.at(i - 1);
  return (b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b) ? !hit : hit;
}, false);
const paving = g => g.set('#9d9b92', .89, 0, 0, 35);

// OSM 1308877353, 1308877355. Width and bearing from both outlines,
// vertical profile from the returns on the spans and their approaches.
const bridges = [
  [28.68, 57.17, 31.2, 61.4, 2.329, 36.775, 36.84, 36.81],
  [43., 74.18, 47.54, 74.695, 2.476, 36.23, 36.266, 36.225]
];

// The round concrete landing: OSM 1308943826.
export const LANDING = [[30.2, 62], [30.2, 63.2], [30.6, 64.8], [31.4, 66], [32.5, 66.9], [33.6, 67.1],
  [34.8, 66.9], [35.5, 66.2], [35.8, 65.6], [36, 65], [36, 64.4], [35.7, 63.7], [35.1, 63],
  [34.7, 62.6], [33.9, 62.3], [33.1, 62.1], [32.6, 61.5], [32.2, 60.8]];

// Saw cuts over one quad of raised paving, in line with the slabs that
// the ground shader draws round it: every slab from the map's origin, at
// the angle that the material map stores, which is a little off the park's.
const SLAB = pavings.krutch.long, across = byteAngle(angleByte(JOINTS));
const joint = [([u, , v]) => { const [x, , z] = world(u, 0, v); return Math.cos(across) * x + Math.sin(across) * z; },
  ([u, , v]) => { const [x, , z] = world(u, 0, v); return Math.cos(across) * z - Math.sin(across) * x; }];
function seams(g, a, b, c, d) {
  g.set('#5f5a53', .95);
  // One flat triangle at a time, so that no cut dips under the surface
  for (const tri of [[a, b, c], [a, c, d]]) for (const measure of joint) {
    const all = tri.map(measure), hi = Math.max(...all);
    for (let at = Math.ceil(Math.min(...all) / SLAB) * SLAB; at < hi; at += SLAB) {
      const cut = tri.flatMap((p, i) => {
        const n = (i + 1) % 3, f = (at - all[i]) / (all[n] - all[i]);
        return (all[i] > at) !== (all[n] > at) ? [p.map((m, k) => mix(m, tri[n][k], f) + (k === 1 ? .002 : 0))] : [];
      });
      if (cut.length === 2 && Math.hypot(cut[0][0] - cut[1][0], cut[0][2] - cut[1][2]) > .02) g.bar(...cut, .008, 4, 1, true);
    }
  }
}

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
        // The joint where the approach slab meets the scored walk
        const [p, q] = a < 0 ? [l, m] : [o, n], y = (a < 0 ? ya : yb) + .002;
        g.set('#5f5a53', .95).bar(point(p, y), point(q, y), .008, 4, 1, true);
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

  // The landing's top falls from 36.81 at the mouth of the bridge
  // to about 36.62 by the channel. Share that plane with the walk strips.
  const pad = LANDING;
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
  // The walls above the parking lot, and the foot of each planted bank
  // where the walking grid would otherwise pass underneath the soil.
  for (const wall of [northWall, westWall]) for (let i = 1; i < wall.length; i++) edge(wall[i - 1], wall[i], 35.4, 35.4, 2.5);
  for (const line of bedEdges) for (let i = 1; i < line.length; i++) edge(line[i - 1], line[i], grade(W, ...line[i - 1]), grade(W, ...line[i]), .9);

  // OSM 1308877352. Tie the outer edge of the west path into the
  // planted strip beside the water. The survey stays nearly level
  // here as the four-meter ground grid drops toward the stream. Its north
  // end runs down to the lawn. The soil stops behind the stones at the
  // water. [v, edge of the walk, shoreline, height of the walk]
  let prev;
  for (const [v, x, shore, top] of [
    [46.4, 27.2, 31.05], [47.5, 28.2, 31.54, 36.794], [49, 29.6, 31.86, 36.763],
    [50.2, 30.5, 32.1, 36.72], [51.3, 31.1, 32.03, 36.725],
    [52.5, 31.4, 31.8, 36.758], [53.3, 31.2, 31.64, 36.763],
    [54.5, 30.3, 31.4, 36.737], [56.5, 29.68, 31.01, 36.768]
  ]) {
    // The last section ends flush with the north side of the apron.
    const left = Math.max(x - 1.88, 29.64 + (v - 56.57) * .596);
    const h = top ?? grade(W, x, v) + .021;
    const a = [left, v > 56 ? 36.774 : grade(W, left, v) + .021, v], b = [x, h, v];
    const brow = Math.max(shore - .55, x + .1), foot = [shore - .12, 36.42, v];
    const row = top ? [a, b, [brow, h + .04, v], foot] : [a, b, ...[brow, shore - .12].map(u => [u, grade(W, u, v) + .015, v])];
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
        seams(g, prev[0], a, b, prev[1]);
        g.set('#5a4435', .97, 0, 0, 36).quad(prev[1], b, row[2], prev[2]);
        g.set('#4b3a2e', .97, 0, 0, 36).quad(prev[2], row[2], row[3], prev[3]);
      }
    }
    prev = row;
  }
  const post = (u, v, half, height) => {
    const y = grade(W, u, v);
    edge([u - half, v], [u + half, v], y, y, height);
    if (half > .2) edge([u, v - half], [u, v + half], y, y, height);
  };
  edge(...SCREEN, grade(W, ...SCREEN[0]), grade(W, ...SCREEN[1]), 1.5);
  const [pa, pb, pc, pd] = PUMP;
  for (const [a, b] of [[[pa, pb], [pa, pd]], [[pc, pb], [pc, pd]], [[pa, pb], [pc, pb]], [[pa, pd], [pc, pd]]]) edge(a, b, 36.2, 36.2, 2.8);
  for (const [u, v] of lampPosts) post(u, v, .131, 4.99);
  for (const [u, v, top] of columns) post(u, v, .33, top - grade(W, u, v));
  for (const [u, v] of bins) post(u, v, .33, 1.3);
  for (const [u, v, turn] of benches) {
    const a = [u - Math.cos(turn) * BENCH, v + Math.sin(turn) * BENCH], b = [2 * u - a[0], 2 * v - a[1]];
    edge(a, b, grade(W, ...a), grade(W, ...b), .85);
  }
  for (const [, u, v, , , , , half, height] of works) post(u, v, half, height);
  post(...CABINET, .6, 1.05);
  edge([FENCE[0], FENCE[1]], [FENCE[0], FENCE[2]], grade(W, FENCE[0], FENCE[1]), grade(W, FENCE[0], FENCE[2]), 1.1);
  const [mu, mv, turn, side] = MONUMENT, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [
    mu + (Math.cos(turn) * a - Math.sin(turn) * b) * side / 2, mv + (Math.sin(turn) * a + Math.cos(turn) * b) * side / 2]);
  for (let i = 0; i < 4; i++) edge(q[i], q[(i + 1) % 4], 35.8, 35.8, 1.4);
  return [decks, fences];
}

export function krutchWalk(W) {
  return walks(W);
}

// The sandstone in krutchBanks.js takes the place of river stones here.
const dry = (u, v) => u > 29.5 && u < 33 && v > 32.6 && v < 39.6;
// [u, v, water, rise to upper edge, width of the soil]. Build a continuous toe underneath
// each group of stones. Some four-meter terrain triangles dip over a
// meter below the outer edge of a pond before reaching the bank.
const REACH = .998;
function bank(W, g, rand, line) {
  const edge = [];
  for (let k = 0; k + 1 < line.length; k++) {
    const a = line[k], b = line[k + 1];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .758);
    for (let i = 0; i < n; i++) edge.push(a.map((v, j) => mix(v, b[j], i / n)));
  }
  edge.push(line.at(-1));
  const rows = edge.map(([u, v, y, rise, reach], i) => {
    const a = edge[Math.max(0, i - 1)], b = edge[Math.min(edge.length - 1, i + 1)];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]), dx = Math.sin(angle), dz = -Math.cos(angle);
    const offset = d => [u + d * dx, v + d * dz];
    // Where the wall is closer than a full bank, the soil ends inside it.
    const room = toWall(u, v, dx, dz) - .04;
    const l = offset(-.088), m = offset(Math.min(.389, room - .1)), n = offset(Math.min(reach, room));
    const h = y + rise, floor = Math.min(grade(W, ...l) - .173, y - .238);
    return [point(l, floor), point(l, h - .2), point(m, h - .13), point(n, footing(W, ...n) - .086)];
  });
  for (let i = 0; i + 1 < edge.length; i++) {
    const r = rows[i], t = rows[i + 1];
    g.set('#3f3830', .96, 0, 0, 36).quad(r[0], t[0], t[1], r[1]).quad(r[1], t[1], t[2], r[2]);
    g.set('#5f4636', .97, 0, 0, 36).quad(r[2], t[2], t[3], r[3]);
  }
  // River stones laid in two or three courses, up to the soil line.
  let along = 0;
  for (let i = 0; i + 1 < edge.length; i++) {
    const a = edge[i], b = edge[i + 1], length = Math.hypot(b[0] - a[0], b[1] - a[1]), angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const out = [Math.sin(angle), -Math.cos(angle)];
    for (; along < length; along += .34 + rand() * .11) {
      const f = along / length, [u, v, y, rise] = a.map((n, j) => mix(n, b[j], f));
      if (dry(u, v)) continue;
      const room = toWall(u, v, ...out) - .22;
      const lay = (h, away, size, tall) => {
        const back = Math.min(away, room), a = u + out[0] * back, b = v + out[1] * back;
        const stone = [h + (rand() - .5) * .03, size * (1.05 + rand() * .3), size * (.74 + rand() * .2), -angle + (rand() - .5) * .5];
        // Leave the landing's concrete clear.
        if (!inside(LANDING, a, b)) pebble(g, rand, a, stone[0], b, stone[1], tall, stone[2], stone[3], .16);
      };
      for (let h = y - .02, k = 0; h < y + rise - .08; h += .145, k++)
        lay(h, -.05 + .04 * k + (rand() - .5) * .06, .2 + rand() * .06, .092 + rand() * .03);
      lay(y + rise - .06, .1 + (rand() - .5) * .08, .21 + rand() * .07, .1 + rand() * .035);
      if (rand() < .78) lay(y + rise - .075, .42 + (rand() - .5) * .14, .17 + rand() * .08, .085 + rand() * .03);
    }
    along -= length;
  }
  for (const r of [rows[0], rows.at(-1)]) g.quad(r[0], r[1], r[2], r[3]);
}

// One short branch with exposed stones around the concrete landing,
// and a longer channel falling 75 cm toward the pond beside Clinch.
// OSM 685712788 and 685712787. Water heights below the second bridge are
// 35.75–35.85. Both ends meet the original open water.
// [u, v] on the left and right edges, water, rise to the upper edge,
// width of the soil on the right.
const channels = [[
  [32.561, 59.95, 34, 57.673, 36.34, .277], [33.31, 61.31, 35.9, 59.1, 36.589, .193],
  [33.952, 62.072, 37.9, 60.9, 36.677, .136], [34.81, 62.398, 38.85, 62.1, 36.663, .141],
  [35.863, 63.531, 39.6, 63.5, 36.594, .151],
  [36.18, 65, 40.026, 64.336, 36.43, .187], [37.8, 66.271, 40.708, 65.482, 36.34, .207]
], [
  [42.841, 67.32, 40.708, 65.482, 36.34, .189], [43.67, 67.96, 43.5, 65.2, 36.32, .192],
  [44.28, 68.42, 45.8, 66.2, 36.27, .221], [44.8, 68.8, 47.4, 67.6, 36.21, .194],
  [45.39, 70.45, 48.1, 69.6, 36.04, .212], [45.7, 71.7, 47.6, 72.4, 35.87, .226],
  [45.1, 73.4, 47.2, 73.6, 35.82, .142], [43.2, 76, 46.6, 75.7, 35.78, .139],
  [42.1, 78.4, 45, 78.6, 35.72, .267, 1.7], [40.71, 79.849, 43.943, 81.195, 35.59, .324, 2.2]
]];

// Where the fall meets the upper pond, for the foam and rings in city.js.
export function krutchFallFoot() {
  const [a, b] = FALL.from, [c, d] = FALL.to, L = Math.hypot(c - a, d - b), out = .38;
  return world((a + c) / 2 - (d - b) / L * out, FALL.water, (b + d) / 2 + (c - a) / L * out);
}

// The channels, and the step from the upper pool into the stream, as
// triangles in map coordinates. city.js joins them to the three ponds,
// so all of the water shares one surface and one material.
export function krutchStreams() {
  const out = [], quad = (...q) => { const p = q.map(([u, y, v]) => world(u, y, v)); out.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]); };
  for (const rows of channels) for (let k = 1; k < rows.length; k++) {
    const [u, v, x, z, h] = rows[k - 1], [a, b, c, d, y] = rows[k];
    quad([u, h, v], [a, y, b], [c, y, d], [x, h, z]);
  }
  // Lean the step downstream. The exporter drops water that is upright.
  quad([31.454, 36.56, 47.06], [34.026, 36.56, 46.463], [34.058, 36.34, 46.599], [31.486, 36.34, 47.196]);
  return out;
}

function channel(W, g, rand, rows) {
  const left = [], right = [];
  for (const [u, v, x, z, h, rise, reach = REACH] of rows) {
    left.push([u, v, h, rise, REACH]);
    right.push([x, z, h, rise, reach]);
  }
  bank(W, g, rand, left.reverse());
  bank(W, g, rand, right);
  for (let k = 0; k < rows.length - 1; k++) {
    const [u, v, x, z, h] = rows[k], y = rows[k + 1][4];
    if (Math.abs(h - y) < .095) continue;
    for (const f of [.21, .58, .864]) {
      const w = rand() * .16 + .16;
      pebble(g, rand, mix(u, x, f), h + .02, mix(v, z, f), w, .09 + rand() * .09, w * .837, f * 4, .3);
    }
  }
}

function ponds(W, g) {
  const rand = rng(130887);
  // The long reaches use the same simplified OSM boundaries as
  // city.dat, in park coordinates. Leave gaps at the shared weirs.
  const shore = (y, path) => bank(W, g, rand, path.map(([u, v, rise, reach = REACH]) => [u, v, y, rise, reach]));
  shore(36.56, [[31.454, 47.06, .231], [28.482, 42.212, .193], [27.047, 36.631, .222],
    [29.427, 33.536, .249], [32.314, 32.971, .237]]);
  shore(36.56, [[32.314, 32.971, .237], [31.80, 34.3, .34], [32.18, 36.1, .358],
    [32., 38.9, .362], [31.05, 41.1, .38], [30.95, 42.6, .364], [31.58, 44.45, .303],
    [34.026, 46.463, .29]]);
  // Flat stones under the step from the upper pool into the stream.
  for (let i = 0; i < 7; i++) {
    const f = (i + .5) / 7;
    pebble(g, rand, mix(31.3, 34.15, f), 36.43 + rand() * .06, mix(47.2, 46.55, f), .24 + rand() * .06, .13, .2 + rand() * .05, .23, .2);
  }
  shore(36.34, [[34.026, 46.463, .424], [36.374, 50.261, .35], [35.63, 55.081, .21], [34., 57.673, .329]]);
  shore(36.34, [[32.561, 59.95, .23], [27.868, 62.334, .219], [27.69, 63.46, .186], [28.999, 65.913, .225],
    [28.342, 67.372, .174], [30.216, 68.326, .146], [37.8, 66.271, .212]]);
  shore(36.34, [[42.841, 67.32, .195], [32.741, 70.998, .137], [27.849, 70.66, .149],
    [25.884, 69.665, .168], [25.273, 67.855, .162], [26.372, 65.17, .131], [24.818, 63.264, .18],
    [25.571, 60.861, .239], [30.805, 57.515, .207], [32.179, 50.566, .341], [31.454, 47.06, .342]]);
  // The terrain dips behind the stones on the east side of this pond, and
  // the ground map leaves bare concrete there. Carry the soil across both.
  shore(35.59, [[43.943, 81.195, .376, 2.2], [44.161, 86.557, .417, 1.9], [42.473, 89.087, .29, 1.7],
    [40.713, 89.83, .171, 1.3], [40.056, 91.289, .178], [38.684, 91.658, .121], [34.713, 89.761, .149],
    [34.18, 86.56, .205], [36.173, 83.838, .345], [40.309, 80.985, .262], [40.71, 79.849, .351]]);

  for (const rows of channels) channel(W, g, rand, rows);
}

export function krutch(W, add) {
  const g = new Geo();
  krutchBanks(W, g);
  ponds(W, g);
  walks(W, g);
  krutchFixtures(W, g);
  krutchStems(W, g);
  const mesh = add(g, X, 0, Z, A);
  mesh.name = 'krutch_park';
  mesh.material = lit();
  mesh.parent.add(krutchWater(W, A));
  if (typeof document !== 'undefined') mesh.add(krutchLettering(W));
}
