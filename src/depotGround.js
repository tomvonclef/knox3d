// Asphalt, raised walks, ramps, crosswalks, markings and the paved grade
// crossing around West Depot and Central, drawn from depotPlan.js.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lamplitPaving, shade } from './crossover.js';
import { poly, up } from './church.js';
import { solid } from './market.js';
import { BAY, BEDS, STALLS, CHALK, MARKS, COVERS, CROSSBUCK, CROSSWALKS, ISLAND as WEDGE, LIFT, LINES, OAKS, PADS, PATCHES, RAILS, RAIL_LETTERS, ROADS, SOUTH_LETTERS, TRACK, WALKS, cornerPoint as A, hump, millPoint as M, railAt, railEase, slab, surface, toCorner, walkStrips } from './depotPlan.js';

const ASPHALT = '#5a5958', CONCRETE = '#908f8b', JOINT = '#45443f', WHITE = '#cfccbd', YELLOW = '#c3942c', CENTRAL = 38.2 * Math.PI / 180;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const top = (g, ...p) => up(g, ...p);
// Where the new asphalt stops and the mapped streets go on: [end, inside].
const ENDS = [[M(-32, -8), M(-25, -8)], [M(-5.5, 14), M(-5.5, 8.5)], [M(96, 24), M(96, 17)], [A(34, -23), A(27, -23)], [A(-7, -44), A(-7, -38)], [A(-36, 113), A(-34.5, 109)], [A(8, 76), A(-6, 76)]];
const fade = p => { let k = 1; for (const [a, b] of ENDS) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L, v = Math.abs((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / L; if (v < 14 && u < L) k = Math.min(k, Math.max(0, u / L)); } return k; };
// A pair of triangles whose corners each carry their own colour.
const _c = new T.Color(), OLD = new T.Color('#6e6a62'), NEW = new T.Color(ASPHALT);
const blend = (g, tone, ...p) => { const n = g.c.length; up(g, ...p); for (let i = n, k = g.p.length - (g.c.length - n); i < g.c.length; i += 3, k += 3) { tone(_c, g.p[k], g.p[k + 2]); g.c[i] = _c.r; g.c[i + 1] = _c.g; g.c[i + 2] = _c.b; } };
// From the seam before the tracks southward the asphalt is old and pale.
const PALE = new T.Color('#838280'), WORN = new T.Color('#6d6c6b'), asphalt = (c, x, z) => { c.copy(OLD).lerp(NEW, fade([x, z])); const [s, t] = toCorner(x, z); if (t > 53 && s > -70 && s < 20) c.lerp(PALE, Math.min(1, (t - 53) / .5) * .95).lerp(WORN, Math.max(0, Math.min(1, (t - 76) / 3))); };

function sheets(g, W) {
  const at = (p, h) => [p[0], W.groundAt(...p) + h, p[1]]; g.set(ASPHALT, .96, 0, 0, 46);
  for (const rows of ROADS) for (let i = 1; i < rows.length; i++) {
    const [a, b] = rows[i - 1], [c, d] = rows[i], n = Math.max(1, Math.ceil(dist(a, c) / 1.6)), m = Math.ceil(Math.max(dist(a, b), dist(c, d)) / 1.8), h = p => LIFT + hump(toCorner(...p)[1]);
    for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const q = [[j, k], [j + 1, k], [j + 1, k + 1], [j, k + 1]].map(([u, v]) => { const p = mix(mix(a, c, u / n), mix(b, d, u / n), v / m); return at(p, h(p)); }); blend(g, asphalt, ...q); }
  }
}

function walks(g, W) {
  const at = (p, h) => [p[0], W.groundAt(...p) + h, p[1]];
  for (const [name, rows] of Object.entries(WALKS)) {
    for (const { i, p, q } of walkStrips(rows)) {
      const ramp = Math.max(p.h, q.h) < LIFT + .03;
      const old = name === 'lot' && i < 14, south = name === 'east' || name === 'west', yellow = name === 'lot' && (i > 9 && i < 14 || i === 15 || i > 18 && i < 23) || name === 'east' && (toCorner(...p.o)[1] < 99.5 || toCorner(...p.o)[1] > 110.6) || name === 'regas' && (i > 5 && i < 10 || i > 13);
      g.set(old ? '#8d897d' : south ? '#7d7a74' : CONCRETE, .93, 0, 0, 46); top(g, at(p.k2, p.h), at(q.k2, q.h), at(q.m, q.hm), at(p.m, p.hm)); top(g, at(p.m, p.hm), at(q.m, q.hm), at(q.e, q.he), at(p.e, p.he));
      // The curb is cast on its own, with an open joint behind it.
      const paint = yellow && !ramp; if (!(south && paint)) { g.set(south ? '#73706a' : '#8b8a83', .94, 0, 0, 46); top(g, at(p.o, p.h), at(q.o, q.h), at(q.k, q.h), at(p.k, p.h)); } if (paint) { const e = (o, k) => mix(o, k, south ? 1 : .42); g.set(south ? shade('#a48d50', .9 + .16 * Math.sin(p.o[0] * 9)) : '#b08f3c', .9, 0, 0, 46); top(g, at(p.o, p.h + .003), at(q.o, q.h + .003), at(e(q.o, q.k), q.h + .003), at(e(p.o, p.k), p.h + .003)); g.set('#8b8a83', .94, 0, 0, 46); } g.quad(at(p.o, LIFT - .06), at(q.o, LIFT - .06), at(q.o, q.h), at(p.o, p.h));
      g.set(JOINT, .97); top(g, at(p.k, p.h - .004), at(q.k, q.h - .004), at(q.k2, q.h - .004), at(p.k2, p.h - .004));
      g.set('#83817a', .95, 0, 0, 46).quad(at(p.e, -.05), at(q.e, -.05), at(q.e, q.he), at(p.e, p.he));
    }
  }
}

