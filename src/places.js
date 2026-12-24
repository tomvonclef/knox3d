// One-off buildings and structures measured from photographs and the LiDAR: the Tennessee Amphitheater, the Clinch Avenue viaduct's arches, church towers.
import { henley } from './bridge.js';
import { railBridges } from './railbridge.js';
import { civic } from './civic.js';
import { crossover } from './crossover.js'; import { plaza } from './plaza.js'; import { convention } from './convention.js'; import { courtBlock } from './courtblock.js'; import { gayStreet } from './gaystreet.js'; import { hillFlats } from './hillflats.js'; import { church } from './church.js'; import { depot } from './depot.js'; import { garages } from './garages.js'; import { busStation } from './busstation.js';
import { SUMMIT } from './park.js';
import * as T from 'three';
import { Geo, clamp } from './common.js';

// a white lattice girder with three chords, tapered to its ends
function girder(G, a, b, w, n, t = .09) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A).normalize(), s = new T.Vector3(0, 1, 0).cross(d).normalize(), u = d.clone().cross(s), C = [[-1, -.55], [1, -.55], [0, 1]];
  const P = (k, i) => { const f = i / n, r = w * (.25 + .75 * Math.sin(Math.PI * clamp(f, .04, .96)) ** .6), c = C[k % 3]; return A.clone().lerp(B, f).addScaledVector(s, c[0] * r).addScaledVector(u, c[1] * r).toArray(); };
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { G.bar(P(k, i), P(k, i + 1), t, 4); if (i) G.bar(P(k, i), P(k + 1, i), t * .55, 3); G.bar(P(k + (i & 1), i), P(k + 1 - (i & 1), i + 1), t * .55, 3); }
}

