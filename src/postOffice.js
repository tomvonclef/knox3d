// U.S. Post Office and Court House, Main Street. The 2016 survey gives
// the roof, both light wells, the granite parapet and the entry steps.
// The 2025 views give the fluted shafts, the two portals and their eagles.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const X = 118.34, Z = 180.02, A = .421, C = Math.cos(A), S = Math.sin(A);
const point = (x, y, z) => [X + C * x + S * z, y, Z - S * x + C * z];
function grade(W, u, v) {
  const [x, , z] = point(u, 0, v);
  return W.groundAt(x, z);
}
const STONE = '#cec7c9', PALE = '#d7d3d2', JOINT = '#a7a0a0', PLINTH = '#5f5251';
const BRONZE = '#3c3731', FRAME = '#77868a', REVEAL = '#383633', SILL = '#9a8d85', ROOF = '#837f79';
const SIDE = 38.04, ENTRY = 28.54, INSET = 22.49, WING = 34.59, END = 23.04;
const FRONT = 25.16, BACK = -18.71, CAP = 51.11, TOP = 51.79, FLAT = 49.05;
const LANTERNS = [-17.56, -8.86, 8.86, 17.56];
// Elbow and bulb coordinates from the 2025 views down Main and Locust.
// Both geometry and street lighting use these positions.
const MASTS = [
  [[-13.69, 42.02, 38.02], [-13.69, 42.43, 40.61]],
  [[15.23, 42.02, 38.02], [15.23, 42.43, 40.61]],
  [[-41.08, 41.1, -13], [-43.69, 41.81, -13]],
  [[-41.08, 42.41, 12.68], [-43.69, 43.12, 12.68]],
];
export const POST_OFFICE_MASTS = MASTS.map(([p]) => point(...p));
export const POST_OFFICE_LAMPS = [
  ...MASTS.map(([, p]) => point(...p)),
  ...LANTERNS.map(u => point(u, 35.54, 25.83)),
];
const box = (G, l, r, n, s, y, h) => G.box((l + r) / 2, (y + h) / 2, (n + s) / 2, r - l, h - y, s - n);
const panel = (G, x, y, w, h, z) => G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);

// The upper floors stop at two open courts over the sorting floor.
function shell(G, W) {
  const stone = () => G.set(STONE, .89, 0, 0, 15);
  function wing(l, r, n, s, bottom = 39.77) {
    box(stone(), l, r, n, s, bottom, FLAT - .13);
    box(G.set(ROOF, .95, 0, 0, 15), l, r, n, s, FLAT - .13, FLAT);
  }
  box(G.set(PLINTH, .75, 0, 0, 15), -SIDE, SIDE, BACK, 21.94, 27, 34.59);
  box(stone(), -SIDE, SIDE, BACK, 21.94, 34.59, 39.77);
  wing(-SIDE, SIDE, BACK, -8.73);
  wing(-SIDE, SIDE, 9.78, 21.94);
  wing(-SIDE, -21.35, -8.73, 9.78);
  wing(-7.84, 8.16, -8.73, 9.78);
  wing(21.67, SIDE, -8.73, 9.78);
  for (const [l, r] of [[-21.35, -7.84], [8.16, 21.67]]) {
    box(G.set('#696966', .9), l, r, -8.73, 9.78, 39.77, 39.83);
    for (const q of [l, r]) box(stone(), q - .19, q + .19, -8.73, 9.78, FLAT, 50.33);
    for (const q of [-8.73, 9.78]) box(stone(), l, r, q - .18, q + .18, FLAT, 50.33);
    for (const q of [l, r]) {
      face(G, [q, q === l ? 9.78 : -8.73], [q, q === l ? -8.73 : 9.78], L => {
        for (let j = 0; j < 5; j++) for (const y of [42.51, 46.19]) {
          G.set('#586361', .27, .31);
          panel(G, (j + .5) * L / 5, y, 1.65, 2.43, .05);
        }
      });
    }
  }
  box(stone(), -SIDE, SIDE, BACK, -17.48, FLAT, CAP);
  box(stone(), -INSET, INSET, 21.94, 23.77, 46.77, CAP);
  for (const d of [-1, 1]) {
    const x = d * ENTRY;
    // Front and rear breaks in the parapet line.
    for (const [w, n, s, center, h] of [
      [WING - INSET, 21.94, FRONT, x, TOP],
      [SIDE - WING, 21.94, END, d * (WING + SIDE) / 2, CAP],
      [INSET - 18.72, 21.94, 23.74, d * (INSET + 18.72) / 2, 46.77],
      [WING - INSET, -19.46, BACK, x, CAP],
    ]) {
      box(G.set(PLINTH, .74, 0, 0, 15), center - w / 2, center + w / 2, n, s, 27, 34.59);
      box(stone(), center - w / 2, center + w / 2, n, s, 34.59, h);
    }
    box(stone(), d * (SIDE - .51) - .51, d * (SIDE - .51) + .51, -17.48, 21.94, FLAT, CAP);
    box(stone(), x - 6.04, x + 6.04, 20.64, 21.94, FLAT, TOP);
  }
  // Skylight housings, elevator penthouse and square brick chimney.
  for (const [l, r, n, s, h] of [
    [-21.69, -7.51, 9.89, 15.11, 52.31], [7.72, 21.71, 9.89, 14.97, 52.31],
    [-21.73, -11.65, -14.1, -8.98, 52.31], [-4.25, -.03, -13.89, -9.22, 54.18],
    [25, 32.37, 5.1, 12.46, 53.07], [21.54, 23.93, -16.05, -13.65, 56.41],
  ]) {
    box(G.set(h > 55 ? '#a48262' : '#97928d', .9, 0, 0, 15), l, r, n, s, FLAT, h - .17);
    box(G.set(roofColor(W, 891), .84), l - .09, r + .09, n - .09, s + .09, h - .17, h);
  }
}

