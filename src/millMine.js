// The Mill & Mine at 227 West Depot: gabled brick hall, open patio on
// Williams Street, steel canopy and the fenced lawn beside it.
// Local x runs along Depot toward Central, z points out into the street.
// The survey gives the walls and parapets. Openings, canopy and yard are
// measured on the owner's December 28, 2026 photographs.
import { millPoint } from './depotPlan.js';
import * as T from 'three';
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';
import { HUMANIST, millBlade } from './depotLogos.js';
import { mirrorGlass, mirrorPane } from './reflections.js';
import { roofColor } from './roofColor.js';

const TURN = 37.8 * Math.PI / 180, C = Math.cos(TURN), S = Math.sin(TURN), O = [8, -909.5], Q = Math.PI / 2;
export { millPoint };
const at = (x, z) => millPoint(x, -z);

// Depot front, side wall over the yard, back wall, and the two party lines.
export const PLAN = { front: .55, side: 40.45, back: -43.6, patio: 9.5, hall: 18, slab: 48.5, posts: 47.42, porch: 18.2 };
const { front: F, side: E, back: B, patio: P, hall: H } = PLAN;
const PEAK = 29.25, BRICK = '#5a4443', PALE = '#6e5650', OLD = '#5f4d42', TRIM = '#605d52', COPE = '#b5b1a7', IRON = '#26272a', WOOD = '#a48660', BLOCK = '#cfcabd';
const brick = (g, k = 1, c = BRICK) => g.set(shade(c, k), .92, 0, 0, c === BRICK ? 37 : 44);
// One brick of a soldier course: red, orange or burnt.
const FIRING = ['#5d433e', '#4e3b39', '#6a4a42', '#393132', '#56403c', '#443737', '#60443e', '#332d2e', '#58403c', '#4a3937', '#6b4d44'];
const metal = (g, c = IRON) => g.set(c, .5, .35);
const cream = g => g.set(BLOCK, .85, 0, 0, 15);

// Side parapet over the yard: [distance back from the survey line, top].
// The front face stands .55 m ahead of that line.
export const STEPS = [[-F, 33.45], [1.76, 33.72], [6.41, 34.19], [12.04, 34.59], [30.5, 34.34], [35.85, 34.05], [41.2, 33.7], [-B, 33.7]];
// Canopy columns, back from the same line, 5.1 to 5.7 m apart in both yard
// views. The first stands level with the brick front.
export const POSTS = [-.38, 4.95, 10.4, 15.7, 21.25, 26.8, 32.2, 37.6];
export const YARD_DOORS = [[.09, 1.97, 29.68], [2.32, 4.24, 29.68], [10.89, 12.76, 29.64]]; // from, to, top
const RAMP = .15; // the slab starts here, with a ramp down to the sidewalk
// The turf. IMG_8361 and IMG_8415, solved together, and the October 2025
// aerial agree on its edges to .7 m.
export const LAWN = [51.2, 68.1, -32.2, -3.3];
// The board fence: from, to, height, and how much of it is old brick. The
// long side has a jog, and the back runs into it.
const BOARDS = [[[79, .1], [77.8, -19.2], 2.6], [[77.8, -19.2], [75.2, -20.3], 3.05], [[75.2, -20.3], [74.9, -46], 3.3, 1.2], [[74.8, -34.2], [66, -34.2], 2.35], [[66, -34.2], [57.5, -34.2], 2.6], [[57.5, -34.2], [49.2, -34.2], 2.85]];

// part 509 of the map, whose shell, roof and shop windows this replaces
export const millPart = ([[ring], , , , seed]) => seed === 133 && ring[0] === 130;

// Street gable: shallow slopes to a level shoulder, then three risers to
// each corner. Symmetric about the diamond.
const gable = [[H + .05, 33.46], [19.3, 33.46], [19.3, 33.33], [20.9, 33.27], [20.9, 33.15], [22.7, 33.06], [PEAK, 33.95],
  [35.8, 33.06], [37.6, 33.15], [37.6, 33.27], [39.2, 33.33], [39.2, 33.46], [E, 33.46]];

const DOORS = [18.94, 23.88, 30.8], GARAGE = [27.3, 30.92, 30.8], WINDOW = [34.37, 39, 30.78];

// Panes that mirror the street: [x0, x1, y0, y1, z], in the hall's frame.
let panes = null;
function wood(g, k = 1) { return g.set(shade(WOOD, k), .62, 0, -.02); }

// One leaf: glass over three raised panels, black lever.
function leaf(g, r, x0, x1, y0, y1, z, hinge) {
  const w = x1 - x0, x = (x0 + x1) / 2, sill = y0 + (y1 - y0) * .375, rail = .115;
  wood(g, .97 + r() * .06);
  for (const k of [x0 + rail / 2, x1 - rail / 2]) g.box(k, (y0 + y1) / 2, z, rail, y1 - y0, .05);
  g.box(x, y1 - rail / 2, z, w - 2 * rail, rail, .05).box(x, sill, z, w - 2 * rail, .13, .05).box(x, y0 + .09, z, w - 2 * rail, .18, .05);
  const h = (sill - .065 - y0 - .18) / 3;
  for (let i = 0; i < 3; i++) {
    const y = y0 + .18 + (i + .5) * h;
    wood(g, .88).box(x, y, z - .012, w - 2 * rail, h, .012);
    wood(g, 1.02).box(x, y, z + .004, w - 2 * rail - .09, h - .085, .018);
  }
  // Behind a pane with its own reflection the glass stays dark and dull.
  (panes ? g.set('#0b0e10', .9, 0) : g.set('#1b2327', .08, .55)).box(x, (sill + y1 - rail) / 2 + .03, z - .004, w - 2 * rail, y1 - rail - sill - .06, .014); panes?.push([x0 + rail, x1 - rail, sill + .06, y1 - rail, z + .006]);
  const k = hinge < 0 ? x1 - .07 : x0 + .07;
  metal(g, '#1a1a1b').box(k, y0 + 1.08, z + .035, .055, .24, .025).box(k - Math.sign(-hinge) * .055, y0 + 1.04, z + .075, .15, .022, .022);
}

