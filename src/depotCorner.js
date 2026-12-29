// The two-storey painted brick corner at Depot and Central, across from
// the mill shops: bracketed cornice, hooded windows, cut corner with oak
// doors and long shop windows. Local x runs along Depot toward Central,
// z points into Depot. Walls follow the survey, 1.5 m outside the mapped
// line. Openings are measured on the owner's December 28, 2026 photographs.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';

const TURN = 37.8 * Math.PI / 180, C = Math.cos(TURN), S = Math.sin(TURN), O = [106.5, -987.3], Q = Math.PI / 2;
export const depotCornerPoint = (u, w) => [O[0] + u * C - w * S, O[1] - u * S - w * C];
const F = 1.55, E = 27.85, CUT = [25.5, -.35], BACK = -41, STEP = -20.3, MID = 18;
const GRAY = '#55534f', PAINT = '#737175', LIGHT = '#a5a19e', TRIM = '#34353a', OAK = '#5d3b23', WHITE = '#8b8987';
const wallPaint = (g, k = 1, c = PAINT) => g.set(shade(c, k), .9, 0, 0, 23);
const trim = (g, c = TRIM) => g.set(c, .55, .08);
const glass = (g, c = '#20282d', glow = 0) => g.set(c, .07, .55, glow);

// part 432 of the map
export const depotCornerPart = ([[ring], , , , seed]) => seed === 904 && ring[0] === 1065;

// Segmental window: keyed hood, tall two-pane sashes and a projecting sill.
function windowAt(g, r, x, w, y0 = 31.45, y1 = 33.6) {
  const rise = w * .16, z = -.16, on = r() < .2;
  trim(g, '#242629'); for (const k of [-1, 1]) g.box(x + k * (w / 2 - .04), (y0 + y1 - rise) / 2, z + .03, .08, y1 - y0 - rise, .08);
  g.box(x, (y0 + y1) / 2 + .02, z + .03, w, .06, .08).box(x, y0 + .05, z + .03, w, .1, .08).box(x, y1 - rise * .55, z + .01, w, rise * 1.1, .06);
  glass(g, on ? '#6b5a41' : r() < .5 ? '#1c2327' : '#565c5c', on ? -.3 : 0).box(x, (y0 + y1) / 2 - .03, z, w - .14, y1 - y0 - .24, .012);
  const n = 7, R = (w * w / 4 + rise * rise) / (2 * rise), c = y1 - R, t = Math.asin(w / 2 / R), p = (rad, a) => [x + rad * Math.sin(a), c + rad * Math.cos(a)];
  const top = [], low = []; for (let i = 0; i <= n; i++) { const a = -t * 1.13 + 2.26 * t * i / n; top.push(p(R + .27, a)); low.push(p(R + .015, a)); }
  g.set(WHITE, .85, 0, 0, 15); solid(g, poly([...low, ...top.reverse()]), .0, .11); g.box(x, y1 + .24, .075, .19, .4, .15); g.box(x, y0 - .07, .07, w + .3, .14, .2);
}

// Belt course and the bracketed cornice, with a taller plain parapet over it.
function bands(g, a, b, tone, top) {
  const x = (a + b) / 2, L = b - a, pale = (k = 1) => g.set(shade(tone, k), .85, 0, 0, 15);
  pale().box(x, 30.62, .1, L, .12, .22).box(x, 30.48, .06, L, .18, .14).box(x, 30.29, .035, L, .2, .09);
  pale(.96).box(x, 34.26, .05, L, .16, .12).box(x, 34.82, .11, L, .1, .24).box(x, 34.52, .04, L, .34, .1); 
  for (const [y, h, d, step] of [[34.4, .12, .13, .2], [34.68, .14, .17, .2]]) { const n = Math.round(L / step); pale(1.03); for (let i = 0; i < n; i++) g.box(a + (i + .5) * L / n, y, d / 2 + .02, .09, h, d); }
  g.set('#4a4a4a', .7, .1).box(x, top + .03, -.12, L + .04, .1, .46);
}

