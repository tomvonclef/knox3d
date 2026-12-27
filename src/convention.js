// The Knoxville Convention Center's glass spine and its front on Henley Street. Outlines, eaves and ridge are from the LiDAR; the front's bays, joints and doors are read off a photograph taken across Henley.
// conventionRoofs.js draws the raised roofs above the city.dat podium. No name on the name wall.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
// the building's own axes: s runs into it from Henley Street along the spine, n to the north, y is height
const O = [-156.6, 72.8], RY = Math.atan2(-.41441, -.91009), BRICK = '#b57d56', COPE = '#b9b1a3', FRAME = '#bcc6c1', PANEL = '#d6d1c8';
const GABLE = -1.8, WALL = -.95, EAVE = 32.15, SOUTH = -1.5, NORTH = 8.6, END = 73.8;                      // the spine's glass end stands a little in front of the brick
const SEC = [[NORTH, EAVE], [5.9, 35.3], [5.9, 38.5], [3.6, 41.45], [1.3, 38.5], [1.3, 35.3], [-1.35, 32.2]];     // its cross-section, [n, y] from the north eave to the south one

const pane = (G, r, deep) => { const k = r(); G.set(deep ? (k < .5 ? '#829b9d' : k < .8 ? '#6f888c' : '#98afaf') : k < .5 ? '#8aa5a8' : k < .8 ? '#7d979c' : '#99b1b1', .1 + r() * .08, .5, k < .35 ? -.14 : 0); };
// a steep roof, a band of upright glass, a second roof over it: six faces drawn pane by pane
function spine(G) {
  const r = rng(77), X = [GABLE]; for (let x = -.4; x < END - .5; x += 2.125) X.push(x); X.push(END);
  const slot = i => i < 2 || (i - 1) % 4 === 0;       // where the south side's band is glass: the bay at the end, then one in four
  for (let j = 0; j + 1 < SEC.length; j++) {
    const [z0, y0] = SEC[j], [z1, y1] = SEC[j + 1], band = j === 4, at = t => [z0 + (z1 - z0) * t, y0 + (y1 - y0) * t], cuts = band ? [0, .41, .78, 1] : (m => Array.from({ length: m + 1 }, (_, i) => i / m))(Math.max(1, Math.round(Math.hypot(z1 - z0, y1 - y0) / 1.3)));
    for (let i = 0; i + 1 < X.length; i++) for (let k = 0; k + 1 < cuts.length; k++) { const [za, ya] = at(cuts[k]), [zb, yb] = at(cuts[k + 1]); if (band && k < 2 && !slot(i)) G.set(shade(PANEL, .95 + r() * .08), .55, .15, 0, 5); else pane(G, r, z0 === z1); G.quad([X[i], ya, za], [X[i + 1], ya, za], [X[i + 1], yb, zb], [X[i], yb, zb]); }
    G.set(FRAME, .5, .4, 0, 5);
    X.forEach((x, i) => G.bar([x, y0, z0], [x, y1, z1], i % 2 && i > 1 ? .04 : .075, 4, 1, true));
    // At a fold the previous face already drew this face's first rail.
    for (let k = j ? 1 : 0; k < cuts.length; k++) {
      const [z, y] = at(cuts[k]);
      G.bar([GABLE, y, z], [END, y, z], k === 0 || k === cuts.length - 1 ? .1 : .035, 4, 1, true);
    }
  }
  // the far end's gable, down to the roof it stands on
  gable(G, r, END, 32.1, [-1.2, 1.3, 3.6, 5.9, 8.4], [33.4, 35.3, 36.9, 38.5]);
}
const top = z => { for (let j = 0; j + 1 < SEC.length; j++) { const [z0, y0] = SEC[j], [z1, y1] = SEC[j + 1]; if (z0 !== z1 && z <= z0 && z >= z1) return y0 + (y1 - y0) * (z - z0) / (z1 - z0); } return EAVE; };
function gable(G, r, x, y0, posts, rails) {
  const P = SEC.map(([z, y]) => new T.Vector2(z, y)); pane(G, r, true); for (const [a, b, c] of T.ShapeUtils.triangulateShape(P, [])) G.tri([x, P[a].y, P[a].x], [x, P[b].y, P[b].x], [x, P[c].y, P[c].x]);
  G.set(FRAME, .5, .4, 0, 5); for (const z of posts) if (top(z) > y0 + .3) G.box(x, (y0 + top(z)) / 2, z, .12, top(z) - y0, .11); for (const y of rails) { const w = y < 35.4 ? [SOUTH + (y - EAVE) * .85, NORTH - (y - EAVE) * .85] : [1.3, 5.9]; G.box(x, y, (w[0] + w[1]) / 2, .12, .1, w[1] - w[0]); }
  for (let j = 0; j + 1 < SEC.length; j++) G.bar([x, SEC[j][1], SEC[j][0]], [x, SEC[j + 1][1], SEC[j + 1][0]], .11, 4);
}
// The end on Henley Street: glass down to the ground, three doors in a recess, and the return beside the brick
function entrance(G, W) {
  const r = rng(12), g = Math.min(...[SOUTH, 3.5, NORTH].map(n => W.groundAt(...world(GABLE - .6, n)))), lo = g - .5, post = [SOUTH, 1.4, 3.6, 5.95, NORTH], rows = [26.9, 28, 29.2, 30.1, 31.1, EAVE];
  gable(G, r, GABLE, EAVE, [1.3, 3.6, 5.9], [33.75, 35.3, 38.5]);
  G.push(GABLE, 0, 0, 0, -Math.PI / 2);          // local x now runs north, z out over the sidewalk
  for (let i = 0; i < 4; i++) { const a = post[i], b = post[i + 1], mid = i === 1 || i === 2, ys = mid ? [29.2, EAVE] : [lo, ...rows]; for (let k = 0; k + 1 < ys.length; k++) { pane(G, r, true); G.quad([a, ys[k], 0], [b, ys[k], 0], [b, ys[k + 1], 0], [a, ys[k + 1], 0]); if (!mid) G.set(FRAME, .5, .4, 0, 5).box((a + b) / 2, ys[k + 1], .03, b - a, k === 2 ? .14 : .07, .1); } }
  G.set(FRAME, .5, .4, 0, 5); for (const x of post) { const m = x === 3.6; G.box(x, (EAVE + (m ? 29.2 : lo)) / 2, .03, .15, EAVE - (m ? 29.2 : lo), .16); } G.box(3.55, EAVE, .05, NORTH - SOUTH + .2, .2, .22).box(3.67, 29.2, .04, 4.6, .16, .2);
  // the doors stand back from the glass
  G.set('#8d8f88', .8, 0, 0, 15).box(3.67, 29.05, -.62, 4.4, .16, 1.24); for (const x of [1.5, 5.85]) G.set('#a7a9a2', .75, 0, 0, 15).box(x, (lo + 29) / 2, -.62, .1, 29 - lo, 1.24);
  const f = Math.max(...[2, 5.3].map(n => W.groundAt(...world(GABLE + .4, n)))) + .03; G.set('#9b968c', .9, 0, 0, 15).box(3.67, f - .2, -.5, 4.5, .42, 1.6); pane(G, r, true); G.box(3.67, (f + 29) / 2, -1.2, 4.3, 29 - f, .04); G.set(FRAME, .5, .4, 0, 5).box(3.67, f + 2.3, -1.15, 4.3, .12, .1); for (const x of [1.75, 2.9, 4.05, 5.2, 5.7]) G.box(x, (f + 29) / 2, -1.15, .13, 29 - f, .1); for (const x of [2.32, 3.47, 4.62]) G.set('#7d8480', .35, .6).box(x + .36, f + 1.05, -1.09, .035, .5, .05).box(x, f + .14, -1.13, 1, .22, .04);
  G.pop();
  // round the corner on the south, back to the brick
  for (let k = 0, ys = [lo, ...rows]; k + 1 < ys.length; k++) { pane(G, r, true); G.quad([GABLE, ys[k], SOUTH], [WALL, ys[k], SOUTH], [WALL, ys[k + 1], SOUTH], [GABLE, ys[k + 1], SOUTH]); G.set(FRAME, .5, .4, 0, 5).box((GABLE + WALL) / 2, ys[k + 1], SOUTH, WALL - GABLE, .07, .1); }
}
const world = (s, n) => [O[0] + s * Math.cos(RY) + n * Math.sin(RY), O[1] - s * Math.sin(RY) + n * Math.cos(RY)];
// The brick front, from the spine south to where the plan starts to step: five bays of glass and louvers under a deep blank band
function front(G, W) {
  const N0 = -66.5, L = SOUTH - N0, r = rng(31), g = n => W.groundAt(...world(WALL - .5, n)), HEAD = 30, TOP = 32.2, brick = (k = 1) => G.set(shade(BRICK, k), .93, 0, 0, 16);
  G.push(WALL, 0, N0, 0, -Math.PI / 2); const X = n => n - N0, q = (a, b, c, d) => G.quad([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]); let x = 0; brick();
  const bays = []; for (let k = 4; k >= 0; k--) bays.push(-20.3 - 9.3 * k); 
  for (const b of bays) { const a = Math.max(b - 7, N0 + .3), lo = Math.min(g(a), g(b)) + .06; brick(); q(x, X(a), 24, HEAD); q(X(a), X(b), 24, lo); x = X(b);
    const d = .22; brick(.7); G.quad([X(a), lo, -d], [X(a), lo, 0], [X(a), HEAD, 0], [X(a), HEAD, -d]).quad([X(b), lo, 0], [X(b), lo, -d], [X(b), HEAD, -d], [X(b), HEAD, 0]).quad([X(a), HEAD, 0], [X(b), HEAD, 0], [X(b), HEAD, -d], [X(a), HEAD, -d]); G.set(COPE, .9, 0, 0, 15).box((X(a) + X(b)) / 2, lo - .02, -.06, b - a, .12, .42);
    const m = b - 2.25, c = (a + m) / 2, ys = [lo, 26.92, 28.05, 29.05, HEAD].filter((v, i) => !i || v > lo + .35); for (let k = 0; k + 1 < ys.length; k++) for (const [u, v] of [[a, c], [c, m]]) { const t = r(); G.set(t < .6 ? '#1e2829' : '#2c3a3a', .08 + r() * .06, .5, r() < .3 ? -.12 : 0); G.quad([X(u), ys[k], -d + .02], [X(v), ys[k], -d + .02], [X(v), ys[k + 1], -d + .02], [X(u), ys[k + 1], -d + .02]); }
    G.set('#9fb0a4', .55, .3, 0, 5); for (const y of ys) G.box(X(c), y, -d + .06, m - a, .07, .1); for (const [n, w] of [[a + .06, .12], [c, .08], [m + .1, .24]]) G.box(X(n), (lo + HEAD) / 2, -d + .06, w, HEAD - lo, .12);
    // pale slats with the dark between them
    G.set('#1a1d1c', .9).box(X(b - 1.02), (lo + HEAD) / 2, -d, 2.02, HEAD - lo, .03); for (let y = lo + .1; y < HEAD - .05; y += .2) G.push(X(b - 1.02), y, -d + .07, .6).set(shade('#d3d5cd', .93 + r() * .1), .6, .1).box(0, 0, 0, 2.0, .11, .02).pop(); }
  brick(); q(x, L, 24, HEAD); q(0, L, HEAD, TOP); for (const n of [-60.6, -51.3, -42, -32.7, -23.4, -14.9, -10.2]) G.set('#4b362b', .95).box(X(n) - .1, (HEAD + TOP) / 2, .004, .025, TOP - HEAD, .012);
  // the metal cap, and the streaks it leaves on the brick
  G.set(COPE, .7, .1, 0, 15).box(L / 2, TOP + .06, -.12, L + .1, .3, .5); G.pop();
}
// the low block in front, as wide as a sign: brick under a pale coping, a steel door at its end, and a fat air duct on its roof
function nameWall(G, W) {
  const A = -9.35, S = -19.9, N = -5.3, ROOF = 29.88, TOP = 30.22, brick = (k = 1) => G.set(shade(BRICK, k), .93, 0, 0, 16), lo = Math.min(...[[A, S], [A, N], [WALL, S]].map(p => W.groundAt(...world(...p)))) - .6;
  brick(); G.quad([A, lo, S], [A, lo, N], [A, TOP, N], [A, TOP, S]).quad([A, lo, N], [WALL, lo, N], [WALL, TOP, N], [A, TOP, N]).quad([WALL, lo, S], [A, lo, S], [A, TOP, S], [WALL, TOP, S]);
  brick(.8); G.quad([A + .35, ROOF, N], [A + .35, ROOF, S], [A + .35, TOP, S], [A + .35, TOP, N]); G.set('#8f8d86', .95, 0, 0, 15).quad([A, ROOF, S], [A, ROOF, N], [WALL, ROOF, N], [WALL, ROOF, S]);
  G.set(COPE, .85, 0, 0, 15); for (const [x, z, w, d] of [[A + .17, (S + N) / 2, .46, N - S + .12], [(A + WALL) / 2, S + .17, WALL - A, .46], [(A + WALL) / 2, N - .17, WALL - A, .46]]) G.box(x, TOP + .02, z, w, .3, d);
  for (const n of [-14.95, -10.2]) G.set('#4b362b', .95).box(A - .004, (lo + TOP) / 2, n, .012, TOP - lo, .025);
  const g = W.groundAt(...world(-3, S - .6)) + .05; G.set('#6f7470', .6, .3, 0, 5).box(-3, g + 1.12, S - .02, 1.2, 2.3, .1).set('#2b2c29', .6, .3).box(-3, g + 1.08, S - .06, 1.02, 2.12, .06).set('#a9aaa4', .4, .7).box(-3.38, g + 1.02, S - .11, .05, .16, .06);
  // the duct: out of the wall, along over the roof and down into it
  G.set('#b08466', .6, .25, 0, 5).push(-3.2, 31, -13.8, 0, 0, Math.PI / 2).cyl(0, 0, 0, .46, 4.5, 20).pop().sph(-5.45, 31, -13.8, .46, 16, 10).push(-5.45, 0, -13.8).cyl(0, 30.4, 0, .46, 1.1, 20).pop(); for (const s of [-1.05, -3.2, -5.2]) G.set('#9a7056', .6, .3).push(s, 31, -13.8, 0, 0, Math.PI / 2).cyl(0, 0, 0, .53, .1, 20).pop(); G.set('#7c5b47', .7, .2).box(-5.45, 29.95, -13.8, 1.3, .16, 1.3).box(-2.6, 30.2, -13.8, .12, .7, .9);
}
// shrubs along the foot of the low block's walls, as busBeds in busstation.js
export const conventionBeds = W => { const r = rng(311), o = []; for (let n = -20.2; n < -5; n += .85) for (const s of [-10.15, -10.95]) if (r() < .86) { const [x, z] = world(s - r() * .3, n + r() * .3); o.push([x, z, .55 + r() * .5, W.groundAt(x, z), r() < .75 ? 1 : 0]); } return o; };
export function convention(W, add) {
  const G = new Geo(); G.push(O[0], 0, O[1], 0, RY); spine(G); entrance(G, W); front(G, W); nameWall(G, W); G.pop();
  const m = add(G, 0, 0, 0); m.material = lit(); m.name = 'convention_center_front';
}
