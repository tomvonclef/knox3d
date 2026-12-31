// The electrical yard behind a curved concrete wall, east of the Convention
// Center. The wall holds back the slope around a level yard. Outline, heights and equipment come from the 2016 survey and the 2023
// and 2025 aerials. See references/worlds-fair-park.md.
import { Geo } from './common.js';
import { lit } from './crossover.js';

const YARD = 21.96, THICK = .4, TURN = .479;
// Four runs that overlap at their ends, each in lengths of one height: the
// top, then points along the middle of the wall.
export const WALL = [
  [
    [25.87, [-130, 291.4], [-130.5, 288], [-130.2, 284.5], [-129.9, 281], [-129.7, 279]],
    [27.36, [-129.7, 279], [-129.9, 276], [-129.6, 274]],
  ], [
    [27.36, [-127.6, 273.2], [-126.8, 270], [-125.6, 267.4], [-123.9, 265], [-122.6, 263], [-120.8, 261]],
    [25.87, [-120.8, 261], [-118.7, 258.8], [-116.6, 257], [-114.7, 255]],
    [28.87, [-114.7, 255], [-113.1, 253.2], [-110.3, 251.6], [-107.1, 250], [-105.4, 249.4]],
    [27.36, [-105.4, 249.4], [-102.6, 248.7], [-99.6, 248.1], [-96.4, 247.2]],
  ], [
    [30.37, [-96.3, 245.9], [-93.4, 246], [-90.6, 246.6], [-88, 247.5], [-86.3, 248.3]],
    [28.87, [-86.3, 248.3], [-84.5, 250], [-82.5, 251.9], [-80.7, 253.9], [-79.1, 255.2]],
    [30.37, [-79.1, 255.2], [-78, 257.2], [-76.7, 259.6], [-75.7, 262.3], [-75.2, 263.2]],
    [28.87, [-75.2, 263.2], [-74.9, 265], [-74.6, 268], [-74.5, 271.8]],
  ], [
    [28.87, [-73.3, 270.6], [-73.6, 272.6]],
    [30.37, [-73.6, 272.6], [-74.3, 275], [-75.6, 277.4], [-77, 280], [-78.6, 282.8]],
  ], [
    [27.36, [-79.2, 281.4], [-81.2, 283.2], [-83.6, 285.1], [-86.7, 287.6]],
    [28.87, [-86.7, 287.6], [-89.2, 289.1], [-92.2, 290.6], [-95.4, 291.8], [-98.2, 292.2]],
    [25.87, [-98.2, 292.2], [-101, 292], [-104.9, 292.7]],
    [27.36, [-104.9, 292.7], [-108.1, 293], [-112, 292.9], [-116.2, 292.4], [-117.7, 291.5], [-118.8, 289.3]],
  ],
];
const GATE = [[-130.4, 288.4], [-118.8, 289.3]], GATE_TOP = 24.05;
const TRANSFORMERS = [[-111.2, 271.9], [-102.7, 267.9], [-85.4, 259.1]];
const ends = WALL.map(run => [run[0][1], run.at(-1).at(-1)]);
// Where two runs overlap, a short return closes the gap between them.
const RETURNS = [0, 1, 2, 3].map(i => [ends[i][1], ends[i + 1][0]]);

const wallPieces = () => WALL.flatMap(run => run.flatMap(([top, ...p]) => p.slice(1).map((b, i) => [p[i], b, top])))
  .concat(RETURNS.map(([a, b]) => [a, b, 25.8]));

// People can't walk through the wall or the closed gate.
export function utilityYardWalk(W) {
  const foot = (a, b) => Math.min(W.groundAt(...a), W.groundAt(...b));
  return [[], [...wallPieces(), [...GATE, GATE_TOP]].map(([a, b, top]) => [...a, ...b, +foot(a, b).toFixed(2), +(top - foot(a, b)).toFixed(2)])];
}

function floor(G, W) {
  const ring = [...WALL.flatMap(run => run.flatMap(([, ...p]) => p)), GATE[1], GATE[0]], cx = -101, cz = 271;
  // Points along the wall, no more than two meters apart.
  const edge = ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
    return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }).filter(([x, z], i) => i < 3 || Math.hypot(x - cx, z - cz) > 18);
  const at = ([x, z], t) => { const X = cx + (x - cx) * t, Z = cz + (z - cz) * t; return [X, Math.max(YARD, W.groundAt(X, Z)) + .05, Z]; };
  const steps = [0, .35, .6, .72, .8, .86, .91, .955, 1];
  G.set('#b4b0a6', .95, 0, 0, 15);
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    for (let j = 1; j < steps.length; j++) {
      const [s, t] = [steps[j - 1], steps[j]];
      if (s) G.quad(at(a, s), at(b, s), at(b, t), at(a, t));
      else G.tri(at(a, 0), at(b, t), at(a, t));
    }
  });
}

