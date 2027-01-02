import { blountFrame, blountCorner } from './blountCourt.js';
import { tickleFrame, tickleParapet, ticklePlant } from './ticklePlant.js';
import { towerFrame, towerPlant } from './summitTowers.js';
import { wallFrame, wallAvenueRoof } from './wallAvenueRoof.js';
import { depotFrame, fairDepot } from './fairDepotRoof.js';
import { frame } from './hiltonPlan.js';
import { hilton, hiltonGarage, hiltonPodium } from './hilton.js';

// Roof frames and survey levels in metres. See references/roof-layouts.md.
// Match the seed, parapet elevation and location together. Some seeds repeat.
const sites = {
  151: [1000, -980, -.04, 420, bell],
  509: [...tickleFrame, 281, ticklePlant],
  819: [...towerFrame, 743, towerPlant, 793],
  427: [-1003.2, 718.6, .375, 565, massey],
  968: [-792.8, 933.7, .696, 834, mcClung, 894],
  996: [-789.7, 697, -.39, 616, stokely, 666],
  909: [...frame, 848, hilton, 894],
  938: [...frame, 402, hiltonGarage],
  435: [...frame, 433, hiltonPodium],
  680: [-112.8, -275.4, .414, 803, henley, 863],
  736: [100.8, -191.7, .419, 689, arnstein],
  499: [141.3, -83.4, .424, 789, clinch],
  536: [385.7, 35.4, .4217, 1270, plaza],
  762: [-222.3, -315.5, -.122, 490, cityHall],
  47: [391.4, -58.1, .4, 640, residence],
  906: [3.9, -636.7, .65, 397, gay],
  478: [261.5, -939, .67, 380, depot],
  641: [207.5, -592.6, .38, 385, oldCity],
  253: [300.4, -169.1, .425, 461, state],
  670: [195.5, -12.7, .41, 466, vents],
  869: [527, 2, .405, 189, southCentral],
  26: [...wallFrame, 500, wallAvenueRoof, 550],
  594: [...depotFrame, 266, fairDepot],
  335: [...blountFrame, 350, blountFlats],
  555: [-797.1, -285.1, -.419, 319, shed],
};

export function roofLayout(part) {
  const site = sites[part[4]];
  if (!site) return;
  const [x, z, angle, top, draw, upper] = site, [u, v] = part[0][0];
  if (Math.hypot(u / 10 - x, v / 10 - z) > 55) return;
  // The surveyed room replaces the corresponding GIS envelope in the render.
  if (upper && part[2] === upper) return { skip: true };
  if (part[2] === top) {
    // At South Central the recorded top is only 5 cm above the membrane.
    const parapet = draw === southCentral ? .05 : draw === towerPlant ? .38 : draw === wallAvenueRoof ? .5 :
      draw === ticklePlant ? tickleParapet : undefined;
    return { x, z, angle, draw, parapet };
  }
}

// Permanent shells go in the yard. The air handlers retain the same tiled
// prototypes and individual shadow ranges as those on unsurveyed roofs.
export function drawLayout(G, { x, z, angle, draw }, base) {
  const c = Math.cos(angle), s = Math.sin(angle), stamps = [];
  function put(kind, u, v, turn = 0, scale = 1, height = scale, bottom = base) {
    stamps.push([kind, x + u * c + v * s, bottom, z - u * s + v * c, angle + turn, scale, height]);
  }
  G.push(x, 0, z, 0, angle);
  draw(G, put, base);
  G.pop();
  return stamps;
}

