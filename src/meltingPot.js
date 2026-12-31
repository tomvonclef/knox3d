// The Melting Pot building at South Central and the tracks, map part 140:
// two brick fronts under one parapet, with the long side toward the tracks.
// Read off the owner's December 28, 2026 photographs IMG_8371 to 8375 and
// 8409, flattened onto the surveyed walls. The day and night pictures of the
// long side agree on every window within 10 cm. The pink shop at its south
// end is in jacksonCourt.js. The back, the roof and what lies behind the
// parked cars are estimates.
import { Geo, rng } from './common.js';
import { face, shade, street } from './crossover.js';
import { mirrorGlass } from './reflections.js';
import { solid } from './market.js';
import { poly, up } from './church.js';
import { cornerPoint as A } from './depotPlan.js';
import { drive, front, FRONT_LENGTH as L, SIDE_LENGTH } from './tracksPlan.js';
import { roofColor } from './roofColor.js';

const BRICK = '#5c3a31', SOOT = '#40342f', CREAM = '#b5a988', BLACK = '#1b1f22', RED = '#5c2c23', PIPE = '#666763', WHITE = '#b5b4ab', FLOOR = 23;
const PARAPET = 33.05, STEP = [17.6, 33.55, 33.72];
// An opening with a flat arch: x from a to b, y from c to d, rise at the middle.
export const arched = (a, b, c, d, rise, n = 8) => [[a, c], [b, c], ...Array.from({ length: n + 1 }, (_, i) => { const t = 1 - i / n; return [a + (b - a) * t, d + rise * (1 - (2 * t - 1) ** 2)]; })];
const glass = (g, c = '#33393e', glow = 0) => glow === null ? g.set(c, .2, .2) : g.set(c, glow ? .22 : .1, .5, glow);
// Bricks on edge over an opening, one or two courses.
function hood(g, a, b, d, rise, z, tone, rows = 2) { const w = b - a + .24, n = Math.round(w / .085); for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a - .12 + w * t, s = 2 * t - 1; g.set(shade(tone, .82 + ((i * 7 + k * 3) % 5) * .07), .94).box(x, d + rise * (1 - s * s) + .06 + k * .115, z, .075, .105, .03, 0, 0, -Math.atan(4 * rise * s / w)); } }
// Double-hung sashes, one or a pair, with a board that fills the arch.
export function sashes(g, a, b, c, d, rise, z, { trim = CREAM, pair, dark = '#3c3734', pane, grid } = {}) {
  glass(g, pane).box((a + b) / 2, (c + d) / 2, z - .1, b - a, d - c, .012); const t = .085, box = (x, y, w, h, k = 0, e = .07) => g.box(x, y, z - .05 + k, w, h, e); g.set(trim, .7);
  for (const x of [a + t / 2, b - t / 2]) box(x, (c + d) / 2, t, d - c, .02, .1); solid(g, poly([[a, d - .13], [b, d - .13], ...arched(a, b, c, d, rise).slice(2)]), z - .1, .08); g.box((a + b) / 2, c + .02, z + .02, b - a + .16, .07, .2);
  if (pair) box((a + b) / 2, (c + d) / 2, .19, d - c, .025, .1); const spans = pair ? [[a + t, (a + b) / 2 - .095], [(a + b) / 2 + .095, b - t]] : [[a + t, b - t]], m = (c + d - .1) / 2 + .02;
  for (const [p, q] of spans) { g.set(dark, .7); const x = (p + q) / 2; box(x, m, q - p, .055, -.01); box(x, c + .08, q - p, .06, -.01); box(x, d - .15, q - p, .05, -.01); for (const e of [p + .02, q - .02]) box(e, (c + d) / 2, .045, d - c - .1, -.01); if (grid) for (const k of [1, 2]) { box(p + (q - p) * k / 3, (c + d) / 2, .018, d - c - .1, -.02, .03); } if (grid) for (const y of [(c + m) / 2 + .04, (d + m) / 2 - .06]) box(x, y, q - p, .018, -.02, .03); }
}
// Black steel windows of the long side, two panes by two or one by two.
function black(g, a, b, c, d, rise, z, pane, pair = true, glow = null) { glass(g, pane, glow).box((a + b) / 2, (c + d + rise) / 2, z - .16, b - a, d - c + rise, .012); g.set(BLACK, .6, .1); for (const x of [a + .035, b - .035]) g.box(x, (c + d) / 2, z - .12, .07, d - c + rise, .07); g.box((a + b) / 2, c + .035, z - .12, b - a, .07, .07).box((a + b) / 2, d + rise / 2 - .02, z - .12, b - a, rise + .08, .07); if (pair) g.box((a + b) / 2, (c + d) / 2, z - .12, .1, d - c, .08); g.box((a + b) / 2, (c + d) / 2 - (pair ? .05 : 0), z - .115, b - a, .055, .06); }

