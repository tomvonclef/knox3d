// Smaller things round West Depot in the owner's December 28, 2026
// photographs: the station's iron fence, planters and scooter, the lantern at
// Regas Square, the van in the contractor's yard, and what shows over the
// roofs and past the tracks. The last group stands on single sight lines, so
// its distances are estimates.
import * as T from 'three';
import { Geo, patch, rng } from './common.js';
import { lamplitPaving, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';
import { stationName } from './depot.js';
import { axle as axleLogo, cokeSign, powerT, regasSquare } from './depotLogos.js';
import { cornerPoint as A, millPoint as M } from './depotPlan.js';

const DEPOT = 37.8 * Math.PI / 180, CENTRAL = 38.2 * Math.PI / 180, IRON = '#1a1b1d';
// Posts of the fence on the station's bank, u along w = -18.95.
const BANK = [5.6, 2.2, -.95, -4.1, -7.25, -10.4, -13.6, -16.7, -19.75, -22.8, -25.85, -28.9];
const PLANTERS = [[-29.35, -16.6], [-33.3, -17.7], [-33, -16.6], [-43.95, -16.6], [-47, -16.7], [-49.6, -16.6]], GLOBES = [[-31.4, -16.3], [-46.55, -16.3]];
// Parked cars that show in the photographs: x, z, heading, height, colour
// and body (cars.js), in the order they are met.
const curb = (u, w, e, rgb, kind) => { const [x, z] = M(u, w); return [x, z, Math.PI / 2 + DEPOT + (e < 0 ? Math.PI : 0), undefined, rgb, { kind, parked: true, exact: true }]; };
export const depotParked = () => [curb(-39.4, -4.6, -1, [142, 145, 148], 1), curb(-50.6, -13.4, 1, [16, 17, 18], 3), curb(-6.7, -13.1, 1, [98, 101, 103], 2), curb(120.4, -4.35, -1, [92, 96, 99], 1), curb(126.6, -4.35, -1, [226, 228, 226], 1), curb(139.2, -4.4, -1, [214, 215, 212], 1), curb(145.4, -4.4, -1, [17, 19, 26], 2), (() => { const [x, z] = A(-3.75, 37.85); return [x, z, CENTRAL + Math.PI, undefined, [13, 14, 16], { kind: 3, parked: true, exact: true }]; })()];

function hoopFence(g, W, posts, w) {
  const at = u => { const [x, z] = M(u, w); return [x, W.walkAt(x, z), z]; }, iron = () => g.set(IRON, .55, .35);
  for (const u of posts) { const [x, y, z] = at(u); iron().box(x, y + .66, z, .075, 1.32, .075, 0, DEPOT).sph(x, y + 1.38, z, .055, 8, 6); }
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = at(posts[i]), b = at(posts[i + 1]), L = Math.hypot(b[0] - a[0], b[2] - a[2]), turn = Math.atan2(a[2] - b[2], b[0] - a[0]), tilt = Math.atan2(b[1] - a[1], L), n = 8, q = L / n / 2, r = q / 2;
    iron(); for (const h of [.12, 1.02]) g.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2, L, .035, .035, 0, turn, tilt);
    g.push(...a, 0, turn); for (let k = 0; k < n; k++) { const u = (2 * k + 1) * q, y = (b[1] - a[1]) * u / L; for (const e of [-r, r]) g.box(u + e, y + .64, 0, .014, 1.12, .014); g.tor(u, y + 1.2, 0, r, .008, 5, 10, 0, 0, 0, Math.PI); } g.pop();
  }
}