// 303 Flats. The garage and apartments share a seed. Only the upper
// membrane carries these rows. Each entry gives the first center, step
// along the row and count in a frame parallel to the riverfront wall.
export function blountFlats(G, put) {
  blountCorner(G);
  const rows = [
    // River side
    [6, 7.33, 1.36, -0.02, 6],
    [17.52, 7.14, 1.28, 0.01, 6],
    [30.95, 6.8, 1.31, -0.07, 6],
    [39.2, 5.24, 1.32, -0.04, 5],
    [45.54, 6.48, 1.29, -0.01, 5],
    [68.53, 5.73, 1.3, -0.07, 5],
    [78.46, 5.9, 1.41, -0.04, 5],
    [86.05, 5.33, 1.35, 0, 5],
    // West end by the railroad
    [8.55, 12.86, 0, 1.36, 5],
    [7.35, 25.98, 0, 1.27, 7],
    [8.68, 43.05, 0, 1.31, 6],
    // South of the parking deck
    [7.73, 56.72, 1.33, 0, 5],
    [13.45, 53.18, 1.32, -0.06, 4],
    [18.04, 55.66, 1.4, -0.1, 5],
    [34.25, 52.08, 1.37, 0, 10],
    // East of the garage
    [75.28, 7.77, 0, 1.4, 5],
    [76.84, 7.7, 0, 1.39, 5],
    [73.58, 33.22, 0.01, 1.43, 5],
    [73.51, 46.31, 0.06, 1.23, 10],
    [65.64, 49.86, 0, 1.32, 4],
    [67.36, 49.78, 0, 1.31, 4],
    [71.14, 64.55, 0, 1.42, 5],
    // Wing facing West Blount Avenue
    [66.36, 79.72, 0.07, 1.29, 5],
    [70.03, 79.45, 0.09, 1.33, 6],
    [71.26, 77.23, 0.12, 1.4, 4],
    [40.93, 82.44, 1.39, 0.01, 4],
    [42.66, 87.18, 1.39, 0.02, 5],
    [53.03, 85.11, 1.4, -0.11, 5],
    [54.85, 90.47, 1.4, -0.1, 4],
    [66.4, 93.76, 1.25, 0, 4]
  ];
  for (const [u, v, du, dv, count] of rows) {
    for (let i = 0; i < count; i++) put('cond', u + du * i, v + dv * i, 0, .92, .86);
  }
}

const metal = '#898b86', pale = '#babbb4', dark = '#575852', quarter = Math.PI / 2;

// Vertical sides with a folded coping and a single top, open below the roof.
function room(G, u, v, w, d, bottom, top, color = metal, lid = pale) {
  const wall = top - .14;
  G.set(color, .84, .08, 0, 5);
  for (const t of [-1, 1]) {
    const a = u + t * w / 2, b = v + t * d / 2, x = u - t * w / 2, z = v - t * d / 2;
    G.quad([a, bottom, b], [a, wall, b], [x, wall, b], [x, bottom, b]);
    G.quad([x, bottom, b], [x, wall, b], [x, wall, z], [x, bottom, z]);
  }
  G.set(lid, .76, .12).box(u, top - .08, v, w + .14, .16, d + .14);
}

function massey(G, put, y) {
  for (const t of [-1, 1]) {
    room(G, -12.08, 1.1 + t * 24.45, 4.12, 4.74, y, 59.82, '#85776b', '#76695d');
    room(G, -7.45, 1.25 + t * 21.5, 4, 6.24, y, 60.86, '#a39583', '#998674');
    put('mush', 21.3, t * 26);
  }
  room(G, -8, 3.2, 2.6, 8.8, y, 59.68, '#8a7d6c', '#a6937e');
  put('rtuM', -10.55, 3, quarter);
}

function mcClung(G, put, y) {
  room(G, 0, .88, 13.1, 13.3, y, 89.62, '#777672');
  room(G, 0, .88, 4.6, 4.6, 89.62, 89.98);
  G.set(metal, .55, .5).cyl(5.54, 91.95, .43, .085, 4.7, 8);
  G.box(5.54, 91.86, .43, .12, .12, 2.1);
  for (const v of [-.6, 1.45]) G.box(5.54, 91.82, v, .22, 1.65, .56);
}

function roundedRoom(G, length, radius, y, h, both) {
  const rim = [];
  function arc(x, start) {
    for (let i = 0; i <= 20; i++) {
      const a = start + i * Math.PI / 20;
      rim.push([x + radius * Math.cos(a), radius * Math.sin(a)]);
    }
  }
  arc(length, -quarter);
  if (both) arc(0, quarter);
  else rim.push([0, radius], [0, -radius]);
  rim.forEach(([a, b], i) => {
    const [x, z] = rim[(i + 1) % rim.length];
    G.set('#b2ab9b', .85, 0, 0, 15).quad([a, y, b], [a, h, b], [x, h, z], [x, y, z]);
    G.set('#888681').tri([length / 2, h, 0], [x, h, z], [a, h, b]);
    G.set(pale).bar([a, h, b], [x, h, z], .13, 6, 1, true);
  });
}