// Each band of bronze windows has a row of square panels between floors.
function windows(G, random, x, base, top, w, panes, split) {
  const h = top - base, y = (top + base) / 2;
  G.set(REVEAL);
  panel(G, x, y, w + .29, h + .33, .032);
  G.set(FRAME, .52, .35);
  panel(G, x, y - .04, w, h, .064);
  for (let j = 0; j < panes; j++) {
    const u = x - w / 2 + w * (j + .5) / panes;
    G.set(shade('#536f80', .7 + .6 * random()), .23, .31, random() < .13 ? -.12 : 0);
    panel(G, u, y - .04, w / panes - .09, h - .17, .092);
    if (split) {
      G.set('#718389', .65, .37);
      panel(G, u, 43.34, w / panes, 1.33, .117);
      G.set('#596668', .53, .38);
      panel(G, u, 43.34, w / panes - .12, 1.12, .14);
    }
  }
  G.set(FRAME, .55, .33);
  for (const v of (split ? [42.61, 44.06, 45.48] : [top - .87])) panel(G, x, v, w, .096, .16);
  for (const d of [-1, 1]) G.set(STONE).box(x + d * (w / 2 + .23), y, .112, .18, h + .61, .29);
  G.set(SILL).box(x, base - .08, .11, w + .53, .14, .36);
}
function course(G, x, width) {
  G.set(JOINT).box(x, 48.12, .055, width, .55, .17);
  G.set(PALE).box(x, 47.83, .12, width, .086, .35).box(x, 48.44, .11, width, .11, .32);
  const n = Math.round(width / .76);
  for (let j = 0; j < n; j++) {
    const u = x + width * ((j + .5) / n - .5);
    G.quad([u - .27, 48.12, .16], [u, 47.913, .16], [u + .27, 48.12, .16], [u, 48.327, .16]);
  }
}

// Four small Art Deco eagles above the two doors. Each projects from
// the marble in relief, with a hooked beak and folded flight feathers.
function eagle(G, x) {
  G.push(x, 49.82, .48);
  G.set('#a39789').box(0, -.91, 0, 1.98, .12, .64);
  for (const d of [-1, 1]) {
    G.set(STONE).sph(d * .33, -.66, .09, .15, 6, 4, 1.55);
    for (let j = 0; j < 4; j++) {
      G.set(j & 1 ? '#aea296' : STONE)
        .box(d * (.42 + .13 * j), -.16, .06 + j * .035, .18, 1.39, .24, 0, 0, -.053 * d);
    }
    G.set(PALE).bar([d * .35, .13, .25], [d * .56, .71, .26], .148, 5)
      .bar([d * .56, .71, .26], [d * .84, .66, .25], .14, 5);
  }
  G.set(STONE).sph(0, -.08, .23, .37, 8, 6, 1.37)
    .cyl(0, .36, .23, .22, .58, 7, .62).sph(.065, .64, .23, .19, 7, 5, .82);
  G.set(PALE).bar([.19, .66, .23], [.32, .59, .23], .091, 5, .48);
  G.pop();
}

