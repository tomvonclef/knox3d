// First Baptist Church, the lawn and the Main Street curbs. Local x is
// parallel to Main, v increases south towards the nave. The church axis
// falls 24 m east of the flagpole opposite at the Post Office.
import * as T from 'three';
import { Geo, mix } from './common.js';
import { face, lit, roofTop } from './crossover.js';
import { poly, disc, ring, teeth, up } from './church.js';
import { hole, rect, solid } from './market.js';
import { paintSign } from './signs.js';

const A = .421, C = Math.cos(A), S = Math.sin(A);
const X = 118.34 + 24 * C, Z = 180.02 - 24 * S;
const at = (x, v) => [X + x * C + v * S, Z - x * S + v * C];
const point = (x, y, v) => [X + x * C + v * S, y, Z - x * S + v * C];
const tau = Math.PI * 2, sides = [-1, 1];
const stone = '#c5bbb0', trim = '#d8cec0', joint = '#9d9587', dark = '#2e3136';
const bronze = '#486359', glass = '#e4decd', slate = '#494e56', iron = '#242629';
const masonry = (G, c = stone) => G.set(c, .85, 0, 0, 15);
const masts = [[-19.58, 54.39], [4.92, 54.48]];
const globes = [[-4.72, 58.87], [4.89, 58.72]];
export const MAIN_LAMPS = [
  ...masts.map(([x, v]) => point(x, 42.43, v - 2.59)),
  ...globes.map(([x, v]) => point(x, 35.96, v)),
  ...sides.map(d => point(7.36 * d, 38.54, 83.17)),
];

// Lower flight, level break, path across the grass, then the wider steps
// to the colonnade. The terrain grid rounds the very foot of the stairs.
function flights(W) {
  let toe = 32.54;
  for (let x = -4; x <= 4; x++) toe = Math.max(toe, W.groundAt(...at(x, 58.5)));
  return [[58.5, 61.1, toe, 33.47, 7, 3.98, 1.34], [82.04, 87.65, 34.13, 35.97, 14, 6.77, 2.31]];
}

const route = [[61.1, 33.47], [64, 33.55], [75, 33.87], [80, 34.04], [82.04, 34.13]];
export function firstBaptistWalk(W) {
  const decks = [], fences = [];
  const lane = (v, w, y, h, width) => decks.push([...point(0, y, v), ...point(0, h, w), width]);
  const fence = (a, b, c, d, y, h) => fences.push([...at(a, b), ...at(c, d), y, h]);
  for (const [v, w, y, h, , r, rail] of flights(W)) {
    lane(v, w, y, h, 2 * r);
    for (const d of sides) {
      fence(d * rail, v, d * rail, w, y, h + 1 - y);
      fence(d * r, v, d * r, w, y, h + .1 - y);
      fence(d * r, v, d * (r + 1.43), v, y, h + .1 - y);
      fence(d * (r + 1.43), v, d * (r + 1.43), w, y, h + .1 - y);
    }
  }
  for (let i = 1; i < route.length; i++) {
    const [v, y] = route[i - 1], [w, h] = route[i];
    lane(v, w, y, h, 7.96);
  }
  lane(87.65, 91.39, 35.97, 35.97, 13.54);
  fence(-6.8, 91.02, 6.8, 91.02, 35.85, 3);
  for (const x of columns) fence(x - .44, 88.09, x + .44, 88.09, 35.8, 4);
  for (const [x, v, dy, yaw] of boards) {
    const a = .73 * Math.cos(yaw), b = .73 * Math.sin(yaw);
    fence(x - a, v + b, x + a, v - b, 33.14 + dy, 2.37);
  }
  return [decks, fences];
}