// The flat sides of the two rounded enclosures face one another.
function stokely(G, put, y) {
  for (const [u, t, h] of [[-15.65, -1, 66.4], [17.35, 1, 66.43]]) {
    G.push(u, 0, 2.55, 0, t < 0 ? Math.PI : 0);
    roundedRoom(G, 4.74, 3.9, y, h, false);
    G.pop();
  }
  G.push(-3.8, 0, -13.58);
  roundedRoom(G, 7.6, 4.15, y, 65.52, true);
  G.pop();
  for (const t of [-1, 1]) put('cond', t * 4.85, -13.5, 0, 1.2, 1.3, 65.52);
  put('rtuM', 0, -15.1, 0, 1, .94, 65.52);
  room(G, -.7, -10.54, 5.8, 2.3, 65.52, 67.16);
}

function henley(G, put, y) {
  room(G, -1.45, .7, 12.3, 14.7, y, 85.83);
  room(G, -.75, .6, 1.65, 13.9, 85.83, 86.96);
  room(G, -12.4, 6.55, 6, 2.8, y, 82.64, dark, '#885641');
  for (const t of [-1, 1]) {
    G.set(pale).box(t * 4.58, y + 1.68, 13.35, .2, 3.4, 10.6);
    put('tower', 1.98 * t, 14.8, quarter, 1.13, 1.52);
  }
  G.box(0, y + 1.68, 18.55, 9, 3.4, .2);
}

function clinch(G, put, y) {
  room(G, .1, 11.4, 7.65, 5.7, y, 82.08);
  for (const t of [-1, 1]) {
    G.set('#c3bfb2').box(6.24 * t, y + 1.69, -5.2, .24, 3.42, 9.95)
      .box(0, y + 1.69, -5.2 + 4.84 * t, 12.3, 3.42, .25);
    put('rtuM', -2.38, -5.62 + 1.18 * t, 0, 1.22, 1.95);
  }
  put('tower', 2.8, -5.5, quarter, 1.36, 1.69);
}

function arnstein(G, put, y) {
  room(G, .8, 9.29, 5.1, 2.7, y, 72.8, dark, metal);
  for (const u of [-10.26, -8.93]) for (const v of [.1, 1.53, 2.96, 4.39]) put('cond', u, v, 0, 1, 2);
  for (const u of [4.2, 8.1]) put('rtuM', u, 4.67, 0, 1.17, 1.9);
  for (const u of [-6.42, 5.12]) put('rtuS', u, 9.12, quarter, 1, 1.8);
  for (const u of [-3.45, -1.87, 1.8, 3.47]) for (const v of [-2.91, -1.26]) put('mush', u, v, 0, 1.14, 1.95);
}

// The central drum and sign screen are part of plaza.js. Four low grids
// flank the screen, joined by two runs with a dogleg at each end.
function plaza(G, put, y) {
  G.set('#888e90', .6, .45);
  for (const t of [-1, 1]) {
    const v = t * 6.7;
    G.box(0, y + .17, v, 29.2, .36, .42);
    for (const s of [-1, 1]) {
      G.push(18.76 * s, y, v + t * 2.25, 0, -.52 * s * t);
      G.box(-3.21 * s, .16, 0, 3.26, .34, .42);
      for (let i = -1; i <= 1; i++) {
        G.box(i * 1.69, .18, 0, .17, .36, 5.12);
        G.box(0, .15, i * 2.49, 3.48, .32, .15);
      }
      G.pop();
    }
  }
  room(G, 10.22, 2.1, 3.7, 8.35, y, 128.32, metal, '#babbb8');
  room(G, -8.75, 2.4, 1.38, 2.3, y, 129.16);
  room(G, 3.27, -13, 1.14, 4.2, y, 128.02);
}

function cityHall(G) {
  // The two long rows in the aerial sit on the shoulders of a shallow valley.
  const section = [[-19.67, 47.86], [-14.95, 49.16], [-4, 48.2], [8.17, 48.93], [11.38, 47.86]];
  for (let i = 1; i < section.length; i++) {
    const [a, b] = section[i - 1], [c, d] = section[i];
    G.set(i === 1 || i === 4 ? '#803a34' : '#676563', .89)
      .quad([a, b, -8.1], [a, b, 15.8], [c, d, 15.8], [c, d, -8.1]);
  }
  for (const [u, h, color] of [[-10.9, 49.19, '#dedbd1'], [2.99, 49.08, '#888c88']]) {
    for (let i = 0; i < 9; i++) {
      const v = -5.75 + i * 2.28;
      room(G, u, v, 2.18, 1.24, 48.45, h, dark, color);
    }
  }
  for (const u of [-5.97, -1.24]) room(G, u, 9.4, 2.36, 2.22, 48.12, 49.44);
}