function portal(G, random, x) {
  G.push(x, 0, FRONT);
  windows(G, random, 0, 38.58, 46.35, 3.11, 4, true);
  for (const y of [39.46, 40.67, 41.93]) {
    G.set(FRAME, .58, .48);
    panel(G, 0, y, 3.22, .102, .168);
  }
  for (const d of [-1, 1]) {
    G.set(PALE, .89, 0, 0, 15).box(d * 3.66, 41.44, .16, 1.78, 13.66, .49);
    G.set(STONE).box(d * 3.66, 48.27, .29, 2.03, .3, .69)
      .box(d * 3.66, 48.52, .34, 2.27, .15, .79);
    eagle(G, d * 3.66);
  }
  G.set('#5e504f', .47, .07, 0, 15).box(0, 36.15, .13, 4.38, 4.92, .42);
  G.set(PLINTH).box(0, 38.55, .26, 4.58, .21, .62);
  G.set('#252222', .26, .37);
  panel(G, 0, 35.4, 2.87, 3.47, .37);
  for (let j = -1; j <= 1; j++) {
    const u = j * .91;
    G.set('#919fa3', .52, .41);
    panel(G, u, 34.83, .89, 2.27, .41);
    G.set('#252d30', .2, .39);
    panel(G, u, 34.86, .724, 1.94, .444);
    G.set(BRONZE, .37, .55);
    for (const y of [34.75, 34.91]) G.box(u, y, .525, .84, .036, .062);
    G.bar([u - .38, 36.04, .43], [u + .38, 37.04, .43], .022).bar(
      [u - .38, 37.04, .43], [u + .38, 36.04, .43], .022);
  }
  for (const d of [-1, 1]) {
    G.set(FRAME).box(2.56 * d, 36.22, .18, .44, .86, .47);
    G.set('#ecd9ba', .46, .08, -.53).box(2.56 * d, 36.22, .37, .31, .53, .34);
  }
  G.pop();
}

function shaft(G, x) {
  const count = 24;
  const pointAt = (i, y, inset = 0) => {
    const a = i * 2 * Math.PI / count, r = (y > 40 ? .85 : .96) - inset;
    return [x + r * Math.cos(a), y, 23.02 + r * Math.sin(a)];
  };
  for (let i = 0; i < count; i++) {
    const a = pointAt(i, 34.61), b = pointAt(i, 46.36);
    const c = pointAt(i + .5, 46.36, .04), d = pointAt(i + .5, 34.61, .04);
    G.set(STONE).quad(a, b, c, d);
    G.set(PALE).quad(d, c, pointAt(i + 1, 46.36), pointAt(i + 1, 34.61));
  }
  G.set(PALE).cyl(x, 46.58, 23.02, .85, .47, 18, 1.11)
    .cyl(x, 34.66, 23.02, .99, .22, 18);
}

