// What stands and lies on Central at the tracks: bent street lamps with light
// strings, signs, hydrant, white posts, dumpster, the wooden fence along the
// drive, the drive itself with its stones and puddles, and the spare rails.
// Read off the owner's December 28, 2026 photographs IMG_8371 to 8375, 8407
// and 8409. Stones, cracks and stains are drawn at random in the right places.
import { Geo, rng } from './common.js';
import { lamplitPaving, shade } from './crossover.js';
import { up } from './church.js';
import { hydrant } from './fixtures.js';
import { cornerPoint as A, EAST_CURB as EAST, slab, surface, WEST_CURB as WEST } from './depotPlan.js';
import { cokePoles } from './cokeBuilding.js';
import { tracksPoles } from './tracksPoles.js';
import { drive, FENCE, HYDRANT, LAMPS, POSTS, SIDE_LENGTH } from './tracksPlan.js';

const TURN = 38.2 * Math.PI / 180, STREET = Math.atan(.4076), IRON = '#17181a', pi = Math.PI;
const top = (W, x, z) => slab(W, x, z) ?? W.groundAt(x, z) + (surface(x, z) ?? .02);

// Bent lamp with a caged globe. Local x points where the crook leans: over
// the walk, away from the street.
export function bentLamp(g, x, y, z, turn) {
  const iron = () => g.set(IRON, .5, .4), crook = t => [.3 * (1 - Math.cos(t)), 4.02 + .5 * Math.sin(t), 0]; g.push(x, y, z, 0, turn);
  iron().lathe([[.2, -.04], [.2, .07], [.13, .1], [.12, .3], [.075, .38], [.066, 3.95], [.075, 4], [.07, 4.06], [.03, 4.1]], 14); for (let j = 0; j < 20; j++) g.bar(crook(j * pi / 20), crook((j + 1) * pi / 20), .033, 6, 1, true); g.box(-.26, 3.92, 0, .5, .035, .035).cyl(0, 3.6, 0, .078, .06, 12);
  iron().cyl(.6, 3.88, 0, .055, .3, 10).cyl(.6, 3.68, 0, .22, .1, 16, .4).cyl(.6, 3.615, 0, .225, .025, 16); g.set('#e9d9b0', .35, .1, -30).sph(.6, 3.46, 0, .115, 12, 8, 1.35); iron(); for (const [h, r] of [[3.55, .155], [3.42, .15], [3.31, .11]]) g.tor(.6, h, 0, r, .009, 4, 16); for (let k = 0; k < 6; k++) { const a = k * pi / 3, q = [[.17, 3.6], [.155, 3.42], [.1, 3.29], [.02, 3.24]].map(([r, h]) => [.6 + Math.cos(a) * r, h, Math.sin(a) * r]); for (let i = 0; i < 3; i++) g.bar(q[i], q[i + 1], .007, 4, 1, true); }
  // Light string wound up the post, over the crook and down to the globe.
  g.set('#e4e3dc', .5, 0, -7); const cord = t => { const a = 62 * t; if (t < .72) { const h = .32 + t / .72 * 3.7; return [.084 * Math.sin(a), h, .084 * Math.cos(a)]; } const k = (t - .72) / .28 * pi, [u, v] = crook(k); return [u + .06 * Math.cos(k) * Math.sin(a * 1.5), v - .06 * Math.sin(k) * Math.sin(a * 1.5), .06 * Math.cos(a * 1.5)]; }; for (let j = 0; j < 190; j++) g.bar(cord(j / 190), cord((j + 1) / 190), .0095, 4, 1, true); g.pop();
}

