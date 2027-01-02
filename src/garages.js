import { promenadeDeck } from './promenade.js';
import { mainDeck, mainCap } from './mainGarage.js';
// Parking garages: open decks behind parapets, each built to its own measurements.
// Floor heights, sloping sides, blank panels and stair towers come from LiDAR wall returns;
// roofs and towers come from aerial photography. State Street's added floors and the brick
// on Walnut Street follow city planning cases (8-A-18-DT and 12-B-13-DT).
// Two garages also show in photographs from the hotel across the valley. What no source shows is guessed to match.
// Each garage is laid out from `at` along the downtown grid: e runs east along cross streets,
// s runs south along Gay Street. Sides are named for the direction they face.
import { roofTierAnchor, g10Anchor } from './roofSites.js';
import * as T from 'three';
import { Geo, rng, clamp } from './common.js';
import { garageDoor } from './coliseumRamps.js';
import { lit, face, shade } from './crossover.js';

const CREAM = '#b0a899', WARM = '#9c9486', GREY = '#8f8c84', PALE = '#aaa79d', BRICK = '#7a4032', TAN = '#a1947f';
// Garage entry fields:
//   top: parapet height if not 1 m above the deck; pitch: floor-to-floor height;
//   up: parapet height above its floor; sp: spandrel band depth;
//   bay, pw, po: pier spacing, width and projection (< 0 sits behind the bands);
//   rows: uneven band tops below the first; panel: [side, from, to, top, foot] solid wall;
//   blank: [from, to] spans without openings; fill: fraction of roof stalls occupied;
//   door: two points on the outline between which the roof's parapet is left out;
//   box / stair: towers [e0, e1, s0, s1, top] (plus optional window spacing and base height for boxes).
const LIST = [
  { name: 'state_street_garage', at: [373.3, -290.6], pitch: 3.25, sp: 1.95, bay: 12.2, bays: { W: 6.1, N: 13.3, S: 13.3 }, pw: .75, po: .03, col: CREAM, deck: [.5, .475, .42], fill: .85, joint: 3, open: { E: 1 }, poles: 1,
    blank: { E: [[18.5, 31], [-29.8, -17]], W: [[17, 30]], N: [[12.6, 22.4], [-22.6, -13.4]], S: [[-22.2, -13.4], [14, 22.6]] },
    stair: [[5.4, 13.8, -58, -53.6, 48.1, 'N'], [5.2, 13.6, 54, 58.4, 48.1, 'S']], box: [[-39.6, -35, -43.6, -39.8, 48.1], [-39.6, -35, -32.4, -28.6, 48.1], [35, 38.4, 34.4, 38.2, 29.6], [35, 38.4, -1.6, 2.4, 31.8]], panel: [['E', 31, 55, 28.45, 21.2]], link: [-39, -35, -39.8, -32.4] },
  { name: 'walnut_street_garage', at: [-75.8, -220.6], near: [-60.2, -223.4], pitch: 3.27, sp: 1.95, bay: 14.4, bays: { E: 11, W: 11 }, pw: 2.4, po: .22, col: '#aea693', pier: BRICK, bands: [[60.87, 58.9], [41.7, 39.7]], score: 1.2, deck: [.47, .45, .4], fill: .06, closed: { S: 1 }, blank: { E: [[1.4, 7]], W: [[1.4, 7]] },
    box: [[46.2, 60, -16.5, -7, 64.4, 2.9], [-29.3, -15.6, -16.5, -7.2, 64.9, 2.9], [55, 60, 19, 24.1, 62.8, 2.9], [-29.3, -24.3, 19, 24.1, 62.8, 2.9]] },
  { name: 'market_square_garage', at: [1.5, -260.1], pitch: 3.2, sp: 1.8, bay: 9.1, pw: 1.15, po: .12, col: '#a9a190', pier: '#81493a', bands: [[52.37, 51.55]], deck: [.37, .385, .4], fill: .55, box: [[-10.7, -3, 41.4, 54, 56.1, 3.2], [16, 27.3, -54.4, -38.6, 56.4, 3.2]], poles: 1 },
  { name: 'locust_street_garage', at: [-22.5, -90.6], pitch: 3.2, sp: 1.5, bay: 8.6, pw: .7, po: -.1, col: GREY, deck: [.36, .375, .39], fill: .12, fins: { W: 1 }, box: [[-21.6, -12.4, -50.6, -42.8, 53], [-24.4, -17, 27.6, 35, 53]] },
  { name: 'summer_place_garage', at: [-76.2, -308.1], pitch: 3.03, sp: 1.35, bay: 6.1, pw: 1.1, po: .1, col: PALE, deck: [.46, .465, .46], fill: .04, box: [[14.4, 19.2, 18.8, 24.4, 62.4]], drum: [3.6, 38.6, 2.4, 61.4] },
  { name: 'pembroke_garage', at: [10.9, -123.8], pitch: 3.05, sp: 1.6, bay: 7.4, pw: .6, po: .02, col: WARM, deck: [.4, .39, .37], fill: .3 },
  { name: 'dwight_kessel_garage', at: [526.3, 108.4], pitch: 3.35, sp: 1.45, bay: 9.1, bays: { E: 7.3 }, pw: .55, po: -.12, col: PALE, deck: [.42, .43, .44], fill: .03, brick: BRICK, box: [[-14.6, -9.8, -13.7, 4.9, 43], [-10.6, -5.4, 30, 35.3, 38], [-10.6, -5.4, -38.7, -33, 38]], score: 0, poles: 1 },
  { name: 'river_garage', at: [481.2, 151], pitch: 2.87, sp: 1.55, bay: 8.4, pw: .6, po: -.5, col: '#a5a196', deck: [.45, .45, .43], fill: .1 },
  { name: 'gay_street_plaza_garage', at: [421.2, 31.5], top: 37.1, rows: [0, 8.7, 11.3, 13.9, 16.5, 19.1, 21.7], sp0: 6.5, pitch: 3, sp: 1.65, panel: [['E', -39, -33.4, 28.45, 0], ['E', -45, -38, 28.45, 0]], bay: 9.4, pw: .8, po: -.75, bare: 1, box: [[9, 26.5, -9, 36, 40.3, 0, 35], [8, 20, -22, -9.1, 40.28, 0, 35]], col: '#a39a88', deck: [.27, .27, .27], fill: 0, joint: 4.7 },
  { name: 'promenade_garage', at: [239.4, -400.8], pitch: 3.1, sp: 1.35, bay: 8.2, pw: .5, po: .04, col: WARM, deck: [.4, .41, .41], fill: .8 },
  { name: 'eleventh_street_garage', at: [-443.4, 285], pitch: 3.33, sp: 1.6, bay: 10.6, pw: .8, po: .08, col: TAN, deck: [.44, .43, .4], fill: .3, box: [[-46, -35.5, 57.5, 69, 48], [5.4, 13.3, -22.9, -15.8, 43.3, 3.4]], solar: [[-23.6, -3.6, -2, 6], [-23.6, -3.6, 21, 29], [-23.6, -3.6, 44, 52]] },
  { name: 'marble_alley_garage', at: [276.7, -483.9], pitch: 3.05, sp: 1.5, bay: 8.2, pw: .5, po: -.1, col: '#9a958a', deck: [.4, .4, .39], fill: .5 },
  { name: 'main_street_garage', at: [147.6, 299.9], box: [mainCap], pitch: 3.05, sp: 1.7, bay: 6.4, pw: .9, po: .14, col: '#9d9482', deck: [.4, .39, .37], fill: .2 },
  { name: 'hotel_garage', at: [19.1, -519.1], pitch: 3, sp: 1.55, bay: 8.4, pw: .6, po: .05, col: '#a1967f', deck: [.4, .39, .37], fill: .3 },
  { name: 'clinic_garage', at: [-40.9, -479.8], pitch: 3, sp: 1.3, bay: 6.8, pw: .45, po: -.08, col: '#85817a', deck: [.38, .38, .37], fill: .4 },
  // Parking decks tucked against other buildings, which stand in for the walls on those sides.
  { name: 'main_avenue_deck', at: [53, 298.3], pitch: 3.1, sp: 1.35, bay: 8.2, pw: .5, po: .04, col: PALE, deck: [.44, .43, .4], fill: .5, late: 1, none: { W: 1 } },
  ...[['riverfront_deck_a', [373, 824.1], .35], ['riverfront_deck_b', [233.7, 903.6], .5]].map(([name, at, fill]) => ({ name, at, pitch: 3.1, sp: 1.35, bay: 8.2, pw: .5, po: .04, col: PALE, deck: [.44, .43, .4], fill, late: 1, none: { E: 1, W: 1, N: 1, S: 1 } })),
  // the Coliseum's two terraced garages step down their slope: each deck stands against the one above it
  ...[['a', [739.4, -402.3], [748.7, -379.6], [752.7, -365.9]], ['b', [875.2, -475.4], [886.8, -454.6], [893.9, -442.4]]].flatMap(([k, ...Q]) => Q.map(([x, z], i) => ({ name: 'coliseum_garage_' + k, at: [x, z], pitch: 3.2, sp: 1.25, bay: 9.8, pw: .5, po: -.15, col: '#98948a', deck: [.42, .41, .385], fill: .04, none: i ? { N: 1 } : {}, ...(i ? {} : { door: garageDoor(k) }), joint: 4.9 }))),
  { name: 'coliseum_garage_c', at: [980.4, -277.9], near: [990.8, -283.9], pitch: 3.2, sp: 1.25, bay: 9.8, pw: .5, po: -.15, col: '#98948a', deck: [.42, .41, .385], fill: .12, joint: 4.9 },
];
const D = [.9125, -.409], G0 = p => { let x = 0, z = 0; for (const [a, b] of p) { x += a / p.length; z += b / p.length; } return [x, z]; };
const ringOf = part => { const q = part[0][0], P = []; for (let i = 0; i < q.length; i += 2) P.push([q[i] / 10, q[i + 1] / 10]); let A = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }); return [A > 0 ? P.reverse() : P, Math.abs(A / 2)]; };
const HUE = [CREAM, GREY, WARM, PALE, '#95897a', '#a59c8b'];
// a garage's roof: level, or in pieces with ramps between them ([rings, height at x z, and that plane's a, b, c])
export function deckOf(part) {
  const y1 = part[2] / 10, pts = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i] / 10, r[i + 1] / 10]); return o; }; if (!part[8]) return { at: () => y1 };
  const split = part[8].flatMap(([polys, a, b, c]) => polys.map(q => [q.map(pts), (x, z) => a + b * x + c * z, a, b, c])), inside = (r, x, z) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
  const at = (x, z) => { for (const [rs, h] of split) if (inside(rs[0], x, z) && !rs.slice(1).some(q => inside(q, x, z))) return h(x, z); return y1; };
  return promenadeDeck(part, at) || mainDeck(part, at) || { split, at };
}
// what one garage is like: its row above, or a mix of the same parts picked by its place on the map
export function garageLook(part) {
  if (roofTierAnchor(part) === g10Anchor) return { skip: true }; // G10 has its own inclined slabs and rails
  const [P, A] = ringOf(part), [x, z] = G0(P), row = LIST.find(q => Math.hypot((q.near || q.at)[0] - x, (q.near || q.at)[1] - z) < 3); if (row) return row; if (part[3][0] !== 6) return null;
  if (A < 420 && LIST.some(q => { const e = (x - q.at[0]) * D[0] + (z - q.at[1]) * D[1], s = (z - q.at[1]) * D[0] - (x - q.at[0]) * D[1]; return [...(q.box || []), ...(q.stair || []), ...(q.solar || []), ...(q.link ? [q.link] : [])].some(b => e > b[0] - 2 && e < b[1] + 2 && s > b[2] - 2 && s < b[3] + 2); })) return { skip: 1 }; // a tower that its garage's row already has
  const r = rng(Math.round(x * 3 + z * 7) + 9e4); for (let i = 0; i < 4; i++) r(); const cap = A < 420, po = [-.4, -.1, .03, .14][r() * 4 | 0];
  return { cap, at: [x, z], pitch: 3 + r() * .3, sp: 1.35 + r() * .5, bay: 7 + r() * 3.4, pw: .5 + r() * .5, po, col: HUE[r() * HUE.length | 0], deck: [0, .01, .02].map((v, i) => .36 + r() * .02 + v * (i - 1)), fill: .15 + r() * .4 };
}