function elevations(G) {
  const random = rng(1934);
  function bays(x, top = 45.97) {
    windows(G, random, x, 34.74, 38.8, 2.05, 4, false);
    windows(G, random, x, 41, top, 2.1, 4, true);
    G.set(SILL);
    panel(G, x, 40.41, 2.4, .18, .084);
    G.set(PALE);
    for (let j = -2; j <= 2; j++) panel(G, x + j * .46, 40.41, .33, .118, .112);
  }
  G.push(0, 0, 21.94);
  for (let j = -4; j <= 4; j++) bays(4.18 * j);
  G.pop();
  for (let j = -3.5; j < 4; j++) shaft(G, 4.18 * j);
  G.push(0, 0, 23.77);
  course(G, 0, 2 * INSET);
  G.pop();
  for (const d of [-1, 1]) {
    portal(G, random, d * ENTRY);
    for (const y of [35.84, 42.03]) {
      G.set(REVEAL);
      panel(G, d * 21.1, y, .68, 1.45, 23.78);
      G.set(STONE);
      for (const t of [-1, 1]) {
        panel(G, d * 21.1, y + t * .4, .38, .24, 23.81);
        panel(G, d * 21.1 + .26 * t, y, .18, .2, 23.81);
      }
    }
    G.push(d * ENTRY, 0, FRONT);
    course(G, 0, WING - INSET);
    G.pop();
    G.push(d * (SIDE + WING) / 2, 0, END);
    course(G, 0, SIDE - WING);
    G.pop();
    face(G, [d * SIDE, d < 0 ? BACK : END], [d * SIDE, d < 0 ? END : BACK], L => {
      course(G, L / 2, L);
      for (let j = -2; j <= 2; j++) bays(L / 2 + j * 4.72);
      for (const j of [-1, 1]) windows(G, random, L / 2 + j * 17.83, 34.77, 46.22, 1.21, 2, true);
      for (let j = -2.5; j <= 3; j++) {
        for (let i = -3; i <= 3; i++) {
          G.set(JOINT);
          panel(G, L / 2 + j * 4.72 + i * .17, 40.39, .06, 11.34, .049);
        }
      }
    });
    G.push(d * ENTRY, 0, -19.46, 0, Math.PI);
    course(G, 0, WING - INSET);
    windows(G, random, 0, 38.37, 46.04, 2.93, 4, true);
    G.set('#5a5e60', .57, .44);
    for (const y of [39.57, 41.1]) panel(G, 0, y, 2.94, .25, .135);
    G.pop();
  }
  G.push(0, 0, BACK, 0, Math.PI);
  course(G, 0, 2 * INSET);
  for (let j = -5; j <= 5; j++) {
    windows(G, random, j * 4.06, 35.15, 46.13, 2.1, 3, true);
    if (j < 5) for (let i = -3; i <= 3; i++) {
      G.set(JOINT);
      panel(G, (j + .5) * 4.06 + i * .154, 40.55, .065, 11.1, .061);
    }
  }
  G.pop();
}

// In the west wall of the service yard, the sliding steel gate separates
// two lengths of masonry. Outside is a square blue-edged canopy above
// a pair of unlettered machines, as seen from Locust Street in 2025.
const GATE = -34.62, NORTH = -44.29, LEFT = -35.46, RIGHT = -27.86;
function yard(G) {
  G.set(STONE, .9, 0, 0, 15);
  for (const [n, s] of [[NORTH, LEFT], [RIGHT, -19.33]]) {
    box(G, GATE - .18, GATE + .18, n, s, 29.88, 33.67);
  }
  for (const v of [LEFT, RIGHT]) G.box(GATE, 32.14, v, .84, 4.04, .84);
  G.set('#88877d', .54, .38);
  for (let i = 0; i <= 30; i++) G.cyl(GATE, 32.75, LEFT + (RIGHT - LEFT) * i / 30, .027, 1.71, 4);
  for (const h of [31.99, 32.86, 33.52]) G.box(GATE, h, (LEFT + RIGHT) / 2, .063, .063, RIGHT - LEFT);
  G.set(STONE, .9, 0, 0, 15).box(-36.39, 32.58, -24.93, 2.78, 3.89, .61);
  G.set('#203868', .45, .31).box(-37.06, 34.67, -24.93, 4.39, .37, 4.07);
  G.set('#d8dad7').box(-37.06, 34.67, -27, 4.13, .23, .045)
    .box(-39.29, 34.67, -24.93, .046, .23, 3.79);
  G.set('#cac2a9', .51, .29).box(-38.26, 31.78, -24.89, .83, 1.39, 1.15)
    .box(-38.37, 32.17, -24.9, 1.12, .59, 1.23);
  G.set('#242830').box(-38.96, 32.2, -24.94, .09, .32, .44);
  for (const v of [-26.08, -25.28, -23.84]) G.set('#e9b531').cyl(-39, 31.62, v, .091, 1.23, 7);
}

function loadingBay(G) {
  yard(G);
  G.set('#495256', .59, .42).box(-1, 36.74, -21.91, 42.8, .45, 6.55);
  for (let j = -5; j <= 5; j++) {
    const x = j * 3.94 - .91;
    G.set('#939694', .48, .39).bar([x, 36.91, -25.1], [x, 38.84, -18.83], .038);
    G.set('#635c53').box(x, 33.98, -18.84, 3.11, 4.66, .37);
    G.set('#363737', .3, .23).box(x, 34.18, -19.06, 2.74, 3.78, .27);
    G.set('#e1dcce', .52, .1, -.27).box(x, 36.47, -23.62, .73, .1, .26);
  }
}