// The Tennessee Amphitheater: a scalloped membrane hung from two leaning A-frames over tiers of seats and a stage house
function amphitheater(W, add) {
  const G = new Geo(), C = new Geo(), WHT = '#f4f1e8', g0 = W.groundAt(-305, 160);
  const cusps = [[-331.5, 143, 4.2], [-316.2, 127, 5], [-290.2, 137.6, 9.4], [-279, 159.2, 8.6], [-289, 187.6, 3.4], [-312.7, 188.5, 4.2], [-327, 169.4, 3.6], [-328.3, 165.4, 4.2]], peaks = [[-314.3, 149, 17.2, 1.25], [-303.6, 170, 16.6, 1.7]], mid = [-308.5, 159.5];
  // the edge sags inwards between anchors like a cable
  const edge = []; for (let i = 0; i < cusps.length; i++) { const a = cusps[i], b = cusps[(i + 1) % cusps.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L / 1.7)), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, out = nx * ((a[0] + b[0]) / 2 - mid[0]) + nz * ((a[1] + b[1]) / 2 - mid[1]) > 0 ? -1 : 1; for (let k = 0; k < n; k++) { const t = k / n, s = 4 * t * (1 - t); edge.push([a[0] + (b[0] - a[0]) * t + nx * out * s * L * .17, a[1] + (b[1] - a[1]) * t + nz * out * s * L * .17, a[2] + (b[2] - a[2]) * t + s * Math.min(2.6, L * .09)]); } }
  // each peak owns the half of the cloth nearest to it; the halves meet along a low valley
  const dx = peaks[1][0] - peaks[0][0], dz = peaks[1][1] - peaks[0][1], cx = (peaks[0][0] + peaks[1][0]) / 2, cz = (peaks[0][1] + peaks[1][1]) / 2, sd = p => (p[0] - cx) * dx + (p[1] - cz) * dz;
  for (let h = 0; h < 2; h++) {
    const sg = h ? 1 : -1, poly = []; edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length], a = sd(p) * sg, b = sd(q) * sg; if (a >= 0) poly.push(p); if (a * b < 0) { const t = a / (a - b); poly.push([0, 1, 2].map(k => p[k] + (q[k] - p[k]) * t).concat(1)); } });
    const cut = poly.findIndex((p, i) => p[3] && poly[(i + 1) % poly.length][3]); if (cut >= 0) { const a = poly[cut], b = poly[(cut + 1) % poly.length], v = []; for (let k = 1; k < 12; k++) { const t = k / 12, s = 4 * t * (1 - t); v.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + (12.2 - (a[2] + b[2]) / 2) * s ** .8, 1]); } poly.splice(cut + 1, 0, ...v); }
    const [px, pz, py, pr] = peaks[h], m = 11, V = (p, j) => { const f = j / m, d = Math.hypot(p[0] - px, p[1] - pz) || 1, r = pr + (d - pr) * f ** 1.35, e = (r - pr) / Math.max(d - pr, .1); return [px + (p[0] - px) / d * r, g0 + p[2] + (py - p[2]) * (1 - e) ** 2.7 + (py - p[2]) * .16 * (1 - e) * e, pz + (p[1] - pz) / d * r]; };
    const pos = [], idx = []; poly.forEach(p => { for (let j = 0; j <= m; j++) pos.push(...V(p, j)); }); const n = poly.length; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = ((i + 1) % n) * (m + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const B = new T.BufferGeometry(); B.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); B.setIndex(idx); B.computeVertexNormals(); C.set(WHT, .72, 0, .3, 14).add(B.toNonIndexed()); if (h) poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if (p[3] && q[3]) G.set('#e2dfd5', .7).bar([p[0], g0 + p[2], p[1]], [q[0], g0 + q[2], q[1]], .16, 4); });
    // the ring at the top, and its hangers
    G.set('#dcd9cf', .5, .2).tor(px, g0 + py, pz, pr, .13, 5, 20).cyl(px, g0 + py + .22, pz, pr * 1.05, .28, 18);
    const ap = [[-314.6, 21.4, 148.6], [-303.2, 21.6, 171]][h]; ap[1] += g0; for (let k = 0; k < 6; k++) { const a = k * 1.047; G.set('#8f9290', .4, .7).bar([px + Math.cos(a) * pr, g0 + py + .2, pz + Math.sin(a) * pr], ap, .035, 3); }
    for (const [fx, fz] of [[[-316.3, 126.4], [-327.8, 165]], [[-327.6, 169.6], [-288.4, 188.2]]][h]) { const fy = W.groundAt(fx, fz); G.set('#e9e7df', .5, .25); girder(G, [fx, fy + .9, fz], ap, .85, 15, .1); G.set('#a9a498', .92, 0, 0, 15).box(fx, fy + .3, fz, 2.4, 1.6, 2.4, 0, .5, 0); }
    G.set('#c9c7bf', .45, .4).box(ap[0], ap[1], ap[2], .9, .5, .9);
  }
  for (const [x, z, h] of cusps) { const d = Math.hypot(x - mid[0], z - mid[1]), ox = (x - mid[0]) / d, oz = (z - mid[1]) / d, gy = W.groundAt(x, z), e = [x + ox * 4, W.groundAt(x + ox * 4, z + oz * 4), z + oz * 4]; G.set('#dfddd4', .5, .3).bar([x + ox * .4, gy - .2, z + oz * .4], [x, g0 + h, z], .13, 6).set('#7f8280', .4, .7).bar([x, g0 + h, z], e, .04, 3).set('#a9a498', .92, 0, 0, 15).box(e[0], e[1] + .15, e[2], 1.1, .7, 1.1); }
  edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; G.set('#cfccc2', .6, .2).bar([p[0], g0 + p[2], p[1]], [q[0], g0 + q[2], q[1]], .06, 3); });
  // stage house under the north-east side, opening south-west onto the seats
  const f = -.72, sx = -291.5, sz = 150.5; G.push(sx, g0, sz, 0, f); G.set('#d9d2c3', .9, 0, 0, 15).box(3.6, 3.6, 0, 7.4, 7.2, 15).set('#4a4640', .9).box(-.3, 3.4, 0, .5, 5.6, 11.4).set('#b9b2a4', .9, 0, 0, 15).box(-3.4, .5, 0, 7, 1.1, 14.5).set('#cfc8ba', .85, 0, 0, 15).box(1, 6.9, 0, 9.4, .5, 16.4).box(-1.4, 6.3, 0, .3, 1.1, 16); for (const z of [-6.8, 6.8]) G.set('#e4dfd3', .7).box(-1.6, 3.6, z, .45, 6.6, .45); G.set('#23211f', .7).box(-1.2, 5.7, -4, .5, .9, 1.4).box(-1.2, 5.7, 4, .5, .9, 1.4); G.pop();
  // concrete tiers with timber benches, bowed around the stage
  const ox = sx - 5, oz = sz + 5; for (let t = 0; t < 9; t++) { const r = 8.5 + t * 1.9, y = g0 - .1 + t * .36, n = 10; for (let k = 0; k < n; k++) { if (k === 3 || k === 6) continue; const a0 = 1.42 + (k / n) * 2.25, a1 = 1.42 + ((k + .97) / n) * 2.25, am = (a0 + a1) / 2, L = r * (a1 - a0), x = ox + Math.cos(am) * r, z = oz + Math.sin(am) * r; if (W.groundAt(x, z) > g0 + 5) continue; G.push(x, y, z, 0, -am); G.set(t & 1 ? '#aaa396' : '#b3ac9f', .94, 0, 0, 15).box(0, -.7, 0, 1.95, 1.8, L).set('#7a5f45', .85, 0, 0, 3).box(-.25, .62, 0, .42, .07, L * .96).set('#5c5d5b', .6, .5).box(-.25, .4, -L * .3, .08, .4, .08).box(-.25, .4, L * .3, .08, .4, .08); G.pop(); } }
  { const m = add(C, 0, 0, 0); m.receiveShadow = false; m.name = 'tennessee_amphitheater_canopy'; } add(G, 0, 0, 0).name = 'tennessee_amphitheater';
}