function residence(G, put) {
  for (let i = 0; i < 4; i++) put('cond', -3.6 + 1.58 * i, -32);
  for (const v of [-22, -11, 1, 10, 22]) put('stack', 2, v);
}

function gay(G, put) {
  for (const [u, v] of [[-.2, -2.5], [4.5, 0], [.25, 5.55]]) put('mush', u, v);
  for (const v of [-6, 1.2, 6.7]) put('stack', -4, v);
}

function depot(G, put, y) {
  room(G, 2.13, -6.1, 3.45, 4.4, y, 40.13);
  for (let i = 0; i < 9; i++) put('cond', -.45, -19.2 + i * 3.5);
  for (const u of [-1.8, 1.17]) put('rtuS', u, 17.6);
}

function oldCity(G, put, y) {
  room(G, 4.97, -2.85, 3.55, 4.12, y, 42.35, dark, '#555755');
  for (const v of [-6.4, -8.1]) put('cond', 4.9, v);
}

function state(G, put) {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) put('cond', 1.8 + 1.5 * i, -8.5 + j * 1.45);
  for (let i = 0; i < 4; i++) put('cond', 10.25, -.7 + 1.6 * i);
}

function vents(G, put) {
  for (const u of [-.48, 2.05]) for (const v of [-5, -3.8, -1.7, -.5, 1.55, 2.75, 4.22]) put('stack', u, v, 0, 1.45, 1.6);
}

function shed(G) {
  // A single falling plane, clear of the parapet at each end.
  G.set('#a29e93', .77, .18, 0, 5).quad([-19.61, 31.88, -8.28], [-19.61, 30.84, 7.88], [19.36, 30.84, 7.88], [19.36, 31.88, -8.28]);
}

// Low units on the six-sided roof west of South Central. Heights are
// scaled independently from footprints (references/roof-layouts/downtown.md).
function southCentral(G, put) {
  put('mush', -7.4, -10.18, 0, .74, .66);
  put('cond', -.16, -4.66, 0, .86, .81);
  put('cond', -1.54, -3.55, 0, .9, .81);
  put('cond', -1.21, -1.71, 0, .92, .74);
  put('rtuS', 1.12, -2.49, 0, 1.07, .7);
  put('cond', 1.51, -1.04, 0, .76, .8);
  put('stack', -.44, -.22, 0, 1, 1.5);
  put('rtuS', -3.17, 2.19, Math.PI, .94, .54);
  put('stack', -2.58, 4.27, 0, 1, .9);
}

// South Bell Street. Condensers repeat at 5.5 m on the south wing
// and 5.85 m on the east wing, with shorter groups at the ends.
function bell(G, put) {
  const place = (u, v) => put('cond', u, v, 0, .83, .87);
  for (let i = 0; i < 6; i++) {
    const u = -23 + 5.5*i, v = 14.62 + .14*i;
    for (const s of [-1, 1]) {
      place(u + s*.61, v + 1.61);
      if (i === 0 && s === -1) place(u - 1.61, v - .24);
      else {
        place(u + s*1.61, v - .69);
        place(u + s*1.61, v + .47);
      }
    }
    place(u, v - .3);
    if (i < 5) place(u + (i === 1 ? .72 : .29), v - 1.52);
  }
  for (const [u, v, count] of [
    [10.91,-22.56,8], [10.71,-16.75,9], [10.57,-10.87,8],
    [10.31,-5.04,9], [10.04,.79,8], [9.9,6.61,6]
  ]) {
    place(u, v);
    for (const s of [-1, 1]) {
      place(u + .59*s, v + 1.69);
      place(u + 1.61, v + .57*s);
    }
    if (v < -20) {
      for (const offset of [-.78,.58,2]) place(u + offset, v - 1.62);
    } else if (count === 6) place(u, v - 1.56);
    else {
      for (const s of [-1, 1]) place(u + .6*s, v - 1.61);
      if (count === 8) place(u - 1.72, v);
      else for (const s of [-1, 1]) place(u - 1.72, v + .6*s);
    }
  }
}
