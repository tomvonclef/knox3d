// The two buildings that close off Covenant Health Park: the Beauford Delaney
// Building along first base, and Yardley Flats along third base and left field.
// Both follow the elevations in the city's sign plan of February 2025. The
// Delaney's field side and its heights are read off a photograph of November
// 2025; the other fronts have no open photograph. See references/old-city/regas-and-north.md.
import { rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { block, cutout, ft, guard, sheet, sides, strokes, wide } from './ballpark.js';
import * as P from './ballparkPlan.js';

const { FT, FIELD } = P, GLASS = ['#27303a', '#303b46', '#3a4650', '#222a32'], ROOF = '#b9b7b0';
const TAN = '#8d8069', RED = '#6d4236', SLATE = '#54585b', DARK = '#2c2f32', RUST = '#5f392f', WHITE = '#c2c2bc', GREY = '#6d7072', TRIM = '#232527';
const brick = (g, c = RED) => g.set(c, .93, 0, 0, 16), panel = (g, c) => g.set(c, .6, .2, 0, 5), plain = (g, c, ro = .9) => g.set(c, ro, 0, 0, 5);
const slab = (g, x0, x1, y0, y1, z0, z1) => g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);

// a window: dark glass in a thin frame, set back a little, some of them lit after dark
function pane(g, r, x0, x1, y0, y1, { cols = 1, sill = 0, z = -.35, glow = .3 } = {}) {
  const on = r() < glow; g.set(on ? '#3a3226' : GLASS[(r() * 4) | 0], .1, .5, on ? -.75 : 0); g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  g.set(TRIM, .5, .3); for (let i = 0; i <= cols; i++) { const x = x0 + (x1 - x0) * i / cols; g.box(x, (y0 + y1) / 2, z + .12, .2, y1 - y0, .24); }
  for (const y of sill ? [y0, y0 + (y1 - y0) * sill, y1] : [y0, y1]) g.box((x0 + x1) / 2, y, z + .12, x1 - x0, .2, .24);
}
// a wall with real openings: strips of facing around them, and their returns
// breaks: heights and places where the facing changes, so that no strip straddles two colors
// deep: how far the returns go in. A hole with a fifth value of 0 gets none
export function pierced(g, L, y0, y1, holes, facing, { rows = [], cols = [], deep = .5 } = {}) {
  const X = [...new Set([0, L, ...cols.filter(x => x > 0 && x < L), ...holes.flatMap(h => [h[0], h[1]])])].sort((a, b) => a - b), jamb = -deep;
  for (let i = 1; i < X.length; i++) {
    const [a, b] = [X[i - 1], X[i]]; if (b - a < .01) continue;
    const cuts = holes.filter(h => h[0] < b - .005 && h[1] > a + .005).sort((p, q) => p[2] - q[2]); let y = y0;
    for (const h of [...cuts, [0, 0, y1, y1]]) { const Y = [y, ...rows.filter(q => q > y + .01 && q < h[2] - .01), h[2]]; if (h[2] > y + .01) for (let k = 1; k < Y.length; k++) { facing(g, (a + b) / 2, (Y[k - 1] + Y[k]) / 2); g.quad([a, Y[k - 1], 0], [b, Y[k - 1], 0], [b, Y[k], 0], [a, Y[k], 0]); } y = Math.max(y, h[3]); }
  }
  for (const [a, b, c, d, returns] of holes) { if (returns === 0) continue; facing(g, (a + b) / 2, (c + d) / 2); g.quad([a, c, 0], [a, c, jamb], [a, d, jamb], [a, d, 0]); g.quad([b, c, jamb], [b, c, 0], [b, d, 0], [b, d, jamb]); g.quad([a, c, 0], [b, c, 0], [b, c, jamb], [a, c, jamb]); g.quad([a, d, jamb], [b, d, jamb], [b, d, 0], [a, d, 0]); }
}
function balcony(g, x0, x1, y, out, color) {
  g.set('#8b8c88', .85, 0, 0, 5); slab(g, x0, x1, y - .7, y, 0, out); g.set(color, .5, .4);
  for (const h of [1.2, 2.3, 3.5]) { g.bar([x0, y + h, out], [x1, y + h, out], h > 3 ? .13 : .06, 4, 1, true); for (const x of [x0, x1]) g.bar([x, y + h, 0], [x, y + h, out], h > 3 ? .13 : .06, 4, 1, true); }
  const n = Math.max(2, Math.round((x1 - x0) / 3.4)); for (let i = 0; i <= n; i++) g.box(x0 + (x1 - x0) * i / n, y + 1.75, out, .12, 3.5, .12);
}

