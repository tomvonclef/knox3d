// 121–131 W Jackson. Three roof slopes, each falling toward the railway,
// behind five different street fronts. Local x increases toward Central.
// Heights from 2570597NE, openings from the 2018 and 2019 photographs.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, solid } from './market.js';
import { poly, ring, teeth, up } from './church.js';
import { paintSign, signArrow } from './signs.js';
import { roofColor } from './roofColor.js';

const turn = .659, Q = Math.PI / 2, front = -37.88, west = 23.12, east = 70.31;
const skew = Math.atan(.111), back = x => -72.7 - .111 * x;
const red = '#68352c', dark = '#272728', ivory = '#b6a891', cream = '#c1b6a6';
// The walls toward the railway are black with a century of soot. One bay
// was painted a grayish pink. Colors from photographs of December 2026.
const soot = '#4a3c37', rose = '#6e5852', rust = '#6a3a32';
const brick = (g, color = red) => g.set(color, .91, 0, 0, color === soot ? 37 : color === rose ? 23 : 16);
const stone = (g, color = ivory) => g.set(color, .88, 0, 0, 15);
const iron = g => g.set('#252729', .62, .36);

// Each facade is pierced all the way through. The sash lies back from the
// face of the wall and the glass at the crown follows the cut-out.
function facade(g, r, outline, color, detail) {
  const shape = poly(outline);
  function window(x, y, w, h, arch, nx, ny, frame = dark, blind = .22, depth = .18) {
    shape.holes.push(hole(x, y, w, h, arch));
    glazed(g, r, x, y + h / 2, w, h, nx, ny, { z: -depth, frame, blind, cloth: '#a49a86', on: .19 });
  }
  detail(window);
  brick(g, color); solid(g, shape, -.29, .29);
}

function pier(g, x, y, h, w, color) {
  stone(g, color).box(x, y + h / 2, .04, w, h, .29);
  for (const [dy, width, height] of [[.19, .1, .38], [h - .54, .09, .09], [h - .3, .05, .34], [h - .07, .19, .14]]) {
    g.box(x, y + dy, .065, w + width, height, .34);
  }
}

// The ground floor has transoms above the display windows, recessed doors
// and the narrow prism-glass strip visible at the foot of the east bay.
function shop(g, window, a, b, count, floor, trim, awning) {
  const span = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const x = a + span * (i + .5), w = span - .52, p = w / 3;
    for (const s of [-1, 0, 1]) {
      const u = x + p * s;
      window(u, 27.53, p - .13, 1.01, 0, 1, 1, '#592a20', .12);
      if (s) {
        window(u, floor + .63, p - .12, 26.75 - floor, 0, 1, 1, ivory, .45);
        stone(g, trim).box(u, floor + .55, .045, p, .11, .19);
        if (a >= 55) g.set('#474c47', .42, .35).box(u, floor + .24, .03, p - .24, .34, .07);
      } else {
        window(x, floor, p - .1, 27.36 - floor, 0, 2, 2, '#4d2922', 0, .47);
        g.set('#522920').box(x, floor + .42, -.39, p - .06, .83, .12);
        g.set('#957a46', .4, .63).box(x + p * .29, floor + 1.13, -.34, .042, .44, .08);
        stone(g).box(x, floor - .09, -.19, p + .04, .18, .7);
      }
    }
    for (const s of [-1, 1]) g.set('#552822').box(x + s * p / 2, (floor + 28.55) / 2, .02, .1, 28.55 - floor, .16);
    g.set('#5e3025').box(x, 27.44, .022, w, .13, .18);
    if (awning) {
      g.set('#a29173', .89).box(x, 28.65, .97, w, .07, 2.22, .48).box(x, 27.97, 1.95, w, .39, .06);
      for (let t = x - w / 2 + .18; t < x + w / 2; t += .24) g.set('#745b44').box(t, 28.68, .99, .047, .048, 2.19, .48);
    }
  }
  for (let i = 0; i <= count; i++) pier(g, a + span * i, 23.04, 5.91, .46, trim);
  const mid = (a + b) / 2, width = b - a;
  stone(g, trim).box(mid, 29.35, .05, width, .75, .29).box(mid, 29.81, .11, width + .06, .17, .37);
  stone(g, shade(trim, .8)); teeth(g, a + .3, b - .3, 29.36, .2, .41, .22, .28, .04);
}

function arcade(g, window, a, b, n, dressed) {
  const span = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const x = a + span * (i + .5), w = i === 1 && dressed ? 2.1 : dressed ? 1 : span - .99;
    // Double sashes below the round-headed lights.
    const count = dressed ? (i === 1 ? 2 : 1) : 2;
    for (let j = 0; j < count; j++) {
      const width = dressed ? 1 : .67, u = x + (j - (count - 1) / 2) * (dressed ? 1.34 : .79);
      window(u, 30.03, width, 2.45, 0, dressed ? 2 : 1, dressed ? 3 : 2, ivory);
    }
    const sill = dressed ? w + .18 : 1.66, head = w / 2;
    stone(g).box(x, 29.98, .06, sill, .13, .23).box(x, 32.68, .032, sill + .25, .31, .24);
    window(x, 34.01, w, 2.23 + head, 2, dressed && i === 1 ? 5 : 2, dressed ? 3 : 2, ivory, .09);
    stone(g).box(x, 33.95, .047, sill + .02, .14, .26);
    stone(g, dressed ? cream : '#85463a'); ring(g, x, 36.24, head + .29, head, -.04, .16);
    stone(g, dressed ? '#a3957f' : ivory); ring(g, x, 36.24, head + .355, head + .29, .01, .14);
    g.box(x, 36.24 + head + .18, .137, .26, .46, .14);
    for (const s of [-1, 1]) g.box(x + s * (head + .18), 36.16, .07, .4, .27, .27);
    if (!dressed) {
      for (let j = -1.5; j <= 1.5; j++) {
        brick(g, '#45241e').box(x + j * .39, 33.12, .014, .22, .48, .044);
        stone(g, '#9a6947'); ring(g, x + j * .39, 33.35, .18, .11, -.02, .105);
      }
    }
  }
}