// A thin strip that follows whatever surface lies under it.
function strip(g, W, a, b, w, lift = .02) {
  const L = dist(a, b), n = Math.max(1, Math.ceil(L / 1.2)), nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2, y = p => (slab(W, ...p) ?? W.groundAt(...p) + (surface(...p) ?? LIFT)) + lift;
  for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n), s = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]], hp = y(p), hq = y(q); top(g, [s[0][0], hp, s[0][1]], [s[1][0], hq, s[1][1]], [s[2][0], hq, s[2][1]], [s[3][0], hp, s[3][1]]); }
}
const cut = (g, W, a, b, w = .017) => { g.set(JOINT, .97); strip(g, W, a, b, w, .007); };

function joints(g, W) {
  for (const t of [-9.6, -7.9, -6.2, -4.5, -2.8, -1.1, .6, 2.2, 3.77, 5.22, 7.15, 8.89, 10.34, 12.2, 14, 15.45, 17.3, 19.1, 20.55, 22.4]) cut(g, W, A(.25, t), A(-(t < 4.5 ? t < -3 ? 4 : 3.2 - (t - 1) * .23 : 2.2), t));
  for (let t = 24.2; t < 50; t += 1.75) cut(g, W, A(.25, t), A(-2.17, t));
  for (const [a, b] of [[A(.3, -13.9), A(-4.3, -17.3)], [A(.3, -13), A(-4.6, -15.6)], [A(.3, -11.8), A(-4.75, -12.9)], [A(.3, -14.2), A(-3, -18.6)], [A(.6, -14.2), A(-.95, -18.7)], [A(1, -14.2), A(.65, -18.6)]]) cut(g, W, a, b);
  for (let s = 2.7; s < 34; s += 1.8) cut(g, W, A(s, -14.2), A(s, -18.4));
  const across = (us, a, b) => { for (const u of us) cut(g, W, M(u, a), M(u, b)); }, every = (a, b, d) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => a + i * d);
  across(every(1, 23.2, 2), -.62, -2.75); across([25.14, 31.65, 33.6, 35.5, ...every(37.4, 78.4, 1.95)], -.62, -3.05); across([26.32], -.62, -2.45); across([29.45], -.62, -2.37);
  for (const [a, b] of [[[26.32, -2.45], [25.3, -3.05]], [[26.32, -2.45], [26.05, -3.05]], [[26.32, -2.45], [29.45, -2.37]], [[29.45, -2.37], [28.95, -3.05]], [[29.45, -2.37], [30.6, -3.05]], [[89.72, -1], [89.8, -2.85]], [[88.45, -1], [88.55, -2.9]], [[89.85, -.88], [90.9, -.9]], [[86.86, -2.92], [85.1, -2.2]]]) cut(g, W, M(...a), M(...b));
  across(every(79.6, 86.9, 1.62), -1.02, -2.9);
  for (let w = 2.4; w < 22; w += 1.8) { cut(g, W, M(89.7, w), M(90.95, w)); cut(g, W, M(102.5, w), M(100.7, w)); } across(every(104.5, 116, 1.9), -.6, -2.9);
  for (let w = 1.4; w < 14; w += 1.9) cut(g, W, M(-.15, w), M(-1.4, w));
  // Regas Square's corner: slabs, then a strip of dark pavers at the curb.
  for (const [a, b] of [[[-13.1, -.65], [-12.45, 1.08]], [[-12.45, 1.08], [-13.1, 1.45]], [[-11.75, .5], [-12.45, 1.08]], [[-12.45, 1.08], [-17, .86]], [[-13.1, -.75], [-16.8, -.9]], [[-13.1, -.65], [-13.05, -2]], [[-14.9, -.85], [-14.85, 1.45]], [[-13.15, 1.9], [-11.15, 1.95]], [[-13.15, 3.5], [-10.95, 3.45]]]) cut(g, W, M(...a), M(...b));
  for (const w of [-.98, -1.18, -1.38, -1.58, -1.78]) cut(g, W, M(-17.2, w), M(-32, w), .02); across(every(-31.4, -16, 1.95), -.95, 1.45);
  across(every(-31.6, -15, 1.6), -14.75, -18.5); across([-11.2, -10, -8.8, -7.6, -1.6, -.83, .27, 1.25, 2.45, 4.3], -14.6, -18.5);
  // Open beds round the oaks, dark with leaves, and a raveled seam that
  // runs beside the yellow line.
  const r = rng(8354); for (const [, , u, w] of OAKS) { const at = (a, b, h) => { const p = M(u + a, w + b); return [p[0], W.groundAt(...p) + LIFT + h, p[1]]; }, ring = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), k = 1 / Math.max(Math.abs(c) / 2.35, Math.abs(q) / (q > 0 ? 1.95 : 1)); return [c * Math.min(k, 2.5), q * Math.min(k, 2.1)]; }); g.set('#30271f', .98, 0, 0, 36); ring.forEach((p, i) => { const q = ring[(i + 1) % 12]; g.tri(at(0, 0, .3), at(...p, .142), at(...q, .142)); }); for (let i = 0; i < 26; i++) { const a = r() * 6.283, k = .5 + r() * .45, p = ring[Math.floor(a / 6.283 * 12)], q = at(p[0] * k, p[1] * k, .15 + (1 - k) * .15); g.set(shade('#6a4a30', .6 + r() * .7), .98).box(q[0], q[1], q[2], .09, .012, .06, 0, r() * 3, .1); } }
  g.set('#30271f', .98, 0, 0, 36); strip(g, W, M(-24.6, -1.45), M(-31, -1.5), .8, .012);
  g.set('#343537', .97, 0, 0, 46); strip(g, W, M(62, -8.1), M(20, -7.95), .24, .004); strip(g, W, M(20, -7.95), M(-9, -7.75), .34, .004);
  for (const t of [-8, -5.8, -3.6, -1.4, .8, 3, 5.2, 7.4, 9.6, 11.8, 14, 17.5, 19.2, 20.8, 24.5, 26.7, 28.9, 31.1, 33.3, 35.5]) cut(g, W, A(t < 20 ? -14.6 : -14.2, t), A(-(t < 8 ? 11.98 + (t + 4) * .025 : 12.4), t)); across(every(6.6, 118, 2.1), -14.6, -16.85);
  const N = (u, w) => { const c = Math.cos(37.8 * Math.PI / 180), s = Math.sin(37.8 * Math.PI / 180); return [106.5 + u * c - w * s, -987.3 - u * s - w * c]; };
  for (const u of [1, 2.9, 4.8, 6.7, 8.6, 10.5, 12.4, 14.27, 16.15, 18.15]) cut(g, W, N(u, -1.6), N(u, -3.95)); for (const [a, b] of [[N(20, -1.6), A(-19.8, -29.3)], [N(22, -1.6), A(-17.8, -28.3)], [N(25.1, -1.5), A(-13.9, -28.2)], [N(26.3, -.6), A(-12.7, -29)], [N(27.5, 1.3), A(-12.2, -33.5)]]) cut(g, W, a, b); for (let w = 3; w < 11; w += 1.8) cut(g, W, N(27.7, w), A(-12, -35.6 - (w - 3) * 1));
}

