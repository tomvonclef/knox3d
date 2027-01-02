// Lone Tree Pass, 200 block of South Gay Street: three stories along Gay, a
// seven-story tower on the alley, and a raised courtyard between them. The
// fronts follow the elevations that the Design Review Board saw in April 2022.
// The color of the brick, the dark window heads, the eaves and the sign frames
// follow a photograph of August 14, 2026. No open photograph shows the other
// sides, so those are as drawn. See references/gay-street.md#200-block-lone-tree-pass.
import { rng } from './common.js';
import { face, lit } from './crossover.js';
import { curtain, guard, sheet } from './ballpark.js';
import { pierced } from './ballparkFlats.js';
import * as P from './loneTreePlan.js';

const { T, COURT, FLOORS, SECOND, THIRD, ROOF, FASCIA, SCREEN, PARAPET, OVERRUN, WELL, STEPS, RAMP, ENTRY, PATIO } = P;
const BRICK = '#8f8279', GREY = '#5d5651', PALE = '#c9cbc1', WHITE = '#dddcd3', BLACK = '#34363a', STONE = '#cabfa8', CONCRETE = '#a3a29c', FRAME = '#26282b', DECK = '#c6cacd';
const GLASS = ['#27303a', '#303b46', '#3a4650', '#222a32'];
const brick = (g, c = BRICK) => g.set(c, .93, 0, 0, 16), panel = (g, c) => g.set(c, .62, .12, 0, 5), plain = (g, c, rough = .9) => g.set(c, rough, 0, 0, 5), metal = g => g.set(FRAME, .5, .3), concrete = g => g.set(CONCRETE, .93, 0, 0, 15);
const slab = (g, x0, x1, y0, y1, z0, z1) => g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
const flat = (g, x0, x1, y0, y1, z) => g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
// Glass in a flat frame, 7 cm proud of it. head: a dark panel over the glass.
function pane(g, r, [x0, x1, y0, y1], { cols = 1, z = -.22, glow = .3, head = 0, rows = [] } = {}) {
  const on = r() < glow, top = y1 - head;
  g.set(on ? '#3a3226' : GLASS[r() * 4 | 0], .1, .5, on ? -.75 : 0); flat(g, x0, x1, y0, top, z);
  metal(g); const t = .07, f = z + .07;
  for (let i = 0; i <= cols; i++) { const x = x0 + (x1 - x0 - t) * i / cols; flat(g, x, x + t, y0, top, f); }
  for (const y of [y0, ...rows, top - t]) flat(g, x0 + t, x1 - t, y, y + t, f + .01);
  if (head) { panel(g, BLACK); flat(g, x0, x1, top, y1, f + .02); }
}
function balcony(g, x0, x1, y, out = 1.5) {
  panel(g, '#4a4d50'); slab(g, x0, x1, y - .22, y - .02, .02, out); metal(g);
  for (const h of [.12, 1.07]) { g.bar([x0, y + h, out - .04], [x1, y + h, out - .04], .05, 4, 1, true); for (const x of [x0 + .03, x1 - .03]) g.bar([x, y + h, 0], [x, y + h, out - .04], .05, 4, 1, true); }
  const n = Math.max(2, Math.round((x1 - x0) / 1.1)); for (let i = 0; i <= n; i++) g.bar([x0 + .03 + (x1 - x0 - .06) * i / n, y - .02, out - .04], [x0 + .03 + (x1 - x0 - .06) * i / n, y + 1.07, out - .04], .04, 4, 1, true);
}
// A shallow balcony behind a perforated metal rail
function juliet(g, x0, x1, y) {
  metal(g); slab(g, x0 - .1, x1 + .1, y - .14, y - .02, .02, .55); g.set('#3d4043', .7, .2);
  flat(g, x0 - .1, x1 + .1, y + .08, y + 1, .54); for (const x of [x0 - .1, x1 + .1]) g.quad([x, y + .08, .02], [x, y + .08, .54], [x, y + 1, .54], [x, y + 1, .02]);
  metal(g); g.bar([x0 - .1, y + 1.04, .54], [x1 + .1, y + 1.04, .54], .06, 4, 1, true);
}
const wallLight = (g, x, y, z = .22) => { metal(g); g.box(x, y, z, .13, .42, .16); g.set('#ffe3b0', .5, 0, -.9); g.box(x, y, z, .1, .46, .1); };
const shrub = (g, r, x, y, z, size) => { g.set(['#4c6336', '#587043', '#3f5730'][r() * 3 | 0], .96); g.sph(x, y + size * .35, z, size * (.8 + r() * .35), 6, 4, .8, 0, r() * 6); };