function attic(g, window, a, b, n) {
  const step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const x = a + (i + .5) * step;
    window(x, 38.15, .52, 1.12, 2, 1, 1, '#7e7061', .04);
    brick(g, '#763e2f'); ring(g, x, 39.01, .398, .264, -.1, .18);
    stone(g).box(x - step / 2, 38.86, .038, .25, .14, .17);
  }
  stone(g).box((a + b) / 2, 38.1, .043, b - a + .11, .1, .2);
}

function jackson(g, r) {
  g.push(0, 0, front);
  facade(g, r, [[west, 22.6], [east, 22.6], [east, 40], [63.1, 40], [63.1, 40.8], [60.7, 40.8],
    [60.7, 41.45], [57, 41.45], [57, 40.8], [47.42, 40.66], [47.42, 43.36], [38.55, 43.36], [38.55, 40], [west, 40]], red, window => {
    shop(g, window, 23.44, 38.29, 2, 23.83, '#978772', true);
    shop(g, window, 38.89, 54.8, 3, 23.73, '#424341', false);
    shop(g, window, 55.38, 69.96, 2, 23.93, '#bbaa90', false);
    arcade(g, window, 23.78, 38.06, 6, false);
    arcade(g, window, 55.38, 62.68, 3, false);
    arcade(g, window, 62.93, 70.23, 3, true);
    attic(g, window, 23.59, 38.23, 14);
    attic(g, window, 47.82, 54.9, 7);
    attic(g, window, 55.42, 62.64, 7);
    for (const x of [64.14, 65.72, 66.57, 67.42, 69.13]) {
      window(x, 38.31, .54, .97, 2, 1, 1, ivory, 0);
      stone(g).box(x, 38.28, .04, .73, .09, .15);
    }
    // 125 and 127 share the dark metal cornice, but only one rises above it.
    for (const [x, width] of [[40.97, 2.2], [43.96, 2.07], [46.36, 1.14], [48.62, 1.25], [51.12, 2.04], [53.96, 1.23]]) {
      for (const y of [30.04, 34.04]) {
        window(x, y, width, 2.54, 0, width > 2 ? 3 : 2, 2, '#4d2924', .12);
        stone(g).box(x, y - .02, .048, width + .19, .127, .25);
        g.set('#40231f').box(x, y + 2.08, -.105, width, .1, .12);
      }
      g.set('#544544').box(x, 32.8, .012, width + .17, .29, .075);
      brick(g, '#753e32').box(x, 33.44, .02, width * .91, .68, .091);
      iron(g).box(x - width * .53, 36.33, .043, .23, .48, .2);
    }
    for (const x of [40.48, 42.21, 43.89, 45.7]) window(x, 38.08, 1.22, 2, 0, 2, 2, '#502923');
    for (let i = 0; i < 8; i++) {
      const x = 39.39 + i * 1.04;
      window(x, 40.99, .5, 1.1, 2, 1, 1, '#542921');
      stone(g).box(x - .52, 41.74, .023, .24, .14, .15);
    }
    for (const x of [41.35, 44.39, 49.3, 52.36]) {
      const y = x < 47 ? 42.47 : 40.04;
      g.set('#466471').cyl(x, y, .04, .29, .14, 12, 1, Q);
      g.set('#1d2325').cyl(x, y, .1, .197, .055, 12, 1, Q);
    }
  });
  for (const [a, b, y] of [[west, 38.55, 40], [38.55, 47.42, 43.36], [47.42, 57, 40.74], [57, 60.7, 41.45], [60.7, 63.1, 40.8], [63.1, east, 40]]) {
    stone(g, '#85766a').box((a + b) / 2, y, -.1, b - a, .15, .56);
  }
  for (const x of [57.45, 58.32, 59.19, 60.06]) {
    brick(g, '#311f1b').box(x, 40.98, .008, .33, .33, .058);
    stone(g).box(x, 40.79, .07, .39, .075, .15);
  }
  for (const x of [63.08, 69.96]) {
    pier(g, x, 39.45, 1.52, .53, '#a59684');
    for (const y of [32.9, 34.04, 37.65]) stone(g).box(x, y, .054, .48, .38, .29);
  }
  iron(g).box(46.83, 37.06, .112, 16.25, .62, .44).box(46.83, 37.53, .35, 16.54, .24, .96);
  teeth(g, 38.8, 54.87, 37.33, .49, .49, .14, .22, .41);
  stone(g).box(42.99, 40.61, .033, 8.67, .17, .21);
  g.pop();
}