const colour = (g, c) => g.set(c === 'y' ? YELLOW : c === 'worn' ? '#9c8450' : c === 'faint' ? '#a5a39a' : WHITE, .82, 0, 0, 15);
// Cracks and dark patches in the older asphalt along Depot.
function wear(g, W) {
  const r = rng(82), walk = (u, w, a, n, c, wide) => { g.set(c, .97, 0, 0, 0); for (let i = 0; i < n; i++) { const L = .5 + r() * .7, v = [u + Math.cos(a) * L, w + Math.sin(a) * L]; if (v[1] > -3.6 || v[1] < -10.8) return; strip(g, W, M(u, w), M(...v), wide * (.6 + r() * .8), .008); [u, w] = v; a += (r() - .5) * 1.1; } };
  for (let i = 0; i < 46; i++) walk(-28 + r() * 150, -4 - r() * 6.4, r() < .5 ? r() * .6 : 1.5 + r() * .5, 5 + r() * 9 | 0, '#383838', .014); for (let i = 0; i < 34; i++) walk(24 + r() * 40, -3.75 - r() * .8, (r() - .5) * .5, 1 + r() * 2 | 0, '#474645', .13);
  for (let i = 0; i < 9; i++) walk(26 + r() * 34, -4.2 - r() * 4, r() * 6.283, 3, '#8d8e8a', .025);
}
function paint(g, W) {
  wear(g, W);
  const plain = (a, b, w, c) => { colour(g, c); strip(g, W, a, b, w); };
  for (const { first, step, along, length, count, width } of CROSSWALKS) for (let i = 0; i < count; i++) { const s = first[0] + step[0] * i, t = first[1] + step[1] * i, e = [along[0] * length / 2, along[1] * length / 2]; g.set(WHITE, .82, 0, 0, 42); strip(g, W, A(s - e[0], t - e[1]), A(s + e[0], t + e[1]), width); }
  for (const l of LINES) plain(...l); for (const [a, b] of CROSSBUCK) { colour(g); strip(g, W, a, b, .36, .021); }
  // Two tall Rs, read by drivers heading for the tracks.
  const letter = (at, h, w, strokes, turn) => { const [s0, t0] = toCorner(...at), c = Math.cos(turn), q = Math.sin(turn); colour(g); for (const [a, b, p, r] of strokes) { const P = (u, v) => { const x = (u - .5) * w, y = (.5 - v) * h; return A(s0 + x * c - y * q, t0 + x * q + y * c); }; strip(g, W, P(a, b), P(p, r), .1, .022); } };
  const R = [[0, 0, 0, 1], [0, 1, .8, 1], [.8, 1, 1, .86], [1, .86, 1, .62], [1, .62, .8, .5], [.8, .5, 0, .5], [.35, .5, 1, 0]]; for (const p of RAIL_LETTERS) letter(p, 1.9, .34, R, Math.PI); for (const p of SOUTH_LETTERS) letter(p, 1.9, .34, R, -.39);
  const type = { N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .5], [1, .5, 0, .5]], A: [[0, 0, 0, .8], [0, .8, .5, 1], [.5, 1, 1, .8], [1, .8, 1, 0], [0, .45, 1, .45]], R, K: [[0, 0, 0, 1], [0, .45, 1, 1], [.25, .6, 1, 0]], I: [[.5, 0, .5, 1]], G: [[1, .85, .8, 1], [.8, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, .45], [1, .45, .55, .45]] };
  for (const [u0, w0, h] of [[27.28, -4.49, .27], [42.1, -4.4, .27], [6.43, -3.78, .2]]) [...'NO PARKING'].forEach((ch, i) => { g.set('#b9bab6', .85); for (const [a, b, p, q] of type[ch] || []) { const P = (u, v) => M(u0 + i * .21 + u * .14, w0 + v * h); strip(g, W, P(a, b), P(p, q), .032, .022); } });
  // Survey chalk, tar patches, covers and the curb inlet.
  g.set('#c4602c', .85); for (const [a, b] of MARKS) strip(g, W, a, b, .055, .016);
  g.set('#b4b5b2', .9); for (const l of CHALK) for (let i = 1; i < l.length; i++) strip(g, W, l[i - 1], l[i], .032, .019);
  for (const p of PATCHES) { const h = q => [q[0], W.groundAt(...q) + LIFT + .006, q[1]]; g.set('#37383a', .97, 0, 0, 46); top(g, ...p.map(h)); g.set('#222325', .97); p.forEach((q, i) => strip(g, W, q, p[(i + 1) % 4], .035, .009)); }
  for (const [p, r, c = '#3b3a38'] of COVERS) { const y = W.groundAt(...p) + (surface(...p) ?? LIFT); g.set('#2a2a29', .7, .3).cyl(p[0], y + .005, p[1], r + .05, .008, 24).set(c, .6, .4, 0, 5).cyl(p[0], y + .012, p[1], r, .008, 24); }
  for (const [a, b] of [[A(-4.02, -18.42), A(-4.62, -17.45)], [A(-12.55, -28.95), A(-12.95, -28.35)]]) { const m = mix(a, b, .5), y = W.groundAt(...m); g.push(m[0], y, m[1], 0, Math.atan2(a[1] - b[1], b[0] - a[0])); g.set('#171716', .95).box(0, LIFT + .075, 0, dist(a, b), .13, .12).set('#8f8c85', .9, 0, 0, 15).box(0, LIFT + .165, .1, dist(a, b) + .3, .05, .5); g.pop(); }
  { const p = M(90.75, -3.25), y = W.groundAt(...p) + LIFT; g.push(p[0], y, p[1], 0, 37.8 * Math.PI / 180); g.set('#232322', .8, .3).box(0, .004, 0, .9, .01, .46); g.set('#4b4a47', .6, .4); for (let i = 0; i < 9; i++) g.box(-.4 + i * .1, .012, 0, .035, .012, .44); g.pop(); }
}