// Clinch Avenue viaduct: concrete arches along both sides, one of them open over the park road
function viaduct(W, add) {
  const d = W.city.decks.filter(q => /Clinch/.test(q[3] || '')).sort((a, b) => b[0].length - a[0].length)[0]; if (!d) return; const G = new Geo(), P = []; let L = 0; for (let i = 0; i < d[0].length; i += 3) { const q = [d[0][i] / 10, d[0][i + 2] / 10, d[0][i + 1] / 10]; if (i) { const p = P.at(-1); L += Math.hypot(q[0] - p[0], q[2] - p[2]); } P.push([...q, L]); }
  const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1][3] < s) i++; const a = P[i], b = P[i + 1], t = (s - a[3]) / (b[3] - a[3]), l = b[3] - a[3]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l]; }, hw = d[1] / 20, CON = '#bdb29c', tint = ['#a8733a', '#4a7a74', '#b9ad93', '#9c5a3a', '#4a7a74', '#a8733a', '#b9ad93'];
  const V = (s, o, y, sd) => { const p = at(s); return [p[0] - p[4] * o * sd, y, p[2] + p[3] * o * sd]; }, piers = [50, 68, 86, 105.5, 141, 160.5, 180, 199.5], open = 3;
  for (const sd of [1, -1]) {
    const F = (a, b, c, e) => sd > 0 ? G.quad(a, b, c, e) : G.quad(e, c, b, a);
    piers.forEach((s, k) => { const p = at(s), y = p[1], o = hw + 1.35, q = V(s, o, 0, sd), gy = Math.min(W.groundAt(q[0], q[2]), W.groundAt(...[V(s, hw + 3.4, 0, sd)].flatMap(v => [v[0], v[2]]))) - .5, a = Math.atan2(-p[4], p[3]); if (y - gy < 3) return; G.set(CON, .93, 0, 0, 15).push(q[0], 0, q[2], 0, a).box(0, (gy + y - 1) / 2, 0, 2.1, y - 1 - gy, 3).box(0, gy + 1, sd * .15, 2.7, 1.9, 3.5).box(0, y - 1.5, sd * .1, 2.5, .45, 3.3).pop(); });
    for (let k = 0; k + 1 < piers.length; k++) { const a = piers[k], b = piers[k + 1], n = k === open ? 22 : 14, o1 = hw + 2.45, o0 = k === open ? 0 : hw + 1.05; let pv = null; for (let i = 0; i <= n; i++) { const t = i / n, s = a + (b - a) * t, y = at(s)[1], g = (q => W.groundAt(q[0], q[2]))(V(s, hw + 2.6, 0, sd)), sp = Math.max(k === open ? 16.2 : Math.min(g + 2.2, y - 4.2), 14), ya = sp + (y - 2.05 - sp) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) ** .9, c = [s, y, ya, g - .6]; if (pv) { const [s0, y0, a0, g1] = pv; G.set(CON, .93, 0, 0, 15); F(V(s0, o1, a0, sd), V(s, o1, ya, sd), V(s, o1, y - .7, sd), V(s0, o1, y0 - .7, sd)); G.set(tint[k], .88, 0, 0, 15); F(V(s0, o0, a0, sd), V(s, o0, ya, sd), V(s, o1, ya, sd), V(s0, o1, a0, sd)); if (k !== open) G.set('#6b6458', .95, 0, 0, 15), F(V(s0, o0, g1, sd), V(s, o0, c[3], sd), V(s, o0, ya, sd), V(s0, o0, a0, sd)); G.set('#cbc1ab', .9, 0, 0, 15).bar(V(s0, o1 + .05, a0, sd), V(s, o1 + .05, ya, sd), .2, 4); } pv = c; } }
    // walk, cornice and balustrade on top
    for (let s = 49; s < 200.5; s += 3.03) { const s1 = s + 3.03, p = at(s), q = at(s1), T4 = (o, h, s2) => V(s2, o, at(s2)[1] + h, sd); G.set('#b7ad99', .93, 0, 0, 15); F(T4(hw - .2, -.02, s1), T4(hw - .2, -.02, s), T4(hw + 2.75, -.02, s), T4(hw + 2.75, -.02, s1)); F(T4(hw + 2.75, -.72, s), T4(hw + 2.75, -.72, s1), T4(hw + 2.75, -.02, s1), T4(hw + 2.75, -.02, s)); F(T4(hw + 2.4, -.72, s), T4(hw + 2.4, -.72, s1), T4(hw + 2.75, -.72, s1), T4(hw + 2.75, -.72, s)); const m = T4(hw + 2.5, 0, s), a = Math.atan2(-p[4], p[3]); G.set('#c6bca7', .92, 0, 0, 15).bar(T4(hw + 2.5, 1.02, s), T4(hw + 2.5, 1.02, s1), .17, 4).bar(T4(hw + 2.5, .1, s), T4(hw + 2.5, .1, s1), .14, 4).push(m[0], m[1], m[2], 0, a).box(0, .55, 0, .42, 1.2, .42).pop(); for (let k = 1; k < 7; k++) { const b = T4(hw + 2.5, .55, s + k * 3.03 / 7); G.box(b[0], b[1], b[2], .15, .86, .15, 0, a, 0); } void q; }
  }
  add(G, 0, 0, 0).name = 'clinch_avenue_viaduct';
}