// The brick on the parking lot side was once painted. Only portions of the
// old whitewash survive, interrupted by horizontal courses of corbels.
function eastWall(g, r) {
  g.push(east, 0, 0, 0, Q);
  const a = -front, b = -back(east);
  const steps = [[a, 40.03], [43.5, 39.68], [48.7, 39.43], [53.7, 39.05], [59.1, 38.78], [66.8, 38.42], [74.3, 38.1]];
  const edge = steps.flatMap(([x, y], i) => {
    const end = steps[i + 1]?.[0] ?? b;
    stone(g, '#71645a').box((x + end) / 2, y, -.14, end - x, .105, .44);
    return [[x, y], [end, y]];
  });
  facade(g, r, [[a, 22.45], [b, 22.45], ...edge.reverse()], soot, window => {
    for (const [x, y, w, h] of [[41.4, 25.2, 1.12, 2.12], [45.6, 25.2, 1.2, 2.12], [49.75, 30.06, .88, 1.55],
      [55.59, 30.46, .6, 1.07], [63.49, 29.96, 1.3, 2.7], [52.39, 36.69, .86, 1.62],
      ...[52.39, 55.46, 60.02, 65.21, 68.27, 70.87, 74.1].map(u => [u, 34.08, .88, 1.71])]) {
      window(x, y, w, h, 0, 1, 2);
      stone(g, '#5d4d45').box(x, y + h + .063, .028, w + .23, .126, .18);
    }
  });
  for (const y of [29.53, 33.65, 37.48]) {
    brick(g, '#3d2c28').box(56.39, y + .24, .022, 36.6, .12, .16);
    teeth(g, 38.22, 74.73, y, .048, .355, .166, .36, .14);
  }
  for (const [x, width] of [[47.86, 3.02], [57.12, 3.51], [66.84, 9.41]]) {
    g.set('#928478', .92, 0, 0, 23).box(x, 25.67, .013, width, 2.7, .04);
  }
  for (const [x, w] of [[40.41, 1.12], [42.41, 2.51], [46.42, 7.69], [56.31, 10.94]]) {
    whitewash(g, r, x, x + w, 27.51, 29.35, .62, .022, '#a8a198');
  }
  for (const [x, w] of [[46.35, 2.71], [50.41, 4.67], [56.03, 6.54], [64.6, 7.33]]) {
    whitewash(g, r, x, x + w, 30.02, 33.4, .8, .022, '#a8a198');
  }
  whitewash(g, r, 56.23, 58.12, 34.02, 36.62, .8, .022, '#8f877e');
  g.pop();
}

// The skew follows the north wall. Laying out the docks and downpipes in
// its frame keeps them aligned with the rear thresholds.
const rearX = u => -u / Math.cos(skew);
const pad = { a: 39.1, b: 61.95, width: 1.88, y: 24.68 };
const units = [41.24, 44.43, 48.6, 50.3, 53.64, 56.6];

function unit(g, x, y, z) {
  g.set('#696861', .8, .23).box(x, y + .38, z, .97, .76, .84);
  g.set('#353d3e', .72, .32).box(x, y + .39, z + .413, .85, .65, .04).cyl(x, y + .77, z, .352, .04, 10);
  g.set('#87837c', .72, .27);
  teeth(g, x - .43, x + .43, y + .38, z + .438, .12, .034, .67, .03);
}

function railway(g, r) {
  g.push(0, 0, back(0), 0, Math.PI + skew);
  for (const [a, b, top, bays, color] of [
    [22.84, 38.55, 37.82, [24.57, 26.87, 29.07, 32.25, 34.54, 36.79], soot],
    [38.55, 47.37, 40.31, [40.04, 42.53, 44.93], soot],
    [47.37, 54.6, 37.39, [48.27, 50.72, 53.16], soot],
    [54.6, 65, 37.39, [56.02, 60.54, 63.82], rose],
    [65, east, 37.39, [66.21, 68.74], soot],
  ]) {
    const lo = rearX(b), hi = rearX(a), center = (lo + hi) / 2, w = hi - lo;
    facade(g, r, [[lo, 22.49], [hi, 22.49], [hi, top], [lo, top]], color, window => {
      for (const u of bays) {
        const x = rearX(u);
        const p = a < 25 ? '#8d8070' : rust;
        const rows = a === 38.55 ? [29.45, 33.36, 37.38] : [29.36, 33.92];
        for (const y of rows) {
          const h = a === 38.55 ? 2.51 : 2.93;
          window(x, y, 1.08, h, 1, 1, 2, '#877f79', .14);
          if (a > 25) for (const s of [-1, 1]) g.set(rust, .8).box(x + s * .57, y + h / 2 - .1, .02, .1, h - .2, .07);
          stone(g, a > 25 ? '#5e4840' : '#75685c').box(x, y - .085, .055, 1.36, .17, .22);
          // Low brick eyebrows over the long railway windows.
          for (const s of [-1, 1]) stone(g, p).box(x + s * .34, y + h + .019, .034, .708, .18, .175, 0, 0, -s * .245);
          stone(g, p).box(x, y + h + .043, .075, .218, .267, .21);
        }
        const dock = u > pad.a && u < pad.b, foot = dock ? pad.y : 24.49;
        const door = dock || u === 26.87 || u === 34.54 || u === 66.21;
        window(x, foot, door ? 1.48 : 1.07, 28.01 - foot, 1, 1, 2, '#322927', .08);
        if (door) g.set('#473931', .87).box(x, foot + .82, -.101, 1.47, 1.65, .083);
        else stone(g).box(x, foot - .062, .053, 1.23, .119, .205);
        brick(g, '#4b302a').box(x, 28.09, .031, 1.72, .24, .16);
      }
    });
    stone(g, a > 47 ? rust : '#6f6862').box(center, top, -.07, w + .07, .17, .6);
    // Mortar and lime show where the brick around the tall bay's windows was cut back.
    if (a === 38.55) for (const u of bays) for (const s of [-1, 1]) for (const y of [29.3, 33.2, 37.2]) whitewash(g, r, rearX(u) + s * .95 - .34, rearX(u) + s * .95 + .34, y, y + 2.8, .5, .012);
    brick(g, '#2f2422').box(center, 28.63, .041, w, .19, .157);
    if (a < 25) {
      for (let i = 0; i < 2; i++) g.set('#877062', .92, 0, 0, 23).box(center, 32.94 + .39 * i, .011, w - .38, .32, .035);
    }
    g.set(a > 47 ? '#7a4038' : '#848283', .74).cyl(lo + .18, (top + 24.04) / 2, .119, .082, top - 24.04, 8);
  }
  // The silver vent rises between the two smaller bays and kicks back
  // over the eaves. The old conduit is lower, above the loading doors.
  const e = rearX(58.36);
  g.set('#808385', .5, .54).box(e, 32.58, .218, .76, 8.39, .68);
  g.bar([e, 36.59, .19], [e + .57, 37.78, .37], .38, 6).bar([e + .57, 37.78, .37], [e + .57, 37.78, -1], .38, 6);
  iron(g).bar([rearX(69.8), 28.45, .24], [rearX(23.43), 28.45, .24], .061);
  const a = rearX(pad.a), b = rearX(pad.b);
  stone(g, '#625244').box((a + b) / 2, pad.y - .44, pad.width / 2, a - b, .88, pad.width);
  for (const x of units) unit(g, rearX(x), pad.y, .699);
  g.pop();
}

