// The three buildings that close the view across the lawn at 227 West
// Depot (IMG_8361): the whitewashed shop with its glass box, the brick
// flats under the billboard and the pair of stepped fronts with a dark
// top floor. They stand on map parts 433, 434, 435 and 730. Two of them
// have grown since the 2016 survey, so heights and openings come from
// the photograph, crossed with the mapped walls. The survey puts the dark
// roof at 40.1 m, against 40.7 m here. The backs are estimates.
// Local x runs along Depot toward Central, z points out into Depot.
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { mirrorGlass } from './reflections.js';
import { rect, solid } from './market.js';
import { poly } from './church.js';
import * as T from 'three';
import { paintSign } from './signs.js';
import { towBoard } from './depotLogos.js';
import { roofColor } from './roofColor.js';

const TURN = 37.8 * Math.PI / 180, O = [8, -909.5], Q = Math.PI / 2;
const BRICK = '#46262a', CREAM = '#aaa79d', SASH = '#1f2224', WASH = '#aeaca3';
export const backdropPart = ([[ring], , , , seed]) => [[847, 483], [790, 348], [733, 16], [242, 592]].some(([s, x]) => s === seed && x === ring[0]);

const glass = (g, c = '#313a3e') => g.set(c, .1, .5);
// Double-hung sash in a reveal, with an optional sill or stone surround.
function light(g, x, y0, y1, w, z, { sill = '#a9a598', pane = '#59646a', surround } = {}) {
  const h = y1 - y0, y = (y0 + y1) / 2; glass(g, pane).box(x, y, z - .16, w, h, .012); g.set(SASH, .6, .1);
  for (const e of [-1, 1]) g.box(x + e * (w / 2 - .035), y, z - .13, .07, h, .07); for (const k of [y0 + .035, y, y1 - .035]) g.box(x, k, z - .13, w, .07, .07);
  if (surround) { g.set(surround, .85, 0, 0, 15); for (const e of [-1, 1]) g.box(x + e * (w / 2 + .1), y, z + .02, .2, h + .4, .08); g.box(x, y1 + .1, z + .02, w, .2, .08).box(x, y0 - .1, z + .04, w + .4, .2, .14); }
  else if (sill) g.set(sill, .85, 0, 0, 15).box(x, y0 - .07, z + .04, w + .16, .14, .16);
}
// A wall in the plane z with rectangular openings [x, y0, y1, w].
function wall(g, outline, holes, z, colour, pattern) {
  const s = outline.getPoints ? outline : poly(outline); for (const [x, y0, y1, w] of holes) s.holes.push(rect(x - w / 2, y0, x + w / 2, y1));
  g.set(colour, .92, 0, 0, pattern); g.push(0, 0, z); solid(g, s, -.32, .32); g.pop();
}