// ---- the tower
export function tower(g, W, walls) {
  const r = rng(215), gy = (u, v) => W.groundAt(...P.point(u, v)), HEAD = 43.2;
  const L2 = FLOORS[0], upper = FLOORS.slice(1);
  // windows: [from, to, floors, lowest, highest above the floor, options]
  const wall = (a, b, y0, cells, tone, { rows = [], cols = [] } = {}) => face(g, a, b, L => {
    const holes = cells.flatMap(([x0, x1, floors, lo, hi, o]) => floors.map(y => [x0, x1, y + lo, y + hi, o === 'open' ? 0 : 1, o]));
    pierced(g, L, y0, PARAPET, holes, tone, { rows, cols, deep: .22 });
    for (const q of holes) if (q[5] !== 'open') pane(g, r, q, q[5]);
    for (const [x0, x1, floors, , , o] of cells) if (o?.balcony) for (const y of floors) balcony(g, x0 - .35, x1 + .35, y);
    g.recordWall(walls, 0, -.02, L, -.02, cells.some(c => c[5] === 'open') ? 43.5 : y0 + .05, 65); // every opening but the alley's bay has glass in it
  });
  const full = { cols: 2 }, slide = { cols: 2, balcony: true };
  // toward the courtyard, from Summit Hill on the left
  { const X = px => (px - 1084) / 10.58, piers = [1167, 1232, 1297, 1377, 1456, 1521, 1572], bays = [[1198, 1226], [1258, 1285], [1327, 1367], [1384, 1424], [1452, 1480], [1514, 1554]];
    const shops = piers.slice(1).map((p, i) => [X(piers[i]) + .75, X(p) - .6, [COURT], .02, 3.1, { cols: 4, rows: [COURT + 2.3], glow: .6, z: -.2 }]);
    wall([T.u0, T.v1], [T.u1, T.v1], HEAD - 3.9, [
      [X(1102), X(1160), [COURT], .02, 3.5, { cols: 4, rows: [COURT + 2.4], glow: .6 }], ...shops, [X(1592), X(1652), [COURT], .02, 3.1, { cols: 4, rows: [COURT + 2.3], glow: .6 }],
      [X(1086), X(1120), [L2, ...upper], -.05, 2.75, full], [X(1129), X(1165), [L2, ...upper], .05, 2.5, slide],
      ...bays.map(([a, b]) => [X(a), X(b), upper, .05, 2.5, slide]), ...bays.map(([a, b]) => [X(a), X(b), [L2], .35, 2.5, full]), ...[[1241, 1250], [1484, 1493]].map(([a, b]) => [X(a), X(b), upper, .05, 2.5]),
      [X(1589), X(1625), upper, .05, 2.5, slide], [X(1636), X(1668), upper, -.05, 2.75, full], [X(1634), X(1652), [L2], .6, 2.5]
    ], (g, x, y) => (y > 63.9 ? panel(g, PALE) : x < X(1167) ? panel(g, BLACK) : x < X(1181) ? (y < L2 ? g.set(STONE, .9, 0, 0, 23) : panel(g, WHITE)) : x > X(1585) ? (y > FLOORS[1] ? panel(g, BLACK) : brick(g, GREY)) : x > X(1572) ? panel(g, WHITE) : y < FLOORS[1] ? brick(g) : panel(g, PALE)), { rows: [L2, FLOORS[1], 63.9], cols: [1167, 1181, 1572, 1585].map(X) });
    face(g, [T.u0, T.v1], [T.u1, T.v1], L => {
      metal(g); for (const [x0, x1] of shops) slab(g, x0 - .1, x1 + .1, COURT + 3.2, COURT + 3.42, .02, 1.1);
      for (const px of piers.slice(1, 6)) { brick(g); slab(g, X(px) - .45, X(px) + .45, COURT, L2 + 2.9, 0, .3); wallLight(g, X(px), COURT + 2.5, .38); }
      panel(g, BLACK); slab(g, 0, X(1167), 63.5, 63.9, .01, .35); slab(g, X(1585), L, 63.5, 63.9, .01, .35);
    }); }
  // toward Summit Hill Drive, from the alley on the left
  { const X = px => (px - 409) / 10.5;
    wall([T.u0, T.v0], [T.u0, T.v1], HEAD, [
      [X(414), X(431), [L2, ...upper], .4, 2.5, full], [X(450), X(459), [L2, ...upper], 1.55, 2.2], [X(485), X(493), [L2, ...upper], .4, 2.5], [X(509), X(518), [L2, ...upper], .4, 2.5],
      [X(543), X(567), [L2, ...upper], -.05, 2.75, full], [X(579), X(606), [L2, ...upper], -.05, 2.75, full]
    ], (g, x, y) => (x > X(537) && y < 63.9 ? panel(g, BLACK) : x > X(523) && x < X(537) ? panel(g, WHITE) : x < X(478) && y < 50.4 ? brick(g, GREY) : panel(g, PALE)), { rows: [50.4, 63.9], cols: [478, 523, 537].map(X) }); }
  // toward Vine Avenue, from the courtyard on the left
  { const X = px => (px - 470) / 10.46;
    wall([T.u1, T.v1], [T.u1, T.v0], HEAD, [
      [X(473), X(504), upper, -.05, 2.75, full], [X(515), X(531), upper, -.05, 2.75], [X(563), X(571), upper, .4, 2.5], [X(588), X(596), upper, .4, 2.5], [X(622), X(630), [L2, ...upper], 1.55, 2.2], [X(655), X(672), [L2, ...upper], .4, 2.5, full],
      [X(487), X(520), [L2], .5, 2.5, full], [X(562), X(603), [L2], .5, 2.5, { cols: 4 }]
    ], (g, x, y) => (y < FLOORS[1] ? brick(g, x < X(547) ? GREY : BRICK) : x < X(547) && y < 63.9 ? panel(g, BLACK) : x > X(547) && x < X(560) ? panel(g, WHITE) : panel(g, PALE)), { rows: [FLOORS[1], 63.9], cols: [547, 560].map(X) });
    face(g, [T.u1, T.porch], [T.u1, T.v0], L => { brick(g); g.quad([0, 33, 0], [L, 33, 0], [L, HEAD, 0], [0, HEAD, 0]); }); }
  // toward the alley, from Vine on the left
  { const X = px => (px - 1086) / 10.6, bay = [X(1227), X(1480)], odd = [[1275, 1337, 5], [1372, 1433, 4], [1275, 1337, 3], [1300, 1337, 2], [1388, 1433, 2], [1370, 1433, 1], [1275, 1320, 0], [1388, 1433, 0]], floor = 40.5, back = 5.2;
    wall([T.u1, T.v0], [T.u0, T.v0], 37.5, [
      [...bay, [floor], -.3, 3, 'open'], [X(1090), X(1102), upper, .4, 2.5], [X(1121), X(1132), upper, .4, 2.5], [X(1624), X(1636), upper, .4, 2.5], [X(1652), X(1663), upper, .4, 2.5], [X(1090), X(1132), [L2], .5, 2.5, { cols: 4 }], [X(1624), X(1663), [L2], .5, 2.5, { cols: 3 }],
      ...odd.map(([a, b, i]) => [X(a), X(b), [FLOORS[i]], .4, 2.5, { cols: 4 }]), [X(1216), X(1225), [L2, ...upper], .4, 2.5], [X(1484), X(1492), [L2, ...upper], .4, 2.5]
    ], (g, x, y) => { const stair = x > X(1162) && x < X(1227) || x > X(1480) && x < X(1575); if (x < X(1162) && y < FLOORS[1]) brick(g); else if (x > X(1575) && y < 50.4) brick(g, GREY); else if (y < 43.5) concrete(g); else panel(g, stair ? WHITE : y < 62.9 && (x < X(1135) && y > FLOORS[1] || x > X(1620) && y > FLOORS[3] - .2) ? BLACK : PALE); }, { rows: [43.5, FLOORS[1], 50.4, FLOORS[3] - .2, 62.9], cols: [1135, 1162, 1227, 1480, 1575, 1620].map(X) });
    face(g, [T.u1, T.v0], [T.u0, T.v0], () => {
      const [a, b] = bay; concrete(g); flat(g, a, b, floor - .3, floor + 3, -back); for (const x of bay) g.quad([x, floor - .3, -back], [x, floor - .3, 0], [x, floor + 3, 0], [x, floor + 3, -back]);
      g.quad([a, floor + .03, 0], [b, floor + .03, 0], [b, floor + .03, -back], [a, floor + .03, -back]); plain(g, '#74736f'); g.quad([a, floor + 3, -back], [b, floor + 3, -back], [b, floor + 3, 0], [a, floor + 3, 0]);
      concrete(g); slab(g, a + 2, a + 2.6, floor, floor + 3, -1.1, -.5); slab(g, b - 2.6, b - 2, floor, floor + 3, -1.1, -.5); // the two columns at the edge of the bay
      panel(g, '#55654f'); for (const x of [a + 4.2, a + 6.4]) slab(g, x, x + 1.5, floor, floor + 1.7, -3.9, -2.3); panel(g, '#4d5358'); slab(g, b - 9, b - 3, floor, floor + 1.9, -4.2, -2); panel(g, '#6b6d6c'); slab(g, b - 12.4, b - 10.6, floor, floor + 1.8, -4.6, -3);
      // dark surrounds on the odd windows
      metal(g); for (const [p, q, i] of odd) { const x0 = X(p), x1 = X(q), y0 = FLOORS[i] + .4, y1 = FLOORS[i] + 2.5; slab(g, x0 - .12, x1 + .12, y1, y1 + .12, .01, .14); slab(g, x0 - .12, x1 + .12, y0 - .12, y0, .01, .14); for (const x of [x0 - .12, x1]) slab(g, x, x + .12, y0, y1, .01, .14); }
    }); }
  // the ground floor steps in behind piers at both ends
  const glassWall = (a, b, y0) => face(g, a, b, L => { metal(g); flat(g, 0, L, 36, y0 + .02, -.05); pane(g, r, [0, L, y0, HEAD - .1], { cols: Math.round(L / 1.5), rows: [y0 + 2.4], glow: .7, z: -.05 }); });
  glassWall([T.summit, T.v0 + .5], [T.summit, T.lobby], COURT); glassWall([T.corner, T.lobby], [T.corner, T.v1 - .2], COURT); glassWall([T.vine, T.v1 - .2], [T.vine, T.porch], COURT);
  brick(g, GREY); g.quad([T.corner, 36, T.lobby], [T.summit, 36, T.lobby], [T.summit, HEAD, T.lobby], [T.corner, HEAD, T.lobby]); brick(g); g.quad([T.u1, 36, T.porch], [T.vine, 36, T.porch], [T.vine, HEAD, T.porch], [T.u1, HEAD, T.porch]);
  plain(g, '#8b8a84'); for (const [a, b] of [[T.u0, T.summit], [T.vine, T.u1]]) g.quad([a, HEAD, T.v0], [b, HEAD, T.v0], [b, HEAD, T.v1], [a, HEAD, T.v1]);
  for (const [u0, u1, v0, v1, c] of [[T.u0 + .05, -27.5, T.v0 + .03, -19.5, GREY], [T.u0 + .05, -26.7, -15.5, -14.2, GREY], [T.u0 + .05, -27.2, -9.3, -8.4, STONE]]) { c === STONE ? g.set(c, .9, 0, 0, 23) : brick(g, c); slab(g, u0, u1, 36, HEAD, v0, v1); }
  for (const v of [-14.3, -7.6, -1.6]) { brick(g, GREY); slab(g, 25.3, T.u1 - .04, 33, HEAD, v - .55, v + .55); }
  metal(g); slab(g, T.u0 - 1, T.u0, HEAD - .25, HEAD - .02, T.v0 + .3, -10.4);
  // Vine side: the floor stands on a board-marked concrete wall
  concrete(g); g.quad([T.u1 - .1, 33, T.v1], [T.u1 - .1, 33, T.porch], [T.u1 - .1, COURT + .15, T.porch], [T.u1 - .1, COURT + .15, T.v1]); sheet(g, [[T.vine, T.porch], [T.u1 - .1, T.porch], [T.u1 - .1, T.v1], [T.vine, T.v1]], COURT);
  guard(g, [[T.u1 - .2, T.v1], [T.u1 - .2, T.porch]], COURT, { tall: 1.07, bars: 4, every: 2, color: FRAME });
  // Summit Hill side: the lobby's floor and the steps up to it
  concrete(g); sheet(g, [[ENTRY.u, T.v0 + .5], [T.summit, T.v0 + .5], [T.summit, T.lobby], [ENTRY.u, T.lobby]], COURT); g.quad([ENTRY.u, 35.5, T.v0 + .5], [ENTRY.u, 35.5, T.lobby], [ENTRY.u, COURT, T.lobby], [ENTRY.u, COURT, T.v0 + .5]);
  P.stairs(W).entry.forEach((f, i) => {
    const [a, b] = ENTRY.zones[i]; for (let k = 1; k < f.n; k++) { const y = f.floor - f.rise * k, u = ENTRY.u - f.tread * (k - 1); concrete(g); g.quad([u, y, b], [u - f.tread, y, b], [u - f.tread, y, a], [u, y, a]); g.quad([u, y, a], [u, y, b], [u, y + f.rise, b], [u, y + f.rise, a]); for (const v of [a, b]) g.quad([u, 35.5, v], [u - f.tread, 35.5, v], [u - f.tread, y, v], [u, y, v]); }
    const end = ENTRY.u - f.tread * (f.n - 1); g.quad([end, f.foot - .8, a], [end, f.foot - .8, b], [end, f.foot + f.rise, b], [end, f.foot + f.rise, a]);
    for (const v of [a + .05, b - .05]) { metal(g); g.bar([ENTRY.u, COURT + .95, v], [end, f.foot + f.rise + .95, v], .05, 4, 1, true); for (const [u, y] of [[ENTRY.u - .05, COURT], [end + .05, f.foot + f.rise]]) g.bar([u, y, v], [u, y + .95, v], .05, 4, 1, true); }
  });
  guard(g, [[ENTRY.u, ENTRY.zones[0][0]], [ENTRY.u, -14.2]], COURT, { tall: 1.07, every: 1, color: FRAME }); guard(g, [[ENTRY.u, -15.5], [ENTRY.u, ENTRY.zones[1][1]]], COURT, { tall: 1.07, every: 1, color: FRAME }); guard(g, [[ENTRY.u, T.lobby], [ENTRY.u, ENTRY.zones[0][1]]], COURT, { tall: 1.07, every: 1, color: FRAME });
  // roof
  const q = .28, inner = [[T.u0 + q, T.v0 + q], [T.u1 - q, T.v0 + q], [T.u1 - q, T.v1 - q], [T.u0 + q, T.v1 - q]];
  g.set(DECK, .9, 0, 0, 15); sheet(g, inner, 63.9); panel(g, PALE); curtain(g, [...inner, inner[0]].reverse(), 63.9, PARAPET); metal(g); sheet(g, P.TOWER, PARAPET, [inner]);
  panel(g, WHITE); { const [a, b, c, d] = [-19.7, -10.7, T.v0, -15.4], ring = [[a, c], [b, c], [b, d], [a, d]]; curtain(g, [[a, c + .3], [a, d], [b, d], [b, c + .3]], 63.9, OVERRUN); curtain(g, [[b, c], [a, c]], PARAPET, OVERRUN); curtain(g, [[a, c], [a, c + .3]], PARAPET, OVERRUN); curtain(g, [[b, c + .3], [b, c]], PARAPET, OVERRUN); g.set(DECK, .9, 0, 0, 15); sheet(g, ring, OVERRUN); }
  for (const [u, v, n, m] of [[20, -12.5, 4, 3], [10.5, -14.5, 5, 3], [-2, -13, 4, 3], [-9, -9.5, 5, 2], [-24, -7.5, 3, 4]]) for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) if (r() < .85) g.roofUnit(() => { panel(g, '#8d9192'); g.box(u + i * 1.5, 64.45, v + k * 1.6, .85, .9, .85); });
}