function lamps(g, W) {
  for (const [s, t] of LAMPS) { const [x, z] = A(s, t); bentLamp(g, x, top(W, x, z), z, TURN - STREET + (s < (EAST(t) + WEST(t)) / 2 ? pi : 0)); }
  { const [x, z] = A(...HYDRANT); g.push(x, top(W, x, z), z, 0, TURN, 0, .88); hydrant(g, 0, 0, 0); g.pop(); }
  // White plastic posts on bolted bars in the hatched corner.
  for (const [s, t] of POSTS) { const [x, z] = A(s, t), y = top(W, x, z); g.push(x, y, z, 0, TURN); g.set('#c9cac4', .7, 0, 0, 42).box(0, .03, 0, 1.55, .05, .14, 0, .28).cyl(0, .5, 0, .045, .95, 10); g.set('#8d9294', .5, .2).cyl(0, .8, 0, .047, .07, 10).cyl(0, .66, 0, .047, .07, 10); g.pop(); }
  // The railroad's sign on a steel post, and the split stake beside it.
  { const [x, z] = A(-28.45, 66.9), y = W.groundAt(x, z); g.set('#8f9392', .5, .5).box(x, y + 1.2, z, .05, 2.5, .035, 0, TURN); const [a, b] = A(-27.95, 67.02), h = W.groundAt(a, b); g.set('#8c867a', .95, 0, 0, 3).bar([a, h - .1, b], [a - .1, h + 1.85, b], .075, 4).bar([a + .1, h - .1, b + .05], [a + .02, h + 1.35, b + .06], .04, 4); }
}

// Four boards on timber posts along the drive.
function fence(g, W) {
  const { t, from, step, count } = FENCE, at = i => { const s = from - i * step, [x, z] = A(s, t + i * .028); return [x, W.groundAt(x, z), z]; }, r = rng(8372);
  for (let i = 0; i < count; i++) {
    const p = at(i), q = at(i + 1); g.set(shade('#443a31', .85 + r() * .3), .95, 0, 0, 3).box(p[0], p[1] + .58, p[2], .15, 1.4, .15, 0, TURN).set('#5f554a', .95).box(p[0], p[1] + 1.285, p[2], .145, .01, .145, 0, TURN); if (i + 1 === count) continue;
    const L = Math.hypot(q[0] - p[0], q[2] - p[2]), turn = Math.atan2(p[2] - q[2], q[0] - p[0]), side = [Math.sin(TURN) * .095, Math.cos(TURN) * .095]; for (const h of [.3, .6, .88, 1.15]) g.set(shade('#574c41', .8 + r() * .4), .95, 0, 0, 3).box((p[0] + q[0]) / 2 + side[0], (p[1] + q[1]) / 2 + h, (p[2] + q[2]) / 2 + side[1], L + .06, .145, .038, 0, turn, Math.atan2(q[1] - p[1], L));
  }
}

function dumpster(g, W) {
  const [x, z] = A(-15.2, 76.55), y = top(W, x, z); g.push(x, y, z, 0, TURN + pi / 2 - STREET); const blue = '#1c3560';
  g.set('#15161a', .8); for (const [a, b] of [[-.75, -.38], [-.75, .38], [.75, -.38], [.75, .38]]) g.cyl(a, .09, b, .08, .06, 10, 1, pi / 2); g.set(blue, .55, .25).box(0, .8, 0, 1.8, 1.3, .92).box(0, .2, 0, 1.86, .07, .98).box(0, 1.42, 0, 1.88, .1, 1).box(-.55, .62, .5, .08, .5, .16).box(.55, .62, .5, .08, .5, .16);
  g.set('#17191c', .7); for (let i = 0; i < 8; i++) g.box(-.82 + i * .235, 1.53, 0, .2, .07, 1.02, -.03); g.box(.98, .74, .15, .16, .42, .5);
  g.set('#8b8e90', .6).box(.915, .78, -.1, .012, .82, .6).set('#17181a', .6).box(.922, .42, -.1, .01, .1, .6); g.set('#4c4f50', .8); for (let i = 0; i < 16; i++) g.box(.923, .52 + (i * 37 % 16) * .036, -.38 + (i * 23 % 13) * .045, .008, .05, .09); g.set('#d5d8d6', .6); for (let i = 0; i < 6; i++) g.box(.922, 1.3, -.4 + i * .1, .01, .11, .06); g.set('#2f74b8', .6); for (let i = 0; i < 9; i++) g.box(-.2 + (i % 3) * .1, .5 + i * .09, .466, .1, .02, .01, 0, 0, (i % 4) - 1.2); g.pop();
}