function roofs(g, W) {
  // All three roof heights refer to the back and front eaves, in meters
  // above river datum. The party walls run just above the sheet roofing.
  for (const [a, b, y, h, seed] of [[west, 38.55, 37.84, 39.94, 991], [38.55, 47.42, 40.39, 42.51, 51], [47.42, east, 37.44, 39.7, 108]]) {
    const z = back((a + b) / 2), height = v => y + (v - z) * (h - y) / (front - z);
    g.set(roofColor(W, seed), .93);
    up(g, [a, h, front - .03], [b, h, front - .03], [b, height(back(b)), back(b)], [a, height(back(a)), back(a)]);
  }
  // West wall angles slightly to meet the JFG painting already in jfg.js.
  brick(g).quad([22.86, 22.6, back(22.86)], [west, 22.6, front], [west, 39.95, front], [22.86, 39.78, back(22.86)]);
  for (const u of [38.55, 47.42]) {
    const z = back(u);
    brick(g, '#623129').quad([u, 37.12, z], [u, 37.12, front], [u, 42.63, front], [u, 40.55, z]);
    brick(g).box(u, 41.57, (z + front) / 2, .36, .48, front - z, -Math.atan(2.08 / (front - z)));
  }
  // Tall elevator housing and the lower rooftop additions at the tracks.
  // The one toward the street is a pale room with sashes under a hipped
  // sheet-metal roof (IMG_8368), the shed at the east end has pale siding.
  g.set('#a3a9ab', .85, 0, 0, 4).box(45.11, 42.3, -56.94, 3.6, 3.3, 5.4); g.set('#c4c8c8', .6).box(45.11, 43.98, -56.94, 4.3, .12, 6.1); g.set('#8f989b', .45, .45); const lid = [[42.96, -53.89], [47.26, -53.89], [47.26, -59.99], [42.96, -59.99]].map(([x, z]) => [x, 44.04, z]), peak = [[45.11, 45.55, -55.5], [45.11, 45.55, -58.4]];
  g.quad(lid[0], lid[1], peak[0], peak[0]).quad(lid[1], lid[2], peak[1], peak[0]).quad(lid[2], lid[3], peak[1], peak[1]).quad(lid[3], lid[0], peak[0], peak[1]);
  for (const e of [-1, 1]) for (const v of [-1.55, 0, 1.55]) { g.set('#d3d5d2', .6).box(45.11 + e * 1.81, 43, -56.94 + v, .05, 1.3, 1.05); g.set('#46525a', .15, .3).box(45.11 + e * 1.83, 43, -56.94 + v, .05, 1.1, .85); }
  brick(g, soot).box(44.35, 41.38, -75.76, 5.34, 2.68, 3.33); stone(g, '#8a4036').box(44.35, 42.84, -75.85, 5.74, .18, 3.71); stone(g, '#a9a69d').box(44.35, 42.66, -75.85, 5.6, .2, 3.6); g.set('#273235').box(44.16, 41.87, -77.44, 1.29, .69, .05);
  stone(g, '#514842').box(61.88, 38.38, -74.93, 5.46, 2.11, 5.59); stone(g, '#6f6a63').box(61.88, 39.51, -74.93, 5.82, .16, 5.92); for (const u of [60.38, 62.1, 63.48]) g.set('#30383a').box(u, 38.42, -77.71, .99, 1.36, .13);
  g.set('#aeaca0', .85, 0, 0, 4).box(68.47, 38.6, -77.5, 3.95, 2.55, 4.76); g.set('#c3c2b8', .7).box(68.47, 39.95, -77.52, 4.3, .16, 5.1); g.set('#8f9ba0', .2, .3).box(70.46, 38.95, -77.2, .04, 1.05, 1.1); g.set('#d3d3cb', .6).box(70.45, 38.95, -77.2, .03, 1.25, 1.3);
  for (const [u, v, y] of [[26.8, -52, 39.19], [33.5, -47, 39.43], [41, -45, 42.12], [55.5, -48, 39.08], [63.6, -53.4, 38.81]]) {
    g.roofUnit(() => unit(g, u, y - .06, v));
  }
}

// Irregular fragments of the old painted brick. Leave the mortar exposed
// and break up the outer courses. The shapes are independent of the photos.
function whitewash(g, r, a, b, bottom, top, density, z, lime = '#998d79') {
  for (let y = bottom; y < top - .08; y += .11) {
    const edge = Math.min(y - bottom, top - y);
    for (let u = a + r() * .3; u < b; ) {
      const w = .13 + r() * .69;
      const h = .058 + r() * .045;
      if (u + w < b && r() < density * Math.min(1, .49 + edge)) {
        g.set(shade(lime, .62 + r() * .58), .9)
          .quad([u, y, z], [u + w, y, z], [u + w, y + h, z], [u, y + h, z]);
      }
      u += w + .02;
    }
  }
}