// Yellow ramp plates with their raised domes.
function pads(g, W) {
  for (const [p, turned, width] of PADS) {
    const y = W.groundAt(...p) + (surface(...p) ?? LIFT); g.push(p[0], y, p[1], 0, CENTRAL + (turned ? Math.PI / 2 : 0)); g.set('#c08f26', .75).box(0, .008, 0, width, .016, .8);
    g.set('#cd9c31', .7); const n = Math.round(width / .068), m = 11; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = -width / 2 + (i + .5) * width / n, z = -.4 + (j + .5) * .8 / m, k = .019, t = [x, .027, z], q = [[x - k, .016, z - k], [x - k, .016, z + k], [x + k, .016, z + k], [x + k, .016, z - k]]; for (let e = 0; e < 4; e++) g.tri(q[e], q[(e + 1) % 4], t); } g.pop();
  }
}

// Concrete wedge with mulch beside the mill, and the gutter behind it.
function island(g, W, ISLAND, seed) {
  const c = ISLAND.reduce((s, p) => [s[0] + p[0] / ISLAND.length, s[1] + p[1] / ISLAND.length], [0, 0]), n = ISLAND.length, at = (p, h) => { const q = A(...p); return [q[0], W.groundAt(...q) + LIFT + h, q[1]]; }, inner = ISLAND.map((p, i) => { const a = ISLAND[(i + n - 1) % n], b = ISLAND[(i + 1) % n], e = [p[0] - a[0], p[1] - a[1]], f = [b[0] - p[0], b[1] - p[1]], E = Math.hypot(...e), F = Math.hypot(...f), v = [-(e[1] / E + f[1] / F), e[0] / E + f[0] / F], s = v[0] * (c[0] - p[0]) + v[1] * (c[1] - p[1]) > 0 ? 1 : -1, k = .17 * s / Math.max(.35, (v[0] ** 2 + v[1] ** 2) / 2); return [p[0] + v[0] * k, p[1] + v[1] * k]; });
  ISLAND.forEach((p, i) => { const j = (i + 1) % n; g.set('#96958e', .93, 0, 0, 46); top(g, at(p, .16), at(ISLAND[j], .16), at(inner[j], .16), at(inner[i], .16)); g.quad(at(p, -.05), at(ISLAND[j], -.05), at(ISLAND[j], .16), at(p, .16)).quad(at(inner[i], .05), at(inner[j], .05), at(inner[j], .16), at(inner[i], .16)); g.set('#17120f', .98, 0, 0, 36); top(g, at(inner[i], .11), at(inner[j], .11), at(c, .17)); });
  const r = rng(seed); for (let i = 0; i < 150; i++) { const k = i % n, t = r(), u = Math.sqrt(r()), p = mix(c, mix(inner[k], inner[(k + 1) % n], t), u * .95), q = at(p, .15 - u * .03); g.set(shade('#2b2019', .7 + r() * .9), .98).box(q[0], q[1], q[2], .05 + r() * .07, .02, .025, 0, r() * 3, (r() - .5) * .5); }
  if (seed === 8367) { g.set('#8b8982', .94, 0, 0, 46); for (let t = 3; t < 10.2; t += 1.2) { const q = [[-2.66, t], [-2.66, Math.min(10.2, t + 1.2)], [-3.2, Math.min(10.2, t + 1.2)], [-3.2, t]].map(p => at(p, .006)); top(g, ...q); } }
}

