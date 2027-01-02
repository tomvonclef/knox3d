import { ShapeUtils, Vector2 } from 'three';
import { FRAME } from './kaoGround.js';
import profiles from './roofProfiles.json' with { type: 'json' };

// Brick elevations of the Min H. Kao building and its auditorium, in the
// frame of src/roofProfiles.json: u crosses the building, v runs along it
// and -v faces Cumberland Avenue. The outline, eaves and terraces are the
// surveyed ones. The floor spacing comes from the drum's sunshades. See
// references/university/the-hill.md for the openings that no photograph shows.
export { FRAME };
export const BANDS = [14.1, 18.35, 22.6, 26.85, 31.1, 35.35];
export const EAVE = 38.75, TERRACE = 19.8, COPING = 20.4;
export const BRICK = ['#9a6049', .9, 0, 0, 16];
const STONE = ['#c4b599', .85], PANEL = ['#c3c8c9', .5, .2], GLASS = ['#26313a', .14, .1], SASH = ['#a4aaab', .5, .3];
const UP = BANDS.slice(2), SILL = 2.95;

const MAIN = [
  [-31.4, -40], [-19.55, -40], [-19.55, -34.1], [-9.9, -34.1], [-9.9, -40], [3.8, -40], [4, -29.75],
  [8.8, -29.8], [8.8, -28.2], [10.6, -27.9], [10.8, -22.1], [15, -22], [15, -10], [9.6, -10], [9.6, -2.5],
  [15, -2.5], [15, 9.3], [9.6, 9.3], [9.6, 16.7], [15, 16.7], [15, 28.5], [9.6, 28.5], [9.6, 33],
  [-9.8, 33], [-10.2, 2.7], [-31.1, 1.6]
];
const HALL = [[-30.6, 25], [-15.2, 25.6], [-15.4, 55.2], [-21.9, 55.4], [-21.9, 58.1], [-30.5, 58.1]];
// Low roofs between the gables: outline, and the edges that carry a wall.
export const TERRACES = [
  [[-19.55, -40], [-9.9, -40], [-9.9, -34.1], [-19.55, -34.1]],
  [[15, -10], [15, -2.5], [9.6, -2.5], [9.6, -10]],
  [[15, 9.3], [15, 16.7], [9.6, 16.7], [9.6, 9.3]],
  [[15, 28.5], [15, 34.6], [9.6, 34.6], [9.6, 28.5]]
];
// The strip between the south wall and the Dougherty podium.
export const LINK = [-9.8, 33, 10, 36.4], LINK_TOP = 20.2;

// Rectangles as [start, end, bottom, top, columns, rows], measured from the
// first corner of the edge.
const each = (levels, a, b, nx = 2, ny = 3, h = SILL) => levels.map(y => [a, b, y - h, y, nx, ny]);
const lower = (a, b) => each(BANDS.slice(0, 2), a, b);
const ribbon = (a, b) => UP.map(y => [a, b, y - 1.95, y, Math.round((b - a) / 1.6), 2]);
const OPEN = {
  2: each(UP, .35, 9.3, 6),                                   // recess above Cumberland
  4: [[11.6, 13.2, 32.5, 35.35, 2, 3]],
  5: [[3.2, 6.4, 32.3, 35, 3, 1]],
  6: [[.6, 3.8, 32.3, 35, 3, 1]],
  9: each(BANDS, .3, 5.4, 3),
  10: each(BANDS, .35, 1.9),
  11: lower(5.1, 7.1),
  13: each(UP, .35, 7.15, 4),
  15: lower(4.9, 6.9),
  17: each(UP, .35, 7.05, 4),
  19: lower(4.9, 6.9),
  21: each(UP, .35, 4.1, 3),
  22: [...each(UP, 3.4, 5.8), ...each(UP, 13.6, 16)],
  23: ribbon(9, 29.6),                                        // courtyard, open north of the bridge
  24: ribbon(.7, 19.2),
  25: [...each(UP.slice(1), 1.6, 3.2), ...each(UP.slice(1), 7.2, 8.8), ...each(UP.slice(1), 12.8, 14.4),
    ...each(UP.slice(1), 18.2, 19.8), [24.3, 29.3, 24.1, 35.35, 4, 8], ...each(UP.slice(1), 32, 32.75, 1)]
};
const HALL_OPEN = {
  0: each(UP.slice(1), 3, 5.4),
  1: each(UP.slice(1), 12, 13.4).concat(each(UP.slice(1), 20, 21.4)),
  2: each(UP.slice(1), 2.1, 4.5),
  4: [[6.4, 8.3, 27.3, 36.2, 1, 5]],
  5: [[.3, 2.3, 27.3, 36.2, 1, 5], ...[7, 12, 17, 22, 27].flatMap(t => [[t, t + .55, 33.4, 35.35, 1, 2], [t + 1.1, t + 1.65, 33.4, 35.35, 1, 2]]),
    [11, 14.4, 26.5, 29.5, 4, 1], [18, 21.4, 26.3, 29.3, 4, 1]]
};
// Projecting window stacks: edge, centre along it.
export const BAYS = [[0, 5.9], [4, 6.9], [11, 6.1], [15, 5.9], [19, 5.9]];