// Between the wall of the Melting Pot and the fence: old asphalt that wears
// away to stones, puddles, and weeds along the wall.
function driveway(g, W) {
  const r = rng(8409), P = (s, t, h) => { const [x, z] = A(s, t); return [x, W.groundAt(x, z) + h, z]; }, wall = s => 75.75 + (-27.55 - s) * .1011, edge = s => 70.45 + (-32.7 - s) * .012, n = 30, m = 5, far = -76;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const s0 = -27.4 + (far + 27.4) * i / n, s1 = -27.4 + (far + 27.4) * (i + 1) / n, T = (s, k) => { const lo = s > -32.7 ? 70.2 : edge(s), hi = Math.min(wall(s), 79.6); return lo + (hi - lo) * k; }, stone = j === 0 || j === m - 1 || r() < .12; g.set(shade(stone ? '#77736a' : '#696763', .9 + r() * .2), .97, 0, 0, stone ? 45 : 46); up(g, P(s0, T(s0, j / m), .035), P(s1, T(s1, j / m), .035), P(s1, T(s1, (j + 1) / m), .035), P(s0, T(s0, (j + 1) / m), .035)); }
  // Stones from the fence down to the tracks, over the mapped ground.
  for (let i = 0; i < 30; i++) for (let j = 0; j < 4; j++) { const s0 = -26.6 - i * 1.6, s1 = s0 - 1.6, T = (s, k) => { const lo = Math.max(65.2, 69.2 - (-25.4 - s) * .9), hi = s > -32.7 ? 70.6 : edge(s); return lo + (hi - lo) * k; }; g.set(shade('#8b8a86', .88 + r() * .2), .98, 0, 0, 45); up(g, P(s0, T(s0, j / 4), .045), P(s1, T(s1, j / 4), .045), P(s1, T(s1, (j + 1) / 4), .045), P(s0, T(s0, (j + 1) / 4), .045)); }
  const pebble = (s, t, c, q) => { const [x, y, z] = P(s, t, .05), a = r() * 6.3, u = Math.cos(a) * q, v = Math.sin(a) * q, k = [x + (r() - .5) * q, y + q * .85, z], b = [[u, v], [-v, u * 1.2], [-u, -v], [v * 1.1, -u]].map(([e, f]) => [x + e, y - .02, z + f]); g.set(shade(c, .5 + r() * .8), .96); for (let i = 0; i < 4; i++) g.tri(b[i], b[(i + 1) % 4], k).tri(b[(i + 1) % 4], b[i], k); };
  for (let i = 0; i < 2600; i++) { const s = -26.5 - 22 * r() ** 1.3, low = r() < .62; pebble(s, low ? 66 + r() * 4.6 : wall(s) - .1 - r() ** 2 * 1.4, '#85827c', .018 + r() * r() * .05); }
  // Pale stones between the tracks and the mural catch the light from afar.
  for (let i = 0; i < 3200; i++) pebble(-9 + r() * 25, 64.6 + r() * 11.5, i % 3 ? '#b0ada5' : '#6b6863', .02 + r() * r() * .032);
  // Leaves and dry weeds along the wall and round the fence posts.
  for (let i = 0; i < 700; i++) { const v = r() * SIDE_LENGTH, o = .08 + r() ** 2 * 1.1, [x, z] = drive(v, o), y = W.groundAt(x, z) + .06, a = r() * 6.3; if (underCar(x, z)) continue; if (i % 3) { const q = .03 + r() * .03, p = [x + Math.cos(a) * q, y, z + Math.sin(a) * q], k = [x - Math.sin(a) * q, y + .015, z + Math.cos(a) * q]; g.set(shade('#6d5236', .6 + r() * .7), .97).tri([x, y + .02 * r(), z], p, k).tri([x, y, z], k, p); } else { const h = .06 + r() * .16; g.set(shade('#6f6a45', .7 + r() * .6), .96).tri([x - .02, y - .03, z], [x + .02, y - .03, z], [x + Math.cos(a) * .06, y + h, z + Math.sin(a) * .06]).tri([x + .02, y - .03, z], [x - .02, y - .03, z], [x + Math.cos(a) * .06, y + h, z + Math.sin(a) * .06]); } }
  for (let i = 0; i < 900; i++) { const s = -32.4 - r() * 40, [x, y, z] = P(s, 70 + (r() - .5) * 1.5, .04), a = r() * 6.3, h = .08 + r() * .22; g.set(shade('#8b7d54', .65 + r() * .6), .96).tri([x - .015, y, z], [x + .015, y, z], [x + Math.cos(a) * .1, y + h, z + Math.sin(a) * .1]).tri([x + .015, y, z], [x - .015, y, z], [x + Math.cos(a) * .1, y + h, z + Math.sin(a) * .1]); }
  // Puddles in the low spots.
  for (const [s, t, a, b] of [[-33.9, 71.5, .75, .3], [-41.6, 73.3, 1.1, .35], [-44.6, 72.6, .8, .28], [-38, 72.2, .4, .2]]) { const ring = Array.from({ length: 16 }, (_, i) => { const e = i * pi / 8, k = .9 + .14 * Math.sin(i * .8 + s); return P(s + Math.cos(e) * a * k, t + Math.sin(e) * b * k, .046); }), c = P(s, t, .046); g.set('#2f2d29', .3, 0); ring.forEach((p, i) => up(g, c, p, ring[(i + 1) % 16])); }
  // Two spare rails, their ties and plates beside the track.
  for (const [s0, s1, t, dt] of [[-40.5, -58, 66.9, .6], [-43, -61, 67.7, .5]]) { const a = P(s0, t, .2), b = P(s1, t + dt, .2); g.set('#3e2c23', .85, .35).bar(a, b, .05, 4); g.set('#4a3529', .8, .4).bar([a[0], a[1] + .07, a[2]], [b[0], b[1] + .07, b[2]], .035, 4); } for (let i = 0; i < 9; i++) { const p = P(-41 - i * 2, 67.4, .1); g.set(shade('#4a3d33', .8 + r() * .4), .96, 0, 0, 3).box(p[0], p[1], p[2], .22, .15, 2.1, 0, TURN + (r() - .5) * .5); }
}

