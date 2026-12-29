// Smaller things round West Depot in the owner's December 28, 2026
// photographs: the station's iron fence, planters and scooter, the lantern at
// Regas Square, the van in the contractor's yard, and what shows over the
// roofs and past the tracks. The last group stands on single sight lines, so
// its distances are estimates.
import * as T from 'three';
import { Geo, patch, rng } from './common.js';
import { lamplit, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';
import { cornerPoint as A, millPoint as M } from './depotPlan.js';

const DEPOT = 37.8 * Math.PI / 180, CENTRAL = 38.2 * Math.PI / 180, IRON = '#1a1b1d';
// Posts of the fence on the station's bank, u along w = -18.95.
const BANK = [5.6, 2.55, -.55, -3.65, -6.8, -9.95, -13.08, -16.18, -19.28, -22.38, -25.45];
const PLANTERS = [[-30.6, -17.3], [-36.2, -17.7], [-43.5, -18.1], [-46.6, -18.2], [-52, -18.4]], GLOBES = [[-33.4, -17.5], [-49.4, -18.3]];
// Parked cars that show in the photographs: x, z, heading, height, colour
// and body (cars.js), in the order they are met.
const curb = (u, w, e, rgb, kind) => { const [x, z] = M(u, w); return [x, z, Math.PI / 2 + DEPOT + (e < 0 ? Math.PI : 0), undefined, rgb, { kind, parked: true }]; };
export const depotParked = () => [curb(-6.2, -13, 1, [112, 115, 118], 2), curb(120.4, -4.35, -1, [150, 156, 160], 1), curb(126.6, -4.35, -1, [226, 228, 226], 1), curb(139.2, -4.4, -1, [214, 215, 212], 1), curb(145.4, -4.4, -1, [24, 26, 32], 2), (() => { const [x, z] = A(-3.95, 31.6); return [x, z, CENTRAL + Math.PI, undefined, [8, 9, 11], { kind: 3, parked: true }]; })()];

function hoopFence(g, W, posts, w) {
  const at = u => { const [x, z] = M(u, w); return [x, W.walkAt(x, z), z]; }, iron = () => g.set(IRON, .55, .35);
  for (const u of posts) { const [x, y, z] = at(u); iron().box(x, y + .66, z, .075, 1.32, .075, 0, DEPOT).sph(x, y + 1.38, z, .055, 8, 6); }
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = at(posts[i]), b = at(posts[i + 1]), L = Math.hypot(b[0] - a[0], b[2] - a[2]), turn = Math.atan2(a[2] - b[2], b[0] - a[0]), tilt = Math.atan2(b[1] - a[1], L), n = 8, q = L / n / 2, r = q / 2;
    iron(); for (const h of [.12, 1.02]) g.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2, L, .035, .035, 0, turn, tilt);
    g.push(...a, 0, turn); for (let k = 0; k < n; k++) { const u = (2 * k + 1) * q, y = (b[1] - a[1]) * u / L; for (const e of [-r, r]) g.box(u + e, y + .64, 0, .014, 1.12, .014); g.tor(u, y + 1.2, 0, r, .008, 5, 10, 0, 0, 0, Math.PI); } g.pop();
  }
}

// Tall single lantern on a fluted post, with two brown finger signs.
function lantern(g, W) {
  const [x, z] = M(-18.45, -.45), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT);
  g.set(IRON, .5, .4).lathe([[.31, 0], [.31, .14], [.23, .22], [.25, .5], [.17, .72], [.105, 1], [.078, 3.9], [.13, 3.98], [.13, 4.06], [.07, 4.12], [.07, 4.3], [.2, 4.4], [.2, 4.44]], 14);
  g.set('#d9d6c8', .3, 0, -.9).lathe([[.15, 4.44], [.215, 4.95]], 8); g.set(IRON, .5, .4); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.bar([Math.cos(a) * .155, 4.44, Math.sin(a) * .155], [Math.cos(a) * .225, 4.95, Math.sin(a) * .225], .013, 4); } g.lathe([[.27, 4.95], [.24, 5.01], [.1, 5.2], [.06, 5.24], [.07, 5.3], [.015, 5.46]], 12);
  for (const [h, t] of [[3.02, .2], [2.66, .05]]) { g.push(0, h, 0, 0, t); g.set('#5b2f27', .6).box(.36, 0, .1, .66, .3, .03).set('#c9c1ae', .6).box(.36, .03, .118, .44, .05, .004).box(.36, -.06, .118, .3, .035, .004); g.pop(); }
  g.pop();
}
function twinGlobe(g, W, u, w) {
  const [x, z] = M(u, w), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT); g.set(IRON, .5, .4).lathe([[.27, 0], [.27, .16], [.18, .3], [.09, .8], [.07, 3.5], [.1, 3.6], [.03, 4.2]], 10).box(0, 3.62, 0, .9, .06, .06);
  for (const e of [-.42, .42]) { g.set(IRON, .5, .4).lathe([[.05, 3.6], [.12, 3.84]], 8, e); g.set('#e9e6da', .35, 0, -.5).lathe([[.1, 3.84], [.17, 4], [.15, 4.2], [.02, 4.36]], 9, e); } g.pop();
}
function planter(g, W, r, u, w) {
  const [x, z] = M(u, w), y = W.walkAt(x, z); g.push(x, y, z); g.set('#8f887b', .95, 0, 0, 35).lathe([[.3, 0], [.36, .06], [.47, .62], [.5, .66], [.5, .74], [.42, .74], [.4, .66]], 16); g.set('#2c241c', .98, 0, 0, 36).cyl(0, .67, 0, .41, .03, 14);
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .38; g.set(shade(['#4a5a34', '#6a6246', '#39482b'][i % 3], .7 + r() * .6), .95).sph(Math.cos(a) * d, .72 + r() * .16, Math.sin(a) * d, .05 + r() * .05, 5, 4); } g.pop();
}
function scooter(g, W) {
  const [x, z] = M(-18.2, -15.9), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT + .5); g.set('#18191a', .85); for (const e of [-.47, .47]) g.cyl(e, .11, 0, .11, .05, 14, 1, Math.PI / 2);
  g.set('#d8dbd6', .5, .1).box(-.03, .16, 0, .72, .07, .16).bar([.45, .2, 0], [.36, 1.08, 0], .03, 8); g.set('#67b84a', .5).box(-.03, .2, 0, .56, .015, .15).box(.4, .72, 0, .05, .34, .06, 0, 0, .1); g.set('#18191a', .7).bar([.36, 1.1, -.24], [.36, 1.1, .24], .018, 6).box(-.36, .28, 0, .28, .05, .13, 0, 0, -.3); g.pop();
}