// Brick flats: cream base and cornice, three floors of paired windows.
function flats(g, W) {
  const a = 68.2, b = 88.6, F = -48.7, back = -69.4, top = 43.4, base = 33.6, floor = 27.9;
  const rows = [[38.45, 40.85], [34.2, 36.5]], ground = [[29.9, 32.25]], cols = [77.2, 79.65, 82.25], sides = [51.75, 55.65, 60.2, 63.4, 66.6];
  const up = cols.flatMap(x => rows.map(([p, q]) => [x, p, q, .82])), low = cols.map(x => [x, ...ground[0], .82]);
  wall(g, rect(a, base, b, 42.72), up, F, BRICK, 16); wall(g, rect(a, floor, b, base), low, F + .05, CREAM, 0);
  for (const h of [...up, ...low]) light(g, h[0], h[1], h[2], h[3], F + (h[1] < base ? .05 : 0), { pane: '#8d9797' });
  g.set('#7f7a6d', .9); for (let y = floor + 1; y < base; y += .82) g.box((a + b) / 2, y, F + .052, b - a, .035, .008);
  const cap = (x0, x1, z, d) => g.set('#a5a399', .8).box((x0 + x1) / 2, 43.05, z, x1 - x0, .66, d).box((x0 + x1) / 2, 43.34, z + .06, x1 - x0 + .1, .12, d + .12); cap(a - .05, b + .05, F - .1, .34);
  // The side toward Gay carries balconies on two floors.
  g.push(a, 0, 0, 0, -Q); const holes = sides.flatMap(w => [[39.3, 41.4], [35, 37.15], [30.6, 32.8]].map(([p, q], k) => [-w, w > 58 && k < 2 ? p - .6 : p, q, .95]));
  wall(g, rect(back, floor, F - .33, 43.1), holes, 0, shade(BRICK, .92), 16); for (const h of holes) light(g, h[0], h[1], h[2], h[3], 0, { pane: '#3a4347' }); g.set('#aaa595', .8).box((F + back) / 2, 43.2, -.1, F - back, .22, .4);
  for (const y of [38.6, 34.3]) { g.set('#232628', .6, .4).box(-63.4, y, .65, 8, .06, 1.3); for (const k of [.35, .7, 1.05]) g.box(-63.4, y + k, 1.28, 8, .035, .035); for (let i = 0; i <= 40; i++) g.cyl(-67.4 + i * .2, y + .53, 1.28, .011, 1.06, 4); for (const x of [-67.4, -59.4]) { g.cyl(x, y + .53, 1.28, .025, 1.06, 6).bar([x, y, 1.25], [x, y - 1, .02], .025, 4); for (const k of [.35, .7, 1.05]) g.box(x, y + k, .65, .035, .035, 1.28); } }
  g.pop();
  g.set(shade(BRICK, .85), .92, 0, 0, 16).box(b - .16, (floor + 43.1) / 2, (F + back) / 2, .32, 43.1 - floor, F - back - .6); g.set(roofColor(W, 847, 483), .95, 0, 0, 15).box((a + b) / 2, 42.6, (F + back) / 2, b - a - .5, .1, F - back - .5);
  // Rear wing, a floor higher on its slope.
  const W0 = 61.75, W1 = 89.6, wz = -75.4, wt = 44.75, wing = [[63.25, 40.55, 42.95, 1.5], [63.2, 36.3, 38.8, 1.5], [69.6, 40.6, 42.9, 1], [69.6, 36.3, 38.7, 1]];
  wall(g, rect(W0, floor, W1, wt), wing, wz, shade(BRICK, .9), 16); for (const h of wing) light(g, h[0], h[1], h[2], h[3], wz, { pane: '#5b686c' });
  g.set(shade(BRICK, .8), .92, 0, 0, 16).box(W0 + .16, (floor + wt) / 2, wz - 7.4, .32, wt - floor, 14.1).box(W1 - .16, (floor + wt) / 2, wz - 7.4, .32, wt - floor, 14.1).box((W0 + W1) / 2, (floor + wt) / 2, -89.8, W1 - W0, wt - floor, .32).box((73.6 + 87.4) / 2, (floor + 43) / 2, (back + wz) / 2, 13.6, 43 - floor, back - wz - .7); g.set(roofColor(W, 790, 348), .95, 0, 0, 15).box((W0 + W1) / 2, wt - .3, wz - 7.3, W1 - W0 - .6, .1, 14); g.set('#8d897c', .8).box((W0 + W1) / 2, wt + .03, wz - .12, W1 - W0 + .1, .08, .42);
  // Two boards in a V on the roof, seen edge-on and from behind.
  const board = (x0, z0, x1, z1, y0, y1, front) => { const L = Math.hypot(x1 - x0, z1 - z0); g.push((x0 + x1) / 2, 0, (z0 + z1) / 2, 0, Math.atan2(z0 - z1, x1 - x0)); g.set(front ? '#a6a8a4' : '#2a2d2f', .7, .1).box(0, (y0 + y1) / 2, 0, L, y1 - y0, .12); g.set('#3a3d3f', .6, .4); for (let i = 0; i <= 5; i++) for (const e of front ? [-1] : [1]) g.box(-L / 2 + i * L / 5, (y0 + y1) / 2, e * .16, .09, y1 - y0, .16).bar([-L / 2 + i * L / 5, y1 - .4, e * .2], [-L / 2 + i * L / 5, 42.7, e * 1.7], .05, 4); g.box(0, y0 + .7, front ? -.2 : .2, L, .08, .08).box(0, y1 - .6, front ? -.2 : .2, L, .08, .08); g.pop(); };
  board(68.75, -57.4, 68.75, -49.6, 44, 47.05, true); board(69.4, -50.4, 74.4, -56.4, 43.75, 46.6, false); g.set('#3a3d3f', .6, .4).bar([68.9, 46.6, -50], [73, 46.2, -54.6], .05, 4).bar([68.9, 45.1, -50], [73, 44.9, -54.6], .05, 4);
}