// Divided transom sash with its frame.
function sash(g, x0, x1, y0, y1, z, nx, ny, glass = '#2a3438') {
  (panes ? g.set('#0b0e10', .9, 0) : g.set(glass, .08, .55)).box((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, .012); panes?.push([x0, x1, y0, y1, z + .009]);
  g.set(TRIM, .6, .1);
  for (const x of [x0, x1]) g.box(x, (y0 + y1) / 2, z + .03, .085, y1 - y0 + .085, .07);
  for (const y of [y0, y1]) g.box((x0 + x1) / 2, y, z + .03, x1 - x0, .085, .07);
  for (let i = 1; i < nx; i++) g.box(x0 + (x1 - x0) * i / nx, (y0 + y1) / 2, z + .014, .024, y1 - y0, .016);
  for (let i = 1; i < ny; i++) g.box((x0 + x1) / 2, y0 + (y1 - y0) * i / ny, z + .014, x1 - x0, .024, .016);
}

// Black pipe arm, elbow and neck over a shallow white enamel shade 36 cm
// across. Three photographs agree on the height and on the 40 cm reach.
function gooseneck(g, x, y, z, reach = .4) {
  metal(g).cyl(x, y, z + .02, .062, .04, 12, 1, Q);
  g.bar([x, y, z], [x, y + .02, z + reach - .03], .0145, 6).sph(x, y + .015, z + reach - .015, .024, 8, 6);
  g.cyl(x, y - .085, z + reach, .058, .17, 12, .5);
  g.set('#c9c9c2', .45, .1).cyl(x, y - .185, z + reach, .182, .045, 18, .33);
  g.set('#fff0cf', .4, 0, -.9).sph(x, y - .205, z + reach, .045, 8, 6);
}

// Raised soldier course with its two shadow lines.
function soldiers(g, x0, x1, y, z, h = .2, step = .078) {
  g.set('#211c1b', .95).box((x0 + x1) / 2, y, z + .006, x1 - x0, h + .03, .012);
  const n = Math.max(1, Math.round((x1 - x0) / step)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) g.set(shade(FIRING[(i * 7919 + i * i * 31 + 3) % 11], .9 + .2 * ((i * 53) % 7) / 7), .92).box(x0 + (i + .5) * w, y, z + .016, w - .015, h, .02);
}

// A brick field framed by two soldier courses, with pale blocks at the corners.
function panel(g, x0, x1, y0, y1, z, size) {
  brick(g, .82).box((x0 + x1) / 2, (y0 + y1) / 2, z + .004, x1 - x0, y1 - y0, .012);
  soldiers(g, x0, x1, y1, z); soldiers(g, x0, x1, y0, z);
  brick(g, .66);
  for (const x of [x0, x1]) g.box(x, (y0 + y1) / 2, z + .012, .03, y1 - y0, .024);
  cream(g);
  for (const x of [x0, x1]) for (const y of [y0, y1]) g.box(x, y, z + .025, size, size * 1.1, .05);
}

function frontWall(g, r, y0) {
  const wall = poly([[H, y0], [E, y0], ...[...gable].reverse()]);
  wall.holes.push(hole((DOORS[0] + DOORS[1]) / 2, 26.3, DOORS[1] - DOORS[0], DOORS[2] - 26.3),
    hole((GARAGE[0] + GARAGE[1]) / 2, 26.3, GARAGE[1] - GARAGE[0], GARAGE[2] - 26.3),
    hole((WINDOW[0] + WINDOW[1]) / 2, 27.36, WINDOW[1] - WINDOW[0], WINDOW[2] - 27.36));
  brick(g); solid(g, wall, -.36, .36);
  // The lower courses were cleaned to a paler, pinker brick.
  for (const [a, b] of [[23.98, 27.24], [30.98, 34.3]]) brick(g, 1, PALE).box((a + b) / 2, 28.8, .006, b - a, 3.7, .012);
  brick(g, 1, PALE).box((WINDOW[0] + E) / 2 + .2, 27.05, .006, E - WINDOW[0] - .5, .6, .012);
  soldiers(g, H + .1, E - .12, 30.96, 0, .3);
  // Two lines of rowlock tie the upper field together. The small blocks
  // mark the ends of three long panels.
  for (const y of [31.37, 31.77]) for (const [a, b] of [[H + .3, 23.75], [24.55, 26.55], [27.3, 30.95], [31.7, 33.68], [34.38, 38.98]]) soldiers(g, a, b, y, 0, .1);
  cream(g);
  for (const x of [23.75, 24.55, 26.55, 27.3, 30.95, 31.7, 33.68, 34.38, 38.98]) for (const y of [31.37, 31.77]) g.box(x, y, .03, .11, .17, .05);
  panel(g, 24.64, 26.61, 28.06, 30.03, .012, .24);
  panel(g, 31.79, 33.67, 28.14, 30.04, .012, .19);
  g.push(28.87, 32.74, .03, 0, 0, Q / 2); brick(g, .7).box(0, 0, 0, .54, .54, .05); cream(g).box(0, 0, .02, .38, .38, .05); g.pop();
  // Sheet-metal coping follows every slope and riser.
  g.set(COPE, .55, .2);
  for (let i = 0; i + 1 < gable.length; i++) {
    const [a, y] = gable[i], [b, v] = gable[i + 1], L = Math.hypot(b - a, v - y);
    const deep = Math.abs(v - y) < .1 && L > .5 ? .34 : .17;
    g.box((a + b) / 2, (y + v) / 2 + (b > a + .01 ? .105 - deep / 2 : 0), -.16, L + .03, deep, .5, 0, 0, Math.atan2(v - y, b - a));
  }
  g.box(E - .2, 33.29, -.17, .5, .5, .56);
  // Every other pair of courses stands out at the corner, where the bricks
  // of both faces interlock. Older, limewashed brick follows on the yard side.
  for (let y = 27; y < 33; y += .29) g.set(shade(FIRING[Math.round(y * 37) % 11], 1), .92, 0, 0, 37).box(E - .035, y, -.035, .13, .13, .13);
  brick(g, 1.12, OLD).box(E + .004, 29.85, -.33, .02, 5.5, .2);
}

function entrance(g, r, y0) {
  const [a, b, top] = DOORS, mid = (a + b) / 2, z = -1.11, head = 29.625;
  // Transom band and lintel flush with the brick, then the sheltered recess.
  g.set(TRIM, .62, .1).box(mid, 29.585, -.1, b - a, .17, .3).box(mid, 29.69, -.08, b - a, .05, .3).box(mid, top - .045, -.1, b - a, .09, .28);
  for (const x of [a + .055, b - .055]) g.box(x, (y0 + top) / 2, -.1, .11, top - y0, .3);
  for (const x of [20.58, 22.185]) g.box(x, 30.21, -.1, .09, 1, .22);
  for (const [p, q] of [[19.01, 20.53], [20.63, 22.13], [22.24, 23.77]]) sash(g, p, q, 29.73, 30.7, -.12, 4, 2);
  g.set('#5b4a3a', .85, 0, 0, 3).box(mid, head, -.64, b - a, .05, 1.05);
  for (const x of [20.35, 22.55]) g.set('#fff1d2', .4, 0, -.8).cyl(x, head - .035, -.8, .1, .03, 14);
  g.set('#201f1e', .9).box(mid, (top + head) / 2 + .1, z - .1, b - a, top - head + .2, .1);
  g.set(TRIM, .62, .1);
  // House number: three brushed bars bent into figures, standing off the lintel.
  const two = [[-.036, .121], [-.027, .138], [-.004, .147], [.02, .139], [.034, .117], [.031, .092], [.01, .06], [-.037, 0]], put = (x, P) => P.map(([a, b]) => [x + a, 29.51 + b, .075]);
  g.set('#33373b', .55, .4); for (const x of [21.231, 21.37]) g.hose(put(x, two), .0062, 18, 6).bar(...put(x, [[-.037, .001], [.037, .001]]), .0062, 6); g.bar(...put(21.509, [[-.036, .141], [.037, .141]]), .0062, 6).bar(...put(21.509, [[.034, .141], [-.012, 0]]), .0062, 6);
  g.set(TRIM, .62, .1);
  const pairs = [[19.36, 21.26], [21.56, 23.45]];
  g.box(mid, 29.545, z, b - a, .11, .12).box(21.41, (y0 + 29.49) / 2, z, .3, 29.49 - y0, .12).box(a + .335, (y0 + 29.49) / 2, z, .17, 29.49 - y0, .12).box(b - .345, (y0 + 29.49) / 2, z, .17, 29.49 - y0, .12);
  for (const [p, q] of pairs) { const m = (p + q) / 2; leaf(g, r, p, m - .006, y0 + .03, 29.485, z + .02, -1); leaf(g, r, m + .006, q, y0 + .03, 29.485, z + .02, 1); }
  // Angled display cases close both sides of the recess. The right one runs
  // on behind the brick, so that it has a second pane square to the street.
  g.set('#07090a', .75, 0).box(b - .08, (y0 + head) / 2 + .32, z + .02, .36, head - y0 - .8, .03); g.set(TRIM, .62, .1).box(b - .08, y0 + .3, z + .02, .36, .6, .1).box(b - .08, y0 + .62, z + .02, .36, .06, .16);
  for (const [p, q, e] of [[a + .09, a + .25, 1], [b - .1, b + .1, -1]]) {
    const len = Math.hypot(q - p, z + .1), turn = Math.atan2(-(z + .1) * e, q - p) * e;
    g.push(e > 0 ? p + .02 : q - .02, 0, -.12, 0, e > 0 ? Q - .28 : Q + .28);
    g.set('#07090a', .75, 0).box(len / 2 * 1, (y0 + head) / 2 + .32, 0, len, head - y0 - .8, .03);
    g.set(TRIM, .62, .1).box(len / 2, y0 + .3, 0, len, .6, .1).box(len / 2, y0 + .32, .06 * e, len - .24, .36, .03).box(len / 2, y0 + .62, 0, len, .06, .16);
    g.pop();
  }
  g.set('#9b968b', .92, 0, 0, 35).box((a + b) / 2, y0 + .03, -.5, b - a, .1, 1.2);
}

function garage(g, r, y0) {
  const [a, b, top] = GARAGE, z = -.42, dark = '#4d4b3f', rows = 7, h = (top - .08 - y0) / rows;
  g.set(TRIM, .62, .1);
  // The brick runs to the edge of the opening. Its painted lining is thin.
  for (const x of [a + .03, b - .03]) g.box(x, (y0 + top) / 2, -.23, .06, top - y0, .4);
  g.box((a + b) / 2, top - .04, -.23, b - a, .08, .4);
  const x0 = a + .06, x1 = b - .06, w = (x1 - x0) / 5;
  g.set(dark, .6, .15).box((a + b) / 2, (y0 + top - .08) / 2, z, x1 - x0, top - .08 - y0, .04);
  for (let i = 0; i < 5; i++) for (let j = 0; j < rows; j++) {
    const x = x0 + (i + .5) * w, y = y0 + (j + .5) * h, glass = j >= 2 && j <= 4;
    if (glass) { g.set(r() < .5 ? '#0d1113' : '#12171a', .9, 0).box(x, y, z + .024, w - .1, h - .1, .012); panes?.push([x - w / 2 + .05, x + w / 2 - .05, y - h / 2 + .05, y + h / 2 - .05, z + .034]); }
    else g.set(shade(dark, .86), .6, .12).box(x, y, z + .012, w - .1, h - .11, .02).set(dark, .6, .15).box(x, y, z + .024, w - .19, h - .2, .016);
  }
  for (let j = 1; j < rows; j++) g.set('#2f2e28', .8).box((a + b) / 2, y0 + j * h, z + .022, x1 - x0, .012, .01);
  // Rough boulders protect the jambs.
  for (const [x, t] of [[a - .02, .62], [b + .1, .42]]) g.set('#6a5546', .95, 0, 0, 35).add(rock, g.tf(x, y0 + t * .32, .08, .14, t * .85, .16, 0, x, .06));
  g.set('#8f8a80', .9, 0, 0, 15).box((a + b) / 2, y0 - .03, -.1, b - a, .1, .8);
  // Fire bell, connection sign and brass inlets on the left pier.
  g.set('#8c2522', .5, .1).box(a - .27, 29.76, .05, .11, .15, .08);
  g.set('#8d8d88', .35, .6).sph(a - .2, 29.77, .08, .03, 8, 6);
  for (const x of [25.67, 25.98]) g.set('#7f8781', .35, .6).cyl(x, 27.34, .1, .055, .2, 12, 1.15, Q);
  g.set('#8f938f', .35, .6).cyl(a - .2, 27.88, .08, .06, .16, 12, 1, Q).sph(a - .08, 27.88, .14, .04, 8, 6);
}
const rock = (() => {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = .82 + .3 * Math.abs(Math.sin(p.getX(i) * 9.1 + p.getY(i) * 5.7 + p.getZ(i) * 7.3)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
})();

function shopWindow(g) {
  const [a, b, top] = WINDOW, w = (b - a - .24) / 3;
  g.set(TRIM, .62, .1).box((a + b) / 2, 29.6, -.12, b - a, .26, .26);
  for (const x of [a + .06, b - .06]) g.box(x, (27.36 + top) / 2, -.12, .12, top - 27.36, .26);
  for (let i = 0; i < 3; i++) sash(g, a + .12 + i * w + .05, a + .12 + (i + 1) * w - .05, 29.82, 30.76, -.12, 4, 2);
  g.set('#14181a', .9, 0).box((a + b) / 2, 28.45, -.16, b - a - .24, 2.05, .015); panes?.push([a + .12, b - .12, 27.43, 29.47, -.151]);
  g.set('#59615f', .3, .4); for (const k of [.36, .69]) g.box(a + (b - a) * k, 28.45, -.148, .012, 2.05, .012);
  g.set('#c9c6ba', .7, 0, 0, 15).box((a + b) / 2, 27.38, .02, b - a + .2, .09, .28);
}

// The wall beside the lawn, in its own frame: across is the distance back
// from the survey line, as measured, and out points over the slab.
function yardWall(g, r, floor) {
  g.push(E, 0, 0, 0, Q);
  // It butts against the back of the front wall, so no two faces share a plane.
  const top = STEPS, joint = .36 - F, shape = [[joint, floor - .6], [-B, floor - .6]];
  for (let i = top.length - 2; i >= 0; i--) shape.push([top[i + 1][0], top[i][1]], [Math.max(joint, top[i][0]), top[i][1]]);
  const wall = poly(shape), pairs = YARD_DOORS, big = [22.25, 25.55, 30.3];
  for (const [a, b, t] of pairs) wall.holes.push(hole((a + b) / 2, floor, b - a, t - floor));
  wall.holes.push(hole((big[0] + big[1]) / 2, floor, big[1] - big[0], big[2] - floor));
  g.set(OLD, .92, 0, -.012, 38); solid(g, wall, -.36, .36);
  g.set('#3c3b39', .6, .2);
  for (let i = 0; i + 1 < top.length; i++) g.box((top[i][0] + top[i + 1][0]) / 2, top[i][1] + .04, -.18, top[i + 1][0] - top[i][0] + .04, .09, .46);
  for (const [a, b, t] of pairs) {
    const m = (a + b) / 2, h = t - .1;
    wood(g, .9).box(m, h + .05, -.07, b - a, .1, .2); for (const x of [a + .04, b - .04]) g.box(x, (floor + h) / 2, -.07, .08, h - floor, .2);
    leaf(g, r, a + .08, m - .005, floor + .03, h, -.08, -1); leaf(g, r, m + .005, b - .08, floor + .03, h, -.08, 1);
    gooseneck(g, m, 30.2, .01, .55);
  }
  // Plaster up to shoulder height between the brick piers, stained at the foot.
  for (const [a, b] of [[7.56, 10.04], [10.45, 10.75], [12.9, 14.9], [15.4, 20.5], [21.1, 21.8], [26.6, 27.7], [28.2, 29.2]]) {
    g.set('#726c5c', .92, 0, 0, 41).box((a + b) / 2, (floor + 28.96) / 2, .025, b - a, 29.16 - floor, .05);
    g.set('#6e685d', .95, 0, 0, 15).box((a + b) / 2, floor + .14, .03, b - a, .28, .05);
  }
  brick(g, .95, OLD); for (const x of [7.3, 10.25, 15.15, 20.8, 26.2, 27.95]) g.box(x, (floor + 31.3) / 2, .05, .42, 31.3 - floor, .1);
  // Steel sash doors with a deep header.
  const [p, q, h] = big, m = (p + q) / 2;
  g.set('#3c3d3a', .6, .2).box(m, (floor + h) / 2, -.12, q - p, h - floor, .04); g.set('#85867f', .55, .25).box(m, h - .1, -.06, q - p, .3, .14);
  for (const [a, b] of [[p + .05, m - .02], [m + .02, q - .05]]) {
    g.set('#bcbbae', .6, .05).box((a + b) / 2, floor + .52, -.07, b - a - .03, .98, .06).box((a + b) / 2, h - .3, -.07, b - a - .03, .12, .06); g.set('#a9a89b', .65, .05); for (const e of [-.25, .25]) g.box((a + b) / 2 + e * (b - a), floor + .54, -.036, (b - a) * .4, .7, .012);
    sash(g, a + .06, b - .06, floor + 1.1, h - .35, -.08, 5, 3, '#141c20');
  }
  // Two pinkish sheets lean on the wall past the second pair of doors.
  g.set('#7a5a4c', .8, 0, 0, 15); for (const x of [5.51, 6.06]) g.box(x, floor + .95, .16, .53, 1.9, .05, -.05);
  // Downlights, speakers and conduit under the canopy.
  metal(g); for (const x of [10.28, 21.28]) g.box(x, 30.42, .22, .36, .5, .32); g.box(13, 31.05, .04, 25, .035, .035);
  g.pop();
}

function sideBuilding(g, r, W, floor) {
  // The deeper middle bay steps down to a lower parapet at the street.
  brick(g, .96); g.box((P + H) / 2, (26.3 + 32.5) / 2, F - .18, H - P, 6.2, .36);
  g.set(COPE, .55, .2).box((P + H) / 2, 32.54, F - .18, H - P + .04, .13, .48);
  soldiers(g, P + .1, H - .1, 31.02, F, .24);
  for (const [a, b] of [[10.2, 13.2], [14.4, 17.4]]) panel(g, a, b, 27.99, 30.14, F + .012, .22);
  // Closed walls behind the patio, on Williams and along the alley.
  brick(g, .92);
  g.box(-.18, 29.2, -28, .36, 5.6, 19.6).box(P, 29.4, -9, .3, 5.6, 18.4).box(P / 2, 29.2, -18.2, P, 5.6, .3).box(4.8, 29.2, -37.8, 9.9, 5.6, .36);
  g.box((P + E - .36) / 2, 30.1, B + .18, E - .36 - P, 7, .36).box(P, 29.9, -40.8, .36, 6.2, 5.8);
  for (let i = 0; i < 4; i++) { const z = -20.6 - i * 4.4; brick(g, .8).box(-.38, 28.9, z, .1, 5, .5); g.set('#20282b', .1, .5).box(-.37, 30.35, z - 2.1, .03, 1.05, 2.6); g.set(TRIM, .6, .1); for (let k = 0; k <= 4; k++) g.box(-.4, 30.35, z - .8 - k * .65, .03, 1.05, .05); }
}

// Flat and low vaulted roofs, set 60 cm or so below their parapets.
function roofs(g, W) {
  const membrane = roofColor(W, 133, 130), mem = () => g.set(membrane, .93, 0, 0, 15);
  const arch = z => 33.38 + .78 * Math.cos((z + 21.5) / 21.5 * 1.2) ** 1.0 - .28;
  for (let i = 0; i < 12; i++) {
    const a = F - .36 + (B + .4 - F) * i / 12, b = F - .36 + (B + .4 - F) * (i + 1) / 12, y = arch(a), v = arch(b);
    mem().quad([16.6, y, a], [E - .3, y, a], [E - .3, v, b], [16.6, v, b]);
  }
  mem().box((P + 16.6) / 2, 33.42, -18.8, 16.6 - P, .12, 33).box((P + H) / 2, 31.86, -1.2, H - P, .1, 2.8);
  brick(g, .85).box((P + 16.6) / 2, 32.6, -2.5, 16.6 - P, 1.6, .24).box(P, 32.4, -18.5, .24, 2.2, 32);
  mem().box(P / 2, 31.86, -29, P, .1, 16.5);
  for (const [z, h] of [[-23, 33.75], [-28.5, 33.5]]) { g.set('#a09d95', .7, .2, 0, 19).box(P / 2, (31.9 + h) / 2, z, P - .8, h - 31.9, 2.6); g.set('#38444a', .2, .4).box(P / 2, h - .55, z + 1.31, P - 1.6, .7, .03); }
  for (const [x, z] of [[21, -9], [27.5, -15], [34, -11], [24, -27], [33.5, -31]]) g.roofUnit(() => {
    const y = arch(z) + .1; g.set('#9b9d9b', .6, .3).box(x, y + .62, z, 2.3, 1.15, 1.6); g.set('#3a3c3d', .7, .2).cyl(x - .5, y + 1.23, z, .42, .06, 14).cyl(x + .55, y + 1.23, z, .42, .06, 14); g.set('#6e706e', .7, .3); for (let k = 0; k < 4; k++) g.box(x, y + .3 + k * .2, z + .81, 1.9, .05, .03);
  });
}

// Covered patio at Williams: gray steel columns with rod braces, bar
// joists under a corrugated deck and cedar lattice between the posts.
function lattice(g, a, b, y0, z, k = 1) {
  const L = b - a, top = y0 + 1.98;
  g.set('#8b5430', .7, 0, 0, 3).box((a + b) / 2, top, z, L, .13, .12);
  g.set('#4b4238', .9, 0, 0, 3).box((a + b) / 2, y0 + .07, z, L, .16, .12);
  const n = Math.round(L / .078), post = Math.max(1, Math.round(L / 2.4));
  for (let i = 0; i < n; i++) g.set(shade('#b0702f', .82 + .34 * ((i * 37) % 17) / 17), .72, 0, 0, 3).box(a + (i + .5) * L / n, y0 + 1.03, z, .034, 1.8, .03);
  for (let i = 0; i <= post; i++) g.set('#b9813c', .7, 0, 0, 3).box(a + L * i / post, y0 + 1, z, .1, 1.95, .09);
  const rows = [.33, .68, .96, 1.18, 1.32, 1.42, 1.52, 1.62, 1.72, 1.82];
  g.set('#a5672c', .72, 0, 0, 3); for (const y of rows) g.box((a + b) / 2, y0 + y, z - .03, L, .032, .03);
}
function patioRoof(g, W) {
  const z1 = F - .1, z0 = -18, steel = '#55575a';
  g.set('#7d8082', .5, .45, 0, 19).box(P / 2, 31.35, (z0 + z1) / 2, P + .3, .07, z1 - z0);
  g.set('#46484a', .5, .4).box(P / 2, 31.3, z1, P + .3, .52, .22).box(-.05, 31.3, (z0 + z1) / 2, .22, .52, z1 - z0);
  // Bar joists every 1.5 m, their webs open to the light.
  metal(g, '#2b2d30');
  for (let k = 0; k < 12; k++) {
    const z = z1 - .8 - k * 1.52; g.box(P / 2, 31.24, z, P - .3, .05, .07).box(P / 2, 30.82, z, P - .7, .04, .05);
    for (let i = 0; i < 12; i++) { const x = .3 + i * (P - .6) / 12, w = (P - .6) / 12; g.bar([x, i % 2 ? 31.22 : 30.83, z], [x + w, i % 2 ? 30.83 : 31.22, z], .014, 4, 1, true); }
  }
  const cols = [[0, z1], [P / 2, z1], [P - .1, z1], [0, -6.1], [0, -12.1], [0, z0 + .2]];
  for (const [x, z] of cols) { const y = W.groundAt(...at(x, z)); g.set(steel, .55, .35).box(x, (y + 31.1) / 2, z, .3, 31.1 - y, .3); }
  const brace = (a, b) => { const p = W.groundAt(...at(...a)) + .25, q = W.groundAt(...at(...b)) + .25; g.set('#2b2523', .6, .3).bar([a[0], p, a[1]], [b[0], 31, b[1]], .035, 4).bar([a[0], 31, a[1]], [b[0], q, b[1]], .035, 4); };
  brace([.2, z1 + .12], [P / 2 - .2, z1 + .12]); brace([-.14, z1 - .2], [-.14, -5.9]); brace([-.14, -6.3], [-.14, -11.9]);
  for (const [a, b] of [[.2, P / 2 - .2], [P / 2 + .2, P - .3]]) lattice(g, a, b, W.groundAt(...at((a + b) / 2, z1)) + .16, z1);
  for (const [a, b] of [[z1 - .2, -5.9], [-6.3, -11.9], [-12.3, z0 + .4]]) { g.push(0, 0, a, 0, Q); lattice(g, 0, a - b, W.groundAt(...at(0, (a + b) / 2)) + .16, 0); g.pop(); }
  const y = W.groundAt(...at(P / 2, -8)); g.set('#979186', .9, 0, 0, 15).box(P / 2, y + .02, (z0 + z1) / 2, P - .1, .16, z1 - z0 - .1);
  // Hanging baskets of pink petunias on chains.
  const r = rng(2271);
  for (const [x, z] of [[.5, -3], [.5, -9], [2.4, z1 - .5], [7, z1 - .5]]) {
    metal(g).bar([x, 31.2, z], [x, 30.2, z], .008, 4); g.set('#7d4527', .9).sph(x, 29.93, z, .2, 10, 6, .8);
    for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = .16 + r() * .16, h = 29.62 + r() * .62; g.set(i % 3 ? ['#b678a8', '#c994bd', '#a8609c'][i % 5 % 3] : '#46602f', .9).sph(x + Math.cos(a) * d, h, z + Math.sin(a) * d, .045 + r() * .025, 5, 4); }
  }
}

// Steel canopy over the slab, with string lights along the joists. It falls
// a little toward the lawn. Its front edge agrees in IMG_8359, 8361, 8415
// and 8416 to about 5 cm.
function canopy(g, W, floor) {
  const X = PLAN.posts, z1 = .5, z0 = B + 1.2, eave = X + 1.48, slope = -.034, tilt = Math.atan(slope), roof = x => 31.58 + (x - E) * slope, m = (E + eave) / 2;
  g.set('#6b6d6c', .55, .4, 0, 19).box(m, roof(m) + .02, (z0 + z1) / 2, eave - E, .07, z1 - z0, 0, 0, tilt);
  g.set('#4c3b2e', .88, 0, 0, 3).box(m - .05, roof(m) - .04, (z0 + z1) / 2 - .1, eave - .1 - E, .02, z1 - z0 - .2, 0, 0, tilt);
  g.set('#33363a', .5, .4).box(eave - .02, roof(eave) - .09, (z0 + z1) / 2, .1, .26, z1 - z0);
  // A deep channel spans from the brick to the first column, under a dark
  // two-part gutter. Seen flat along the street, the gutter mirrors the sky.
  const e = E + .02, mid = (e + X + .1) / 2, L = X + .1 - e;
  g.set('#463428', .75, .1).box(mid, 30.99, z1 - .05, L, .46, .03).box(mid, 30.77, z1 - .02, L, .03, .1).box(mid, 31.22, z1 - .02, L, .03, .1);
  for (let i = 0; i < 9; i++) g.sph(e + .3 + i * (L - .6) / 8, 30.8, z1 - .03, .016, 6, 4);
  g.set('#3b3937', .22, .55); for (const [d, h, k] of [[-.24, .15, .01], [-.08, .13, -.01]]) g.box(m, roof(m) + d, z1 + k, eave - E, h, .1, 0, 0, tilt);
  POSTS.forEach((w, i) => {
    const z = -w, up = roof(X) - .42; metal(g, '#1d1917').box(X, (floor + up) / 2, z, .2, up - floor, .19).box(X, floor + .02, z, .42, .04, .42);
    if (i) g.set('#4b392d', .8, 0, 0, 3).box((E + X) / 2 + .35, 30.72, z, X - E + .7, .26, .16);
    // One knee brace, on every other column.
    if (i && i % 2 === 0) metal(g, '#1d1917').bar([X, up - .75, z], [X, up, z - .72], .045, 4);
  });
  g.set('#31261f', .75, .1).box(X, roof(X) - .26, (z0 + z1) / 2, .16, .32, z1 - z0);
  const n = Math.round((z1 - z0) / .62);
  for (let i = 0; i < n; i++) g.set(i % 2 ? '#4b3a2b' : '#403124', .85, 0, 0, 3).box(m - .05, roof(m) - .14, z1 - .3 - i * (z1 - z0 - .5) / n, eave - E - .1, .16, .05, 0, 0, tilt);
  // Two cables of bulbs sag between the beams.
  for (const x of [E + 1.3, X - .8]) for (let i = 0; i + 1 < POSTS.length; i++) {
    const a = -POSTS[i], b = -POSTS[i + 1], y = t => roof(x) - .5 - .24 * Math.sin(Math.PI * t);
    for (let k = 0; k < 6; k++) metal(g).bar([x, y(k / 6), a + (b - a) * k / 6], [x, y((k + 1) / 6), a + (b - a) * (k + 1) / 6], .008, 4, 1, true);
    for (let k = 1; k < 6; k++) g.set('#8f8a7c', .3, .1, -.02).sph(x, y(k / 6) - .09, a + (b - a) * k / 6, .034, 6, 5).set('#1d1d1c', .7).cyl(x, y(k / 6) - .03, a + (b - a) * k / 6, .016, .07, 5);
  }
  // Galvanized buckets stand at the feet of the columns.
  for (const w of POSTS.slice(1, 5)) for (const k of w > 12 ? [.24] : [-.24, .24]) g.set('#83878a', .45, .5).cyl(X + .3, floor + .18, -w + k, .115, .35, 16, 1.32, 0, 0, 0, true).set('#5d6163', .6, .3).cyl(X + .3, floor + .3, -w + k, .135, .02, 16);
}

// Wall of old boards and a green door at the back of the slab.
function backRoom(g, floor) {
  const z = -29.28, r = rng(313);
  g.push(E, 0, z, 0, Q);
  for (let i = 0; i < 18; i++) g.set(shade('#44342b', .7 + r() * .5), .9, 0, 0, 3).box(6.1, floor + .1 + i * .2, .5, 12.2, .19, .07);
  g.set('#3a4a45', .85, 0, 0, 3).box(4.25, floor + 1.22, .56, 2.6, 2.44, .06); g.set('#2d3a36', .8).box(4.25, floor + 1.22, .6, .04, 2.44, .02).box(4.25, floor + 1.3, .6, 2.6, .05, .02);
  g.set('#70513b', .9, 0, 0, 3); for (const x of [.1, 2.8, 5.8, 8.3]) g.box(x, floor + 1.5, .56, .16, 3, .09); g.set('#7d6550', .9, 0, 0, 3).box(10.5, floor + 1.7, .6, .2, 3.4, .16);
  // The dark end of the bay, behind the stair.
  g.push(12.2, 0, 4.7, 0, -Q); g.set('#231d1a', .95).box(0, floor + 1.7, -.07, 9.2, 5.4, .05); for (let i = 0; i < 21; i++) g.set(shade('#2f2723', .7 + r() * .5), .92, 0, 0, 3).box(0, floor + .1 + i * .2, 0, 9.2, .19, .07); g.pop();
  g.pop();
}

// ---- the yard: slab, pavers, concrete edging, artificial turf and fences
function sheet(g, W, x0, x1, z0, z1, lift, n = 2) {
  const nx = Math.max(1, Math.round((x1 - x0) / n)), nz = Math.max(1, Math.round((z1 - z0) / n)), y = (x, z) => W.groundAt(...at(x, z)) + lift;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz;
    g.quad([a, y(a, d), d], [b, y(b, d), d], [b, y(b, c), c], [a, y(a, c), c]);
  }
}
function yard(g, W, floor) {
  const [x0, x1, z0, z1] = LAWN, edge = .28;
  g.set('#504e49', .85, 0, 0, 15).box((E + PLAN.slab) / 2, floor - .16, (B + 1.2 - RAMP) / 2, PLAN.slab - E, .36, -RAMP - B - 1.2);
  { const n = 5, y = x => W.groundAt(...at(x, F + .1)) + .09; for (let i = 0; i < n; i++) { const a = E + (PLAN.slab - E) * i / n, b = E + (PLAN.slab - E) * (i + 1) / n; g.quad([a, y(a), F + .06], [b, y(b), F + .06], [b, floor + .02, -RAMP], [a, floor + .02, -RAMP]); } }
  g.set('#302f2e', .9, 0, 0, 39);
  sheet(g, W, PLAN.slab, x0 - edge, -40, .3, .05); sheet(g, W, x0 - edge, 79, z1 + edge, .3, .05);
  // Fine gravel between the turf and the board fence.
  g.set('#4e4b48', .97, 0, 0, 35); sheet(g, W, x1 + edge, 75.1, -46, -20.35, .04); sheet(g, W, x1 + edge, 77.9, -20.35, z1 + edge, .04); sheet(g, W, 77.9, 78.9, -10, z1 + edge, .04); sheet(g, W, x0 - edge, x1 + edge, -34.2, z0, .04);
  g.set('#a39d90', .88, 0, 0, 15);
  sheet(g, W, x0 - edge, x1 + edge, z1, z1 + edge, .075); sheet(g, W, x0 - edge, x0, z0, z1, .075); sheet(g, W, x1, x1 + .12, z0, z1, .075);
  // The low curb that carries the iron fence.
  { const n = 12, a = PLAN.posts, b = 79; for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + .5) / n, y = W.groundAt(...at(x, RAIL)); g.set('#6f6b61', .95, 0, 0, 46).box(x, y + .06, RAIL, (b - a) / n + .01, .42, .3); } }
  // Rolls of turf run away from the street, each a little different.
  for (let i = 0; i < 5; i++) { g.set(['#3b4928', '#3d4b29', '#3a4827', '#3c4a28', '#3b4928'][i], .97, 0, 0, 14); sheet(g, W, x0 + (x1 - x0) * i / 5, x0 + (x1 - x0) * (i + 1) / 5, z0, z1, .06); }
}