// brick belfry with a slate spire
function spire(G, x, y, z, ry, w, h, sh, brick, slate, trim) {
  G.push(x, y, z, 0, ry); G.set(brick, .92, 0, 0, 16).box(0, h / 2, 0, w, h, w); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.box(a * w * .47, h * .42, b * w * .47, w * .24, h * .84, w * .24);
  for (let k = 0; k < 4; k++) { G.push(0, 0, 0, 0, k * Math.PI / 2); G.set(trim, .85, 0, 0, 15).box(0, h * .8, w * .5, w * .44, h * .27, .22).set('#2b2723', .9).box(-w * .1, h * .79, w * .5 + .06, w * .15, h * .22, .2).box(w * .1, h * .79, w * .5 + .06, w * .15, h * .22, .2).set('#2b2723', .6).box(0, h * .36, w * .5 + .03, w * .18, h * .2, .1); G.pop(); }
  G.set(trim, .85, 0, 0, 15).box(0, h * .62, 0, w * 1.05, .35, w * 1.05).box(0, h - .1, 0, w * 1.12, .55, w * 1.12); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.cyl(a * w * .47, h + 1.1, b * w * .47, w * .11, 2.2, 6, .15);
  G.set(slate, .8, 0, 0, 8).lathe([[w * .56, h], [w * .43, h + sh * .16], [w * .02, h + sh]], 8).set('#8f8a7c', .4, .7).bar([0, h + sh - .2, 0], [0, h + sh + 2.2, 0], .07, 4).bar([-.6, h + sh + 1.5, 0], [.6, h + sh + 1.5, 0], .06, 4); G.pop();
}
// a gabled nave roof over existing walls, ridge along its length
function gable(G, a, b, w, y, r, col) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, q = (p, o, h) => [p[0] - dz * o, y + h, p[1] + dx * o]; G.set(col, .85, 0, 0, 8); for (const s of [1, -1]) { const A = q(a, s * w, 0), B = q(b, s * w, 0), C = q(b, 0, r), D = q(a, 0, r); if (s > 0) G.quad(A, B, C, D); else G.quad(D, C, B, A); } G.set('#7d5546', .92, 0, 0, 16).tri(q(a, w * .96, 0), q(a, 0, r - .2), q(a, -w * .96, 0)).tri(q(b, -w * .96, 0), q(b, 0, r - .2), q(b, w * .96, 0)); }