// Along Central. x = L - u, so that a viewer in the street reads it left to right.
const up1 = [[3.2, 5.55, 29.5, 31.35, .17], [10.6, 12.95, 29.5, 31.35, .17], [19.2, 21.5, 29.73, 31.68, .17]], shopUp = [26.65, 28.45, 30.2].map(u => [u, u + 1.1, 29.7, 31.7, .1]), shopLow = [26.62, 28.37, 30.12].map(u => [u, u + 1.17, 27.42, 29.03, .1]), low = [[3.2, 5.75, 25.42, 28.28, .15], [10.45, 13, 25.42, 28.28, .15]];
export const TRANSOM = [17.9, 22.7, 27.75, 28.62, .75], DOORS = [16.65, 24.4, 23.6, 27.46], PINK = [26.72, 31.25, 23.4, 27.3], HATCH = [13.5, 14.5, 24.3, 24.95, .12];
function frontWall(g) {
  const X = u => L - u, flip = ([a, b, ...q]) => [X(b), X(a), ...q], cut = [...up1, ...shopUp, ...shopLow, ...low, TRANSOM, [...DOORS, 0], [...PINK, 0], HATCH];
  const s = poly([[X(L), FLOOR], [X(0), FLOOR], [X(0), PARAPET], [X(STEP[0]), PARAPET], [X(STEP[0]), STEP[1]], [X(L), STEP[2]]]); for (const h of cut) s.holes.push(poly(arched(...flip(h))));
  g.set(BRICK, .93, 0, 0, 40); solid(g, s, -.24, .24);
  // Its end toward the tracks, square to the street: smooth and dark, with
  // bare mortar where it stands above the roof.
  g.set('#231e1d', .9).box(L + .005, (FLOOR + 31.9) / 2, -.12, .01, 31.9 - FLOOR, .24); g.set('#a19a8d', .97, 0, 0, 16).box(L + .005, 32.45, -.12, .01, 1.05, .22);
  // Darker brick under the shed roof of the restaurant, and soot by the corner.
  g.set('#4a2f28', .95, 0, 0, 40); { const d = poly([[X(DOORS[0]), FLOOR], [X(13.05), FLOOR], [X(13.05), 27.46], [X(DOORS[0]), 27.46]]); d.holes.push(poly(arched(...flip(HATCH)))); solid(g, d, 0, .022); g.box(X(25.5), (FLOOR + 27.42) / 2, .011, 2.2, 27.42 - FLOOR, .022); } g.set('#1b1716', .95).box(X(14), 24.7, -.3, 1, .9, .03).box(X(13.86), 24.6, -.22, .2, .75, .05);
  for (const h of [...up1, ...shopUp, ...shopLow, ...low]) hood(g, X(h[1]), X(h[0]), h[3], h[4], .012, '#55302a'); hood(g, X(TRANSOM[1]), X(TRANSOM[0]), TRANSOM[3], TRANSOM[4], .012, '#4d2d27'); hood(g, X(2.45), X(1.3), 24.95, .14, .004, '#472a24', 1);
  // Soot, brick by brick: thick at the foot, under the parapet and by the tracks.
  { const r = rng(140), H = .0725, B = .215; for (let i = 0; i < 1300; i++) { const u = r() ** 1.4 * L, low = r() < .5, y = low ? 23.7 + r() ** 2 * 3.4 : 33 - r() ** 1.6 * 4.6, row = Math.floor(y / H), n = 1 + (r() * 1.5 | 0), x0 = (Math.floor(X(u) / B) + (row % 2 ? .5 : 0)) * B, w = B * n, m = x0 + w / 2, uu = L - m; if (cut.some(h => uu > h[0] - w / 2 - .12 && uu < h[1] + w / 2 + .12 && y > h[2] - .15 && y < h[3] + h[4] + .32) || uu < .3 || uu > L - .4 || y < 27.8 && uu > 13 && uu < 26.6) continue; g.set(shade('#42302b', .85 + r() * .4), .95).box(m, (row + .5) * H, .002, w - .012, H - .012, .006); } }
  for (const h of up1) sashes(g, X(h[1]), X(h[0]), ...h.slice(2), -.1, { pair: true, pane: '#4a5359' }); for (const h of shopUp) sashes(g, X(h[1]), X(h[0]), ...h.slice(2), -.08, { pane: '#4c555c' }); for (const h of shopLow) sashes(g, X(h[1]), X(h[0]), ...h.slice(2), -.08, { pane: '#2c3236', grid: true });
  // The two tall openings with glazed roll-up doors set deep in khaki reveals.
  for (const [a, b, c, d, r] of low) {
    const x0 = X(b), x1 = X(a), x = (x0 + x1) / 2, w = x1 - x0, z = -.52; g.set('#6f6858', .8); for (const e of [x0 + .015, x1 - .015]) g.box(e, (c + d) / 2, -.27, .03, d - c, .5); g.box(x, d + r / 2, -.3, w, r + .02, .44); g.set('#33393d', .85, 0, 0, 15).box(x, c - .07, -.1, w + .16, .16, .62);
    glass(g, '#2b3135').box(x, (c + d) / 2, z - .04, w, d - c, .012); g.set(WHITE, .6); for (const e of [x0 + .06, x1 - .06]) g.box(e, (c + d) / 2, z, .12, d - c, .07); for (const [y, h] of [[c + .09, .18], [26.2, .1], [26.76, .1], [27.34, .1], [d - .03, .1]]) g.box(x, y, z, w, h, .07);
    for (let i = 1; i < 6; i++) g.box(x0 + w * i / 6, 27.8, z, .035, .86, .05); g.box(x, 27.8, z, w, .035, .05);
  }
  // Transom over the restaurant: four white sashes behind the box sign.
  { const [a, b, c, d, r] = TRANSOM, x0 = X(b), x1 = X(a), w = (x1 - x0) / 4; glass(g, '#363c40').box((x0 + x1) / 2, (c + d + r) / 2, -.2, x1 - x0, d - c + r, .012); g.set('#51362f', .9, 0, 0, 16); for (let i = 1; i < 4; i++) g.box(x0 + w * i, 28.5, -.14, .16, 1.6, .1); g.set(WHITE, .7); for (let i = 0; i < 4; i++) { const m = x0 + w * (i + .5), h = d - c + r * (i % 3 ? .82 : .3); for (const e of [-1, 0, 1]) g.box(m + e * (w / 2 - .12), c + h / 2, -.16, e ? .06 : .035, h, .05); g.box(m, c + .05, -.16, w - .2, .1, .06).box(m, c + h * .55, -.16, w - .2, .04, .05); } }
  // The restaurant's front: cedar panels, folding glass and a recessed door.
  { const [a, b, c, d] = DOORS, r = rng(21), y0 = 23.9, h = d - y0; for (const [p, q] of [[16.7, 17.95], [23.12, 24.38]]) for (let i = 0; i < 25; i++) g.set(shade('#8a512c', .72 + r() * .5), .75).box(X((p + q) / 2), y0 + (i + .5) * h / 25, -.02, q - p, h / 25 - .012, .06); g.set('#17191b', .9).box(X((a + b) / 2), (c + y0) / 2 + .02, -.2, b - a, y0 - c, .4);
    g.set('#121315', .95).box(X(20.5), d - .06, -.9, 4.9, .1, 1.6).box(X(20.5), y0 + h / 2, -1.72, 4.9, h, .04).box(X(20.5), y0 + .01, -.95, 4.9, .03, 1.6); for (const p of [18, 23.05]) g.box(X(p), y0 + h / 2, -.9, .05, h, 1.6);
    for (const [p, q] of [[18, 19.2], [21.82, 23.05]]) { glass(g, '#2f3a40').box(X((p + q) / 2), y0 + h / 2, -.12, q - p, h, .012); g.set('#22282c', .5, .3); for (let i = 0; i < 5; i++) g.box(X(p + (q - p) * i / 4), y0 + h / 2, -.1, .055, h, .07); for (const y of [y0 + .1, y0 + .9, d - .5, d - .06]) g.box(X((p + q) / 2), y, -.1, q - p, .06, .06); }
    g.set('#7a4a2b', .6); for (const p of [19.28, 20.22]) g.box(X(p), 25.05, -1.5, .13, 2.3, .06); g.box(X(19.75), 26.15, -1.5, .94, .13, .06).box(X(19.75), 24.25, -1.5, .94, .6, .06); glass(g, '#3a3f41').box(X(19.75), 25.3, -1.52, .82, 1.6, .012); g.set('#efe3c4', .4, 0, -1.4).cyl(X(20.6), 26.65, -1.1, .17, .1, 14, .5); }
  // Shed roof over it, then a plain flashing on to the pink shop.
  g.set('#2b3034', .55, .3).box(X(18.75), 27.6, .15, 11.45, .24, .4).box(X(18.75), 27.74, .2, 11.5, .035, .5); g.set('#6c6f6c', .5, .4).box(X(25.6), 27.52, .1, 2.3, .13, .26);
  // Coping of clay tiles, the metal cap at the corner and the two stacks.
  g.set('#4a4745', .85, 0, 0, 15).box(X(STEP[0] / 2), PARAPET + .04, -.12, STEP[0], .08, .34); { const w = L - STEP[0]; g.box(X(STEP[0] + w / 2), (STEP[1] + STEP[2]) / 2 + .04, -.18, w, .08, .5, 0, 0, Math.atan2(STEP[1] - STEP[2], w)); } g.set('#7b7872', .85); for (let u = .5; u < L; u += .61) g.box(X(u), (u < STEP[0] ? PARAPET : STEP[1] + (STEP[2] - STEP[1]) * (u - STEP[0]) / (L - STEP[0])) + .07, -.16, .1, .07, .46);
  g.set('#3b3936', .6, .3).cyl(X(-.04), PARAPET + .02, -.14, .1, .34, 10, 1, Math.PI / 2); g.set('#43302b', .93, 0, 0, 16).box(X(1.6), 33.05, -.56, .55, 1.2, .6); g.set('#a5a6a3', .85, 0, 0, 15).box(X(1.6), 33.72, -.56, .66, .17, .7); g.set('#b6ad94', .7).box(X(17.72), 33.27, .06, .42, .36, .34);
  // Bare and whitewashed patches, a vent, and light pointing at the south end.
  { const r = rng(5); for (const [u0, u1, y0, y1, c, n] of [[6.45, 9.9, 24.5, 26, '#87827c', 420], [10.5, 13, 28.55, 29.4, '#8a7a72', 40], [13.8, 16.4, 27.78, 28.25, '#86756d', 55], [24.9, 26.5, 27.6, 27.95, '#8c6a5e', 26], [10.4, 12.6, 24.5, 25.2, '#7c5a50', 26]]) for (let i = 0; i < n; i++) { const u = u0 + r() * (u1 - u0), y = y0 + Math.floor(r() * (y1 - y0) / .081) * .081, k = Math.abs((u - (u0 + u1) / 2) / (u1 - u0)) * 2; if (r() < k * k * .8) continue; g.set(shade(c, .8 + r() * .4), .95).box(X(u), y + .035, .004 + i % 13 * .0017, .2, .07, .01); } g.set('#59635f', .7, .2).box(X(6.95), 24.68, .02, .72, .64, .04); g.set('#2a2e2d', .8); for (let i = 0; i < 6; i++) g.box(X(6.95), 24.45 + i * .07, .045, .42, .03, .02);
    for (let y = 27.55; y < 33.6; y += .081) { const k = Math.round(y / .081) % 2; g.set(shade('#8b4f40', .75 + r() * .45), .95).box(X(32.63 + k * .05), y, .004, .22 + k * .08, .066, .012); g.set('#a99f92', .97).box(X(32.66), y + .04, .001, .4, .014, .008); } }
  // The hanging signs' arms.
  g.set('#b7b9b7', .5, .4).box(X(8.15), 30.32, .02, .34, .46, .03).bar([X(8.15), 30.2, 0], [X(8.15), 30.2, 1.1], .02, 6).bar([X(8.15), 30.45, 0], [X(8.15), 30.22, .95], .012, 5); g.set('#17171a', .8); for (const o of [.24, .86]) g.bar([X(8.15), 30.2, o], [X(8.15), 29.92, o], .008, 4);
  g.set('#26262a', .6, .2).box(X(20.35), 28.52, .87, .2, 1.56, 1.52);
}

