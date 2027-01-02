// Market Square, front by front: every building on it modeled from photographs, with its patios, the brick stage and the jets.
// Each front is a skin 34 cm thick with real openings, laid over the plain wall that city.js builds.
import * as T from 'three';
import { Geo, propMat, patch, rng } from './common.js';
import { bedSpots } from './plants.js';
import { marketFixtures, fountainLettering } from './marketGrove.js';
import { marketOak } from './marketOak.js';
import { marketAwnings, marketFinish, marketLettering, marketGlass, cafeEntry } from './marketSquare.js';
const D = .34, BK = '#17191a', CREAM = '#cfc4a8', STONE = '#b3a88f', NAVY = '#1c2740';
// a: the front's left end seen from the square, b: its right end. top: parapet. g: height of the shop floor
// sign: this front's slot for a shop sign, w1 up the west side and e1 down the east
// turn: the same building's other street side, round the corner from the front before it and level with it
// gap: width of the brick between shop windows. doors: the bays that have one, if not all
// n windows a floor, f: floors as [sill, height, width, arch 0 flat 1 shallow 2 round, hood], c brick, k its pattern (16 brick, 23 painted), t trim
const S = (a, b, top, o) => ({ a, b, top, g: 4.4, n: 3, k: 16, t: CREAM, wood: '#2a2724', fas: '#3a352e', cor: 'cap', pil: 0, ...o });
const cut = (a, b, n, i) => [[a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n]];
const W428 = { c: '#d6d2c8', k: 23, t: '#1d1e20', wood: '#1b1c1f', fas: '#1b1c1f', g: 5.1, f: [[6, 3.25, 1.15, 2, 2], [11.1, 3.05, 1.1, 2, 2]], str: [10.35], cor: 'brk', pier: '#cfcbc1', win: '#17181a' };
const ROW = [[67.3, -281.5], [80.4, -252.4]], MID = [[58.1, -301.4], [67.3, -281.5]];
// South of the alley, the old footprints followed the awnings. The
// backing walls all sit on one straight line in the laser returns.
const EAST = [[120.005, -260.705], [123.224, -253.556], [129.652, -239.277], [132.612, -232.702]];
export const FRONTS = [
  // the west side, from the south end up
  S([97.14, -216], [87.265, -237.16], 52.4, { ...W428, n: 9, shop: 5, g: 4.96,
    f: [[5.36, 3.17, 1.27, 2, 2], [9.68, 2.99, 1.21, 2, 2]], str: [9.16],
    aw: ['flat', NAVY, 3.1], pat: [-11, 10.4, 3.7, 'h', '#3f5f96', 'fold', '#5c6da8'], sign: 'w1', oc: [81.5, -219.5] }), 
  // Union Avenue. The upper floors run on round the corner. Below, windows
  // stand between painted brick piers, without an awning or a dark fascia.
  S([62.3, -200.8], [97.3, -216.44], 52.4, { ...W428, n: 13, turn: 1, shop: 11, gap: 1.1, doors: [3, 7], g: 4.96, fas: '#cfcbc1',
    f: [[5.36, 3.17, 1.27, 2, 2], [9.68, 2.99, 1.21, 2, 2]], str: [9.16] }),
  S([87.265, -237.16], [83.97, -244.43], 46.25, { c: '#a8432e', t: '#cfc3a6', wood: '#8b8168', fas: '#6e6a5c', g: 4.6, f: [[5.1, 3.1, 1.95, 2, 3]], n: 3, cor: 'brk', loggia: 1, aw: ['shed', '#d9cdb2', 1.5], sign: 'w2', pat: [-3.4, 3.4, 3.2, 'box', BK, 0] }),
  S([83.97, -244.43], [80.4, -252.4], 51.44, { c: '#8a4430', t: '#e4d9bd', wood: '#5a5a55', fas: '#5d5b54', f: [[5.5, 2.75, 1.5, 0, 0], [9.6, 2.5, 1.5, 0, 0]], n: 3, cor: 'ent', stripe: 1, buff: '#b0935f', aw: ['shed', '#242629', 1.6], sign: 'w3', pat: [-3.6, 3.6, 3.3, 'v', BK, 'open', '#e6e1d4'] }),
  S(...cut(ROW[1], ROW[0], 4, 0), 46.2, { c: '#7d3a2d', n: 4, f: [[5.3, 2.9, .82, 1, 1]], cor: 'brk', pil: 1, aw: ['shed', '#6e2a22', 1.7], sign: 'w4', t: '#d6cfbf', pat: [-3.4, 3.7, 3.2, 'v', BK, 0] }),
  S(...cut(ROW[1], ROW[0], 4, 1), 46.2, { c: '#86402f', n: 4, f: [[5.3, 2.9, .82, 1, 1]], cor: 'brk', pil: 1, aw: ['post', '#26292b', 3.6], sign: 'w5', t: '#d6cfbf', wood: '#6d3f22', pat: [-3.7, 3.7, 3.8, 'h', '#8a8f91', 0] }),
  S(...cut(ROW[1], ROW[0], 4, 2), 46.2, { c: '#76362b', n: 4, f: [[5.3, 2.9, .82, 1, 1]], cor: 'brk', pil: 1, sign: 'w6', t: '#cfc7b4', wood: '#31493c', fas: '#31493c', aw: ['shed', '#2c4a3c', 1.5] }),
  S(...cut(ROW[1], ROW[0], 4, 3), 46.2, { c: '#82402f', n: 4, f: [[5.3, 2.9, .82, 1, 1]], cor: 'brk', pil: 1, sign: 'w7', t: '#d6cfbf', aw: ['shed', '#c7b594', 2], pat: [-3.3, 3.2, 3.1, 'v', '#5b6a45', 'fold', '#c2612a'] }),
  S(...cut(MID[1], MID[0], 3, 0), 45.1, { c: '#74362a', n: 4, f: [[5.2, 2.7, .8, 0, 1]], cor: 'ped', pil: 1, sign: 'w8', t: '#c3ab7c', wood: '#4a2b1e', aw: ['shed', '#8b7f6a', 1.8], pat: [-3, 3.4, 3.2, 'box', BK, 'fold', '#c8541f'] }),
  S(...cut(MID[1], MID[0], 3, 1), 45.1, { c: '#6c3526', n: 3, f: [[5, 3.1, .95, 2, 4]], cor: 'corb', sign: 'w9', t: '#a89878', wood: '#27313c', fas: '#27313c' }),
  S(...cut(MID[1], MID[0], 3, 2), 45.1, { c: '#5d3024', n: 2, f: [[5.3, 2.2, 1.7, 0, 0]], pair: 1, cor: 'cap', sign: 'w10', wood: '#7a7568', aw: ['shed', '#1f6d86', 1.3], pat: [-3.2, 3.2, 3, 'v', BK, 'open', '#ded8c8'] }),
  S([58.1, -301.4], [55.7, -306.9], 45.1, { c: '#7a3a2c', n: 2, f: [[5.3, 2.3, .95, 1, 1]], cor: 'corb', sign: 'w11', aw: ['stripe', '#d8a916', 2, '#efe9d8'], wood: '#2f2a24' }),
  S([55.7, -306.9], [53.3, -312.1], 45, { c: '#d6c583', k: 23, t: '#e0d39c', n: 3, f: [[5, 3.1, .95, 2, 4]], cor: 'corb', sign: 'w12', wood: '#8f8a72', fas: '#c4b67c', box: 1 }),
  S([53.3, -312.1], [50.6, -317.9], 51, { c: '#4f2b22', t: '#b9b19d', n: 2, pair: 1, f: [[5.4, 2.15, 1.85, 0, 5], [9, 2.15, 1.85, 0, 5], [12.6, .85, 1.75, 0, 6]], cor: 'cap', wood: '#8f4a22', prism: 1, sign: 'w13', aw: ['post', '#a8987c', 3.6], pat: [-2.8, 2.8, 3.8, 'v', BK, 0] }),
  S([50.6, -317.9], [48.1, -323.3], 45.9, { c: '#a5412b', t: '#ddd6c6', n: 2, f: [[5.2, 2.75, .85, 1, 1]], cor: 'cap', sign: 'w14', wood: '#3f5f5a', fas: '#47706a', aw: ['post', '#b3a386', 3.4], pat: [-2.6, 2.6, 3.8, 'v', '#a33a2a', 0] }),
  S([48.1, -323.3], [43.2, -334.1], 45.8, { c: '#a8432c', t: '#ddd6c6', n: 5, f: [[5.2, 2.75, .85, 1, 1]], pil: 2, cor: 'corb', ct: '#4a736d', sign: 'w15', shop: 3, wood: '#3f5f5a', fas: '#47706a', aw: ['shed', '#1f3f3a', 1.8], pat: [-5.4, 4.6, 3.4, 'v', BK, 'open', '#d7d0be'] }),
  S([43.2, -334.1], [40.5, -340], 44.7, { c: '#cdb884', k: 23, t: '#d8c89a', n: 3, f: [[5, 2.2, .85, 1, 0]], cor: 'cap', sign: 'w16', wood: '#3a2a20', pat: [-3, 3, 3.4, 'v', BK, 'open', '#cc6a78'] }),
  // the east side, from the north end down
  S([77.1, -354.8], [80.1, -348.1], 54.7, { c: '#80402f', n: 3, f: [[5.6, 2.3, 1, 1, 1], [9.3, 2.3, 1, 1, 1], [13, 2.4, 1, 2, 1]], cor: 'brk', sign: 'e1', t: '#c2b498', aw: ['post', '#33557f', 3.6], str: [8.7, 12.4], g: 4.8, pil: 1, pc: '#b3a184', pat: [-3.2, 3.1, 3.9, 'v', BK, 0] }),
  S([109.7, -371.2], [78, -357.1], 54.7, { c: '#80402f', n: 11, f: [[5.6, 2.3, 1, 1, 1], [9.3, 2.3, 1, 1, 1], [13, 2.4, 1, 2, 1]], cor: 'brk', t: '#c2b498', str: [8.7, 12.4], g: 4.8, pil: 1, pc: '#b3a184', shop: 7, turn: 1 }),
  S([80.1, -348.1], [83.2, -341.2], 47.6, { c: '#8d4431', n: 3, f: [[5.1, 2.6, .95, 1, 1], [8.6, 1.7, .95, 0, 0]], cor: 'brk', sign: 'e2', aw: ['shed', '#2b5ca8', 1.9], pat: [-3.2, 3.2, 3.2, 'v', BK, 'open', '#b3303a'] }),
  S([83.2, -341.2], [85.9, -335], 48.5, { c: '#6a352a', n: 2, pair: 1, f: [[5.4, 2.4, 1.8, 0, 5], [9.2, 2.2, 1.8, 0, 5]], cor: 'cap', sign: 'e3', wood: '#37506a', fas: '#37506a', pat: [-3, 3, 3.2, 'box', '#2f6d8a', 0], aw: ['shed', '#7f1f28', 1.8] }),
  S([86.5, -335.3], [89.2, -329.1], 51.5, { c: '#97745a', t: '#d6ccb4', n: 3, f: [[5.6, 2.4, 1.05, 0, 0], [9.2, 2.3, 1.05, 0, 0], [12.6, 2, 1.05, 2, 1]], cor: 'ent', sign: 'e4', wood: '#24302a', stripe: 1, aw: ['perg', '#d9d6cc', 3.7], pat: [-2.9, 2.9, 4, 'v', BK, 0] }),
  S([89.2, -329.1], [91.7, -323], 48.4, { c: '#7f3f31', n: 3, f: [[5.2, 2.5, .95, 2, 4], [9, 2.1, .95, 1, 1]], cor: 'corb', sign: 'e5', wood: '#5d1f1a', fas: '#5d1f1a', aw: ['shed', '#22262a', 1.6], pat: [-2.8, 2.8, 3.2, 'v', BK, 0] }),
  S([91.7, -323], [94.5, -316.9], 45.3, { c: '#9b5038', n: 3, f: [[5.2, 2.5, .95, 1, 1]], cor: 'corb', sign: 'e6', wood: '#2b4a45', aw: ['stripe', '#1f5c50', 1.6, '#e6e0cf'] }),
  S([94.5, -316.9], [97.8, -309.7], 45.2, { c: '#823d2e', n: 4, f: [[5.1, 2.8, .85, 1, 1]], cor: 'brk', pil: 1, sign: 'e7', t: '#cbc1a8', aw: ['post', '#3a3d3e', 3.4], pat: [-3.5, 3.5, 3.7, 'h', '#a3672f', 0] }),
  S([97.8, -309.7], [100.5, -303.5], 45.2, { c: '#6f3529', n: 2, pair: 1, f: [[5.2, 2.4, 1.9, 0, 5]], cor: 'cap', sign: 'e8', wood: '#5b6b38', fas: '#5b6b38', pat: [-3, 3, 3, 'v', BK, 'open', '#e4dfd2'] }),
  S(...cut([100.5, -303.5], [106.3, -290.9], 2, 0), 47, { c: '#8e4131', n: 4, f: [[5.2, 3.6, .8, 1, 1]], pil: 1, cor: 'corb', sign: 'e9', t: '#d3cbb8', aw: ['shed', '#6b1f29', 2.2], pat: [-3.2, 3.2, 3.2, 'v', BK, 'open', '#a02a30'] }),
  S(...cut([100.5, -303.5], [106.3, -290.9], 2, 1), 47, { c: '#a04c38', n: 4, f: [[5.2, 3.6, .8, 1, 1]], pil: 1, cor: 'corb', sign: 'e10', t: '#d3cbb8', wood: '#40372b' }),
  S([106.3, -290.9], [110, -282.9], 46.9, { c: '#9a8f7c', k: 23, t: '#c4b99f', n: 4, f: [[5.1, 2.9, 1, 1, 1]], cor: 'ent', pil: 1, sign: 'e11', wood: '#39453f', aw: ['shed', '#245a9c', 2.2], pat: [-3.9, 3.9, 3.3, 'v', BK, 'open', '#c23a3a'] }),
  S([108.9, -282.4], [112, -275.6], 41.8, { c: '#5e4a3c', g: 4.7, n: 0, f: [], cor: 'corb', sign: 'e12', wood: '#8a5a2c', fas: '#2a2320', aw: ['post', '#2b2d2e', 3.2], pat: [-3.2, 3.2, 3.5, 'v', BK, 0] }),
  S([112.7, -275.9], [116.14, -268.3], 45.6, { c: '#6b3527', n: 5, f: [[4.9, 3.6, .72, 2, 4]], cor: 'corb', sign: 'e13', wood: '#241f1c', aw: ['shed', '#7d1c2a', 3], pat: [-3.9, 3.8, 3.5, 'v', BK, 'open', '#24292b'], side: '#8c7059' }),
  // the block beyond the alley, under the oaks
  S(EAST[0], EAST[1], 51.3, { c: '#84624b', t: '#cabf9e', n: 2, pair: 1, pil: 1,
    f: [[6.37, 2.5, 2.64, 0, 5], [10.36, 2.62, 2.64, 0, 5]],
    wood: '#955e46', fas: '#ad997e', sign: 'e14', g: 4.8 }),
  S(EAST[1], EAST[2], 51.86, { c: '#793c34', t: '#bfb6a9', n: 4, margin: .37, pair: 1, pil: 1,
    f: [[5.93, 2.64, 2.52, 0, 5], [9.88, 2.65, 2.52, 0, 5]],
    dia: 1, wood: '#945039', fas: '#c1b7a8', g: 5.69, prism: 1, sign: 'e15', aw: ['shed', '#131416', 3.1],
    pat: [-7.4, 5.6, 3.7, 'v', BK, 0], shop: 4 }),
  S(EAST[2], EAST[3], 47.6, { c: '#71312c', t: '#c3bba7', n: 2, pair: 1,
    f: [[5.27, 2.34, 1.9, 0, 5], [8.31, 1.73, 1.9, 0, 5]],
    wood: '#202224', fas: '#202224', sign: 'e16', aw: ['post', '#ad1f2a', 3.4],
    pat: [-3.6, 3.2, 3.8, 'v', '#c8452a', 'open', '#d61a40'] }),
];
for (const s of FRONTS) { const [a, b] = [s.a, s.b]; s.L = Math.hypot(b[0] - a[0], b[1] - a[1]); s.dx = (b[0] - a[0]) / s.L; s.dz = (b[1] - a[1]) / s.L; s.m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
// light spilling from the shop windows and string lights onto the patios: x, z, strength
export const spill = FRONTS.flatMap((s, j) => Array.from({ length: Math.max(1, Math.round(s.L / 3)) }, (_, i, n = Math.max(1, Math.round(s.L / 3))) => { const t = ((i + .5) / n - .5) * s.L, d = 2.4; return [s.m[0] + s.dx * t - s.dz * d, s.m[1] + s.dz * t + s.dx * d, (s.aw ? .5 : .3) * (.65 + .6 * ((i * .618 + j * .37) % 1))]; }));
// does a wall whose middle is at x, z stand behind one of these fronts?
// a patio's rail, as lines along its front, with a way in that is always in the same place
const gateOf = s => s.pat[0] + (s.pat[1] - s.pat[0]) * (.25 + .5 * ((FRONTS.indexOf(s) * .618 + .3) % 1)), patio = s => { const [x0, x1, d] = s.pat, g = gateOf(s); return [[x0, d + D, g - .7, d + D], [g + .7, d + D, x1, d + D], [x0, D + .5, x0, d + D], [x1, D + .5, x1, d + D]]; };
export const patioRails = () => FRONTS.filter(s => s.pat).flatMap(s => { const P = (x, z) => [s.m[0] + x * s.dx - z * s.dz, s.m[1] + x * s.dz + z * s.dx]; return patio(s).map(([a, b, c, d]) => [...P(a, b), ...P(c, d), s.pat[3] === 'box' ? .8 : 1.08]); });   // x, z, x, z, height: read by pipeline/2g_walk.mjs
// The stage's brick floor. The square falls .4 m from one side of it to the
// other, so the bricks follow the ground instead of lying level. Its short
// sides go into the paving.
function stageFloor(G, gy) {
  const w = STAGE.X0 - .8, d = STAGE.Z0 + .7, nx = 10, nz = 12;
  const at = (i, j, h = .045) => { const x = w * (2 * i / nx - 1), z = d * (2 * j / nz - 1); return [x, gy(x, z) + h, z]; };
  G.set('#6f4a3e', .9, 0, 0, 16);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) G.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j));
  for (let i = 0; i < nx; i++) G.quad(at(i, nz, -.06), at(i + 1, nz, -.06), at(i + 1, nz), at(i, nz)).quad(at(i + 1, 0, -.06), at(i, 0, -.06), at(i, 0), at(i + 1, 0));
  for (let j = 0; j < nz; j++) G.quad(at(nx, j + 1, -.06), at(nx, j, -.06), at(nx, j), at(nx, j + 1)).quad(at(0, j, -.06), at(0, j + 1, -.06), at(0, j + 1), at(0, j));
}
// The four brick towers and the low wall of the stage, and the barred
// gateway to the alley, as lines no one walks through. pipeline/2g_walk.mjs
// reads them: x, z, x, z, height.
const STAGE = { m: [64.6, -338.2], dx: .912, dz: -.41, L: 12, X0: 6.15, Z0: 5.8 };
const GATEWAY = { m: [118.3, -264.6], dx: .419, dz: .908, L: 7.9 };
const STAGE_WALL = [STAGE.X0 + 1.9, 1.5, 6.4];
export const marketWalls = () => {
  const on = (s, x, z) => [s.m[0] + x * s.dx - z * s.dz, s.m[1] + x * s.dz + z * s.dx];
  const box = (x, z, w, d, h) => {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => on(STAGE, x + i * w / 2, z + j * d / 2));
    return c.map((p, i) => [...p, ...c[(i + 1) % 4], h]);
  };
  const towers = [[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([i, j]) => box(i * STAGE.X0, j * STAGE.Z0, 2.25, 2.25, 7));
  const [x, w, d] = STAGE_WALL;
  return [...towers, ...box(x, 0, w, d, 1.15), [...on(GATEWAY, -3.95, 0), ...on(GATEWAY, 3.95, 0), 4.9]];
};
export const marketFront = (x, z) => Math.abs(x - 85) < 60 && FRONTS.some(s => { const u = (x - s.m[0]) * s.dx + (z - s.m[1]) * s.dz, v = -(x - s.m[0]) * s.dz + (z - s.m[1]) * s.dx; return Math.abs(u) < s.L / 2 && Math.abs(v) < .6; });
// the bricks at the sides and back match the front
export const marketLook = (lk, ring) => {
  // Match the mapped awning edge, then replace just that edge for the
  // renderer. The back corners, map data and building IDs stay intact.
  const a = ring[0];
  let east;
  if (a.x === 119 && a.y === -254.2) east = [EAST[1], EAST[0]];
  if (a.x === 126.1 && a.y === -239.8) east = [EAST[2], EAST[1]];
  if (a.x === 163.9 && a.y === -246.9) east = [[a.x, a.y], EAST[3], EAST[2]];
  const poly = east && [...east, ...ring.slice(east.length === 2 ? -2 : -1).map(p => [p.x, p.y])];
  const wall = poly ? poly.map(([x, z]) => new T.Vector2(x, z)) : ring;
  for (let i = 0; i < wall.length; i++) {
    const a = wall[i], b = wall[(i + 1) % wall.length], x = (a.x + b.x) / 2, z = (a.y + b.y) / 2;
    if (!marketFront(x, z)) continue;
    const s = FRONTS.find(f => Math.abs((x - f.m[0]) * f.dx + (z - f.m[1]) * f.dz) < f.L / 2 + .1 &&
      Math.hypot(x - f.m[0], z - f.m[1]) < f.L);
    if (s) {
      const l = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
      const out = { ...lk, st: 0, w: 0, c: 3, pt: 1, gt: 0, col: l(s.c), side: l(s.side || s.c), mk: 1 };
      if (poly) out.poly = poly;
      if (poly || s.sign === 'w2' || s.sign === 'w3') out.y1 = s.top;
      return out;
    }
  }
  return lk;
};
// along the square (u, southwards) and across it (v, eastwards), to map meters
const sq = (u, v) => [78 + .41 * u + .912 * v, -326 + .912 * u - .41 * v];
// the grove: where its path runs, and the hedges beside it
const groveV = u => -8.6 + 1.5 * Math.sin((u - 58) * .085);
export const hedges = (() => { const r = rng(88), o = []; for (let i = 0; i < 290; i++) { const right = i < 200, u = 68.5 + r() * 33, e = groveV(u) + 2.35, v = right ? e + r() ** .8 * Math.max(.4, -3.4 - e) : -18.9 + r() * 1.3; if (!right && u > 94) continue; const [x, z] = sq(u, v); o.push([x, z, right ? .75 + r() * .5 : .7 + r() * .3, null, 1]); } for (const [u, v] of bedSpots) for (let i = 0; i < 15; i++) { const k = [i % 4, i >> 2], du = (k[0] - 1.5) * 1.12 + (r() - .5) * .3, dv = (k[1] - 1.5) * 1.12 + (r() - .5) * .3; if (Math.hypot(du, dv) < .7) continue; o.push([...sq(u + du, v + dv), .62 + r() * .22, null, 1]); } return o; })();
export const seats = [[65, -14.5, 1], [65, -4.6, 1], [106.4, -13, 0], [80, -20.8, .5], [90, -20.8, .5]].map(([u, v, k]) => [...sq(u, v), .4225 + (k === 1 ? Math.PI : 0) + (k === .5 ? -Math.PI / 2 : 0)]);
export const JETS = [95.5, -268.3];