// American and Tennessee flags hanging in folds on the same staff.
function flags(G) {
  G.push(0, 0, 30.43);
  G.set('#343538', .43, .58).cyl(0, 42.26, 0, .132, 18.91, 10, .42)
    .cyl(0, 33.08, 0, .32, .69, 10, .44);
  G.set('#b69b6c', .35, .65).sph(0, 51.8, 0, .13, 8, 5);
  for (const usa of [true, false]) {
    const pos = (a, b) => [-.12 - a * (.42 + .17 * Math.sin(6 * b)),
      (usa ? 51.53 : 48.29) - 3.07 * b - 2.73 * a, .05 + .2 * Math.sin(a * 12 + 3 * b) + .22 * b];
    for (let j = 0; j < 13; j++) for (let i = 0; i < 10; i++) {
      const red = '#9e1e26', white = '#e0d9cd', blue = '#243955';
      const color = usa ? (i < 4 && j < 7 ? blue : j % 2 ? white : red) : j === 12 ? blue : j === 11 ? white : red;
      G.set(color, .74, 0, 0, 14).quad(pos(i / 10, j / 13), pos(i / 10, (j + 1) / 13),
        pos((i + 1) / 10, (j + 1) / 13), pos((i + 1) / 10, j / 13));
    }
  }
  G.pop();
}

const LANDING = 33.68, TOE = 32.91, HALF = 4.26, FALL = 27.36, FOOT = 29.38, WALK = 32.35;
const RAMP = ENTRY + HALF, RETURN = 39.49;
function stairs(G, d, exit, rampFoot) {
  const x = d * ENTRY;
  G.set('#968c7c', .85, 0, 0, 15);
  box(G, x - HALF, x + HALF, FRONT, FALL, 31.3, LANDING);
  const count = 6;
  for (let i = 0; i < count; i++) {
    const y = LANDING - (i + 1) / count * (LANDING - TOE);
    const z = FALL + (FOOT - FALL) * (i + .5) / count;
    G.set(i & 1 ? '#8b877e' : '#958e85', .89, 0, 0, 15).box(x, y - .52, z, HALF * 2, 1.04, (FOOT - FALL) / count);
  }
  function rail(p, q) {
    G.set('#a5adad', .42, .6);
    for (const [u, y, v] of [p, q]) G.bar([u, y - .13, v], [u, y + .98, v], .044);
    for (const t of [.32, .66, .98]) G.bar([p[0], p[1] + t, p[2]], [q[0], q[1] + t, q[2]], .038);
  }
  rail([x, LANDING, FALL - .18], [x, TOE, FOOT + .16]);
  const a = d * RAMP, b = d * RETURN;
  for (const v of [24.64, 27.22]) rail([a, LANDING, v], [b, rampFoot, v]);
  G.set('#a59b8c', .83, 0, 0, 15);
  G.quad([a, LANDING, 24.54], [a, LANDING, 27.32], [b, rampFoot, 27.32], [b, rampFoot, 24.54]);
  for (const v of [24.54, 27.32]) G.quad([a, LANDING, v], [a, 31.29, v], [b, 31.29, v], [b, rampFoot, v]);
  G.quad([x - HALF, TOE, FOOT], [x - HALF, exit, WALK], [x + HALF, exit, WALK], [x + HALF, TOE, FOOT]);
}