// Lit exercise room behind the upper windows: a brick pier, beams, a lamp
// and the frames of the machines.
function lounge(g, [a, b, c, d]) { const z = -.148, w = b - a, h = d - c; g.set('#1d1410', .6, 0, -.55).box(a + w * .87, (c + d) / 2, z, w * .16, h, .004).box(a + w * .5, d - .22, z, w * .9, .1, .004); g.set('#2f2214', .6, 0, -1.15).box(a + w * .4, c + h * .62, z + .002, w * .7, h * .22, .004); g.set('#1a1410', .8); for (const [x, y, u, v, t] of [[.16, .3, .03, .5, .3], [.3, .34, .5, .035, .15], [.46, .28, .03, .55, -.4], [.6, .3, .32, .035, -.5], [.7, .22, .03, .4, .2]]) g.box(a + w * x, c + h * y, z + .006, w * u + .02, h * v + .02, .004, 0, 0, t); }
// The long side toward the tracks. x runs west from the corner.
const HIGH = [[5.4, 7.58, 29.65, 31.33, .2], [15.3, 17.45, 29.55, 31.35, .18]], SMALL = [[11, 11.95, 30.3, 31.35, .14], [20.62, 21.6, 30.25, 31.3, .14]], LOW = [[3.3, 4.35, 27.25, 28.4, .14], [11, 11.95, 27.25, 28.35, .14]], DOOR = [15.45, 17.55, 24.6, 28.3, 0], EAVE = 31.98;
function sideWall(g) {
  const W = SIDE_LENGTH, s = poly([[0, FLOOR], [W, FLOOR], [W, EAVE], [0, EAVE]]); for (const h of [...HIGH, ...SMALL, ...LOW, DOOR]) s.holes.push(poly(arched(...h)));
  g.set(SOOT, .95, 0, 0, 16); solid(g, s, -.36, .36);
  for (const h of [...HIGH, ...SMALL, ...LOW]) hood(g, h[0], h[1], h[3], h[4], .01, '#54423c');
  for (const h of HIGH) { black(g, ...h, 0, '#23211f', true, -.45); lounge(g, h); } SMALL.forEach((h, i) => black(g, ...h, 0, '#4a4d4f', false, null)); LOW.forEach((h, i) => black(g, ...h, 0, '#2f3335', false, i ? null : -.4));
  { const [a, b, c, d] = DOOR, x = (a + b) / 2; glass(g, '#2b3135').box(x, (c + d) / 2, -.23, b - a, d - c, .012); g.set(BLACK, .6, .1); for (const e of [a + .06, x - .35, x + .35, b - .06]) g.box(e, (c + d) / 2, -.15, .12, d - c, .08); for (const y of [c + .15, 27.3, d - .05]) g.box(x, y, -.155, b - a, .13, .08); g.set('#8f2a2a', .5, 0, -.3).box(x - .1, 27.75, -.13, .22, .14, .02); g.set('#a9a398', .85, 0, 0, 15).box(x - .1, 28.42, .02, 2.6, .1, .14); }
  // Red gutter, four downspouts and their white boots.
  g.set(RED, .55, .2).box(W / 2 + .1, EAVE + .07, .09, W, .13, .2); for (const [x, y, z] of [[2.12, 27.4, .1], [9.98, 29, .1], [18.45, 29, .1], [25.05, 29, .1]]) g.box(x, (y + EAVE) / 2, z, .15, EAVE - y, .13); g.set(PIPE, .6, .2); for (const x of [9.98, 18.45, 25.05]) g.set(WHITE, .7).cyl(x, 26.95, .1, .085, 4.1, 10);
  // Conduits: five run along under the gutter and turn down one by one.
  g.set(PIPE, .5, .4); const bend = (x0, x1, y, z, r, foot) => { const R = .3, q = [[x0, y, z], [x1 - R, y, z]]; g.bar(...q, r, 8, 1, true).hose([[x1 - R, y, z], [x1 - R * .3, y - R * .3, z], [x1, y - R, z]], r, 5, 8).bar([x1, y - R, z], [x1, foot, z], r, 8, 1, true); };
  bend(-.3, 5.28, 31.76, .14, .075, 25.4); bend(-.25, 5.45, 31.62, .3, .06, 25.4); bend(-.2, 4.65, 31.55, .14, .07, 25.5); bend(.1, 3.02, 31.38, .14, .06, 26.6); for (const [i, x] of [1.12, 1.28, 1.44, 1.62].entries()) { g.set(['#6d6b64', '#66655f', '#736f68', PIPE][i], .55, .3); g.hose([[.45, 31.12 - i * .1, .3], [x - .12, 31.15 - i * .03, .2], [x, 30.8, .14]], .056, 6, 8).bar([x, 30.8, .14], [x, 27.3, .14], .056, 8, 1, true); }
  g.set('#77797a', .5, .4); for (const [x, y, z] of [[-.32, 31.76, .18], [-.28, 31.58, .32], [-.1, 31.42, .2], [.38, 31.15, .34], [.32, 30.95, .22], [.5, 30.7, .3]]) g.sph(x, y, z, .11, 10, 7, .85); for (const [x, a, b] of [[9.25, 32.15, 26.6], [9.5, 32.2, 26.6]]) g.set('#9b9c99', .5, .3).bar([x, b, .45], [x, a, .45], .06, 9).hose([[x, a, .45], [x, a + .16, .3], [x, a + .14, -.2]], .06, 5, 8);
  g.set('#8f908d', .5, .4).bar([1.1, 29.42, .1], [W, 29.42, .1], .025, 6, 1, true).sph(1.08, 29.42, .12, .09, 8, 6).box(13.35, 29.42, .1, .24, .3, .14).bar([13.2, 29.3, .08], [13.2, 26.9, .08], .035, 6, 1, true); g.set('#1c1d1f', .7); for (const y of [30.05, 28.3]) g.box(1.37, y, .22, .7, .035, .03); for (const y of [30.5, 28.55, 27.2]) g.box(5.1, y, .24, 1, .03, .03);
  // Floodlights on the conduit: lit after dark.
  for (const x of [4.05, 10.6, 16.6, 22.1]) { g.set('#3a3c3d', .6, .3).box(x, 29.26, .16, .34, .2, .2, .5); g.set('#fff3d6', .4, 0, -34).box(x, 29.17, .25, .28, .1, .05, .9); }
  // Steel cabinet, two boxes, air conditioners, meter box and the scrap below.
  g.set('#24292e', .55, .3).box(1.35, 26.1, .32, .72, 2.5, .6).box(2, 26.1, .28, .55, 2.5, .52).box(1.65, 27.37, .32, 1.35, .05, .68).box(3, 26.22, .16, .66, .92, .3).box(3.8, 26.22, .16, .98, 1.26, .3); g.set('#9a9c99', .4, .5).cyl(3.06, 26.28, .36, .09, .1, 14, 1, Math.PI / 2); g.set('#2c3033', .7); for (const x of [4.75, 6.3, 8.75]) g.box(x, x < 5 ? 25.2 : 26.55, .27, x < 5 ? .8 : 1.05, .72, .44); g.set('#8e908c', .6, .2).box(12.95, 26.6, .12, 1.2, .62, .22); g.set('#8b8a80', .7).bar([.15, 24.5, .55], [.62, 25.85, .35], .11, 9); g.set('#8f8d84', .8).cyl(.95, 24.75, .75, .08, .8, 8, 1, 0, .4, Math.PI / 2).cyl(2.1, 24.8, .5, .07, .6, 8); for (const x of [1.25, 1.5, 1.8, 2.1]) g.cyl(x, 24.75, .3, .07, .5, 8);
  // A bare vine, and cables that come loose from the weather heads.
  { const r = rng(77); g.set('#6b5c4d', .95); for (let i = 0; i < 16; i++) { const x = 12.4 + r() * 1.4, q = [[x, 24.7, .12]]; for (let k = 1; k < 5; k++) q.push([x + (r() - .2) * k * .62, 24.7 + k * (.5 + r() * .4), .1 + r() * .18]); g.hose(q, .011, 7, 4); } g.set('#1b1c1e', .85); for (let i = 0; i < 21; i++) { const x = i % 3 ? .2 + r() * .5 : -.3 + r() * .2, y = (i % 3 ? 30.75 : 31.45) + r() * .45, drop = .5 + r() ** 1.4 * 1.25, out = .3 + r() * .5, end = [-.3 - r() * .4, 30.9 + r() * .4, -.3 + r() * .25], low = y - drop; g.hose([[x, y, .26], [x + .1 + r() * .2, y - drop * .45, .3 + r() * .15], [x * .6 + .1, low, out * .8], [x * .2 - .25, low + drop * .12, out * .5], [end[0] - .05, low + drop * .6, .12], end], .009 + (i % 4) * .003, 20, 4); } }
}