function steps(G, W) {
  for (const [v, w, y, h, n, r, rail] of flights(W)) {
    const run = (w - v) / n;
    for (let j = 0; j < n; j++) {
      const top = mix(y, h, (j + 1) / n), last = mix(y, h, j / n);
      const a = v + run * j, b = a + run;
      masonry(G, j & 1 ? '#a09786' : '#aba18e');
      G.quad([-r, top, a], [-r, top, b], [r, top, b], [r, top, a]);
      const bottom = j ? last : y - .36;
      G.quad([-r, bottom, a], [-r, top, a], [r, top, a], [r, bottom, a]);
    }
    for (const d of sides) {
      const x = d * rail;
      masonry(G, '#b4a898').box(d * (r + .715), (y + h - .35) / 2, (v + w) / 2, 1.43, h - y + .35, w - v);
      masonry(G, trim).box(d * (r + .715), h + .065, (v + w) / 2, 1.45, .13, w - v + .04);
      G.set(iron, .53, .45);
      for (let i = 0; i < 2 * n; i++) {
        const t = (i + .5) / (2 * n), z = mix(v, w, t), a = mix(y, h, t);
        G.bar([x, a, z], [x, a + .98, z], i % 5 ? .016 : .035);
      }
      for (const a of [.33, .98]) G.bar([x, y + a, v], [x, h + a, w], .04);
    }
  }
  for (let j = 1; j < route.length; j++) {
    const [v, y] = route[j - 1], [w, h] = route[j];
    masonry(G, '#bcb2a1');
    up(G, [-3.98, y, v], [-3.98, h, w], [3.98, h, w], [3.98, y, v]);
    for (const d of sides) {
      const x = d * 3.98;
      G.quad([x, y, v], [x, h, w], [x, h - .59, w], [x, y - .59, v]);
    }
  }
  // The street globes stand on low cheeks. At the portico the cast
  // standards are shorter and have two small lights under the globe.
  for (const [x, v] of globes) {
    G.set(iron, .44, .36).cyl(x, 34.67, v, .073, 2.25, 9, .65)
      .cyl(x, 33.87, v, .16, .56, 9, .67).cyl(x, 34.24, v, .101, .052, 10);
    G.set(glass, .36, .07, -.62).sph(x, 35.96, v, .2, 10, 7);
  }
  for (const d of sides) {
    G.push(d * 7.36, 0, 83.17);
    G.set(bronze, .56, .45).cyl(0, 36.2, 0, .39, .21, 12, .7)
      .cyl(0, 37.28, 0, .14, 2.19, 10, .76);
    for (const y of [36.65, 37.65, 38.09]) G.cyl(0, y, 0, .29, .14, 10, 1.22);
    for (const k of sides) G.set(glass, .4, 0, -.44).sph(.249 * k, 38.19, 0, .13, 8, 5);
    G.sph(0, 38.54, 0, .28, 10, 7).pop();
  }
}

// The two notice boards face Main Street and Walnut Street. The second
// is partly under a tree. Its location is estimated from the east view.
const boards = [[-7.45, 61.49, 0, 0], [20.63, 82.07, .69, -Math.PI / 2]];
const wrongWay = [21.95, 98.4];
// Corresponding views of the second sign give its oblique bearing.
const parking = [[-50.04, 37.22, 35.44, -.55], [-27.57, 38.21, 35.32, -.91]];
function street(G, W) {
  for (const [x, v] of masts) {
    const y = W.groundAt(...at(x, v));
    G.push(x, 0, v).set('#171b20', .5, .44);
    G.cyl(0, (42.02 + y) / 2, 0, .112, 42.02 - y, 8, .68)
      .cyl(0, y + .16, 0, .19, .38, 8, .68).bar([0, 42.02, 0], [0, 42.43, -2.59], .085, 6, .72)
      .sph(0, 42.43, -2.59, .24, 8, 5, .44).box(0, 42.43, -2.7, .33, .12, .66);
    G.set(glass, .42, .07, -.81).box(0, 42.34, -2.73, .29, .063, .59).pop();
  }
  for (const [x, v, h, a] of parking) {
    const y = W.groundAt(...at(x, v));
    G.push(x, 0, v, 0, a).set('#999b99', .57, .44).box(0, (h + y) / 2, 0, .055, h - y + .12, .045)
      .box(0, h, .044, .46, .64, .038).pop();
  }
  G.set('#939795', .58, .41).box(wrongWay[0], 35.17, wrongWay[1], .063, 3.47, .053)
    .box(wrongWay[0], 36.82, wrongWay[1] - .05, .86, .62, .05);
  for (const x of [-41.77, -12.26]) {
    const v = 37.22, y = W.groundAt(...at(x, v));
    G.set('#696965', .6, .25).cyl(x, y + .52, v, .036, 1.12, 7);
    G.set('#527558').box(x, y + 1.09, v, .11, .19, .079);
  }
  // Low stone return and hedge at the west end of the lawn.
  masonry(G, '#a49884').box(-28.9, 33.06, 59.1, 9.54, 1.18, .39);
  masonry(G, stone).box(-28.9, 33.7, 59.1, 9.63, .106, .454);
  for (let i = 0; i < 11; i++) G.set(i % 3 ? '#42542f' : '#334124')
    .sph(-33.3 + i * .88, 33.35, 58.32, .82, 7, 5, .84);
  for (const [x, v, dy, yaw] of boards) {
    G.push(x, dy, v, 0, yaw);
    noticeBoard(G);
    G.pop();
  }
}