// The brick plaza between the two white towers on Summit Hill: four round planters, a sunken stair behind a parapet, benches on the planters' rims
function summit(W, add) {
  const G = new Geo(), g = W.groundAt, con = (c = '#a89f90') => G.set(c, .92, 0, 0, 15);
  for (const [x, z, r] of SUMMIT) { const y = Math.min(g(x + r, z), g(x - r, z), g(x, z + r), g(x, z - r)) - .2, h = g(x, z) + .55 - y; con().cyl(x, y + h / 2, z, r, h, 28, 1.02); con('#b9b0a1').tor(x, y + h, z, r - .06, .11, 6, 28, Math.PI / 2); G.set('#2a2019', 1, 0, 0, 0).cyl(x, y + h - .02, z, r - .2, .08, 28); }
  // the stair down to the garage: a dark well, treads, and a parapet on three sides with a steel rail
  { const x = 34, z = -408.6, y = g(x, z), a = .42; G.push(x, 0, z, 0, a); const L = 14.6, w = 4.2; con(); G.box(0, y + .3, -w / 2, L, 1.3, .28).box(0, y + .3, w / 2, L, 1.3, .28).box(L / 2, y + .3, 0, .28, 1.3, w); G.set('#15130f', 1, 0, 0, 0).box(.6, y + .035, 0, L - 1.6, .05, w - .3); for (let i = 0; i < 5; i++) con(i & 1 ? '#8d8578' : '#99907f').box(-L / 2 + .3 + i * .34, y + .16 - i * .028, 0, .34, .05, w - .3); G.set('#3a3f42', .5, .6, 0, 5); for (const s of [-1, 1]) { G.bar([-L / 2, y + 1.35, s * w / 2], [L / 2, y + 1.35, s * w / 2], .045, 6); for (let k = 0; k <= 8; k++) G.bar([-L / 2 + k * L / 8, y + .9, s * w / 2], [-L / 2 + k * L / 8, y + 1.35, s * w / 2], .03, 5); } G.pop(); }
  add(G, 0, 0, 0).name = 'summit_hill_plaza';
}
export function buildPlaces(W, add) {
  amphitheater(W, add); viaduct(W, add); henley(W, add); railBridges(W, add); civic(W, add); summit(W, add); crossover(W, add); convention(W, add); courtBlock(W, add); gayStreet(W, add); hillFlats(W, add); church(W, add); depot(W, add); garages(W, add); busStation(W, add); plaza(W, add);
  { const G = new Geo(); gable(G, [-94, -488], [-79, -456], 9.6, 52, 8.5, '#68716f'); spire(G, -99, W.groundAt(-99, -486) - .5, -484, -.42, 7.6, 28, 17, '#644639', '#5d6668', '#cfc7b8'); add(G, 0, 0, 0).name = 'immaculate_conception_church'; }
}