// The separate narrow building beyond the parking lot (#363). Keep its
// mapped footprint and street facade. Survey heights fall toward the
// street here, opposite to 121–131, with a stair-step on each party wall.
function narrow(W, add) {
  const g = new Geo(), r = rng(934);
  const [dx, dz, cx, cz, bx, bz, ax, az] = W.city.parts[363][0][0];
  const angle = Math.atan2(az - bz, bx - ax);
  const local = (x, z) => [((x - ax) * Math.cos(angle) - (z - az) * Math.sin(angle)) / 10,
    ((x - ax) * Math.sin(angle) + (z - az) * Math.cos(angle)) / 10];
  const [depth] = local(bx, bz), [rear, far] = local(dx, dz), [end, side] = local(cx, cz);
  const y = x => 38.58 - .0413 * x;
  g.set(roofColor(W, 934), .93);
  up(g, [0, y(0), 0], [depth, y(depth), 0], [end, y(end), side], [rear, y(rear), far]);
  for (const [x, z, u, v] of [[0, 0, depth, 0], [rear, far, end, side]]) {
    const run = Math.hypot(u - x, v - z);
    g.push(x, 0, z, 0, Math.atan2(z - v, u - x));
    for (let i = 0; i < 8; i++) {
      const w = run / 8, a = w * i, top = [39.47, 39.26, 38.84, 38.66, 38.47, 38.33, 38.19, 37.98][i];
      brick(g, soot).box(a + w / 2, (37.17 + top) / 2, -.104, w, top - 37.17, .39);
      stone(g, '#796056').box(a + w / 2, top, -.104, w, .102, .467);
    }
    g.pop();
  }
  // Just over eight meters of this wall are visible past the next block
  // in the telephoto view. The small red door has a sheet-metal hood.
  brick(g, '#4d413b').box(5, 30.22, .026, 10, 15.78, .23);
  for (const y of [28.48, 32.49, 37.17]) {
    brick(g, '#3d2c28').box(5, y + .12, .157, 10, .12, .21);
    teeth(g, .05, 9.96, y, .141, .48, .21, .21, .21);
  }
  whitewash(g, r, .34, 7.46, 25.13, 28.3, .83, .169);
  whitewash(g, r, .43, 9.86, 28.72, 32.22, .79, .169);
  whitewash(g, r, .16, 9.77, 32.73, 36.92, .47, .169);
  g.set('#542522').box(8.36, 26.44, .147, 1.22, 2.44, .13);
  g.set('#8a8682', .7, .19).box(8.36, 27.9, .54, 1.63, .12, .98, .26);
  // Clapboards and two ranks of sashes above the walled-in loading arch.
  const width = Math.hypot(rear, far);
  g.push(rear, 0, far, 0, Math.atan2(far, -rear));
  const mid = width / 2;
  brick(g, soot).box(mid, 30.91, .018, width, 16.99, .3);
  for (let i = 0; i < 61; i++) {
    g.set(shade('#706152', .82 + .34 * r()), .9, 0, 0, 3).box(mid, 28.99 + i * .16, .17, width, .177, .09, -.22);
  }
  stone(g, '#8e857b').box(mid, 38.8, .06, width + .12, .195, .59);
  for (const v of [-1, 0, 1]) {
    const x = mid + v * 2.15;
    for (const bottom of [29.15, 32.73]) {
      if (v === 0 && bottom > 31) {
        g.set('#846f5c', .89, 0, 0, 3).box(x, bottom + 1.03, .24, .8, 2.06, .14);
        continue;
      }
      stone(g, cream).box(x, bottom + 1.03, .237, 1.03, 2.11, .151);
      glazed(g, r, x, bottom + 1.03, .84, 1.93, 1, 2, { z: .329, frame: cream, blind: .18 });
    }
  }
  stone(g, '#ab967e').box(mid, 25.83, .186, 2.04, 2.92, .15);
  stone(g, '#978571'); ring(g, mid, 27.28, 1.05, .87, .126, .185);
  g.set('#a7947d'); solid(g, poly([[mid - .99, 27.27], [mid - .65, 27.96], [mid, 28.26], [mid + .65, 27.96], [mid + .99, 27.27]]), .18, .105);
  glazed(g, r, mid, 26.31, .97, .84, 3, 1, { z: .28, frame: ivory, blind: 0 });
  g.pop();
  const mesh = add(g, ax / 10, 0, az / 10, angle);
  mesh.name = 'jackson_rail_annex'; mesh.material = lit();
}