function noticeBoard(G) {
  masonry(G, '#a1927a').box(0, 33.27, 0, 1.39, .78, .69);
  masonry(G, '#bfb298').box(0, 34.34, 0, 1.29, 1.37, .52).box(0, 35.12, 0, 1.33, .19, .6);
  for (const d of sides) G.box(.594 * d, 34.34, 0, .112, 1.39, .6);
  solid(G, poly([[-.76, 35.21], [.76, 35.21], [0, 35.54]]), -.342, .684);
  G.set('#403b34').box(0, 35.67, 0, .045, .41, .05).box(0, 35.76, 0, .23, .04, .053)
    .box(0, 34.34, -.288, 1, 1.34, .075);
}

function trimGable(G, half, y, rise, z, depth) {
  masonry(G, stone);
  solid(G, poly([[-half, y], [half, y], [0, y + rise]]), z, depth);
  G.set(trim).box(0, y + .015, z, 2 * half, .136, .26);
  for (const d of sides) {
    G.bar([0, y + rise, z], [d * half, y, z], .15);
    G.set(slate).bar([0, y + rise + .125, z], [d * half, y + .125, z], .045).set(trim);
  }
}

const columns = [-6.97, -4.18, -1.39, 1.39, 4.18, 6.97];
function portico(G) {
  masonry(G, stone).box(0, 34.12, 89.54, 15.42, 3.7, 3.78);
  // Jointed limestone below the three doors. The lintel and small
  // pediment distinguish the taller central door.
  masonry(G).box(0, 39.2, 94.12, 15.48, 15.54, 5.48);
  for (let i = 1; i <= 8; i++) {
    const y = 35.97 + i * .43;
    G.set(joint).box(0, y, 91.37, 15.46, .021, .018);
    for (let j = -5; j <= 5; j++) G.box(j * 1.27 + (i % 2) * .635, y - .215, 91.37, .018, .41, .018);
  }
  for (const x of [-5.89, 0, 5.89]) {
    const w = x ? 1.24 : 1.87, h = x ? 3.1 : 3.94;
    G.push(x, 35.97, 91.34);
    masonry(G, trim).box(0, h / 2, -.04, w + .5, h + .05, .28);
    G.set('#34373a').box(0, h / 2, -.18, w, h, .098);
    for (const d of sides) {
      G.set('#25262b').box(d * w / 4, h / 2, -.24, w / 2 - .037, h, .05);
      for (let i = 0; i < 5; i++) G.set('#30343a').box(d * w / 4, (i + .5) * h / 5, -.27, w * .36, .143 * h, .044);
      G.set('#665535', .46, .48).sph(.086 * d, 1.16, -.323, .059, 7, 4);
    }
    masonry(G, trim).box(0, h + .14, -.15, w + .74, .255, .37);
    if (!x) trimGable(G, 1.42, h + .48, .49, -.46, .47);
    G.pop();
  }
  for (const x of columns) {
    G.push(x, 0, 88.09);
    masonry(G, trim).box(0, 36.05, 0, 1.17, .16, 1.17)
      .cyl(0, 36.2, 0, .56, .15, 20, .95).cyl(0, 36.33, 0, .522, .11, 20, .84);
    masonry(G).cyl(0, 40.38, 0, .436, 8.01, 20, .83);
    masonry(G, trim).cyl(0, 44.71, 0, .37, .77, 16, 1.31).box(0, 45.16, 0, 1.08, .15, 1.08);
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12;
      G.bar([.374 * Math.sin(a), 44.54, .374 * Math.cos(a)], [.48 * Math.sin(a), 44.96, .48 * Math.cos(a)], .066, 5);
    }
    G.pop();
  }
  masonry(G).box(0, 46.13, 92.94, 15.4, 1.87, 11.21);
  for (const [y, w, h] of [[45.37, 15.67, .28], [45.62, 15.86, .12], [46.74, 15.64, .13], [46.94, 16.1, .16]])
    masonry(G, trim).box(0, y, 92.88, w, h, 11.54);
  for (const x of [-7.23, -4.38, 4.38, 7.23])
    G.set(trim).cyl(x, 46.18, 87.31, .302, .119, 12, 1, Math.PI / 2);
  teeth(G, -7.93, 7.93, 46.82, 87.11, .18, .092, .17, .19);
  trimGable(G, 8.08, 47.07, 3.17, 87.02, 11.44);
  masonry(G, trim).box(0, 50.98, 87.26, .147, 1.52, .137)
    .box(0, 51.22, 87.26, 1.09, .144, .142);
  G.tor(0, 51.22, 87.26, .213, .035, 5, 12, 0);
  for (const d of sides) {
    G.set('#615d57', .89, 0, 0, 19);
    up(G, [0, 50.35, 86.96], [0, 50.35, 98.53], [d * 8.16, 47.15, 98.53], [d * 8.16, 47.15, 86.96]);
  }
}