// Stall risers, plate glass and a row of transoms in one painted frame.
function shopfront(g, a, b, cuts, y, lights = 2) {
  const z = -.14, head = 30.1, bar = 29.12, sill = y + .98; trim(g);
  g.box((a + b) / 2, bar, z + .1, b - a, .26, .22).box((a + b) / 2, head - .05, z + .06, b - a, .1, .16).box((a + b) / 2, y + .08, z + .12, b - a, .17, .24);
  g.set('#58616a', .5, .15).box((a + b) / 2, sill, z + .13, b - a, .07, .28);
  cuts.forEach((c, i) => { trim(g).box(c, (sill + head) / 2, z + .05, .12, head - sill, .15); if (!i) return;
    const p = cuts[i - 1] + .06, q = c - .06, x = (p + q) / 2;
    glass(g, '#2b2a25', -.42).box(x, (sill + bar) / 2, z - .02, q - p, bar - sill, .012);
    glass(g, '#232a2f', -.06).box(x, (bar + head) / 2 + .06, z - .02, q - p, head - bar, .012); trim(g); for (let k = 1; k < lights; k++) g.box(p + (q - p) * k / lights, (bar + head) / 2, z + .02, .05, head - bar, .06);
    const m = Math.max(1, Math.round((q - p) / .78)), w = (q - p) / m;
    trim(g).box(x, y + .53, z, q - p, .8, .08); for (let k = 0; k < m; k++) trim(g, '#2b2c30').box(p + (k + .5) * w, y + .54, z + .045, w - .15, .56, .012); trim(g); for (let k = 0; k <= m; k++) g.box(p + k * w, y + .54, z + .055, .07, .74, .04);
    // Coloured Christmas lights frame the glass.
    const bulbs = ['#cf3b34', '#3f6fd0', '#d9b04a', '#3aa06a', '#b060c0']; for (let k = 0; k < 16; k++) { const t = k / 15, l = t * (q - p); g.set(bulbs[k % 5], .4, 0, -1.4).sph(p + l, bar - .19 - .04 * Math.sin(k * 2.1), z + .03, .018, 5, 4); if (k < 11) for (const e of [p + .05, q - .05]) g.set(bulbs[(k + 2) % 5], .4, 0, -1.4).sph(e + .02 * Math.sin(k * 2.7), bar - .25 - k * .15, z + .03, .018, 5, 4); }
  });
}
function barn(g, x, y, z) { // small caged lamp on a bracket
  g.set('#8b8a80', .5, .3).cyl(x, y, z + .03, .07, .05, 10, 1, Q).bar([x, y, z], [x, y + .05, z + .22], .02, 6).cyl(x, y + .02, z + .24, .16, .06, 14, .35);
  g.set('#ffe9c0', .4, 0, -1.6).sph(x, y - .1, z + .24, .065, 9, 6, 1.4);
}