// an opening or a ring round it: arch 0 flat, 1 shallow, 2 round, always struck from one circle
// Keep the semicircle endpoints exact so absarc does not insert a sliver at the spring line.
const arc = (w, ar) => { if (ar > 1) return [w / 2, w / 2, Math.PI / 2]; const rise = w * .16, R = (w * w / 4 + rise * rise) / (2 * rise); return [rise, R, Math.asin(Math.min(1, w / 2 / R))]; };
// Snap both ends of the arch to the opening's jambs. Leaving the
// endpoint up to absarc produces vertical slivers between stories.
export function hole(cx, y, w, h, ar) {
  const p = new T.Path(), l = cx - w / 2, r = cx + w / 2;
  p.moveTo(l, y);
  p.lineTo(r, y);
  if (ar) {
    // Same fourteen spans as ExtrudeGeometry with curveSegments = 7.
    const [rise, R, th] = arc(w, ar), spring = y + h - rise;
    p.lineTo(r, spring);
    for (let i = 1; i < 14; i++) {
      const a = Math.PI / 2 - th + 2 * th * i / 14;
      p.lineTo(cx + R * Math.cos(a), y + h - R + R * Math.sin(a));
    }
    p.lineTo(l, spring);
  } else {
    p.lineTo(r, y + h);
    p.lineTo(l, y + h);
  }
  p.closePath();
  return p;
}
export const solid = (G, sh, z, d) => { const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, z); return G.add(g.index ? g.toNonIndexed() : g); };
export const rect = (x0, y0, x1, y1) => new T.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => new T.Vector2(...q)));
function hood(G, cx, y, w, h, ar, e, leg, z, d) { const [rise, R, th] = arc(w, ar), cy = y + h - R, s = new T.Shape(), n = 9, P = (r, i) => { const a = -th + 2 * th * i / n; return [cx + Math.sin(a) * r, cy + Math.cos(a) * r]; }; s.moveTo(cx - w / 2 - e, y + h - rise - leg); for (let i = 0; i <= n; i++) s.lineTo(...P(R + e, i)); s.lineTo(cx + w / 2 + e, y + h - rise - leg); s.lineTo(cx + w / 2 + .02, y + h - rise - leg); for (let i = n; i >= 0; i--) s.lineTo(...P(R + .02, i)); s.lineTo(cx - w / 2 - .02, y + h - rise - leg); solid(G, s, z, d); }
const mould = (G, x0, x1, y, p, joined = false) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; G.quad([x0, y + b, a], [x1, y + b, a], [x1, y + d, c], [x0, y + d, c]); } for (const [x, s] of joined ? [[x1, -1]] : [[x0, 1], [x1, -1]]) for (let i = 1; i + 1 < p.length; i++) { const t = [p[0], p[i], p[i + 1]].map(([z, h]) => [x, y + h, z]); s > 0 ? G.tri(t[0], t[2], t[1]) : G.tri(...t); } };
const LEAF = ['#3f5a2a', '#5d7436', '#2f4a2c', '#71853f', '#4a6536'], BLOOM = ['#b8322a', '#d9a52c', '#c2587f', '#ddd4c2', '#7a4c8c'];