function steeple(G) {
  G.push(0, 0, 94);
  masonry(G).box(0, 51, 0, 6.07, 7.5, 6.07);
  for (let i = 0; i < 8; i++) G.set(joint).box(0, 50.41 + .51 * i, 0, 6.086, .029, 6.086);
  masonry(G, trim).box(0, 54.31, 0, 6.61, .223, 6.61).box(0, 54.63, 0, 6.45, .46, 6.45);
  // Four open arches, with a pair of columns against each pier.
  for (let i = 0; i < 4; i++) {
    G.push(0, 0, 0, 0, i * Math.PI / 2);
    for (const d of sides) {
      G.set('#303238').box(.47 * d, 52.37, 3.055, .41, 2.22, .066);
      for (let j = 0; j < 9; j++) G.set('#696863').box(.47 * d, 51.45 + .23 * j, 3.096, .41, .035, .08);
    }
    const arch = rect(-2.36, 54.85, 2.36, 61.4);
    arch.holes.push(hole(0, 54.92, 2.5, 5.33, 2));
    solid(masonry(G), arch, 2.36, .48);
    solid(G.set('#574937', .92), arch, 2.318, .05);
    ring(G, 0, 59, 1.43, 1.24, 2.843, .105);
    for (const d of sides) {
      G.set(iron).box(.64 * d, 54.99, 3, .43, .25, .29, .21);
      G.set(trim).box(d * 1.36, 57, 2.89, .19, 4.23, .123);
      for (const a of [1.7, 2.45]) {
        G.cyl(a * d, 57.49, 2.871, .198, 5.32, 12, .87)
          .cyl(a * d, 60.33, 2.871, .181, .4, 9, 1.35)
          .box(a * d, 60.56, 2.87, .52, .11, .5);
      }
    }
    masonry(G).box(2.6, 58.125, 2.6, .48, 6.55, .48);
    masonry(G, trim).box(0, 60.99, 2.835, 5.62, .72, .59);
    G.push(0, 0, 3.21, 0, Math.PI);
    trimGable(G, 2.44, 61.43, .76, 0, .48);
    G.pop().pop();
  }
  masonry(G, trim).box(0, 61.52, 0, 6.43, .24, 6.43).box(0, 61.91, 0, 6.03, .57, 6.03);
  // The survey captures the finial and both ends of the weather vane.
  const octagon = (h, r, length, r2, color) => G.set(color, .72, .19)
    .cyl(0, h + length / 2, 0, r, length, 8, r2 / r, 0, Math.PI / 8);
  octagon(62.17, 2.35, 1.75, 2.35, trim);
  octagon(63.87, 2.49, .21, 2.48, joint);
  octagon(64.07, 2.41, 10.26, .35, slate);
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * Math.PI / 4, x = Math.cos(a), z = Math.sin(a);
    G.set(dark).bar([x * 2.415, 64.08, z * 2.415], [x * .352, 74.34, z * .352], .026);
  }
  G.set(dark, .5, .55).cyl(0, 74.36, 0, .442, .23, 8, .64).cyl(0, 75.59, 0, .049, 2.32, 7)
    .sph(0, 75.29, 0, .17, 8, 6).bar([-.96, 75.83, 0], [.94, 75.83, 0], .04);
  G.tri([-.6, 75.62, 0], [-.6, 76.04, 0], [-1, 75.83, 0]).pop();
}