// Black pickets in pairs under small hoops, 16.3 cm from bar to bar, over a
// band of crossed bars. IMG_8361 and IMG_8415 agree on the spacing, on the
// rail 1.53 m up and on the place of the big posts.
const FENCE = [PLAN.posts + .15, 50.4, 53.37, 56.08, 58.25, 61.02, 63.79, 66.55, 69.3, 72.1, 74.85, 77.6, 79], RAIL = .447;
function ironFence(g, W, posts, z, lift = .27) {
  const foot = x => W.groundAt(...at(x, z)) + lift;
  for (const x of posts) { const y = foot(x); g.set('#33363a', .5, .4).box(x, y + .7, z, .07, 1.42, .07); g.set('#5c625c', .55, .3).box(x, y + 1.42, z, .088, .035, .088).cyl(x, y + 1.45, z, .058, .025, 4, .3, 0, Math.PI / 4); }
  for (let i = 0; i + 1 < posts.length; i++) {
    const x = posts[i], w = posts[i + 1] - x, y0 = foot(x), y1 = foot(x + w), y = t => y0 + (y1 - y0) * t, tilt = Math.atan2(y1 - y0, w);
    metal(g, '#2d3033'); for (const [h, t] of [[.1, .04], [.32, .04], [1.25, .05]]) g.box(x + w / 2, y(.5) + h, z, w - .08, t, .045, 0, 0, tilt);
    const n = 2 * Math.round((w - .1) / .326), s = (w - .1) / n;
    for (let k = 0; k < n; k++) { const u = .05 + (k + .5) * s; g.cyl(x + u, y(u / w) + (.32 + 1.4 - s / 2) / 2, z, .0115, 1.08 - s / 2, 7); if (k % 2) g.tor(x + u - s / 2, y((u - s / 2) / w) + 1.4 - s / 2, z, s / 2, .0115, 7, 14, 0, 0, 0, Math.PI); }
    const c = Math.max(1, Math.round((w - .1) / .46)), q = (w - .1) / c; for (let k = 0; k < c; k++) for (const e of [-1, 1]) g.bar([x + .05 + k * q, y((k * q) / w) + .21 - e * .1, z + e * .006], [x + .05 + (k + 1) * q, y(((k + 1) * q) / w) + .21 + e * .1, z + e * .006], .008, 4);
  }
}