// Two blocks to the west. The tall one is in railwarehouses.js. These are the
// pale caps of its party wall, the parged stack and the stacks of the lower one.
function neighbours(g) {
  face(g, A(-62.4, 122.6), A(-62.4, 80.35), len => {
    g.set('#3f3531', .96, 0, 0, 37).box(len / 2, 35.3, -.02, len, 3.9, .1);
    for (const [x, w, y] of [[len - 1, 1, 39.45], [len - 5.95, 1.7, 39.62]]) { g.set('#3f3531', .96, 0, 0, 37).box(x, (y + 34.2) / 2, .1, w, y - 34.2, .34); g.set('#8b8c88', .85, 0, 0, 15).box(x, y + .05, .1, w + .12, .1, .5); } g.set('#6c6660', .95, 0, 0, 15).box(len - 14.35, 36.4, .2, .95, 5.7, .24); g.set('#5a3b32', .8).cyl(len - 14.95, 38.6, .26, .09, 1.6, 8);
  });
  face(g, A(-55.2, 106), A(-55.2, 79.15), len => { g.set('#3f3531', .96, 0, 0, 37).box(len / 2, 33.2, 0, len, 3.5, .1); g.set('#8b8981', .85, 0, 0, 15).box(len / 2, 34.98, -.1, len, .08, .45); });
  // White sash window, ducts and the fan on the lower block between them.
  const c = A(-55.8, 79.12), d = A(-62.4, 79.12); face(g, c, d, len => {
    g.set('#443c39', .96, 0, 0, 16).box(len / 2, 29, -.02, len, 11, .1); sashes(g, 1, 1.85, 29.9, 31.75, .12, .1, { trim: WHITE, pane: '#5b6469' }); g.set('#c4c2ba', .8).box(1.45, 27.3, .06, .8, 1.5, .05); g.set('#4f5557', .5, .5);
    for (const [x, w] of [[3.1, .62], [4.35, .78]]) { g.box(x, 29.8, .5, w, 6.2, .62); for (let y = 27.2; y < 33; y += 1.2) g.set('#434a4c', .55, .5).box(x, y, .5, w + .06, .06, .68).set('#4f5557', .5, .5); g.box(x, 33.1, .05, w, .62, 1.6); g.box(x, 26.75, .62, w, .5, .8, .4); } g.set('#1d1f20', .7); for (const y of [28.1, 29.7, 31.3]) g.box(3.75, y, .1, 2.5, .06, .9); g.set('#b9bcb9', .45, .5).cyl(.6, 34.5, -.9, .42, 1, 18).cyl(.6, 35.05, -.9, .52, .14, 18);
  });
}
// Where the long side ends, the building steps back from the drive behind a
// gate of chain link. The step is an estimate.
function step(g) {
  const W0 = -52.83, W1 = -55.7, B = 81.6, brick = len => g.set(SOOT, .95, 0, 0, 16).box(len / 2, (FLOOR + 31.95) / 2, -.1, len, 31.95 - FLOOR, .2); face(g, A(W0, 78.32), A(W0, B), brick); face(g, A(W0, B), A(W1, B), brick); face(g, A(W1, B), A(W1, 79.12), len => g.set('#443c39', .96, 0, 0, 16).box(len / 2, 29, -.1, len, 12, .2));
  face(g, A(W0, 78.55), A(W1, 78.8), len => { const steel = () => g.set('#8a8e8e', .5, .5); steel(); for (const x of [.03, len / 2, len - .03]) g.cyl(x, 25.2, 0, .03, 2.1, 8); for (const y of [24.35, 26.2]) g.cyl(len / 2, y, 0, .022, len, 7, 1, 0, 0, Math.PI / 2); g.set('#7f8484', .55, .45); for (let x = -1.8; x < len; x += .16) for (const e of [-1, 1]) { const lo = e > 0 ? x : x + 1.85, hi = e > 0 ? x + 1.85 : x, a = Math.max(0, Math.min(1, (0 - lo) / (hi - lo))), b = Math.max(0, Math.min(1, (len - lo) / (hi - lo))), [p, q] = a < b ? [a, b] : [b, a]; if (q - p > .02) g.bar([lo + (hi - lo) * p, 24.35 + 1.85 * p, 0], [lo + (hi - lo) * q, 24.35 + 1.85 * q, 0], .004, 3, 1, true); } });
}
function roof(g, W) {
  const y = t => 31.9 + (t - 76) * .048, P = (s, t, h = 0) => { const [x, z] = A(s, t); return [x, y(t) + h, z]; }; g.set(roofColor(W, 995), .95, 0, 0, 15); const n = 8, west = t => -55.5, east = t => -.4076 * t + 3.05, north = 76.3, south = 105.1;
  for (let i = 0; i < n; i++) { const a = north + (south - north) * i / n, b = north + (south - north) * (i + 1) / n; up(g, P(east(a), a + (i ? 0 : -.1)), P(east(b), b), P(west(b), b), P(west(a), a + (i ? 0 : 2.6))); }
  // Units, a white curb, a dish and the hood of the kitchen fan.
  const unit = (s, t, w, h, d, c, up0 = 0) => { const [x, z] = A(s, t); g.set(c, .6, .25).box(x, y(t) + h / 2 + up0, z, w, h, d, 0, .667); }; unit(-46.6, 80, 2.2, .9, 1.1, '#a5a69f'); unit(-51.2, 79.9, 3.4, 1, .5, '#c9c8c0'); unit(-49.3, 80.6, 1.3, 1.1, .8, '#a7abab', .1); unit(-42, 88, 2.4, 1.2, 1.6, '#9a9c98'); unit(-47, 96, 2.6, 1.3, 1.8, '#a3a5a1'); { const [x, z] = A(-44.4, 82); g.set('#8f9291', .5, .4).cyl(x, y(82) + .5, z, .03, 1, 6).sph(x, y(82) + 1.1, z, .4, 12, 6, .35, 1.1); }
}