// ---- the Beauford Delaney Building: two stories of brick arcade, a glazed setback, and six stories above
const FLOORS = [65.4, 76.4, 88, 99.6, 111.3], BAND = 122.3, PARAPET = 130, FOOT = 58.4, BASE = 48.2;
// The field side, in feet south from home plate's line, as [kind, from, to]
export const EAST = [['window', 241.3, 235.2], ['balcony', 228.2, 217.6], ['window', 207.9, 204], ['balcony', 202, 189.5], ['balcony', 168.4, 157.8], ['window', 150.4, 144.1], ['balcony', 137.1, 127.4], ['window', 120.3, 114.1], ['balcony', 106.7, 97], ['window', 90.3, 87.3], ['balcony', 77.1, 66.6], ['window', 59.9, 53]];
const SLOT = [183, 174.4]; // the dark recess between the two brick frames
function delaney(g) {
  const r = rng(1901), [N, S] = [46, 249.6], [W, E] = [-374.6, -303.7];
  const roof = (ring, h) => { g.set(ROOF, .92, 0, 0, 15); sheet(g, ring, h); };
  // red brick frames each group of windows: a band above, one below, and the piers beside the dark recess
  const frame = (x, y, slot) => y > BAND || y < FLOORS[0] - .5 || (slot && x > slot[0] - 6.2 && x < slot[1] + 7);
  const tower = (a, b, bays, tone, slot) => face(g, a, b, L => {
    const holes = bays.flatMap(([, x0, x1]) => FLOORS.map(y => [x0, x1, y + .1, y + 9.9])).concat(slot ? FLOORS.map(y => [slot[0] + .8, slot[1] - .8, y + .1, y + 9.9]) : []);
    pierced(g, L, FOOT, PARAPET - 1.2, holes, (g, x, y) => slot && x > slot[0] && x < slot[1] ? panel(g, DARK) : frame(x, y, slot) ? brick(g) : tone(g, x), { rows: [FLOORS[0] - .5, BAND], cols: slot ? [slot[0] - 6.2, slot[0], slot[1], slot[1] + 7] : [] });
    panel(g, DARK); slab(g, -.2, L + .2, PARAPET - 1.2, PARAPET, -1.2, .3);
    for (const [kind, x0, x1] of bays) for (const y of FLOORS) { pane(g, r, x0, x1, y + .1, y + 9.9, { cols: x1 - x0 > 8 ? 3 : 2, sill: .76 }); if (kind === 'balcony') balcony(g, x0 - 1.4, x1 + 1.4, y, 5, '#9a9d9c'); }
    if (slot) for (const y of FLOORS) pane(g, r, slot[0] + .8, slot[1] - .8, y + .1, y + 9.9, { cols: 2, sill: .76 });
  });
  const tan = g => brick(g, TAN), slate = g => panel(g, SLATE);
  // the wall is read from its south end, on the left, toward home plate
  tower([E, S], [E, N], EAST.map(([k, a, b]) => [k, S - a, S - b]), tan, [S - SLOT[0], S - SLOT[1]]);
  // Patton Street: narrow windows in slate panels between brick, from north on the left
  const v = x => -67.6 + (x - 957) / 2.75 - N, west = [[1300, 1310], [1328, 1352], [1402, 1428], [1437, 1447], [1465, 1475], [1490, 1500], [1512, 1522], [1532, 1542], [1552, 1562], [1590, 1600], [1702, 1716], [1732, 1758], [1788, 1812]].map(([a, b]) => ['window', v(a), v(b)]);
  tower([W, N], [W, S], west, (g, x) => (x > v(1432) && x < v(1604) ? slate(g) : tan(g)));
  const ends = [['window', 6, 13], ['balcony', 17, 25], ['window', 31, 36], ['window', 47, 53], ['balcony', 58, 66]];
  tower([W, S], [E, S], ends, (g, x) => (x > 27 && x < 44 ? slate(g) : tan(g))); tower([E, N], [W, N], ends, (g, x) => (x > 27 && x < 44 ? slate(g) : tan(g)));
  g.set(DARK, .8, 0, 0, 5); sheet(g, P.TOWER, FOOT); roof(P.TOWER, PARAPET - 1.5);
  // the glazed story set back under the tower, on white columns
  const inner = [[-371, 49], [-311, 49], [-311, 246], [-371, 246]];
  for (const [a, b] of sides(inner)) face(g, a, b, L => { panel(g, DARK); slab(g, 0, L, BASE, FOOT, -.6, 0); for (let x = 3; x + 9 < L; x += 13) pane(g, r, x, x + 9, BASE + .3, FOOT - 1.6, { cols: 3, z: .1, glow: .5 }); });
  plain(g, '#b9b8b1'); for (let z = 56; z < 246; z += 24) g.cyl(-305.6, (BASE + FOOT) / 2, z, .9, FOOT - BASE, 10);
  // podium
  const arcade = (a, b, bays) => face(g, a, b, L => {
    const holes = bays.flatMap(([x0, x1]) => [[x0, x1, 17.9, 26.8], [x0, x1, 34, 42.7]]);
    pierced(g, L, -9, BASE - 1.4, holes, g => brick(g, TAN)); panel(g, DARK); slab(g, -.1, L + .1, BASE - 1.4, BASE + .6, -1.4, .35);
    for (const [x0, x1] of bays) { const cols = Math.max(2, Math.round((x1 - x0) / 5)); pane(g, r, x0, x1, 17.9, 26.8, { cols, sill: .78, glow: .5 }); pane(g, r, x0, x1, 34, 42.7, { cols, z: -5, glow: .45 }); g.set('#8b8c88', .85, 0, 0, 5); g.quad([x0, 34, 0], [x1, 34, 0], [x1, 34, -5], [x0, 34, -5]); brick(g, TAN); g.quad([x0, 42.7, -5], [x1, 42.7, -5], [x1, 42.7, 0], [x0, 42.7, 0]); g.quad([x0, 34, 0], [x0, 34, -5], [x0, 42.7, -5], [x0, 42.7, 0]); g.quad([x1, 34, -5], [x1, 34, 0], [x1, 42.7, 0], [x1, 42.7, -5]); guard(g, [[x0, .1], [x1, .1]], 34, { every: 4.5, color: '#9a9d9c' });
      brick(g, RED); for (let x = x0 + .6; x < x1 - .5; x += 1.9) slab(g, x, x + .7, 28.2, 32.4, 0, .14); }
  });
  const east = [[243.6, 234.1], [229.8, 203.6], [199.6, 173.4], [167.7, 142.8], [137.9, 112.6], [108.4, 82.3], [78.3, 52], [48, 22], [18, -8], [-12, -38], [-42, -62]].map(([a, b]) => [250.3 - a, 250.3 - b]);
  arcade([-289.9, 250.3], [-289.9, -67.6], east);
  // the plaza side has two tall stories of shopfronts under awnings, then a row of windows
  const street = (a, b, bays) => face(g, a, b, L => {
    const holes = bays.flatMap(([x0, x1]) => [[x0, x1, -1.8, 10], [x0, x1, 17, 27], [x0 + 2, x0 + 7, 34, 43], [x1 - 7, x1 - 2, 34, 43]]);
    pierced(g, L, -9, BASE - 1.4, holes, (g, x, y) => (y > 43.5 ? brick(g, RED) : y > 29 ? panel(g, SLATE) : brick(g, TAN)), { rows: [29, 43.5] }); panel(g, DARK); slab(g, -.1, L + .1, BASE - 1.4, BASE + .6, -1.4, .35);
    for (const [x0, x1] of bays) { const cols = Math.max(2, Math.round((x1 - x0) / 5)); pane(g, r, x0, x1, -1.8, 10, { cols, sill: .7, glow: .5 }); pane(g, r, x0, x1, 17, 27, { cols, sill: .7 }); for (const x of [x0 + 2, x1 - 7]) pane(g, r, x, x + 5, 34, 43, { cols: 2 }); g.set('#33363a', .7, .1, 0, 5); g.quad([x0 - 1, 14.6, .2], [x1 + 1, 14.6, .2], [x1 + 1, 11.4, 6], [x0 - 1, 11.4, 6]); g.quad([x0 - 1, 11.4, 6], [x1 + 1, 11.4, 6], [x1 + 1, 10.4, 6], [x0 - 1, 10.4, 6]); }
  });
  street([-375.3, -7.7], [-375.3, 250.3], [...Array(9)].map((_, i) => [3 + i * 28.6, 25 + i * 28.6])); street([-337.9, -67.6], [-375.3, -7.7], [[4, 32], [38, 66]]); street([-289.9, -67.6], [-337.9, -67.6], [[4, 21], [27, 44]]); street([-375.3, 250.3], [-289.9, 250.3], [[4, 26]]);
  const terrace = [[-375.3, -7.7], [-337.9, -67.6], [-289.9, -67.6], [-289.9, 250.3], [-375.3, 250.3]]; g.set(ROOF, .92, 0, 0, 15); sheet(g, terrace, BASE);
  guard(g, [[-371, 40], [-371, -6], [-336, -63.5], [-292.4, -63.5], [-292.4, 248], [-303, 248]], BASE + .4, { bars: 3, color: '#9a9d9c' });
  brick(g, RED); block(g, P.LOUNGE, BASE, 58, false); roof(P.LOUNGE, 58); for (const [a, b] of sides(P.LOUNGE)) face(g, a, b, L => pane(g, r, 3, L - 3, BASE + .4, 56, { cols: Math.round(L / 6), z: .1, glow: .5 }));
  panel(g, SLATE); block(g, P.PENTHOUSE, PARAPET - 1.5, 147, false); roof(P.PENTHOUSE, 147);
  for (let i = 0; i < 7; i++) g.roofUnit(() => { panel(g, '#9b9f9e'); g.box(-346 + (i % 2) * 20, PARAPET + 1.6, 136 + i * 14, 9, 6, 6); });
}