// Silvered horizontal boards on the two far sides, over what is left of
// an older brick and stone wall.
function boardFence(g, W, a, b, h, base = 0, tone = '#6d6b68') {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.4)), y0 = W.groundAt(...at(...a)), y1 = W.groundAt(...at(...b)), r = rng(Math.round(a[0] * 100 + b[1]) & 1023);
  g.push(a[0], 0, a[1], 0, Math.atan2(a[1] - b[1], b[0] - a[0]));
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * L / n, y = y0 + (y1 - y0) * (i + .5) / n + base, rows = Math.round((h - base) / .15);
    for (let k = 0; k < rows; k++) g.set(shade(tone, .7 + r() * .45), .95, 0, 0, 3).box(x, y + .08 + k * .15, (r() - .5) * .012, L / n - .006, .142, .035);
    if (base) { const lime = k => g.set(shade('#6d5d52', k), .93, 0, 0, 44); lime(1).box(x, y - base / 2, .05, L / n, base + .1, .34); if (i % 2 || n < 3) lime(.9).box(x, y - base / 2 + .3, .12, .44, base + .7, .46); }
  }
  g.set('#686765', .95, 0, 0, 3); for (let i = 0; i <= n; i++) g.box(i * L / n, y0 + (y1 - y0) * i / n + h / 2, -.08, .1, h, .1);
  g.pop();
}

