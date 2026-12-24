// The east side of Gay Street across from Krutch Park, from the cinema to the alley by the old hotel, and the two brick pylons and the pump house in the park.
// Widths, depths and heights are from the LiDAR; what fills them is read from two photographs, square on (2010) and up the street (2025).
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, rng } from './common.js';
import { face, shade, lit } from './crossover.js'; import { hole, solid, rect } from './market.js'; import { glazed } from './courtblock.js';
// metres along the front from the cinema's north end, and metres back from it
const O = [226, -260.5], U = [.40365, .91492], at = (t, d) => [O[0] + U[0] * t + U[1] * d, O[1] + U[1] * t - U[0] * d], END = 67.3;
const BUFF = '#9a8d74', RED = '#48272a', ROSE = '#71473f', CLAY = '#7d5341', OLIVE = '#625c40', TEAL = '#4b6d68', TILE = '#b0a48b', RUST = '#5f2f26', IVORY = '#bdb7aa', BLACK = '#1b1c1e', GOLD = '#8a7142';
// does a wall whose middle is at x, z stand behind one of these fronts?
export const parkFront = (x, z) => { const t = (x - O[0]) * U[0] + (z - O[1]) * U[1], d = (x - O[0]) * U[1] - (z - O[1]) * U[0]; return t > 4 && t < END && d > -1 && d < 3.8; };
// walls the street signs may use, as crossoverFronts gives them
export const parkFronts = W => [[4.6, 14.6, 42.2], [39.6, 52, 47.4], [52.9, 59.6, 46.2], [60.4, 66.9, 47.4]].map(([a, b, top]) => { const L = b - a, f = q => [...at(a + L * q, -.05), -U[1], U[0]], [x, z] = f(.5), y = W.walkAt(...at(a + L / 2, -1.2)); return { x, z, nx: -U[1], nz: U[0], L, y, H: top - y, g0: 4, sid: 3, seed: 17, st: 3, at: f, lk: {} }; });

const poly = pts => new T.Shape(pts.map(p => new T.Vector2(...p)));
const stucco = (G, c) => G.set(c, .93, 0, 0, 5), dim = (r, c, k = .12) => shade(c, 1 - k / 2 + r() * k);
// a moulding laid along a line of points in the wall's plane
const run = (G, pts, z, d, h) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); G.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, l + h * .35, h, d, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])); } };
const dentils = (G, a, b, y, z, s, h, d) => { const n = Math.round((b - a) / s / 2); for (let i = 0; i < n; i++) G.box(a + (i + .5) * (b - a) / n, y, z, s, h, d); };
const bulbs = (G, a, b, y, z, s, r = .045) => { const n = Math.max(1, Math.round((b - a) / s)); G.set('#ffe2ac', .4, 0, -1.1); for (let i = 0; i <= n; i++) G.sph(a + (b - a) * i / n, y, z, r, 5, 3); };
const ring = (G, x, y, w, h, w1, h1, z, d) => { const o = (W, H) => { const q = [], R = W / 2, c = y + H - R; for (let i = 0; i <= 18; i++) q.push([x + R * Math.cos(i / 18 * Math.PI), c + R * Math.sin(i / 18 * Math.PI)]); return [[x + R, y], ...q, [x - R, y]]; }; solid(G, poly([...o(w, h), ...o(w1, h1).reverse()]), z, d); };
// plate glass between stall riser and head, in a frame, with what stands behind it drawn dim on the pane: a shelf of goods, a lamp or two, sometimes a blind drawn partway or a menu
const GOODS = ['#57483a', '#3c4a4c', '#6a5c48', '#4a3431', '#5d5f55', '#38352f', '#77694f'], shop = (G, r, a, b, y0, y1, z, o = {}) => { const n = Math.max(1, Math.round((b - a) / 1.5)), w = (b - a) / n, q = (x, y, W, H, c, k = .002, ro = .22, em = 0) => { const Z = z + .017 + k; G.set(c, ro, .1, em).quad([x - W / 2, y - H / 2, Z], [x + W / 2, y - H / 2, Z], [x + W / 2, y + H / 2, Z], [x - W / 2, y + H / 2, Z]); }; glazed(G, r, (a + b) / 2, (y0 + y1) / 2, b - a, y1 - y0, n, 1, { z, frame: BLACK, blind: 0, ...o });
  for (let i = 0; i < n; i++) { const X = a + (i + .5) * w, v = w - .16, sh = y0 + .5 + r() * .25; q(X, y0 + .3, v, .5, '#1d1a17', .001); q(X, sh, v, .05, '#2f281f', .004); for (let x = X - v / 2 + .1; x < X + v / 2 - .15;) { const W = .09 + r() * .22, H = .12 + r() * .42; if (r() < .75) q(x + W / 2, sh + .025 + H / 2, W, H, shade(GOODS[(r() * 7) | 0], .3 + r() * .3), .003); if (r() < .5) q(x + W / 2, y0 + .06 + H * .35, W, H * .7, shade(GOODS[(r() * 7) | 0], .25 + r() * .25), .003); x += W + .03 + r() * .16; }
    if (r() < .6) for (let k = 0, m = 1 + (r() * 2 | 0); k < m; k++) { const x = X + ((k + .5) / m - .5) * v * .8, y = y1 - .55 - r() * .2; q(x, (y + y1) / 2, .012, y1 - y, '#15130f', .003); q(x, y, .13, .09, '#d9b27c', .005, .5, -.3); } if (r() < .3) q(X - v * .28, (y0 + y1) / 2 + .2, .3, .42, '#76705f', .006, .7); } };
const door = (G, r, x, y, z, w = .95, h = 2.25, c = BLACK) => { G.set(c, .55, .1).box(x, y + h / 2, z, w, h, .08); G.set(dim(r, '#33403f', .3), .1, .5, r() < .4 ? -.18 : 0).box(x, y + h * .56, z + .035, w - .26, h * .72, .03).set('#b9b3a2', .35, .8).box(x + w * .36, y + 1.05, z + .09, .035, .42, .035); };

