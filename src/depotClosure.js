// What closed the West Depot building site in December 2026: a line of
// water-filled blocks, each with a mesh panel pinned on top, printed cloths
// over nine panels at a time, and mesh gates. Goes with depotSite.js.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { shade } from './crossover.js';
import { paintSign } from './signs.js';
import { ahBanner, barrierLabel, rentalTag, scrawl, trespassing } from './depotLogos.js';
import { cornerPoint as A, millPoint as M } from './depotPlan.js';

const ORANGE = '#b34a26', BLUE = '#1d3365';
// One block, 1.46 m of body on a pitch of 1.6 m. The size comes from six
// photographs solved together, and agrees with the 36 in railroad sign
// beside the corner blocks in IMG_8365.
export const BLOCK = { pitch: 1.596, body: 1.38, high: .8, foot: .3, scale: 1.06, squat: .905, panel: 2.05 }, TOP = BLOCK.high * BLOCK.scale * BLOCK.squat;
// Rows of blocks, from and to, and the cloths on them: start, end and the
// middle of each printed logo, in metres along the row. Along Depot the
// logos cross from IMG_8355, 8356, 8360 and 8362 to within .4 m.
const depot = (u, w = -11.77) => M(u, w), along = (u0, L) => L.map(([a, b, ...m]) => [a - u0, b - u0, m.map(v => v - u0)]);
export const ROWS = [
  { name: 'depot', from: depot(4.81), to: depot(68.4), cloths: along(4.81, [[18.65, 32.05, 22.1, 28.5], [32.65, 45.9, 36.15, 42.65], [46.1, 53.4, 49.8], [53.6, 66.75, 57.1, 63.3]]) },
  { name: 'depot', from: depot(71.65, -11.95), to: depot(89.15, -11.93), cloths: along(71.8, [[72.85, 86.25, 76.2, 82.6]]) },
  { name: 'depot', from: depot(98.1, -11.57), to: depot(131.8, -11.57), cloths: along(98.1, [[98.15, 111.75, 101.45, 107.95], [111.85, 125.35, 115.7, 122]]) },
  { name: 'corner', from: M(132.3, -11.8), to: M(147.2, -15.7), cloths: [] },
  { name: 'corner', from: M(147.4, -15.75), to: M(153.2, -16), cloths: [] },
  { name: 'central', from: A(-14.42, -16.05), to: A(-14.6, 12), cloths: [[2.8, 14.9, [6, 12]], [15, 27.6, [18.3, 24.5]]] },
  { name: 'central', from: A(-14.03, 14.97), to: A(-14, 18.16), cloths: [] },
  { name: 'tracks', from: A(-13.74, 26.14), to: A(-13.8, 37.4), cloths: [[1.05, 11.2, [2.95, 10.4]]] }
];
// The openings along Depot, by the distance u along the street.
export const GAPS = [[68.4, 71.8], [90.9, 98]];
export const GATE = [ROWS[6].to, ROWS[7].from];
// Mesh that stands on the ground: from, to, height, cloth, and the side the
// cloth faces. The contractor's yard across Ogden has its own.
const YARD = [A(-13.85, 38.1), A(-20.9, 48.2), A(-66, 47.5)], chain = (P, h) => P.slice(1).map((q, i) => ({ a: P[i], b: q, h }));
export const LEAVES = [
  { a: YARD[0], b: YARD[1], h: 1.8 }, { a: YARD[2], b: YARD[1], h: 1.8, cloth: -1, plain: true }, { a: M(102.95, 31), b: M(102.95, 12.2), h: 1.8, cloth: -1 },
  ...chain([M(102.3, 11.9), M(102.3, 9.3), M(103.6, 6.9), M(105.6, 4.1), M(105.9, .6)], 1.8),
  // From the last block back to the station's iron railing.
  ...chain([M(4.9, -14.1), M(5.55, -17.2), M(6.1, -20.4)], 1.65),
  ...chain([depot(68.3, -11.6), depot(70, -11.6), depot(71.7, -11.6)], 1.5),
  { a: M(90.1, -12.4), b: M(91.7, -14.8), h: 1.8 }, { a: M(97.9, -11.9), b: M(96.7, -14.4), h: 1.8 },
  // The gate on Central stands open. Spare leaves lean by the right post.
  { a: A(-14.05, 26.05), b: A(-16.2, 24.9), h: 1.42 }, { a: A(-13.95, 18.3), b: A(-16.5, 18.9), h: 1.42 },
  { a: A(-14.1, 14.8), b: A(-14.35, 12.3), h: 1.42 }, { a: A(-14.5, 14.9), b: A(-14.65, 12.7), h: 1.42 }, { a: A(-14.95, 14.8), b: A(-14.95, 13), h: 1.42 }
];
const steel = (g, c = '#8d9092') => g.set(c, .45, .6);
export const facing = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]);
export const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const at = (a, b, d) => { const t = d / length(a, b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
// Middles of the blocks in a row, and its true pitch.
const blocks = ({ from, to }) => { const L = length(from, to), n = Math.max(1, Math.round(L / BLOCK.pitch)); return { n, step: L / n, turn: facing(from, to) }; };
// The block that turns the end of the row in toward the curb.
const ENDS = [[M(4.45, -12.42), facing(M(4.7, -11.67), M(4.2, -13.17))], [M(89.85, -12.4), facing(M(89.25, -11.9), M(90.5, -12.9))]];

// Square to the hint, so no face needs its corners counted by hand.
function face(g, out, ...p) { const [a, b, c] = p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) p.reverse(); for (let i = 2; i < p.length; i++) g.tri(p[0], p[i - 1], p[i]); }

function block(g, c, lug) {
  const k = BLOCK.squat, side = (out, ...p) => face(g, out, ...p.map(([a, b, d]) => [a, b * k, d]));
  const L = BLOCK.body / 2, H = BLOCK.high, F = BLOCK.foot, W = .125, rim = H - .085, cut = L - .17;
  g.set(c, .6);
  for (const e of [-1, 1]) {
    const z = v => v * e, out = [0, 0, e];
    // Upright wall round two openings that go right through.
    const xs = [-L, -.42, -.13, .15, .44, L], y0 = .315, a = .385, b = .505;
    side(out, [-L, y0, z(W)], [L, y0, z(W)], [L, a, z(W)], [-L, a, z(W)]); side(out, [-L, b, z(W)], [L, b, z(W)], [L, rim, z(W - .012)], [-L, rim, z(W - .012)]);
    for (const i of [0, 2, 4]) side(out, [xs[i], a, z(W)], [xs[i + 1], a, z(W)], [xs[i + 1], b, z(W)], [xs[i], b, z(W)]);
    // The slope, cut back at both ends, then the foot with its fork pockets.
    side([0, 1, e], [-L, y0, z(W)], [L, y0, z(W)], [cut, .115, z(F)], [-cut, .115, z(F)]);
    for (const s of [-1, 1]) { const x = v => v * s; side([s, .6, e], [x(L), y0, z(W)], [x(cut), .115, z(F)], [x(L), .1, z(.17)]); side([s, 0, e], [x(L), .1, z(.17)], [x(cut), .115, z(F)], [x(cut), 0, z(F)], [x(L), 0, z(.17)]); }
    const f = [-cut, -.42, -.16, .16, .42, cut]; side(out, [-cut, .075, z(F)], [cut, .075, z(F)], [cut, .115, z(F)], [-cut, .115, z(F)]);
    for (const i of [0, 2, 4]) side(out, [f[i], 0, z(F)], [f[i + 1], 0, z(F)], [f[i + 1], .075, z(F)], [f[i], .075, z(F)]);
    // Rounded ridge in two lengths, with a hollow between them.
    for (const [p, q] of [[-L, -.6], [-.52, -.13], [.04, .5], [.6, L]]) { side([0, .4, e], [p, rim, z(W - .012)], [q, rim, z(W - .012)], [q - .02, H, z(.055)], [p + .02, H, z(.055)]); }
    side([0, 1, 0], [-L, rim, z(W - .012)], [L, rim, z(W - .012)], [L, rim, 0], [-L, rim, 0]);
  }
  for (const [p, q] of [[-L, -.6], [-.52, -.13], [.04, .5], [.6, L]]) { side([0, 1, 0], [p + .02, H, -.055], [q - .02, H, -.055], [q - .02, H, .055], [p + .02, H, .055]); for (const [x, y, s] of [[p, p + .02, -1], [q, q - .02, 1]]) side([s, 0, 0], [x, rim, -W + .012], [x, rim, W - .012], [y, H, .055], [y, H, -.055]); }
  for (const s of [-1, 1]) side([s, 0, 0], [s * L, 0, -.17], [s * L, 0, .17], [s * L, .1, .17], [s * L, .315, W], [s * L, rim, W - .012], [s * L, rim, -W + .012], [s * L, .315, -W], [s * L, .1, -.17]);
  // Insides of the openings and the dark of the pockets.
  g.set(shade(c, .62), .7); for (const [p, q] of [[-.42, -.13], [.15, .44]]) { side([0, 1, 0], [p, .385, -W], [q, .385, -W], [q, .385, W], [p, .385, W]); side([0, -1, 0], [p, .505, -W], [q, .505, -W], [q, .505, W], [p, .505, W]); side([1, 0, 0], [p, .385, -W], [p, .505, -W], [p, .505, W], [p, .385, W]); side([-1, 0, 0], [q, .385, -W], [q, .505, -W], [q, .505, W], [q, .385, W]); }
  g.set('#1d120d', .95); for (const e of [-1, 1]) for (const [p, q] of [[-.42, -.16], [.16, .42]]) side([0, 0, e], [p, 0, e * (F - .06)], [q, 0, e * (F - .06)], [q, .075, e * (F - .06)], [p, .075, e * (F - .06)]);
  g.set('#a9a49a', .7); for (const e of [-1, 1]) g.cyl(e * (cut - .07), .058 * k, e * F, .026, .02, 8, 1, Math.PI / 2);
  if (!lug) return;
  // Knuckles that lap the next block, with the post showing through one.
  const x = BLOCK.pitch / 2 / BLOCK.scale; g.set(shade(c, .92), .6); g.box(x, .68 * k, 0, .1, .2, .17).box(x, .1 * k, 0, .12, .19, .2);
  for (const e of [-.052, .052]) g.box(x + e, .38 * k, 0, .035, .28 * k, .17); for (const y of [.255, .505]) g.box(x, y * k, 0, .14, .035, .17);
}
// Diamond mesh in a frame. y0 is the bottom rail.
function mesh(g, L, y0, y1, c = '#7d8183', s = .13) { const h = y1 - y0; steel(g, c); for (let k = -h; k < L; k += s) { const p = Math.max(0, k), q = Math.min(L, k + h); if (q - p > .02) g.bar([p, y0 + p - k, 0], [q, y0 + q - k, 0], .003, 3, 1, true).bar([L - p, y0 + p - k, 0], [L - q, y0 + q - k, 0], .003, 3, 1, true); } }
function frame(g, L, y0, y1, wire) { steel(g); for (const x of [0, L]) g.cyl(x, (y0 + y1) / 2, 0, .021, y1 - y0, 6); for (const y of [y0, y1]) g.cyl(L / 2, y, 0, .021, L, 6, 1, 0, 0, Math.PI / 2); if (wire) mesh(g, L, y0, y1); }

export function closure(g, W) {
  const r = rng(1228), put = (x, z, turn, f, k = 1) => { g.push(x, W.walkAt(x, z), z, 0, turn, 0, k); f(); g.pop(); }, hue = () => shade(ORANGE, .92 + r() * .16), covered = (row, d) => row.cloths.some(([p, q]) => d > p - .3 && d < q + .3);
  for (const row of ROWS) {
    const { n, step, turn } = blocks(row);
    for (let i = 0; i < n; i++) { const d = (i + .5) * step, [x, z] = at(row.from, row.to, d); put(x, z, turn + (r() - .5) * .03, () => { g.push(0, 0, 0, 0, 0, 0, BLOCK.scale); block(g, hue(), i < n - 1); g.pop(); g.push(-step / 2 + .055, 0, 0); frame(g, step - .11, TOP + .035, BLOCK.panel - .03, !covered(row, d)); g.pop(); }); }
    for (let i = 0; i <= n; i++) { const [x, z] = at(row.from, row.to, i * step); put(x, z, turn, () => { steel(g, '#979a9b').cyl(0, BLOCK.panel / 2, 0, .024, BLOCK.panel, 7); g.set('#b9bcbd', .35, .7); for (const y of [.95, 1.45, 1.92]) g.box(0, y, 0, .16, .03, .07); }); }
  }
  for (const [at, turn] of ENDS) put(...at, turn, () => { g.push(0, 0, 0, 0, 0, 0, BLOCK.scale); block(g, hue(), false); g.pop(); g.push(-.7, 0, 0); frame(g, 1.4, TOP + .035, BLOCK.panel - .03, true); g.pop(); });
  for (const { a, b, h, cloth } of LEAVES) {
    const L = length(a, b), n = Math.max(1, Math.round(L / 3.2)), w = L / n, turn = facing(a, b);
    for (let i = 0; i < n; i++) { const p = at(a, b, i * w), q = at(a, b, (i + 1) * w), y = Math.max(W.walkAt(...p), W.walkAt(...q)); g.push(p[0], y, p[1], 0, turn); frame(g, w - .06, .1, h, !cloth); if (w > 2.2) steel(g).cyl(w / 2, (h + .1) / 2, 0, .017, h - .1, 6); steel(g, '#6f7375').box(.05, .03, 0, .06, .04, .75); g.pop(); }
  }
  // Orange netting sags beside the spare leaves.
  { const a = A(-13.8, 14.7), b = A(-14.1, 12.1), L = length(a, b); put(...a, facing(a, b), () => { g.set('#c94f2a', .8); for (let i = 0; i <= 22; i++) g.bar([i * L / 22, .02, 0], [i * L / 22 + .03, .95 - .3 * Math.sin(i / 22 * Math.PI), .04 * Math.sin(i)], .006, 3, 1, true); for (let k = 0; k < 9; k++) g.bar([0, .05 + k * .11, 0], [L, .05 + k * .1, .03], .006, 3, 1, true); }); }
}

// Printed cloths, their pale backs, plates, tags and notices. The folds are
// one function of the place on the row, so a tag follows its cloth.
export function cloths(W, site) {
  const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), HIGH = 1.17;
  const fold = (d, k, seed) => .085 + .03 * Math.sin(d * 2.1 + seed + k * 2.4) * (.4 + k) + .02 * Math.sin(d * 5.3 + seed * 2 - k * 5) + .05 * Math.sin(Math.PI * (1 - k)) * (.6 + .4 * Math.sin(d * .8 + seed));
  const front = { p: [], n: [], uv: [] }, back = { p: [], n: [], uv: [] };
  // A point on a cloth: d along the row, k up the cloth.
  const spot = ({ a, b, out, y0, high, seed }, d, k, lift = 0) => { const [x, z] = at(a, b, d), f = (e, j) => fold(e, j, seed), h = 1e-3, z0 = f(d, k), sag = k > .99 ? -.045 * Math.abs(Math.sin(d * 1.03 + seed)) : 0; v.set(0, 0, z0 + lift).applyAxisAngle(up, out); const p = [x + v.x, W.walkAt(x, z) + y0 + k * high + sag, z + v.z]; v.set((f(d + h, k) - z0) / h, -(f(d, k + h) - z0) / h / high, 1).normalize().applyAxisAngle(up, out); return { p, n: [v.x, v.y, v.z] }; };
  const cloth = (c, d0, d1, logos) => {
    const cuts = [d0, ...logos.slice(1).map((l, i) => (l + logos[i]) / 2), d1], nv = 5;
    for (let s = 0; s < logos.length; s++) { const a = cuts[s], b = cuts[s + 1], nu = Math.ceil((b - a) / .24); for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) for (const [e, f] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const d = a + (b - a) * (i + e) / nu, j = (k + f) / nv, q = spot(c, d, j); front.p.push(...q.p); front.n.push(...q.n); front.uv.push(.5 + (logos[s] - d) / 6.6, .5 + (j - .5) * c.high / HIGH); }
      const n2 = Math.ceil((b - a) / .5); for (let i = 0; i < n2; i++) for (const [e, f] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const q = spot(c, a + (b - a) * (i + e) / n2, f, -.008); back.p.push(...q.p); back.n.push(...q.n.map(t => -t)); back.uv.push(e, f); } }
  };
  const hung = [];
  for (const row of ROWS) row.cloths.forEach(([d0, d1, logos], i) => { const c = { row, a: row.from, b: row.to, out: facing(row.from, row.to) + Math.PI, y0: TOP + .02, high: HIGH, seed: hung.length * 1.7 }; hung.push(c); cloth(c, d0, d1, logos); });
  for (const { a, b, cloth: side, plain } of LEAVES) if (side) { const L = length(a, b), n = Math.max(1, Math.round(L / 6.1)); cloth({ a: side > 0 ? a : b, b: side > 0 ? b : a, out: facing(a, b) + (side > 0 ? Math.PI : 0), y0: .12, high: 1.6, seed: L }, .05, L - .05, Array.from({ length: n }, (_, i) => (i + .5) * L / n).slice(plain ? 1 : 0)); }
  const add = (name, { p, n, uv }, material) => { const f = new T.BufferGeometry(); for (const [k, d, m] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) f.setAttribute(k, new T.Float32BufferAttribute(d, m)); const m = new T.Mesh(f, material); m.name = name; m.receiveShadow = true; site.add(m); return m; };
  add('depot_site_banners', front, paintSign(2048, 364, BLUE, p => {
    p.strokeStyle = '#16264f'; p.lineWidth = 11; p.globalAlpha = .5; for (let i = 0; i < 9; i++) { p.beginPath(); p.moveTo(105 + i * 236, 0); p.bezierCurveTo(60 + i * 236, 140, 180 + i * 222, 260, 90 + i * 236, 364); p.stroke(); } p.globalAlpha = 1;
    p.translate(1024 - 182 * .78, 20); p.scale(.78, .78); ahBanner(p, '#ccd2dc', BLUE); }, 0)).castShadow = true;
  add('depot_site_banner_backs', back, paintSign(8, 8, '#666c76', () => {}, 0));

  // Maker's plates, both sides of every block.
  const plates = { p: [], n: [], uv: [] }, m = new T.Matrix4(), k = new T.Matrix4(), tilt = Math.atan2(BLOCK.foot - .125, .2 * BLOCK.squat), K = BLOCK.scale;
  const every = ROWS.flatMap(row => { const { n, step, turn } = blocks(row); return Array.from({ length: n }, (_, i) => [at(row.from, row.to, (i + .5) * step), turn]); }).concat(ENDS);
  for (const [[x, z], turn] of every) for (const e of [0, Math.PI]) { m.makeRotationY(turn + e).setPosition(x, W.walkAt(x, z), z).multiply(k.makeRotationX(-tilt).setPosition(-.03 * K, .215 * K * BLOCK.squat, .2165 * K)); for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((i - .5) * .2, (j - .5) * .069, 0).applyMatrix4(m); plates.p.push(v.x, v.y, v.z); plates.n.push(Math.sin(turn + e) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn + e) * Math.cos(tilt)); plates.uv.push(i, j); } }
  add('depot_barrier_labels', plates, paintSign(260, 90, '#aa4824', barrierLabel, 0));

  // Paint-pen tags on the cloths, laid on their folds.
  const ink = (w, h, draw) => { const s = paintSign(w, h, '#000000', p => { p.clearRect(0, 0, w, h); draw(p); }, 0); s.alphaTest = .4; return s; }, silver = ink(384, 448, p => scrawl(p, 0)), tags = { p: [], n: [], uv: [] };
  const street = ROWS.filter(r => r.name === 'depot');
  for (const [row, d, w, h] of [[street[0], 15.15, .8, .95], [street[1], 12.6, .85, .98], [street[1], 2.6, 1, 1.05], [street[2], 26.5, .9, .98]]) { const c = hung.find(q => q.row === row && row.cloths.some(([p, q2], i) => d > p && d < q2 && hung.filter(o => o.row === row).indexOf(q) === i)); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) for (const [e, f] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const u = (i + e) / 6, t = (j + f) / 5, q = spot(c, d + (u - .5) * w, .12 + t * h / HIGH, .006); tags.p.push(...q.p); tags.n.push(...q.n); tags.uv.push(1 - u, t); } }
  add('depot_banner_tags', tags, silver);
  // Flat plates: a point, the way it faces, its size and height.
  const flat = (name, [x, z], turn, y, w, h, off, material) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), material); f.name = name; f.rotation.y = turn; f.position.set(x + Math.sin(turn) * off, W.walkAt(x, z) + y, z + Math.cos(turn) * off); f.receiveShadow = true; site.add(f); };
  const out = row => facing(row.from, row.to) + Math.PI, on = (row, d) => at(row.from, row.to, d), corner = ROWS[4], right = ROWS[6];
  flat('depot_block_tag_a', on(corner, length(corner.from, corner.to) - .95), out(corner), .61, .44, .14, .131, ink(256, 80, p => scrawl(p, 1)));
  flat('depot_block_tag_b', on(right, 2), out(right), .33, .45, .17, .137, ink(256, 96, p => scrawl(p, 2)));
  const notice = paintSign(240, 640, '#e4e2dc', trespassing, 0); for (const [i, [row, d]] of [[ROWS[0], 62.9], [ROWS[0], 8.8]].entries()) flat('depot_trespass_' + i, on(row, d), out(row), 1.52, .2, .53, .03, notice);
  flat('depot_trespass_2', ENDS[0][0], ENDS[0][1] + Math.PI, 1.5, .2, .53, .03, notice);
  const tag = paintSign(240, 200, '#1b2447', rentalTag, 0); for (const [i, [q, t, y]] of [[at(LEAVES.at(-5).a, LEAVES.at(-5).b, .35), facing(LEAVES.at(-5).a, LEAVES.at(-5).b) + Math.PI, 1.2], [M(103.9, 6.45), facing(M(103.6, 6.9), M(105.6, 4.1)) + Math.PI, 1.62], [M(105.1, 4.8), facing(M(103.6, 6.9), M(105.6, 4.1)) + Math.PI, 1.62], [M(102.3, 9.7), facing(M(102.3, 11.9), M(102.3, 9.3)) + Math.PI, 1.62]].entries()) flat('depot_fence_tag_' + i, q, t, y, .24, .17, .03, tag);
}

// What stops a walker: each row of blocks, and every leaf of mesh.
export function closureWalls(W) {
  const wall = (a, b, h) => [...a, ...b, Math.min(...[0, .25, .5, .75, 1].map(t => W.walkAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))), h], ends = ([[x, z], t]) => { const e = [Math.cos(t) * .73, -Math.sin(t) * .73]; return wall([x - e[0], z - e[1]], [x + e[0], z + e[1]], BLOCK.panel); };
  return [...ROWS.map(r => wall(r.from, r.to, BLOCK.panel)), ...ENDS.map(ends), ...LEAVES.map(({ a, b, h }) => wall(a, b, h))];
}