// Dry clumps of ornamental grass, thickest at the rim of each bed.
function grasses(g, W, P, seed) {
  const r = rng(seed), c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
  for (let i = 0; i < 46; i++) { const k = Math.floor(r() * P.length), q = mix(c, mix(P[k], P[(k + 1) % P.length], r()), .35 + .5 * Math.sqrt(r())), [x, z] = A(...q), y = W.groundAt(x, z) + LIFT + .1, h = .45 + r() * .35;
    for (let n = 0; n < 13; n++) { const a = r() * 6.283, o = .1 + r() * .24, t = .012 + r() * .01, dx = Math.cos(a), dz = Math.sin(a), H = h * (.7 + r() * .5); g.set(shade('#857550', .6 + r() * .7), .95).tri([x - dz * t, y, z + dx * t], [x + dz * t, y, z - dx * t], [x + dx * o, y + H, z + dz * o]).tri([x + dz * t, y, z - dx * t], [x - dz * t, y, z + dx * t], [x + dx * o, y + H, z + dz * o]); } }
}

// Steel doors over the cellar vaults, flush in their frames, and the low
// arches they run under.
export const VAULTS = [...[3.3, 8.4, 13.55, 18.95].map(t => [t, 1.48]), ...[23.7, 27.2, 30.7, 34.2, 37.7, 41.2].map(t => [t, 1.2])];
function vaults(g, W) {
  for (const [t, L] of VAULTS) {
    const p = A(-.18, t + L / 2), y = W.groundAt(...p) + (surface(...p) ?? LIFT); g.push(p[0], y, p[1], 0, CENTRAL);
    g.set('#5d5b57', .85, 0, 0, 15).box(0, .004, 0, .86, .01, L).set('#3c2320', .62, .35, 0, 5).box(.07, .021, 0, .72, .012, L - .22).set('#b7b3aa', .9).box(.3, .03, L / 2 - .05, .26, .008, .08).box(.3, .03, -L / 2 + .05, .24, .008, .08);
    g.set('#4a2823', .6, .35); for (let i = 0; i < 12; i++) g.box(-.26 + i * .06, .029, 0, .012, .004, L - .26); g.pop();
  }
}