// Three tiers around the octagonal hall. The east view places the stained
// glass sill at 40.76 m and the smaller paired lights a storey below it.
function windowBay(G, x, door = false) {
  G.push(x, 0, 0);
  const frame = '#544844', pane = '#908d91', sky = '#9498a8';
  masonry(G, stone).box(0, 38.64, .045, 2.18, 1.74, .108);
  for (const d of sides) {
    const u = .532 * d;
    G.set(dark).box(u, 38.64, .123, .697, 1.413, .088);
    for (const t of sides) G.set('#677279', .36, .36)
      .box(u + .156 * t, 38.64, .169, .281, 1.286, .029);
    G.set(frame).box(u, 38.61, .191, .629, .039, .034);
    if (!door) {
      G.set(dark).box(.67 * d, 34.97, .054, .855, 1.28, .108);
      G.set('#4c5559').box(.67 * d, 34.97, .114, .734, 1.13, .03);
    }
  }
  if (door) {
    G.set('#403833').box(0, 34.82, .072, 1.97, 1.97, .168);
    for (const d of sides) {
      G.set('#65372b').box(.433 * d, 34.74, .164, .821, 1.84, .066);
      G.set(iron).box(1.71 * d, 34.93, .046, .614, 1.15, .131);
    }
    masonry(G, trim).box(0, 35.94, .172, 2.62, .135, .484)
      .box(0, 36.06, .151, 2.83, .116, .576);
    G.set(iron).box(0, 36.21, .344, 2.04, .111, .142);
  }

  masonry(G, trim).box(0, 40.73, .163, 2.52, .17, .324);
  for (const d of sides) {
    G.box(d * 1.01, 42.34, .104, .264, 3.12, .212)
      .box(d * 1.01, 43.88, .148, .36, .152, .285);
  }
  ring(G, 0, 43.87, 1.146, .889, .056, .175);
  G.box(0, 44.87, .166, .324, .364, .228);
  G.set(frame).box(0, 42.31, .064, 1.81, 3.16, .136);
  disc(G, 0, 43.87, .912, .025, .107);
  G.set(pane, .36, .34, -.03);
  disc(G, 0, 43.87, .836, .132, .045);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    G.set(i === 1 || j === 2 ? sky : pane, .36, .34, -.037)
      .box((i - 1) * .565, 41.18 + j * .766, .15, .526, .711, .058);
  }
  G.set(frame).box(0, 43.88, .197, 1.758, .05, .042);
  for (let i = 1; i < 6; i++) {
    const a = i * Math.PI / 6;
    G.bar([0, 43.89, .194], [.831 * Math.cos(a), 43.89 + .831 * Math.sin(a), .194], .016);
  }
  G.pop();
}

