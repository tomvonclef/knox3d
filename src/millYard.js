// The track side of the flour mill: the white wing, its steel loading platform,
// the dark shed under the elevator leg, the metal bin, and eight silos. The
// survey gives the silos. The rest is placed where IMG_8408 (December 28, 2026)
// and a daylight walking tour of 2022 cross, to about a meter. See
// references/old-city/west-depot.md. Local x is s and z is t of cornerPoint in depotPlan.js.
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';

const TURN = 38.2 * Math.PI / 180, O = [160.2, -986.9], Q = Math.PI / 2;
const WHITE = '#bbb9b2', STEEL = '#a8a48c', DARK = '#3a3c3b', RUST = '#6b3a2a';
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
  const beam = (a, b, w = .11, c = DARK) => g.set(c, .7, .3).bar(a, b, w, 4), foot = (s, t) => y(s, t) + .02;
  silos(g, r); machinery(g, r, beam, foot);
  // Loading platform on three pairs of posts, painted cream long ago, with a
  // split air conditioner on it and two condensers and block steps below.
  const P = (a, b, w = .1) => g.set(STEEL, .75, .15).bar(a, b, w, 4), Z = [47.7, 49], C = [17.35, 20.8, 24.2];
  for (const s of C) for (const t of Z) P([s, foot(s, t), t], [s, 31.8, t], .13);
  g.set(STEEL, .75, .15).box(20.9, 31.95, 48.6, 8.3, .2, 2.7, .035).set('#6d6a5a', .8, .2).box(20.9, 31.82, 48.6, 8.1, .06, 2.5, .035).set('#5f4a3d', .9).box(20.8, 28.55, 48.3, 7.2, .16, 1.5);
  for (const t of Z) { g.set(STEEL, .75, .15).box(20.8, 28.42, t, 7.1, .2, .12); for (const [a, b] of [[17.35, 18.9], [20.8, 19.3], [20.8, 22.3], [24.2, 22.7]]) P([a, 26.8, t], [b, 28.35, t], .055); } for (const h of [29.2, 29.75]) P([17.35, h, 49], [24.2, h, 49], .035);
  g.set('#b9b5a8', .92, 0, 0, 23).box(20.8, 30.2, 47.5, 6.6, 3.1, .12); for (const x of [18.6, 21.4, 23.4]) g.set('#17191b', .5).box(x, 30.75, 47.57, .85, .9, .03);
  g.set('#d8d8d2', .6).box(20, 29.2, 48.1, .95, .85, .4); g.set('#4a4c4d', .7).cyl(19.9, 29.2, 48.31, .3, .02, 16, 1, Q); for (const x of [21.5, 23]) g.set('#b9b8b0', .6, .1).box(x, foot(x, 49.2) + .42, 49.2, .95, .8, .7).set('#3a3c3d', .7).cyl(x, foot(x, 49.2) + .83, 49.2, .3, .02, 14);
  g.set('#8f8b80', .95, 0, 0, 15).box(18.3, foot(18.3, 48) + 1.35, 47.62, 1.05, 2.7, .1); for (let k = 0; k < 4; k++) g.box(18.5, foot(18.5, 49) + .1 + k * .2, 48.9 - k * .28, 1.2, .2, .3); g.set('#b9b6aa', .9, 0, 0, 23).box(16.6, foot(16.6, 49.6) + .85, 49.4, .9, 1.7, .5);
  // Low slatted fence, a concrete block and a chain-link run by the ballast.
  { const n = 9, a = 3.6, b = 15.6, t = 50.6; for (let i = 0; i < n; i++) { const s = a + (b - a) * (i + .5) / n, h = y(s, t); g.set('#5f594f', .95, 0, 0, 3); for (let k = 0; k < 6; k++) g.box(s, h + .16 + k * .19, t, (b - a) / n - .03, .11, .03); g.box(s - (b - a) / n / 2, h + .62, t - .05, .09, 1.24, .09); } const h = y(13.6, 51.8); g.set('#8f8c83', .94, 0, 0, 15).box(13.4, h + .42, 51.9, 2.6, .84, .62);
  }
  for (let i = 0; i < 6; i++) { const s = 20 + i * 2.6, t = 51.4, h = y(s, t); g.set('#8b8e8d', .5, .6).cyl(s, h + 1, t, .03, 2, 6).bar([s, h + 1.95, t], [s + 2.6, y(s + 2.6, t) + 1.95, t], .02, 5); for (let k = 0; k < 10; k++) g.bar([s + k * .26, h + .05, t], [s + Math.min(2.6, k * .26 + 1.3), h + Math.min(1.9, (2.6 - k * .26) * 1.46), t], .005, 3).bar([s + k * .26, h + 1.9, t], [s + Math.min(2.6, k * .26 + 1.3), h + Math.max(.05, 1.9 - (2.6 - k * .26) * 1.46), t], .005, 3); }
  const m = add(g, O[0], 0, O[1], TURN); m.name = 'mill_white_wing'; m.material = street({ lamp: .55 });
}