// Brick between y0 and y1 with real openings, each set back behind a reveal.
function face(g, a, b, y0, y1, open = [], bands = BANDS) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  g.push(a[0], 0, a[1], 0, Math.atan2(a[1] - b[1], b[0] - a[0]));
  const cut = open.filter(o => o[3] > y0 && o[2] < y1);
  const ys = [...new Set([y0, y1, ...cut.flatMap(o => [o[2], o[3]])])].filter(y => y >= y0 && y <= y1).sort((p, q) => p - q);
  const wall = (s, e, p, q) => e - s > .001 && g.quad([s, p, 0], [s, q, 0], [e, q, 0], [e, p, 0]);
  g.set(...BRICK);
  for (let i = 0; i + 1 < ys.length; i++) {
    const m = (ys[i] + ys[i + 1]) / 2;
    let s = 0;
    for (const o of cut.filter(o => o[2] < m && o[3] > m).sort((p, q) => p[0] - q[0])) {
      wall(s, o[0], ys[i], ys[i + 1]);
      s = o[1];
    }
    wall(s, L, ys[i], ys[i + 1]);
  }
  for (const y of bands) {
    if (y < y0 + .4 || y > y1) continue;
    let s = 0;
    const strip = e => e - s > .05 && g.set(...STONE).box((s + e) / 2, y + .13, -.03, e - s, .26, .1);
    for (const o of cut.filter(o => o[2] < y && o[3] > y + .02).sort((p, q) => p[0] - q[0])) { strip(o[0]); s = o[1]; }
    strip(L);
  }
  for (const [s, e, p, q, nx, ny] of cut) {
    const w = e - s, h = q - p, x = (s + e) / 2, y = (p + q) / 2;
    g.set(...GLASS).box(x, y, .2, w, h, .04);
    g.set('#8a8f90', .6, .2);
    g.box(s + .03, y, .1, .06, h, .22).box(e - .03, y, .1, .06, h, .22);
    g.box(x, q - .03, .1, w, .06, .22).box(x, p + .03, .08, w, .06, .3);
    g.set(...SASH);
    for (let k = 1; k < nx; k++) g.box(s + w * k / nx, y, .15, .07, h, .08);
    for (let k = 1; k < ny; k++) g.box(x, p + h * k / ny, .15, w, .06, .08);
  }
  g.pop();
}