// six faces in the plane of a wall, its two ends at heights of their own
const up4 = (a, b, y0, y1) => y0 + (y1 - y0) * (a - b);
function bar(G, x0, x1, b0, t0, b1, t1, z0, z1, ends = 1) {
  G.quad([x0, b0, z1], [x1, b1, z1], [x1, t1, z1], [x0, t0, z1]).quad([x1, b1, z0], [x0, b0, z0], [x0, t0, z0], [x1, t1, z0]).quad([x0, t0, z1], [x1, t1, z1], [x1, t1, z0], [x0, t0, z0]).quad([x0, b0, z0], [x1, b1, z0], [x1, b1, z1], [x0, b0, z1]);
  if (ends) G.quad([x0, b0, z0], [x0, b0, z1], [x0, t0, z1], [x0, t0, z0]).quad([x1, b1, z1], [x1, b1, z0], [x1, t1, z0], [x1, t1, z1]);
}
// a patch whose corners each have their own share of the color: how daylight dies away inside
function fade(G, q, k) {
  // At a clipped corner the two ends of the inner edge can meet. Keep only
  // the half of the patch with area, retaining each vertex's original shade.
  const wide = (a, b) => Math.abs(a[0] - b[0]) > .0001 || Math.abs(a[1] - b[1]) > .0001;
  for (let i = 1; i <= 2; i++) {
    if (i === 1 ? !wide(q[0], q[1]) : !wide(q[2], q[3])) continue;
    let n = G.c.length;
    G.tri(q[0], q[i], q[i + 1]);
    for (const corner of [0, i, i + 1]) for (let j = 0; j < 3; j++) G.c[n++] *= k[corner];
  }
}