// Its surveyed walls stand off the mapped outline, toward the street and
// back from the drive. For pipeline/2g_walk.mjs.
export function meltingPotWalk(W) {
  const wall = (a, b) => [...a, ...b, 23, 9], at = v => { const [x, z] = drive(v, 1.15); return [x, W.groundAt(x, z) + .04, z]; }, decks = Array.from({ length: 6 }, (_, i) => [...at(.6 + i * 4.8), ...at(.6 + (i + 1) * 4.8), 2.2]);
  return [decks, [wall(front(L), front(0)), wall(drive(0), drive(SIDE_LENGTH)), wall(drive(SIDE_LENGTH), A(-55.8, 79.12)), wall(A(-55.8, 79.12), A(-62.6, 79.4))]];
}
export function meltingPot(W, add) {
  const g = new Geo(); face(g, front(L), front(0), () => frontWall(g)); face(g, drive(0), drive(SIDE_LENGTH), () => sideWall(g)); neighbours(g); step(g); roof(g, W);
  const mesh = add(g, 0, 0, 0), eye = A(-24.5, 88); mesh.name = 'melting_pot_building'; mesh.material = street({ pale: .12, mirror: mirrorGlass([eye[0], 28.5, eye[1]], 24, .32) }); return mesh;
}
// Where its two signs hang, for tracksSigns.js: corners in map coordinates.
export function meltingPotSigns(b) {
  const F = (u, o, y) => { const [x, z] = front(u, o); return [x, y, z]; }, N = (v, o, y) => { const [x, z] = drive(v, o); return [x, y, z]; };
  // From the tracks one sees the north faces of both blades, street side left.
  b.panel('pot', F(20.24, 1.62, 29.28), F(20.24, .12, 29.28), F(20.24, .12, 27.76), F(20.24, 1.62, 27.76)).panel('pot', F(20.46, .12, 29.28), F(20.46, 1.62, 29.28), F(20.46, 1.62, 27.76), F(20.46, .12, 27.76));
  b.panel('fitness', F(8.12, 1.07, 30.02), F(8.12, .03, 30.02), F(8.12, .03, 28.32), F(8.12, 1.07, 28.32)).panel('fitness', F(8.18, .03, 30.02), F(8.18, 1.07, 30.02), F(8.18, 1.07, 28.32), F(8.18, .03, 28.32)).panel('fitness', N(6.74, .06, 28.8), N(7.72, .06, 28.8), N(7.72, .06, 27.1), N(6.74, .06, 27.1));
  b.panel('tag', N(1.02, .63, 27.1), N(1.66, .63, 27.1), N(1.66, .63, 25.5), N(1.02, .63, 25.5)).panel('eleven', F(4.05, -.47, 26.68), F(3.62, -.47, 26.68), F(3.62, -.47, 26.27), F(4.05, -.47, 26.27)).panel('eleven', F(11.35, -.47, 26.68), F(10.92, -.47, 26.68), F(10.92, -.47, 26.27), F(11.35, -.47, 26.27)); b.panel('pot', F(20.05, -1.46, 25.55), F(19.35, -1.46, 25.55), F(19.35, -1.46, 25.1), F(20.05, -1.46, 25.1));
}