// Whitewashed shop: a new white frame round one great window, the old
// painted wall beside it.
function shop(g, W) {
  const F = -53.2, S = -59.9, floor = 28.4, white = (k = 1) => g.set(shade('#b9bbb8', k), .7, .05);
  white().box(49.2, 35.2, F - 3.2, 8.1, .3, 7).box(45.2, 32.9, F - 3.2, .32, 4.4, 7).box(53, 32.9, F - 3.2, .32, 4.4, 7).box(49.2, 30.72, F - 3.2, 8.1, .3, 7); glass(g, '#3b4a52').box(49.85, 33.05, F - .5, 5, 3.3, .02).set('#2f4f86', .3, .2).box(49.85, 31.75, F - .48, 5, .72, .02);
  g.set('#2c3032', .5, .3); for (const x of [47.36, 49.3, 52.34]) g.box(x, 33.05, F - .46, .07, 3.3, .1); g.box(49.85, 34.7, F - .46, 5, .07, .1).box(49.85, 31.42, F - .46, 5, .07, .1).box(49.85, 34.2, F - .46, 5, .05, .08); g.set('#55585a', .7).box(46.3, 32.95, F - 2.4, 2.1, 4.2, .1); g.set('#1d2022', .5).box(46.7, 31.95, F - 2.33, .95, 2.15, .06); for (let i = 0; i < 5; i++) g.set('#8f8f8a', .85, 0, 0, 15).box(46.2, 28.8 + i * .42, F + .9 - i * .32, 1.7, .2, .4);
  g.set('#6b6459', .92, 0, 0, 23).box(49.4, 29.5, F - 3.3, 7.6, 2.3, 6.4);
  const holes = [[56.1, 32.62, 33.92, .95], [59.15, 32.56, 33.79, .95], [55.5, 28.4, 30.76, 1.25], [59, 28.4, 30.6, 1.1], [57.1, 30.9, 31.35, 1.3]];
  wall(g, rect(53.16, floor, 61.55, 35.42), holes, S, WASH, 23); for (const h of holes) light(g, h[0], h[1], h[2], h[3], S, { sill: h[1] > 30 ? '#9b998f' : null, pane: '#59646a' });
  g.set('#8a877d', .8).box(57.35, 35.48, S - .1, 8.5, .12, .5); g.set('#7d7a72', .8, .1).box(55.05, 31.6, S + .1, .1, 3.8, .1).box(55.3, 31.1, S + .16, .45, .5, .3); g.set('#24282a', .7).box(54.6, 33.75, S + .05, .45, .4, .08);
  g.set(WASH, .92, 0, 0, 23).box(61.4, (floor + 35.2) / 2, -74.9, .32, 35.2 - floor, 29.6).box(44.3, (floor + 34.7) / 2, -75, .32, 34.7 - floor, 30).box(52.9, (floor + 35) / 2, -89.8, 16.8, 35 - floor, .32); g.set(roofColor(W, 733), .95, 0, 0, 15).box(52.9, 34.65, -75, 16.7, .12, 29.4);
  g.set('#8a8d8e', .4, .6); for (const [x, y, z] of [[48.2, 42.5, -56], [47.6, 38.4, -58], [55, 37.4, -64]]) g.cyl(x, (34.7 + y) / 2, z, .03, y - 34.7, 6);
}