// the cinema: a stucco front stepped back between two towers, a round window under a broken gable, and a deep marquee
function cinema(G, r, g) {
  const lo = g - .6, bands = (a, b, z, d) => { const m = (a + b) / 2, w = b - a; for (const [y0, y1, c, e] of [[lo, 42.3, CLAY, 0], [42.3, 44.4, BUFF, .03], [44.4, 47.95, RED, 0], [48.2, 49.4, ROSE, 0]]) { stucco(G, dim(r, c, .06)); G.box(m, (y0 + y1) / 2, z - d / 2, w + e, y1 - y0, d + e); } stucco(G, BUFF); G.box(m, 48.08, z - d / 2, w + .1, .25, d + .1); for (const [y, h, e] of [[49.42, .16, .16], [49.58, .18, .34], [49.7, .08, .2]]) G.box(m, y, z - d / 2, w + e, h, d + e); G.box(m, 44.44, z - d / 2, w + .14, .1, d + .14).box(m, 42.3, z - d / 2, w + .1, .1, d + .1); };
  for (const [a, b] of [[14.9, 16.9], [36.7, 38.7]]) { bands(a, b, .2, 2.4); stucco(G, shade(BUFF, .8)); dentils(G, a + .05, b - .05, 47.9, .24, .1, .13, .1); }
  // the walls set back beside the towers, each with a tall niche and a poster
  for (const [a, b] of [[16.9, 20.3], [33.3, 36.7]]) { const m = (a + b) / 2, w = b - a, z = -1.6, s = rect(a, lo, b, 47.95); s.holes.push(hole(m, 40.6, 1.7, 4.1, 2)); stucco(G, RED); solid(G, s, z - .3, .3); stucco(G, ROSE); G.box(m, 48.8, z - .15, w, 1.2, .3); stucco(G, BUFF); G.box(m, 48.08, z - .1, w, .25, .32); for (const [y, h, e] of [[49.42, .16, .16], [49.58, .18, .34], [49.7, .08, .2]]) G.box(m, y, z - .15, w, h, .3 + e);
    G.set(shade(BUFF, .8), .93); dentils(G, a + .05, b - .05, 47.9, z + .06, .1, .13, .1); stucco(G, BUFF); ring(G, m, 40.55, 3.2, 5.25, 2.3, 4.6, z - .02, .12); stucco(G, shade(BUFF, .93)); ring(G, m, 40.55, 2.32, 4.62, 1.7, 4.1, z - .06, .1); stucco(G, shade(RED, .85)); G.box(m, 42.7, z - .27, 1.75, 4.3, .06);
    G.set('#3a1512', .6).box(m, 42, z - .2, 1.15, 2.7, .1).set('#171316', .4, .1).box(m, 42, z - .14, .95, 2.45, .04); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { G.set(shade(BUFF, .62), .95); const y = 41 + i * .42; if (y < 44) G.box(m + e * 1.38, y, z + .1, .46, .014, .01); } }
  // under the marquee: brick, doors of varnished wood with round-topped lights, and poster cases
  const zc = -3.2; G.set('#6d3527', .9, 0, 0, 16); G.box(18.6, (lo + 40.5) / 2, -1.5, 3.42, 40.5 - lo, .3); stucco(G, shade(BUFF, .9)); G.box(35, (38.6 + 40.5) / 2, -1.5, 3.42, 1.9, .3).box(33.55, (lo + 38.6) / 2, -1.5, .5, 38.6 - lo, .3).box(36.45, (lo + 38.6) / 2, -1.5, .5, 38.6 - lo, .3); G.set('#8d8262', .7, .2); for (let i = 0; i < 6; i++) G.box(33.75 + i * .5, 40.15, -1.33, .24, .24, .05, 0, 0, .785); G.box(35, 40.42, -1.33, 3.4, .1, .1).box(35, 39.88, -1.33, 3.4, .06, .08);
  for (const x of [34.35, 35.35]) { G.set('#4b341c', .5, .1).box(x + .15, g + 1.6, -1.56, 1, 3.2, .1); door(G, r, x + .15, g + .05, -1.48, .9, 2.2, '#5d4426'); G.set('#2b3434', .1, .5, -.15).box(x + .15, g + 2.72, -1.5, .7, .55, .03); } G.set('#ffe9c4', .4, 0, -1.4).box(35, 39.3, -1.28, .22, .16, .16);
  for (const x of [17.7, 19.4]) { G.set('#8a7a4a', .4, .6).box(x, g + 1.75, -1.32, 1.05, 1.6, .08).set(['#2a3a4c', '#4c2a2a'][+(x > 18)], .3, .1, -.25).box(x, g + 1.75, -1.27, .88, 1.42, .02); }
  stucco(G, shade(CLAY, .72)); G.box(26.8, (lo + 40.6) / 2, zc - .12, 13, 40.6 - lo, .12); for (const [x, e] of [[20.55, 1], [33.05, -1]]) G.box(x + e * .1, (lo + 40.6) / 2, -2.4, .3, 40.6 - lo, 1.9); for (let i = 0; i < 8; i++) { const x = 21.75 + i * 1.44; G.set('#55371c', .5, .05).box(x, g + 1.55, zc, 1.36, 3.1, .1); door(G, r, x, g + .03, zc + .08, 1.1, 2.35, '#6f4a26'); G.set('#ffd9a0', .3, .1, -.5).cyl(x, g + 2.62, zc + .06, .36, .02, 14, 1, Math.PI / 2); }
  // the middle: splayed sides, the gable's two curled arms, and the round window in its stepped surround
  for (const [a, b] of [[[20.3, 1.55], [22, 2.5]], [[31.6, 2.5], [33.3, 1.55]]]) { G.pop(); face(G, at(...a), at(...b), L => { stucco(G, ROSE); G.box(L / 2, 45.2, -.15, L + .1, 9.6, .3); stucco(G, BUFF); G.box(L / 2, 50.02, -.1, L + .2, .2, .5).box(L / 2, 50.16, -.1, L + .3, .1, .66); G.set(BUFF, .9).cyl(L / 2, 50.36, -.1, .26, .34, 10, .7).sph(L / 2, 50.66, -.1, .24, 10, 7); }); G.push(O[0], 0, O[1], 0, Math.atan2(-U[1], U[0])); }
  const arm = (a, b) => Array.from({ length: 13 }, (_, i) => [a + (b - a) * i / 12, 50.15 + 1.2 * Math.sin(i / 12 * Math.PI / 2) ** 1.15]), L1 = arm(22, 25.3), L2 = arm(31.6, 28.3), scr = (x, e) => Array.from({ length: 7 }, (_, i) => [x + e * (.72 * Math.sin(i / 6 * Math.PI / 2)), 51.35 - .85 * (1 - Math.cos(i / 6 * Math.PI / 2))]), S1 = scr(25.3, 1), S2 = scr(28.3, -1);
  const wall = poly([[22, 40.4], [31.6, 40.4], ...L2, ...S2.slice(1), ...S1.slice(1).reverse(), ...L1.slice().reverse()]); wall.holes.push(hole(26.8, 40.41, 8.2, 8.6, 2)); stucco(G, ROSE); solid(G, wall, -2.8, .3); stucco(G, BUFF); for (const p of [L1, L2, [...S1, ...S2.slice().reverse()]]) { run(G, p, -2.6, .62, .16); run(G, p.map(q => [q[0], q[1] + .13]), -2.6, .8, .1); }
  const M = 26.8; [[8.24, 8.62, 6.9, 7.95, -2.75, .32, 1], [6.92, 7.96, 6.1, 7.55, -2.95, .3, .9], [6.12, 7.56, 5.5, 7.25, -3.12, .3, 1]].forEach(([w, h, w1, h1, z, d, k]) => { stucco(G, shade(BUFF, k)); ring(G, M, 40.4, w, h, w1, h1, z, d); }); G.set(shade(BUFF, .6), .95); for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 12, c = [M + Math.cos(a) * 3.78, 44.9 + Math.sin(a) * 3.78]; G.box(c[0], c[1], -2.42, .66, .016, .012, 0, 0, a); } for (let i = 1; i < 6; i++) for (const e of [-1, 1]) G.box(M + e * 3.78, 40.4 + i * .8, -2.42, .66, .016, .012); stucco(G, BUFF); G.box(M, 48.35, -2.55, .55, 1.5, .5);
  G.set('#141c20', .15, .4); solid(G, new T.Shape(hole(M, 40.4, 5.5, 7.25, 2).getPoints(16)), -3.3, .03); const cy = 44.9; for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { const x = M - 2.75 + (i + .5) * .6875, y = 40.45 + (j + .5) * .6; if (y > cy && Math.hypot(Math.abs(x - M) + .3, y - cy + .28) > 2.72) continue; const k = r(); G.set(dim(r, k < .14 ? '#38545c' : k < .19 ? '#4c3f44' : '#26343b', .5), .07 + r() * .08, .55).box(x, y, -3.26, .63, .55, .02); }
  G.set('#5b4a38', .5, .4); for (let i = 0; i <= 4; i++) { const x = -2.75 + i * 1.375, h = Math.sqrt(Math.max(0, 2.75 ** 2 - x * x)); G.box(M + x, (40.4 + cy + h) / 2, -3.2, .07, cy + h - 40.4, .08); } for (let j = 1; j < 7; j++) { const y = 40.4 + j * 1.05, w = y > cy ? 2 * Math.sqrt(Math.max(.1, 2.75 ** 2 - (y - cy) ** 2)) : 5.5; G.box(M, y, -3.2, w, .06, .08); } for (const R of [1.35, 2.72]) G.tor(M, cy, -3.2, R, .04, 4, 18, 0, 0, 0, Math.PI);
  // the marquee: olive panels between two rows of lamps, a flat roof inside its rim, a lamp-lit soffit
  const Q = [[19.5, 1.5], [20.5, -2.3], [32.7, -2.3], [33.6, 1.5]], top = Q.map(([t, d]) => [t, 39.95, -d]), bot = Q.map(([t, d]) => [t, 37.95, -d]); G.set('#4b4a45', .95).quad(top[0], top[1], top[2], top[3]); G.set('#c9b98d', .8, 0, -.22).quad(bot[0], bot[3], bot[2], bot[1]); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { G.set('#ffe2ac', .4, 0, -1).sph(21.1 + i * 1.02, 37.93, 2 - j * .95, .05, 5, 3); }
  for (let i = 0; i < 3; i++) { G.pop(); face(G, at(...Q[i]), at(...Q[i + 1]), L => { G.set(OLIVE, .6, .25, 0, 5).box(L / 2, 39.2, -.08, L, 1.9, .16).set(shade(OLIVE, .85), .5, .35, 0, 5).box(L / 2, 40.42, .04, L + .2, .16, .4).box(L / 2, 40.14, .02, L + .1, .4, .24).box(L / 2, 38.18, .03, L + .12, .46, .28).set(shade(OLIVE, 1.2), .4, .5).box(L / 2, 39.9, .12, L + .14, .05, .1).box(L / 2, 38.44, .12, L + .14, .05, .1).box(L / 2, 37.95, .1, L + .14, .06, .16); const s = i === 1 ? .32 : .42, n = Math.round((L - .3) / s);
    G.set('#794227', .52, .44);
    for (let j = 0; j <= n; j++) {
      const x = .15 + j * (L - .3) / n;
      G.box(x, 40.12, .16, .18, .18, .06, 0, 0, Math.PI / 4).box(x, 38.18, .2, .22, .21, .06);
    }
    bulbs(G, .15, L - .15, 40.12, .217, s); bulbs(G, .15, L - .15, 38.18, .256, s); }); G.push(O[0], 0, O[1], 0, Math.atan2(-U[1], U[0])); }
}
// The Riviera blade is supported from the recessed window, completely behind the marquee lip.
function riviera(G, pair) {
  const bronze = '#764734', neon = '#fb3025', t = 26.8, z = -.94;
  G.push(t, 0, z);
  G.set(bronze, .55, .42).box(0, 45.18, 0, .5, 5.44, 1.09)
    .cyl(0, 47.87, 0, .82, .52, 24, 1, 0, 0, Math.PI / 2)
    .cyl(0, 48.77, 0, .33, .57, 20, 1, 0, 0, Math.PI / 2)
    .cyl(0, 41.94, 0, .52, .5, 24, 1, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    const a = s * .265;
    G.set(neon, .38, 0, -1.75).tor(a, 41.94, 0, .49, .021, 4, 24, 0, Math.PI / 2)
      .tor(a, 47.87, 0, .8, .022, 4, 20, 0, Math.PI / 2, 0, Math.PI);
    for (const side of [-1, 1]) {
      G.box(a, 44.94, side * .52, .032, 4.92, .032);
      G.bar([a, 47.4, side * .52], [a, 47.87, side * .8], .02);
    }
    G.set('#392e27', .58, .5);
    for (const y of [42.8, 44.05, 45.3, 46.55, 47.8]) G.bar([0, y, -.48], [s * 1.18, y + .3, -2.3], .025);
  }
  G.pop();
  const blade = paintSign(196, 1024, bronze, p => {
    p.fillStyle = '#4e2c21'; p.fillRect(23, 0, 150, 1024);
    for (const x of [10, 186]) for (let y = 11; y < 1024; y += 25) {
      p.fillStyle = '#e7bc74'; p.beginPath(); p.arc(x, y, 4, 0, 2 * Math.PI); p.fill();
    }
    p.font = 'bold 170px Georgia,serif'; p.lineWidth = 9; p.strokeStyle = '#93231b'; p.fillStyle = neon;
    [...'RIVIERA'].forEach((c, i) => {
      p.strokeText(c, 98, 79 + 145 * i, 122); p.fillText(c, 98, 79 + 145 * i, 122);
    });
  }, 1.6);
  pair('riviera', blade, t, 44.93, z, .271, .96, 4.91);
  const regal = paintSign(320, 128, bronze, p => {
    p.fillStyle = neon; p.font = '900 96px sans-serif';
    [...'REGAL'].forEach((c, i) => p.fillText(c, 42 + i * 59, 59 + 5 * (i - 2) ** 2, 55));
  }, 1.6);
  pair('regal', regal, t, 47.95, z, .281, 1.31, .525);
  const crest = paintSign(128, 128, '#233e69', p => {
    function wedge(colour, x, y) {
      p.fillStyle = colour; p.beginPath(); p.moveTo(54, 102); p.lineTo(x, y); p.lineTo(76, 102); p.fill();
    }
    wedge('#c22927', 124, 59); wedge('#ecf1ed', 104, 15); wedge('#e0c7a2', 54, 0);
    wedge('#efe8d2', 12, 24); wedge('#1c1a26', 64, 51);
  }, .7);
  pair('regal_crest', crest, t, 48.77, z, .306, .59);
  const eight = paintSign(192, 192, '#51291c', p => {
    p.fillStyle = neon; p.font = 'bold 194px Georgia,serif'; p.fillText('8', 96, 105, 106);
  }, 1.6);
  pair('riviera_8', eight, t, 41.94, z, .271, .88);
}