function wall(G, W) {
  for (const [a, b, top] of wallPieces()) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), foot = Math.min(YARD, W.groundAt(...a), W.groundAt(...b)) - .6, turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    // Lengths run past the bends far enough to close the outer corner.
    G.set('#c6c1b4', .92, 0, 0, 15).box(x, (foot + top) / 2, z, L + .12, top - foot, THICK, 0, turn);
  }
}

function gate(G) {
  const [[ax, az], [bx, bz]] = GATE, L = Math.hypot(bx - ax, bz - az);
  G.push(ax, 0, az, 0, -Math.atan2(bz - az, bx - ax)).set('#8d9291', .5, .5);
  for (const y of [YARD + .16, (YARD + GATE_TOP) / 2, GATE_TOP]) G.box(L / 2, y, 0, L, .06, .06);
  for (const u of [.2, L / 2 - .06, L / 2 + .06, L - .25]) G.box(u, (YARD + GATE_TOP) / 2, 0, .09, GATE_TOP - YARD + .1, .09);
  // Wire, drawn as upright bars.
  for (let u = .4; u < L - .3; u += .2) G.box(u, (YARD + .16 + GATE_TOP) / 2, 0, .018, GATE_TOP - YARD - .16, .018);
  G.pop();
}

function transformer(G, [x, z]) {
  const box = (u, v, w, d, y0, y1) => G.box(u, YARD + (y0 + y1) / 2, v, w, y1 - y0, d);
  G.push(x, 0, z, 0, TURN);
  G.set('#aaa79e', .95, 0, 0, 15); box(0, .9, 6.2, 6.4, 0, .2);
  G.set('#c9cfcb', .5, .35);
  box(0, 0, 5.1, 2.5, .2, 4.35);
  // The bank of radiators on the south side, up to its header pipes.
  for (let i = 0; i < 8; i++) box(-2 + i * .44, 2.85, .2, 2.2, .7, 4.5);
  box(-.46, 1.95, 3.4, .22, 4.5, 4.75); box(-.46, 3.75, 3.4, .22, 4.5, 4.75);
  box(2.85, .2, .6, 1.5, .9, 2.7);
  // Oil tank and bushings on top.
  G.cyl(.1, YARD + 5.35, -.55, .46, 2.1, 12, 1, 0, 0, Math.PI / 2);
  for (const s of [-.6, .8]) box(s, -.55, .16, .5, 4.35, 4.95);
  G.set('#6d5146', .4);
  for (const u of [-2.1, -1.5, 1.7, 2.2]) G.cyl(u, YARD + 4.7, .45, .13, .7, 8, .6);
  G.pop();
}

export function utilityYard(W, add) {
  const G = new Geo();
  floor(G, W); wall(G, W); gate(G);
  for (const p of TRANSFORMERS) transformer(G, p);
  // The fire wall between two of the transformers.
  G.set('#c6c1b4', .92, 0, 0, 15).box(-107.3, (YARD + 27.1) / 2, 270.15, 6.35, 27.1 - YARD, .3, 0, -Math.atan2(5.7, 2.8));
  // Cabinets along the north side: gray, green and white.
  for (const [x, z, w, d, h, c] of [[-100.4, 254.85, 3.5, 1.7, 2.62, '#d3d4ce'], [-93.9, 251.4, 1.7, 1.7, 1.42, '#9db59b'], [-90.6, 251.7, 2, 1.8, 1.42, '#e4e2d8']]) {
    G.set('#aaa79e', .95, 0, 0, 15).box(x, YARD + .1, z, w + .5, .2, d + .5, 0, h > 2 ? TURN : .05);
    G.set(c, .55, .2).box(x, YARD + (h + .2) / 2, z, w, h - .2, d, 0, h > 2 ? TURN : .05);
  }
  const mesh = add(G, 0, 0, 0); mesh.name = 'utility_yard'; mesh.material = lit();
}