// Two brick fronts whose parapets step up to flat peaks. A dark upper
// floor stands well back from them.
function stepped(g, W) {
  const a = 102.4, b = 133.1, F = -48.1, S = -64, floor = 26.9, light0 = '#8d8878';
  const crest = [[a, 33.72], [104.4, 33.72], [104.4, 34.36], [105.7, 34.36], [105.7, 34.72], [106.9, 34.72], [106.9, 35.5], [111, 35.5], [111, 34.95], [111.8, 34.95], [111.8, 34.4], [112.95, 34.4], [112.95, 33.72], [118.3, 33.72], [118.3, 34.16], [119.7, 34.16], [119.7, 34.6], [120.9, 34.6], [120.9, 34.95], [126.4, 34.95], [126.4, 34.6], [127.7, 34.6], [127.7, 34.16], [129.7, 34.16], [129.7, 33.6], [b, 33.6]];
  const up = [106, 108.95, 112.15, 120.7, 123.9, 127.2].map(x => [x, 31.75, 33.7, 1.3]), low = [103.6, 106.2, 108.95, 111.6, 114.45, 117.1, 120.85, 123.35, 126].map(x => [x, 28.75, 30.35, 1.15]);
  wall(g, [[a, floor], [b, floor], ...crest.slice().reverse()], [...up, ...low], F, '#4e3734', 16);
  for (const h of up) light(g, ...h.slice(0, 1), h[1], h[2], h[3], F, { surround: light0, pane: '#39454a' }); for (const h of low) light(g, h[0], h[1], h[2], h[3], F, { surround: light0, pane: '#2b3336' });
  for (let i = 0; i + 1 < crest.length; i++) { const [x, y] = crest[i], [u, v] = crest[i + 1]; if (y === v) g.set('#a5a091', .85, 0, 0, 15).box((x + u) / 2, y + .03, F - .16, u - x + .1, .1, .44); }
  g.set('#9b9687', .9, 0, 0, 15).box((a + b) / 2, 34.35, F - .75, b - a - .1, 1.7, .3).box((a + b) / 2, 35.22, F - .75, b - a, .08, .42); g.set('#a09c90', .5, .2).box(103.1, 34.8, F + .12, .45, .28, .3).cyl(103.35, 31.9, F + .1, .06, 5.6, 8).cyl(131.2, 31.4, F + .1, .06, 4.6, 8);
  // Side wall: red paint below, a scored pale band above that rises to the back.
  g.push(a, 0, 0, 0, -Q); g.set('#4d201d', .9, 0, 0, 23); solid(g, poly([[S, floor], [F - .33, floor], [F - .33, 33.75], [S, 34]]), -.32, .32); g.set('#9b9687', .9, 0, 0, 15); solid(g, poly([[S, 34], [F - .33, 33.75], [F - .33, 35.2], [-54, 36.4], [S, 36.4]]), -.32, .32); g.set('#7b776b', .9); g.box(-59, 35.2, .006, 10, .03, .01).box(-59, 35.8, .006, 10, .03, .01); g.set('#7c7f80', .5, .4); for (const k of [0, .28, .5]) g.cyl(-57.6 - k, 31.4, .12, .06, 5.2, 8); g.pop();
  g.set('#4e3734', .92, 0, 0, 16).box(b - .16, (floor + 33.6) / 2, (F + S) / 2, .32, 33.6 - floor, F - S - .7).box((a + b) / 2 + .02, (floor + 33.6) / 2, S + .16, b - a - .72, 33.6 - floor, .32); g.set('#74726b', .95, 0, 0, 15).box((a + b) / 2, 33.4, (F + S) / 2, b - a - .7, .1, F - S - .8);
  // Charcoal top floor under a thin flat roof.
  const z = -54.2, dark = (k = 1) => g.set(shade('#36393b', k), .8, .05); dark().box((a + b) / 2 + .2, 36, (z + S) / 2, b - a - .7, 5, z - S - .3).set(roofColor(W, 242, 592), .6, .1).box((a + b) / 2 + .2, 38.62, (z + S) / 2 + .25, b - a, .18, z - S + .7); dark(.7).box((a + b) / 2 + .2, 38.42, (z + S) / 2 + .25, b - a - .1, .22, z - S + .6);
  for (const [x, w, y0, y1] of [[104.9, 1.45, 35.4, 37.7], [109.7, 1.45, 35.6, 37.6], [114.7, 1.3, 35.6, 37.4], [119.45, 1.4, 35.4, 37.5], [124.35, 1.35, 35.4, 37.4], [129.2, 1.35, 35.4, 37.3], [107.45, .6, 35.9, 37.4], [112, .6, 35.9, 37.4], [117.4, .6, 35.9, 37.3], [121.9, .6, 35.8, 37.2], [126.7, .6, 35.8, 37.2], [131.7, .6, 35.7, 37]]) { glass(g, w > 1 ? '#8b9696' : '#5a6468').box(x, (y0 + y1) / 2, z - .13, w, y1 - y0, .02); g.set('#16181a', .6, .2); for (const e of w > 1 ? [-1, 0, 1] : [-1, 1]) g.box(x + e * w / 2, (y0 + y1) / 2, z - .1, .07, y1 - y0 + .07, .07); for (const y of [y0, y1]) g.box(x, y, z - .1, w, .07, .07); }
  // A clipped row of dark evergreens stands along the ground floor.
  { const s = rng(74); for (let x = 108.5; x < 131; x += 1.15) for (let k = 0; k < 3; k++) g.set(shade('#20291f', .7 + s() * .6), .95).sph(x + (s() - .5) * .3, floor + .5 + k * .75, F + 2.6 + (s() - .5) * .3, .62 - k * .12, 7, 5); }
  const r = rng(730); for (const x of [113.4, 122.2, 131]) g.set('#9a9c9a', .5, .3).cyl(x, 35.6, F - 1.4, .55, .1, 16, .3, 1.1, 0, r() - .5).cyl(x, 35.2, F - 1.4, .03, .7, 6);
}