// The elevated dock beneath the painted JFG sign and its sheet-metal
// collector. The pipe turns into the adjacent freight shed (depot.js).
const dock = { a: 17, b: 22.86, rear: -75.22, end: -50.57, y: 24.68, toe: -40.04, foot: 23.66, edge: 19.88 };
function loading(g) {
  const { a, b, rear, end, y } = dock;
  stone(g, '#777269').box((a + b) / 2, y - .715, (rear + end) / 2, b - a, 1.43, end - rear);
  iron(g).box((a + b) / 2, y - .1, rear, b - a, .14, .07);
  // On the shed side a narrow ramp falls away to Jackson.
  const { toe, foot, edge } = dock;
  up(g, [a, y, end], [edge, y, end], [edge, foot, toe], [a, foot, toe]);
  for (const x of [a, edge]) g.quad([x, y, end], [x, foot, toe], [x, 23.17, toe], [x, 23.17, end]);
  g.quad([a, foot, toe], [edge, foot, toe], [edge, 23.17, toe], [a, 23.17, toe]);
  // The low roof across this alley returns a distinct band at 28.30 m.
  g.set('#797877', .68, .31).box(19.91, 28.22, -66.5, 5.98, .15, 3.17);
  for (const x of [17.17, 22.58]) for (const z of [-67.86, -65.15]) {
    g.set('#583832').box(x, 26.39, z, .115, 3.61, .13);
    iron(g).bar([x, 27.38, z], [x + (x < 20 ? 1 : -1), 28.17, z], .06);
  }
  g.push(17.86, y, -74.46);
  for (const x of [-.56, .56]) for (const z of [-.47, .47]) {
    iron(g).box(x, 2.18, z, .076, 4.36, .072).bar([x, .99, z], [x, 2.89, -z], .04);
  }
  g.set('#24272b', .71, .31).cyl(0, .45, 0, .47, .83, 12, .91);
  g.set('#626365', .59, .53).cyl(0, 1.06, 0, .16, .6, 10).cyl(0, 1.97, 0, .16, 1.35, 12, 3.1)
    .cyl(0, 3.29, 0, .499, 1.31, 12).cyl(0, 4.27, 0, .5, .69, 12, .49).cyl(0, 4.83, 0, .24, .49, 12);
  iron(g).cyl(0, 2.65, 0, .525, .07, 12).cyl(0, 3.93, 0, .528, .08, 12);
  g.set('#929593', .69, .47).box(0, 5.19, 0, 1.36, .114, 1.22);
  const pipe = [[0, 3.76, 0], [-1.12, 3.76, 0], [-2.3, 2.55, 0], [-6.28, 2.55, 0], [-6.28, 2.55, .72]];
  for (let i = 1; i < pipe.length; i++) {
    const p = pipe[i];
    g.bar(pipe[i - 1], p, .2, 10).sph(...p, .236, 8, 5);
  }
  g.set('#494a48').box(-6.28, 2.55, .461, 1.02, 1.03, .24);
  g.pop();
}

// The widened curb in the 2019 view is also visible in the 2025 aerial.
// The hydrant stands near the west end of the planted strip.
const lamp = [72.37, -32.98], meter = [55.51, -34.68], lot = [75.64, -37.11];
// The other entrance, farther east in the 2020 view. Two notice
// boards stand on either side of the drive. The pay box is behind the
// nearer one and the arrow marks the machine beside the far one.
const eastLot = [[105.85, -38.42, 1.03], [114.48, -40.52, 1.55]];
const payPost = [104.92, -38.76, 1.52];
const map = (u, v) => [111 + u * Math.cos(turn) + v * Math.sin(turn), -736 - u * Math.sin(turn) + v * Math.cos(turn)];

// Both shop doors reached by the three-riser flights in the 2019 view.
function steps(W, flight, rail) {
  for (const x of [59.025, 66.315]) {
    const toe = front + 1.63, base = W.groundAt(...map(x, toe));
    const rise = (23.93 - base) / 3;
    for (let i = 0; i < 3; i++) {
      const a = toe - .346 * i, b = i === 2 ? front + .09 : a - .346;
      flight(x, base - .12, base + (i + 1) * rise, a, b);
    }
    for (const s of [-1, 1]) rail(x + 1.09 * s, toe - .11, base, front + .32, 23.93);
  }
}

function forecourt(g, W) {
  const grade = (u, v) => W.groundAt(...map(u, v));
  steps(W, (x, bottom, top, a, b) => {
    stone(g, '#998d7a').box(x, (top + bottom) / 2, (a + b) / 2, 2.39, top - bottom, a - b);
    stone(g).box(x, top - .028, a, 2.4, .058, .047);
  }, (x, a, lo, b, hi) => {
    iron(g).bar([x, lo, a], [x, lo + .97, a], .029, 6)
      .bar([x, lo + .97, a], [x, hi + .922, b], .032, 6)
      .bar([x, hi + .922, b], [x, hi, b], .029, 6);
  });
  const range = [62.44, 71.95], turf = rng(1255);
  for (let j = 0; j < 16; j++) {
    const u = range[0] + (j + .5) * (range[1] - range[0]) / 16;
    const y = grade(u, -33.39);
    g.set('#4b4831', .93, 0, 0, 16).box(u, y + .029, -33.39, .602, .054, 1.986);
    stone(g, '#b0aca2').box(u, y + .044, -32.27, .603, .116, .244);
    for (let k = 0; k < 22; k++) {
      const a = u + (turf() - .5) * .58, b = -34.26 + turf() * 1.73;
      const h = .12 + turf() * .23;
      g.set(shade('#5f7128', .72 + turf() * .5), .84)
        .cyl(a, y + .038 + h / 2, b, .112, h, 3, .057, turf() * 1.12 - .56, 0, turf() * 1.24 - .62);
    }
  }
  const x = 63.69, z = -33.24;
  g.push(x, grade(x, z), z);
  g.set('#e6bc22', .6, .32).lathe([[.148, -.03], [.14, .16], [.111, .21],
    [.111, .574], [.176, .61], [.166, .665]], 10);
  for (const s of [-1, 1]) g.cyl(s * .155, .463, 0, .078, .18, 8, 1, 0, 0, Q);
  g.set('#376992', .57, .46).lathe([[.175, .666], [.132, .703], [.069, .807],
    [.052, .825], [.05, .865]], 10);
  g.pop();

  g.push(meter[0], grade(...meter) + 2.51, meter[1], 0, 1.17);
  g.set('#b3b2ae', .57, .26).box(0, 0, .104, .329, .491, .038);
  g.pop();
  // The tow-away plate wraps the street lamp. Its face looks east
  // across the curb, toward the traffic approaching from Central.
  g.push(lamp[0], grade(...lamp) + 2.41, lamp[1], 0, 1.17);
  g.set('#b3b2ae', .57, .26).box(0, 0, .104, .326, .488, .038);
  g.pop();
  for (const [u, v, yaw] of [[...lot, 1.21], ...eastLot]) {
    g.push(u, grade(u, v), v, 0, yaw);
    iron(g).box(0, .908, 0, .742, 1.48, .077);
    for (const sign of [-1, 1]) g.box(.364 * sign, .84, 0, .044, 1.72, .121)
      .box(.364 * sign, .038, 0, .094, .09, .696);
    g.pop();
  }
  g.push(payPost[0], grade(...payPost), payPost[1], 0, payPost[2]);
  iron(g).box(0, 1.255, 0, .079, 2.62, .079);
  stone(g, '#dedcd3').box(0, 2.105, .085, .67, .936, .062);
  g.pop();
  g.push(113.49, grade(113.49, -41.05), -41.05, 0, 1.59);
  iron(g).box(0, .49, 0, .437, 1.05, .309);
  g.set('#96212b', .62, .23).box(0, 1.174, 0, .429, .744, .302)
    .cyl(0, 1.544, 0, .216, .301, 14, 1, Q);
  iron(g).box(0, 1.468, .156, .226, .142, .044).box(0, 1.14, .154, .24, .048, .029);
  g.pop();
  const h = grade(73.04, -38.09);
  brick(g).box(73.04, h + .252, -38.09, 4.73, .586, .282);
  stone(g).box(73.04, h + .57, -38.09, 4.81, .09, .338);
}

