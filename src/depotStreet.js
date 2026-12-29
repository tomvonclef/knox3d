// What stands along West Depot and Central beside the mill: stop signs,
// timber poles and lights, hydrants, the fenced lot at Ogden, the site
// office, the planted island and the vault doors in the mill's sidewalk.
// Positions are ground points in the owner's December 28, 2026 photographs.
import * as T from 'three';
import { Geo } from './common.js';
import { lit, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { hydrant } from './fixtures.js';
import { paintSign } from './signs.js';
import { cornerPoint } from './lilyCorner.js';
import { millPoint } from './millMine.js';

// Streets where the measured pieces replace the generated ones.
const RUNS = [[[22, -907.5], [140.1, -1001.3], 12], [[140.1, -1001.3], [183, -944], 11]];
export const depotStreet = (x, z) => RUNS.some(([a, b, w]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w;
}) || Math.hypot(x - 140, z + 1001) < 17;

const DEPOT = .659, CENTRAL = DEPOT + Math.PI / 2, IRON = '#17191a', TIMBER = '#5d5348';
const STOPS = [[153, -993.8, DEPOT], [133.2, -987.6, CENTRAL + Math.PI], [130.6, -1005.6, DEPOT + Math.PI], [86.4, -974.4, DEPOT + Math.PI]];
const POLES = [[128.2, -1000.8, 10.9, 1], [140.5, -987.2, 13.4, 1], [167.4, -953.6, 11.6, 0], [101.4, -1006.8, 11, 0]];

function post(g, x, y, z, h) { g.set('#8f9290', .45, .55).box(x, y + h / 2, z, .05, h, .035); }
function pole(g, x, y, z, h, arm) {
  g.set(TIMBER, .95, 0, 0, 3).cyl(x, y + h / 2, z, .17, h, 10, .72);
  g.push(x, y + h - .7, z, 0, CENTRAL); g.set('#655b4e', .95, 0, 0, 3).box(0, 0, .16, 2.5, .13, .11).box(0, -1.15, .16, 1.9, .12, .1); g.set('#77736b', .5, .1); for (const k of [-1.1, -.45, .45, 1.1]) g.cyl(k, .16, .16, .05, .2, 8, .6); g.pop();
  if (arm) { g.set('#8d918f', .5, .4).cyl(x + .42, y + h - 3.1, z + .2, .29, .95, 14).cyl(x + .42, y + h - 2.6, z + .2, .05, .18, 6); g.push(x, y + h - 3.9, z, 0, arm * 2.45); g.set('#8f9290', .45, .5).hose([[0, 0, 0], [.9, .42, 0], [2.1, .55, 0], [3, .42, 0]], .035, 8, 6); g.box(3.3, .37, 0, .75, .12, .26); g.set('#ffc98a', .4, 0, -1.9).box(3.32, .3, 0, .5, .03, .2); g.pop(); }
}
function wires(g, y) {
  const runs = [[0, 1], [1, 2], [0, 3]];
  g.set('#191a1c', .7, .1);
  for (const [i, j] of runs) { const a = POLES[i], b = POLES[j], u = Math.sin(CENTRAL + Math.PI / 2), w = Math.cos(CENTRAL + Math.PI / 2);
    for (const [k, dy, sag] of [[-1.1, -.5, .55], [-.45, -.5, .6], [.45, -.5, .55], [1.1, -.5, .6], [.1, -2.6, .9], [-.1, -2.9, 1]]) { const p = t => [a[0] + (b[0] - a[0]) * t + u * k, (y(a) + a[2]) * (1 - t) + (y(b) + b[2]) * t + dy - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t + w * k]; for (let n = 0; n < 9; n++) g.bar(p(n / 9), p((n + 1) / 9), k === .1 ? .026 : .011, 3, 1, true); } }
}

// White thermoplastic, a centimetre above the road.
const road = (W, g, x, z, turn, w, l, c = '#c9c8c2') => { g.set(c, .8, 0, 0, 0); g.push(x, W.groundAt(x, z) + .055, z, 0, turn); g.quad([-w / 2, 0, l / 2], [w / 2, 0, l / 2], [w / 2, 0, -l / 2], [-w / 2, 0, -l / 2]); g.pop(); };
const STROKES = { N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .5], [1, .5, 0, .5]], A: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, .5, 1, .5]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .5], [1, .5, 0, .5], [.3, .5, 1, 0]], K: [[0, 0, 0, 1], [0, .45, 1, 1], [.25, .6, 1, 0]], I: [[.5, 0, .5, 1]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, .45], [1, .45, .55, .45]] };
function stencil(W, g, text, x, z, turn, h) {
  const w = h * .5, step = h * .72, y = W.groundAt(x, z) + .056; g.set('#c4c3bd', .8); g.push(x, y, z, 0, turn);
  [...text].forEach((c, i) => { const o = (i - text.length / 2) * step; for (const [a, b, p, q] of STROKES[c] || []) { const x0 = o + a * w, z0 = -b * h, x1 = o + p * w, z1 = -q * h, L = Math.hypot(x1 - x0, z1 - z0) + .07, t = Math.atan2(-(z1 - z0), x1 - x0); g.push((x0 + x1) / 2, 0, (z0 + z1) / 2, 0, t); g.quad([-L / 2, 0, .04], [L / 2, 0, .04], [L / 2, 0, -.04], [-L / 2, 0, -.04]); g.pop(); } }); g.pop();
}