// Cracks, dark patches, iron covers and joints on Central and its walks.
function worn(g, W) {
  const r = rng(8373), y = (x, z) => top(W, x, z) + .012, line = (pts, w, c) => { g.set(c, .97); for (let i = 1; i < pts.length; i++) { const a = A(...pts[i - 1]), b = A(...pts[i]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .28)); for (let k = 0; k < n; k++) { const jog = v => v === 0 || v === n ? 0 : (Math.sin(v * 7.3 + i) + Math.sin(v * 2.1 + i * 3)) * .022, q = v => [a[0] + (b[0] - a[0]) * v / n + jog(v), a[1] + (b[1] - a[1]) * v / n - jog(v)], p = q(k), e = q(k + 1), nx = -(e[1] - p[1]) / L * n * w / 2, nz = (e[0] - p[0]) / L * n * w / 2; up(g, [p[0] + nx, y(...p), p[1] + nz], [e[0] + nx, y(...e), e[1] + nz], [e[0] - nx, y(...e), e[1] - nz], [p[0] - nx, y(...p), p[1] - nz]); } } };
  // One long seam runs down the middle of the southbound lane.
  line([[-20.33, 81.83], [-20.6, 82.4], [-20.95, 83.2], [-21.42, 84.2], [-21.86, 85.47], [-22.9, 87.8], [-24, 90.1], [-25.08, 92.52], [-26.6, 95.7]], .015, '#3a3a3a'); line([[-18.6, 56.25], [-15, 56.15], [-12, 56.2], [-9.6, 56]], .02, '#4a4a48'); line([[-14.16, 71.16], [-14.44, 71.09], [-14.74, 71.01], [-15.2, 71.16], [-15.58, 70.95]], .014, '#3a3a3a'); line([[-15.04, 70.52], [-15.15, 70.16], [-15.24, 69.93], [-15.6, 69.5]], .013, '#3a3a3a'); line([[-20.76, 82.78], [-21.04, 82.69], [-21.51, 82.55]], .014, '#3a3a3a'); line([[-21.04, 82.69], [-21.12, 82.96]], .01, '#3a3a3a');
  for (let i = 0; i < 70; i++) { let t = 71 + r() * 40, s = (EAST(t) + WEST(t)) / 2 + (r() - .5) * 7.4, a = r() * 6.3; const pts = [[s, t]]; for (let k = 0; k < 2 + r() * 4; k++) { a += (r() - .5) * 1.4; s += Math.cos(a) * .7; t += Math.sin(a) * .7; if (s > EAST(t) - .3 || s < WEST(t) + .3) break; pts.push([s, t]); } if (pts.length > 1) line(pts, .005 + r() * .006, '#454544'); }
  for (const [s, t, w, d, k] of [[-21.5, 80.2, 3.6, 2.6, 0], [-20.6, 77.6, 2.4, 1.6, 1]]) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const [x, z] = A(s + a * w / 2 - b * d * .19, t + b * d / 2); return [x, y(x, z) - .004, z]; }); g.set(k ? '#666563' : '#7d7b78', .97, 0, 0, 46); up(g, ...c); }
  for (const [s, t, k] of [[-15.37, 73.2, .42], [-24.7, 90, .4]]) { const [x, z] = A(s, t), c = [x, y(x, z), z], ring = Array.from({ length: 14 }, (_, i) => { const a = i * pi / 7, q = k * (.65 + .4 * Math.abs(Math.sin(i * 1.9 + s))), u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; return [u, y(u, v), v]; }); g.set('#565552', .97, 0, 0, 46); ring.forEach((p, i) => up(g, c, p, ring[(i + 1) % 14])); }
  // Saw cuts across the walks, and lids in the east one.
  for (let t = 78; t < 112; t += 1.55) line([[EAST(t) + .22, t], [t > 82.9 && t < 91 || t > 95.3 && t < 103.6 ? -18.05 - .385 * (t - 84.86) : EAST(t) + 2.2, t + .35]], .016, '#4d4c47'); for (let t = 79; t < 106; t += 1.5) line([[WEST(t) - .22, t], [-27.45 - .4076 * (t - 75.75), t - .3]], .016, '#4d4c47');
  for (const [s, t, w, d] of [[-18.2, 81.05, .7, 1.55]]) { const [x, z] = A(s, t), h = top(W, x, z); g.push(x, h, z, 0, TURN - STREET); g.set('#6b6963', .9, .05, 0, 5).box(0, .003, 0, w, .01, d); g.set('#8b8982', .9, 0, 0, 46).box(0, .013, 0, w - .05, .01, d - .05); g.pop(); }
  for (const [s, t, q] of [[-21.71, 91.36, .33], [-23.2, 90.2, .32]]) { const [x, z] = A(s, t), h = top(W, x, z); g.set('#3a3937', .7, .3).cyl(x, h + .006, z, q + .03, .01, 26).set('#55534e', .6, .4, 0, 5).cyl(x, h + .013, z, q, .01, 26); }
}