function build(G, W, q, P, r, part) {
  const deck = deckOf(part), y1 = part[2] / 10, top = q.top || y1 + 1.07, { pitch, sp, po, col } = q, up = top - y1, U = [D[0], D[1]], V = [-D[1], D[0]], loc = p => [(p[0] - q.at[0]) * U[0] + (p[1] - q.at[1]) * U[1], (p[0] - q.at[0]) * V[0] + (p[1] - q.at[1]) * V[1]], n = P.length, pier = q.pier || shade(col, .97), con = (c = col, k = .05) => G.set(shade(c, 1 - k + r() * k * 2), .9, 0, 0, c === BRICK || c === '#81493a' ? 16 : 15);
  const E = P.map((a, i) => { const b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-d[1], d[0]], A = loc(a), B = loc(b), nx = N[0] * U[0] + N[1] * U[1], nz = N[0] * V[0] + N[1] * V[1], side = Math.abs(nx) > Math.abs(nz) ? nx > 0 ? 'E' : 'W' : nz > 0 ? 'S' : 'N', k = side === 'E' || side === 'W' ? 1 : 0; return { a, b, L, d, N, side, c0: A[k], c1: B[k] }; });
  // the outline 8 m in, corner by corner: where the dark begins
  const long = E.filter(e => e.L > 6), IN = Math.min(8, Math.min(...long.map(e => e.L)) * .5), off = e => [e.a[0] - e.N[0] * IN, e.a[1] - e.N[1] * IN]; if (long.length < 3) return;
  for (let i = 0; i < E.length; i++) { const e = E[i]; if (e.L <= 6) continue; for (const s of [-1, 1]) { let j = i; do j = (j + s + n) % n; while (E[j].L <= 6); const f = E[j], x = e.d[0] * f.d[1] - e.d[1] * f.d[0], o = off(e); let t = s < 0 ? 0 : e.L; if (Math.abs(x) > .3) { const g = off(f); t = ((g[0] - o[0]) * f.d[1] - (g[1] - o[1]) * f.d[0]) / x; } e[s < 0 ? 'i0' : 'i1'] = [o[0] + e.d[0] * t, o[1] + e.d[1] * t]; } }
  E.forEach((e, i) => { if (e.L > 6) return; let j = i, k = i; do j = (j - 1 + n) % n; while (E[j].L <= 6); do k = (k + 1) % n; while (E[k].L <= 6); e.i0 = E[j].i1; e.i1 = E[k].i0; });
  const nosed = []; // the cars at the walls so far: where two walls meet, two would stand in each other
  for (const e of E) if (!q.none?.[e.side]) face(G, e.a, e.b, (L, at) => {
    const xOf = c => (c - e.c0) / (e.c1 - e.c0) * L, rise = x => { if (!deck.split || L < 1) return 0; x = clamp(x, .4, L - .4); for (const d of [1.2, 2.5]) { const y = deck.at(...at(x, -d)); if (y !== y1) return y - y1; } return 0; }, tk = (x, k) => top + rise(x) - (q.rows ? q.rows[k] ?? 99 : k * pitch), gs = x => Math.max(W.groundAt(...at(x, 1.2)), -3), lo = Math.min(gs(.3), gs(L / 2), gs(L - .3)) - .9, bay = q.bays?.[e.side] || q.bay, IX = p => (p[0] - e.a[0]) * e.d[0] + (p[1] - e.a[1]) * e.d[1], door = q.door?.every(p => Math.abs((p[0] - e.a[0]) * e.N[0] + (p[1] - e.a[1]) * e.N[1]) < .3) ? q.door.map(IX).sort((a, b) => a - b) : null, x0 = IX(e.i0), x1 = IX(e.i1);
    // where the roof's edge bends or steps
    const bend = [0]; if (deck.split) for (let x = 1.5, a = rise(0), s = rise(1.5) - a; x < L - 1; x += 1.5) { const h = rise(x + 1.5), d = h - rise(x); if (Math.abs(d - s) > .04) { if (x - bend.at(-1) > 2 || Math.abs(d) > .6) bend.push(x); if (Math.abs(d) > .6) bend.push(x + 1.4); } s = d; } bend.push(L);
    // stretches with and without openings
    const cut = L > 6 ? (q.closed?.[e.side] ? [[0, L]] : (q.blank?.[e.side] || []).map(b => b.map(xOf).sort((a, b) => a - b).map(x => clamp(x, 0, L))).filter(b => b[1] - b[0] > .5)) : []; for (const b of [...(q.box || []).filter(b => !b[6]), ...(q.stair || [])]) { const [e0, e1, s0, s1] = b, on = e.side === 'E' ? Math.abs(loc(e.a)[0] - e1) < 1.2 : e.side === 'W' ? Math.abs(loc(e.a)[0] - e0) < 1.2 : e.side === 'S' ? Math.abs(loc(e.a)[1] - s1) < 1.2 : Math.abs(loc(e.a)[1] - s0) < 1.2; if (on) { const c = (e.side === 'E' || e.side === 'W' ? [s0, s1] : [e0, e1]).map(xOf).sort((a, b) => a - b).map(x => clamp(x, 0, L)); if (c[1] - c[0] > .5) cut.push([...c, 1]); } }
    cut.sort((a, b) => a[0] - b[0]); const runs = []; let x = 0; for (const c of [...cut, [L, L]]) { if (c[0] - x > .4) { let a = x; for (const b of bend) if (b > a + 3 && b < c[0] - 3 && Math.abs(rise(b + 1) - rise(b - .2)) > .6) { runs.push([a, b]); a = b; } runs.push([a, c[0]]); } x = Math.max(x, c[1]); }
    for (const [a, b, tower] of cut) { if (tower) continue; const m = Math.max(1, Math.round((b - a) / 4.6)), w = (b - a) / m, t0 = tk(a, 0), t1 = tk(b, 0); for (let i = 0; i < m; i++) { con(); bar(G, a + i * w + .012, a + (i + 1) * w - .012, lo, up4(i / m, 0, t0, t1), lo, up4((i + 1) / m, 0, t0, t1), -.28, .03); } G.set(shade(col, .5), .95); for (let k = 1; tk(a, k) > lo + 2; k++) G.quad([a, tk(a, k) - .02, .036], [b, tk(b, k) - .02, .036], [b, tk(b, k) + .012, .036], [a, tk(a, k) + .012, .036]);
      if (q.pier && q.closed?.[e.side]) for (let i = 0; i <= 4; i++) { con(q.pier); G.box(clamp(a + i * (b - a) / 4, a + .9, b - .9), (lo + t0) / 2, .02, 1.8, t0 - lo, .2); } }
    for (const [f, c0, c1, t, b] of q.panel || []) if (f === e.side && L > 6) { const [a, d] = [xOf(c0), xOf(c1)].sort((a, b) => a - b).map(x => clamp(x, 0, L)), m = Math.max(1, Math.round((d - a) / 6)), y = Math.max(b, lo); if (d - a > .5) for (let i = 0; i < m; i++) { con(); bar(G, a + (d - a) * i / m + .012, a + (d - a) * (i + 1) / m - .012, y, t, y, t, -.25, .045); } }
    for (const [a, b] of runs) { const m = Math.max(1, Math.round((b - a) / bay)), w = (b - a) / m;
      // piers, on the face or behind the bands
      if (L > 5) for (let i = 0; i <= m; i++) { const edge = i === 0 || i === m, z1 = po, z0 = po < 0 ? po - .62 : -.32, pw = q.pw * (edge && !q.pier ? .7 : 1), px = clamp(a + i * w, a + pw / 2, b - pw / 2), t = tk(px, 0) - (door && px > door[0] - pw / 2 && px < door[1] + pw / 2 ? up + .05 : po > 0 ? -.04 : .3), y0 = q.bare ? tk(px, 1) - .5 : lo; con(pier, .04); G.box(px, (y0 + t) / 2, (z0 + z1) / 2, pw, t - y0, z1 - z0); }
      for (let i = 0; i < m; i++) { const xa = a + i * w, xb = xa + w, xm = xa + w / 2, g = gs(xm), gate = GATES.some(([X, Z]) => { const [gx, gz] = at(xm, 0); return Math.hypot(gx - X, gz - Z) < w * .5 + 2.5; });
        for (let k = 0; k < 14; k++) { const ta = tk(xa, k), tb = tk(xb, k), t = (ta + tb) / 2; if (t < g + .25) break; const nx = tk(xm, k + 1), dp = k ? sp : q.sp0 || sp, foot = t - dp, last = nx < g + .5; let ba = ta - dp, bb = tb - dp;
          if (last) { const h = foot - g; if (h < 2.35 && !gate) ba = bb = Math.min(lo, ba, bb); // the last band runs into the ground
            else if (gate) { G.set('#b08a20', .6, .1, 0, 5).box(xm, g + 2.3, .25, Math.min(w - 1, 6.2), .16, .16); G.set('#8f9291', .5, .4); for (const s of [-1, 1]) G.bar([xm + s * 2.4, g + 2.35, .25], [xm + s * 2.4, foot, .1], .02, 4); G.set('#8d8a82', .9, 0, 0, 15).box(xm, g + .1, -1.6, .8, .34, 3.4).set('#3c4448', .5, .4).box(xm, g + .85, -1.4, .38, 1.25, .5); }
            else if (!q.open?.[e.side] && L > 5) { const wall = r() < .45; con(); if (wall) { bar(G, xa, xb, lo, foot + .02, lo, foot + .02, -.32, -.08, 0); if (r() < .55) G.set('#4f5250', .7, .3, 0, 17).box(xm, foot - .75, -.05, Math.min(3.2, w * .5), .9, .08); } else bar(G, xa, xb, lo, g + .95, lo, g + .95, -.3, -.06, 0); } }
          const j = Math.max(1, Math.round(w / (q.joint || 99))), z1 = 0; for (let c = 0; c < j; c++) { const f0 = c / j, f1 = (c + 1) / j; con();
            const p0 = xa + w * f0 + .012, p1 = xa + w * f1 - .012, band = (u, v, drop = 0) => { const g0 = (u - xa) / w, g1 = (v - xa) / w; bar(G, u, v, ba + (bb - ba) * g0, ta + (tb - ta) * g0 - drop, ba + (bb - ba) * g1, ta + (tb - ta) * g1 - drop, -.2, z1, k === 0 || j > 1); };
            if (k || !door || door[1] <= p0 || door[0] >= p1) bar(G, p0, p1, ba + (bb - ba) * f0, ta + (tb - ta) * f0, ba + (bb - ba) * f1, ta + (tb - ta) * f1, -.2, z1, k === 0 || j > 1);
            else { const m0 = Math.max(p0, door[0]), m1 = Math.min(p1, door[1]); if (m0 > p0 + .01) band(p0, m0); band(m0, m1, up); if (m1 < p1 - .01) band(m1, p1); } }
          if (q.score) { G.set(shade(col, .62), .95); const s = Math.round(w / q.score); for (let c = 1; c < s; c++) { const X = xa + w * c / s, T0 = tk(X, k); G.quad([X - .02, T0 - sp + .02, .008], [X + .02, T0 - sp + .02, .008], [X + .02, T0 - .02, .008], [X - .02, T0 - .02, .008]); } }
          if (last) break;
          // people's cars, nose to the wall: all that shows over it is glass and roof
          const f = tk(xm, k + 1) - up; if (L > 12 && f > g + .8 && k < 9) for (let c = xa + 1.6; c < xb - 1.2; c += 2.7) { if (r() > .4) continue; const y = tk(c, k + 1) - up, l = 1.5 + r() * .5, paint = ['#8e9294', '#2a2d31', '#b9b8b2', '#54201f', '#25344e', '#5a5d5f'][r() * 6 | 0]; const spot = at(c, -3.1 - l / 2); if (nosed.some(([p, h]) => Math.abs(h - y) < 1 && Math.hypot(p[0] - spot[0], p[1] - spot[1]) < 2.5)) continue; nosed.push([spot, y]); G.set('#15191c', .3, .2).box(c, y + 1.16, -3.1 - l / 2, 1.42, .5, l + .9); G.set(shade(paint, .55), .45, .2).box(c, y + 1.45, -3.2 - l / 2, 1.3, .07, l); }
        } }
      if (q.fins?.[e.side]) { const s = Math.round((b - a) / .92), t = top - .25; for (let i = 0; i < s; i++) { const X = a + (i + .5) * (b - a) / s, y = Math.max(gs(X) + 2.9, tk(X, 4) - sp); G.set(shade(col, 1.02 + r() * .1), .85, 0, 0, 15).box(X, (y + t) / 2, .2, .16, t - y, .38); } }
    }
    for (const [t, b] of q.bands || []) for (const [a, c] of runs.length ? [[runs[0][0], runs.at(-1)[1]]] : []) { con(q.pier || col, .02); const d = rise(a), f = rise(c); bar(G, a, c, b + d, t + .05 + d, b + f, t + .05 + f, -.2, Math.max(po, 0) + .06); }
    // floors and ceilings fade to black over the first bay; behind that nobody can see
    // The lights span the whole wall. A later ramp segment can expose
    // another story below the first one, so track floors lit on this wall.
    let litFloors = 0;
    const H = [[0, .5], [.4, .2], [1, .05]]; for (let bi = 0; bi + 1 < bend.length; bi++) for (let k = 0; k < 14; k++) { const u0 = bend[bi] / L, u1 = bend[bi + 1] / L, pt = (f, y0, y1) => { const a = x0 * f, b = L + (x1 - L) * f; const pair = [[a + (b - a) * u0, y0, -IN * f], [a + (b - a) * u1, y1, -IN * f]];
        // At Main's high turn even the next floor down can cross the
        // exposed ramp when projected inward from the wall.
        if (k === 1 && q.name === 'main_street_garage') {
          for (const p of pair) p[1] = Math.min(p[1], deck.at(...at(p[0],p[2])) - .4);
        }
        return pair; }, fa = tk(bend[bi] + .01, k) - up, fb = tk(bend[bi + 1] - .01, k) - up; if (Math.max(fa, fb) < lo) break; for (let h = 0; h < 2; h++) { const [f0, k0] = H[h], [f1, k1] = H[h + 1], s = Math.max(f0, .03);
        for (const [dy, j, c] of k ? [[0, 1, '#8b8881'], [-.32, .72, '#a7a398']] : deck.soffit ? [] : [[-.32, .72, '#a7a398']]) { const [A0, B0] = pt(s, fa + dy, fb + dy), [A1, B1] = pt(f1, fa + dy, fb + dy); G.set(c, .95, 0, 0, 15); dy ? fade(G, [A1, B1, B0, A0], [k1 * j, k1 * j, k0 * j, k0 * j]) : fade(G, [A0, B0, B1, A1], [k0 * j, k0 * j, k1 * j, k1 * j]); } }
      if (L > 14 && k >= litFloors) {
        litFloors = k + 1;
        for (let c = 5; c < L - 4; c += 9.5) G.set('#e8dcc0', .7, 0, -.35).box(c, tk(c, k) - up - .42, -3.6, 1.2, .07, .14);
      }
    }
    G.set(col, .95); if (x1 - x0 > .1) { const t = Math.min(...bend.map(x => tk(x, 0))) - up - .3; fade(G, [[x0, lo - 1, -IN], [x1, lo - 1, -IN], [x1, t, -IN], [x0, t, -IN]], [.045, .045, .06, .06]); }
    if (L > 14) { const m = Math.round(L / 8.5); G.set(shade(col, .16), .95); for (let i = 1; i < m; i++) { const X = L * i / m; if (X > x0 && X < x1) { const t = deck.at(...at(X, -IN + .6)) - .4; G.box(X, (lo + t) / 2, -IN + .6, .55, t - lo, .55); } } }
  });
  // At a transverse turn the ceiling projected in from the perimeter
  // can poke through a lower aisle. Follow the slab all the way across.
  if (deck.soffit) for (const [[ring], height] of deck.split) {
    const pts = ring.map(([x,z]) => new T.Vector2(x,z));
    G.set('#585754', .95, 0, 0, 15);
    for (const tri of T.ShapeUtils.triangulateShape(pts, [])) {
      G.tri(...tri.map(i => { const [x,z] = ring[i]; return [x,height(x,z)-.32,z]; }));
    }
  }
  // where a ramp runs down below the deck beside it: the deck's edge, and a low wall along it
  for (const [rs, h] of deck.split || []) for (const R of rs) R.forEach((a, i) => { const b = R[(i + 1) % R.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) return; const m = Math.ceil(L / 4), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], side = [-1, 1].find(s => { const x = (a[0] + b[0]) / 2 - d[1] * s * .3, z = (a[1] + b[1]) / 2 + d[0] * s * .3; return Math.abs(deck.at(x, z) - h(x, z)) > 1e-3; }); if (!side) return;
    // A change of grade on a continuous slab has no exposed edge.
    if (deck.soffit) {
      const level = t => deck.at((a[0]+b[0])/2 - d[1]*t, (a[1]+b[1])/2 + d[0]*t);
      if (Math.abs(level(.01)-level(-.01)) < .02) return;
    }
    for (let j = 0; j < m; j++) { const at2 = (t, o) => [a[0] + d[0] * t - d[1] * side * o, a[1] + d[1] * t + d[0] * side * o], t0 = L * j / m, t1 = L * (j + 1) / m, y0 = h(...at2(t0, 0)), y2 = h(...at2(t1, 0)), n0 = deck.at(...at2(t0 + .05, .3)), n1 = deck.at(...at2(t1 - .05, .3)); if (n0 + n1 - y0 - y2 < .04 || Math.min(...E.map(e => Math.abs((at2((t0 + t1) / 2, .3)[0] - e.a[0]) * e.N[0] + (at2((t0 + t1) / 2, .3)[1] - e.a[1]) * e.N[1]))) < .5) continue;
      const w = n0 + n1 - y0 - y2 > .7 ? .95 : 0, v = (p, y) => [p[0], y, p[1]], A = at2(t0, 0), B = at2(t1, 0), C = at2(t1, .2), D2 = at2(t0, .2); con(); for (const q3 of [[v(A, Math.min(y0, n0) - .1), v(B, Math.min(y2, n1) - .1), v(B, n1 + w), v(A, n0 + w)], [v(C, n1 - .05), v(D2, n0 - .05), v(D2, n0 + w), v(C, n1 + w)], [v(A, n0 + w), v(B, n1 + w), v(C, n1 + w), v(D2, n0 + w)]].slice(0, w ? 3 : 1)) G.quad(...(side < 0 ? q3 : q3.slice().reverse())); } });
  // towers, set out in the garage's own frame
  G.push(q.at[0], 0, q.at[1], 0, Math.atan2(-U[1], U[0])); const gAt = (e, s) => W.groundAt(q.at[0] + U[0] * e + V[0] * s, q.at[1] + U[1] * e + V[1] * s), low = (e0, e1, s0, s1) => Math.min(...[[e0, s0], [e1, s0], [e0, s1], [e1, s1]].map(p => gAt(...p))) - .8;
  for (const [e0, e1, s0, s1, t, win, foot] of q.box || []) { const y = foot || low(e0, e1, s0, s1), w = e1 - e0, d = s1 - s0, c = q.brick || col, cx = (e0 + e1) / 2, cz = (s0 + s1) / 2; for (let b = y; b < t - .1; b += 6.5) { const h = Math.min(6.48, t - b); con(c, .03); G.box(cx, b + h / 2, cz, w, h, d); G.set(shade(c, .55), .95).box(cx, b + h + .01, cz, w - .04, .03, d - .04); }
    con(shade(c, 1.05)); G.box(cx, t + .06, cz, w + .16, .2, d + .16); G.set('#a5a49e', .9, 0, 0, 15).box(cx, t + .17, cz, w - .3, .03, d - .3);
    if (win) for (let b = t - 3.6; b > y + 5; b -= win * 1.12) for (const [px, pz, a] of [[cx - w * .22, s0, Math.PI], [cx + w * .22, s0, Math.PI], [cx - w * .22, s1, 0], [e0, cz, -Math.PI / 2], [e1, cz, Math.PI / 2]]) { G.push(px, b, pz, 0, a); G.set(shade(c, .6), .9).box(0, 0, .02, 1.02, 1.02, .05).set('#1a2024', .2, .4, r() < .3 ? -.3 : 0).box(0, 0, .035, .84, .84, .05); G.pop(); }
    const dy = Math.max(gAt(cx, s0 - .5), gAt(cx, s1 + .5)); if (!foot && dy < t - 8) for (const [pz, a] of [[s0, Math.PI], [s1, 0]]) { const g = gAt(cx + .8, pz + (a ? -.6 : .6)); G.push(cx + (a ? -.8 : .8), g, pz, 0, a); G.set('#4a4f4e', .6, .3, 0, 5).box(0, 1.05, .03, 1, 2.16, .08).set('#2b2e2e', .6, .3).box(0, 1.05, .02, 1.16, 2.3, .06); G.pop(); } }
  for (const [e0, e1, s0, s1, t, f] of q.stair || []) { const y = low(e0, e1, s0, s1) + .75, out = f === 'S' ? s1 : s0, back = f === 'S' ? s0 : s1, sg = f === 'S' ? 1 : -1, w = e1 - e0, cx = (e0 + e1) / 2, cz = (s0 + s1) / 2; // flights in the open between a wall and four posts, under a thin roof
    con(col, .02); G.box(cx, (y + t) / 2 - .4, back + sg * .3, w, t - y + .8, .3); for (const e of [e0 + .25, e1 - .25]) { con(); G.box(e, (y + t) / 2 - .4, back + sg * 1.1, .5, t - y + .8, 1.9); G.set('#6e716f', .6, .4).box(e, (y + t) / 2 - .4, out - sg * .3, .24, t - y + .6, .24); }
    for (let k = 1, a = y; k < 12; k++) { let b = y1 - (12 - k) * pitch; if (b < y + 1.4) { continue; } const m = (a + b) / 2, zi = back + sg * 1.35, zo = back + sg * 2.75, R = (u0, y0, u1, y1, z) => { G.set('#8d8a82', .9, 0, 0, 15); G.bar([u0, y0 - .18, z - .42], [u1, y1 - .18, z - .42], .16, 4).bar([u0, y0 - .18, z + .42], [u1, y1 - .18, z + .42], .16, 4); G.quad([u0, y0, z - .6], [u1, y1, z - .6], [u1, y1, z + .6], [u0, y0, z + .6]); G.set('#33373a', .5, .5); for (const q2 of [z - .6, z + .6]) { G.bar([u0, y0 + 1, q2], [u1, y1 + 1, q2], .03, 4).bar([u0, y0 + .55, q2], [u1, y1 + .55, q2], .016, 4); for (let i = 0; i <= 3; i++) { const g = i / 3, X = u0 + (u1 - u0) * g, Y = y0 + (y1 - y0) * g; G.bar([X, Y, q2], [X, Y + 1, q2], .02, 4); } } };
      const xa = e0 + 1.9, xb = e1 - 1.9; R(xa, a, xb, m, zo); R(xb, m, xa, b, zi); con(); G.box(xb + .7, m - .1, (zi + zo) / 2, 1.5, .2, 2.7).box(xa - .7, b - .1, (zi + zo) / 2, 1.5, .2, 2.7); a = b; }
    G.set('#9ea09b', .5, .4, 0, 5).box(cx, t + .1, cz, w + 2, .22, s1 - s0 + 2); }
  if (q.link) { const [e0, e1, s0, s1] = q.link, cz = (s0 + s1) / 2; for (let k = 0; y1 - k * pitch > low(e0, e1, s0, s1) + 1.5; k++) { const y = y1 - k * pitch; con(); G.box((e0 + e1) / 2, y - .15, cz, e1 - e0, .3, s1 - s0); G.set('#33373a', .5, .5).bar([e0 + .1, y + 1.05, s0], [e0 + .1, y + 1.05, s1], .03, 4); for (let i = 0; i <= 12; i++) G.bar([e0 + .1, y, s0 + (s1 - s0) * i / 12], [e0 + .1, y + 1.05, s0 + (s1 - s0) * i / 12], .014, 4); } G.set('#9ea09b', .5, .4, 0, 5).box((e0 + e1) / 2 - .3, 48.35, cz, 7.4, .24, 17); }
  if (q.drum) { const [e, s, R, t] = q.drum, y = low(e - R, e + R, s - R, s + R); con(); G.cyl(e, (y + t) / 2, s, R, t - y, 24); G.set(shade(col, 1.08), .8).cyl(e, t + .1, s, R + .15, .25, 24); }
  for (const [e0, e1, s0, s1] of q.solar || []) { const y = y1; G.set('#8c908f', .5, .5); for (const e of [e0 + 2, (e0 + e1) / 2, e1 - 2]) { const c = (s0 + s1) / 2; G.bar([e, deck.at(q.at[0] + U[0] * e + V[0] * c, q.at[1] + U[1] * e + V[1] * c) - .1, (s0 + s1) / 2], [e, y + 3.6, (s0 + s1) / 2], .14, 6); G.bar([e, y + 3.2, s0 + .3], [e, y + 4.2, s1 - .3], .09, 4); } for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const X = e0 + (i + .5) * (e1 - e0) / 12, w = (s1 - s0) / 4, S0 = s0 + j * w + .04, S1 = S0 + w - .08, Y = v => y + 3.35 + (v - s0) / (s1 - s0); G.set(shade('#131c2b', .85 + r() * .4), .5, .1); bar(G, X - .92, X + .92, Y(S0), Y(S0) + .05, Y(S0), Y(S0) + .05, S0, S0 + .02, 0); G.quad([X - .92, Y(S0) + .05, S0], [X - .92, Y(S1) + .05, S1], [X + .92, Y(S1) + .05, S1], [X + .92, Y(S0) + .05, S0]).quad([X + .92, Y(S0), S0], [X + .92, Y(S1), S1], [X - .92, Y(S1), S1], [X - .92, Y(S0), S0]); } }
  if (q.poles) { const l = P.map(loc), S = l.map(p => p[1]), X = l.map(p => p[0]), a = Math.min(...S), b = Math.max(...S), c = (Math.min(...X) + Math.max(...X)) / 2, m = Math.round((b - a) / 26); for (let i = 0; i < m; i++) { const s = a + (i + .5) * (b - a) / m;
    // Sink the base 25 mm so its downhill rim meets even the steepest ramp.
    const y = deck.at(q.at[0] + U[0] * c + V[0] * s, q.at[1] + U[1] * c + V[1] * s) - .025;
    G.set('#5d605e', .5, .5).cyl(c, y + .4, s, .3, .8, 10).bar([c, y + .7, s], [c, y + 6.4, s], .075, 6); for (const v of [-1, 1]) G.set('#4b4e4d', .5, .5).box(c + v * .7, y + 6.4, s, 1.1, .12, .36).set('#efe6cf', .5, 0, -.3).box(c + v * .8, y + 6.33, s, .7, .03, .26); } }
  G.pop();
}
// a stair or lift head on a roof
function head(G, W, q, P, y0, y1, r) { for (let i = 0; i < P.length; i++) face(G, P[i], P[(i + 1) % P.length], L => { G.set(shade(q.col, .95 + r() * .08), .9, 0, 0, 15); bar(G, 0, L, y0 - .3, y1, y0 - .3, y1, -.25, 0); G.set(shade(q.col, .55), .95).box(L / 2, y1 - 1.3, .004, L, .03, .01); G.set('#8d8c86', .7, .2).box(L / 2, y1 + .03, -.1, L + .06, .08, .34); if (L > 5 && L < 16 && r() < .7) G.set('#4a4f4e', .6, .3, 0, 5).box(L * .4, y0 + 1.2, .03, 1.1, 2.2, .07); }); }
// where OpenStreetMap puts a garage's way in (ODbL, see LICENSE.md)
const GATES = [[21.4, -539.1], [-41.5, -464.3], [525.2, 133], [503.6, 84.7], [4.4, -105.3], [-58.2, -118], [-35.7, -67.8], [-453.8, 358.3], [-467.7, 326.5], [-423.5, 298], [677.4, -376.6], [690.4, -393.2], [804, -388.1], [729.3, -415.2], [862.6, -418]];