// Broom-finished concrete along the north side of Depot, scored at 1.6 m
// with a cast curb, from the patio to the corner of Ogden.
function walk(g, W) {
  const lift = .1, Y = (u, w) => W.groundAt(...millPoint(u, w)) + lift, P = (u, w, d = 0) => { const [x, z] = millPoint(u, w); return [x, Y(u, w) + d, z]; }, step = 1.62, a = 9.6, b = 92;
  for (let u = a, i = 0; u < b; u += step, i++) {
    const v = Math.min(b, u + step), drive = u > 27 && u < 31.4 ? -.05 : 0;
    for (const [p, q] of [[-.62, -2.1], [-2.1, -3.45]]) { g.set(shade('#9b958a', .93 + ((i * 7 + (p < -1 ? 3 : 0)) % 5) * .03), .93, 0, 0, 35).quad(P(u, q), P(v - .02, q), P(v - .02, p + .02), P(u, p + .02)); }
    g.set('#45423d', .95).quad(P(v - .02, -3.45, -.004), P(v, -3.45, -.004), P(v, -.62, -.004), P(v - .02, -.62, -.004));
    g.set(u < 12.5 || u > 86 ? '#b8923a' : '#8f897e', .92, 0, 0, 15).quad(P(u, -3.62, drive), P(v, -3.62, drive), P(v, -3.45, drive), P(u, -3.45, drive)).quad(P(u, -3.64, -lift - .05), P(v, -3.64, -lift - .05), P(v, -3.62, drive), P(u, -3.62, drive));
  }
  const [x, z] = millPoint(22.4, -2); g.set('#3f3d3a', .7, .3).cyl(x, Y(22.4, -2) + .006, z, .13, .012, 16);
}
function lot(g, W) {
  // New asphalt with a hatched bay, inside silvered post-and-rail fences.
  const at = (u, w) => millPoint(u, w), Y = (u, w) => W.groundAt(...at(u, w)), n = 2.2;
  g.set('#2c2d30', .95, 0, 0, 0);
  for (let u = 68.2; u < 89.9; u += n) for (let w = -.9; w < 23; w += n) { const p = (a, b) => { const [x, z] = at(a, b); return [x, W.groundAt(x, z) + .05, z]; }; g.quad(p(u, w), p(u + n, w), p(u + n, w + n), p(u, w + n)); }
  const line = (a, b, t = .1) => { const [x0, z0] = at(...a), [x1, z1] = at(...b), L = Math.hypot(x1 - x0, z1 - z0); g.set('#c9982a', .8); g.push((x0 + x1) / 2, Math.max(Y(...a), Y(...b)) + .07, (z0 + z1) / 2, 0, Math.atan2(z0 - z1, x1 - x0)); g.quad([-L / 2, 0, t / 2], [L / 2, 0, t / 2], [L / 2, 0, -t / 2], [-L / 2, 0, -t / 2]); g.pop(); };
  const bay = [[85.9, -.8], [89.8, -.7], [89.6, 3], [85.7, .5]]; bay.forEach((p, i) => line(p, bay[(i + 1) % 4], .13)); for (let i = 1; i < 7; i++) { const t = i / 7; line([85.9 - .2 * t, -.8 + 1.3 * t], [89.8 - .2 * t, -.7 + 3.7 * t]); }
  for (let i = 0; i < 6; i++) line([68 + i * 2.75, 23], [68 + i * 2.75, 18.2]);
  const rail = (a, b, bays) => { for (let i = 0; i <= bays; i++) { const u = a[0] + (b[0] - a[0]) * i / bays, w = a[1] + (b[1] - a[1]) * i / bays, [x, z] = at(u, w), y = W.groundAt(x, z); g.set('#6a5235', .95, 0, 0, 3).cyl(x, y + .64, z, .1, 1.32, 9, .94); if (i === bays) break; const [p, q] = at(a[0] + (b[0] - a[0]) * (i + 1) / bays, a[1] + (b[1] - a[1]) * (i + 1) / bays), v = W.groundAt(p, q); for (const h of [.3, .62, .94, 1.2]) g.set(shade('#8f8a80', .9 + .12 * ((i * 3 + h * 10 | 0) % 3)), .95, 0, 0, 3).bar([x, y + h, z], [p, v + h, q], .062, 4); } };
  rail([85.6, -1.5], [90.6, -1.4], 2); rail([90.6, -1.4], [90, 5], 3); rail([89.9, 9], [89.4, 20], 4);
}
function siteOffice(g, W) {
  // White modular office on blocks with two wall-hung air conditioners.
  const x = 91.4, z = -979.2, y = W.groundAt(x, z), t = -.62; g.push(x, y, z, 0, t);
  g.set('#3a3b3b', .9).box(0, .3, 0, 8.6, .5, 3.1); g.set('#c5c7c4', .6, .1).box(0, 2, 0, 9, 2.95, 3.5); g.set('#a9aca9', .6, .1); for (let i = 0; i < 30; i++) g.box(-4.35 + i * .3, 2, 1.76, .025, 2.9, .02); g.set('#e0e1dd', .55).box(0, 3.52, 0, 9.15, .12, 3.65);
  for (const p of [-2.1, 1.9]) { g.set('#989b98', .5, .2).box(p, 1.95, 2, 1.05, 1.9, .5); g.set('#6c706f', .6, .2); for (let i = 0; i < 6; i++) g.box(p, 1.25 + i * .11, 2.26, .85, .035, .02); g.set('#2c3c78', .6).box(p, 3.12, 1.78, .95, .32, .02); }
  g.set('#b9bcb8', .5, .2).box(3.9, 1.7, 1.82, .55, .75, .12); g.pop();
}
function light(g, W) {
  const x = 74.9, z = -942.1, y = W.groundAt(x, z); g.set(IRON, .45, .4).cyl(x, y + .25, z, .17, .5, 12, .8).cyl(x, y + 4, z, .085, 7.6, 10, .7);
  g.push(x, y, z, 0, DEPOT + Math.PI / 2); g.bar([0, 7.7, 0], [1.6, 8.45, 0], .045, 6).box(2, 8.52, 0, .85, .13, .32); g.set('#ffe0ae', .4, 0, -1.8).box(2.05, 8.44, 0, .55, .02, .24); g.pop();
}
function millWalk(g, W, r) {
  // Low arched vents in the mill's plinth, each with a steel vault door.
  for (const t of [4.6, 10.2, 15.6, 20.9, 27.4, 33.9, 40.4]) {
    const [x, z] = cornerPoint(-.36, t), y = W.walkAt(...cornerPoint(-1, t)); g.push(x, y, z, 0, .667);
    g.set('#7c7873', .9, 0, 0, 15).box(-.3, .03, 0, 1.15, .07, 1.62); g.set('#4a2f28', .7, .3, 0, 5).box(-.26, .075, 0, .95, .03, 1.36); g.set('#1b1917', .95).box(.77, .26, 0, .05, .52, 1.2).cyl(.77, .5, 0, .6, .05, 16, 1, 0, 0, Math.PI / 2); g.pop();
  }
  // Concrete island with one young sweetgum and dark mulch.
  const [x, z] = cornerPoint(-5.4, 9), y = W.groundAt(x, z), k = [[-1.5, -2.2], [1.3, -2.2], [1.3, 1.1], [-.6, 2.4], [-1.5, 1.6]], q = k.map(([a, b]) => [a * .84, b * .86]);
  g.push(x, y, z, 0, .667); const up = (pts, h, c, pat) => { g.push(0, 0, 0, Math.PI / 2, 0, 0); g.set(c, .9, 0, 0, pat); solid(g, poly(pts), -h, h - (pat === 36 ? .03 : 0)); g.pop(); }; up(k, .2, '#8d8a82', 15); up(q, .23, '#231c18', 36); g.pop();
  const twig = (a, d, L, w, n) => { const b = [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; g.set(n > 2 ? '#5a4d40' : '#48392f', .95).bar(a, b, w, n > 2 ? 7 : 4, .66, true); if (!n) { if (r() < .55) g.set('#3a2c22', .95).sph(b[0], b[1] - .06, b[2], .022, 4, 3); return; } const m = n > 2 ? 3 : 2 + (r() < .6 ? 1 : 0); for (let i = 0; i < m; i++) { const s = r() * 6.283, o = .42 + r() * .3, e = [d[0] * .82 + Math.cos(s) * o, d[1] * .82 + .16, d[2] * .82 + Math.sin(s) * o], l = Math.hypot(...e); twig(b, e.map(v => v / l), L * (.7 + r() * .14), w * .62, n - 1); } };
  g.set('#6b6258', .95).cyl(x, y + 1.05, z, .1, 1.8, 9, .85); for (let i = 0; i < 5; i++) { const s = i * 1.26 + r(); twig([x, y + 1.9 + i * .55, z], [Math.cos(s) * .62, .78, Math.sin(s) * .62], 1.15 - i * .06, .042, 4); } g.set('#5a4d40', .95).bar([x, y + 1.9, z], [x + .12, y + 6, z + .05], .078, 7, .4);
}

export function depotFurniture(W, add) {
  const g = new Geo(), Y = (x, z) => W.walkAt(x, z); let s = 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const y = p => W.groundAt(p[0], p[1]); for (const p of POLES) pole(g, p[0], y(p), p[1], p[2], p[3]); wires(g, y);
  for (const [x, z, h] of [...STOPS.map(p => [p[0], p[1], 3]), [157.4, -991.5, 2.9], [139.6, -988.1, 3.1], [89.5, -970.8, 2.9]]) post(g, x, Y(x, z), z, h);
  hydrant(g, 80.5, Y(80.5, -961.4), -961.4, DEPOT); hydrant(g, 132.6, Y(132.6, -1006.6), -1006.6, CENTRAL);
  lot(g, W); siteOffice(g, W); light(g, W); millWalk(g, W, r);
  // Street marks: the railroad X, no-parking stencil and hatched bay.
  { const [x, z] = cornerPoint(-8, 17.8); for (const e of [-1, 1]) road(W, g, x, z, CENTRAL + Math.PI / 2 + e * .32, .28, 6.6); for (const e of [-1, 1]) stencil(W, g, 'R', ...cornerPoint(-8 + e * .95, 17.8 + .3 * e), CENTRAL + Math.PI, 1.1); }
  stencil(W, g, 'NO PARKING', ...millPoint(29.6, -4.9), DEPOT, .3); walk(g, W);
  for (let i = 0; i < 9; i++) road(W, g, ...millPoint(43 + i * 1.1, -4.6), DEPOT + Math.PI / 2, 2.1, .1); { const [x, z] = millPoint(47.4, -5.7); road(W, g, x, z, DEPOT, 9.2, .1); } road(W, g, ...millPoint(33.4, -4.6), DEPOT + Math.PI / 2, 2.2, .1);
  for (const [x, z] of [[91, -969.1], [90.3, -969.7]]) { const h = Y(x, z); g.set('#63483a', .7).box(x, h + .52, z, .6, .95, .62, 0, DEPOT).set('#523a2f', .7).box(x, h + 1.02, z, .66, .08, .7, 0, DEPOT); }
  const mesh = add(g, 0, 0, 0); mesh.name = 'depot_street_fixtures'; mesh.material = lit();
  const plate = (name, w, h, x, py, z, turn, mat, shape) => { const f = new T.Mesh(shape || new T.PlaneGeometry(w, h), mat); f.name = name; f.position.set(x + Math.sin(turn) * .035, py, z + Math.cos(turn) * .035); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  const oct = R => { const q = new T.ShapeGeometry(poly(Array.from({ length: 8 }, (_, i) => [R * Math.cos(Math.PI / 8 + i * Math.PI / 4), R * Math.sin(Math.PI / 8 + i * Math.PI / 4)]))), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + .5, p.getY(i) / (2 * R) + .5); return q; };
  const stop = paintSign(256, 256, '#a5232b', p => { p.strokeStyle = '#eeece7'; p.lineWidth = 9; p.beginPath(); for (let i = 0; i <= 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.lineTo(128 + 116 * Math.cos(a), 128 + 116 * Math.sin(a)); } p.stroke(); p.fillStyle = '#eeece7'; p.font = 'bold 92px "Arial Narrow", sans-serif'; p.fillText('STOP', 128, 134, 186); }, .08), back = paintSign(32, 32, '#a4a7a6', () => {}, 0);
  STOPS.forEach(([x, z, t], i) => { plate('depot_stop_' + i, 0, 0, x, Y(x, z) + 2.62, z, t, stop, oct(.41)); plate('depot_stop_back_' + i, 0, 0, x, Y(x, z) + 2.62, z, t + Math.PI, back, oct(.41)); });
  const blade = (text, n) => paintSign(420, 96, '#1f6a4b', p => { p.fillStyle = '#eceee9'; p.font = 'bold 58px "Arial Narrow", sans-serif'; p.fillText(text, 180, 50, 290); p.font = 'bold 26px "Arial Narrow", sans-serif'; p.fillText(n[0], 370, 30, 80); p.fillText(n[1], 370, 66, 80); }, .08);
  const names = [['W Depot', ['AVE NW', '100'], 139.6, -988.1, CENTRAL + Math.PI, 3.02], ['Central', ['ST N', ''], 139.6, -988.1, DEPOT + Math.PI, 3.27], ['Ogden', ['ST NW', ''], 89.5, -970.8, DEPOT + Math.PI * 1.5 - .6, 2.84]];
  for (const [t, n, x, z, a, h] of names) { const m = blade(t, n); for (const k of [0, Math.PI]) plate('depot_blade_' + t.replace(' ', '_') + (k ? '_b' : '_a'), .92, .21, x, Y(x, z) + h, z, a + k, m); }
  const rr = paintSign(256, 256, '#e0a21d', p => { p.strokeStyle = '#1c1b18'; p.lineWidth = 30; p.beginPath(); p.moveTo(46, 46); p.lineTo(210, 210); p.moveTo(210, 46); p.lineTo(46, 210); p.stroke(); p.lineWidth = 7; p.beginPath(); p.arc(128, 128, 121, 0, 7); p.stroke(); p.fillStyle = '#1c1b18'; p.font = 'bold 66px sans-serif'; p.fillText('R', 44, 132); p.fillText('R', 212, 132); }, .08);
  plate('depot_railroad_ahead', 0, 0, 139.6, Y(139.6, -988.1) + 2.3, -988.1, CENTRAL + Math.PI, rr, new T.CircleGeometry(.44, 28));
}
export function depotStreetWalk() {
  const p = (u, w) => millPoint(u, w), box = (x, z, k) => [[x - k, z, x + k, z, 25.5, 3], [x, z - k, x, z + k, 25.5, 3]];
  return [[], [...POLES, ...STOPS.map(q => [q[0], q[1]]), [74.9, -942.1], [80.5, -961.4], [132.6, -1006.6]].flatMap(([x, z]) => box(x, z, .15)).concat([[...p(85.6, -1.5), ...p(90.6, -1.4), 26.4, 1.3], [...p(90.6, -1.4), ...p(90, 5), 26.5, 1.3], [...p(89.9, 9), ...p(89.4, 20), 26.8, 1.3]])];
}