function depotFace(g, r, W) {
  const y = u => W.groundAt(...depotCornerPoint(u, -F - .7)), top = 35.62, wall = rect(.24, 25, CUT[0], top); // butts against the west wall
  const ups = [5.18, 8.48, 11.87, 14.44, 16.34, 18.91, 21.48, 24.25], shops = [[13.62, 18.72], [20.86, 24.72]], small = [[1.6, 2.72], [4.62, 5.8], [7.96, 9.14]];
  for (const u of ups) wall.holes.push(hole(u, 31.45, .98, 2.15, 1));
  for (const [a, b] of shops) wall.holes.push(hole((a + b) / 2, 25, b - a, 5.1));
  for (const [a, b] of small) wall.holes.push(hole((a + b) / 2, 27.95, b - a, 2.13));
  wall.holes.push(hole(11.1, 25, 1.36, 5), hole(19.76, 25, .96, 5.1)); wallPaint(g); solid(g, wall, -.34, .34);
  for (const u of ups) windowAt(g, r, u, .98);
  for (const [a, b] of small) { const x = (a + b) / 2; trim(g, '#242629').box(x, 29.02, -.14, b - a, 2.15, .05); for (const [p, h] of [[28.42, 1.06], [29.6, .92]]) glass(g, '#171e22').box(x, p, -.105, b - a - .16, h, .012); g.set(WHITE, .85, 0, 0, 15).box(x, 27.88, .05, b - a + .2, .14, .18); }
  shopfront(g, 13.62, 18.72, [13.68, 15.42, 17.1, 18.66], y(16)); shopfront(g, 20.86, 24.72, [20.92, 22.18, 23.44, 24.66], y(22.8));
  // 107: glazed door in a cedar-lined recess, side lights angled in.
  { const a = 10.42, b = 11.78, q = y(11), back = -1.15, col = '#3f454e';
    glass(g, '#c9c1ae', -.9).box((a + b) / 2, 29.55, -.12, b - a - .1, .84, .012); g.set('#25351f', .9).tor(11.04, 29.55, -.09, .24, .075, 6, 16, 0);
    trim(g, col).box((a + b) / 2, 29.02, -.05, b - a, .24, .2); g.set('#6e4a2c', .7, 0, 0, 3).box((a + b) / 2, 28.88, back / 2, b - a, .05, -back); g.set('#fff0d0', .4, 0, -1).cyl(11.1, 28.84, back / 2, .1, .03, 14);
    trim(g, col).box(10.88, (q + 28.88) / 2, back, .92, 28.88 - q, .06); glass(g, '#59625f', -.3).box(10.88, q + 1.55, back + .035, .7, 1.95, .012); g.set('#b08e4a', .3, .7).box(11.24, q + 1.05, back + .08, .025, .32, .05);
    for (const [x, t] of [[11.52, .5], [a + .04, 1.5]]) { g.push(x, 0, back + .3, 0, t); trim(g, col).box(0, (q + 28.88) / 2, 0, .5, 28.88 - q, .06); glass(g, '#2c3336', -.2).box(0, q + 1.6, .035, .34, 2, .012); g.pop(); }
    g.set('#8d877c', .9, 0, 0, 15).box((a + b) / 2, q, back / 2, b - a, .1, -back); }
  // Narrow door between the two shop windows, its brick jamb left bare.
  { const q = y(19.8); trim(g).box(19.76, (q + 29) / 2, -.5, .96, 29 - q, .06); glass(g, '#5a5140', -.5).box(19.76, q + 1.7, -.46, .66, 1.9, .012); trim(g).box(19.76, 29.12, -.05, .96, .24, .2); glass(g, '#2a3035', -.1).box(19.76, 29.65, -.14, .84, .8, .012); g.set('#7b3f2c', .92, 0, 0, 16).box(20.28, (q + 29) / 2, -.2, .08, 29 - q, .3); }
  for (const u of [12.6, 19.05, 20.55]) barn(g, u, 28.72, .0); barn(g, 25.05, 28.72, 0);
  bands(g, -.1, CUT[0] + .02, LIGHT, top);
  g.set('#6c6961', .9, 0, 0, 15); for (let u = 0; u < 25.4; u += 2.55) if (!(u > 9.5 && u < 11.8)) g.box(u + 1.27, y(u + 1.27) + .03, .03, 2.55, .22, .07);
}