export function buildMarket(W, scene, q, kit) {
  const G = new Geo(), flat = new Geo(), R = rng(326), pk = a => a[(R() * a.length) | 0], bulbs = [], signs = [], fine = q.shadow > 1600, Q = { p: [], n: [], r: [], k: [] }; let F = null; // F: the front being built
  const world = (x, y, z) => [F.m[0] + x * F.dx - z * F.dz, F.y + y, F.m[1] + x * F.dz + z * F.dx], gy = (x, z) => { const p = world(x, 0, z); return W.walkAt(p[0], p[2]) - F.y; };
  const mute = (h, g = .3, l = .8) => { const c = new T.Color(h), m = c.r * .3 + c.g * .55 + c.b * .15; return new T.Color((c.r + (m - c.r) * g) * l, (c.g + (m - c.g) * g) * l, (c.b + (m - c.b) * g) * l); };
  // a pane, and where it sits in the room behind it: room width and height, seed, 0 upstairs 1 shop 2 prism glass
  // A negative seed marks the panes that reflect the south grove.
  const pane = (x0, y0, x1, y1, z, rx, ry, rw, rh, seed, kind) => { for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) { Q.p.push(...world(x, y, z)); Q.n.push(-F.dz, 0, F.dx); Q.r.push(x - rx, y - ry, rw, rh); Q.k.push(F.sign === 'w1' || F.sign === 'e14' || F.sign === 'e15' || F.sign === 'e16' ? -seed : seed, kind); } };
  const tuft = (x, y, z, r, n = 14, bloom = 0, show = true) => { n = fine ? n * 2 : n; for (let i = 0; i < n; i++) { const a = R() * 6.283, e = R() * 1.3, l = r * (.45 + R() * .6), dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), dy = Math.sin(e), w = l * .2, m = [x + dx * l * .55, y + dy * l * .7, z + dz * l * .55], t = [x + dx * l, y + dy * l * .85 - l * .12, z + dz * l], col = bloom && R() < bloom ? pk(BLOOM) : pk(LEAF); if (show) G.set(col, .85).tri([x, y, z], [m[0] - dz * w, m[1], m[2] + dx * w], t).tri([x, y, z], t, [m[0] + dz * w, m[1] + .02, m[2] - dx * w]); } };
  const strand = (A, B, sag, step = .52) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = Math.max(2, Math.round(l / step)); let o = A; for (let i = 1; i <= n; i++) { const t = i / n, p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t]; if (fine) G.set(BK, .8).bar(o, p, .008, 3, 1, true); if (i < n) bulbs.push(world(p[0], p[1] - .07, p[2])); o = p; } };
  const chair = (x, z, a, c0) => { const y = gy(x, z), c = mute(c0, .35, .75); G.push(x, y, z, 0, a).set(c, .55, .25).box(0, .45, 0, .42, .035, .42).box(0, .74, -.2, .42, .26, .03); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.bar([i * .18, 0, j * .19], [i * .18, j < 0 ? .86 : .45, j * .19], .016, 3); G.pop(); };
  const brolly = (x, z, k, c0) => { const y = gy(x, z), c = mute(c0); G.push(x, y, z, 0, R() * 6).set('#6b5a45', .7).bar([0, 0, 0], [0, 2.55, 0], .028, 5).set(BK, .6, .4).cyl(0, .04, 0, .26, .08, 8); if (k === 'fold') G.set(c, .92, 0, 0, 14).lathe([[.2, 1.05], [.17, 1.5], [.12, 2.1], [.03, 2.62]], 8).set(c, .92).lathe([[.21, 1.06], [.19, 1.22], [.17, 1.24]], 8); else { G.set(c, .9, 0, 0, 14); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, r = 1.35, P = (t, y2, r2 = r) => [Math.cos(t) * r2, y2, Math.sin(t) * r2]; G.tri([0, 2.62, 0], P(b, 2.12), P(a, 2.12)).quad(P(a, 2.12), P(b, 2.12), P(b, 1.96), P(a, 1.96)); } } G.pop(); };
  const planter = (x, z, r, h, bloom, c = '#8d8578') => { const y = gy(x, z); G.set(c, .95, 0, 0, 15).push(x, y, z).lathe([[r * .72, 0], [r * .92, h * .35], [r, h * .9], [r * 1.04, h], [r * .86, h], [r * .84, h * .9], [.02, h * .88]], 14).pop(); tuft(x, y + h * .85, z, r * 1.1, 34, bloom); };
  function rail(x0, z0, x1, z1, k) { const l = Math.hypot(x1 - x0, z1 - z0); if (l < .3) return; const dx = (x1 - x0) / l, dz = (z1 - z0) / l, n = Math.max(1, Math.round(l / 1.75)), P = (d, h) => { const x = x0 + dx * d, z = z0 + dz * d; return [x, gy(x, z) + h, z]; }; if (k === 'box') { const m = Math.max(1, Math.round(l / 1.15)); for (let i = 0; i < m; i++) { const d = (i + .5) * l / m, p = P(d, 0); G.push(p[0], p[1], p[2], 0, Math.atan2(-dz, dx)).set('#2d3134', .8, .1, 0, 5).box(0, .38, 0, l / m - .12, .78, .42).set('#1b130d', 1).box(0, .775, 0, l / m - .2, .02, .34).pop(); for (let j = -1; j < 2; j++) { const e = P(d + j * .32, .76); tuft(...e, .42, 7, .08); } } return; }
    // Side rails finish at the post already placed on the front. The
    // smaller rails end inside those posts. One wooden rail spans the run.
    if (k === 'h') G.set('#6d4a2f', .7, 0, 0, 3).bar(P(0, 1.06), P(l, 1.06), .06, 4);
    for (let i = 0; i <= n; i++) {
      const p = P(l * i / n, 0);
      G.set(BK, .55, .5);
      if (i < n || dx) G.box(p[0], p[1] + .54, p[2], .06, 1.08, .06);
      if (i === n) break; const A = l * i / n, B = l * (i + 1) / n; if (k === 'h') { for (const h of [.86, .6, .34, .12]) G.bar(P(A, h), P(B, h), .02, 4, 1, true); } else { G.bar(P(A, 1.02), P(B, 1.02), .026, 4, 1, true).bar(P(A, .12), P(B, .12), .02, 4, 1, true); if (fine) { const m = Math.round((B - A) / .125); for (let j = 1; j < m; j++) G.bar(P(A + (B - A) * j / m, .12), P(A + (B - A) * j / m, 1.02), .009, 3, 1, true); } }
      if (R() < .3) {
        // Keep the random leaf samples on the Oliver rail. Its longer
        // baskets are placed at the photographed positions in marketFinish.
        const e = P((A + B) / 2, 1), show = F.sign !== 'w1';
        if (show) G.set('#5a4128', 1).push(e[0], e[1] - .16, e[2]).lathe([[.02, 0], [.17, .06], [.24, .22]], 8).pop();
        tuft(e[0], e[1] + .04, e[2], .36, 14, .25, show);
      }
    }
  }

  function awning(s) {
    if (marketAwnings(G, s, R, strand, p => bulbs.push(world(...p)))) return;
    const [kind, c0, d, c3] = s.aw, c = mute(c0), c2 = c3 && mute(c3, .1, .85), w = s.L - .5, y = s.g - .78, G2 = G; if (kind === 'perg') { const h = y - .5, z1 = D + d; G2.set(c, .7, 0, 0, 5); for (const z of [D + .1, z1 - .1]) G2.box(0, h, z, w, .24, .1); const m = Math.round(w / 1.05); for (let i = 0; i <= m; i++) G2.box(-w / 2 + w * i / m, h + .17, (D + z1) / 2, .09, .18, d + .5); for (let k = 1; k < 4; k++) G2.box(0, h + .28, D + d * k / 4, w + .2, .05, .07); for (const x of [-w / 2 + .15, 0, w / 2 - .15]) { const g = gy(x, z1 - .1); G2.box(x, (h + g) / 2, z1 - .1, .16, h - g, .16); } strand([-w / 2, h - .15, z1 - .2], [w / 2, h - .15, z1 - .2], .14); strand([-w / 2, h - .15, D + .4], [w / 2, h - .15, z1 - .4], .14); return; } if (kind === 'flat') { G2.set(c, .85, 0, 0, 14).box(0, y - .55, d / 2 + D, w, .34, d).set('#2b2c2e', .7).box(0, y - .73, d / 2 + D, w - .1, .03, d - .1); const n = Math.round(w / 4.4); for (let i = 0; i <= n; i++) { const x = -w / 2 + .5 + (w - 1) * i / n; G2.set('#4d5156', .45, .7).bar([x, y + 2.6, D], [x, y - .4, D + d * .86], .04, 6).set(BK, .6, .4).box(x, y + 2.6, D + .03, .24, .34, .08); if (R() < .8) { G2.set('#c08a2c', .5, .5).lathe([[.03, y - .75], [.07, y - .86], [.2, y - .98]], 10, x + .9, 0, D + d * .55); bulbs.push(world(x + .9, y - 1, D + d * .55)); } } strand([-w / 2, y - .8, D + d - .1], [w / 2, y - .8, D + d - .1], .1); return; }
    const dr = kind === 'post' ? .62 : .5 + d * .28, n = kind === 'stripe' ? Math.max(6, Math.round(w / .34)) : Math.max(3, Math.round(w / 1.25)), z0 = D + .02, z1 = D + d; for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n, b = a + w / n, m = (a + b) / 2, sg = kind === 'stripe' ? 0 : .035; G2.set(kind === 'stripe' && i & 1 ? c2 : c, .93, 0, 0, kind === 'stripe' ? 0 : 14); const T0 = [a, y, z0], T1 = [b, y, z0], M0 = [m, y - dr * .5 - sg, (z0 + z1) / 2], B0 = [a, y - dr, z1], B1 = [b, y - dr, z1]; G2.tri(T0, M0, T1).tri(T0, B0, M0).tri(M0, B0, B1).tri(T1, M0, B1).quad([a, y - dr - .26 - (i & 1 ? .02 : 0), z1 + .01], [b, y - dr - .26 - (i & 1 ? .02 : 0), z1 + .01], B1, B0); }
    G2.set(c, .93, 0, 0, 14).tri([-w / 2, y, z0], [-w / 2, y - dr, z0], [-w / 2, y - dr, z1]).tri([w / 2, y, z0], [w / 2, y - dr, z1], [w / 2, y - dr, z0]); G2.set(BK, .5, .6); for (const x of [-w / 2, w / 2]) G2.bar([x, y - dr, z0], [x, y - dr, z1], .022, 4); G2.bar([-w / 2, y - dr, z1], [w / 2, y - dr, z1], .022, 4);
    if (kind === 'post') { const k = Math.max(2, Math.round(w / 3)); for (let i = 0; i <= k; i++) { const x = -w / 2 + .1 + (w - .2) * i / k, g = gy(x, z1 - .1); G2.set(BK, .55, .5).box(x, (y - dr + g) / 2, z1 - .1, .08, y - dr - g, .08); } } if (d > 1.7) { strand([-w / 2, y - dr - .1, z1 - .1], [0, y - dr - .1, z1 - .1], .16); strand([0, y - dr - .1, z1 - .1], [w / 2, y - dr - .1, z1 - .1], .16); if (d > 2.6) strand([-w / 2 + .3, y - dr * .3, z0 + .2], [w / 2 - .3, y - dr - .08, z1 - .3], .2); } }

  function shop(s) { // piers, bulkheads, big panes and doors, a band of small panes over them, the sign board
    if (s.sign === 'e15') return cafeEntry(G, s, R, pane);
    const L = s.L, g = s.g, pw = s.k === 23 && s.pier ? .8 : .55, sl = s.sl, w = L - pw * 2, n = s.shop || Math.max(1, Math.round(w / 3.6)), uw = w / n, tb = g - 1.72, col = s.pier || s.c, P = (x, w2) => G.set(col, .93, 0, 0, s.k).box(x, (g - .7 - sl) / 2, D / 2, w2, g - .7 + sl, D);
    P(-L / 2 + pw / 2, pw); P(L / 2 - pw / 2, pw); G.set(s.fas, .8, 0, 0, 5).box(0, g - .4, D / 2 + .02, L, .62, D).set(s.t, .8, 0, 0, 15); mould(G, -L / 2, L / 2, g - .1, [[.02, 0], [D + .06, 0], [D + .16, .08], [D + .18, .16], [.02, .22]]); mould(G, -L / 2, L / 2, g - .8, [[.02, 0], [D + .05, 0], [D + .08, .07], [.02, .1]]);
    // A front with piers has more bays. Draw them apart, so that the finishes of every later front stay.
    s.entries = [];   // each door: how far along the front, and its foot above the shop floor
    const r = s.gap ? rng(428) : R, half = (s.gap || .5) / 2; if (s.gap) for (let i = 0; i < 4; i++) R();
    let lastStile = -Infinity;
    for (let i = 0; i < n; i++) { const left = -w / 2 + uw * i, x0 = left + (s.gap && i ? half : 0), x1 = left + uw - (s.gap && i < n - 1 ? half : 0), sd = r() * 99, dw = 1.02, f = r(), open = !s.doors || s.doors.includes(i), dx = !open ? x1 + dw / 2 : uw < 2.2 || s.gap ? (x0 + x1) / 2 : f < .4 ? x0 + .18 + dw / 2 : f < .8 ? x1 - .18 - dw / 2 : (x0 + x1) / 2; G.set(s.wood, .62, 0, 0, 5); if (i) { s.pier || L > 11 ? P(left, half * 2) : G.set(s.wood, .62, 0, 0, 5).box(x0, (tb - sl) / 2, D * .55, .26, tb + sl, D * 1.1); G.set(s.wood, .62, 0, 0, 5); }
      // Round the corner the street climbs or falls. The sills stay level and each door goes down or up to the walk.
      const dy = s.turn && open ? gy(dx, .6) + .02 : 0;
      G.box((x0 + x1) / 2, tb + .06, .2, x1 - x0, .13, .3); pane(x0, tb + .1, x1, g - .74, .09, x0, 0, uw, g, sd, s.prism ? 2 : 1); if (fine) { const m = Math.max(2, Math.round(uw / .44)); for (let k = 1; k < m; k++) G.box(x0 + (x1 - x0) * k / m, tb + .5, .13, .028, .8, .05); G.box((x0 + x1) / 2, tb + .5, .13, x1 - x0, .028, .05); }
      pane(x0, Math.min(-.02, dy - .02), x1, tb, .09, x0, 0, uw, g, sd, 1); for (const [a, b] of [[x0, dx - dw / 2], [dx + dw / 2, x1]]) if (b - a > .3) { const m = Math.max(1, Math.round((b - a) / 1.7)); G.box((a + b) / 2, (.55 - sl) / 2, .19, b - a, .55 + sl, .22).box((a + b) / 2, .57, .23, b - a, .06, .3); for (let k = 0; k <= m; k++) {
        const u = a + (b - a) * k / m;
        if (u > lastStile + .001) G.box(u, tb / 2, .15, .07, tb, .12);
        lastStile = u;
      } }
      if (!open) continue;
      s.entries.push([dx, dy]);
      G.box(dx, 2.42 + dy, .15, dw, .1, .12); for (const e of [-1, 1]) G.box(dx + e * (dw / 2 - .05), 1.2 + dy, .17, .13, 2.4, .1); G.box(dx, (.32 + dy - sl) / 2, .17, dw, .32 + dy + sl, .1).box(dx, 1.02 + dy, .19, dw - .1, .07, .05).set('#a5843c', .35, .9).bar([dx + dw / 2 - .15, .85 + dy, .27], [dx + dw / 2 - .15, 1.25 + dy, .27], .014, 5); } }

  for (const s of FRONTS) { F = s; s.wood = mute(s.wood, .25, .6); s.fas = mute(s.fas, .2, .8); const L = s.L, e = [-.46, -.2, 0, .2, .46].map(t => W.walkAt(s.m[0] + s.dx * L * t - s.dz * 1.6, s.m[1] + s.dz * L * t + s.dx * 1.6)).sort((a, b) => a - b); s.y = s.turn ? FRONTS[FRONTS.indexOf(s) - 1].y : e[3] + .02; s.sl = Math.min(2.6, s.y - e[0] + .35); const H = s.top - s.y, n = s.n, wall = () => G.set(s.c, .93, 0, 0, s.k), trim = () => G.set(s.t, .82, 0, 0, 15), fr = s.win || (s.k === 23 ? '#3a352c' : pk(['#cdc6b4', '#d5cfc0', '#2b2a28', '#c0b79f'])); G.push(s.m[0], s.y, s.m[1], 0, Math.atan2(-s.dz, s.dx)); shop(s);
    const mg = s.margin ?? Math.min(.5, L * .05), bw = (L - mg * 2) / Math.max(1, n), X = i => -L / 2 + mg + (i + .5) * bw, body = rect(-L / 2, s.g, L / 2, H), z1 = D + .02; for (const [y, h, w, ar] of s.f) for (let i = 0; i < n; i++) body.holes.push(hole(X(i), y, Math.min(w, bw - .3), h, ar)); wall(); solid(G, body, .02, D);
    s.f.forEach(([y, h, w0, ar, hd], fi) => { const w = Math.min(w0, bw - .3); for (let i = 0; i < n; i++) { const x = X(i), sd = i * 7.3 + fi * 31 + L * 5 + R() * 9; if (s.loggia) { pane(x - w / 2, y, x + w / 2, y + h, .04, x - w / 2, y, w, h, sd, 1); G.set('#6b6350', .7); for (const e of [-.5, -.18, .18, .5]) G.box(x + e * w, y + h / 2, .08, .06, h, .05); G.box(x, y + h * .62, .08, w, .08, .05).set(BK, .5, .6).bar([x - w / 2, y + 1.02, D - .05], [x + w / 2, y + 1.02, D - .05], .025, 4); for (let k = 1; k < 12; k++) G.bar([x - w / 2 + w * k / 12, y + .05, D - .05], [x - w / 2 + w * k / 12, y + 1.02, D - .05], .01, 3); if (i !== 1) { G.set('#8c4a2c', .95).box(x, y + .92, D + .1, .95, .2, .22); for (let k = -1; k < 2; k++) tuft(x + k * .3, y + 1, D + .1, .34, 16, .4); } trim(); hood(G, x, y, w, h, ar, .17, .04, z1 - .02, .1); G.box(x, y + h + .1, z1 + .04, .24, .42, .2); for (const e of [-1, 1]) G.box(x + e * (w / 2 + .09), y + h - w / 2 - .12, D / 2 + .04, .32, .24, D + .1); continue; }
        pane(x - w / 2, y, x + w / 2, y + h, .1, x - w / 2 - .4, y - .8, w + .8, Math.max(h + 1.3, 2.4), sd, 0); { const ring = new T.Shape(hole(x, y, w, h, ar).getPoints(7)); ring.holes.push(hole(x, y + .07, w - .14, h - .14, ar)); G.set(s.sign === 'e15' ? '#bcbab0' : fr, .7); solid(G, ring, .1, .1); } if (s.pair) G.box(x, y + h / 2, .17, .15, h, .14); if (hd !== 6) { G.box(x, y + h * .5, .14, w - .1, .07, .07); const m = s.sign === 'e15' ? [] : s.pair ? [-.25, .25] : w > 1.3 ? [0] : []; if (hd === 5) for (const e of m) for (const k of [-.11, 0, .11]) G.box(x + (e + k) * w, y + h * .75, .125, .025, h * .5, .03); else for (const e of m) G.box(x + e * w, y + h / 2, .13, .035, h, .05); } else for (const e of [-.25, .25]) G.bar([x + e * w - w * .2, y + .1, .14], [x + e * w + w * .2, y + h - .1, .14], .014, 3).bar([x + e * w - w * .2, y + h - .1, .14], [x + e * w + w * .2, y + .1, .14], .014, 3);
        trim(); G.box(x, y - .07, z1 + .02, w + .26, .14, .24); if (hd === 1 && ar) { hood(G, x, y, w, h, ar, .2, .16, z1 - .02, .1); G.box(x, y + h + .1, z1 + .03, .16, .26, .14); } else if (hd === 1) G.box(x, y + h + .15, z1 + .02, w + .34, .3, .14).box(x, y + h + .32, z1 + .06, w + .46, .08, .24); else if (hd === 2) { hood(G, x, y, w, h, ar, .23, .42, z1 - .02, .15); hood(G, x, y, w + .46, h + .23, ar, .07, .42, z1 - .02, .22); for (const e of [-1, 1]) G.box(x + e * (w / 2 + .14), y + h - w / 2 - .5, z1 + .06, .3, .16, .24).box(x + e * (w / 2 + .14), y + h - w / 2 - .66, z1 + .03, .2, .18, .16); G.box(x, y + h + .2, z1 + .09, .2, .42, .22); } else if (hd === 4) { wall(); hood(G, x, y, w, h, ar, .24, .02, z1 - .02, .09); hood(G, x, y, w + .5, h + .25, ar, .1, .02, z1 - .02, .15); } else if (hd === 5) { wall().box(x, y + h + .14, z1, w + .3, .27, .05); trim().box(x, y + h + .16, z1 + .02, .2, .36, .1); if (s.dia && fi === 0) G.push(x, y + h + .78, z1 + .01, 0, 0, Math.PI / 4).box(0, 0, 0, .34, .34, .08).pop(); }
        if (s.box) { G.set('#7b4a30', .95).box(x, y - .02, z1 + .18, .9, .2, .24); for (let k = -1; k < 2; k++) tuft(x + k * .28, y + .06, z1 + .18, .32, 14, .45); } } });
    // pilasters, stripes, string courses, wall anchors
    if (s.pil) { const y0 = s.g + .3, y1 = H - (s.cor === 'brk' ? 1.25 : 1), st = s.pil; s.pc ? G.set(s.pc, .9, 0, 0, 15) : wall(); for (let i = 0; i <= n; i += st) G.box(Math.max(-L / 2 + .2, Math.min(L / 2 - .2, -L / 2 + mg + i * bw)), (y0 + y1) / 2, z1 + .03, .36, y1 - y0, .12); }
    if (s.stripe) { const [y0] = s.f[0], l = s.f.at(-1), yt = l[0] + l[1]; trim(); for (let y = y0; y < yt; y += .62) for (const e of [-1, 1]) G.box(e * (L / 2 - .24), y, z1 + .01, .48, .1, .08); G.set(s.buff || s.t, .9, 0, 0, s.buff ? 16 : 15); for (let i = 1; i < n; i++) G.box(X(i) - bw / 2, (y0 + yt) / 2, z1, .34, yt - y0 + .2, .1); if (s.buff) for (let k = 0; k + 1 < s.f.length; k++) for (let i = 0; i < n; i++) G.box(X(i), (s.f[k][0] + s.f[k][1] + s.f[k + 1][0]) / 2 - .05, z1 - .01, bw - .5, s.f[k + 1][0] - s.f[k][0] - s.f[k][1] - .5, .05); }
    for (const y of s.str || []) { trim(); mould(G, -L / 2, L / 2, y, [[D, 0], [D + .1, .05], [D + .1, .26], [D + .17, .32], [D + .17, .4], [D, .44]]); }
    // what the parapet carries
    // Continuous cornices share a single cap at the common end.
    const previous = FRONTS[FRONTS.indexOf(s) - 1];
    const joined = previous?.cor === s.cor && previous.top === s.top &&
      Math.hypot(previous.b[0] - s.a[0], previous.b[1] - s.a[1], previous.dx - s.dx, previous.dz - s.dz) < .00001;
    const ct = s.ct || s.t, E = L / 2; if (s.cor === 'brk' || s.cor === 'ped') { G.set(ct, .82, 0, 0, 15); mould(G, -E, E, H - 1.15, [[D, 0], [D + .07, .02], [D + .09, .16], [D + .04, .2], [D + .04, .62], [D + .36, .72], [D + .52, .86], [D + .56, 1.0], [D + .56, 1.12], [.02, 1.2]], joined); const m = Math.max(3, Math.round(L / .78)); for (let i = 0; i <= m; i++) { const x = -E + .14 + (L - .28) * i / m, big = i === 0 || i === m; G.box(x, H - .74, D + .13, big ? .26 : .13, big ? .8 : .4, .24).box(x, H - .58, D + .26, big ? .26 : .13, .14, .3); } if (s.cor === 'ped') G.tri([-1.8, H + .02, D + .4], [1.8, H + .02, D + .4], [0, H + .95, D + .4]).tri([1.8, H + .02, .1], [-1.8, H + .02, .1], [0, H + .95, .1]).quad([-1.95, H, D + .5], [0, H + 1.05, D + .5], [0, H + 1.05, 0], [-1.95, H, 0]).quad([0, H + 1.05, D + .5], [1.95, H, D + .5], [1.95, H, 0], [0, H + 1.05, 0]); }
    else if (s.cor === 'ent') { G.set(ct, .8, 0, 0, 15); mould(G, -E, E, H - 1.9, [[D, 0], [D + .12, .04], [D + .14, .22], [D + .08, .28], [D + .08, 1.05], [D + .2, 1.12], [D + .24, 1.3], [D + .52, 1.42], [D + .56, 1.62], [.02, 1.72]]); const m = Math.round(L / .3); for (let i = 0; i < m; i++) G.box(-E + (i + .5) * L / m, H - .68, D + .26, .15, .14, .16); }
    else if (s.cor === 'corb') { wall(); const m = Math.round(L / .42); for (let i = 0; i < m; i++) { const x = -E + (i + .5) * L / m; G.box(x, H - .72, z1 + .05, .2, .5, .16).box(x, H - .98, z1 + .02, .13, .16, .1); } G.box(0, H - .38, z1 + .07, L, .26, .2); G.set(ct, .82, 0, 0, 15); mould(G, -E, E, H - .25, [[D, 0], [D + .2, .02], [D + .3, .16], [D + .32, .28], [.02, .33]], joined); }
    else { G.set(ct, .85, 0, 0, 15).box(0, H - .02, D / 2 + .02, L, .2, D + .14); wall(); for (let i = 0; i < 3; i++) G.box(0, H - .5 - i * .17, z1 - .01 + i * -.01, L - .8, .08, .05); }
    marketFinish(G, s, gy, R);
    if (s.aw) awning(s); { const w = Math.min(L * .86, 8), [k, , d] = s.aw || [], out = { flat: s.g - .72, perg: s.g - .62, post: s.g - 1.36 }[k], y = out || s.g - .4; if (kit && s.sign) { const id = kit.MARKET[s.sign], ar = kit.aspect(kit.signId(id)); signs.push([...world(0, y, D + (out ? d + .13 : .035)), -s.dz, s.dx, w, id]); if (out) { const l = Math.min(w, .8 * ar); G.set('#202224', .6, .3).box(0, y, D + d + .07, l + .08, l / ar + .08, .1); } } // under a deep canopy nobody could read it, so it goes on the front edge
      if (R() < .55 && L < 20 && kit && s.sign) { const x = (R() < .5 ? -1 : 1) * (L / 2 - .7), y2 = s.g + .55; G.set(BK, .5, .6).box(x, y2 + .58, D + .5, .03, .03, 1).box(x, y2, D + .6, .05, .8, .8); signs.push([...world(x, y2, D + .6), -s.dz, s.dx, 0, kit.MARKET[s.sign]]); } }
    if (s.pat) { const [x0, x1, d, k, c, um, uc] = s.pat, gate = gateOf(s); R(); for (const e of patio(s)) rail(...e, k); let row = 0; for (const z of d > 3.05 ? [D + .95, D + 2.55] : [D + 1.5]) { row++; for (let x = x0 + .95; x < x1 - .7; x += 1.95) { if (Math.abs(x - gate) < .9 && row === 1 || R() < .1) continue; const t = x + (R() - .5) * .25, y = gy(t, z), a = (R() - .5) * .3, sq = R() < .6; G.push(t, y, z, 0, a).set(k === 'h' ? '#7a4a2c' : '#24211f', .5, 0, 0, sq && k === 'h' ? 3 : 0); sq ? G.box(0, .74, 0, .72, .04, .72) : G.cyl(0, .74, 0, .4, .04, 12); G.set(BK, .55, .5).bar([0, .03, 0], [0, .72, 0], .035, 5).cyl(0, .02, 0, .24, .04, 8).pop(); const nc = R() < .4 ? 3 : 2; for (let i = 0; i < nc; i++) { const b = a + (i ? Math.PI : 0) + (i > 1 ? 1.57 : 0) + Math.PI / 2; chair(t + Math.sin(b) * (.62 + R() * .12), z + Math.cos(b) * (.62 + R() * .12), b + Math.PI + (R() - .5) * .5, c); } if (um && row === 2 && R() < .8) brolly(t, z + (um === 'fold' ? .35 : 0), um, uc); } }
      if (R() < .6) { const x = R() < .5 ? x0 - .5 : x1 + .5, z = d - .2; G.push(x, gy(x, z), z, 0, (R() - .5) * .9).set('#6a4a2e', .8, 0, 0, 3).box(0, .52, .14, .6, 1.02, .05, -.22).box(0, .52, -.14, .6, 1.02, .05, .22).set('#1a1c1b', .9).box(0, .54, .172, .5, .8, .04, -.22).box(0, .54, -.172, .5, .8, .04, .22).pop(); } else planter(x0 - .55, d, .33, .55, .3, pk(['#2f7f94', '#7b4a34', '#3f4446'])); }
    G.pop(); }

  // ---- the stage at the north end: four brick towers with stepped stone caps and steel lanterns, a shallow arched roof between them
  F = { ...STAGE, y: 0 }; { const y = Math.max(W.walkAt(58, -332), W.walkAt(70, -342), W.walkAt(64, -338)); F.y = y; G.push(F.m[0], y, F.m[1], 0, Math.atan2(-F.dz, F.dx)); const PALE = '#cdbd97', { X0, Z0 } = STAGE;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * X0, z = sz * Z0, g = gy(x, z) - .5; G.set('#a34d2f', .93, 0, 0, 16).box(x, (7.05 + g) / 2, z, 2.25, 7.05 - g, 2.25).set('#8f8370', .92, 0, 0, 15).box(x, g + .62, z, 2.34, .34, 2.34).set(STONE, .9, 0, 0, 15).box(x, 7.12, z, 2.42, .2, 2.42).box(x, 7.45, z, 2.32, .5, 2.32); G.push(x, 0, z, 0, Math.PI / 4).lathe([[1.64, 7.7], [1.5, 7.74], [1.12, 8.2], [1.12, 8.28], [.98, 8.31], [.98, 8.66], [.9, 8.7], [.02, 8.72]], 4).pop();
      G.set(PALE, .5, .25, 0, 5); for (const [h0, h1, r, w, m] of [[8.7, 12.7, .56, .08, 4], [12.7, 15, .33, .06, 2]]) { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.box(x + i * r, (h0 + h1) / 2, z + j * r, w * 1.5, h1 - h0, w * 1.5); for (let k = 0; k <= m; k++) { const h = h0 + (h1 - h0) * k / m; for (const e of [-1, 1]) G.box(x, h, z + e * r, r * 2, w, w).box(x + e * r, h, z, w, w, r * 2); } for (const e of [-1, 1]) G.box(x, (h0 + h1) / 2, z + e * r, w * .8, h1 - h0, w * .8).box(x + e * r, (h0 + h1) / 2, z, w * .8, h1 - h0, w * .8); }
      G.cyl(x, 12.72, z, .86, .1, 20).cyl(x, 15.04, z, .92, .1, 24).cyl(x, 15.28, z, 1.16, .1, 24).cyl(x, 15.16, z, .42, .16, 12); G.set('#e9e2cc', .5, 0, .12).cyl(x, 10.7, z, .15, 3.6, 8); for (const [ax, az] of [[sx, 0], [0, sz]]) { G.push(x + ax * 1.16, 4.9, z + az * 1.16, 0, ax ? Math.PI / 2 : 0).set('#e6dfc9', .5, 0, .18).box(0, 0, 0, .24, .95, .16).set(BK, .5, .6); for (const h of [-.46, 0, .46]) G.box(0, h, 0, .32, .05, .26); G.pop(); } if (sx > 0) G.set('#8d8f8c', .6, .4, 0, 5).box(x, 1.02 + gy(x, z), z - sz * 1.14, 1, 2.1, .06); }
    stageFloor(G, gy); const n = 14, w = X0 - .2, zz = Z0 - .7, A = i => { const t = -1 + 2 * i / n; return [t * w, 7.95 + 1.45 * (1 - t * t)]; }; for (let i = 0; i < n; i++) { const [a, ya] = A(i), [b, yb] = A(i + 1); G.set('#d9d6cb', .6, 0, 0, 5).quad([a, ya, zz], [b, yb, zz], [b, yb, -zz], [a, ya, -zz]); for (let k = 1; k < 17; k++) { const z = -zz + zz * 2 * k / 17; G.set('#bdbab0', .6).bar([a, ya + .03, z], [b, yb + .03, z], .035, 3, 1, true); } G.set('#a19b88', .85, 0, 0, 5).quad([a, ya - .3, -zz], [b, yb - .3, -zz], [b, yb - .3, zz], [a, ya - .3, zz]).set('#d8d4c4', .7, 0, 0, 5).quad([a, ya - .42, zz + .05], [b, yb - .42, zz + .05], [b, yb + .06, zz + .05], [a, ya + .06, zz + .05]).quad([b, yb - .42, -zz - .05], [a, ya - .42, -zz - .05], [a, ya + .06, -zz - .05], [b, yb + .06, -zz - .05]); if (i % 2) G.set('#8f8a79', .7, .2).box(a, ya - .42, 0, .12, .26, zz * 2); }
    G.set('#74382b', .93, 0, 0, 16).box(X0 + 1.9, .1 + gy(X0 + 1.9, 0), 0, 1.5, .5, 6.4).set(BK, .5, .6).bar([X0 + 1.2, 1.15, -3.2], [X0 + 1.2, 1.15, 3.2], .03, 5).bar([X0 + 1.2, .2, -3.2], [X0 + 1.2, 1.15, -3.2], .03, 5).bar([X0 + 1.2, .2, 3.2], [X0 + 1.2, 1.15, 3.2], .03, 5);
    for (let i = -4; i <= 4; i++) if (i % 3) { const x = i * 3.1, z = -11.5; G.set(BK, .5, .5).cyl(x, gy(x, z) + .46, z, .065, .95, 8).cyl(x, gy(x, z) + .8, z, .072, .06, 8); }
    for (const [x, z] of [[-10, -8.6], [9.6, -9.4], [-8.6, 9.6], [9.4, 9.8], [-1.6, 12.8], [2.8, 40.5], [-3.4, 47], [3.4, 62]]) if (W.surfAt(...[world(x, 0, z)].flatMap(p => [p[0], p[2]])) < y + 2) planter(x, z, .82, .78, .3); G.pop(); }

  // ---- a low arched gateway across the alley mouth
  F = { ...GATEWAY, y: W.walkAt(117, -264) + .02 }; { G.push(F.m[0], F.y, F.m[1], 0, Math.atan2(-F.dz, F.dx)); const b = rect(-3.95, -.5, 3.95, 4.9); b.holes.push(hole(-1.7, 0, 2.3, 3.5, 2), hole(1.9, 1, 1.5, 2.4, 2)); G.set('#8d5a3c', .93, 0, 0, 16); solid(G, b, -.25, .5); G.set('#a58d6c', .85, 0, 0, 15); mould(G, -4, 4, 4.5, [[.25, 0], [.34, .03], [.36, .2], [.52, .3], [.55, .46], [-.3, .52]]); mould(G, -4, 4, 3.75, [[.25, 0], [.32, .03], [.32, .16], [.25, .2]]); hood(G, -1.7, 0, 2.3, 3.5, 2, .24, .1, .24, .08); hood(G, 1.9, 1, 1.5, 2.4, 2, .2, .1, .24, .08); G.box(1.9, .94, .3, 1.9, .13, .2).set(BK, .5, .5); for (let k = -5; k < 6; k++) G.bar([-1.7 + k * .19, .05, 0], [-1.7 + k * .19, Math.sqrt(Math.max(0, 1.32 - (k * .19) ** 2)) + 2.34, 0], .014, 4); G.set('#1b1a19', .4).box(1.9, 2.2, -.05, 1.5, 2.4, .04); G.pop(); }

  // ---- the grove at the south end: a flagstone path between lawn and hedges, edged with cobbles
  { const G = flat; F = { m: [0, 0], dx: 1, dz: 0, y: 0, L: 1 }; const P = (u, o) => { const t = u + .001, k = (groveV(t + .5) - groveV(t - .5)), n = Math.hypot(1, k), [x, z] = sq(u - o * k / n, groveV(u) + o / n); return [x, z]; }, V = (p, h) => [p[0], W.walkAt(p[0], p[1]) + h, p[1]], A = 66, B = 105.4, w = 1.55, rows = Math.round((B - A) / .5), g = []; for (let i = 0; i <= rows; i++) { g.push([]); for (let j = 0; j <= 6; j++) g[i].push(P(A + (B - A) * i / rows + (R() - .5) * .4, (j / 3 - 1) * w + (j % 6 ? (R() - .5) * .38 : (R() - .5) * .12))); }
    for (let i = 0; i < rows; i++) { const a = P(A + (B - A) * i / rows, -w - .2), b = P(A + (B - A) * (i + 1) / rows, -w - .2), c = P(A + (B - A) * (i + 1) / rows, w + .2), d = P(A + (B - A) * i / rows, w + .2); G.set('#5e5140', 1, 0, 0, 5).quad(V(d, .02), V(c, .02), V(b, .02), V(a, .02)); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < 6; j++) { let q = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]; const two = j < 5 && R() < .34; if (two) q = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i + 1][j + 2], g[i][j + 2], g[i][j + 1]]; const c = q.reduce((o, p) => [o[0] + p[0] / q.length, o[1] + p[1] / q.length], [0, 0]), h = .035 + R() * .02, s = q.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]), k = 1 - (.026 + R() * .022) / l; return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; }); G.set(pk(['#a8967a', '#97866c', '#b5a284', '#a38c6b', '#8a7c68', '#b09a78', '#9a8a72', '#7f7466']), .9, 0, 0, 5); const y0 = W.walkAt(c[0], c[1]), gx = (W.walkAt(c[0] + 1.6, c[1]) - W.walkAt(c[0] - 1.6, c[1])) / 3.2, gz = (W.walkAt(c[0], c[1] + 1.6) - W.walkAt(c[0], c[1] - 1.6)) / 3.2, vs = s.map(p => [p[0], y0 + h + gx * (p[0] - c[0]) + gz * (p[1] - c[1]), p[1]]), hub = [0, 1, 2].map(i => vs.reduce((o, p) => o + p[i], 0) / vs.length); for (let k = 0; k < s.length; k++) G.tri(vs[(k + 1) % s.length], vs[k], hub); if (two) j++; }
    for (const e of [-1, 1]) for (let u = A; u < B; u += .3) { if (R() < .06) continue; const p = P(u, e * (w + .16 + (R() - .5) * .05)), a = Math.atan2(-.912, .41) + (R() - .5) * .25; G.push(p[0], W.walkAt(p[0], p[1]) - .015 + R() * .025, p[1], (R() - .5) * .1, a).set(pk(['#6d675d', '#7c7365', '#5f5b54', '#84786a']), .92, 0, 0, 5).box(0, 0, 0, .27, .12, .15).pop(); } }

  // ---- the jets: two rows out of holes in the paving, over a wet patch
  // two lines of jets, tall and low by turns, up through a long iron grate; every drop flies its own arc and beads as it slows
  { const n = fine ? 1 : .5, D = [], y0 = W.groundAt(...JETS) + .03, B = q => { const [x, z] = sq(59.8 + q[0], -7.7 + q[1]); return [x, y0 + q[2], z]; };
    G.set('#56726a', .8, 0, 0, 5); for (const e of [-1, 0, 1]) G.bar(B([e * .62, -4.3, 0]), B([e * .62, 4.3, 0]), .022, 4); for (let k = 0; k <= 7; k++) G.bar(B([-.62, (k / 7 - .5) * 8.6, 0]), B([.62, (k / 7 - .5) * 8.6, 0]), .02, 4);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const h = [1.75, .22, 1.05, .3][(i + r * 2) % 4] * (.85 + R() * .3), o = B([(r - .5) * .62, (i + .25 + r * .5) / 14 * 8.4 - 4.2, 0]); G.set('#23282a', .5, .6).cyl(o[0], y0 - .004, o[2], .055, .02, 8); const c = Math.round((h > .6 ? 170 : 50) * n); for (let k = 0; k < c; k++) D.push([o, h, k / c + R() * .02, R(), k % 6 === 5 ? 1 : 0]); }
    const g = new T.PlaneGeometry(1, 1); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5); g.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(D.flatMap(d => [d[1], d[2], d[3], d[4]])), 4));
    const m = patch(new T.MeshStandardMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .2, envMapIntensity: 1.2 }), { vpars: 'attribute vec4 aD; varying vec3 vO;', v: { begin_vertex: `{ float g=9.8, h=aD.w>.5?.12+.16*aD.z:aD.x*(.86+.14*sin(uTime*1.7+instanceMatrix[3].x*3.)), T=2.*sqrt(2.*h/g), t=fract(uTime/T+aD.y+aD.z*.03)*T, a=aD.z*151.; vec3 v=vec3(cos(a),0.,sin(a))*(aD.w>.5?.5+.7*aD.z:(.03+.2*pow(fract(aD.z*17.),2.))*sqrt(h)); v.y=sqrt(2.*g*h); vec3 p=v*t; p.y-=.5*g*t*t; v.y-=g*t; vec3 c=normalize(cameraPosition-instanceMatrix[3].xyz-p), ax=normalize(v+vec3(0.,.001,0.)), sd=normalize(cross(ax,c)); float up=t/T, w=(aD.w>.5?.008:mix(.021,.011,up)+.011*fract(aD.z*31.)), l=w*1.3+length(v)*.021*(aD.w>.5?.4:1.); transformed=p+sd*position.x*w*2.+cross(c,sd)*position.y*l*2.; vO=vec3(position.xy*2.,fract(aD.z*7.)); }` }, fpars: 'varying vec3 vO;', f: { color_fragment: 'float d=dot(vO.xy,vO.xy); if(d>1.) discard; diffuseColor=vec4(mix(vec3(.62,.68,.7),vec3(.97),smoothstep(.7,.05,d)*(.5+.5*vO.z)),(1.-d*d)*(.2+.5*vO.z*vO.z));' } });
    const I = new T.InstancedMesh(g, m, D.length); D.forEach(([o], i) => I.setMatrixAt(i, new T.Matrix4().makeTranslation(...o))); I.computeBoundingSphere(); scene.add(I); }

  // ---- shade sails over the roof terrace, slung between leaning masts, tables under them
  { F = { m: [105, -326.4], dx: .912, dz: -.41, y: 44.25, L: 10 }; const SAIL = ['#c9402f', '#e0b23a', '#2f9fa6', '#245f94', '#d9793a', '#9db24a', '#d99a8c', '#2f9fa6']; for (let i = 0; i < 17; i++) { const c = [-13 + (i % 9) * 3.1 + (R() - .5) * 1.6, (i > 8 ? 2.6 : -2.9) + (R() - .5) * 2], a0 = R() * 6.28, r = 2 + R() * 1.1, P = [0, 1, 2].map(k => [c[0] + Math.cos(a0 + k * 2.09) * r, 2.5 + R() * 1.5, c[1] + Math.sin(a0 + k * 2.09) * r]), m = [0, 1, 2].map(t => (P[0][t] + P[1][t] + P[2][t]) / 3 - (t === 1 ? .25 : 0)), n = 4; G.set(mute(SAIL[(i * 5 + (R() * 3 | 0)) % 8], .15, .8), .88, 0, 0, 14);
      for (let k = 0; k < 3; k++) { const A = P[k], B = P[(k + 1) % 3], E = t => { const q = 1 - .26 * 4 * t * (1 - t); return A.map((v, j) => m[j] + (v + (B[j] - v) * t - m[j]) * q); }; for (let t = 0; t < n; t++) G.tri(world(...m), world(...E((t + 1) / n)), world(...E(t / n))); } G.set('#7c7a74', .5, .5); const q = P[0], l = Math.hypot(q[0] - c[0], q[2] - c[1]), ux = (q[0] - c[0]) / l, uz = (q[2] - c[1]) / l; if (Math.abs(q[0]) < 16 && Math.abs(q[2]) < 5.6) G.bar(world(q[0] + ux * .5, 0, q[2] + uz * .5), world(q[0], q[1] + .5, q[2]), .045, 5); }
    for (let i = 0; i < 12; i++) { const p = world(-12 + (i % 6) * 4.2 + R(), 0, i > 5 ? 2.9 : -2.7); G.set('#4a3626', .7).cyl(p[0], p[1] + .74, p[2], .42, .05, 8).set(BK, .6).cyl(p[0], p[1] + .37, p[2], .04, .74, 5); for (let k = 0; k < 3; k++) { const a = R() * 6.28; G.set('#8b3a2a', .7).cyl(p[0] + Math.cos(a) * .7, p[1] + .23, p[2] + Math.sin(a) * .7, .17, .46, 7); } } }

  const LAMP = 'if(uNight>.01){ totalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLamp,(vOb.xz+1024.)/2048.).rgb*uNight*uNight*1.7*exp(-max(vOb.y-36.,0.)*.085); }', mat = propMat({ side: T.DoubleSide, fade: true, fpars: 'uniform sampler2D uLamp;', emis: LAMP }), add = (g, m, sh) => { const o = new T.Mesh(g, m); o.castShadow = sh; o.receiveShadow = true; scene.add(o); return o; };
  marketFixtures(G, W);
  marketOak(G);
  const market = add(G.done(), mat, true);
  market.name = 'market_square';
  // Each shop is solid at the back of its opaque room panes. Stop
  // at its jambs so the alleys between fronts remain open to sight.
  market.userData.solidWalls = FRONTS.map(({ a, b, dx, dz, y, top }) => [
    a[0] + dx * .22, a[1] + dz * .22, b[0] - dx * .22, b[1] - dz * .22,
    y + .2, top - 1.2
  ]);
  if (!kit) { marketLettering(market, FRONTS); fountainLettering(market, W); }
  add(flat.done(), mat, false).name = 'market_square_paving'; // flat things throw no shadow
  { // panes, with a room behind each: walls, a lit ceiling, shelves or a drawn blind
    const g = new T.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); A('position', Q.p, 3); A('normal', Q.n, 3); A('aR', Q.r, 4); A('aK', Q.k, 2);
    add(g, patch(new T.MeshStandardMaterial({ roughness: .06, metalness: 0, color: '#ffffff', envMapIntensity: .22 }), { vpars: 'attribute vec4 aR; attribute vec2 aK; varying vec4 vR; varying vec2 vK; varying vec3 vQ,vG;', v: { begin_vertex: 'vR=aR; vK=aK; vQ=position; vG=normal;' }, fpars: 'varying vec4 vR; varying vec2 vK; varying vec3 vQ,vG; float rh(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }', f: { color_fragment: `
 vec3 V=normalize(vQ-cameraPosition), N=normalize(vG), d=vec3(dot(V,vec3(N.z,0.,-N.x)),V.y,max(-dot(V,N),.04)); d.xy+=step(abs(d.xy),vec2(1e-4))*2e-4; float up=step(vK.y,.5), s=abs(vK.x), Dp=mix(6.,4.,up); vec3 B=vec3(vR.zw,Dp), o=vec3(vR.xy,0.), tt=(step(0.,d)*B-o)/d; float t=min(min(tt.x,tt.y),tt.z); vec3 h=o+d*t;
 vec3 wallc=mix(vec3(.52,.44,.33),vec3(.4,.2,.13),rh(floor(s*7.)+3.)); wallc=mix(wallc,vec3(.5,.5,.46),step(.7,rh(floor(s*5.)+1.))); if(up<.5) wallc*=mix(.42,.16,smoothstep(1.1,.9,h.y)); vec3 c; if(t==tt.z){ c=wallc; if(up<.5){ float sh=floor(h.y/.42), it=rh(floor(h.x/.13)+sh*17.+floor(s)); float on=step(.9,h.y)*step(h.y,2.6)*step(.18,fract(h.y/.42))*step(fract(h.y/.42),.35+.6*it)*step(.2,it); c=mix(c,mix(vec3(.5,.3,.12),vec3(.2,.33,.36),rh(it*91.)),on*.8); } } else if(t==tt.y) c=d.y>0.?vec3(.5,.47,.42)*mix(.35,1.,up):vec3(.2,.125,.075)*(.8+.4*step(.5,fract(h.x/.18))); else c=wallc*.8;
 float dayl=exp(-h.z*.55)*mix(.1,.2,up)+.012, lit=up>.5?step(.58,rh(floor(s*3.)+9.)):1.; vec3 warm=vec3(1.,.66,.34), rad=c*(dayl*vec3(.9,1.,1.1)*(1.-uNight*.97)+warm*lit*mix(up>.5?.015:.05,up>.5?.5:.85,uNight)*(.55+.6*h.y/B.y));
 if(up<.5){ float z1=1.7; vec3 q=o+d*(z1/d.z); if(t*d.z>z1){ vec2 e=vec2(abs(fract(q.x/1.35)-.5)*1.35,q.y-(B.y-1.35)); rad+=vec3(1.,.7,.36)*(smoothstep(.13,.07,length(e))*mix(1.1,2.6,uNight)+smoothstep(.9,.0,length(e))*.05); float hh=.75+.5*rh(floor(q.x/.52)+floor(s*11.)); rad*=1.-.72*step(q.y,hh)*step(.12,fract(q.x/.52))*step(.3,rh(floor(q.x/.52)+s)); } if(vK.y>1.5){ vec2 k=fract(vR.xy/.1)-.5; rad=mix(vec3(.13,.14,.13),rad,.25)+vec3(.05)*smoothstep(.3,.5,max(abs(k.x),abs(k.y))); } }
 else { float bl=rh(floor(s*13.)), dn=bl<.5?0.:bl<.85?.3+.35*rh(s):1.; float y=vR.y-.8, hb=B.y-1.3, cv=step(hb*(1.-dn),y); rad=mix(rad,vec3(.46,.44,.39)*(.8+.2*step(.35,fract(y/.06)))*(.26*(1.-uNight*.97)+lit*uNight*.42*vec3(1.,.75,.45)),cv*.92); }
 if(vK.x<0.&&N.x>0.){
   if(up>.5){
     float y=vR.y-.8, roll=rh(s), cover=step((B.y-1.3)*roll*.72,y);
     float slat=.5+.5*cos(y*90.);
     vec3 blind=mix(vec3(.13,.21,.24),vec3(.28,.21,.15),rh(s+16.));
     rad=mix(rad,blind*(.42+.48*slat)*mix(1.,lit*.7,uNight),cover*.72);
   } else if(vR.y<3.3){
     vec2 p=vec2(vR.x/B.x,vR.y/3.3);
     float spot=1.-smoothstep(.05,.63,distance(p,vec2(.55,.6)));
     rad+=vec3(1.,.53,.20)*(.004+.052*spot)*(.49+.53*rh(s));
   }
 }
 vec3 rf=reflect(V,N); float gl=vn(vQ.xz*.9+vQ.y*.7), td=min(27./max(dot(rf,N),.06),160.); vec3 hp=vQ+(rf+(gl-.5)*.012)*td; float hu=dot(hp,vec3(N.z,0.,-N.x)), hy=hp.y-36., bk=floor(hu/7.3), bh=9.+4.*rh(bk+3.), dy=1.-uNight*.94; vec3 rc=uHor*1.1; if(hy<bh){ vec3 br=mix(vec3(.2,.085,.055),vec3(.26,.2,.14),step(.62,rh(bk+7.)))*(.7+.5*rh(bk)); vec2 wq=vec2(fract(hu/1.9)-.5,fract(hy/4.1)-.55); br=mix(br,vec3(.045,.05,.055),step(max(abs(wq.x)*2.1,abs(wq.y)*1.7),.5)); if(hy<3.9) br=mix(vec3(.05,.045,.04),mix(vec3(.17,.05,.045),vec3(.09,.13,.18),rh(bk+13.)),step(2.8,hy)); if(hy<.2) br=vec3(.24,.21,.17); rc=br*(uHor*.55+uSunCol*.12); } rc*=dy; float fz=.1+.42*pow(1.-d.z,3.);
 ${marketGlass}
 totalEmissiveRadiance+=rad*(1.-fz)+rc*fz; diffuseColor.rgb=vec3(.006);` } }), false); }
  if (bulbs.length) { const m = new T.InstancedMesh(new T.IcosahedronGeometry(.038, 0), patch(new T.MeshStandardMaterial({ color: '#ffe2a8', roughness: .3 }), { f: { emissivemap_fragment: 'totalEmissiveRadiance+=vec3(1.,.66,.3)*(.75+uNight*4.6);' } }), bulbs.length), M = new T.Matrix4(); bulbs.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(...p))); m.computeBoundingSphere(); scene.add(m); }
  if (globalThis.location?.search.includes('dev')) console.log('market', G.p.length / 9 | 0, 'tris', Q.p.length / 9 | 0, 'panes', bulbs.length, 'bulbs');
  return { signs };
}