// ---- the building on Gay Street
export function east(g, W, walls) {
  const r = rng(200), gy = (u, v) => W.groundAt(...P.point(u, v)), [A, , C, D, E] = P.EAST, LOW = 32.6, HEAD = 37.7;
  const shop = (L, cells) => cells.map(([x0, x1, y0, y1, o]) => [x0, x1, y0, y1, o === 'open' ? 0 : 1, o]);
  const put = (a, b, cells, tone, breaks, more) => face(g, a, b, (L, at) => {
    const holes = shop(L, cells); pierced(g, L, LOW, ROOF, holes, tone, { deep: .3, ...breaks }); for (const h of holes) if (h[5] !== 'open') pane(g, r, h, { z: -.3, ...h[5] }); more(L, at);
  });
  const two = [SECOND + .05, 42.25], three = [THIRD + .05, 46.95], big = n => ({ cols: n, head: .35, glow: .45 }), flatOpt = { cols: 3, head: .35 };
  // a door with its foot on the sidewalk, and its sign-free glass
  const door = (x, y, z = -.18) => { metal(g); for (const d of [-.95, -.03, .87]) flat(g, x + d, x + d + .08, y, y + 2.35, z); flat(g, x - .95, x + .95, y + 2.35, y + 2.45, z); flat(g, x - .87, x + .87, y, y + .22, z); g.set('#b9bbbb', .4, .7); for (const d of [-.16, .12]) g.box(x + d, y + 1.1, z + .05, .03, .5, .05); };
  // Bricks that stand out from the wall in a pattern
  const studs = (x0, x1, y0, y1) => { brick(g, '#7b6f67'); let odd = 0; for (let y = y0; y < y1; y += .26, odd ^= 1) for (let x = x0 + .2 + odd * .28; x < x1 - .15; x += .56) { const d = .045; g.quad([x, y, d], [x + .2, y, d], [x + .2, y + .07, d], [x, y + .07, d]); g.quad([x, y, 0], [x + .2, y, 0], [x + .2, y, d], [x, y, d]); } };
  // Gay Street, from Summit Hill on the left
  { const X = px => (px - 1148) / 10.99, doors = [1297 - 25, 1375, 1456, 1520, 1612];
    const shops = [[1172, 1198], [1216, 1247], [1260, 1325], [1340, 1488], [1503, 1575], [1587, 1655]], rails = [[1177, 1205], [1262, 1290], [1347, 1374], [1458, 1486], [1541, 1569], [1628, 1655]], tall = [[1222, 1240], [1297, 1321], [1386, 1412], [1416, 1440], [1512, 1535], [1596, 1608]], black = x => x < X(1246) || x > X(1587), piers = [[1160, 1172], [1198, 1216], [1247, 1260], [1325, 1340], [1488, 1503], [1575, 1587], [1655, 1667]];
    put(E, D, [...shops.map(([a, b]) => [X(a), X(b), LOW + .1, HEAD, { ...big(Math.max(2, Math.round((b - a) / 16))), rows: [36.6], glow: .6 }]), ...shops.map(([a, b]) => [X(a), X(b), ...two, big(Math.max(2, Math.round((b - a) / 12)))]), ...rails.map(([a, b]) => [X(a), X(b), ...three, { cols: 2, head: .4 }]), ...tall.map(([a, b]) => [X(a), X(b), ...three, { cols: b - a > 20 ? 2 : 1, head: .4 }])],
      (g, x, y) => (y > THIRD - .1 && black(x) || x > X(1340) && x < X(1488) && y < 42.6 ? panel(g, BLACK) : brick(g)), { rows: [42.6, THIRD - .1], cols: [1246, 1340, 1488, 1587].map(X) }, (L, at) => {
        for (const [a, b] of piers) { brick(g); slab(g, X(a), X(b), LOW, THIRD - .1, 0, .16); g.push(0, 0, .16); studs(X(a), X(b), SECOND - .9, 42.1); g.pop(); wallLight(g, X((a + b) / 2), W.groundAt(...P.point(...[E[0] + X(a), 25])) + 2.5); }
        for (const [a, b] of [[1172, 1198], [1216, 1247], [1260, 1325], [1503, 1575], [1587, 1655]]) studs(X(a), X(b), HEAD + .25, SECOND - .05);
        for (const [a, b] of rails) juliet(g, X(a), X(b), THIRD + .05);
        // a thin steel canopy over the middle bays
        metal(g); slab(g, X(1300), X(1535), 37.15, 37.35, .17, 1.6); plain(g, '#9a7a58', .8); g.quad([X(1300), 37.14, .17], [X(1535), 37.14, .17], [X(1535), 37.14, 1.58], [X(1300), 37.14, 1.58]);
        // empty frames for blade signs
        metal(g); for (const px of [1253, 1332, 1495, 1581]) { const x = X(px); for (const y of [39.9, 41.9]) g.bar([x, y, .16], [x, y, 1.1], .05, 4, 1, true); for (const z of [.3, 1.07]) g.bar([x, 39.9, z], [x, 41.9, z], .05, 4, 1, true); g.set('#3d4043', .7, .2); g.quad([x, 40, .38], [x, 40, 1], [x, 41.8, 1], [x, 41.8, .38]); metal(g); }
        for (const px of doors) { const x = X(px), [p, z] = at(x, .4); door(x, W.groundAt(...P.point(p, z)) + .03, -.2); }
        g.recordWall(walls, 0, -.32, L, -.32, 33, 47.5);
      }); }
  // Summit Hill Drive, over the patio, from the courtyard on the left
  { const X = px => (px - 551) / 11.5, y0 = PATIO.y + .03;
    put(A, E, [[X(582), X(641), y0, 38.2, { ...big(4), rows: [y0 + 2.3], glow: .6 }], [X(656), X(700), y0, 38.2, { ...big(3), rows: [y0 + 2.3], glow: .6 }], [X(712), X(741), y0, 38.2, { ...big(2), glow: .6 }], [X(582), X(641), ...two, big(4)], [X(656), X(700), ...two, big(3)], [X(712), X(741), ...two, big(2)], [X(656), X(673), ...three, { head: .4 }], [X(683), X(700), ...three, { head: .4 }], [X(712), X(741), ...three, { cols: 2, head: .4 }], [X(604), X(615), THIRD + .05, 46.3, { glow: .2 }]],
      (g, x, y) => (x < X(645) ? brick(g, GREY) : y > THIRD - .1 ? panel(g, BLACK) : brick(g)), { rows: [THIRD - .1], cols: [X(645)] }, L => { studs(X(648), X(742), 38.35, SECOND - .05); brick(g); slab(g, X(645), X(654), 34, THIRD - .1, 0, .16); panel(g, BLACK); slab(g, X(648), L, THIRD - .35, THIRD - .12, .01, .12); for (const px of [649, 706]) wallLight(g, X(px), PATIO.y + 2.4); g.recordWall(walls, 0, -.32, L, -.32, 33, 47.5); }); }
  // Vine Avenue, from Gay on the left. The corner is open, with the stair in it.
  { const X = px => (px - 600) / 10.7, x1 = D[1] - WELL.low, x2 = D[1] - WELL.room, x3 = D[1] - 7;
    put(D, C, [[X(614), X(648), LOW + .1, HEAD, { ...big(3), rows: [36.4], glow: .6 }], [X(617), X(648), ...two, big(3)], [x1 + .3, x2 - .2, ...two, big(2)], [X(605), X(647), ...three, { cols: 3, head: .4 }], [X(668), X(736), ...three, { cols: 4, head: .4, z: -1.2, glow: .5 }], [X(742), X(765), ...three, { cols: 2, head: .4, z: -1.2 }]].concat([[x1, x2, LOW, 38.2, 'open'], [x2, x3, LOW, 42.2, 'open']]),
      (g, x, y) => (x < X(652) && y > THIRD - .1 ? panel(g, BLACK) : brick(g)), { rows: [THIRD - .1], cols: [X(652)] }, L => { studs(X(614), x2, 38.35, SECOND - .05); juliet(g, X(608), X(646), THIRD + .05); metal(g); g.bar([X(668), THIRD + 1.05, -.1], [X(765), THIRD + 1.05, -.1], .06, 4, 1, true); brick(g); for (const [x, w] of [[0, X(613)], [X(650), x1 - X(650)]]) slab(g, x, x + w, LOW, THIRD - .1, 0, .16); g.recordWall(walls, 0, -.32, X(650), -.32, 33, 47.5); }); }
  // the courtyard side, from Vine on the left
  { const X = px => (px - 1113) / 10.8, s0 = C[0] - WELL.u1, s1 = C[0] - WELL.u0, bays = [[1206, 1270], [1290, 1355], [1371, 1436], [1454, 1518]], open = [[1241, 1268], [1295, 1325], [1402, 1430], [1460, 1486]], slim = [[1145, 1153], [1216, 1222], [1341, 1347], [1379, 1385], [1505, 1511], [1560, 1566], [1593, 1599]], y0 = COURT + .03;
    const bay = x => bays.some(([a, b]) => x > X(a) - .01 && x < X(b) + .01);
    put(C, A, [[s0, s1, COURT, 42.2, 'open'], [X(1177), X(1189), y0, 42, { glow: .4 }], ...bays.map(([a, b]) => [X(a), X(b), y0, 42, { cols: 4, rows: [y0 + 2.2], glow: .65 }]), [X(1540), X(1552), y0, 41.8, { glow: .4 }], ...open.map(([a, b]) => [X(a), X(b), ...three, { cols: 2 }]), ...slim.map(([a, b]) => [X(a), X(b), THIRD + .5, 46.7])],
      (g, x, y) => (x < X(1193) || x > X(1532) ? brick(g, GREY) : bay(x) && y > 44 && y < 47.05 ? panel(g, '#b4b4ae') : brick(g)), { rows: [44, 47.05], cols: [1193, 1532, ...bays.flat()].map(X) }, L => {
        for (const [a, b] of open) juliet(g, X(a), X(b), THIRD + .05);
        for (const [a, b] of bays) { metal(g); slab(g, X(a) - .3, X(b) + .3, 42.15, 42.4, .02, 1.3); plain(g, '#9a7a58', .8); g.quad([X(a) - .3, 42.14, .02], [X(b) + .3, 42.14, .02], [X(b) + .3, 42.14, 1.28], [X(a) - .3, 42.14, 1.28]); wallLight(g, X(a) - .8, COURT + 2.4); }
        g.recordWall(walls, X(1193), -.32, L, -.32, 33, 47.5);
      }); }
  // the stair well behind the open corner
  const [a, b] = [WELL.u0, C[0]], back = 6.5; brick(g, GREY); g.quad([a, LOW, WELL.low], [a, LOW, back], [a, 42.2, back], [a, 42.2, WELL.low]); g.quad([b, LOW, WELL.low], [a, LOW, WELL.low], [a, 38.2, WELL.low], [b, 38.2, WELL.low]); g.quad([b, 38.2, WELL.room], [a, 38.2, WELL.room], [a, 42.2, WELL.room], [b, 42.2, WELL.room]);
  plain(g, '#8b8a84'); g.quad([a, 42.2, back], [b, 42.2, back], [b, 42.2, WELL.room], [a, 42.2, WELL.room]); g.quad([a, 38.2, WELL.room], [b, 38.2, WELL.room], [b, 38.2, WELL.low], [a, 38.2, WELL.low]);
  const f = P.stairs(W).well, m = WELL.u1;
  concrete(g); g.quad([a, COURT, 6.31], [a, COURT, WELL.top], [m, COURT, WELL.top], [m, COURT, 6.25]);
  for (let k = 1; k <= f.n; k++) { const y = f.floor - f.rise * k, v = WELL.top + f.tread * (k - 1), last = k === f.n; g.quad([a, y, v], [m, y, v], [m, y + f.rise, v], [a, y + f.rise, v]); if (last) break; g.quad([a, y, v], [a, y, v + f.tread], [m, y, v + f.tread], [m, y, v]); g.quad([m, LOW, v + f.tread], [m, LOW, v], [m, y, v], [m, y, v + f.tread]); }
  g.quad([m, LOW, WELL.top], [m, LOW, back], [m, COURT, back], [m, COURT, WELL.top]);
  const foot = WELL.top + f.tread * (f.n - 1); metal(g); for (const u of [a + .12, m - .05]) { for (const h of [.5, 1]) g.bar([u, COURT + h, WELL.top], [u, f.foot + f.rise + h, foot], .05, 4, 1, true); for (let i = 0; i <= 6; i++) { const t = i / 6, y = COURT + (f.foot + f.rise - COURT) * t, v = WELL.top + (foot - WELL.top) * t; g.bar([u, y - .05, v], [u, y + 1, v], .04, 4, 1, true); } }
  // roof, with deep dark eaves, and equipment inside a screen
  panel(g, BLACK); curtain(g, [...P.EAVES, P.EAVES[0]], ROOF - .1, FASCIA); plain(g, '#55575a'); sheet(g, P.EAVES, ROOF - .1); metal(g); const lip = [[-21.6, 6.96], [27.46, 6.22], [27.43, 24.16], [-21.5, 25.08]]; sheet(g, P.EAVES, FASCIA, [lip]); g.set(DECK, .9, 0, 0, 15); sheet(g, lip, FASCIA - .12); panel(g, BLACK); curtain(g, [...lip, lip[0]].reverse(), FASCIA - .12, FASCIA);
  const box = [[-7.5, 11.5], [16, 11.5], [16, 19.5], [-7.5, 19.5]]; panel(g, '#85888a'); curtain(g, [...box, box[0]], FASCIA - .12, SCREEN);
  for (let i = 0; i < 9; i++) for (const v of [13.4, 17]) if (i !== 4) g.roofUnit(() => { panel(g, '#c3c7c8'); g.box(-5.6 + i * 2.5, FASCIA + .5, v, 1.9, 1.2, 1.5); });
}