// ---- Yardley Flats
const LEVEL = 10.45; // feet from floor to floor, off the elevations
function yardley(g) {
  const r = rng(2024), Y = P.YARDLEY, T = P.YARD_TOPS;
  // A wall of flats. tone is the facing below its top story, cap the metal above, and every third bay has a balcony
  const flats = (a, b, foot, top, { tone, cap = null, bay = 11.2, floors = null, sill = 0, balconies = 3, base = null, low = -9, out = 4.6, crown = 0, turn = 1 }) => face(g, a, b, L => {
    const n = Math.max(1, Math.round((L - 3) / bay)), w = (L - 3) / n, head = top - 3.4 - crown, F = floors ?? Math.max(1, Math.floor((head - foot) / LEVEL)), ys = [...Array(F)].map((_, i) => head - 6.4 - (F - 1 - i) * LEVEL), holes = [];
    for (let i = 0; i < n; i++) for (const y of ys) { const x = 1.5 + i * w + (w - 5.6) / 2; if (L > 9) holes.push([x, x + 5.6, y + sill, y + 6.4]); }
    if (base) for (let i = 0; i < n; i++) { const x = 1.5 + i * w + (w - 6.4) / 2; if (L > 9) holes.push([x, x + 6.4, base[0], base[1]]); }
    pierced(g, L, low, top, holes, (g, x, y) => (y > top - crown ? panel(g, DARK) : cap && y > head - 7.2 ? panel(g, cap) : tone(g, x, y)), { rows: [14, 42, head - 7.2, top - crown].filter(q => q > low && q < top) });
    g.set(TRIM, .6, .3); slab(g, -.3, L + .3, top - .6, top + .5, -1, crown ? 1.8 : .5); if (crown) for (let x = 1; x < L; x += 5.5) slab(g, x, x + .6, top - 2.6, top - .6, 0, 1.4);
    holes.forEach(([x0, x1, y0, y1]) => pane(g, r, x0, x1, y0, y1, { cols: 2, sill: .5 }));
    if (balconies && L > 20) for (let i = 1; i < n; i += balconies) for (const y of ys.slice(1 - (foot > 0 ? 1 : 0))) { const x = 1.5 + i * w; balcony(g, x + .6, x + w - .6, y - .8, out, '#26282a'); }
  });
  const red = g => brick(g), pale = g => panel(g, WHITE), grey = g => panel(g, GREY);
  const roof = (ring, h) => { g.set('#c4c4bf', .9, 0, 0, 15); sheet(g, ring, h - .3); };
  // brick below the flats along the concourse, two stories with a terrace on top
  const west = [[274.3, 191.5], [274.3, -44.5]]; face(g, ...west, L => { brick(g); g.quad([0, 14, 0], [L, 14, 0], [L, T.base, 0], [0, T.base, 0]); g.set('#a9a498', .9, 0, 0, 15); slab(g, 0, L, 14, 20.4, 0, .25); slab(g, 0, L, T.base - 1, T.base + .2, -.8, .4); for (let x = 9; x < L; x += 22) { brick(g, RUST); slab(g, x, x + 1.4, 20.4, T.base + 2.2, 0, .5); } });
  g.set('#a19d93', .92, 0, 0, 15); sheet(g, [[274.3, -44.5], [279.8, -48.9], [300, -39], [300, 191.5], [274.3, 191.5]], T.base); guard(g, [[274.9, -40], [274.9, 191]], T.base, { color: '#26282a' });
  // the tall corner on Jackson Avenue and the darker piece beside it
  const [n0, n1, n2, n3] = Y.north; const tall = { tone: red, crown: 3.4, balconies: 3, base: [24, 35], bay: 12.4 };
  flats(n1, n0, 33, T.north, { ...tall, floors: 5 }); flats(n2, n1, 33, T.north, { ...tall, floors: 5 }); flats(n3, n2, 33, T.north, { ...tall, floors: 5, balconies: 4 }); flats([364.9, -39], n3, 33, T.north, { ...tall, floors: 5 }); flats([279.8, -48.9], [279.8, -39], 33, T.north, { ...tall, floors: 5, balconies: 0 });
  flats([279.8, -39], [364.9, -39], T.corner, T.north, { ...tall, base: null, floors: 1, balconies: 0, low: T.corner - 1 }); roof(Y.north, T.north);
  flats([362.5, -5.2], [362.5, -39], 33, T.corner, { tone: red, cap: DARK, floors: 5, base: [24, 35], balconies: 0 }); flats([279.8, -39], [279.8, -5.2], 33, T.corner, { tone: red, cap: DARK, floors: 5, balconies: 2, low: 14 }); flats([279.8, -5.2], [300, -5.2], 33, T.corner, { tone: grey, floors: 5, balconies: 0, low: T.base }); roof(Y.corner, T.corner);
  // the long wing: white panels and tall ground-floor windows on Florida Street, gray over the terrace toward the field
  flats([361.4, 191.5], [361.4, -5.2], 33, T.wing, { tone: (g, x, y) => (y > 42 && Math.floor(x / 11.2) % 3 === 2 ? grey(g) : pale(g)), cap: SLATE, floors: 4, base: [20, 38], balconies: 3 });
  flats([300, -5.2], [300, 191.5], 33, T.wing, { tone: grey, floors: 5, balconies: 2, low: T.base }); roof(Y.wing, T.wing);
  // brick towers on either side of the way in from Willow Avenue, and the white bridge of flats over it
  flats([363.3, 249.4], [363.3, 191.5], 20, T.willow, { ...tall, floors: 5, base: [12, 28] }); flats([274.3, 249.4], [363.3, 249.4], 20, T.willow, { ...tall, floors: 5, balconies: 4 }); flats([274.3, 191.5], [274.3, 249.4], 20, T.willow, { ...tall, floors: 5, balconies: 2, base: null, low: 14 }); flats([300, 191.5], [274.3, 191.5], 33, T.willow, { ...tall, floors: 5, balconies: 0, base: null, low: T.base }); flats([363.3, 191.5], [300, 191.5], T.wing, T.willow, { ...tall, floors: 1, base: null, balconies: 0, low: T.wing - 1 }); roof(Y.willow, T.willow);
  const span = { tone: (g, x) => (Math.floor(x / 5) % 3 === 1 ? grey(g) : pale(g)), floors: 3, balconies: 0, low: P.LINK_FOOT };
  flats([317.7, 320], [317.7, 249.4], P.LINK_FOOT, T.bridge, span); flats([284, 249.4], [284, 320], P.LINK_FOOT, T.bridge, { ...span, balconies: 2 }); roof(Y.bridge, T.bridge); panel(g, '#8b8c88'); sheet(g, Y.bridge, P.LINK_FOOT);
  // broad steps from Willow Avenue up to the concourse, under the bridge
  for (let i = 0; i < 22; i++) { const h = 17.4 - i * .72, u = 319 + i * 1.7; g.set('#a9a498', .93, 0, 0, 15); sheet(g, [[u, 249.4], [u + 1.7, 249.4], [u + 1.7, 320], [u, 320]], h); g.quad([u, h, 249.4], [u, h, 320], [u, h + .72, 320], [u, h + .72, 249.4]); }
  g.set('#a9a498', .93, 0, 0, 15); sheet(g, [[281, 249.4], [319, 249.4], [319, 320], [281, 320]], 18.05);
  flats([362.7, 364.8], [362.7, 320], 10, T.south, { ...tall, floors: 5, base: [9.7, 18] }); flats([362.7, 320], [280.1, 320], 10, T.south, { ...tall, floors: 5, base: [19, 27], balconies: 4 }); flats([280.1, 320], [280.1, 351.9], 18, T.south, { ...tall, floors: 5, base: null, balconies: 2 }); flats([280.1, 351.9], [294.3, 351.9], 18, T.south, { ...tall, floors: 5, base: null, balconies: 0 }); flats([294.3, 364.8], [362.7, 364.8], T.long, T.south, { ...tall, floors: 1, base: null, balconies: 0, low: T.long - 1 }); roof(Y.south, T.south);
  // the towers stand a foot or two proud of the walls beside them
  brick(g); for (const [a, b, v, h] of [[362.4, 364.9, -39, T.corner], [361.3, 362.5, -5.2, T.wing], [361.3, 363.3, 191.5, T.wing], [360.1, 362.7, 364.8, T.long]]) g.quad([a, -9, v], [b, -9, v], [b, h, v], [a, h, v]);
  // the L round the pool: white and gray toward the street, gray over the court
  flats([360.2, 558.3], [360.2, 364.8], 10, T.long, { tone: (g, x, y) => (y > 14 && Math.floor(x / 11.2) % 3 === 2 ? grey(g) : pale(g)), cap: SLATE, floors: 5, base: [8, 15.4], balconies: 2 }); flats([297.5, 558.3], [360.2, 558.3], 10, T.long, { tone: pale, cap: SLATE, floors: 6, base: [1.5, 10], balconies: 2 }); flats([297.5, 527.7], [297.5, 558.3], 10, T.long, { tone: grey, floors: 5, balconies: 2 });
  flats([294.3, 351.9], [294.3, 426.3], 18, T.long, { tone: grey, floors: 5, balconies: 2 }); flats([294.3, 426.3], [297.5, 466], 18, T.long, { tone: grey, floors: 5, balconies: 2 }); roof(Y.long, T.long);
  flats([297.5, 466], [257.8, 464.5], 18, T.long, { tone: grey, floors: 5, balconies: 2 }); flats([257.8, 464.5], [186.3, 393.2], 18, T.long, { tone: (g, x) => (x > 50 ? brick(g) : grey(g)), floors: 5, balconies: 2 }); flats([186.3, 393.2], [140.5, 439.7], 18, T.long, { tone: red, floors: 5, balconies: 2, base: [2, 12] }); flats([140.5, 439.7], [236.5, 527.7], 10, T.long, { tone: (g, x, y) => (y < 14 ? pale(g) : x > 40 ? grey(g) : pale(g)), floors: 6, base: [1.5, 10], balconies: 2 }); flats([236.5, 527.7], [297.5, 527.7], 10, T.long, { tone: pale, cap: SLATE, floors: 6, base: [1.5, 10], balconies: 2 }); roof(Y.wingWest, T.wingWest);
  // the court: paving, a pool and rows of loungers behind a rail
  const pool = [[262, 372], [283, 372], [283, 420], [262, 412]], lawn = [[262, 326], [276, 326], [276, 344], [250, 344]];
  g.set('#aaa59a', .93, 0, 0, 15); sheet(g, P.POOL, 18.02, [pool]); g.set('#2b7189', .08, .1); sheet(g, pool, 17.6); g.set('#d5d3cb', .7); for (const [a, b] of sides(pool)) g.bar([a[0], 18.05, a[1]], [b[0], 18.05, b[1]], .7, 4, 1, true); plain(g, '#4a6a35', .97); sheet(g, lawn, 18.12);
  for (let i = 0; i < 11; i++) for (const u of [253, 289]) { g.set('#c9c7bf', .8); g.box(u, 19, 372 + i * 4.3, 6, .4, 2); }
  guard(g, [[258.3, 320.8], [186.3, 392.8]], 18, { tall: 5, bars: 3, color: '#26282a' });
  for (const [u, v, n, du] of [[312, 30, 14, 0], [340, 20, 14, 0], [318, 390, 14, 0]]) for (let i = 0; i < n; i++) g.roofUnit(() => { panel(g, '#a9adab'); g.box(u + du, (v < 200 ? T.wing : T.long) + 1.4, v + i * 10.5, 3, 3.2, 3); });
}