// Lettering from the April 2025 view up Gay. Positive z projects into the street.
// Build the two readable faces separately, and keep them with the named fronts on export.
function streetSigns(G) {
  const plates = [], face = (name, mat, t, y, z, w, h, side = 0) => {
    const [x, Z] = at(t, -z);
    const mesh = new T.Mesh(h ? new T.PlaneGeometry(w, h) : new T.CircleGeometry(w / 2, 24), mat);
    mesh.name = name; mesh.position.set(x, y, Z);
    mesh.rotation.y = Math.atan2(-U[1], U[0]) + side * Math.PI / 2;
    plates.push(mesh);
  };
  const pair = (name, mat, t, y, z, offset, w, h) => {
    for (const side of [-1, 1]) face(name, mat, t + side * offset, y, z, w, h, side);
  };
  riviera(G, pair);

  // The Institute's black blade extends more than a metre beyond the canopy.
  const t = 45.14, y = 40.94, z = 1.8;
  G.set(BLACK, .4, .3).box(t, y, z, .31, 1.86, 3.26).cyl(t, y, 3.43, .155, 1.86, 12);
  for (const s of [-1, 1]) {
    G.set('#a09d99', .25, .7).box(t, y + s * .9, z, .34, .09, 3.29).cyl(t, y + s * .9, 3.44, .17, .09, 12);
    G.set(BLACK, .6).box(t, y + s * .66, 0, .21, .14, .5);
  }
  const aveda = paintSign(640, 336, '#17171a', p => {
    p.fillStyle = '#c0d090'; p.beginPath(); p.arc(320, 102, 65, 0, 2 * Math.PI); p.fill();
    p.fillStyle = '#f7f4e8'; p.lineWidth = 13; p.strokeStyle = p.fillStyle;
    p.beginPath(); p.moveTo(282, 131); p.lineTo(320, 62); p.lineTo(358, 131); p.stroke();
    p.beginPath(); p.arc(320, 113, 8, 0, 2 * Math.PI); p.fill();
    p.font = 'bold 32px sans-serif'; p.fillText('AVEDA INSTITUTE', 320, 207, 313);
    p.font = 'italic 26px cursive'; p.fillText('Douglas J', 323, 252, 112);
    p.font = '22px sans-serif'; p.fillText('knoxville', 429, 252, 92);
    for (const row of [11, 26, 308, 323]) p.fillRect(0, row, 640, 3);
  }, .82);
  pair('aveda_institute', aveda, t, y, z, .176, 3.23, 1.69);

  const spice = paintSign(896, 80, BLACK, p => {
    p.fillStyle = '#fef5e7'; p.font = '64px Georgia,serif'; p.fillText('The Spice & Tea Exchange®', 448, 44, 852);
  }, .68);
  face('spice_and_tea', spice, 56.175, 38.7, .121, 4.13, .37);
  G.set(BLACK, .65, .32).box(56.14, 40.26, .49, .08, .08, 1.07)
    .cyl(56.14, 39.7, .68, .53, .13, 24, 1, 0, 0, Math.PI / 2);
  const badge = paintSign(192, 192, BLACK, p => {
    p.translate(96, 107);
    p.fillStyle = '#eae4d6'; p.beginPath(); p.arc(0, 0, 48, 0, Math.PI * 2); p.fill();
    p.font = 'bold 14px Georgia,serif';
    [...'The Spice & Tea Exchange'].forEach((c, i, a) => {
      p.save(); p.rotate((i / (a.length - 1) - .5) * 3.65); p.fillText(c, 0, -65); p.restore();
    });
    for (let i = 0; i < 16; i++) {
      p.fillStyle = i % 2 ? '#774328' : '#bc9551';
      p.beginPath(); p.moveTo(-9, -3); p.lineTo(0, i % 2 ? -28 : -47); p.lineTo(9, -3); p.fill();
      p.rotate(Math.PI / 8);
    }
    p.fillRect(-70, 37, 140, 8);
  }, .4);
  pair('spice_badge', badge, 56.14, 39.7, .68, .086, 1);

  G.set(BLACK, .6, .35).box(59.05, 40.31, .65, .085, .065, 1.37)
    .box(59.05, 39.65, .75, .19, .94, 1.19);
  for (const q of [.33, 1.13]) G.box(59.05, 40.2, q, .025, .22, .025);
  const karaoke = paintSign(352, 272, '#19141f', p => {
    p.fillStyle = '#dc2467'; p.font = 'bold 166px sans-serif'; p.fillText('KNOX BOX', 176, 105, 320);
    p.fillStyle = '#66d7da'; p.fillRect(58, 189, 236, 50);
    p.fillStyle = BLACK; p.font = 'bold 31px sans-serif'; p.fillText('K A R A O K E', 176, 217, 220);
  }, 1);
  pair('knox_box_karaoke', karaoke, 59.05, 39.65, .75, .116, 1.16, .9);

  G.set(BLACK, .5, .45).box(66.48, 40, .6, .075, .07, 1.35).box(66.48, 39.36, .79, .12, 1.32, .11);
  for (const [row, label, bg, color] of [[.4, 'DiCarlo’s', '#13483e', '#6bfa99'], [0, 'ORIGINAL', '#151c1a', '#fff1d7'], [-.4, 'PIZZA', '#50302a', '#ff4428']]) {
    const h = row ? .37 : .21;
    G.set('#20423c', .44, .42).box(66.48, 39.27 + row, .79, .29, h, 1.17);
    const mat = paintSign(404, row ? 128 : 72, bg, p => {
      p.strokeStyle = color; p.lineWidth = 6; p.fillStyle = color;
      if (row) p.strokeRect(5, 5, 394, 118);
      p.font = row > 0 ? 'italic bold 100px Georgia,serif' : row ? 'bold 118px sans-serif' : 'bold 67px sans-serif';
      p.fillText(label, 202, row ? 69 : 39, 368);
    }, 2);
    pair('dicarlos_pizza', mat, 66.48, 39.27 + row, .79, .166, 1.15, h - .01);
  }
  return plates;
}