// Four windows in a pale metal frame that hangs clear of the brick.
function bay(g, a, b, t) {
  g.push(a[0], 0, a[1], 0, Math.atan2(a[1] - b[1], b[0] - a[0]));
  const w = 3.6, d = .85, y0 = 19.7, y1 = 36.15;
  g.set(...PANEL).box(t, (y0 + y1) / 2, -d / 2, w, y1 - y0, d);
  g.box(t, y1 + .04, -d / 2, w + .16, .1, d + .16);
  for (const y of UP) {
    const p = y - (y === UP[0] ? 2.3 : SILL), h = y - p, m = (y + p) / 2;
    g.set(...GLASS).box(t, m, -d - .01, 2.7, h, .04);
    for (const s of [-1, 1]) g.box(t + s * (w / 2 + .01), m, -d * .55, .04, h, .55);
    g.set(...SASH);
    for (const x of [-1.35, 0, 1.35]) g.box(t + x, m, -d - .05, .08, h, .07);
    for (let k = 0; k <= 3; k++) g.box(t, p + h * k / 3, -d - .05, 2.7, .06, .07);
    g.set('#a9b0b2', .5, .25).box(t, p - .65, -d - .015, .04, 1.1, .03);
  }
  g.pop();
}

function shelf(g, a, b, s, e, levels) {
  g.push(a[0], 0, a[1], 0, Math.atan2(a[1] - b[1], b[0] - a[0]));
  g.set('#c9cecf', .45, .3);
  for (const y of levels) {
    g.box((s + e) / 2, y - .62, -.42, e - s, .07, .84);
    for (let t = s + .8; t < e; t += 3.2) g.box(t, y - .7, -.4, .06, .12, .76);
  }
  g.pop();
}

function cap(g, ring, y, color, hole = []) {
  const all = [...ring, ...hole], V = r => r.map(p => new Vector2(...p));
  g.set(color, .92);
  for (const t of ShapeUtils.triangulateShape(V(ring), hole.length ? [V(hole)] : [])) {
    const [a, b, c] = t.map(i => all[i]);
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    g.tri(...(up ? [a, b, c] : [a, c, b]).map(([u, v]) => [u, y, v]));
  }
}

function terraces(g) {
  for (const [i, ring] of TERRACES.entries()) {
    const [a, b] = ring, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    face(g, a, b, 7, COPING - .1, i ? lower(L / 2 - 1, L / 2 + 1) : [], BANDS.slice(0, 2));
    if (i === 3) face(g, b, ring[2], 7, COPING - .1, [], BANDS.slice(0, 2));
    cap(g, ring, TERRACE, '#8b8d89');
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, along = a[1] === b[1];
    const out = i ? [-.17, 0] : [0, .17];
    g.set(...BRICK).box(x + out[0], 20.05, z + out[1], along ? L : .32, .6, along ? .32 : L);
    g.set(...STONE).box(x + out[0], COPING, z + out[1], along ? L : .46, .14, along ? .46 : L);
  }
  const [u0, v0, u1, v1] = LINK;
  g.set(...BRICK).box((u0 + u1) / 2, (LINK_TOP + 7) / 2, (v0 + v1) / 2, u1 - u0, LINK_TOP - 7, v1 - v0);
  g.set('#8b8d89', .92).box((u0 + u1) / 2, LINK_TOP + .01, (v0 + v1) / 2, u1 - u0 - .1, .04, v1 - v0);
  g.set(...STONE).box(u1 - .1, LINK_TOP + .1, (v0 + v1) / 2, .36, .16, v1 - v0);
}

// The way in from Middle Way: a tall glazed bay with a porch and an awning.
function westEntrance(g) {
  const v = -25.2;
  g.set(...PANEL).box(-32.3, 31.35, v, 2.1, .2, 5);
  g.set(...GLASS).box(-33.25, 27.6, v, .05, 7.4, 4.8);
  for (const s of [-1, 1]) g.box(-32.3, 27.6, v + s * 2.43, 2, 7.4, .05);
  g.set(...SASH);
  for (let k = 0; k <= 4; k++) g.box(-33.3, 27.6, v - 2.4 + 1.2 * k, .1, 7.5, .09);
  for (const y of [23.85, 26.4, 27.9, 29.6, 31.2]) g.box(-32.3, y, v, 2.14, .1, 4.96);
  g.set('#b9bebf', .5, .3).box(-34.2, 26.7, v, 1.9, .16, 3.4);
  for (const s of [-1, 1]) g.bar([-33.3, 28, v + s * 1.4], [-35, 26.8, v + s * 1.4], .035);
  // stone panel high in the gable
  g.set(...STONE).box(-31.42, 39.6, v, .1, 2.4, 2.1);
}

