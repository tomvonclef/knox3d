// The flats on the hill off Hall of Fame Drive, built in 1973: brown brick blocks of three stories under flat white roofs, which step up the slope half a story at a time, with an open stair under a teal gable between each pair.
// Footprints, roof heights and ridges are parts of style 10 in city.dat, measured on the LiDAR. The brick, roofs and vents follow the aerial photo. No open photograph shows the walls, so the windows, doors and stairs are a guess at what such flats have.
import { stairCover } from './hillStairs.js';
import { Geo, rng } from './common.js';
import { face, shade, roofTop, lit } from './crossover.js'; import { glazed } from './courtblock.js';
const BRICK = '#64493f', SLAB = '#8f897d', TEAL = '#6b9a96', RAIL = '#2f3533', FLOOR = 2.64, TOP = 8.42;   // the lowest floor lies TOP under the roof
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, mid = P => { let x = 0, z = 0, A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; z += (p[1] + q[1]) * k; }); return [x / 3 / A, z / 3 / A]; };

// a flat wall from y0 to y1 with openings [x, y, w, h] in columns that share their heights, and the brick turned into each opening
function wall(G, L, y0, y1, holes, paint, d = .16) {
  const q = (a, b, c, e) => { if (b - a > .005 && e - c > .005) G.quad([a, c, 0], [b, c, 0], [b, e, 0], [a, e, 0]); }, rows = [...new Set(holes.map(h => h[1]))].sort((a, b) => a - b); let y = y0; paint();
  for (const r of rows) { const hs = holes.filter(h => h[1] === r).sort((a, b) => a[0] - b[0]), lo = r - hs[0][3] / 2, hi = r + hs[0][3] / 2; q(0, L, y, lo); let x = 0; for (const h of hs) { const a = h[0] - h[2] / 2, b = h[0] + h[2] / 2; q(x, a, lo, hi); x = b; } q(x, L, lo, hi); y = hi; } q(0, L, y, y1);
  for (const [x, yy, w, h] of holes) { const a = x - w / 2, b = x + w / 2, c = yy - h / 2, e = yy + h / 2; paint(.8); G.quad([a, c, -d], [a, c, 0], [a, e, 0], [a, e, -d]).quad([b, c, 0], [b, c, -d], [b, e, -d], [b, e, 0]).quad([a, e, 0], [b, e, 0], [b, e, -d], [a, e, -d]); }
}
function block(G, W, r, b, taken) {
  const tone = .9 + r() * .16, fl = b.y - TOP, paint = (k = 1) => G.set(shade(BRICK, tone * k), .93, 0, 0, 16), n = b.P.length; let ac = 1 + (r() < .5);
  b.P.forEach((p, i) => face(G, p, b.P[(i + 1) % n], (L, at) => { const gs = [0, .25, .5, .75, 1].map(f => W.groundAt(...at(L * f, .4))), lo = Math.min(...gs) - .6, wide = r() < .5, cols = L > 9.6 ? [[.17, 1.5], [.5, wide ? .7 : 2.2], [.83, 1.5]] : L > 6.4 ? wide ? [[.27, 2.2], [.77, 1.5]] : [[.22, 1.5], [.52, .7], [.8, 1.5]] : L > 4.6 ? [[.5, wide ? 2.2 : 1.5]] : [], holes = [], flip = r() < .5;
    for (const [f, w] of cols) { const x = L * (flip ? 1 - f : f); if (taken(b, at(x - w / 2, .6)) || taken(b, at(x + w / 2, .6)) || taken(b, at(x, 1.6))) continue; const g = W.groundAt(...at(x, .3)); for (let k = -1; k < 3; k++) { const y = fl + k * FLOOR + 1.55; if (y - .62 > g + (k < 0 ? .8 : .12)) holes.push([x, y, w, 1.2]); } }
    wall(G, L, lo, b.y - .24, holes, paint); for (const [x, y, w] of holes) glazed(G, r, x, y, w, 1.2, w > 2 ? 3 : w > 1 ? 2 : 1, 1, { z: -.1, frame: '#c9c5ba', sill: '#948b7d', blind: .5, cloth: '#a49f93' });
    // a folded metal edge under the roofing, a downpipe now and then, a box of cooling plant on its pad
    G.set('#a8a294', .6, .2, 0, 5).box(L / 2, b.y - .12, .03, L + .1, .26, .1).set('#7e776b', .8).box(L / 2, b.y - .27, .015, L, .04, .06);
    if (L > 6 && r() < .45 && !taken(b, at(.35, .5))) { const g = W.groundAt(...at(.35, .2)); G.set('#5b4a41', .6, .2).box(.35, (g + b.y - .2) / 2, .06, .1, b.y - .2 - g, .08); for (let k = 0; k < 3; k++) G.box(.35, fl + 1 + k * FLOOR, .055, .18, .05, .1); }
    if (ac && L > 6 && holes.length) { const x = L * (.38 + r() * .24), q = at(x, 1), g = W.groundAt(...q); if (!taken(b, q) && Math.abs(g - W.groundAt(...at(x, .3))) < .25) { ac--; G.set('#8a857a', .95, 0, 0, 15).box(x, g - .02, 1, 1, .24, 1).set('#a9a89f', .6, .2, 0, 17).box(x, g + .46, 1, .76, .72, .76).set('#30312f', .7).cyl(x, g + .83, 1, .3, .03, 12).set('#a9a89f', .6, .2).box(x, g + .84, 1, .78, .02, .1); } } }));
  // white sheet roofing with its laps, and the row of vents over each flat
  const c = mid(b.P), k = b.P.reduce((m, p, i) => { const q = b.P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l > m[0] ? [l, (q[0] - p[0]) / l, (q[1] - p[1]) / l] : m; }, [0, 1, 0]), [, ux, uz] = k; roofTop(G, b.P, b.y - .03, shade('#c3beb1', .94 + r() * .08));
  for (const e of area(b.P) < -112 ? [-1, 1] : [0]) { const o = r() < .5, vx = o ? ux : -uz, vz = o ? uz : ux; for (let i = 0; i < 4; i++) { const t = (i - 1.5) * 1.05 + r() * .3, x = c[0] + ux * e * 4.6 + vx * t, z = c[1] + uz * e * 4.6 + vz * t; if (!inside(b.P, x, z)) continue; const h = .3 + r() * .25, w = i === 2 ? .17 : .07; G.set(i === 2 ? '#77736a' : '#3f3b36', .8).cyl(x, b.y + h / 2 - .05, z, w, h, 7); if (i === 2) G.cyl(x, b.y + h - .02, z, w * 1.6, .08, 7); } }
}
// An open stair: landings half a story apart at its two mouths, flights side by side between them, a door to a flat on every landing. Local x runs along the ridge, z out of the front mouth.
function stair(G, W, r, s, blocks) {
  const [a, b, c] = s.P, t = s.ang, ux = Math.cos(t), uz = Math.sin(t), [x0, z0] = mid(s.P), d = (p, q, x, z) => Math.abs((q[0] - p[0]) * x + (q[1] - p[1]) * z), hu = Math.max(d(a, b, ux, uz), d(b, c, ux, uz)) / 2, hv = Math.max(d(a, b, -uz, ux), d(b, c, -uz, ux)) / 2;
  const by = e => blocks.find(q => inside(q.P, x0 + ux * e * (hu + 1), z0 + uz * e * (hu + 1)))?.y, yA = by(-1) ?? by(1), yB = by(1) ?? yA; if (yA === undefined) return; const fA = yA - TOP; let fB = yB - TOP; if (Math.abs(fA - fB) < .4) fB = fA + FLOOR / 2; while (fB > fA + FLOOR * .75) fB -= FLOOR; while (fB < fA) fB += FLOOR;
  const gr = e => W.groundAt(x0 - uz * e * (hv + .5), z0 + ux * e * (hv + .5)), front = Math.abs(gr(1) - fA) + Math.abs(gr(-1) - fB) < Math.abs(gr(-1) - fA) + Math.abs(gr(1) - fB) ? 1 : -1, g1 = gr(front), g2 = gr(-front), lo = Math.min(g1, g2) - .5;
  // turned so that local z leaves by the mouth level with the left-hand flats
  G.push(x0, 0, z0, 0, -t + (front < 0 ? Math.PI : 0)); const D = 1.3, run = hv * 2 - D * 2, side = front, con = (k = 1) => G.set(shade(SLAB, k), .95, 0, 0, 15), eave = s.y;
  const landing = (y, m) => { con().box(0, y - .09, m * (hv - D / 2), hu * 2, .18, D); if (y > (m > 0 ? g1 : g2) + .5) { const z = m * (hv - .05); G.set(RAIL, .5, .4).box(0, y + 1.05, z, hu * 2, .05, .05).box(0, y + .12, z, hu * 2, .04, .04); const n = Math.round(hu * 2 / .17); for (let i = 1; i < n; i++) G.bar([-hu + i * hu * 2 / n, y + .12, z], [-hu + i * hu * 2 / n, y + 1.05, z], .011, 3, 1, true); }
    const e = (m > 0 ? -1 : 1) * side; for (const q of Math.abs(yA - yB) < .4 && m > 0 ? [-1, 1] : [e]) { if (y + 2.1 > eave + .5) continue; G.set('#a39d90', .8).box(q * (hu - .02), y + 1.05, m * (hv - .66), .06, 2.16, 1.06).set(shade('#38524e', .85 + r() * .3), .6).box(q * (hu - .05), y + 1.02, m * (hv - .66), .05, 2.04, .92).set('#b9a26a', .35, .8).box(q * (hu - .1), y + 1, m * (hv - .66) + .36, .05, .05, .12).set('#fff0d2', .5, 0, -.7).box(q * (hu - .07), y + 2.3, m * (hv - .66), .1, .16, .2); } };
  const flight = (y, z, h, dir, x) => { const n = 8; for (let i = 1; i < n; i++) con(i & 1 ? .96 : .9).box(x, y + h * i / n - .03, z + dir * run * (i - .5) / (n - 1), hu - .12, .06, run / (n - 1) + .03); G.set(RAIL, .6, .3); for (const e of [-1, 1]) { const X = x + e * (hu / 2 - .05); G.bar([X, y - .02, z], [X, y + h - .06, z + dir * run], .07, 4); if (e * x < 0) G.bar([X, y + .95, z], [X, y + h + .95, z + dir * run], .025, 5, 1, true); } };
  for (let k = 0; k < 3; k++) { const y = fA + k * FLOOR, m = fB + k * FLOOR; landing(y, 1); flight(y, hv - D, m - y, -1, -hu / 2); if (m + 2 < eave + .6) { landing(m, -1); if (k < 2) flight(m, -hv + D, y + FLOOR - m, 1, hu / 2); } }
  con(.9).box(0, (lo + Math.max(fA - .15, lo + .3)) / 2, 0, hu * 2, Math.max(fA - .15 - lo, .3), hv * 2);
  for (const [m, y, g] of [[1, fA, g1], [-1, fB, g2]]) { const h = y - g; if (h > .06 && h < 1.7) { const n = Math.ceil(h / .175); for (let i = 0; i < n; i++) con(.97).box(0, (y - h * (i + 1) / n + .02 + g - .5) / 2, m * (hv + .15 + i * .3), hu * 1.3, y - h * (i + 1) / n + .02 - g + .5, .31); if (n > 2) for (const e of [-1, 1]) G.set(RAIL, .5, .4).bar([e * hu * .62, y + .95, m * hv], [e * hu * .62, g + .95, m * (hv + n * .3)], .025, 5).bar([e * hu * .62, g, m * (hv + n * .3)], [e * hu * .62, g + .95, m * (hv + n * .3)], .025, 5); } }
  const cover = stairCover(x0,z0);
  if (cover) {
    // Consume the usual roof tint so the next flats keep their details.
    const { half, depth, height, pitch } = cover, low = height-depth*pitch;
    G.set(shade(TEAL, .94 + r() * .12), .5, .35, 0, 19);
    if (pitch) {
      for (const m of [-1,1]) {
        const z = m*depth, x = m*half;
        G.quad([-x,low,z],[x,low,z],[x,height,0],[-x,height,0]);
        G.tri([x,low,-z],[x,height,0],[x,low,z]);
      }
    } else G.box(0,height-.02,0,2*half,.04,2*depth);
    G.set('#b7b1a3',.7).box(0,low-.12,0,2*half,.16,2*depth);
    if (pitch) G.set(TEAL,.5,.35).box(0,low-.02,0,2*half,.04,2*depth);
    G.pop();
    return;
  }
  // the gable: seamed teal sheet with a pale fascia, a boarded soffit, and a cheek over the roof on each side
  const y1 = eave + s.rise, O = .32, k = s.rise / hv, X = hu + .12, E = eave - O * k; G.set(shade(TEAL, .94 + r() * .12), .5, .35, 0, 19); for (const m of [-1, 1]) { const q = [[-X, E, m * (hv + O)], [X, E, m * (hv + O)], [X, y1, 0], [-X, y1, 0]]; m > 0 ? G.quad(...q) : G.quad(q[1], q[0], q[3], q[2]); }
  G.set(TEAL, .5, .35).box(0, y1 + .02, 0, X * 2, .07, .3); for (const m of [-1, 1]) G.set('#b7b1a3', .7).box(0, E - .08, m * (hv + O), X * 2 + .04, .2, .06); G.set('#8d877a', .9, 0, 0, 3).box(0, eave - .28, 0, hu * 2, .06, hv * 2 + O * 2 - .06);
  G.set('#a7a193', .85, 0, 0, 5); for (const e of [-1, 1]) { const x = e * (hu + .02); G.tri([x, eave - .2, -hv], [x, eave - .2, hv], [x, y1 - .03, 0]); } G.pop();
}
// the wall behind the community building, where its yard is let into the hill: pale concrete poured in bays, a rail along its top
export const YARD = [[639.1, -611.4], [642.5, -608.2], [642.2, -586.4], [640, -580], [632.7, -575.8]];
const yardTop = W => YARD.map(([x, z], i) => { const a = YARD[Math.max(0, i - 1)], b = YARD[Math.min(YARD.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return W.groundAt(x + (b[1] - a[1]) / l * 3.6, z - (b[0] - a[0]) / l * 3.6) - .8; });
function yardWall(G, W) {
  const top = yardTop(W), r = rng(41), n = YARD.length, side = YARD.map((p, i) => { const N = [i - 1, i].filter(k => k >= 0 && k < n - 1).map(k => { const a = YARD[k], b = YARD[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), m = N.length > 1 ? 1 / (1 + N[0][0] * N[1][0] + N[0][1] * N[1][1]) : 1; return [m * N.reduce((s, q) => s + q[0], 0), m * N.reduce((s, q) => s + q[1], 0)]; });   // towards the yard, mitred at the bends
  const at = (i, o, y) => [YARD[i][0] + side[i][0] * o, y, YARD[i][1] + side[i][1] * o], run = (o0, o1, lo, hi) => { for (let i = 0; i + 1 < n; i++) { const L = lo === null ? () => 34.6 : k => top[k] + lo, c = (k, o, y) => at(k, o, y), A = [i, i + 1], T = A.map(k => top[k] + hi), B = A.map(L); G.quad(c(i, o1, B[0]), c(i + 1, o1, B[1]), c(i + 1, o1, T[1]), c(i, o1, T[0])).quad(c(i + 1, o0, B[1]), c(i, o0, B[0]), c(i, o0, T[0]), c(i + 1, o0, T[1])).quad(c(i, o1, T[0]), c(i + 1, o1, T[1]), c(i + 1, o0, T[1]), c(i, o0, T[0])); if (lo !== null) G.quad(c(i, o0, B[0]), c(i + 1, o0, B[1]), c(i + 1, o1, B[1]), c(i, o1, B[0])); }
    for (const [k, e] of [[0, 0], [n - 1, 1]]) { const q = [at(k, o0, lo === null ? 34.6 : top[k] + lo), at(k, o1, lo === null ? 34.6 : top[k] + lo), at(k, o1, top[k] + hi), at(k, o0, top[k] + hi)]; G.quad(...e ? q.reverse() : q); } };
  G.set('#a7a194', .93, 0, 0, 15); run(-.95, .25, null, -.12); G.set('#b3ada0', .9, 0, 0, 15); run(-1, .32, -.14, 0);
  for (let i = 0; i + 1 < n; i++) face(G, YARD[i], YARD[i + 1], (L, at2) => { const n = Math.max(1, Math.round(L / 5.2)), y = f => top[i] + (top[i + 1] - top[i]) * f;
    for (let k = 1; k <= n; k++) { const x = Math.min(L * k / n, L - .02), g = W.groundAt(...at2(x, 1)); if (k < n) G.set('#5f5b53', .95).box(x, (g + y(k / n)) / 2 - .1, .25, .035, y(k / n) - g, .03); if (r() < .7) G.set('#3c3a35', .9).push(x - L / n / 2, g + .45, .25, Math.PI / 2).cyl(0, 0, 0, .05, .04, 8).pop(); }
    const m = Math.max(1, Math.round(L / 2.4)); for (let k = 0; k < m + (i === YARD.length - 2); k++) { const f = k / m; G.set('#2f3230', .5, .5).box(L * f, y(f) + .53, -.12, .05, 1.06, .05); } for (const h of [.55, 1.04]) G.bar([0, y(0) + h, -.12], [L, y(1) + h, -.12], .024, 6); });
}
// the community building's door, on the parking side: the walls and the teal roof are facade.js and city.js
function clubDoor(G, W) {
  face(G, [615.8, -594.7], [623.6, -577.9], (L, at) => { const x = 3.4, g = W.groundAt(...at(x, 1)) + .05; G.set('#98928a', .95, 0, 0, 15).box(x, g - .2, 1.1, 3.4, .44, 2.2).set('#c9c5ba', .7).box(x, g + 1.2, .03, 2.24, 2.44, .08); for (const s of [-1, 1]) G.set('#1c2426', .12, .5).box(x + s * .52, g + 1.2, .075, .86, 1.96, .03).set('#8d8f8c', .4, .7).box(x + s * .12, g + 1.1, .11, .03, .5, .04); G.set(TEAL, .5, .35, 0, 19).quad([x - 1.7, 38.55, 1.9], [x + 1.7, 38.55, 1.9], [x + 1.7, 39.1, 0], [x - 1.7, 39.1, 0]).set('#b7b1a3', .7).box(x, 38.48, 1.88, 3.4, .16, .06); G.set('#8d877a', .9).quad([x - 1.7, 39.05, 0], [x + 1.7, 39.05, 0], [x + 1.7, 38.5, 1.9], [x - 1.7, 38.5, 1.9]); for (const s of [-1, 1]) G.set('#b7b1a3', .7).box(x + s * 1.55, (g + 38.5) / 2, 1.75, .12, 38.5 - g, .12); });
}
// the same wall, for bumping into
export const yardWalk = W => { const t = yardTop(W); return YARD.slice(1).map((b, i) => [...YARD[i], ...b, 35.6, Math.max(t[i], t[i + 1]) - 34.6]); };
export function hillFlats(W, add) {
  const all = W.city.parts.filter(p => p[3][0] === 10).map(([[q], , y, , , , rise, form]) => { const P = []; for (let i = 0; i < q.length; i += 2) P.push([q[i] / 10, q[i + 1] / 10]); if (area(P) > 0) P.reverse(); return { P, y: y / 10, rise: rise / 10, ang: form ? form[1] / 57.2958 : 0 }; }), blocks = all.filter(q => !q.rise), taken = (b, [x, z]) => all.some(q => q !== b && inside(q.P, x, z));
  for (const [name, on] of [['hill_flats_west', x => x < 668], ['hill_flats_east', x => x >= 668]]) { const G = new Geo(), r = rng(1973); for (const q of all) if (on(q.P[0][0])) q.rise ? stair(G, W, r, q, blocks) : block(G, W, r, q, taken); if (name === 'hill_flats_west') { yardWall(G, W); clubDoor(G, W); } const m = add(G, 0, 0, 0); m.name = name; m.material = lit(); }
}