export function garages(W, add) {
  const by = new Map(), box = P => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
  const all = W.city.parts.map(p => [p, garageLook(p)]).filter(q => q[1] && !q[1].skip), main = all.filter(q => !q[1].cap).map(([p, q]) => ({ q, part: p, P: ringOf(p)[0], G: q.name && by.get(q.name) || new Geo(), r: rng(1000 + p[4]) })).map(m => (m.q.name && by.set(m.q.name, m.G), m));
  for (const m of main) { m.b = box(m.P); build(m.G, W, m.q, m.P, m.r, m.part); }
  for (const [p, q] of all) if (q.cap) { // stair heads on the roofs, and small garages
     const [P] = ringOf(p), [x, z] = q.at, m = main.find(m => x > m.b[0] - 8 && x < m.b[2] + 8 && z > m.b[1] - 8 && z < m.b[3] + 8), y0 = p[1] / 10; const G = m ? m.G : new Geo(), k = m ? m.q : q; if (m && y0 > W.groundAt(x, z) + 5) head(G, W, k, P, y0, p[2] / 10, m.r); else { build(G, W, { ...q, cap: 0 }, P, rng(7 + p[4]), p); if (!m) main.push({ q, P, G, b: box(P) }); } }
  main.forEach((m, i) => { if (main.findIndex(q => q.G === m.G) !== i) return; const o = add(m.G, 0, 0, 0); o.name = m.q.name || 'garage_' + Math.round(m.q.at[0]) + '_' + Math.round(m.q.at[1]); o.material = lit(); });
}