function nave(G) {
  const outline = [[-7.74, 96.42], [-13.32, 101.6], [-13.32, 117.52], [-7.68, 122.8],
    [7.68, 122.8], [13.32, 117.52], [13.32, 101.6], [7.74, 96.42]];
  const drum = [[-6.2, 99.16], [-10.96, 103.34], [-10.96, 115.8], [-6.2, 120.04],
    [6.2, 120.04], [10.96, 115.8], [10.96, 103.34], [6.2, 99.16]];
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    if (i !== 7) face(G, outline[i], outline[j], L => {
      const m = L / 2;
      masonry(G, '#968c7e').box(m, 31.34, -.26, L, 5.46, .52);
      masonry(G, stone).box(m, 37.08, -.24, L, 6.14, .5);
      G.set('#b4a595', .92, 0, 0, 16).box(m, 42.8, -.2, L, 5.44, .4);
      for (let j = 1; j < 12; j++)
        G.set(joint).box(m, 34.02 + j * .511, .024, L, .017, .017);
      for (const [y, h, d] of [[34.05, .26, .25], [36.48, .196, .17], [39.94, .19, .153], [40.15, .1, .216], [45.4, .22, .34],
        [45.86, .72, .26], [46.29, .2, .41], [46.51, .27, .57], [47.33, 1.43, .17]])
        masonry(G, y > 46.6 ? joint : trim).box(m, y, -.31 + d / 2, L + d * .54, h, d + .61);
      if (i !== 3) {
        if (L > 13) for (let b = 0; b <= 3; b++) {
          const x = .785 + b * (L - 1.57) / 3;
          masonry(G, trim).box(x, 40.89, .19, .92, 8.96, .434)
            .box(x, 45.18, .181, 1.24, .27, .562)
            .box(x, 36.68, .231, 1.12, .32, .477);
        }
        const n = L > 13 ? 3 : 1;
        for (let k = 0; k < n; k++) windowBay(G, (k + .5) * L / n, i === 6);
        for (const x of [.52, L - .52]) {
          for (let j = 0; j < 10; j++) masonry(G, stone).box(x, 40.45 + j * .515, .046, j % 2 ? 1.28 : .98, .497, .14);
          G.set(trim).cyl(x, 45.87, .344, .27, .074, 10, 1, Math.PI / 2);
        }
      }
    });
    face(G, drum[i], drum[j], L => {
      masonry(G, joint).box(L / 2, 49.51, -.17, L, 3.23, .34);
      masonry(G).box(L / 2, 50.94, -.04, L + .12, .28, .46);
      teeth(G, 0, L, 50.62, .024, .38, .155, .34, .17);
    });
    G.set('#66625e', .87, 0, 0, 19);
    up(G, [0, 55.08, 109.61], [drum[i][0], 51.1, drum[i][1]], [drum[j][0], 51.1, drum[j][1]]);
  }
  roofTop(G, outline, 48.045, '#67635b');
  // The short neck from the portico to the octagonal hall.
  for (const d of sides) {
    masonry(G, stone).box(7.64 * d, 39.17, 94, .26, 15.84, 5.11);
    windowBayOnSide(G, d);
  }
}

function windowBayOnSide(G, d) {
  G.push(d * 7.78, 0, 94.01, 0, d * Math.PI / 2);
  G.set('#ab9785', .92, 0, 0, 16).box(0, 41.35, -.075, 4.58, 8.05, .15);
  windowBay(G, 0);
  G.pop();
}

// On the lower ground behind the nave the two wings have flat roofs.
// The elevation facing the rear court is an approximation.
function rear(G) {
  const wing = (x, v, w, d, h) => {
    G.push(x, 0, v);
    G.set('#a09585', .9, 0, 0, 16).box(0, (h + 26) / 2, 0, w, h - 26, d);
    masonry(G).box(0, h + .16, 0, w + .24, .32, d + .24);
    G.set('#746c66', .91, 0, 0, 15).box(0, h + .33, 0, w - .25, .11, d - .25);
    for (const side of sides) for (const axis of [0, 1]) {
      const length = axis ? d : w, n = Math.round(length / 3.47);
      G.push(axis ? w * side / 2 : 0, 0, axis ? 0 : d * side / 2, 0, axis * Math.PI / 2 + (side < 0 ? Math.PI : 0));
      for (let j = 0; j < n; j++) {
        const u = ((j + .5) / n - .5) * length;
        for (let i = 0; i < 4; i++) {
          const y = h - 2.55 - i * 3.84;
          G.set('#475057', .45, .38).box(u, y, .033, 1.62, 2.14, .073);
          G.set(stone).box(u, y - 1.12, .079, 1.84, .13, .2)
            .box(u, y, .083, .054, 2.14, .071).box(u, y + .29, .092, 1.62, .072, .074);
        }
      }
      G.pop();
    }
    G.pop();
  };
  for (const d of sides) wing(d * 14.19, 134.51, 14.18, 18.95, 46);
  masonry(G).box(0, 37, 126.1, 15.91, 17.3, 11.6);
  G.set('#a28e7c', .88, 0, 0, 16).cyl(0, 36.83, 132.45, 5.92, 17.7, 18);
  masonry(G).cyl(0, 45.83, 132.45, 6.05, .31, 18);
  G.set('#75716e').box(0, 46, 129.12, 15.96, .69, 6.53);
  masonry(G).box(-15.35, 34.46, 120.98, 8.78, 13.52, 8.79);
}