// Two rows of eight cylinders, off-white and rusting at their hoops. Only the
// front row shows from the street, so only it carries hoops and railings.
function silos(g, r) {
  const R = 2.71, top = 45.5, base = 24.9;
  for (let i = 0; i < 8; i++) {
    const s = 39.12 + i * 5.41; g.set(shade('#c9c1b0', .94 + r() * .1), .9, 0, 0, 41).cyl(s, (top + base) / 2, 31.25, R, top - base, 24).cyl(s, (top + base) / 2, 38.65, R, top - base, 40); g.set('#8d8a80', .9, 0, 0, 15).cyl(s, top + .02, 38.65, R - .1, .06, 32).cyl(s, top + .02, 31.25, R - .1, .06, 20);
    for (let k = 1; k < 7; k++) { const h = base + k * 3.02, at = a => [s + (R + .03) * Math.sin(a), h, 38.65 + (R + .03) * Math.cos(a)]; g.set('#6b5a4b', .85, .2); for (let j = 0; j < 20; j++) g.bar(at(-1.75 + j * .175), at(-1.75 + (j + 1) * .175), .035, 4, 1, true); }
    // Rust that runs down from the hoops and the rim.
    for (let k = 0; k < 13; k++) { const a = -1.4 + r() * 2.8, h = base + (1 + (r() * 7 | 0)) * 2.98, L = .4 + r() * 1.9; g.set(shade('#a08468', .75 + r() * .45), .95).box(s + (R + .012) * Math.sin(a), h - L / 2, 38.65 + (R + .012) * Math.cos(a), .06 + r() * .2, L, .012, 0, a); }
    const at = (j, h) => [s + (R - .15) * Math.sin(j * Math.PI / 12), h, 38.65 + (R - .15) * Math.cos(j * Math.PI / 12)]; g.set('#5d5f60', .6, .4); for (const [h, w] of [[top + .55, .018], [top + 1.08, .024]]) for (let j = 0; j < 24; j++) g.bar(at(j, h), at(j + 1, h), w, 3, 1, true); for (let j = 0; j < 24; j += 3) g.bar(at(j, top), at(j, top + 1.08), .02, 4);
  }
  // Conveyor over the rows, and the caged ladder at the far end.
  g.set('#6f7270', .7, .3).box(58, 46.35, 34.95, 40, .55, .8).box(58, 45.75, 34.95, 40, .08, 1.5); { const s = 80.1, t = 38.65; g.set('#77797a', .6, .4); for (const e of [-.22, .22]) g.bar([s, base, t + e], [s, top + 1, t + e], .025, 4); for (let h = base + .5; h < top + 1; h += .45) g.bar([s, h, t - .22], [s, h, t + .22], .012, 3); for (let h = base + 3; h < top + 1; h += 1.3) g.tor(s + .32, h, t, .36, .016, 4, 12); }
}