function terrace(G, W) {
  for (const d of [-1, 1]) {
    stairs(G, d, grade(W, d * ENTRY, WALK) + .053, grade(W, d * RETURN, 25.93) + .035);
  }
  // The balustrade protects a basement light well between the columns
  // and the lawn. Its four lanterns rise from square piers.
  G.set(PLINTH, .74, 0, 0, 15).box(0, 32.41, 25.79, 45.13, 3.23, .53);
  for (const d of [-1, 1]) G.box(d * 23.42, 32.15, 25.56, 1.86, 1.68, .85);
  G.set(SILL).box(0, 34.17, 25.79, 45.24, .17, .74);
  for (let i = -28; i <= 28; i++) {
    G.set('#292829');
    panel(G, i * .77, 33.64, .45, .41, 26.08);
  }
  for (const x of LANTERNS) {
    G.set(SILL).box(x, 33.61, 25.83, 1.08, 2.1, .96);
    G.set('#cac5ab', .46, .25, -.27).cyl(x, 35.54, 25.83, .31, 1.93, 8);
    G.set(FRAME, .48, .45).cyl(x, 36.58, 25.83, .417, .27, 8, .37);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      G.box(x + .306 * Math.cos(a), 35.54, 25.83 + .306 * Math.sin(a), .048, 1.97, .048);
    }
  }
  G.set('#55613a', .96).quad([-24.3, 32.97, 25.94], [-24.3, 32.83, 31.21],
    [24.3, 32.83, 31.21], [24.3, 32.97, 25.94]);
  // Carry the fill to the pavement without a lip where the terrain grid
  // smooths down toward the light well.
  G.set('#a99e8e', .91, 0, 0, 15);
  for (const [l, r, south, east] of pavement(W)) {
    G.quad([l, 32.83, 31.21], [l, south, WALK], [r, east, WALK], [r, 32.83, 31.21]);
  }
  G.box(0, 32.77, 30.47, 1.42, .21, 1.48);
  const random = rng(1933);
  for (const [x, z, n, r] of [[-21.3, 28.47, 6, 1.1], [17.1, 27.3, 5, 1.21], [-3.4, 29, 3, .83], [1.84, 29, 3, .84]]) {
    for (let i = 0; i < n; i++) {
      G.set(shade('#324225', .69 + .55 * random()), .91).sph(x + i * 1.03, 33.3, z + random() * .54, r, 7, 5, .68);
    }
  }
  flags(G);
}

const BLUE = '#16436b';
const SIGNS = [
  ['main_street_directions', 1.56, 35.91, 37.88, -Math.PI / 2],
  ['locust_street_directions', -42.4, 35.67, -1.28, Math.PI],
];
function fixtures(G, W) {
  const post = (x, z, height, r) => {
    const y = grade(W, x, z) - .11;
    G.set('#171b20', .5, .44).cyl(x, (height + y) / 2, z, r, height - y, 8, .7)
      .cyl(x, y + .21, z, r * 1.9, .42, 8, .69).box(x, y + .16, z, .48, .14, .48);
  };
  for (const [elbow, bulb] of MASTS) {
    const [x, y, z] = elbow, [bx, by, bz] = bulb;
    post(x, z, y, .112);
    G.bar(elbow, bulb, .086, 6, .74);
    G.push(bx, by, bz, 0, x === bx ? 0 : -Math.PI / 2);
    G.sph(0, 0, 0, .24, 8, 5, .44).box(0, 0, .09, .33, .12, .66);
    G.set('#ede4cc', .42, .07, -.81).box(0, -.084, .14, .29, .063, .59);
    G.pop();
  }
  for (const [, x, y, z, a] of SIGNS) {
    post(x, z, y + 1.17, .076);
    G.push(x, y, z, 0, a);
    G.set(BLUE, .61, .14).box(0, 0, .087, 1.18, 2.16, .049);
    G.pop();
  }
}

function directions(mesh) {
  for (const [name, x, y, z, a] of SIGNS) {
    const main = name === 'main_street_directions';
    const material = paintSign(472, 864, BLUE, p => {
      p.fillStyle = '#5682a5';
      p.beginPath(); p.moveTo(472, 744); p.quadraticCurveTo(381, 851, 121, 864);
      p.lineTo(472, 864); p.fill();
      p.fillStyle = '#ecefeb'; p.font = 'bold 54px sans-serif'; p.textAlign = 'left';
      function arrow(v, left) {
        p.save(); p.translate(82, v);
        if (left) p.rotate(-Math.PI / 2);
        p.beginPath(); p.moveTo(0, 35); p.lineTo(0, -32);
        p.moveTo(-32, 0); p.lineTo(0, -33); p.lineTo(32, 0);
        p.strokeStyle = '#ecefeb'; p.lineWidth = 14; p.stroke(); p.restore();
      }
      const lines = main ? ['City County', 'Building', 'Knox County', 'Courthouse'] :
        ['State Supreme', 'Court', 'Federal', 'Courthouse'];
      lines.forEach((s, i) => p.fillText(s, 40, [78, 139, 238, 299][i], 399));
      arrow(406, !main);
      if (main) {
        p.fillRect(41, 507, 390, 2);
        p.fillText('John Duncan', 40, 594, 399);
        p.fillText('Federal Bldg.', 40, 655, 399);
        arrow(757, true);
      }
    }, 0);
    const sign = new T.Mesh(new T.PlaneGeometry(1.18, 2.16), material);
    sign.position.set(x + Math.sin(a) * .14, y, z + Math.cos(a) * .14);
    sign.rotation.y = a;
    sign.name = name; sign.receiveShadow = true;
    mesh.add(sign);
  }
}