// White enamel blade in an open steel frame, hung off the street corner.
function blade(g) {
  const x = E - .4, z0 = F + .385, z1 = F + 1.295, y0 = 30.25, y1 = 34.08, m = (z0 + z1) / 2, f = .035;
  g.set('#38393d', .6, .2);
  for (const z of [z0, z1]) g.box(x, (y0 + y1) / 2, z, .07, y1 - y0, .07);
  for (const y of [y0, y1]) g.box(x, y, m, .07, .07, z1 - z0);
  const a = m - .27, b = m + .27, tip = 30.58, foot = 30.84, top = 33.92;
  for (const y of [33.09, 32.18, 31.24]) {
    g.box(x, y, (F + z0) / 2, .06, .06, z0 - F).box(x, y, (z0 + a) / 2, .05, .05, a - z0).box(x, y, (z1 + b) / 2, .05, .05, z1 - b);
    for (const [p, q] of [[z0, a], [z1, b]]) for (const d of [-.16, .16]) g.bar([x, y + d, q], [x, y, p], .014, 4);
    g.box(x, y, F + .03, .18, .3, .06);
  }
  for (const [p, q, t] of [[z0, a, y1], [z1, b, y1]]) g.bar([x, t, p], [x, top, q], .016, 4);
  g.bar([x, y0, z0], [x, foot - .1, a + .12], .016, 4).bar([x, y0, z1], [x, foot - .1, b - .12], .016, 4);
  g.push(x, 0, m, 0, Q); g.set('#232426', .5, .3); solid(g, poly([[-.29, foot - .02], [0, tip - .04], [.29, foot - .02], [.29, top + .02], [-.29, top + .02]]), -.07, .14); g.pop();
  return { x, m, foot, tip, top };
}
function lettering(mesh, { x, m, foot, tip, top }) {
  const h = top - tip, W = 162, HH = Math.round(W * h / .54), Y = y => (top - y) / h * HH;
  const shape = poly([[-.27, foot - tip], [0, 0], [.27, foot - tip], [.27, h], [-.27, h]]);
  const geo = new T.ShapeGeometry(shape), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / .54 + .5, p.getY(i) / h);
  const paint = paintSign(W * 2, HH * 2, '#dfe0d8', c => {
    c.scale(2, 2); millBlade(c, W, Y(foot), HH);
  }, .1);
  for (const e of [-1, 1]) {
    const face = new T.Mesh(geo, paint); face.name = 'mill_and_mine_blade_' + (e < 0 ? 'west' : 'east');
    face.position.set(x + e * .076, tip, m); face.rotation.y = e * Q; face.receiveShadow = true; mesh.add(face);
  }
  const plate = (name, w, hh, px, py, pz, mat, turn = 0) => { const f = new T.Mesh(new T.PlaneGeometry(w, hh), mat); f.name = name; f.position.set(px, py, pz); f.rotation.z = turn; f.receiveShadow = true; mesh.add(f); };
  plate('mill_and_mine_fire_connection', .36, .36, 26.99, 29.33, F + .03, paintSign(160, 160, '#b0283a', c => {
    c.save(); c.translate(80, 80); c.rotate(-Math.PI / 4); c.strokeStyle = '#eee8e2'; c.lineWidth = 6; c.restore(); c.strokeRect(5, 5, 150, 150);
    c.translate(80, 80); c.rotate(Math.PI / 4); c.fillStyle = '#f0ebe5'; c.font = `900 62px ${HUMANIST}`; c.fillText('FDC', 0, 4, 126);
  }, .03), Math.PI / 4);
}

