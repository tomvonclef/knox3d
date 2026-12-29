// The white wing at the track end of the flour mill, the steel loading
// platform in front of it and the elevator leg and pipes beyond. Read off
// IMG_8408 (December 28, 2026, at night). The wing and the platform stand on
// one sight line each, so their depth is an estimate. Local x is s and z is
// t of cornerPoint in depotPlan.js.
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';

const TURN = 38.2 * Math.PI / 180, O = [160.2, -986.9], Q = Math.PI / 2;
const WHITE = '#bbb9b2', STEEL = '#a8a48c', DARK = '#3a3c3b', RUST = '#5d4234';
// Parts 1233 and 1234 of the map, two brick blocks that aren't there.
export const yardPart = ([rings, , , , seed]) => seed === 299 && [1887, 1963].some(v => Math.abs(rings?.[0]?.[0] - v) < 4) && Math.abs(rings[0][1] + 9736) < 60;

export function millYard(W, add) {
  const g = new Geo(), r = rng(1233), X0 = 14.3, X1 = 26, F = 47.2, B = 28.3, top = 42.5, y = (s, t) => W.groundAt(O[0] + s * Math.cos(TURN) + t * Math.sin(TURN), O[1] - s * Math.sin(TURN) + t * Math.cos(TURN));
  // Track front: four columns of plain windows over five floors, the two
  // lower rows arched, an old roof line stepping down across the third.
  g.push(0, 0, F); const wall = rect(X0, 23.2, X1, top), wins = [];
  for (const x of [16.2, 18.8, 21.85, 24.3]) for (const [k, c] of [41, 37.8, 34.75, 31.8, 27.4].entries()) if (k < 3 || x < 21 || k === 4) wins.push([x, c - .87, 1.08, 1.74, k > 2 ? 1 : 0]);
  for (const w of wins) wall.holes.push(hole(...w)); g.set(WHITE, .9, 0, 0, 23); solid(g, wall, -.34, .34);
  wins.forEach(([x, c, w, h], i) => { glazed(g, r, x, c + h / 2, w, h, 2, 4, { z: -.2, frame: '#3c3d40', blind: .1 }); g.set('#a5a298', .85, 0, 0, 15).box(x, c - .05, .03, w + .2, .1, .12); if (i === 15) g.set('#d9a56a', .5, 0, -.5).box(x, c + h * .4, -.192, w - .3, h * .6, .004); });
  g.set(WHITE, .92, 0, 0, 23); [[X0, 17.4, 35.9], [17.4, 20.2, 35.45], [20.2, 23.1, 35], [23.1, X1 - .1, 34.6]].forEach(([a, b, h]) => { for (const [p, q] of [[a, b]]) { const c = wins.find(w => w[0] > p && w[0] < q && Math.abs(w[1] - 33.88) < .1); g.box((p + c[0] - .56) / 2, (h + 30) / 2, .03, c[0] - .56 - p, h - 30, .06).box((c[0] + .56 + q) / 2, (h + 30) / 2, .03, q - c[0] - .56, h - 30, .06); } });
  g.set('#8d8b84', .7, .2).box((X0 + X1) / 2, top + .04, -.1, X1 - X0 + .1, .1, .5); g.set('#4c4d4f', .6, .2).cyl(X0 + .75, 34, .14, .09, 17, 10).cyl(X1 - .1, 34, .14, .09, 17, 10);
  g.set('#ffe9c4', .4, 0, -2.4).box(16.4, 29.9, .25, .3, .2, .14); g.pop();
  g.set(WHITE, .92, 0, 0, 23).box(X1 - .17, (23.2 + top) / 2, (F + B) / 2 - .2, .34, top - 23.2, F - B - .4); g.set('#6d6c69', .95, 0, 0, 15).box((X0 + X1) / 2, top - .25, (F + B) / 2 - .2, X1 - X0 - .4, .1, F - B - .5);
  // Sheet-metal gallery and dark steel between the wing and the silos.
  g.set('#6b6d69', .75, .3, 0, 5).box(31.2, 31.5, 36, 10, 16.5, .2).box(31, 30.2, 43.4, 9.6, 5.4, .14).box(31, 33, 40, 9.8, .15, 7); g.set('#4a4b49', .8, .3, 0, 5).box(31, 26, 42.2, 9.6, 3.4, .14);
  const beam = (a, b, w = .11, c = DARK) => g.set(c, .7, .3).bar(a, b, w, 4), foot = (s, t) => y(s, t) + .02;
  for (const s of [27, 31.4, 35.8]) for (const t of [38, 45.6]) beam([s, foot(s, t), t], [s, 41 + (s % 3), t], .13); for (const h of [30.5, 33.6, 37, 40.2]) { beam([27, h, 45.6], [35.8, h, 45.6]); for (const s of [27, 31.4]) beam([s, h, 45.6], [s + 4.4, h + (h > 40 ? 0 : 3.1), 45.6], .06); }
  // The elevator leg: a steel tube with a caged ladder, then loose spouts.
  { const s = 36.4, t = 46.3, h = foot(s, t); g.set('#8e8b80', .6, .4).cyl(s, (h + 53) / 2, t, .62, 53 - h, 18); for (let k = h + 3; k < 52; k += 2.4) g.set('#7a776d', .6, .4).tor(s, k, t, .66, .06, 6, 20); g.set(STEEL, .6, .3); for (const e of [-.2, .2]) g.bar([s - .7, h + 1, t + .35 + e], [s - .7, 52, t + .35 + e], .025, 4); for (let k = h + 1; k < 52; k += .4) g.bar([s - .7, k, t + .15], [s - .7, k, t + .55], .014, 3); for (let k = h + 3; k < 52; k += 1.2) g.tor(s - .85, k, t + .4, .36, .016, 4, 12);
    for (let i = 0; i < 9; i++) g.set(shade(RUST, .8 + r() * .6), .95).box(s + .3 + r() * .3, 30 + i * 2.3 + r(), t + .55 + i * .006, .3 + r() * .3, .8 + r() * 1.6, .02); g.set('#8c8880', .6, .4).bar([s, 50, t], [29, 41, 42], .24, 8).bar([s + .4, 34.6, t + .8], [44, 33.6, t + .8], .3, 10).bar([s + 2.4, 36.2, t + .6], [39.5, 30, t + 1.2], .22, 8); }
  // Loading platform on three pairs of posts, painted cream long ago.
  const P = (a, b, w = .1) => g.set(STEEL, .75, .15).bar(a, b, w, 4), Z = [47.9, 49.5];
  for (const s of [15.7, 19.3, 22.9]) for (const t of Z) P([s, foot(s, t), t], [s, 31.5, t], .13);
  g.set(STEEL, .75, .15).box(20.2, 31.62, 48.7, 13.2, .26, 2).set('#6d6a5a', .8, .2).box(20.2, 31.47, 48.7, 13, .06, 1.8); for (const t of Z) { g.set(STEEL, .75, .15).box(18.9, 28.95, t, 8, .24, .12); P([14.9, 31.4, t], [15.9, 30.2, t], .06); for (const [a, b] of [[15.7, 17.5], [19.3, 17.5], [19.3, 21.1], [22.9, 21.1]]) P([a, 26.6, t], [b, 28.85, t], .055); for (const h of [29.6, 30.15]) P([15.7, h, t], [22.9, h, t], .035); }
  g.set('#5b4a3c', .9, 0, 0, 3).box(18.9, 29.1, 48.7, 7.8, .07, 1.5); for (const s of [14.2, 15]) { P([s, 31.7, 49.4], [s, 33, 49.4], .03); } P([14.2, 33, 49.4], [15, 33, 49.4], .03); g.set('#c4c3bb', .7).box(20.4, 30, 48, .8, 1.1, .7); g.set('#25477a', .6).box(18.4, 29.7, 48.2, .45, .9, .5);
  // Low slatted fence, a concrete block and a chain-link run by the ballast.
  { const n = 9, a = 3.6, b = 15.2, t = 50.6; for (let i = 0; i < n; i++) { const s = a + (b - a) * (i + .5) / n, h = y(s, t); g.set('#5f594f', .95, 0, 0, 3); for (let k = 0; k < 6; k++) g.box(s, h + .16 + k * .19, t, (b - a) / n - .03, .11, .03); g.box(s - (b - a) / n / 2, h + .62, t - .05, .09, 1.24, .09); } const h = y(13.6, 51.8); g.set('#8f8c83', .94, 0, 0, 15).box(13.4, h + .42, 51.9, 2.6, .84, .62).set('#b9b6aa', .9, 0, 0, 23).box(17.6, y(17.6, 49.9) + .95, 49.9, 2, 1.9, .3); }
  for (let i = 0; i < 6; i++) { const s = 20 + i * 2.6, t = 51.4, h = y(s, t); g.set('#8b8e8d', .5, .6).cyl(s, h + 1, t, .03, 2, 6).bar([s, h + 1.95, t], [s + 2.6, y(s + 2.6, t) + 1.95, t], .02, 5); for (let k = 0; k < 10; k++) g.bar([s + k * .26, h + .05, t], [s + Math.min(2.6, k * .26 + 1.3), h + Math.min(1.9, (2.6 - k * .26) * 1.46), t], .005, 3).bar([s + k * .26, h + 1.9, t], [s + Math.min(2.6, k * .26 + 1.3), h + Math.max(.05, 1.9 - (2.6 - k * .26) * 1.46), t], .005, 3); }
  const m = add(g, O[0], 0, O[1], TURN); m.name = 'mill_white_wing'; m.material = street({ lamp: .55 });
}
