// What stands along West Depot and Central beside the mill: stop signs,
// timber poles and lights, hydrants, the fenced lot at Ogden, the site
// office, the planted island and the vault doors in the mill's sidewalk.
// Positions are ground points in the owner's December 28, 2026 photographs.
import * as T from 'three';
import { Geo } from './common.js';
import { lamplit, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { hydrant } from './fixtures.js';
import { paintSign } from './signs.js';
import { CORNER_POLES, STUMP, YOUNG, cornerPoint, millPoint } from './depotPlan.js';

// Streets where the measured pieces replace the generated ones.
const RUNS = [[millPoint(-22, -7), [22, -907.5], 12], [[22, -907.5], [140.1, -1001.3], 12], [[140.1, -1001.3], [183, -944], 11], [[183, -944], cornerPoint(-11, 66), 12]];
export const depotStreet = (x, z) => RUNS.some(([a, b, w]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w;
}) || Math.hypot(x - 140, z + 1001) < 17;

const DEPOT = .659, CENTRAL = DEPOT + Math.PI / 2, IRON = '#17191a', TIMBER = '#5d5348';
const STOPS = [[...cornerPoint(-3.05, -11.9), DEPOT], [...cornerPoint(-18.7, -17.7), CENTRAL + Math.PI], [...cornerPoint(-12.55, -33.3), DEPOT + Math.PI], [...millPoint(90.5, .85), DEPOT + Math.PI], [...millPoint(-11.6, -.35), DEPOT + Math.PI]];
// The sign post on the corner pole, and the four timber or steel poles.
const BLADES = CORNER_POLES[1][0], OGDEN = millPoint(101.1, -.95), WILLIAMS = millPoint(-11.6, -.35);
// Black roadway lights every 23 to 25 m along the station side, and the
// parking notices between them.
const LIGHTS = [3.5, 25.9, 49, 74.6].map(u => millPoint(u, -15.4)), NOTICES = [[4.8, -14.95], [31.9, -15], [63.5, -15], [51.4, -2.75], [102.1, 9.15]].map(p => millPoint(...p));
const POLES = [...CORNER_POLES.map(([p, h, turn]) => [...p, h, turn]), [...cornerPoint(-3.57, -.15), 6.8, 0], [101.4, -1006.8, 11, 0]];
const OGDEN_POLE = millPoint(102.7, 7.2), POST = cornerPoint(-14.85, 2.07), AHEAD = cornerPoint(-4, 48.1), BOARD = millPoint(67.8, -1.4);

function post(g, x, y, z, h) { g.set('#8f9290', .45, .55).box(x, y + h / 2, z, .05, h, .035); }
function pole(g, x, y, z, h, arm) {
  g.set(TIMBER, .95, 0, 0, 3).cyl(x, y + h / 2, z, .17, h, 10, .72);
  if (h < 8) return;
  g.push(x, y + h - .7, z, 0, CENTRAL); g.set('#655b4e', .95, 0, 0, 3).box(0, 0, .16, 2.5, .13, .11).box(0, -1.15, .16, 1.9, .12, .1); g.set('#77736b', .5, .1); for (const k of [-1.1, -.45, .45, 1.1]) g.cyl(k, .16, .16, .05, .2, 8, .6); g.pop();
  if (arm) { g.set('#8d918f', .5, .4).cyl(x + .42, y + h - 3.1, z + .2, .29, .95, 14).cyl(x + .42, y + h - 2.6, z + .2, .05, .18, 6); g.push(x, y + h - 4.6, z, 0, arm); g.set('#8f9290', .45, .5).hose([[0, 0, 0], [.8, .75, 0], [1.9, 1.35, 0], [3, 1.5, 0]], .035, 8, 6).bar([0, .75, 0], [1.5, 1.2, 0], .02, 5); g.box(3.3, 1.45, 0, .75, .12, .26); g.set('#ffd9a0', .4, 0, -3.4).box(3.32, 1.37, 0, .52, .05, .22); g.pop(); }
}
function wires(g, y) {
  const runs = [[0, 1], [0, 3]];
  g.set('#191a1c', .7, .1);
  for (const [i, j] of runs) { const a = POLES[i], b = POLES[j], u = Math.sin(CENTRAL + Math.PI / 2), w = Math.cos(CENTRAL + Math.PI / 2);
    for (const [k, dy, sag] of [[-1.1, -.5, .55], [-.45, -.5, .6], [.45, -.5, .55], [1.1, -.5, .6], [.1, -2.6, .9], [-.1, -2.9, 1]]) { const p = t => [a[0] + (b[0] - a[0]) * t + u * k, (y(a) + a[2]) * (1 - t) + (y(b) + b[2]) * t + dy - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t + w * k]; for (let n = 0; n < 9; n++) g.bar(p(n / 9), p((n + 1) / 9), k === .1 ? .026 : .011, 3, 1, true); } }
}

// Brown timber posts with four grey boards, round the corner of the lot.
function fence(g, W) {
  const run = P => P.forEach(([u, w], i) => {
    const [x, z] = millPoint(u, w), y = W.groundAt(x, z) + .06, q = P[i + 1]; g.set('#463c30', .95, 0, 0, 3).cyl(x, y + .62, z, .1, 1.3, 11, .95).set('#5a5145', .95).cyl(x, y + 1.272, z, .094, .006, 11); if (!q) return;
    const [a, b] = millPoint(...q), v = W.groundAt(a, b) + .06, L = Math.hypot(a - x, b - z), turn = Math.atan2(z - b, a - x), side = [Math.sin(turn) * .1, Math.cos(turn) * .1];
    [.27, .58, .89, 1.17].forEach((h, k) => g.set(shade('#7e7b74', .86 + ((i * 5 + k * 3) % 7) * .045), .96, 0, 0, 3).box((x + a) / 2 + side[0], (y + v) / 2 + h, (z + b) / 2 + side[1], L + .04, .15, .035, 0, turn, Math.atan2(v - y, L)));
    g.set('#8a867e', .95, 0, 0, 3); if (i === 0) g.box(x + side[0] * 1.3, y + .72, z + side[1] * 1.3, .14, 1.12, .035, 0, turn);
  });
  run([[85.24, -.72], [87.59, -.71], [90.1, -.66]]); run([[90.12, -.52], [90.36, 1.51], [90, 3.45]]); run([[102.45, -.6], [102.6, 1.55], [102.65, 3.7]]);
}
// Young sweetgums in the beds on Central, bare but for their seed balls.
function youngTree(g, W, r, [s, t, height]) {
  const [a, b] = cornerPoint(s, t); g.push(a, W.groundAt(a, b) + .15, b, 0, 0, 0, height / 8.2); const x = 0, y = 0, z = 0;
  g.set('#6f675d', .96, 0, 0, 3).cyl(x, y + 1.05, z, .085, 2.1, 10, .82); g.set('#5e554b', .96); let p = [x, y + 2.1, z], w = .07;
  const leader = [p]; for (let i = 0; i < 9; i++) { const q = [p[0] + (r() - .5) * .1, p[1] + .62, p[2] + (r() - .5) * .1]; g.bar(p, q, w, 7, .86, true); leader.push(q); p = q; w *= .84; }
  const limb = (a, d, L, w, n) => {
    const b = [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; g.set(n > 1 ? '#564c42' : '#43372e', .96).bar(a, b, w, n > 1 ? 5 : 3, .6, true);
    if (!n) { if (r() < .62) g.set('#33261e', .96).sph(b[0], b[1] - .05, b[2], .021, 4, 3); return; }
    for (let i = 0; i < (n > 1 ? 4 : 3); i++) { const t = .35 + .65 * (i + r() * .6) / (n > 1 ? 4 : 3), c = a.map((v, k) => v + (b[k] - v) * Math.min(1, t)), s = r() * 6.283, o = .55 + r() * .35, e = [d[0] + Math.cos(s) * o, d[1] + .25 + (r() - .5) * .3, d[2] + Math.sin(s) * o], l = Math.hypot(...e); limb(c, e.map(v => v / l), L * (.46 + r() * .16), w * .55, n - 1); }
  };
  for (let i = 0; i < 40; i++) { const k = Math.min(8, i * .215), a = leader[Math.floor(k)], s = i * 2.4 + r() * .5, L = (2.65 - k * .26) * (.75 + r() * .4), up = .42 + k * .07, l = Math.hypot(1, up); limb(a, [Math.cos(s) / l, up / l, Math.sin(s) / l], L, .028 - k * .0018, 2); }
  g.pop();
}
// Guy wire from the pole by the mill, in its yellow guard.
function guy(g, W) { const [x, z] = cornerPoint(-2.13, 2.91), y = W.walkAt(x, z), [a, b] = [POLES[2][0], POLES[2][1]], t = [a, W.groundAt(a, b) + 6.5, b], m = [x + (t[0] - x) * .3, y + (t[1] - y) * .3, z + (t[2] - z) * .3]; g.set('#6d7070', .5, .6).bar([x, y, z], t, .008, 5).cyl(x, y + .02, z, .05, .05, 8); g.set('#d3a31e', .6).bar([x + (t[0] - x) * .035, y + (t[1] - y) * .035, z + (t[2] - z) * .035], m, .032, 8); }
function siteOffice(g, W) {
  // White modular office on blocks with two wall-hung air conditioners.
  const [x, z] = millPoint(109, 5.3), y = W.groundAt(x, z); g.push(x, y, z, 0, -.911);
  g.set('#3a3b3b', .9).box(0, .4, 0, 8, .8, 3.1); g.set('#c9cbc8', .6, .1).box(0, 2.55, 0, 8.4, 3.55, 3.5).set('#d4d6d2', .6).box(0, 1.02, 0, 8.44, .5, 3.54); g.set('#adb0ac', .6, .1); for (let i = 0; i < 28; i++) g.box(-4.05 + i * .3, 2.4, 1.765, .02, 2.2, .02); g.set('#dfe0dc', .55).box(0, 3.55, 1.77, 8.42, .05, .03).box(0, 4.33, 0, 8.55, .1, 3.65);
  for (const [p, c] of [[-1.55, '#a9aaa3'], [2.55, '#8f8c7b']]) { g.set(c, .5, .2).box(p, 2.95, 2, 1.18, 2.35, .5); g.set('#6c6b66', .6, .2).box(p, 2.35, 2.26, 1.05, .95, .02); g.set('#83817a', .6, .2); for (let i = 0; i < 9; i++) g.box(p, 1.95 + i * .1, 2.275, 1.02, .02, .02); g.set('#22356f', .6).box(p, 3.92, 2.262, .92, .36, .02); g.set('#d9dbdd', .6).box(p, 3.94, 2.275, .72, .05, .01).box(p, 3.86, 2.275, .72, .02, .01); }
  g.set('#b9bcb8', .5, .2); for (const p of [-3.9, 4.0]) g.box(p, 1.75, 1.85, .5, 1, .2).box(p, .9, 1.85, .06, .9, .06); g.set('#7d9385', .6, .1).box(-.4, .55, 2.6, 1, 1, .8); g.pop();
}
function light(g, W) {
  for (const [x, z] of LIGHTS) { const y = W.groundAt(x, z); g.set(IRON, .45, .4).box(x, y + .2, z, .42, .06, .42, 0, DEPOT).cyl(x, y + .25, z, .17, .5, 12, .8).cyl(x, y + 4, z, .085, 7.6, 10, .7);
  g.push(x, y, z, 0, DEPOT + Math.PI / 2); g.bar([0, 7.7, 0], [1.6, 8.45, 0], .045, 6).box(2, 8.52, 0, .85, .13, .32); g.set('#ffe0ae', .4, 0, -1.8).box(2.05, 8.44, 0, .55, .02, .24); g.pop(); }
}

export function depotFurniture(W, add) {
  const g = new Geo(), Y = (x, z) => W.walkAt(x, z); let s = 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const y = p => W.groundAt(p[0], p[1]); for (const p of POLES) pole(g, p[0], y(p), p[1], p[2], p[3]); wires(g, y);
  for (const [x, z, h] of [...STOPS.map(p => [p[0], p[1], 3]), [...cornerPoint(-2.7, -9.6), 2.9], [...OGDEN, 2.9], ...NOTICES.map(p => [...p, 2.35]), [...cornerPoint(-1.84, 16.1), 2.2]]) post(g, x, Y(x, z), z, h);
  for (const [[x, z], a] of [[millPoint(88.5, -2.62), DEPOT], [millPoint(-14.45, -1), DEPOT], [cornerPoint(-12.7, -36.5), CENTRAL]]) hydrant(g, x, Y(x, z), z, a);
  fence(g, W); siteOffice(g, W); light(g, W); for (const t of YOUNG) youngTree(g, W, r, t); guy(g, W);
  // Curbside bins, a black pole and its wire at Ogden, and twin globes by Regas Square.
  for (const [u, c] of [[102.75, '#6a4e40'], [103.75, '#1d2022'], [104.5, '#1d2022'], [105.25, '#1d2022']]) { const [x, z] = millPoint(u, -3.4), h = Y(x, z); g.push(x, h, z, 0, DEPOT); g.set(c, .7).box(0, .56, 0, .6, .92, .66).box(0, 1.05, .03, .66, .07, .78).set('#141516', .8); for (const k of [-.27, .27]) g.cyl(k, .12, .3, .12, .05, 10, 1, 0, 0, Math.PI / 2); g.pop(); }
  { const [x, z] = OGDEN_POLE, h = W.groundAt(x, z); g.set('#3f3a34', .95, 0, 0, 3).cyl(x, h + 5.4, z, .16, 10.8, 10, .75); g.set('#191a1c', .7, .1); const end = [106.5, h + 8.7, -987.3]; for (let i = 0; i < 6; i++) { const p = t => [x + (end[0] - x) * t, h + 10.3 + (end[1] - h - 10.3) * t - 1.2 * t * (1 - t), z + (end[2] - z) * t]; g.bar(p(i / 6), p((i + 1) / 6), .012, 3, 1, true); } }
  { const [x, z] = millPoint(-18.45, -.45); g.push(x, Y(x, z), z, 0, DEPOT); g.set(IRON, .5, .4).lathe([[.3, 0], [.3, .16], [.21, .24], [.23, .5], [.16, .7], [.1, .95], [.075, 3.6], [.1, 3.7], [.05, 4.25], [.01, 4.4]], 12).box(0, 3.75, 0, 1, .08, .08); for (const e of [-.42, .42]) { g.set(IRON, .5, .4).lathe([[.05, 3.55], [.09, 3.7], [.15, 4.02], [.15, 4.06]], 10, e); g.set('#e9e6da', .35, 0, -.5, 9).lathe([[.11, 4.06], [.19, 4.22], [.18, 4.45], [.1, 4.62], [.04, 4.72], [.01, 4.8]], 10, e); } g.pop(); }
  { const [x, z] = BOARD, h = Y(x, z); g.set('#1d1f20', .8).box(x, h + .05, z, .66, .08, .5, 0, CENTRAL); for (const e of [-1, 1]) { g.push(x + e * .16 * Math.sin(CENTRAL), h + .6, z + e * .16 * Math.cos(CENTRAL), 0, CENTRAL); g.box(0, 0, 0, .68, 1.02, .02, -e * .16); g.pop(); } }
  // Black post with a banner arm in the line of barriers on Central.
  { const [x, z] = POST, h = W.groundAt(x, z); g.set(IRON, .5, .4).cyl(x, h + 2.6, z, .085, 5.2, 12, .8).cyl(x, h + .25, z, .16, .5, 12, .8).sph(x, h + 5.3, z, .1, 12, 8); for (const k of [2.68, 5.02]) g.bar([x, h + k, z], [x - .76 * Math.sin(CENTRAL - Math.PI / 2), h + k, z - .76 * Math.cos(CENTRAL - Math.PI / 2)], .016, 6); }
  // Vines and dry canes over the wrapped stump between the oaks.
  { const [x, z] = STUMP, h = W.groundAt(x, z); g.set('#2b2620', .97, 0, 0, 36).cyl(x, h + 1.1, z, .44, 2.2, 11, .85); for (let i = 0; i < 260; i++) { const a = r() * 6.283, k = Math.sqrt(r()) * 1.35, v = 1.5 + (1 - (k / 1.45) ** 2) * 1.5 * r() + r() * .3, p = [x + Math.cos(a) * k, h + v, z + Math.sin(a) * k]; g.set(shade(i % 4 ? '#7a6a48' : '#5c5236', .7 + r() * .6), .95).bar(p, [p[0] + (r() - .5) * .3, p[1] + (r() - .7) * .5, p[2] + (r() - .5) * .3], .012 + r() * .01, 3, .3, true); } for (let i = 0; i < 16; i++) { const a = r() * 6.283, L = 1.4 + r() * 1.3, o = .3 + r() * .6; g.set('#7d6d4f', .95).bar([x, h + 2.2, z], [x + Math.cos(a) * o, h + 2.2 + L, z + Math.sin(a) * o], .012, 3, .3, true); } }
  const mesh = add(g, 0, 0, 0); mesh.name = 'depot_street_fixtures'; mesh.material = lamplit();
  const plate = (name, w, h, x, py, z, turn, mat, shape) => { const f = new T.Mesh(shape || new T.PlaneGeometry(w, h), mat); f.name = name; const off = Math.hypot(x - BLADES[0], z - BLADES[1]) < .01 ? .2 : .035; f.position.set(x + Math.sin(turn) * off, py, z + Math.cos(turn) * off); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  const oct = R => { const q = new T.ShapeGeometry(poly(Array.from({ length: 8 }, (_, i) => [R * Math.cos(Math.PI / 8 + i * Math.PI / 4), R * Math.sin(Math.PI / 8 + i * Math.PI / 4)]))), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + .5, p.getY(i) / (2 * R) + .5); return q; };
  const stop = paintSign(256, 256, '#a5232b', p => { p.strokeStyle = '#eeece7'; p.lineWidth = 9; p.beginPath(); for (let i = 0; i <= 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.lineTo(128 + 116 * Math.cos(a), 128 + 116 * Math.sin(a)); } p.stroke(); p.fillStyle = '#eeece7'; p.font = 'bold 92px "Arial Narrow", sans-serif'; p.fillText('STOP', 128, 134, 186); }, .08), back = paintSign(32, 32, '#a4a7a6', () => {}, 0);
  STOPS.forEach(([x, z, t], i) => { plate('depot_stop_' + i, 0, 0, x, Y(x, z) + 2.62, z, t, stop, oct(.41)); plate('depot_stop_back_' + i, 0, 0, x, Y(x, z) + 2.62, z, t + Math.PI, back, oct(.41)); });
  const blade = (text, n) => paintSign(420, 96, '#1f6a4b', p => { p.fillStyle = '#eceee9'; p.font = 'bold 58px "Arial Narrow", sans-serif'; p.fillText(text, 180, 50, 290); p.font = 'bold 26px "Arial Narrow", sans-serif'; p.fillText(n[0], 370, 30, 80); p.fillText(n[1], 370, 66, 80); }, .08);
  const names = [['W Depot', ['AVE NW', '100'], ...BLADES, DEPOT + Math.PI, 3.55], ['N Central', ['ST NW', '200'], ...BLADES, CENTRAL + Math.PI, 4.05], ['Ogden', ['ST NW', '300'], ...OGDEN, CENTRAL + Math.PI, 2.84], ['Williams', ['ST NW', '300'], ...WILLIAMS, CENTRAL, 3.42], ['W Depot 300', ['AVE NW', '300'], ...WILLIAMS, DEPOT + Math.PI, 3.17]];
  for (const [t, n, x, z, a, h] of names) { const m = blade(t.replace(' 300', ''), n); for (const k of [0, Math.PI]) plate('depot_blade_' + t.replaceAll(' ', '_') + (k ? '_b' : '_a'), .92, .21, x, Y(x, z) + h, z, a + k, m); }
  const rr = paintSign(256, 256, '#e0a21d', p => { p.strokeStyle = '#1c1b18'; p.lineWidth = 30; p.beginPath(); p.moveTo(46, 46); p.lineTo(210, 210); p.moveTo(210, 46); p.lineTo(46, 210); p.stroke(); p.lineWidth = 7; p.beginPath(); p.arc(128, 128, 121, 0, 7); p.stroke(); p.fillStyle = '#1c1b18'; p.font = 'bold 66px sans-serif'; p.fillText('R', 44, 132); p.fillText('R', 212, 132); }, .08);
  const pay = paintSign(128, 208, '#232a63', p => { p.fillStyle = '#d9812b'; p.fillRect(66, 12, 52, 22); p.fillStyle = '#c23b2e'; p.fillRect(12, 12, 40, 34); p.fillStyle = '#e6e7e4'; p.font = 'bold 26px sans-serif'; p.fillText('P', 32, 30); p.font = '10px sans-serif'; p.fillText('2 Hour Limit', 90, 46, 56); p.fillText('PAID PARKING', 34, 62, 50); p.fillText('FREE PARKING', 92, 62, 50); p.fillRect(6, 92, 116, 104); p.fillStyle = '#1b1c1e'; p.font = 'bold 15px sans-serif'; p.fillText('WAYS TO PAY', 64, 106, 104); for (let i = 0; i < 49; i++) if ((i * 5 + (i * i) % 7) % 3) p.fillRect(74 + (i % 7) * 6, 122 + (i / 7 | 0) * 8, 6, 8); for (let i = 0; i < 6; i++) p.fillRect(14, 126 + i * 10, 44, 2); }, .06), plain = paintSign(32, 32, '#a4a7a6', () => {}, 0);
  NOTICES.forEach(([x, z], i) => { const t = i < 3 ? DEPOT + Math.PI : i === 3 ? DEPOT : CENTRAL + Math.PI; plate('depot_notice_' + i, .47, .77, x, Y(x, z) + 1.95, z, t, pay); plate('depot_notice_back_' + i, .47, .77, x, Y(x, z) + 1.95, z, t + Math.PI, plain); });
  plate('depot_railroad_ahead', 0, 0, BLADES[0], Y(...BLADES) + 2.94, BLADES[1], 4.05, rr, new T.CircleGeometry(.49, 28));
  const tow = paintSign(120, 180, '#dcdcd6', p => { p.strokeStyle = '#b02a2c'; p.lineWidth = 9; p.beginPath(); p.arc(60, 56, 38, 0, 7); p.moveTo(34, 30); p.lineTo(86, 82); p.stroke(); p.fillStyle = '#1c1b1a'; p.font = 'bold 54px sans-serif'; p.fillText('P', 60, 58); p.fillStyle = '#b02a2c'; p.font = 'bold 24px sans-serif'; p.fillText('ANYTIME', 60, 128, 104); p.font = 'bold 13px sans-serif'; p.fillText('TOW AWAY ZONE', 60, 156, 104); }, .05);
  const ahead = paintSign(200, 200, '#d9a21b', p => { p.strokeStyle = '#1b1a17'; p.lineWidth = 6; p.strokeRect(9, 9, 182, 182); p.save(); p.translate(100, 100); p.rotate(-Math.PI / 4); p.fillStyle = '#1b1a17'; p.beginPath(); p.moveTo(0, -66); p.lineTo(24, -38); p.lineTo(9, -38); p.lineTo(9, -14); p.lineTo(-9, -14); p.lineTo(-9, -38); p.lineTo(-24, -38); p.fill(); p.fillStyle = '#a5232b'; p.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.lineTo(31 * Math.cos(a), 24 + 31 * Math.sin(a)); } p.fill(); p.restore(); }, .08);
  { const [x, z] = AHEAD, f = new T.Mesh(new T.PlaneGeometry(.78, .78), ahead); f.name = 'depot_stop_ahead'; f.rotation.set(0, DEPOT, Math.PI / 4, 'YXZ'); f.position.set(x + .05 * Math.sin(DEPOT), Y(x, z) + 2.35, z + .05 * Math.cos(DEPOT)); f.receiveShadow = true; mesh.add(f); }
  const lot = paintSign(160, 240, '#a8341f', p => { p.fillStyle = '#ece8df'; p.font = 'bold 40px sans-serif'; p.fillText('PUBLIC', 80, 52, 140); p.fillText('PARKING', 80, 104, 140); p.fillRect(44, 170, 80, 14); p.beginPath(); p.moveTo(48, 152); p.lineTo(20, 177); p.lineTo(48, 202); p.fill(); }, .05);
  { const [x, z] = BOARD, h = Y(x, z); for (const e of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(.62, .95), lot); f.name = 'depot_public_parking' + (e > 0 ? '_b' : '_a'); f.rotation.set(-.16, CENTRAL + (e > 0 ? 0 : Math.PI), 0, 'YXZ'); f.position.set(x + e * .17 * Math.sin(CENTRAL), h + .6, z + e * .17 * Math.cos(CENTRAL)); f.receiveShadow = true; mesh.add(f); } }
  plate('depot_no_parking', .3, .46, BLADES[0], Y(...BLADES) + 2.2, BLADES[1], 4.05, tow);
  const flag = paintSign(120, 330, '#5b1f2c', p => { p.save(); p.translate(60, 165); p.rotate(Math.PI / 2); p.fillStyle = '#d8d2c8'; p.font = '44px Georgia, serif'; p.fillText('THE OLD CITY', -30, 0, 240); p.restore(); }, .05);
  { const [x, z] = POST, m = CENTRAL; for (const k of [0, Math.PI]) { const f = new T.Mesh(new T.PlaneGeometry(.62, 2.3), flag); f.name = 'old_city_banner' + (k ? '_b' : '_a'); f.position.set(x - .42 * Math.sin(m - Math.PI / 2) , Y(x, z) + 3.85, z - .42 * Math.cos(m - Math.PI / 2)); f.rotation.y = m + k + .012; f.receiveShadow = true; mesh.add(f); } }
}
export function depotStreetWalk() {
  const p = (u, w) => millPoint(u, w), box = (x, z, k) => [[x - k, z, x + k, z, 25.5, 3], [x, z - k, x, z + k, 25.5, 3]];
  return [[], [...POLES, ...STOPS.map(q => [q[0], q[1]]), ...LIGHTS, OGDEN_POLE, STUMP, [132.6, -1006.6]].flatMap(([x, z]) => box(x, z, .15)).concat([[...p(85.24, -.72), ...p(90.1, -.66), 26.4, 1.3], [...p(90.12, -.52), ...p(90.36, 1.51), 26.5, 1.3], [...p(90.36, 1.51), ...p(90, 3.45), 26.5, 1.3], [...p(102.45, -.6), ...p(102.65, 3.7), 26.5, 1.3], [...p(107.25, 1.1), ...p(107.25, 9.5), 26.6, 4.4], [...p(110.75, 1.1), ...p(110.75, 9.5), 26.6, 4.4], [...p(107.25, 1.1), ...p(110.75, 1.1), 26.6, 4.4], [...p(107.25, 9.5), ...p(110.75, 9.5), 26.6, 4.4]])];
}