// Tall single lantern on a fluted post, with brackets for a brown guide sign.
function lantern(g, W) {
  const [x, z] = M(-20.2, -1), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT, 0, .925);
  g.set(IRON, .5, .4).lathe([[.31, 0], [.31, .14], [.23, .22], [.25, .5], [.17, .72], [.105, 1], [.078, 3.9], [.13, 3.98], [.13, 4.06], [.07, 4.12], [.07, 4.3], [.2, 4.4], [.2, 4.44]], 14);
  g.set('#d9d6c8', .3, 0, -.9).lathe([[.15, 4.44], [.215, 4.95]], 8); g.set(IRON, .5, .4); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.bar([Math.cos(a) * .155, 4.44, Math.sin(a) * .155], [Math.cos(a) * .225, 4.95, Math.sin(a) * .225], .013, 4); } g.lathe([[.27, 4.95], [.24, 5.01], [.1, 5.2], [.06, 5.24], [.07, 5.3], [.015, 5.46]], 12);
  g.set('#17191a', .6, .3); for (const h of [2.85, 3.11]) g.box(0, h, .09, .1, .03, .06);
  g.pop();
}
function twinGlobe(g, W, u, w) {
  const [x, z] = M(u, w), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT); g.set(IRON, .5, .4).lathe([[.3, 0], [.3, .16], [.2, .3], [.17, .55], [.1, .8], [.075, 4.6], [.1, 4.75], [.05, 5.05], [.02, 5.12]], 12).box(0, 4.68, 0, .82, .07, .08);
  for (const e of [-.31, .31]) { g.set(IRON, .5, .4).lathe([[.02, 4.28], [.05, 4.36], [.06, 4.75], [.07, 4.85], [.17, 5.28]], 9, e); g.set('#d5d6d0', .3, 0, -.5).lathe([[.17, 5.28], [.25, 5.6], [.22, 5.84], [.14, 5.95], [.13, 5.99]], 11, e); g.set(IRON, .5, .4).lathe([[.05, 5.98], [.03, 6.05], [.01, 6.18]], 6, e); } g.pop();
}
function planter(g, W, r, u, w) {
  const [x, z] = M(u, w), y = W.walkAt(x, z); g.push(x, y, z); g.set('#8f887b', .95, 0, 0, 35).lathe([[.3, 0], [.36, .06], [.47, .62], [.5, .66], [.5, .74], [.42, .74], [.4, .66]], 16); g.set('#2c241c', .98, 0, 0, 36).cyl(0, .67, 0, .41, .03, 14);
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .38; g.set(shade(['#4a5a34', '#6a6246', '#39482b'][i % 3], .7 + r() * .6), .95).sph(Math.cos(a) * d, .72 + r() * .16, Math.sin(a) * d, .05 + r() * .05, 5, 4); } g.pop();
}
function scooter(g, W, u, w, turn) {
  const [x, z] = M(u, w), y = W.walkAt(x, z); g.push(x, y, z, 0, DEPOT + turn); g.set('#18191a', .85); for (const e of [-.47, .47]) g.cyl(e, .11, 0, .11, .05, 14, 1, Math.PI / 2);
  g.set('#d8dbd6', .5, .1).box(-.03, .16, 0, .72, .07, .16).bar([.45, .2, 0], [.36, 1.08, 0], .03, 8); g.set('#3f9a4a', .5).bar([.4, .62, 0], [.36, 1.08, 0], .038, 8); g.set('#1c1d1e', .7).box(-.03, .2, 0, .56, .015, .15); g.set('#18191a', .7).bar([.36, 1.1, -.24], [.36, 1.1, .24], .018, 6).box(-.36, .28, 0, .28, .05, .13, 0, 0, -.3); g.pop();
}