function crossing(g, W) {
  const { start, end, west, east } = TRACK, last = 69.2, y = (s, t) => { const p = A(s, t); return [p[0], W.groundAt(...p) + LIFT + hump(t), p[1]]; };
  // Asphalt panels stop at each rail. Along s the breaks follow the steel.
  const breaks = s => { const r = [0, 1, 2, 3].map(i => railAt(i, s)); return [[start, r[0] - .062], [r[0] + .108, r[1] - .108], [r[1] + .062, r[2] - .062], [r[2] + .108, r[3] - .108], [r[3] + .062, last]]; };
  const pale = new T.Color('#878683'), worn = (c, x, z) => { asphalt(c, x, z); c.lerp(pale, Math.max(0, Math.min(1, (toCorner(x, z)[1] - 53) / 7)) * .9); };
  const n = 14; for (let k = 0; k < 5; k++) for (let j = 0; j < n; j++) { const m = k === 0 || k === 4 ? 5 : 2; for (let i = 0; i < m; i++) {
    const at = (u, v) => { let t = 60; for (let q = 0; q < 3; q++) { const s = west(t) + (east(t) - west(t)) * u, [a, b] = breaks(s)[k]; t = a + (b - a) * v; } return y(west(t) + (east(t) - west(t)) * u, t); };
    g.set(ASPHALT, .96, 0, 0, 46); blend(g, worn, at(j / n, i / m), at((j + 1) / n, i / m), at((j + 1) / n, (i + 1) / m), at(j / n, (i + 1) / m)); } }
  // Broken asphalt edge down to the ballast on the west side.
  const r = rng(611); for (let t = start; t < 68; t += .5) { const a = [west(t), t], b = [west(t + .5), t + .5], q = p => { const w = A(p[0] - .5 - r() * .35, p[1]); return [w[0], W.groundAt(...w) + .02, w[1]]; }; if (RAILS.some(v => Math.abs(t + .25 - v) < .3)) continue; g.set(shade(ASPHALT, .8 + r() * .3), .97, 0, 0, 46); top(g, y(...a), y(...b), q(b), q(a)); }
  // The same on the east side, and a slab of old walk by the planted bed.
  for (let t = 49.4; t < 64; t += .5) { if (RAILS.some(v => Math.abs(t + .25 - v) < .3)) continue; const h = (s, v) => { const p = A(s, v); return [p[0], W.groundAt(...p) + LIFT + (v < start ? 0 : hump(v)), p[1]]; }, q = v => { const w = A(east(v) + .35 + r() * .3, v); return [w[0], W.groundAt(...w) + .02, w[1]]; }; g.set(shade(ASPHALT, .8 + r() * .3), .97, 0, 0, 46); top(g, h(east(t + .5), t + .5), h(east(t), t), q(t), q(t + .5)); }
  { const P = [[-2.64, 48], [-2.64, 49.4], [-4.75, 49.4], [-4.6, 47.35]].map(q => { const p = A(...q); return [p[0], W.groundAt(...p) + LIFT + .02, p[1]]; }); g.set(CONCRETE, .93, 0, 0, 46); top(g, ...P); }
  // Gravel between the mill and the tracks, and from the tracks to the mural.
  const bed = (rows, tone) => { const n = Math.ceil(Math.max(...rows.map(([, a, b]) => b - a)) / 1.6); for (let i = 1; i < rows.length; i++) { const [t0, a0, b0] = rows[i - 1], [t1, a1, b1] = rows[i], m = Math.ceil((t1 - t0) / 1.6), P = (u, v) => { const t = t0 + (t1 - t0) * v, a = a0 + (a1 - a0) * v, b = b0 + (b1 - b0) * v, e = a + (b - a) * u, p = A(e, t); return [p[0], W.groundAt(...p) + .05 + .02 * Math.sin(e * 1.3 + t * 2.1), p[1]]; }; for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { g.set(shade(tone, .9 + r() * .2), .98, 0, 0, 45); top(g, P(j / n, k / m), P((j + 1) / n, k / m), P((j + 1) / n, (k + 1) / m), P(j / n, (k + 1) / m)); } } };
  bed([49.45, 50.3, 52, 53.2, 54.6, 56.2].map(t => [t, east(t) + .12, 9.2]), '#7d7a73'); bed([[64.7, -12, 17.5], [69.2, -13.2, 17.5], [70.6, -13.35, 17.5], [72.4, -13.45, 17.5], [73.6, -11.9, 17.5], [76.3, -8.7, 17.5], [78.1, -8.6, 17.5]], '#a19e97');
  // Rails: bright worn heads, dark grooves on the gauge side. Outside the
  // road they stand on ties and ballast.
  const step = 1.1; for (let i = 0; i < 4; i++) for (let s = TRACK.from; s < TRACK.to - .01; s += step) {
    const q = Math.min(TRACK.to, s + step), t0 = railAt(i, s), t1 = railAt(i, q), a = A(s, t0), b = A(q, t1), h = (p, v) => W.groundAt(...p) + TRACK.top + .012 + .013 * railEase(v), y0 = h(a, s), y1 = h(b, q), L = dist(a, b), turn = Math.atan2(a[1] - b[1], b[0] - a[0]), tilt = Math.atan2(y1 - y0, L), m = mix(a, b, .5), road = (s + q) / 2 > west(t0) && (s + q) / 2 < east(t0), side = i % 2 ? 1 : -1;
    g.push(m[0], (y0 + y1) / 2, m[1], 0, turn, tilt); g.set('#909293', .34, .85).box(0, -.012, 0, L + .01, .024, .058); g.set('#4a3a32', .8, .4).box(0, -.027, 0, L + .01, .03, .072);
    if (road) g.set('#141414', .95).box(0, -.05, side * -.072, L + .01, .05, .072).set('#1d1c1b', .95).box(0, -.03, side * .049, L + .01, .05, .026); else g.set('#3a2a22', .85, .35).box(0, -.1, 0, L + .01, .12, .018).box(0, -.168, 0, L + .01, .024, .14); g.pop();
  }
  for (const k of [0, 2]) for (let s = TRACK.from; s < TRACK.to; s += .55) { const t = (railAt(k, s) + railAt(k + 1, s)) / 2; if ([-1.28, 0, 1.28].some(e => s > west(t + e) - .15 && s < east(t + e) + .15)) continue; const p = A(s, t), h = W.groundAt(...p) + .13; g.push(p[0], h, p[1], 0, CENTRAL + (r() - .5) * .03); g.set(shade('#4a3d33', .75 + r() * .5), .96, 0, 0, 3).box(0, -.05, 0, .23, .16, 2.55); g.pop(); }
  // Loose stone in place of the mapped paving, from the pole to the fence.
  for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++) { const P = (u, v) => { const t = 47.9 + v * 1.05, e = t < 50 ? -17.7 : -18.45 - Math.max(0, t - 51) * .3, p = A(-37 + (e + 37) * u / 16, t); return [p[0], W.groundAt(...p) + .07 + .03 * Math.sin(u * 2.3 + v * 1.7), p[1]]; }; g.set(shade('#6b6965', .85 + r() * .3), .98, 0, 0, 45); top(g, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); }
  // Single stones where the ballast lies close to the road.
  for (let i = 0; i < 3600; i++) { const s = -19.4 - 9 * r() ** 1.5, t = 53 + r() * 14.6, p = A(s, t); if (s > west(t) - .15 || [0, 1, 2, 3].some(k => Math.abs(railAt(k, s) - t) < .13)) continue; const y = W.groundAt(...p) + (t > 56 ? .15 : .09), q = .022 + r() * r() * .05, a = r() * 6.3, [c, d] = [Math.cos(a) * q, Math.sin(a) * q]; g.set(shade('#a09d96', .45 + r() * .8), .96); const k = [p[0] + (r() - .5) * q, y + q * .9, p[1] + (r() - .5) * q], b = [[c, d], [-d, c * 1.2], [-c, -d], [d * 1.1, -c]].map(([m, n]) => [p[0] + m, y - .02, p[1] + n]); for (let j = 0; j < 4; j++) g.tri(b[j], b[(j + 1) % 4], k).tri(b[(j + 1) % 4], b[j], k); }
  for (const k of [0, 2]) for (const [a, b] of [[TRACK.from, -20.5], [k ? -5.6 : -4.4, TRACK.to]]) for (let s = a; s < b - .01; s += 1.4) { const q = Math.min(b, s + 1.4), row = (v, d, h) => { const p = A(v, (railAt(k, v) + railAt(k + 1, v)) / 2 + d); return [p[0], W.groundAt(...p) + h, p[1]]; }; const prof = [[-2.5, .02], [-1.6, .15], [1.6, .15], [2.5, .02]]; for (let i = 0; i < 3; i++) { g.set(shade('#8f8c86', .9 + r() * .2), .98, 0, 0, 45); top(g, row(s, ...prof[i]), row(q, ...prof[i]), row(q, ...prof[i + 1]), row(s, ...prof[i + 1])); } }
}