function lettering(mesh) {
  const mount = (name, x, y, v, width, height, material, yaw = Math.PI) => {
    const panel = new T.Mesh(new T.PlaneGeometry(width, height), material);
    panel.name = name; panel.position.set(x, y, v);
    panel.rotation.y = yaw;
    panel.receiveShadow = true;
    mesh.add(panel);
  };
  const inscription = paintSign(1440, 104, stone, p => {
    p.font = '64px Georgia, serif'; p.fillStyle = '#857666';
    p.fillText('F I R S T   B A P T I S T   C H U R C H', 720, 54, 1412);
  }, 0);
  mount('first_baptist_frieze', 0, 46.17, 87.32, 7.84, .57, inscription);
  const notice = paintSign(416, 694, '#bfb298', p => {
    p.font = 'bold 28px Georgia, serif'; p.fillStyle = '#33332e';
    p.fillText('FIRST BAPTIST CHURCH', 208, 32, 403);
    p.fillRect(16, 82, 384, 612);
    p.fillStyle = '#e2ded3'; p.fillRect(197, 131, 15, 111); p.fillRect(164, 169, 81, 12);
    p.font = 'bold 23px sans-serif';
    p.fillText('FIRST COMMUNITY SERVICE', 208, 392, 341);
    p.fillText('8:45 am', 208, 427);
    p.fillText('TRADITIONAL SERVICE', 208, 503, 338);
    p.fillText('11:00 am', 208, 538);
    p.fillRect(51, 591, 314, 2); p.font = '24px sans-serif';
    p.fillText('fbcknox.org', 208, 641);
  }, 0);
  for (const [i, [x, v, dy, yaw]] of boards.entries())
    mount('first_baptist_services_' + i, x - .334 * Math.sin(yaw), 34.424 + dy, v - .334 * Math.cos(yaw),
      1, 1.558, notice, yaw + Math.PI);
  const red = paintSign(329, 236, '#a01d20', p => {
    p.fillStyle = '#eceae1'; p.font = 'bold 75px sans-serif';
    p.fillText('WRONG', 164.5, 76, 275);
    p.fillText('WAY', 164.5, 161);
  }, 0);
  mount('walnut_street_wrong_way', wrongWay[0], 36.82, wrongWay[1] - .082, .83, .59, red);
  for (const [i, [x, v, h, a]] of parking.entries()) {
    const paid = paintSign(320, 456, '#1e3159', p => {
      p.fillStyle = '#c38643'; p.fillRect(122, 25, 76, 72);
      p.font = 'bold 63px sans-serif'; p.fillStyle = '#eeeade'; p.fillText('P', 160, 66);
      p.font = 'bold 30px sans-serif'; p.fillText('PAID PARKING', 160, 143, 269);
      p.fillRect(20, 189, 280, 223);
      p.font = 'bold 26px sans-serif'; p.fillStyle = '#286047'; p.fillText('ParkMobile', 160, 231);
      p.fillStyle = '#cc8547'; p.fillRect(37, 325, 174, 63);
      // Only the nearer sign has legible zone digits.
      if (!i) {
        p.font = 'bold 39px sans-serif'; p.fillStyle = '#412a24'; p.fillText('351305', 124, 358);
      }
    }, 0);
    mount('main_street_paid_parking_' + i, x + .072 * Math.sin(a), h, v + .072 * Math.cos(a), .45, .63, paid, a);
  }
}

export function firstBaptist(W, add) {
  const G = new Geo();
  street(G, W);
  steps(G, W);
  portico(G);
  steeple(G);
  nave(G);
  rear(G);
  const mesh = add(G, X, 0, Z, A);
  mesh.material = lit();
  mesh.name = 'first_baptist_church';
  lettering(mesh);
}