// Where the scooters park: a low sign on a yellow foot, striped wheel stops,
// a hoop for bicycles and the back of a folding road sign (IMG_8354).
function corral(g, W) {
  const at = (u, w) => { const [x, z] = M(u, w); return [x, W.walkAt(x, z), z]; };
  { const [x, y, z] = at(-20.55, -13.45); g.push(x, y, z, 0, DEPOT + .25); g.set('#c79a1d', .7).box(0, .05, 0, 1, .1, .22).box(0, .5, 0, .06, .95, .06); g.set('#d9dbd6', .6).box(0, .66, 0, .34, .5, .02).set('#1d5a44', .6).box(0, .6, .012, .3, .34, .006).box(0, .6, -.012, .3, .34, .006).set('#191a1a', .6).box(0, .84, .012, .3, .1, .006).box(0, .84, -.012, .3, .1, .006); g.pop(); }
  { const [x, y, z] = at(-17.45, -13.5); g.push(x, y, z, 0, DEPOT); g.set('#1b1c1d', .9).box(0, .06, 0, 1.8, .12, .16); g.set('#c9cbc6', .7); for (const k of [-.66, -.22, .22, .66]) g.box(k, .065, 0, .13, .115, .165, 0, 0, .3); g.pop(); }
  { const [x, y, z] = at(-29.1, -16); g.push(x, y, z, 0, DEPOT + 1.2); g.set(IRON, .5, .4).tor(0, .62, 0, .24, .025, 6, 14, 0, 0, 0, Math.PI); for (const e of [-.24, .24]) g.cyl(e, .31, 0, .025, .62, 7); g.pop(); }
  { const [x, y, z] = at(-30.35, -16); g.push(x, y, z, 0, DEPOT + 1.35); g.set('#5f6263', .7, .1).box(0, 1.15, 0, .9, .9, .02, 0, 0, Math.PI / 4); g.set('#8f9290', .5, .4).cyl(0, .9, -.03, .018, 1.8, 6); g.set('#a5371f', .7); for (const k of [.5, 2.1, 3.7, 5.3]) g.bar([0, .28, 0], [Math.cos(k) * .75, .03, Math.sin(k) * .75], .02, 4); g.pop(); }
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
  const g = new Geo(), r = rng(8354); hoopFence(g, W, BANK, -18.95); lantern(g, W); for (const p of GLOBES) twinGlobe(g, W, ...p); for (const p of PLANTERS) planter(g, W, r, ...p); scooter(g, W, -19.4, -13.45, Math.PI + .1); scooter(g, W, -21.45, -13.6, Math.PI + .2); corral(g, W); van(g, W);
  const axle = skyline(g, W);
  // Low concrete wall that carries on where the iron fence stops.
  { const a = M(-29.05, -18.95), b = M(-41.4, -19.6), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 6; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; g.set('#867f7a', .93, 0, 0, 41).box(x, W.walkAt(x, z) + .75, z, L / n + .02, 1.95, .3, 0, Math.atan2(a[1] - b[1], b[0] - a[0])); } }
  const mesh = add(g, 0, 0, 0); mesh.name = 'depot_details'; mesh.material = lamplitPaving();
  const sheet = (name, w, h, x, y, z, turn, mat) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name; f.position.set(x, y, z); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  sheet('axle_sign', 6.2, 2, axle.x, axle.y, axle.z, axle.face, paintSign(930, 300, '#1f2224', p => { p.scale(1.5, 1.5); axleLogo(p); }, .9));
  { const [x, y, z, turn] = stationName(), paint = paintSign(1024, 104, '#000000', p => { p.clearRect(0, 0, 1024, 104); p.fillStyle = '#17191a'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = '800 92px "Arial Narrow", "Helvetica Neue", sans-serif'; p.fillText('SOUTHERN RAILWAY', 512, 56, 1010); }, 0); paint.alphaTest = .5; sheet('southern_station_name', 4.1, .416, x, y, z, turn, paint); }
  // The wall by the tracks that carries a mural of a cyclist: only its blue
  // sky and green ground are drawn.
  { const [x, z] = A(-2.6, 77.4), c = paintSign(420, 330, '#2f69a8', p => { const n = rng(371); p.fillStyle = '#4b6a3a'; p.fillRect(0, 232, 420, 98); for (let i = 0; i < 500; i++) { p.fillStyle = i % 2 ? `rgba(${60 + n() * 70 | 0},${100 + n() * 70 | 0},${50 + n() * 40 | 0},.4)` : `rgba(${40 + n() * 50 | 0},${100 + n() * 50 | 0},${165 + n() * 60 | 0},.22)`; p.fillRect(n() * 420, i % 2 ? 226 + n() * 100 : n() * 226, 5 + n() * 26, i % 2 ? 3 + n() * 10 : 4 + n() * 9); } }, .1); sheet('mural_ground', 10.8, 8.5, x, 28.6, z, CENTRAL + Math.PI, c); }
  // North wall of the brick block past the tracks, painted dark red, with
  // its big soft-drink sign, and the next wall toward Central.
  const wall = (s0, s1, t, y0, y1, name, px, draw, glow = .1) => { const [x, z] = A((s0 + s1) / 2, t); sheet(name, Math.abs(s1 - s0), y1 - y0, x, (y0 + y1) / 2, z, CENTRAL + Math.PI, paintSign(px, Math.round(px * (y1 - y0) / Math.abs(s1 - s0)), '#5a2a2c', draw, glow)); };
  wall(-30.7, -8.3, 105.55, 22.6, 31.6, 'central_red_wall', 1344, p => {
    const k = 60, X = s => (s + 30.7) * k, Y = y => (31.6 - y) * k; const noise = rng(7); for (let i = 0; i < 260; i++) { p.fillStyle = `rgba(${40 + noise() * 60 | 0},${20 + noise() * 20 | 0},${22 + noise() * 20 | 0},.16)`; p.fillRect(noise() * 1344, noise() * 540, 60 + noise() * 160, 5 + noise() * 10); }
    p.fillStyle = '#3b4642'; p.fillRect(1344 - X(-22.5) - 185, Y(27.5) - 90, 370, 180); });
  { const [x, z] = A(-22.5, 105.5); sheet('coca_cola_wall_sign', 5.75, 2.645, x, 27.5, z, CENTRAL + Math.PI, paintSign(1600, 736, '#7e2529', p => { p.scale(2, 2); cokeSign(p); }, .12)); }
  // Flags on the fence in front of it: one sight line, so the distance is an estimate.
  { const [x, z] = A(-23.9, 100), y = W.groundAt(x, z); sheet('power_t_flag', .95, 1.55, x, y + 1.05, z, CENTRAL + Math.PI, paintSign(240, 400, '#e5761f', p => { p.scale(2, 2); powerT(p); }, .1)); }
  { const [x, z] = M(-20.2, -1), y = W.walkAt(x, z) + 2.76, m = paintSign(400, 490, '#4d2b20', p => { p.scale(2, 2); regasSquare(p); }, .06); for (const e of [0, Math.PI]) { const t = DEPOT + Math.PI / 2 + e, c = [x + .115 * Math.sin(t), z + .115 * Math.cos(t)]; sheet('regas_square_sign' + (e ? '_b' : '_a'), .4, .49, c[0], y, c[1], t, m); } }
}