// High-roof cargo van behind the yard fence, seen from its front corner.
function van(g, W) {
  const [x, z] = M(111.8, 14.2), y = W.groundAt(x, z) + .1; g.push(x, y, z, 0, 3.8); const w = '#c6c9c8', side = [[-2.95, .42], [2.55, .42], [2.95, .55], [3, .95], [2.72, 1.2], [1.85, 1.45], [1.2, 2.5], [.85, 2.62], [-2.95, 2.62]];
  g.set(w, .35, .1); solid(g, poly(side), -.98, 1.96); g.set('#1b2226', .08, .5); g.push(1.53, 1.98, 0, 0, 0, -1.02); g.box(0, .04, 0, 1.12, .03, 1.62); g.pop();
  for (const e of [-1, 1]) { g.set('#1b2226', .08, .5).add(new T.ExtrudeGeometry(poly([[.55, 1.5], [1.62, 1.5], [1.12, 2.28], [.55, 2.28]]), { depth: .01, bevelEnabled: false }), g.tf(0, 0, e > 0 ? .985 : -.995, 1, 1, 1)); g.set('#a9aba9', .6).box(-.7, 1.5, e * .985, .02, 2, .012).box(.42, 1.5, e * .985, .02, 2, .012); g.set('#17191a', .7).box(0, .5, e * .985, 5.3, .16, .02).box(1.75, 1.72, e * 1.14, .14, .34, .22); for (const c of [-1.95, 2.05]) { g.set('#121314', .9).cyl(c, .36, e * .84, .37, .27, 18, 1, Math.PI / 2); g.set('#8d9091', .4, .6).cyl(c, .36, e * .975, .2, .03, 12, 1, Math.PI / 2); } g.set('#dfe5e6', .2, .3).box(2.93, 1.02, e * .78, .08, .22, .34); }
  g.set('#17191a', .7).box(2.97, .68, 0, .08, .34, 1.9).box(2.88, 1.02, 0, .1, .18, 1.1); g.set('#c9cbc9', .5).box(-.6, 2.7, 0, 1.6, .16, 1.2); g.pop();
}

// Over the roof of 227 at night: a tall oval sign, a roof unit and two lamps
// toward Magnolia. All stand on sight lines from IMG_8415.
function skyline(g, W) {
  const [x, z] = [-67, -968], y = W.groundAt(x, z), face = Math.atan2(61.7 - x, -948.8 - z), oval = Array.from({ length: 32 }, (_, i) => [3.65 * Math.cos(i * Math.PI / 16), 1.42 * Math.sin(i * Math.PI / 16)]);
  g.set('#4c4f51', .5, .4).cyl(x, (y + 50) / 2, z, .42, 50 - y, 14); g.push(x, 50.9, z, 0, face); g.set('#1f2224', .6, .2); solid(g, poly(oval), -.2, .4); g.pop();
  { const [a, b] = [13.7, -961.9]; g.push(a, 0, b, 0, Math.atan2(-3.6, 1.2) * -1 + Math.PI); g.set('#8f9290', .6, .3).box(0, 35.1, 0, 3.9, 1.35, 1.7).box(2.6, 34.75, 0, 1.4, .8, 1); g.set('#5a5d5c', .7, .3); for (let i = 0; i < 6; i++) g.box(-1.6 + i * .55, 35.15, .87, .4, .95, .02); g.pop(); }
  for (const [a, b, h, t] of [[-6, -965, 40.7, 0], [3.7, -971, 37.1, .6]]) { const f = W.groundAt(a, b); g.set('#8f9290', .45, .5).cyl(a, (f + h) / 2, b, .09, h - f, 10, .7).bar([a, h - .1, b], [a + 1.3 * Math.cos(t), h + .15, b - 1.3 * Math.sin(t)], .035, 6); g.set('#ffe9c6', .4, 0, -5).box(a + 1.5 * Math.cos(t), h + .1, b - 1.5 * Math.sin(t), .55, .07, .25, 0, t); }
  return { x: x + Math.sin(face) * .22, y: 50.9, z: z + Math.cos(face) * .22, face };
}