function parkingSigns(panel, W) {
  const y = ([x, z]) => W.groundAt(...map(x, z));
  const plate = paintSign(282, 424, '#efefe9', p => {
    const red = '#ba253b';
    p.lineWidth = 7; p.strokeStyle = red; p.strokeRect(7, 7, 268, 410);
    p.fillStyle = '#222226'; p.font = 'bold 173px sans-serif'; p.fillText('P', 141, 146);
    p.lineWidth = 22; p.beginPath(); p.arc(141, 137, 103, 0, Math.PI * 2); p.stroke();
    p.beginPath(); p.moveTo(67, 64); p.lineTo(215, 211); p.stroke();
    p.fillStyle = red; p.font = 'bold 63px sans-serif'; p.fillText('ANYTIME', 141, 311, 245);
    p.font = 'bold 35px sans-serif'; p.fillText('TOW AWAY ZONE', 141, 376, 242);
  }, .04);
  panel('west_jackson_no_parking', lamp[0] + .127 * Math.sin(1.17), y(lamp) + 2.41,
    lamp[1] + .127 * Math.cos(1.17), 1.17, .325, .486, plate);
  const limit = paintSign(282, 424, '#ebece7', p => {
    p.fillStyle = p.strokeStyle = '#245c48'; p.lineWidth = 7;
    p.strokeRect(7, 7, 268, 410);
    p.font = 'bold 118px sans-serif'; p.fillText('30', 141, 93);
    p.font = 'bold 55px sans-serif';
    p.fillText('MINUTE', 141, 211, 231); p.fillText('PARKING', 141, 294, 239);
    signArrow(p, 141, 364, 119, 'left');
  }, .04);
  panel('west_jackson_parking_limit', meter[0] + .127 * Math.sin(1.17), y(meter) + 2.51,
    meter[1] + .127 * Math.cos(1.17), 1.17, .328, .488, limit);
  const instructions = paintSign(480, 984, '#22242b', p => {
    p.fillStyle = '#ad2333'; p.fillRect(11, 100, 458, 266);
    p.fillStyle = '#e5e4db'; p.fillRect(11, 11, 458, 89);
    p.font = 'bold 99px sans-serif';
    for (const [i, s] of ['PUBLIC', 'PARKING'].entries()) p.fillText(s, 240, 170 + i * 125, 418);
    p.font = 'bold 53px sans-serif';
    for (const [i, s] of ['Please Remember', 'Your License', 'Plate Number', '', 'Please Display',
      'Ticket On Dash'].entries()) p.fillText(s, 240, 424 + i * 77, 418);
  }, .03);
  panel('west_jackson_public_parking', lot[0] + .041 * Math.sin(1.21), y(lot) + .908,
    lot[1] + .041 * Math.cos(1.21), 1.21, .683, 1.434, instructions);
  eastLot.forEach(([u, v, a], i) => {
    panel('jackson_lot_rules_' + i, u + .041 * Math.sin(a), y([u, v]) + .908,
      v + .041 * Math.cos(a), a, .683, 1.434, instructions);
  });
  const pay = paintSign(420, 590, '#f2f0de', p => {
    p.fillStyle = '#a62035'; p.fillRect(14, 14, 392, 334);
    p.fillStyle = '#171a1f'; p.fillRect(14, 348, 392, 228);
    p.fillStyle = '#f2f0de'; p.font = 'bold 68px sans-serif';
    ['PAY HERE', 'IN', 'ADVANCE'].forEach((line, i) => p.fillText(line, 210, 87 + i * 95, 349));
    p.fillRect(191, 380, 38, 108);
    p.strokeStyle = '#f2f0de'; p.lineWidth = 35;
    p.beginPath(); p.moveTo(135, 453); p.lineTo(210, 527); p.lineTo(285, 453); p.stroke();
  }, .03);
  const [u, v, a] = payPost;
  panel('jackson_lot_pay_here', u + .119 * Math.sin(a), y(payPost) + 2.105,
    v + .119 * Math.cos(a), a, .663, .929, pay);
}