// the low wing north of it: three round-headed windows under dark hoods and a metal awning over the walk
function wing(G, r, g) {
  const lo = g - .6, a = 4.3, b = 14.95, s = rect(a, lo, b, 42.3), X = [6.4, 9.6, 12.8]; for (const x of X) s.holes.push(hole(x, 38.95, 1.6, 2.75, 2)); s.holes.push(new T.Path([[a + .5, g - .1], [b - .5, g - .1], [b - .5, 38], [a + .5, 38]].map(p => new T.Vector2(...p)))); stucco(G, CLAY); solid(G, s, -.3, .3); stucco(G, BUFF); G.box((a + b) / 2, 43.35, -.13, b - a, 2.1, .34).box((a + b) / 2, 44.42, -.15, b - a + .1, .12, .5).box((a + b) / 2, 42.32, -.1, b - a, .12, .42);
  for (const x of X) { stucco(G, shade(BUFF, 1.05)); ring(G, x, 38.95, 1.92, 2.92, 1.6, 2.75, -.05, .1); G.box(x, 38.9, 0, 2.05, .12, .28); glazed(G, r, x, 40.2, 1.6, 2.5, 4, 3, { z: -.2, blind: 0, frame: '#262a30' }); G.set('#2d333d', .85, 0, 0, 14).push(x, 40.75, 0); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const f = (u, v) => [-Math.cos(u) * Math.cos(v) * .82, Math.sin(v) * .92, Math.sin(u) * Math.cos(v) * .8], u0 = i * Math.PI / 8, u1 = u0 + Math.PI / 8, v0 = j * Math.PI / 8, v1 = v0 + Math.PI / 8; if (j === 3) G.tri(f(u0, v0), f(u1, v0), f(u1, v1)); else G.quad(f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)); if (!j) G.quad([f(u0, 0)[0], -.22, f(u0, 0)[2]], [f(u1, 0)[0], -.22, f(u1, 0)[2]], f(u1, 0), f(u0, 0)); } G.pop(); }
  G.set('#241d1a', .8).box((a + b) / 2, (lo + 38) / 2, -.27, b - a - 1, 38 - lo, .03); for (const [x0, x1] of [[4.85, 7.5], [9, 11.6], [11.75, 14.4]]) { G.set('#31231c', .7).box((x0 + x1) / 2, g + .25, -.22, x1 - x0, .7, .12); shop(G, r, x0, x1, g + .6, 38, -.2); } for (const x of [7.8, 8.7]) door(G, r, x, g + .02, -.24, .88, 2.6); G.set(BLACK, .6, .2).box(8.25, g + 2.72, -.2, 1.9, .1, .1);
  G.set('#33373a', .55, .45, 0, 19).quad([a + .3, 38.5, .02], [a + .3, 38.1, 2.6], [b - .3, 38.1, 2.6], [b - .3, 38.5, .02]).set('#26282b', .7, .2).box((a + b) / 2, 38.05, 2.6, b - a - .5, .16, .07); for (let i = 0; i < 5; i++) { const x = a + .45 + i * (b - a - .9) / 4; G.bar([x, 38.42, 0], [x, 38.03, 2.6], .035, 4).box(x, (g + 38) / 2, 2.52, .07, 38 - g, .07); }
}
// the terracotta front: glazed blocks above, quilted tiles beside a wide steel window and its woven grille, a thin black canopy
function terracotta(G, r, g) {
  const a = 38.7, b = 52.45, w0 = 43, w1 = 48.05, lo = g - .6; G.set(shade(TILE, .62), .9).box((a + b) / 2, (47.6 + lo) / 2, -.17, b - a, 47.6 - lo, .26);
  const h = .4, w = .8, inside = (x0, x1, y0, y1, X0, X1, Y0, Y1) => x1 > X0 + .01 && x0 < X1 - .01 && y1 > Y0 + .01 && y0 < Y1 - .01; for (let j = 0, y = 38.6; y < 47.55; y += h, j++) for (let x = a - (j % 2 ? w / 2 : 0); x < b; x += w) { const x0 = Math.max(a, x), x1 = Math.min(b, x + w), y1 = Math.min(y + h, 47.6); if (inside(x0, x1, y, y1, 40.35, 51.15, 38.6, 44.6)) { for (const [p, q] of [[x0, Math.min(x1, 40.35)], [Math.max(x0, 51.15), x1]]) if (q - p > .06) { G.set(dim(r, TILE, .16), .34 + r() * .12); G.quad([p + .008, y + .008, -.02], [q - .008, y + .008, -.02], [q - .008, y1 - .008, -.02], [p + .008, y1 - .008, -.02]); } continue; } G.set(dim(r, r() < .06 ? '#9c8f74' : TILE, .16), .34 + r() * .12).quad([x0 + .008, y + .008, -.02], [x1 - .008, y + .008, -.02], [x1 - .008, y1 - .008, -.02], [x0 + .008, y1 - .008, -.02]); }
  for (const [p, q] of [[40.35, w0], [w1, 51.15]]) { const n = Math.round((q - p) / .24), m = 24, dx = (q - p) / n, dy = (44.4 - 38.6) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x0 = p + i * dx, x1 = x0 + dx, y0 = 38.6 + j * dy, y1 = y0 + dy, c = [(x0 + x1) / 2, (y0 + y1) / 2, .035], z = -.03, k = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]; G.set(dim(r, '#a99b7e', .12), .38); for (let e = 0; e < 4; e++) G.tri(k[e], k[(e + 1) % 4], c); } G.set(TEAL, .4).box((p + q) / 2, 44.52, .01, q - p, .3, .1).set(shade(TEAL, .7), .5).box((p + q) / 2, 44.52, .065, q - p, .03, .02).box((p + q) / 2, 44.42, .065, q - p, .03, .02); }
  G.set(TEAL, .45).box((a + b) / 2, 47.72, .02, b - a + .06, .26, .3).box((a + b) / 2, 47.88, 0, b - a + .12, .09, .44); G.set(GOLD, .45, .5); for (let i = 0; i < 11; i++) G.box(a + .7 + i * (b - a - 1.4) / 10, 47.72, .18, .2, .16, .04);
  // the recess: window, scalloped head, grille
  const m = (w0 + w1) / 2, W = w1 - w0; G.set('#3a2a1d', .8).box(m, 41.6, -.06, W, 6, .1); glazed(G, r, m, 43.45, W - .1, 1.55, 6, 2, { z: .01, blind: 0, frame: '#23211f' }); G.set(shade(TEAL, .8), .5).box(m, 44.42, .06, W, .32, .16); G.set(GOLD, .4, .55); for (let i = 0; i < 9; i++) G.cyl(w0 + (i + .5) * W / 9, 44.32, .14, .13, .05, 8, 1, Math.PI / 2); const nx = 9, ny = 7, cw = W / nx, ch = (42.6 - 38.7) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < 5; k++) { const x = w0 + (i + .5) * cw, y = 38.7 + (j + .5) * ch, q = (k - 2) * .2; G.set(dim(r, '#75644a', .25), .45, .45); (i + j) % 2 ? G.box(x + q * cw, y, .03, .05, ch * .96, .07) : G.box(x, y + q * ch, .03, cw * .96, .05, .07); }
  // the canopy and the dark shopfront beneath
  G.set('#141517', .35, .4).box((a + b) / 2 - .05, 38.4, .88, b - a, .38, 1.76).set('#b9bbb8', .3, .8).box((a + b) / 2 - .05, 38.5, 1.775, b - a, .035, .02).box((a + b) / 2 - .05, 38.38, 1.775, b - a, .035, .02).set('#cfc7b2', .8, 0, -.15).box((a + b) / 2, 38.2, .85, b - a - .3, .02, 1.5); bulbs(G, a + .3, b - .4, 38.16, 1.6, .55, .04);
  G.set(BLACK, .5, .1).box((a + b) / 2, 38, -.03, b - a, .5, .12); for (const x of [a + .25, b - .22]) G.set('#5a2f25', .9, 0, 0, 16).box(x, (lo + 38.2) / 2, .02, .5, 38.2 - lo, .16); G.set('#232021', .35, .1).box(45.2, g + .1, .02, 11.8, 1.1, .1); for (const [p, q] of [[39.35, 41.9], [42.1, 45.1], [45.3, 47.8]]) shop(G, r, p, q, g + .65, 37.75, .06); G.set(BLACK, .5, .2).box(49.7, (g + 37.75) / 2, .02, 3.4, 37.75 - g, .1); for (const x of [48.7, 49.7]) door(G, r, x, g + .02, .1, .95, 2.4); shop(G, r, 50.4, 51.7, g + .65, 37.75, .08);
}
// the red front: painted brick, two wide windows joined by a stone head with a stepped keystone, glass block over the shop
function redfront(G, r, g) {
  const a = 52.45, b = 59.9, m = (a + b) / 2, lo = g - .6, WX = [54.75, 57.75], s = rect(a, lo, b, 46.55); for (const x of WX) s.holes.push(hole(x, 41.1, 2.25, 2.35, 0)); s.holes.push(hole(m, g - .2, b - a - .8, 39.95 - g + .2, 0)); G.set('#59262a', .85, 0, 0, 23); solid(G, s, -.3, .3);
  G.set('#c3beb2', .8).box(m, 46.62, .06, b - a, .2, .5).box(m, 46.76, .06, b - a + .04, .1, .68); dentils(G, a + .1, b - .1, 46.44, .1, .15, .2, .2); G.set('#66302a', .9, 0, 0, 23); for (let i = 0; i < 22; i++) G.box(a + .6 + i * (b - a - 1.2) / 21, 45.2 + (i % 2) * .1, .03, .15, .1, .06); G.box(m, 45.42, .03, b - a - .8, .07, .06).box(m, 45.02, .02, b - a - .8, .05, .04);
  const st = () => G.set(dim(r, '#bbb5a6', .06), .85); for (const x of WX) { st(); G.box(x, 43.58, .02, 2.75, .3, .1).box(x, 41.05, .04, 2.45, .12, .2); glazed(G, r, x, 42.275, 2.25, 2.35, 3, 2, { z: -.18, frame: '#1d1f22', blind: .4, cloth: '#8f8b7f' }); } st(); G.box(m, 43.62, .06, .8, 1.15, .16).box(m, 44.2, .07, 1, .12, .2).box(m, 43.02, .05, .5, .2, .14); for (const x of [a + .35, b - .35]) { st(); G.box(x, 43.4, .02, .7, .3, .08); } G.set('#5c2521', .8).cyl(b - .5, 41.1, .02, .26, .08, 12, 1, Math.PI / 2);
  G.set(BLACK, .45, .15).box(m, 39.85, .02, b - a - .5, .22, .2).box(m, 38.7, .02, b - a - .5, .42, .16); for (let i = 0; i < 30; i++) for (let j = 0; j < 4; j++) { G.set(dim(r, '#5c6a6e', .5), .3, .1).box(a + .5 + (i + .5) * (b - a - 1) / 30, 38.99 + (j + .5) * .19, -.06, .19, .165, .06); } G.set(BLACK, .5, .1).box(m, 39.35, -.1, b - a - .8, .8, .04);
  for (const x of [a + .45, b - .45]) G.set(BLACK, .5, .1).box(x, (lo + 38.6) / 2, .02, .16, 38.6 - lo, .16); G.set('#24211f', .6).box((57 + b - .4) / 2, (lo + 38.6) / 2, -.24, b - .4 - 57, 38.6 - lo, .06).box((a + .4 + 55.15) / 2, (lo + 38.6) / 2, -.24, 55.15 - a - .4, 38.6 - lo, .06).box(56.07, (lo + 38.6) / 2, -.95, 1.86, 38.6 - lo, .08).set('#35312d', .9).box(56.07, 38.55, -.6, 1.86, .08, .8).set('#4c4a47', .95, 0, 0, 15).box(56.07, 45.3, -.62, 1.9, .2, .74); for (const [p, q] of [[a + .55, 55.15], [57, 58.35]]) { G.set(BLACK, .5, .1).box((p + q) / 2, g + .28, -.12, q - p, .62, .14); shop(G, r, p, q, g + .6, 38.5, -.1); } for (const x of [55.15, 57]) { G.set(BLACK, .5, .1).box(x, (g + 38.5) / 2, -.5, .07, 38.5 - g, .85); } door(G, r, 56.05, g + .04, -.85, 1.05, 2.3); door(G, r, 58.95, g + .04, -.14, .95, 2.3); G.set('#2c3534', .1, .5, -.1).box(56.05, g + 2.7, -.86, 1.7, .5, .04).box(58.95, g + 2.75, -.13, .95, .55, .04);
}
// the ivory front: bracketed cornice, three hooded sashes, a picture window in rust-red wood and a flat arch over the way in
function ivory(G, r, g) {
  const a = 59.9, b = END, m = 63.7, lo = g - .6, WX = [61.55, 63.65, 65.75], A = 64.05, s = rect(a, lo, b, 48.2), way = [[60.75, g - .2], [66.95, g - .2], [66.95, 38.05], ...Array.from({ length: 13 }, (_, i) => { const u = i / 12 * Math.PI; return [A + Math.cos(u) * 2.55, 38.05 + Math.sin(u) * 1.45]; }), [60.75, 38.05]]; for (const x of WX) s.holes.push(hole(x, 44.4, .92, 2.1, 0)); s.holes.push(hole(m, 40.65, 4.9, 2.15, 0)); s.holes.push(new T.Path(way.map(p => new T.Vector2(...p)))); G.set(IVORY, .88, 0, 0, 23); solid(G, s, -.3, .3);
  G.set(shade(IVORY, 1.03), .8).box((a + b) / 2, 48.6, -.02, b - a, .85, .4).box((a + b) / 2, 49.02, .16, b - a + .1, .12, .8).box((a + b) / 2, 49.14, .2, b - a + .16, .12, .94).box((a + b) / 2, 48.2, .03, b - a, .1, .4); for (let i = 0; i < 5; i++) { const x = a + .35 + i * (b - a - .7) / 4, e = i % 4 ? .13 : .36; G.box(x, 48.72, .32, e, .5, .5).box(x, 48.4, .22, e, .24, .3); if (i % 4 === 0) G.box(x, 48.6, .12, .5, 1.1, .5).cyl(x, 49.32, .2, .28, .34, 10, 1, Math.PI / 2).box(x, 48, .1, .4, .4, .3); }
  for (let i = 0; i < 13; i++) { const x = a + .9 + i * (b - a - 1.8) / 12; G.set(dim(r, IVORY, .06), .88, 0, 0, 23).box(x, 47.86, .06, .3, .56 - (i % 2) * .26, .14).box(x, 48.06, .09, .56, .14, .2); }
  for (const x of WX) { glazed(G, r, x, 45.45, .92, 2.1, 1, 2, { z: -.16, frame: '#512d23', blind: .5, cloth: '#8f8b7f' }); G.set(shade(IVORY, 1.04), .8).box(x, 46.72, .05, 1.35, .3, .2).box(x, 46.9, .1, 1.55, .1, .34).box(x - .6, 46.5, .05, .16, .3, .18).box(x + .6, 46.5, .05, .16, .3, .18).set('#5b3226', .8).box(x, 44.33, .06, 1.1, .14, .24); }
  G.set(RUST, .7); for (const [x, y, w, h] of [[m, 42.8, 5.1, .2], [m, 40.65, 5.1, .2], [m - 2.45, 41.72, .2, 2.3], [m + 2.45, 41.72, .2, 2.3], [m, 41.72, .26, 2]]) G.box(x, y, -.03, w, h, .2); for (const e of [-1, 1]) glazed(G, r, m + e * 1.24, 41.72, 2.2, 1.95, 1, 1, { z: -.14, frame: RUST, blind: .3, cloth: '#8f8b7f' }); G.set(shade(IVORY, 1.02), .85).box((a + b) / 2, 40.12, .04, b - a, .14, .16);
  // ground floor
  G.set(RUST, .75); run(G, [[60.72, 38.12], [61.45, 38.12]], .02, .16, .34); run(G, [[66.6, 38.12], [66.98, 38.12]], .02, .16, .34); run(G, Array.from({ length: 17 }, (_, i) => { const u = Math.PI - i / 16 * Math.PI; return [A + Math.cos(u) * 2.6, 38.1 + Math.sin(u) * 1.5]; }), .02, .16, .32); G.box(60.78, (lo + 38.1) / 2, 0, .16, 38.1 - lo, .18).box(66.92, (lo + 38.1) / 2, 0, .2, 38.1 - lo, .18);
  G.set(shade(RUST, .72), .8); solid(G, poly([[A + 2.5, 38], ...Array.from({ length: 13 }, (_, i) => { const u = i / 12 * Math.PI; return [A + Math.cos(u) * 2.5, 38.05 + Math.sin(u) * 1.42]; }), [A - 2.5, 38]]), -.24, .06); G.set(RUST, .75); for (let i = 1; i < 9; i++) { const u = i / 9 * Math.PI; G.bar([A + Math.cos(u) * .8, 38.1 + Math.sin(u) * .45, -.17], [A + Math.cos(u) * 2.45, 38.05 + Math.sin(u) * 1.38, -.17], .035, 4); } G.box((60.8 + 66.9) / 2, 38, -.12, 6.1, .16, .2);
  G.set('#201b19', .8).box(62, (lo + 38) / 2, -.24, 2.5, 38 - lo, .06).box(65.95, (lo + 38) / 2, -.24, 2.05, 38 - lo, .06).box(64.07, (lo + 38) / 2, -1.47, 1.75, 38 - lo, .06).set('#3a322c', .9).box(64.07, 37.95, -.85, 1.75, .08, 1.3).set('#4c4a47', .95, 0, 0, 15).box(64.07, 47.75, -.9, 1.8, .2, 1.3); G.set('#3b2a22', .8); for (const [p, q] of [[60.86, 62.1], [62.25, 63.2], [64.95, 66.8]]) { G.set(shade(RUST, .8), .8).box((p + q) / 2, g + .22, -.12, q - p, .5, .14); shop(G, r, p, q, g + .48, 37.9, -.1, { frame: '#3a2a24' }); } for (const x of [63.22, 64.93]) shopSide(G, x, g); for (const x of [63.6, 64.55]) door(G, r, x, g + .04, -1.4, .9, 2.35, '#2b2421'); G.set('#ffd9a0', .4, 0, -.9).cyl(64.07, 37.78, -.8, .14, .1, 10);
}
const shopSide = (G, x, g) => G.set('#2a3231', .1, .5).box(x, (g + 37.9) / 2, -.75, .04, 37.9 - g, 1.3).set('#3a2a24', .6).box(x, (g + 37.9) / 2, -1.42, .08, 37.9 - g, .08).box(x, (g + 37.9) / 2, -.1, .08, 37.9 - g, .08);
// a pylon: brick base with a lamp on two sides, four slim posts tied by paired rings, a flared cap
function pylon(G, r, x, z, g) {
  G.push(x, 0, z, 0, Math.atan2(-U[1], U[0])); const STEEL = '#918d7e', box = (y0, y1, w, c, ...m) => G.set(c, ...m).box(0, (y0 + y1) / 2, 0, w, y1 - y0, w); box(g - .4, g + .16, 1.62, '#9a9183', .9, 0, 0, 15); box(g + .1, g + 2.4, 1.46, '#7b3a2a', .9, 0, 0, 16); box(g + 2.4, g + 2.56, 1.62, '#978d79', .85, 0, 0, 15); box(g + 2.56, g + 2.86, 1.42, '#978d79', .85, 0, 0, 15); box(g + 2.86, g + 2.98, 1.1, '#978d79', .85, 0, 0, 15);
  for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { G.set('#2c2c2b', .5, .4).box(i * .76, g + 1.35, j * .76, i ? .08 : .26, .8, j ? .08 : .26).set('#fff0d2', .4, 0, -.8).box(i * .79, g + 1.35, j * .79, i ? .08 : .18, .66, j ? .08 : .18); }
  const y0 = g + 2.9, y1 = 45; for (const i of [-1, 1]) for (const j of [-1, 1]) G.set(STEEL, .6, .2, 0, 5).box(i * .29, (y0 + y1 - .9) / 2, j * .29, .15, y1 - .9 - y0, .15); G.set(shade(STEEL, .32), .8).box(0, (y0 + y1 - .9) / 2, 0, .3, y1 - .9 - y0, .3); const n = 4; for (let k = 0; k < n; k++) { const y = y0 + .16 + k * (y1 - 1.15 - y0) / (n - 1); for (const [h, w, t] of [[-.2, .92, .09], [0, .8, .3], [.2, .92, .09]]) box(y + h - t / 2, y + h + t / 2, w, dim(r, STEEL, .08), .6, .2, 0, 5); }
  for (const i of [-1, 1]) for (const j of [-1, 1]) G.set(STEEL, .6, .2, 0, 5).box(i * .13, y1 - .4, j * .13, .09, 1.1, .09); [[0, .62, .1], [.14, .9, .12], [.3, 1.24, .12], [.46, 1.56, .14]].forEach(([h, w, t]) => box(y1 + h, y1 + h + t, w, STEEL, .6, .2, 0, 5)); G.pop();
}
// the park's pump house: a flat-roofed brick box with steel doors and louvres and no windows
const HOUSE = [[174.1, -190.2], [177.4, -183.3], [181.2, -185], [177.9, -192]];
function pumpHouse(G, r, W) {
  const top = 39.9; HOUSE.forEach((a, i) => face(G, a, HOUSE[(i + 1) % 4], (L, w) => { const lo = Math.min(...[0, .5, 1].map(f => W.groundAt(...w(L * f, .6)))), hi = Math.max(...[0, .5, 1].map(f => W.groundAt(...w(L * f, .6)))); G.set('#6b382b', .92, 0, 0, 16).box(L / 2, (lo - .5 + top) / 2, -.15, L, top - lo + .5, .3).set('#8d867a', .9, 0, 0, 15).box(L / 2, top + .05, -.12, L + .16, .14, .46).box(L / 2, (lo - .5 + hi + .12) / 2, .02, L + .06, hi + .62 - lo, .08); if (i % 2 === 0) { for (const e of [-.5, .5]) { G.set('#39423f', .55, .3, 0, 5).box(L * .3 + e, hi + 1.2, .02, .96, 2.15, .08).set('#9a9688', .4, .7).box(L * .3 + e * .3, hi + 1.15, .08, .04, .18, .04); } G.set('#8d867a', .85).box(L * .3, hi + 2.36, .02, 2.2, .16, .12); for (const x of [.62, .84]) G.set('#4a4f4c', .6, .3, 0, 17).box(L * x, hi + 1.75, .02, 1.1, .9, .06); } else { G.set('#4a4f4c', .6, .3, 0, 17).box(L / 2, hi + 1.95, .02, 1.6, .8, .06); } }));
  G.set('#55524c', .95, 0, 0, 15); const [a, b, c, d] = HOUSE.map(p => [p[0], top - .25, p[1]]); G.quad(a, b, c, d); G.set('#8f918c', .6, .4, 0, 5).box(177.6, top + .1, -187.7, 1, .7, 1.2, 0, .42, 0);
}
export function gayStreet(W, add) {
  const G = new Geo(), r = rng(41), g = t => W.walkAt(...at(t, -1)); G.push(O[0], 0, O[1], 0, Math.atan2(-U[1], U[0])); wing(G, r, g(9)); cinema(G, r, g(26)); terracotta(G, r, g(45)); redfront(G, r, g(56)); ivory(G, r, g(63.5));
  const signs = streetSigns(G); G.pop();
  for (const [x, z] of [[224.03, -202.09], [228.81, -191.32]]) pylon(G, r, x, z, W.groundAt(x, z)); pumpHouse(G, r, W); const m = add(G, 0, 0, 0); m.name = 'gay_street_fronts'; m.material = lit(); m.add(...signs);
}