export function depotBackdrop(W, add) {
  const g = new Geo(); g.push(0, .92, 0); flats(g, W); g.pop(); shop(g, W); g.push(.35, 2.15, 0); stepped(g, W); g.pop();
  const mesh = add(g, O[0], 0, O[1], TURN); mesh.name = 'depot_backdrop'; mesh.material = street({ mirror: mirrorGlass([42.5, 32, -967.5], 45, .3) }); const f = new T.Mesh(new T.PlaneGeometry(7.75, 3), paintSign(1560, 610, '#b3b5b1', p => { p.scale(2, 2); towBoard(p); }, .5)); f.name = 'magnolia_billboard'; f.position.set(68.67, 46.44, -53.5); f.rotation.y = -Q; mesh.add(f);
  // The old initials down the corner of the painted wall.
  const t = new T.Mesh(new T.PlaneGeometry(.42, 1.7), paintSign(84, 340, '#a9a79e', p => { p.fillStyle = '#2a2a28'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = '900 74px "Arial Narrow", sans-serif'; ['T', 'V', 'B'].forEach((c, i) => p.fillText(c, 42, 62 + i * 108)); }, 0)); t.name = 'magnolia_shop_initials'; t.position.set(54.0, 34.1, -59.9 + .335); mesh.add(t);
}