export function depotDetails(W, add) {
  const g = new Geo(), r = rng(8354); hoopFence(g, W, BANK, -18.95); lantern(g, W); for (const p of GLOBES) twinGlobe(g, W, ...p); for (const p of PLANTERS) planter(g, W, r, ...p); scooter(g, W); van(g, W);
  const axle = skyline(g, W);
  // Low concrete wall that carries on where the iron fence stops.
  { const a = M(-25.6, -18.95), b = M(-41, -19.6), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 6; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; g.set('#a19684', .93, 0, 0, 41).box(x, W.walkAt(x, z) + .42, z, L / n + .02, 1.15, .26, 0, Math.atan2(a[1] - b[1], b[0] - a[0])); } }
  const mesh = add(g, 0, 0, 0); mesh.name = 'depot_details'; mesh.material = lamplit();
  const sheet = (name, w, h, x, y, z, turn, mat) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name; f.position.set(x, y, z); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  sheet('axle_sign', 6.2, 2, axle.x, axle.y, axle.z, axle.face, paintSign(620, 200, '#1f2224', p => { p.fillStyle = '#eceeed'; p.beginPath(); p.moveTo(40, 160); p.lineTo(118, 28); p.lineTo(150, 82); p.lineTo(112, 160); p.lineTo(92, 160); p.lineTo(124, 96); p.lineTo(112, 76); p.lineTo(66, 160); p.fill(); p.font = 'bold 120px Georgia, serif'; p.fillText('AXLE', 392, 78, 420); p.font = '40px Georgia, serif'; p.fillText('LOGISTICS', 408, 158, 330); }, .9));
  // The wall by the tracks that carries a mural of a cyclist: only its blue
  // sky and green ground are drawn.
  { const [x, z] = A(-2.6, 77.4), c = paintSign(420, 330, '#2f69a8', p => { const n = rng(371); p.fillStyle = '#4b6a3a'; p.fillRect(0, 232, 420, 98); for (let i = 0; i < 500; i++) { p.fillStyle = i % 2 ? `rgba(${60 + n() * 70 | 0},${100 + n() * 70 | 0},${50 + n() * 40 | 0},.4)` : `rgba(${40 + n() * 50 | 0},${100 + n() * 50 | 0},${165 + n() * 60 | 0},.22)`; p.fillRect(n() * 420, i % 2 ? 226 + n() * 100 : n() * 226, 5 + n() * 26, i % 2 ? 3 + n() * 10 : 4 + n() * 9); } }, .1); sheet('mural_ground', 10.8, 8.5, x, 28.6, z, CENTRAL + Math.PI, c); }
  // North wall of the brick block past the tracks, painted dark red, with
  // its big soft-drink sign, and the next wall toward Central.
  const wall = (s0, s1, t, y0, y1, name, px, draw, glow = .1) => { const [x, z] = A((s0 + s1) / 2, t); sheet(name, Math.abs(s1 - s0), y1 - y0, x, (y0 + y1) / 2, z, CENTRAL + Math.PI, paintSign(px, Math.round(px * (y1 - y0) / Math.abs(s1 - s0)), '#5a2a2c', draw, glow)); };
  wall(-30.7, -8.3, 105.55, 22.6, 31.6, 'central_red_wall', 1344, p => {
    const k = 60, X = s => (s + 30.7) * k, Y = y => (31.6 - y) * k; const noise = rng(7); for (let i = 0; i < 260; i++) { p.fillStyle = `rgba(${40 + noise() * 60 | 0},${20 + noise() * 20 | 0},${22 + noise() * 20 | 0},.16)`; p.fillRect(noise() * 1344, noise() * 540, 60 + noise() * 160, 5 + noise() * 10); }
    // The wall is seen from the north, so its left end is toward Central.
    p.save(); p.translate(1344 - X(-22.5), Y(27.5)); p.fillStyle = '#e8e2d6'; p.fillRect(-172, -68, 344, 136); p.fillStyle = '#a5232c'; p.fillRect(-165, -61, 330, 122); p.fillStyle = '#f0ebe0'; p.font = 'italic 700 84px "Snell Roundhand", "Brush Script MT", cursive'; p.fillText('Coca-Cola', 0, 2, 300); p.font = 'bold 19px Georgia, serif'; p.fillText('ENJOY', 0, -47, 70); p.fillText('DELICIOUS AND REFRESHING', 0, 46, 300); p.restore(); });
}