// ---- the courtyard, its steps, ramp and walls, and the patio on Summit Hill
export function court(g, W) {
  const r = rng(942), gy = (u, v) => W.groundAt(...P.point(u, v)), LOW = 33, f = P.stairs(W);
  g.set('#b3afa6', .93, 0, 0, 15); sheet(g, P.SLAB, COURT);
  // retaining wall and planters above Vine Avenue
  concrete(g); slab(g, 25.5, 26.5, LOW, COURT + .5, -.9, 6.1); for (let v = -.4; v < 6; v += .75) shrub(g, r, 26, COURT + .45, v, .42);
  // the ramp: along the tower, then round the corner and down Summit Hill Drive
  const { v0, v1, head, turn, out, end, mid } = RAMP, lo = f.ramp; concrete(g);
  g.quad([turn, mid, v1], [head, COURT, v1], [head, COURT, v0], [turn, mid, v0]); g.quad([out, mid, v1], [turn, mid, v1], [turn, mid, v0], [out, mid, v0]); g.quad([out, mid, v0], [turn, mid, v0], [turn, lo, end], [out, lo, end]);
  const outer = [[head, v1 + .1], [turn, v1 + .1], [out - .1, v1 + .1], [out - .1, v0], [out - .1, end]], tops = [COURT, mid, mid, mid, lo];
  curtain(g, outer, LOW, tops.map(y => y + .2)); for (let i = 1; i < outer.length; i++) { metal(g); const [p, q] = [outer[i - 1], outer[i]]; for (const h of [.5, 1]) g.bar([p[0], tops[i - 1] + h, p[1]], [q[0], tops[i] + h, q[1]], .05, 4, 1, true); const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5)); for (let k = 0; k <= n; k++) { const t = k / n, y = tops[i - 1] + (tops[i] - tops[i - 1]) * t; g.bar([p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t], [p[0] + (q[0] - p[0]) * t, y + 1, p[1] + (q[1] - p[1]) * t], .04, 4, 1, true); } }
  concrete(g); g.quad([head, COURT - 2, T.v1], [turn, COURT - 2, T.v1], [turn, COURT + .02, T.v1], [head, COURT + .02, T.v1]);
  // two flights down to Summit Hill Drive
  const q = f.steps, step = (d, y) => { const u = STEPS.u0 - d; concrete(g); g.quad([u, y, STEPS.v0 - .05], [u, y, STEPS.v1], [u, y + q.rise, STEPS.v1], [u, y + q.rise, STEPS.v0 - .05]); }, go = (d, D, y) => g.quad([STEPS.u0 - d, y, STEPS.v1], [STEPS.u0 - D, y, STEPS.v1], [STEPS.u0 - D, y, STEPS.v0 - .05], [STEPS.u0 - d, y, STEPS.v0 - .05]);
  const h = Math.floor(q.n / 2); let d = 0; for (let k = 1; k <= q.n; k++) { const y = q.floor - q.rise * k, run = k === h ? q.tread + P.LANDING : k === q.n ? 0 : q.tread; step(d, y); if (run) go(d, d + run, y); d += run; }
  const bottom = STEPS.u0 - d; metal(g); { const top = h * q.tread, ys = COURT - q.rise * h, v = (STEPS.v0 + STEPS.v1) / 2; for (const w of [v, STEPS.v1 - .12]) for (const [a, b, y, Y] of [[0, top, COURT, ys], [top + P.LANDING, d, ys, q.foot + q.rise]]) { g.bar([STEPS.u0 - a, y + .95, w], [STEPS.u0 - b, Y + .95, w], .05, 4, 1, true); for (const [p, e] of [[a, y], [b, Y]]) g.bar([STEPS.u0 - p, e - .1, w], [STEPS.u0 - p, e + .95, w], .05, 4, 1, true); } }
  // stepped planters between the flight and the patio
  for (const [a, b, top] of [[-20.3, -23.5, COURT + .45], [-23.5, bottom, 38.3]]) { concrete(g); slab(g, b, a, LOW, top, STEPS.v1, PATIO.v0); for (let u = b + .5; u < a - .2; u += .85) for (const v of [5.1, 6.6]) shrub(g, r, u, top - .05, v, .5); }
  // steel stair to the door on the third floor, under the eaves
  { const { n, u0: a, run, v0, v1 } = P.STEEL, u = k => a - k * run, rise = (THIRD - COURT) / n; metal(g); for (let k = 1; k < n; k++) g.box(u(k - .5), COURT + rise * k - .03, (v0 + v1) / 2, run, .05, v1 - v0);
    const e = u(n - 1); for (const v of [v0, v1]) { g.bar([a, COURT + .02, v], [e, THIRD - .14, v], .14, 4, 1, true); g.bar([a, COURT + 1, v], [e, THIRD + 1, v], .05, 4, 1, true); }
    slab(g, e - 1.5, e, THIRD - .18, THIRD - .03, v0, 9.9); slab(g, e, P.EAST[0][0] + .02, THIRD - .17, THIRD - .03, 7.4, 9.9); guard(g, [[e, v0], [e - 1.5, v0], [e - 1.5, 9.9], [P.EAST[0][0], 9.9]], THIRD - .03, { tall: 1.07, bars: 4, every: 1.5, color: FRAME }); for (const [p, v] of [[e - 1.4, v0 + .1], [e - 1.4, 9.8]]) g.bar([p, LOW, v], [p, THIRD - .1, v], .15, 4, 1, true); }
  // the patio, a step back from Gay, under a planted bank along Summit Hill Drive
  const { u0, u1, y } = PATIO; g.set('#b3afa6', .93, 0, 0, 15); sheet(g, [[u0, PATIO.v0], [u1 + .3, PATIO.v0], [u1 + .3, PATIO.v1], [u0, PATIO.v1]], y);
  concrete(g); g.quad([u0, LOW, PATIO.v1], [u1 + .3, LOW, PATIO.v1], [u1 + .3, y, PATIO.v1], [u0, y, PATIO.v1]);
  const B = [...Array(9)].map((_, i) => { const v = STEPS.v1 + (20.4 - STEPS.v1) * i / 8; return [v, Math.max(y + .25, gy(-28.5, v) + .06)]; });
  for (let i = 1; i < B.length; i++) { const [a, ya] = B[i - 1], [b, yb] = B[i]; g.set('#5b5236', .97); g.quad([-28.2, ya, a], [-28.2, yb, b], [u0 - .25, yb + .12, b], [u0 - .25, ya + .12, a]); concrete(g); g.quad([-28.2, LOW, a], [-28.2, LOW, b], [-28.2, yb + .03, b], [-28.2, ya + .03, a]); g.quad([u0, LOW, b], [u0, LOW, a], [u0, ya + .35, a], [u0, yb + .35, b]); g.quad([u0 - .25, ya + .35, a], [u0 - .25, yb + .35, b], [u0, yb + .35, b], [u0, ya + .35, a]); g.quad([u0 - .25, ya, a], [u0 - .25, yb, b], [u0 - .25, yb + .35, b], [u0 - .25, ya + .35, a]); for (const t of [.25, .75]) shrub(g, r, -27.4 + r() * .5, ya + (yb - ya) * t, a + (b - a) * t, .62); }
  { const [v, e] = B.at(-1); concrete(g); g.quad([-28.2, LOW, v], [u0, LOW, v], [u0, e + .35, v], [-28.2, e + .03, v]); }
  for (let i = 0; i < 4; i++) { const u = -23.3 + (i % 2) * 1.4, v = 11 + i * 2.9; metal(g); g.cyl(u, y + .72, v, .42, .04, 10); g.bar([u, y, v], [u, y + .7, v], .06, 4, 1, true); for (const s of [-1, 1]) { g.box(u + s * .75, y + .44, v, .42, .04, .42); g.box(u + s * .95, y + .68, v, .04, .45, .42); for (const t of [-.18, .18]) g.bar([u + s * .75 + t, y, v], [u + s * .75 + t, y + .43, v], .04, 4, 1, true); } }
}

export function loneTree(W, add, Geo) {
  const put = (draw, name) => { const g = new Geo(), walls = []; draw(g, walls); const m = add(g, P.ORIGIN[0], 0, P.ORIGIN[1], P.TURN); m.name = name; m.material = lit(); if (walls.length) m.userData.solidWalls = walls; m.userData.exportAnchor = P.anchor; return m; };
  put((g, walls) => tower(g, W, walls), 'lone_tree_pass_tower');
  put((g, walls) => { east(g, W, walls); court(g, W); }, 'lone_tree_pass_gay');
}
