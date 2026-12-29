// The building site south of West Depot as it stood in December 2026: two
// tower cranes, water-filled barriers, bannered fence, drill rig and plant.
// This is temporary. Remove depotSite() from landmarks.js, with the walls
// from depotSiteWalk(), when the flats are finished. Crane positions are
// triangulated from the owner's December 28 photographs. Plant inside the
// fence is placed from a single view and is approximate.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';

const ORANGE = '#c2441c', RED = '#8e1f22', BLUE = '#1c2f63', YELLOW = '#c39320';
// Outer edge of the closure: along Depot, round the corner and down
// Central to the gate, then on to the railroad.
export const LINES = { depot: [[20, -899.2], [130.5, -987.2]], corner: [[131, -987.4], [142.4, -988.8]], central: [[143.2, -988.2], [161.4, -967.5]], tracks: [[165.3, -962.6], [172.6, -953.4]] };
export const CRANES = [{ at: [125, -947.5], slew: 59.6, aim: [-.45, .895], jib: 36.5 }, { at: [66.5, -900], slew: 58.6, aim: [-.975, .225], jib: 38 }];
const GATE = [LINES.central[1], LINES.tracks[0]];
const steel = (g, c = '#8d9092') => g.set(c, .45, .6);
const facing = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const along = ([a, b], d) => { const t = d / length(a, b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

// Low sloping sides, upright top and two fork slots through each section.
function barrier(g, r) {
  const L = 1.82, side = [[-.3, 0], [.3, 0], [.3, .13], [.13, .5], [.11, 1], [-.11, 1], [-.13, .5], [-.3, .13]];
  g.set(shade(ORANGE, .88 + r() * .24), .62); g.push(-L / 2, 0, 0, 0, Math.PI / 2); solid(g, poly(side), 0, L); g.pop();
  g.set('#4a1c10', .8); for (const e of [-1, 1]) for (const x of [-.4, .4]) g.box(x, .68, e * .122, .34, .1, .012);
  g.set(shade(ORANGE, .72), .7); for (const e of [-1, 1]) { g.box(0, .22, e * .262, .46, .16, .05); for (const x of [-.78, .78]) g.box(x, .52, e * .15, .06, .86, .05); }
  g.set(ORANGE, .62).cyl(L / 2 + .02, .5, 0, .06, .94, 8);
}
function panel(g, L, h, wire) {
  steel(g); for (const x of [0, L]) g.cyl(x, h / 2, 0, .022, h, 6); for (const y of [.08, h - .03]) g.cyl(L / 2, y, 0, .02, L, 6, 1, 0, 0, Math.PI / 2);
  if (!wire) return; steel(g, '#7d8183'); const s = .16;
  for (let c = -h; c < L; c += s) { const p = Math.max(0, c), q = Math.min(L, c + h); if (q - p > .02) g.bar([p, p - c, 0], [q, q - c, 0], .0035, 3, 1, true).bar([L - p, p - c, 0], [L - q, q - c, 0], .0035, 3, 1, true); }
}

function closure(g, W, faces) {
  const r = rng(1228);
  for (const [name, line] of Object.entries(LINES)) {
    const [a, b] = line, L = length(a, b), turn = facing(a, b), n = Math.floor(L / 1.88);
    for (let i = 0; i < n; i++) { const [x, z] = along(line, (i + .5) * L / n); g.push(x, W.walkAt(x, z), z, 0, turn + (r() - .5) * .03); barrier(g, r); g.pop(); }
    const m = Math.round(L / 3.05), w = L / m;
    for (let i = 0; i < m; i++) {
      const [x, z] = along(line, i * w), back = .62, y = W.walkAt(x, z), k = i * w, banner = name === 'depot' ? !(k < 33 || k > 69 && k < 75 || k > 102 && k < 107 || k > 134) : name === 'central' ? false : k > 2.5 && k < 12;
      const inward = [Math.sin(turn) * -back, Math.cos(turn) * -back], s = name === 'depot' ? -1 : 1;
      g.push(x - inward[0] * s * 1, y + .02, z - inward[1] * s * 1, 0, turn); panel(g, w, 2.45, !banner); g.pop();
      if (banner) faces.push([name, i, w, line, inward, s, turn]);
    }
  }
  // Gate leaves stand open, folded back against the banners.
  for (const [p, t] of [[GATE[0], 2.5], [GATE[1], .6]]) { g.push(p[0], W.walkAt(...p), p[1], 0, t); panel(g, 3.2, 2.4, true); g.pop(); }
}

function crane(g, W, { at: [x, z], slew, aim, jib }) {
  const y = W.groundAt(x, z), red = (k = 1) => g.set(shade(RED, k), .55, .15), turn = Math.atan2(-aim[1], aim[0]);
  g.set('#8b877e', .9, 0, 0, 15).box(x, y + .35, z, 6.2, .9, 6.2);
  red(); g.truss(y + .7, slew - 1.2, 1.55, 1.55, 4, Math.round((slew - y) / 2.95), .085, x, z, Math.PI / 4 + turn);
  // Ladder flights with a grated landing every other bay.
  for (let h = y + 6, i = 0; h < slew - 3; h += 5.9, i++) { steel(g, '#75797b').box(x + .25, h, z, 1.7, .05, 1); for (const e of [-.18, .18]) g.bar([x - .5 + e, h - 5.7, z + (i % 2 ? .5 : -.5)], [x - .3 + e, h, z + (i % 2 ? -.4 : .4)], .02, 4); }
  g.push(x, slew, z, 0, turn);
  red(.9).cyl(0, -.7, 0, 1.3, 1, 14, 1.1).box(0, .1, 0, 2.5, .8, 2.3); red().box(.1, 1.3, 0, 1.5, 2, 1.3);
  g.bar([-1.2, .5, -.8], [.5, 5.4, 0], .16, 4).bar([-1.2, .5, .8], [.5, 5.4, 0], .16, 4).bar([1.3, 2.4, -.6], [.5, 5.4, 0], .14, 4).bar([1.3, 2.4, .6], [.5, 5.4, 0], .14, 4);
  // Cab under the jib on the near side.
  g.set('#d3d5d2', .5, .1).box(1.5, .75, 1.75, 1.9, 2.1, 1.3); g.set('#1b262b', .08, .6).box(2.12, .85, 1.75, .8, 1.7, 1.34).box(1.5, .95, 2.42, 1.4, 1.2, .02);
  steel(g, '#5e6163').box(-.6, .15, -1.9, 2.6, .1, 1.3).box(-.6, 1.1, -2.5, 2.6, .05, .05);
  // Triangular jib: two lower chords, one above, and zigzag webs.
  const bays = Math.round(jib / 1.9), u = i => 1.2 + (jib - 1.2) * i / bays, H = i => i > bays - 2 ? .7 : 1.75;
  red(); for (const e of [-.62, .62]) g.bar([1.2, 2.2, e], [jib, 2.2, e], .09, 4); g.bar([1.2, 4.6, 0], [u(2), 3.95, 0], .1, 4).bar([u(2), 3.95, 0], [jib - 1.6, 3.95, 0], .09, 4).bar([jib - 1.6, 3.95, 0], [jib, 2.9, 0], .08, 4);
  for (let i = 0; i < bays; i++) { const m = (u(i) + u(i + 1)) / 2; for (const e of [-.62, .62]) g.bar([u(i), 2.2, e], [m, 2.2 + H(i), 0], .045, 4, 1, true).bar([m, 2.2 + H(i), 0], [u(i + 1), 2.2, e], .045, 4, 1, true); g.bar([u(i), 2.2, i % 2 ? .62 : -.62], [u(i + 1), 2.2, i % 2 ? -.62 : .62], .035, 4, 1, true); }
  for (const p of [jib * .42, jib * .54]) red(.85).box(p, 3.2, .36, 2.5, 1.25, .04);
  // Counter-jib, winch and slab weights.
  red(); for (const e of [-.75, .75]) g.bar([-1, 2.2, e], [-14.2, 2.2, e], .16, 4); g.bar([.5, 5.4, 0], [-8, 3.5, 0], .13, 4).bar([-8, 3.5, 0], [-13.6, 3.4, 0], .13, 4).box(-11.6, 2.9, 0, 4.4, 1.3, 1.3);
  red(.95).box(-11.7, .75, 0, 3.1, 2.9, 1.1); steel(g, '#6f7375').box(-6, 2.32, 0, 9, .06, 1.6); for (const e of [-.85, .85]) for (const h of [2.85, 3.35]) g.box(-6, h, e, 9, .04, .04);
  g.set('#3c4042', .6, .3).cyl(-4.4, 2.8, 0, .42, 1.1, 12, 1, Math.PI / 2);
  // Trolley, falls and hook block.
  const t = jib * .93; red().box(t, 1.95, 0, 1.4, .3, 1.5); g.set('#26282a', .6); for (const e of [-.35, .35]) g.bar([t + e, 1.8, 0], [t + e, -13.2, 0], .018, 4); red().box(t, -13.6, 0, .95, .9, .35); g.set('#26282a', .6).tor(t, -14.3, 0, .16, .05, 5, 10, 0).bar([t, -14.4, 0], [t, -21.6, 0], .03, 4);
  g.pop();
  return { x, z, y: slew, turn };
}

function digger(g, x, y, z, turn, s = 1, lift = .3) {
  g.push(x, y, z, 0, turn, 0, s); g.set('#25272a', .85, .1); for (const e of [-1, 1]) { g.box(0, .42, e * 1.05, 3.4, .74, .55); for (const c of [-1.7, 1.7]) g.cyl(c, .42, e * 1.05, .37, .55, 12, 1, Math.PI / 2); }
  g.set(YELLOW, .5, .1).box(-.5, 1.6, 0, 2.6, 1, 2.3).box(-1.6, 1.75, 0, .7, 1.2, 2.3); g.set('#17191b', .6).box(-.2, .98, 0, 1.6, .3, 1.6); g.set('#1d272c', .1, .5).box(.55, 2.2, .68, 1.4, 1.5, .9); g.set(YELLOW, .5, .1).box(.5, 3, .68, 1.5, .1, .95);
  const a = [.7, 1.9, -.35], b = [3.3, 4.2 + lift, -.35], c = [5.1, 1.9 + lift, -.35]; g.bar(a, b, .22, 4).bar(b, c, .17, 4); steel(g).bar([1, 1.7, -.35], [2.4, 3.4 + lift, -.35], .07, 6); g.set('#3b3630', .8).box(5.1, 1.5 + lift, -.35, .8, .8, .95, 0, 0, .4); g.pop();
}
function rig(g, x, y, z, turn) {
  g.push(x, y, z, 0, turn); g.set('#25272a', .85, .1); for (const e of [-1, 1]) g.box(0, .5, e * 1.5, 5, .95, .8); g.set('#24457e', .5, .1).box(-.7, 1.9, 0, 5.4, 1.8, 2.9); g.set('#1d272c', .1, .5).box(1.6, 2.6, 1, 1.4, 1.7, 1);
  g.set(YELLOW, .5, .1).box(3, 10.8, 0, .85, 20, .85); g.set(shade(YELLOW, .8), .55, .1).box(3.6, 9.3, 0, .35, 17, .4); g.truss(2.4, 18.6, .5, .5, 4, 9, .035, 2.1, 0); g.set('#2f3336', .7, .2).box(3.2, 21, 0, 1.7, .5, .7).cyl(3.9, 9, 0, .3, 12, 10).bar([.4, 3, 0], [2.7, 10, 0], .13, 6); g.pop();
}

function plant(g, W) {
  const r = rng(77), Y = (x, z) => W.groundAt(x, z), A = -facing([90.2, -962.4], [126.8, -991.6]);
  // Dirt spoil by the gate, drill rig behind it, excavators beyond.
  const heap = (x, z, R, h, c) => { const y = Y(x, z) - .1, n = 16, m = 5, P = (i, j) => { const a = i / n * Math.PI * 2, k = j / m, w = R * k * (.88 + .24 * Math.sin(a * 3 + x) * k); return [x + Math.cos(a) * w * 1.25, y + h * (1 - k) ** 1.25 * (.94 + .12 * Math.sin(i * 5.1 + j)), z + Math.sin(a) * w]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.set(shade(c, .82 + r() * .3), .98, 0, 0, 36).quad(P(i, j + 1), P(i, j), P(i + 1, j), P(i + 1, j + 1)); } };
  heap(133, -937, 5.4, 3, '#6d4a2e'); heap(98, -922, 4, 1.7, '#75563a'); heap(49, -885, 3.4, 1.4, '#77593e');
  rig(g, 122, Y(122, -914), -914, 2.4); digger(g, 138.5, Y(138.5, -951.5), -951.5, 1.1, 1.05, .6); digger(g, 128, Y(128, -921), -921, -2.6); digger(g, 73, Y(73, -906), -906, 2.9, 1, .1); digger(g, 104, Y(104, -938), -938, .4, .8);
  // Two rental generators and tool boxes just inside the Central fence.
  for (const [x, z, a, c] of [[150.6, -939.6, .93, YELLOW], [146.4, -936, .93, YELLOW], [55, -898, A, '#1f7a5a']]) { const y = Y(x, z); g.push(x, y, z, 0, a); g.set('#222427', .8).box(0, .3, 0, 4.6, .25, 1.6); g.set(c, .5, .1).box(-.5, 1.5, 0, 3.6, 2.1, 1.75); g.set('#2a2c2e', .7, .2).box(1.7, 1.4, 0, .9, 1.9, 1.7).cyl(-1.5, 2.75, .3, .09, .5, 8); g.set('#1d1f21', .8); for (let i = 0; i < 6; i++) g.box(-1.6 + i * .16, 1.5, .885, .05, 1.4, .012); g.pop(); }
  for (const [x, z, a, c, l] of [[112, -966, A, '#9b978b', 6], [136.8, -962.5, .93, '#7d7f7c', 3], [58, -912, A, '#8a6a43', 6]]) { const y = Y(x, z); g.push(x, y, z, 0, a); g.set(c, .7, .2).box(0, 1.35, 0, l, 2.6, 2.4); for (let i = 0; i < l * 3; i++) g.set(shade(c, i % 2 ? .84 : 1.05), .7, .2).box(-l / 2 + (i + .5) / 3, 1.35, 1.215, .16, 2.4, .03).box(-l / 2 + (i + .5) / 3, 1.35, -1.215, .16, 2.4, .03); g.pop(); }
  // Cream settling tank on legs, seen over the banners from Depot.
  { const x = 122, z = -961, y = Y(x, z); g.push(x, y, z, 0, .93); steel(g, '#8a877c'); for (const a of [-2.7, 2.7]) for (const b of [-1.2, 1.2]) g.box(a, 1.6, b, .2, 3.2, .2); g.set('#b8b196', .6, .15).box(0, 4.7, 0, 7.4, 1.7, 2.9); g.quad([-3.7, 3.85, 1.45], [3.7, 3.85, 1.45], [2.2, 2.6, .5], [-2.2, 2.6, .5]).quad([-3.7, 3.85, -1.45], [3.7, 3.85, -1.45], [2.2, 2.6, -.5], [-2.2, 2.6, -.5]).box(0, 5.7, 0, 7, .3, 2.5); g.pop(); }
  // Rebar cages and stacked timber.
  for (const [x, z] of [[82, -941], [86.5, -938]]) { const y = Y(x, z); g.push(x, y + .75, z, 0, A); g.set('#5d3a2a', .85, .3); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.bar([-3, Math.sin(a) * .7, Math.cos(a) * .7], [3, Math.sin(a) * .7, Math.cos(a) * .7], .02, 4); } for (let i = 0; i < 11; i++) g.tor(-3 + i * .6, 0, 0, .7, .014, 4, 14, 0, Math.PI / 2, 0); g.pop(); }
  for (let i = 0; i < 14; i++) g.set(shade('#a8885a', .8 + r() * .4), .9, 0, 0, 3).box(78, Y(78, -929) + .1 + (i / 5 | 0) * .13, -929 + (i % 5) * .32, 4.8, .11, .29);
}

// Bare earth inside the fence and the gravel haul road from the gate, laid
// square to Depot between the fence and the railroad's ballast.
function earth(g, W) {
  const [a, b] = LINES.depot, L = length(a, b), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, r = rng(36), P = (u, v) => { const x = a[0] + dx * u - dz * v, z = a[1] + dz * u + dx * v; return [x, W.groundAt(x, z) + .1, z]; };
  const rows = [2.2, 4.8, 7.4, 10, 12.6, 15.2, 17.8, 20.4, 23, 25.6, 28.2, 30.6, 33, 35.4, 37.8, 40.2, 42.6, 45.8], n = 48, u0 = 26, u1 = 151;
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * i / n, w = u0 + (u1 - u0) * (i + 1) / n, road = rows[j] >= 33 && rows[j] < 42;
    if (road) g.set(shade('#8a8782', .9 + r() * .18), .97, 0, 0, 35); else g.set(shade('#6f5a45', .88 + r() * .22), .98, 0, 0, 36);
    g.quad(P(u, rows[j + 1]), P(w, rows[j + 1]), P(w, rows[j]), P(u, rows[j]));
  }
}