// Crossbuck, two pairs of lamps and the raised gate on the west side.
function signal(g, W) {
  const p = A(-18.56, 52), y = W.groundAt(...p), metal = (c = '#565b60') => g.set(c, .5, .4); g.push(p[0], y, p[1], 0, CENTRAL - .12);
  metal('#5e6366').box(0, .1, 0, .54, .07, .54).box(0, .38, 0, .4, .4, .32).cyl(0, 3.1, 0, .075, 5.6, 12); metal('#676c6e').box(-.06, 1.14, 0, .62, .98, .42).box(-.14, 2.02, 0, .66, .74, .46); metal('#5e6366'); for (const y of [.85, 1.35]) g.box(-.06, y, .215, .2, .03, .02);
  // Plate bracket that carries the arm.
  solid(g, poly([[.16, 1.68], [.4, 1.68], [.82, 2.1], [.82, 2.42], [.16, 2.42]]), -.03, .06);
  g.push(0, 0, 0, 0, 0, 0, 1.19);
  for (const e of [-1, 1]) { g.push(0, 4.05, -.09, 0, 0, e * .82); g.set('#dcdcd6', .5).box(0, 0, 0, 1.25, .23, .02); g.pop(); g.push(0, 4.05, .09, 0, 0, e * .82); g.set('#dcdcd6', .5).box(0, 0, 0, 1.25, .23, .02); g.pop(); }
  metal().box(0, 3.02, 0, 1.4, .06, .06); for (const x of [-.42, .42]) for (const e of [-1, 1]) { g.set('#121314', .8).cyl(x, 2.9, e * .16, .3, .03, 20, 1, Math.PI / 2).cyl(x, 2.9, e * .26, .16, .22, 14, .85, Math.PI / 2, 0, 0, true); g.set('#4a0f0f', .25, .1, -.05).cyl(x, 2.9, e * .185, .135, .03, 16, 1, Math.PI / 2); }
  // The arm stands almost upright, red and white by turns.
  g.push(.52, 1.9, .1, 0, 0, -.015); for (let i = 0; i < 14; i++) g.set(i % 2 ? '#dcdcd6' : '#a8262a', .55).box(0, .75 + i * .47, 0, .1, .47, .045); metal('#8a8e8e').box(0, .25, 0, .12, .7, .1).box(0, -.35, 0, .16, .7, .3); for (const h of [2.4, 4.6, 7]) g.set('#7a1a1a', .3, .1, -.4).cyl(.09, h, 0, .05, .1, 10); g.pop(); g.pop(); g.pop();
  // Steel service pole with its transformers just behind.
  const q = A(-15.7, 42), z = W.groundAt(...q); g.push(q[0], z, q[1], 0, CENTRAL); g.set('#8d9396', .5, .35).cyl(0, 7.35, 0, .2, 14.7, 12, .62); g.set('#6b6055', .95, 0, 0, 3).box(0, 14.25, .1, 2.6, .12, .12); g.set('#9a9e9d', .5, .4); for (const [x, e] of [[-.55, .1], [.5, .25]]) g.cyl(x, 11.15, e, .3, 1, 16).cyl(x, 11.75, e, .05, .24, 6); g.set('#6b6055', .95).box(0, 12.9, .1, 1.2, .1, .1); g.pop();
  // Advance signal sign at the mill's corner, barrier blocks beside the ties.
  const s = A(-.95, 44.6), h = W.groundAt(...s); g.set('#8f9290', .45, .55).box(s[0], h + 1.72, s[1], .05, 3.44, .035); { const c = A(-22.7, 54.4); g.set('#6f6d65', .94, 0, 0, 15).box(c[0], W.groundAt(...c) + .32, c[1], .62, .64, 2.1, 0, CENTRAL - .42); }
  // A sandbag against the front block, and a thin marker post behind it.
  { const c = A(-21.1, 55.3), e = A(-21.35, 51.2), y = W.groundAt(...c), v = W.groundAt(...e); g.set('#b8501f', .85).box(c[0], y + .1, c[1], .5, .16, .28, 0, CENTRAL + .5, .1).box(c[0] + .02, y + .2, c[1], .4, .1, .22, 0, CENTRAL + .5, .2); g.set('#a9aeb0', .5, .3).box(e[0], v + .95, e[1], .06, 1.9, .06).box(e[0], v + 1.62, e[1], .16, .62, .12); }
}