function lettering(mesh, W) {
  const panel = (name, x, y, z, angle, w, h, mat) => {
    const face = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    face.name = name; face.position.set(x, y, z); face.rotation.y = angle;
    face.receiveShadow = true; mesh.add(face);
  };
  parkingSigns(panel, W);
  panel('carhart_building', 66.58, 33.39, front + .057, 0, 2.72, .65,
    paintSign(544, 130, '#aa9d89', p => {
      p.fillStyle = '#766952'; p.font = 'bold 77px serif'; p.fillText('CARHART BUILDING', 273, 70, 499);
      p.fillStyle = '#c1b39e'; p.fillText('CARHART BUILDING', 269, 66, 499);
    }, 0));
  panel('earth_to_old_city', east + .034, 31.635, -42.38, Q, 7.39, 3.38,
    paintSign(896, 410, '#3e3c3b', paintedWall, 0));
}

// Simple line drawings stand in for the globe, aperture and sun between
// the two inscriptions. Break up the paint along the mortar courses.
function paintedWall(p) {
  p.strokeStyle = p.fillStyle = '#ab9f8a'; p.font = 'bold 53px sans-serif';
  for (const [text, y] of [['EARTH TO OLD CITY', 37], ['THE NATURE OF ART', 375]]) {
    p.fillText(text.split('').join(' '), 448, y, 848);
  }
  p.lineWidth = 5;
  p.strokeRect(2, 73, 892, 263);
  const line = (x, y, a, b) => { p.beginPath(); p.moveTo(x, y); p.lineTo(a, b); p.stroke(); };
  const oval = (x, rx, ry) => { p.beginPath(); p.ellipse(x, 204, rx, ry, 0, 0, 2 * Math.PI); p.stroke(); };
  for (const x of [299, 597]) line(x, 73, x, 336);
  oval(150, 123, 123); oval(150, 66, 123); oval(150, 123, 43);
  line(150, 81, 150, 327); line(27, 204, 273, 204);
  oval(448, 119, 119); oval(746, 73, 73);
  for (let j = 0; j < 24; j++) {
    const a = j * Math.PI / 12, c = Math.cos(a), s = Math.sin(a);
    line(746 + 82 * c, 204 + 82 * s, 746 + 119 * c, 204 + 119 * s);
    if (j % 4 === 0) line(448 + 58 * c, 204 + 58 * s, 448 + 119 * s, 204 - 119 * c);
  }
  const r = rng(121);
  for (let y = 0; y < 410; y += 10) {
    for (let x = (y % 20) ? -14 : 0; x < 896; x += 28) {
      p.fillStyle = r() < .65 ? '#50352e' : '#aa947a';
      p.globalAlpha = .12 + .23 * r(); p.fillRect(x, y, 27, 9);
      p.fillStyle = '#736254'; p.globalAlpha = .57; p.fillRect(x, y + 9, 28, 1);
    }
  }
  p.globalAlpha = 1;
}

export function railWarehouses(W, add) {
  const g = new Geo(), r = rng(1894);
  jackson(g, r); eastWall(g, r); railway(g, r); roofs(g, W); loading(g);
  forecourt(g, W);
  const mesh = add(g, 111, 0, -736, turn);
  mesh.name = 'jackson_rail_warehouses'; mesh.material = lit();
  lettering(mesh, W);
  narrow(W, add);
}

export function railWarehouseWalk(W) {
  function point(u, d) {
    const x = u - Math.sin(skew) * d, z = back(u) - Math.cos(skew) * d;
    return [111 + x * Math.cos(turn) + z * Math.sin(turn), -736 - x * Math.sin(turn) + z * Math.cos(turn)];
  }
  const deck = u => { const [x, z] = point(u, pad.width / 2); return [x, pad.y, z]; };
  const fences = units.map(u => [...point(u - .48, .7), ...point(u + .48, .7), pad.y, .8]);
  const world = (u, v) => [111 + u * Math.cos(turn) + v * Math.sin(turn), -736 - u * Math.sin(turn) + v * Math.cos(turn)];
  fences.push([...world(70.68, -38.09), ...world(75.44, -38.09), 23.1, .75],
    [...world(75.51, -36.79), ...world(75.77, -37.43), 23.04, 1.81],
    [...world(63.57, -33.24), ...world(63.81, -33.24), 23.14, .99]);
  for (const [u, v, a] of eastLot) {
    const dx = .365 * Math.cos(a), dz = .365 * Math.sin(a);
    fences.push([...world(u - dx, v + dz), ...world(u + dx, v - dz), W.groundAt(...map(u, v)), 1.73]);
  }
  fences.push([...world(113.48, -40.84), ...world(113.5, -41.26), W.groundAt(...map(113.49, -41.05)), 1.76]);
  const center = v => { const [x, z] = world((dock.a + dock.b) / 2, v); return [x, dock.y, z]; };
  for (const v of [-74.93, -73.99]) fences.push([...world(17.3, v), ...world(18.42, v), dock.y, 3.83]);
  const ramp = (v, h) => { const [x, z] = world((dock.a + dock.edge) / 2, v); return [x, h, z]; };
  const stairs = [];
  steps(W, (x, bottom, top, a, b) => {
    const edge = v => { const [u, z] = map(x, v); return [u, top, z]; };
    stairs.push([...edge(a), ...edge(b), 2.39]);
  }, (x, a, lo, b, hi) => fences.push([...map(x, a), ...map(x, b), lo, hi - lo + .97]));
  return [[...stairs, [...deck(pad.a), ...deck(pad.b), pad.width], [...center(dock.rear), ...center(dock.end), dock.b - dock.a],
    [...ramp(dock.end, dock.y), ...ramp(dock.toe, dock.foot), dock.edge - dock.a]], fences];
}