// Flat steel canopy along the auditorium, seen in the survey at 32.4 m.
function hallCanopy(g) {
  const top = 32.4;
  g.set('#c7cccd', .5, .25).box(-32.55, top - .08, 42.2, 3.9, .16, 30.6);
  g.box(-34.45, top - .25, 42.2, .14, .5, 30.6);
  g.set('#8e9596', .5, .4);
  for (let v = 28; v < 57.5; v += 3.55) {
    g.box(-32.5, top - .33, v, 3.8, .34, .16);
    g.bar([-30.5, top - 1.6, v], [-33.2, top - .5, v], .05);
  }
}

// An enclosed bridge joins the two wings high over the courtyard passage.
function skybridge(g) {
  const v = 27.25, w = 5.6, u = -12.5, y0 = 22.6, y1 = 36.2;
  g.set(...PANEL).box(u, (y0 + y1) / 2, v, w, y1 - y0, 2.9);
  for (const s of [-1, 1]) {
    const z = v + s * 1.46;
    for (const y of BANDS.slice(3)) {
      g.set(...GLASS).box(u, y - 1.3, z, 5.1, 2.5, .05);
      g.set(...SASH);
      for (let k = 0; k <= 4; k++) g.box(u - 2.55 + 1.275 * k, y - 1.3, z, .08, 2.5, .12);
      g.box(u, y - 1.3, z, 5.1, .06, .12);
    }
  }
  g.set('#8b8d89', .9).box(u, y1 + .06, v, w, .14, 3.1);
}

export function kaoWalls(g) {
  const [x, z, yaw] = FRAME;
  g.push(x, 0, z, 0, yaw);
  MAIN.forEach((a, i) => face(g, a, MAIN[(i + 1) % MAIN.length], 7, EAVE, OPEN[i]));
  HALL.forEach((a, i) => face(g, a, HALL[(i + 1) % HALL.length], 17, EAVE, HALL_OPEN[i]));
  // open over the mechanical well that src/roofProfiles.js draws
  const [u0, v0, u1, v1] = profiles.kao.well.rect;
  cap(g, MAIN, EAVE - .15, '#8b8d89', [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  cap(g, HALL, EAVE - .15, '#8b8d89');
  for (const [i, t] of BAYS) bay(g, MAIN[i], MAIN[i + 1], t);
  shelf(g, MAIN[23], MAIN[24], 9, 29.6, UP);
  shelf(g, MAIN[24], MAIN[25], .7, 19.2, UP);
  terraces(g);
  westEntrance(g);
  hallCanopy(g);
  skybridge(g);
  // rainwater pipes at the inside corners seen from Cumberland Avenue
  g.set('#8d8a84', .6, .3);
  for (const [u, v] of [[-31.5, -38.6], [-31.5, -31.2], [15.1, -21.8], [15.1, -2.3], [15.1, 16.9]])
    g.box(u, 27.5, v, .12, 22, .12);
  // stone course and louvre at the head of the north gables
  g.set('#6f7375', .7).box(-3, 38.2, -40.08, 2.3, 2.7, .1);
  g.set('#969b9c', .6);
  for (let k = 0; k < 13; k++) g.box(-3, 36.95 + k * .2, -40.16, 2.2, .07, .08);
  g.pop();
}

// The map data keeps the footprints. These meshes stand in for the generic walls.
export const kaoWing = ([, , top, , seed]) => seed === 625 && (top === 386 || top === 197 || top === 202);