export function tracksStreet(W, add) {
  const g = new Geo(); lamps(g, W); fence(g, W); dumpster(g, W); cokePoles(g); tracksPoles(g, W); const mesh = add(g, 0, 0, 0); mesh.name = 'central_tracks_street'; mesh.material = lamplitPaving();
  const ground = new Geo(); driveway(ground, W); worn(ground, W); const m = add(ground, 0, 0, 0); m.name = 'central_tracks_ground'; m.material = lamplitPaving(); return mesh;
}
export function streetSigns(b) {
  const N = [Math.sin(STREET), -Math.cos(STREET)], E = [Math.cos(STREET), Math.sin(STREET)], P = (s, t, y) => { const [x, z] = A(s, t); return [x, y, z]; };
  // A board that faces the tracks, o meters out from the post toward them.
  const face = (id, s, t, y, w, h, o = .1, diamond) => { const q = (a, b) => P(s + N[0] * o + E[0] * a, t + N[1] * o + E[1] * a, y + b), k = w / Math.SQRT2; if (diamond) { b.panel(id, q(k, 0), q(0, k), q(-k, 0), q(0, -k)); b.panel('back', P(s + N[0] * (o - .006) - E[0] * k, t + N[1] * (o - .006) - E[1] * k, y), P(s + N[0] * (o - .006), t + N[1] * (o - .006), y + k), P(s + N[0] * (o - .006) + E[0] * k, t + N[1] * (o - .006) + E[1] * k, y), P(s + N[0] * (o - .006), t + N[1] * (o - .006), y - k)); } else { b.panel(id, q(w / 2, h / 2), q(-w / 2, h / 2), q(-w / 2, -h / 2), q(w / 2, -h / 2)); const d = o - .006, r = (a, c) => P(s + N[0] * d + E[0] * a, t + N[1] * d + E[1] * a, y + c); b.panel('back', r(-w / 2, h / 2), r(w / 2, h / 2), r(w / 2, -h / 2), r(-w / 2, -h / 2)); } };
  face('ahead', ...LAMPS[0], 26.9, .75, .75, .1, true); face('towing', ...LAMPS[1], 26.05, .3, .46); face('railroad', -28.45, 66.9, 26.93, .34, .6, .04);
}
// Parked cars in the photographs: x, z, heading, height, color, body. The two
// on the drive stand along the wall, .5 and .3 m off it. Their wheels are
// crossed from IMG_8372 and 8409.
const ALONG = Math.atan(.1011);
export const tracksParked = () => [[-13.15, 78.75, TURN + pi / 2, [17, 18, 21], 2], [-34.15, 74.9, TURN - pi / 2 + ALONG, [18, 27, 30], 2], [-41.85, 75.96, TURN + pi / 2 + ALONG, [16, 17, 19], 1], [-28.35, 102.9, TURN + pi - STREET, [196, 199, 198], 2], [22.2, 89.5, TURN - pi / 2, [44, 46, 50], 2], [-31.05, 109.35, TURN + pi - STREET, [118, 120, 119], 0], ...[[-52.3, 75.9, 1.15, 148, 0], [-57.6, 76.5, 1.2, 52, 1], [-63.4, 76.2, 1.1, 190, 0], [-68.9, 76.6, 1.2, 96, 1], [-74.3, 76.8, 1.15, 205, 2], [-80.2, 77, 1.1, 34, 0]].map(([s, t, a, v, k]) => [s, t, TURN + a, [v, v, v + 3], k])].map(([s, t, turn, rgb, kind]) => [...A(s, t), turn, undefined, rgb, { kind, parked: true, exact: true }]);
// Under one of those cars nothing grows.
const underCar = (cars => (x, z) => cars.some(([u, v, turn]) => { const dx = x - u, dz = z - v, s = Math.sin(turn), c = Math.cos(turn); return Math.abs(dx * s + dz * c) < 2.6 && Math.abs(dx * c - dz * s) < 1.05; }))(tracksParked());
export function tracksWalk() {
  const line = (a, b, y, h) => [...A(...a), ...A(...b), y, h], post = ([s, t], y = 24, k = .16) => [line([s - k, t], [s + k, t], y, 3), line([s, t - k], [s, t + k], y, 3)]; const { t, from, step, count } = FENCE, to = from - step * (count - 1);
  return [[], [line([from, t], [to, t + .028 * (count - 1)], 24, 1.3), ...LAMPS.flatMap(p => post(p)), ...post(HYDRANT, 24, .2), ...POSTS.flatMap(p => post(p, 23.7, .08)), ...post([-28.45, 66.9], 24.6, .08), line([-15.33, 75.5], [-15.95, 77.2], 24.5, 1.6), line([-14.4, 75.85], [-15.05, 77.5], 24.5, 1.6), line([-15.33, 75.5], [-14.4, 75.85], 24.5, 1.6), line([-15.95, 77.2], [-15.05, 77.5], 24.5, 1.6)]];
}