// The lot at Ogden: fresh asphalt, hatched bay, gravel margin.
function lot(g, W) {
  const at = (u, w, h) => { const [x, z] = M(u, w); return [x, W.groundAt(x, z) + h, z]; };
  const edge = v => 90.12 - Math.max(0, v - 1.2) * (v < 5 ? .13 : 0) - (v >= 5 ? .5 : 0);
  g.set('#2a2b2e', .95, 0, 0, 46); for (let u = 75.7; u < 91; u += 1.75) for (let w = -.35; w < 22.5; w += 1.75) { if (u < 79 && w < 18.8) continue; const u1 = u + 1.75, w1 = Math.min(22.5, w + 1.75), e = edge; if (u >= e(w) || u >= e(w1)) continue; top(g, at(u, w, .05), at(Math.min(u1, e(w)), w, .05), at(Math.min(u1, e(w1)), w1, .05), at(u, w1, .05)); }
  const bar = (a, b, w) => { const [x0, z0] = M(...a), [x1, z1] = M(...b), L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 1.2), nx = -(z1 - z0) / L * w / 2, nz = (x1 - x0) / L * w / 2; g.set('#cf9f34', .8, 0, 0, 15); for (let i = 0; i < n; i++) { const p = mix([x0, z0], [x1, z1], i / n), q = mix([x0, z0], [x1, z1], (i + 1) / n), h = p => W.groundAt(...p) + .062; top(g, [p[0] + nx, h(p), p[1] + nz], [q[0] + nx, h(q), q[1] + nz], [q[0] - nx, h(q), q[1] - nz], [p[0] - nx, h(p), p[1] - nz]); } };
  BAY.outline.forEach((p, i) => bar(p, BAY.outline[(i + 1) % BAY.outline.length], i > 2 ? .13 : .17)); for (const [a, b] of BAY.stripes) bar(a, b, .11);
  for (const [a, b] of STALLS) bar(a, b, .1);
  // Crushed stone between the paving and the walks.
  const r = rng(8362), stone = (P, Q, n) => { g.set('#66655f', .98, 0, 0, 36); for (let i = 0; i < n; i++) { const a = mix(P[0], P[1], i / n), b = mix(P[0], P[1], (i + 1) / n), c = mix(Q[0], Q[1], i / n), d = mix(Q[0], Q[1], (i + 1) / n); top(g, at(...a, .15), at(...b, .15), at(...d, .062), at(...c, .062)); } };
  stone([[79.5, -1.03], [89.75, -1.03]], [[79.5, -.33], [90.12, -.33]], 8); stone([[90, -.9], [90.05, 1.2]], [[89.9, -.33], [90.12, 1.2]], 2); stone([[90.08, 1.2], [89.7, 5]], [[89.98, 1.2], [89.5, 5]], 3); stone([[89.7, 5], [89.52, 22]], [[89.4, 5], [89.2, 22]], 10);
  for (let i = 0; i < 2600; i++) { const u = 79 + 11 * Math.sqrt(r()), w = -1.02 + r() * .68, q = at(u, w, .15 - (w + 1.03) * .12), s = .006 + r() * r() * .016; g.set(shade('#716f6a', .55 + r() * .75), .97).tri([q[0] - s, q[1], q[2] - s], [q[0], q[1], q[2] + s * 1.4], [q[0] + s * .3, q[1] + s * 1.2, q[2]]).tri([q[0], q[1], q[2] + s * 1.4], [q[0] + s * 1.2, q[1], q[2] - s * .7], [q[0] + s * .3, q[1] + s * 1.2, q[2]]).tri([q[0] + s * 1.2, q[1], q[2] - s * .7], [q[0] - s, q[1], q[2] - s], [q[0] + s * .3, q[1] + s * 1.2, q[2]]); }
}

export function depotGround(W, add) {
  const g = new Geo(); sheets(g, W); walks(g, W); const road = add(g, 0, 0, 0); road.name = 'depot_central_paving'; road.material = lamplitPaving();
  const p = new Geo(); joints(p, W); paint(p, W); pads(p, W); island(p, W, WEDGE, 8367); BEDS.forEach((b, i) => { island(p, W, b, 8408 + i); grasses(p, W, b, 91 + i); }); vaults(p, W); lot(p, W); const marks = add(p, 0, 0, 0); marks.name = 'depot_central_markings'; marks.material = lamplitPaving();
  const t = new Geo(); crossing(t, W); signal(t, W); const rails = add(t, 0, 0, 0); rails.name = 'central_grade_crossing'; rails.material = lamplitPaving();
  // Black erosion sock round the corner of the site and along the gate.
  const k = new Geo(), hose = (P, r) => { k.set('#1c1d1e', .85); k.hose(P.map(([s, q]) => { const [x, z] = A(s, q); return [x, W.groundAt(x, z) + LIFT + r * .8, z]; }), r, P.length * 5, 8); };
  hose([[-12.2, -14.6], [-12.42, -15.5], [-12.72, -16.2], [-13.25, -16.62], [-13.85, -16.78], [-14.4, -16.92], [-14.95, -17.12]], .11); hose([[-12.02, 17.1], [-12.05, 19], [-12.1, 21], [-12.12, 23.5], [-12.2, 26], [-12.24, 29], [-12.28, 33]], .12); k.set('#c8512b', .7); for (let i = 0; i < 9; i++) { const [x, z] = A(-12.2 + .02 * (i % 3), 17.8 + i * 1.75); k.box(x, W.groundAt(x, z) + .3, z, .035, .3, .035, .2 * (i % 2 ? 1 : -1), 0, .15); } k.set('#d1a51f', .7); k.hose([[-12.75, -15.85], [-13.15, -16.2], [-13.6, -16.5]].map(([s, q]) => { const [x, z] = A(s, q); return [x, W.groundAt(x, z) + LIFT + .3, z]; }), .07, 10, 8);
  const socks = add(k, 0, 0, 0); socks.name = 'depot_erosion_socks'; socks.material = lamplitPaving();
}