export function depotSite(W, add) {
  const g = new Geo(), faces = []; earth(g, W); closure(g, W, faces); plant(g, W);
  const site = add(g, 0, 0, 0); site.name = 'depot_building_site'; site.material = lit();
  const cloth = paintSign(1320, 440, BLUE, p => { p.save(); p.translate(300, 0); p.strokeStyle = '#16264f'; p.lineWidth = 9; for (let i = -2; i < 7; i++) { p.globalAlpha = .55; p.beginPath(); p.moveTo(70 + i * 150, 0); p.bezierCurveTo(40 + i * 150, 140, 120 + i * 140, 300, 60 + i * 150, 440); p.stroke(); } p.globalAlpha = 1;
    p.fillStyle = '#dfe3ea'; p.font = '188px Georgia, "Times New Roman", serif'; p.fillText('A', 314, 160); p.fillText('H', 418, 160); p.strokeStyle = BLUE; p.lineWidth = 15; p.beginPath(); p.moveTo(240, 196); p.bezierCurveTo(320, 150, 390, 220, 496, 166); p.stroke(); p.strokeStyle = '#dfe3ea'; p.lineWidth = 7; p.beginPath(); p.moveTo(240, 198); p.bezierCurveTo(320, 152, 390, 222, 496, 168); p.stroke();
    p.font = '31px Georgia, serif'; p.fillText('CONSTRUCTION COMPANY', 360, 278, 400); p.font = '21px sans-serif'; p.fillText('BALTIMORE  ·  VIRGINIA BEACH', 360, 322, 330); p.restore(); }, 0);
  // One printed cloth covers two panels where it can. All share a mesh.
  const p = [], n = [], uv = [], q = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  for (let j = 0; j < faces.length; j++) {
    const [name, i, w0, line, inward, s, turn] = faces[j], two = faces[j + 1]?.[0] === name && faces[j + 1][1] === i + 1; if (two) j++;
    const w = w0 * (two ? 2 : 1) - .02, out = turn + (name === 'depot' ? Math.PI : 0), c = along(line, i * w0 + w / 2), y = W.walkAt(...c) + 1.38, normal = [Math.sin(out), 0, Math.cos(out)];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { q.set((u - .5) * w, (v - .5) * 1.95, .035).applyAxisAngle(up, out); p.push(c[0] - inward[0] * s + q.x, y + q.y, c[1] - inward[1] * s + q.z); n.push(...normal); uv.push(two ? u : .23 + u * .5, v); }
  }
  const sheet = new T.BufferGeometry(); for (const [k, d, m] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) sheet.setAttribute(k, new T.Float32BufferAttribute(d, m));
  const banners = new T.Mesh(sheet, cloth); banners.name = 'depot_site_banners'; banners.receiveShadow = true; site.add(banners);
  CRANES.forEach((c, i) => { const k = new Geo(); crane(k, W, c); const m = add(k, 0, 0, 0); m.name = 'depot_tower_crane_' + (i + 1); m.material = lit(); });
}
// Trees that stood in the old parking lot, felled for the building.
export const siteCleared = (x, z) => { const [a, b] = LINES.depot, L = length(a, b), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, u = (x - a[0]) * dx + (z - a[1]) * dz, v = -(x - a[0]) * dz + (z - a[1]) * dx; return u > 59 && u < 157 && v > 1 && v < 62 || u > 26 && u < 157 && v > 11 && v < 62; };
export function depotSiteWalk() { return [[], Object.values(LINES).map(([a, b]) => [...a, ...b, 26, 2.5])]; }