const PALEBLUE = '#8d9ba1', LEG = '#b3b0a6';
function machinery(g, r, beam, foot) {
  const platform = (s, y, t, w, d) => { g.set('#5a4638', .85, .2).box(s, y, t, w, .08, d); g.set('#6a5a50', .75, .3); for (const h of [.5, 1.02]) for (const e of [-1, 1]) g.bar([s - w / 2, y + h, t + e * d / 2], [s + w / 2, y + h, t + e * d / 2], .022, 4).bar([s + e * w / 2, y + h, t - d / 2], [s + e * w / 2, y + h, t + d / 2], .022, 4); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) g.bar([s + a * w / 2, y, t + b * d / 2], [s + a * w / 2, y + 1.02, t + b * d / 2], .022, 4); };
  const ladder = (s, y0, y1, t) => { g.set('#a5a69f', .55, .4); for (const e of [-.2, .2]) g.bar([s, y0, t + e], [s, y1, t + e], .025, 4); for (let k = y0 + .3; k < y1; k += .4) g.bar([s, k, t - .2], [s, k, t + .2], .013, 3); for (let k = y0 + 2.4; k < y1; k += 1.1) g.tor(s - .3, k, t, .36, .016, 4, 12); for (const e of [-.26, 0, .26]) g.bar([s - .62 + Math.abs(e) * .3, y0 + 2.4, t + e], [s - .62 + Math.abs(e) * .3, y1, t + e], .012, 3); };
  // Main leg: a flaking white casing with a round head, a stack and two decks.
  { const s = 30.75, t = 47.1, w = 1.45, d = 1.15, top = 50; g.set(LEG, .75, .15, 0, 48).box(s, (foot(s, t) + top) / 2, t, w, top - foot(s, t), d); for (let k = 27; k < top; k += 3.05) g.set('#8f8c83', .7, .2).box(s, k, t, w + .08, .09, d + .08);
    g.set('#c4c3bc', .6, .2).cyl(s + .15, top + .2, t, .82, d + .1, 20, 1, Q); g.set('#8c8b84', .6, .3).cyl(s - .75, top + .6, t, .17, 1.9, 10).cyl(s - .75, top + 1.6, t, .24, .1, 10); platform(s - .2, 48.3, t, 2.9, 2.3); platform(s + 1.3, 42.4, t - .1, 1.7, 2); ladder(s - .85, 34, 49.3, t + .35);
    beam([s + .9, 49.6, t], [33.4, 44.9, 46], .2, PALEBLUE); }
  // Metal bin, blue-gray and streaked, with a pipe and a vent up its face.
  { const a = 32.45, b = 36.1, t0 = 43.4, t1 = 47.2, top = 44.75, s = (a + b) / 2; g.set(PALEBLUE, .7, .25, 0, 19).box(s, (24.9 + top) / 2, (t0 + t1) / 2, b - a, top - 24.9, t1 - t0); g.set('#7c6a5c', .85, .2).box(s + 1.2, 35.5, t1 + .012, .5, 2.6, .02).box(s - .9, 41.6, t1 + .012, .35, 1.9, .02); g.set('#77858b', .65, .3).box(s, top + .06, (t0 + t1) / 2, b - a + .15, .12, t1 - t0 + .15); g.set('#5c4a3e', .8, .2).box(s + .95, 38.6, t1 + .05, .42, 3, .06).cyl(s + .35, 38.6, t1 + .16, .09, 9.5, 8).cyl(s - .3, 41, t1 + .16, .07, 6, 8); platform(s, top + .1, 45.3, 3.5, 3.6); }
  // Two older legs behind, rust-red trusses between the wing and the leg, and
  // the taller leg that shows over the wing's roof.
  for (const [s, t, top, decks] of [[29.7, 44.3, 47.6, [45.9, 43.4, 41]], [30.3, 40.5, 49.9, [48, 45]]]) { g.set(PALEBLUE, .75, .25, 0, 48).box(s, (25 + top) / 2, t, 1.1, top - 25, 1); g.set('#8c8b84', .6, .3).cyl(s, top + .5, t, .2, 1, 10).cyl(s, top + 1, t, .28, .08, 10); for (const h of decks) platform(s, h, t, 2.6, 2.4); }
  g.set('#5b6b72', .8, .25, 0, 19).box(29.6, 31.3, 42.4, 6.2, 12.8, 4.6); for (const [h, t] of [[40.4, 45.9], [39.2, 45.9], [40.8, 43.6]]) beam([26.1, h, t], [30.2, h, t], .13, RUST); for (let i = 0; i < 4; i++) beam([26.1 + i, i % 2 ? 40.4 : 39.2, 45.9], [27.1 + i, i % 2 ? 39.2 : 40.4, 45.9], .06, RUST);
  { const s = 24, t = 39.4, top = 53; g.set('#8e8f89', .7, .3, 0, 48).box(s, (41 + top) / 2, t, .85, top - 41, .85); g.set('#6a5a50', .8, .3).box(s, top + .3, t, 1.1, .7, 1); g.set('#8c8b84', .6, .3).cyl(s + .1, top + 1, t, .2, 1.1, 10); platform(s, 51.6, t, 2.2, 2.2); ladder(s - .6, 42.5, 52.6, t + .1); beam([s + .4, 49.6, t], [26.6, 43.4, t + 1.8], .13, PALEBLUE); }
  // Dark shed: a lean-to roof over an open bay, corrugated sheets at one end.
  { const a = 25.75, b = 44.3, zf = 48.8, zb = 42.6; g.set('#4b4c4a', .85, .25, 0, 19); const lid = h => g.quad([a, 31.95 + h, zf], [b, 31.75 + h, zf], [b, 33.35 + h, zb], [a, 33.55 + h, zb]); lid(0); lid(-.14); g.set('#6a5d50', .85, .2).box((a + b) / 2, 31.8, zf, b - a, .16, .1, 0, 0, -.0108);
    g.set('#242524', .95).box((a + 38.6) / 2, 28.9, zb + .1, 38.6 - a, 8.4, .12).box(38.6, 28.6, (zb + zf) / 2 - .6, .12, 6.4, 5); g.set('#7d7e79', .8, .25, 0, 5).box(26.75, 30, zf - .05, 2, 4, .06); for (let k = 0; k < 6; k++) g.set(shade(k % 2 ? '#8a8a84' : '#6b6a64', .8 + r() * .4), .8, .2).box(25.95 + k * .33, 29.4 + (k % 3) * .25, zf, .3, 4.6 - (k % 3) * .5, .03);
    for (const s of [26.95, 32.2, 38.8]) beam([s, foot(s, zf), zf - .2], [s, 31.8, zf - .2], .14); g.set('#8d8c85', .95, 0, 0, 15).box(32.4, foot(32, 47) + .55, 46, 13, 1.1, 5.2);
    // Outside stair, and the pipes that drop through the bay.
    for (const e of [0, .9]) { beam([41.6, 31.6, zf - .4 - e], [37.4, 26, zf - .4 - e], .09); beam([41.6, 32.5, zf - .4 - e], [37.4, 26.9, zf - .4 - e], .03); } for (let k = 0; k < 14; k++) g.set('#4c4640', .85, .2).box(41.5 - k * .3, 31.45 - k * .4, zf - .85, .28, .04, .9); beam([41.7, foot(41.7, zf), zf - .4], [41.7, 32.4, zf - .4], .08);
    const tube = (P, w, c) => g.set(c, .6, .35).hose(P, w, 18, 10); tube([[28.8, 35.4, 47.9], [30.4, 35.5, 47.9], [31.5, 35.3, 47.9], [31.55, 33.4, 47.9], [31.6, 29, 47.9], [31.9, 27.6, 48.3]], .2, '#8b9096'); tube([[31.4, 35.2, 48], [33.6, 35, 48], [35.9, 35, 48], [36.1, 34.3, 48]], .17, '#7d878d'); tube([[31.5, 36.6, 47.9], [33.4, 34.4, 47.9], [35, 32.6, 47.9]], .12, '#5d3f33'); g.set('#3f3a36', .8, .3).cyl(28.2, 34.6, 46.6, .55, 1.1, 14).cyl(28.2, 35.5, 46.6, .3, .8, 12); }
  // Yellow rail and post at the foot of the stair.
  g.set('#c9b53c', .6, .1); for (const h of [.55, 1.05]) g.bar([34.2, foot(34.2, 50.3) + h, 50.3], [37.2, foot(37.2, 50.3) + h, 50.3], .035, 6); for (const s of [34.2, 37.2]) g.bar([s, foot(s, 50.3), 50.3], [s, foot(s, 50.3) + 1.05, 50.3], .035, 6); g.cyl(40.6, foot(40.6, 50.2) + .55, 50.2, .07, 1.1, 10);
}