function corner(g, r, W) {
  const dx = E - CUT[0], dz = CUT[1] - F, L = Math.hypot(dx, dz), y = W.groundAt(...depotCornerPoint(E + .4, -F + .2));
  g.push(CUT[0], 0, F, 0, Math.atan2(-dz, dx));
  const wall = rect(0, 25, L, 35.62); wall.holes.push(hole(1.55, 31.45, 1.02, 2.15, 1), hole(1.55, 25, 1.6, 5.06)); wallPaint(g); solid(g, wall, -.34, .34);
  windowAt(g, r, 1.55, 1.02);
  trim(g).box(1.55, 29.06, -.06, 1.6, .28, .22).box(1.55, 30.02, -.06, 1.6, .08, .2); glass(g, '#34302c', -.2).box(1.55, 29.62, -.14, 1.48, .74, .012); trim(g).box(1.55, 29.62, -.1, .05, .74, .06);
  // Oak pair: glass, a low light, and one solid panel each.
  const foot = y + .3, head = 28.92, w = .74;
  g.set('#77726a', .9, 0, 0, 15).box(1.55, y + .13, .28, 2.2, .26, .95).box(1.55, y + .25, -.05, 1.7, .1, .3);
  for (const e of [-1, 1]) { const x = 1.55 + e * (w / 2 + .012), h = head - foot, wood = (k = 1) => g.set(shade(OAK, k), .55, 0, 0, 3);
    wood(); for (const k of [-1, 1]) g.box(x + k * (w / 2 - .06), foot + h / 2, -.1, .12, h, .065); for (const [q, t] of [[head - .07, .14], [foot + h * .47, .13], [foot + h * .29, .12], [foot + .1, .2]]) g.box(x, q, -.1, w - .22, t, .065);
    glass(g, '#2a2620', -.45).box(x, foot + h * .73, -.11, w - .24, h * .47, .012).box(x, foot + h * .38, -.11, w - .24, h * .13, .012); wood(.85).box(x, foot + h * .16, -.11, w - .24, h * .22, .03); wood(1.05).box(x, foot + h * .16, -.092, w - .34, h * .16, .02);
    g.set('#151515', .4, .5).box(x - e * (w / 2 - .06), foot + h * .33, -.04, .06, .34, .03).hose([[x - e * (w / 2 - .06), foot + h * .36, -.03], [x - e * (w / 2 - .06), foot + h * .33, .04], [x - e * (w / 2 - .06), foot + h * .28, -.03]], .014, 6, 5); 
    g.set('#25351f', .9).tor(x, foot + h * .74, -.06, .17, .045, 6, 14, 0); }
  bands(g, -.02, L + .02, LIGHT, 35.62);
  // Dentil bricks climb both edges of the cut.
  wallPaint(g, 1.12); for (const x of [.03, L - .03]) for (let k = 0; k < 40; k++) if (k % 2) g.box(x, 25.9 + k * .21, .012, .1, .1, .05);
  g.pop();
}

function centralFace(g, r, W) {
  // Across is the distance back from the cut; the upper wall is shorter.
  g.push(E, 0, CUT[1], 0, Q); const y = d => W.groundAt(...depotCornerPoint(E + .7, -CUT[1] + d)), end = -STEP + CUT[1], far = -BACK + CUT[1];
  const wall = poly([[0, 25], [far, 25], [far, 33.05], [end, 33.05], [end, 34.95], [12.4, 34.95], [12.4, 35.3], [0, 35.3]]);
  const ups = [1.15, 5.05, 7.45, 10.2, 12.75, 16.7]; for (const d of ups) wall.holes.push(hole(d, 31.4, .92, 2.15, 1));
  wall.holes.push(hole(1, 27.6, 1.12, 2.5), hole(8.6, 25, 4.9, 4.2), hole(15.6, 27.2, .9, 1.7)); for (const d of [23, 27.5, 32, 36.5]) wall.holes.push(hole(d, 27.9, 2.9, 3.4));
  g.set('#8a867c', .92, 0, 0, 23); solid(g, wall, -.34, .34);
  for (const d of ups) windowAt(g, r, d, .92, 31.4, 33.55);
  trim(g, '#242629').box(1, 28.85, -.14, 1.12, 2.5, .05); for (const q of [28.25, 29.48]) glass(g, '#181f23').box(1, q, -.105, .94, 1.08, .012); g.set('#a39f94', .85, 0, 0, 15).box(1, 27.53, .06, 1.4, .15, .2);
  // Loading doors in a dark frame and a boarded light beyond them.
  { const q = y(8.6); trim(g).box(8.6, (q + 29.2) / 2, -.2, 4.9, 29.2 - q, .06); for (const [a, b, t] of [[6.2, 7.7, 1], [7.8, 9.1, 0], [9.2, 11, 1]]) { glass(g, '#1a2125', t ? 0 : -.12).box((a + b) / 2, (q + (t ? 1 : .35) + 28.95) / 2, -.16, b - a - .1, 28.95 - q - (t ? 1 : .35), .012); if (t) g.set('#8f8b81', .8).box((a + b) / 2, q + .48, -.15, b - a - .1, .9, .05); } trim(g, '#44464a').box(8.6, 29.25, .05, 5.1, .2, .2); }
  trim(g, '#242629').box(15.6, 28.05, -.14, .9, 1.7, .05); glass(g).box(15.6, 28.05, -.105, .74, 1.54, .012);
  // Yellow shed front that steps down Central.
  g.set('#a08a4c', .9, 0, 0, 23).box((end + far) / 2, 29.2, .02, far - end - .1, 7.6, .06); for (const d of [23, 27.5, 32, 36.5]) { trim(g, '#2c2f33').box(d, 29.6, .06, 2.9, 3.4, .04); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) glass(g, k + j & 1 ? '#39443f' : '#1f282c').box(d - 1.08 + k * .72, 28.5 + j * 1.1, .085, .62, 1, .012); }
  g.set('#3d4146', .6, .2).box(20.4, 29.9, .5, 1.3, 2.3, .9).box(20.4, 31.15, .5, 1.5, .1, 1.05);
  bands2(g, 0, end); g.set('#4a4a4a', .7, .1).box(6.2, 35.34, -.12, 12.45, .1, .46).box((12.4 + end) / 2, 34.99, -.12, end - 12.4, .1, .46).box((end + far) / 2, 33.09, -.12, far - end, .1, .46);
  g.pop();
}
// Shallower stone bands continue along Central.
function bands2(g, a, b) { const x = (a + b) / 2, L = b - a; g.set('#a39f94', .88, 0, 0, 15).box(x, 34.42, .07, L, .3, .16).box(x, 34.7, .13, L, .1, .28).box(1.4, 30.62, .1, 2.8, .12, .22).box(1.4, 30.44, .05, 2.8, .26, .12); }