function pavement(W) {
  const strips = [];
  for (let i = -6; i < 6; i++) {
    const l = 4.05 * i, r = 4.05 * (i + 1);
    strips.push([l, r, grade(W, l, WALK) + .041, grade(W, r, WALK) + .041]);
  }
  return strips;
}

export function postOfficeWalk(W) {
  const decks = [], fences = [];
  const deck = (a, b, w) => decks.push([...point(...a), ...point(...b), w]);
  function fence(u, v, x, z, base = 30, h = 6) {
    const [x0, , z0] = point(u, 0, v), [x1, , z1] = point(x, 0, z);
    fences.push([x0, z0, x1, z1, base, h]);
  }
  deck([0, 32.97, 25.94], [0, 32.83, 31.21], 48.6);
  deck([0, 32.875, 29.73], [0, 32.875, 31.21], 1.42);
  for (const [l, r, south, east] of pavement(W)) {
    const x = (l + r) / 2;
    deck([x, 32.83, 31.21], [x, (east + south) / 2, WALK], r - l);
  }
  fence(GATE, NORTH, GATE, -19.33, 30, 3.76);
  fence(-38.7, -24.93, GATE, -24.93, 30, 4.5);
  fence(-.14, 30.43, .14, 30.43, 32.74, 19);
  fence(-INSET, 26.09, INSET, 26.09);
  for (const d of [-1, 1]) {
    const x = d * ENTRY;
    deck([x, LANDING, FRONT], [x, LANDING, FALL], HALF * 2);
    deck([x, LANDING, FALL], [x, TOE, FOOT], HALF * 2);
    deck([x, TOE, FOOT], [x, grade(W, x, WALK) + .053, WALK], HALF * 2);
    const rampFoot = grade(W, d * RETURN, 25.93) + .035;
    deck([d * RAMP, LANDING, 25.93], [d * RETURN, rampFoot, 25.93], 2.78);
    fence(x, FALL - .18, x, FOOT + .16, 32.89, 1.88);
    for (const v of [24.64, 27.22]) fence(d * RAMP, v, d * RETURN, v, 32.79, 1.9);
    fence(d * INSET, 26.09, d * INSET, FRONT + .5);
    fence(d * INSET, FRONT + .5, d * WING, FRONT + .5);
    fence(d * WING, FRONT + .5, d * WING, END);
    fence(d * WING, END, d * SIDE, END);
    fence(d * SIDE, END, d * SIDE, BACK);
  }
  return [decks, fences];
}

export function postOffice(W, add) {
  const G = new Geo();
  shell(G, W);
  elevations(G);
  loadingBay(G);
  terrace(G, W);
  fixtures(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'us_post_office_and_court_house'; mesh.material = lit();
  mesh.userData.solidWalls = [
    [-SIDE, 21.94, SIDE, 21.94, 27, FLAT], [-SIDE, BACK, SIDE, BACK, 27, FLAT],
    [-SIDE, BACK, -SIDE, 21.94, 27, FLAT], [SIDE, BACK, SIDE, 21.94, 27, FLAT]
  ];
  const name = paintSign(1536, 64, STONE, p => {
    const text = 'UNITED STATES POST OFFICE AND COURT HOUSE';
    p.font = '41px sans-serif'; p.fillStyle = '#62564f';
    for (let j = 0; j < text.length; j++) p.fillText(text[j], 768 + (j - 20) * 36, 34, 32);
  }, 0);
  const sign = new T.Mesh(new T.PlaneGeometry(24.46, .98), name);
  sign.position.set(0, 49.59, 23.83);
  sign.name = 'post_office_frieze'; sign.receiveShadow = true;
  mesh.add(sign);
  directions(mesh);
}