export function millMine(W, add) {
  const g = new Geo(), r = rng(227), y0 = W.groundAt(...at(28, F + .5)), floor = 27.1, walls = [];
  const door = panes = []; g.push(0, 0, F); frontWall(g, r, 26); entrance(g, r, 26.98); const shop = panes = []; garage(g, r, y0); shopWindow(g); panes = null;
  for (const x of [24.19, 26.91, 31.28, 33.9, 39.3]) gooseneck(g, x, 30.2, .01);
  g.pop();
  // Leader head and downspout at the corner.
  const lead = E - .87, foot = y0 + .12;
  g.set('#8f8c83', .5, .3).box(lead, 32.7, F + .15, .34, .3, .28).box(lead, 32.87, F + .15, .4, .05, .33).cyl(lead, 32.46, F + .13, .12, .2, 4, 1.5, 0, Math.PI / 4).cyl(lead, (foot + 32.4) / 2, F + .11, .062, 32.4 - foot, 12);
  for (const y of [28.5, 31.02]) g.box(lead, y, F + .1, .22, .07, .16);
  metal(g).cyl(lead, foot, F + .11, .085, .2, 12).cyl(lead + .1, foot - .02, F + .15, .075, .2, 12, 1, 0, 0, Q);
  yardWall(g, r, floor); sideBuilding(g, r, W, floor); roofs(g, W); patioRoof(g, W);
  canopy(g, W, floor); backRoom(g, floor);
  const sign = blade(g), shelter = [[E - 30, B + 1.2, PLAN.posts + 1.45, .5, 31.75, .1], [-.2, -40, P + 30, F - .1, 31.32, .14], [DOORS[0], -9, DOORS[1], F, 29.6, .45]], roofed = street({ roofs: shelter, lamp: .42, mirror: mirrorGlass([...millPoint(52, 14).slice(0, 1), 29.4, millPoint(52, 14)[1]], 24, .17) });
  g.recordWall(walls, H, 0, E, 0, 31.1, 33); g.recordWall(walls, E, F, E, B, 30.5, 33.4); g.recordWall(walls, E, B, P, B, 27.5, 33.4);
  const mesh = add(g, O[0], 0, O[1], TURN); mesh.name = 'mill_and_mine'; mesh.material = roofed; mesh.userData.solidWalls = walls;
  lettering(mesh, sign);
  // The transom mirrors the sky at full strength. The doors below it and the
  // garage show the street more weakly, over dark rooms.
  const high = door.filter(p => p[2] > 29.6), leaves = door.filter(p => p[2] <= 29.6);
  for (const [name, list, u, k] of [['transom', high, 21.4, .42], ['door', leaves, 21.4, .24], ['shop', shop, 34.5, .27]]) {
    const G = new T.BufferGeometry(), p = list.flatMap(([a, b, c, d, z]) => [a, c, z, b, c, z, b, d, z, a, c, z, b, d, z, a, d, z].map((v, i) => i % 3 === 2 ? v + F : v)); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 2 ? 1 : 0), 3));
    const [x, z] = millPoint(u, -F - 1.3), m = new T.Mesh(G, mirrorPane([x, 28.8, z], 17, k, .3)); m.name = 'mill_and_mine_panes_' + name; mesh.add(m);
  }
  const y = new Geo(); yard(y, W, floor); ironFence(y, W, FENCE, RAIL);
  y.push(PLAN.posts, 0, 0, 0, Q); ironFence(y, { groundAt: () => floor }, [-.25, 2.35, 4.85], 0, 0); y.pop();
  for (const [a, b, h, brick] of BOARDS) boardFence(y, W, a, b, h, brick);
  // Behind the end of the canopy a stair climbs along a wall of dark boards.
  { const foot = W.groundAt(...at(48.5, -31)) + .06, r = rng(29), X = 48.5, Z = -32.4; for (let i = 0; i < 22; i++) y.set(shade('#46322a', .7 + r() * .5), .92, 0, 0, 3).box(X - .4, foot + .1 + i * .19, Z - 3.1, 3.4, .18, .08); for (let i = 0; i < 9; i++) y.set('#3a3431', .85).box(X, foot + .18 * (i + 1), Z - i * .27, 1.3, .05, .3); for (const x of [X - .65, X + .65]) { y.set('#2c2826', .8).bar([x, foot + .95, Z + .3], [x, foot + 2.6, Z - 2.3], .035, 4); for (let i = 0; i < 6; i++) y.bar([x, foot + .15 + i * .33, Z + .2 - i * .5], [x, foot + .98 + i * .33, Z + .2 - i * .5], .022, 4); } }
  const lawn = add(y, O[0], 0, O[1], TURN); lawn.name = 'mill_and_mine_yard'; lawn.material = street({ roofs: shelter, lamp: .85, pale: .4 });
}

// Flat slab and lawn, and what stops a walker.
export function millMineWalk() {
  const fence = (a, b, foot, h) => [...at(...a), ...at(...b), foot, h];
  const deck = [(E + PLAN.slab) / 2, 27.12]; return [[[at(deck[0], -RAMP)[0], deck[1], at(deck[0], -RAMP)[1], at(deck[0], -28.8)[0], deck[1], at(deck[0], -28.8)[1], PLAN.slab - E - .2]], [fence([PLAN.posts + .2, RAIL], [79, RAIL], 26.6, 1.9), fence([PLAN.posts, .2], [PLAN.posts, -4.85], 26.8, 1.75), ...BOARDS.map(([a, b, h]) => fence(a, b, 26.8, h)), ...POSTS.map(w => fence([PLAN.posts - .15, -w], [PLAN.posts + .15, -w], 27, 4))]];
}