function rest(g, r, W) {
  // West wall over the lot, back wall and the two roof levels.
  g.push(-.1, 0, BACK, 0, -Q); const L = F - BACK, wall = poly([[0, 26], [L, 26], [L, 35.62], [28, 35.62], [28, 35.1], [14, 35.1], [14, 34.6], [0, 34.6]]), ups = [L - 4.2, L - 8.1, L - 12, L - 16, L - 20, L - 25, L - 30, L - 35];
  for (const d of ups) wall.holes.push(hole(d, 31.45, .98, 2.15, 1)); wallPaint(g, 1, '#48474c'); solid(g, wall, -.34, .34); for (const d of ups) windowAt(g, r, d, .98);
  g.set('#4a4a4a', .7, .1); for (const [a, b, y] of [[28, L, 35.62], [14, 28, 35.1], [0, 14, 34.6]]) g.box((a + b) / 2, y + .04, -.12, b - a, .1, .46); g.pop();
  wallPaint(g, .95).box((MID + .24) / 2, 30.3, BACK + .17, MID - .24, 8.6, .34); g.set('#8a867c', .92, 0, 0, 23).box((MID + E - .34) / 2, 29.6, BACK + .17, E - .34 - MID, 6.9, .34);
  wallPaint(g, .9).box(MID, 33.8, (STEP + BACK) / 2, .34, 2.2, STEP - BACK).box((MID + E - .34) / 2, 33.8, STEP, E - .34 - MID, 2.2, .34);
  const mem = c => g.set(c, .94, 0, 0, 15), tilt = (x0, x1, a, b, y, v) => mem('#7e7b76').quad([x0, y, a], [x1, y, a], [x1, v, b], [x0, v, b]);
  tilt(.2, MID, F - .3, BACK + .3, 35.28, 33.95); tilt(MID, E - .3, CUT[1] - .2, STEP, 35.22, 34.3); tilt(MID, CUT[0], F - .3, CUT[1] - .2, 35.28, 35.22); mem('#8b8881').quad([MID, 32.8, STEP], [E - .3, 32.8, STEP], [E - .3, 32.35, BACK + .3], [MID, 32.35, BACK + .3]);
  for (const [x, z] of [[20.6, .1], [.6, -9], [E - .9, -6.6], [E - .9, -13]]) { g.set('#5a4a46', .92, 0, 0, 16).box(x, 36.1, z, .62, 1.5, .62).set('#6b6862', .85).box(x, 36.88, z, .74, .09, .74); }
  for (const [x, z] of [[6, -12], [11, -20], [6, -30], [21, -11]]) g.roofUnit(() => g.set('#a3a4a0', .6, .3).box(x, 35.35, z, 1.9, 1.2, 1.3).set('#3a3c3d', .7).cyl(x, 35.98, z, .46, .06, 14).set('#6e706e', .7, .3).box(x, 35.2, z + .66, 1.5, .5, .02));
}