const local = ([a, b, lo, hi]) => [...a.map(v => v * FT), ...b.map(v => v * FT), FIELD + lo * FT, FIELD + hi * FT];
export const delaneyWalls = [[[-368, 56], [-368, 240], 60, 127], [[-368, 56], [-310, 56], 60, 127], [[-310, 56], [-310, 240], 60, 127], [[-368, 240], [-310, 240], 60, 127], [[-368, 0], [-368, 240], 11, 46], [[-368, 240], [-299, 240], 0, 46]].map(local);
export const yardleyWalls = [[[331, 0], [331, 245], 18, 80], [[331, 330], [331, 548], 0, 70], [[284, -30], [355, -30], 35, 80], [[190, 415], [260, 496], 18, 70]].map(local);
export const delaneyGeometry = () => ft(delaney), yardleyGeometry = () => ft(yardley);

export function ballparkFlats(W, add) {
  const put = (g, name, walls, anchor) => { const m = add(g, P.HOME[0], 0, P.HOME[1], P.TURN); m.name = name; m.material = lit(); m.userData.solidWalls = walls; m.userData.exportAnchor = anchor; return m; };
  const d = put(delaneyGeometry(), 'beauford_delaney_building', delaneyWalls, P.delaneyAnchor); put(yardleyGeometry(), 'yardley_flats', yardleyWalls, P.yardleyAnchor);
  // THE DELANEY, in lit letters under the parapet on the field side
  const text = 'DELANEY', s = 4.6, s2 = 2.7, w = wide('THE', .1) * s2 + 1.6 + wide(text, .2) * s + .6;
  cutout(d, 'the_delaney_name', [-303.45, 123.8, 170.4], Math.PI / 2, w, 5.4, 22, p => { strokes(p, 'THE', 5, 4.2 * 22, s2 * 22, '#e9e6dc', .2, .1); strokes(p, text, (wide('THE', .1) * s2 + 1.8) * 22, 5.1 * 22, s * 22, '#e9e6dc', .2, .2); }, 2);
}