function lettering(mesh) {
  const plate = (name, w, h, x, y, z, turn, mat) => { const f = new T.Mesh(new T.PlaneGeometry(w, h), mat); f.name = name; f.position.set(x, y, z); f.rotation.y = turn; f.receiveShadow = true; mesh.add(f); };
  // Tall thin capitals with one shared stroke, as on both windows.
  const mb = paintSign(288, 512, '#2b2a25', p => { p.strokeStyle = p.fillStyle = '#ece9e2'; p.lineWidth = 7; p.lineJoin = 'miter'; p.beginPath(); p.moveTo(66, 262); p.lineTo(84, 60); p.lineTo(132, 238); p.lineTo(176, 60); p.lineTo(194, 402); p.stroke();
    p.beginPath(); p.moveTo(150, 262); p.lineTo(150, 402); p.moveTo(150, 266); p.bezierCurveTo(206, 262, 206, 326, 150, 328); p.bezierCurveTo(218, 326, 218, 404, 150, 402); p.stroke(); p.font = '37px Optima, "Gill Sans", sans-serif'; p.fillText("MONKEY'S BAR", 144, 466, 262); }, .42);
  plate('monkeys_bar_west_window', .92, 1.62, 16.26, 28.02, F - .15, 0, mb); plate('monkeys_bar_east_window', .84, 1.5, 22.81, 28, F - .15, 0, mb);
  const seal = paintSign(300, 420, '#2a2620', p => { p.fillStyle = '#8b8262'; p.beginPath(); p.arc(150, 214, 104, 0, 7); p.fill(); p.strokeStyle = '#efeadd'; p.fillStyle = '#efeadd'; p.lineWidth = 4;
    p.beginPath(); p.moveTo(118, 278); p.bezierCurveTo(120, 246, 112, 232, 88, 228); p.bezierCurveTo(74, 222, 68, 204, 76, 190); p.bezierCurveTo(98, 186, 104, 164, 134, 160); p.bezierCurveTo(160, 156, 178, 166, 180, 190); p.bezierCurveTo(176, 214, 158, 226, 142, 222); p.bezierCurveTo(130, 206, 140, 180, 158, 172); p.moveTo(186, 212); p.bezierCurveTo(194, 232, 206, 242, 218, 250); p.stroke();
    p.font = '30px Optima, "Gill Sans", sans-serif'; [...'MONKEY’S'].forEach((c, i) => { p.save(); p.translate(150, 214); p.rotate(-1.02 + i * .235); p.fillText(c, 0, -126); p.restore(); }); [...'BAR'].forEach((c, i) => { p.save(); p.translate(150, 214); p.rotate(.95 - i * .24); p.fillText(c, 0, 128); p.restore(); }); }, .42);
  const a = Math.atan2(F - CUT[1], E - CUT[0]), at = d => [CUT[0] + d * Math.cos(a), F - d * Math.sin(a)];
  for (const e of [-1, 1]) { const [x, z] = at(1.55 + e * .382); plate('monkeys_bar_door_' + (e < 0 ? 'left' : 'right'), .48, .98, x - .1 * Math.sin(a), 28.13, z - .1 * Math.cos(a), a, seal); }
  plate('depot_107', .3, .13, 10.88, 26.62, F - 1.1, 0, paintSign(120, 52, '#59625f', p => { p.fillStyle = '#e6e6e0'; p.font = '42px Georgia, serif'; p.fillText('107', 60, 28); }, .2));
}

export function depotCorner(W, add) {
  const g = new Geo(), r = rng(904), walls = [];
  g.push(0, 0, F); depotFace(g, r, W); g.recordWall(walls, 0, 0, CUT[0], 0, 30.2, 31.35); g.recordWall(walls, 0, 0, CUT[0], 0, 33.7, 35.5); g.pop();
  corner(g, r, W); centralFace(g, r, W); rest(g, r, W);
  const mesh = add(g, O[0], 0, O[1], TURN); mesh.name = 'depot_central_corner'; mesh.material = lit(); mesh.userData.solidWalls = walls;
  lettering(mesh);
}
