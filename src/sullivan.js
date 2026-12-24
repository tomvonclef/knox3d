// Sullivan's at East Jackson and Central. The former saloon and its annex
// share a party wall. They turn a little over 112° around the drum of the
// turret. The street faces below the turret are three flat shop windows.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { poly, ring, teeth, up } from './church.js';
import { paintSign } from './signs.js';

const x0 = 13.15, z0 = -8.83, radius = 2.08, central = -Math.PI / 2 - Math.atan(.421);
const north = -18.37, seam = -5.81, east = 22.86;
const brick = (g, c = '#713d32') => g.set(c, .91, 0, 0, 16);
const cream = '#c9bba6', iron = '#262527';
const stone = (g, c = cream) => g.set(c, .9, 0, 0, 15);
const metal = (g, c = iron) => g.set(c, .56, .38);

// Each wall is a tangent or chord. Measure along it from the corner.
function at(a, u, d = radius) {
  return [x0 + u * Math.cos(a) + d * Math.sin(a), z0 - u * Math.sin(a) + d * Math.cos(a)];
}
function turn(g, a, d = radius) {
  const [x, z] = at(a, 0, d);
  g.push(x, 0, z, 0, a);
}

function sash(g, r, wall, x, y, w, h, frame = iron, nx = 1, ny = 2, arch = 0) {
  wall.holes.push(hole(x, y, w, h, arch));
  glazed(g, r, x, y + h / 2, w, h, nx, ny, { z: -.157, frame, blind: 0, on: .15 });
}

// The iron sunbursts are grilles in front of the transom glass.
function transom(g, x, w) {
  const y = 26.73, h = 1.01, a = w * .5 - .11;
  metal(g, '#a99b82');
  for (const r of [a * .48, a * .68]) ring(g, x, y, r + .029, r, -.113, .042);
  for (let i = 0; i <= 10; i++) {
    const t = Math.PI * i / 10, c = Math.cos(t), s = Math.sin(t);
    const l = Math.min(h / s, a / Math.abs(c)), b = .48 * a;
    g.bar([x + b * c, y + b * s, -.092], [x + l * c, y + l * s, -.092], .023, 4, 1, true);
  }
  for (const k of [-1, 1]) g.box(x + k * a, y + h / 2, -.095, .036, h, .045);
  for (const k of [0, 1]) g.box(x, y + k * h, -.095, a * 2, .038, .045);
}

function shop(g, r, wall, x, w, door) {
  const frame = '#383330';
  sash(g, r, wall, x, 26.56, w, 1.34, frame, 1, 1);
  transom(g, x, w);
  if (door) {
    sash(g, r, wall, x, 23.32, w, 3.14, frame, 2, 1);
    metal(g, frame).box(x, 25.77, -.097, w, .135, .14);
    for (const side of [-1, 1]) {
      const u = x + side * w / 4;
      g.box(u, 23.87, -.096, w / 2 - .05, 1.04, .14);
      g.box(u, 23.9, -.003, w / 2 - .24, .64, .07);
    }
    for (const side of [-1, 1]) metal(g, '#aa8956').box(x + side * .11, 24.55, .045, .045, .49, .095);
  } else {
    sash(g, r, wall, x, 23.87, w, 2.59, frame, 1, 1);
    metal(g, frame).box(x, 23.58, -.03, w, .58, .16);
    metal(g, '#51463f').box(x, 23.58, .079, w - .16, .28, .07);
    metal(g, frame).box(x, 23.58, .117, w - .34, .13, .04);
  }
}
function column(g, x) {
  metal(g).cyl(x, 25.46, .082, .101, 4.63, 10);
  for (const [y, rad, h] of [[23.33, .171, .18], [23.51, .133, .12], [26.22, .135, .29], [26.47, .16, .15], [27.82, .155, .21]]) {
    g.cyl(x, y, .082, rad, h, 10);
  }
}
function band(g, a, b) {
  const x = (a + b) / 2, w = b - a;
  stone(g, '#605348').box(x, 23.14, .075, w + .15, .29, .59);
  metal(g, '#252529').box(x, 28.18, .071, w + .08, .57, .33);
  metal(g).box(x, 28.53, .104, w + .18, .14, .38).box(x, 28.74, .122, w + .25, .13, .43);
  teeth(g, a, b, 28.63, .185, .139, .087, .084, .21);
  metal(g).bar([x, 28.79, .141], [x, 28.95, .53], .028, 6);
  g.cyl(x, 28.89, .54, .125, .16, 9, .43, -.44);
  stone(g).box(x, 32.45, .018, w + .077, .29, .21);
}

function corner(g, r) {
  const half = -central / 6, w = 2 * radius * Math.sin(half);
  for (let i = -1; i <= 1; i++) {
    turn(g, central / 2 + i * 2 * half, radius * Math.cos(half));
    const wall = rect(-w / 2, 22.34, w / 2, 32.68);
    shop(g, r, wall, 0, w - .128, false);
    column(g, -w / 2); if (i === 1) column(g, w / 2);
    sash(g, r, wall, 0, 29.01, w - .41, 3.28);
    stone(g).box(0, 28.97, .016, w - .2, .14, .24);
    brick(g); solid(g, wall, -.275, .275);
    band(g, -w / 2, w / 2);
    g.pop();
  }
}

// The Lonesome Dove fascia wraps round all three panels and continues
// onto both streets. The lettering is on one continuous strip.
function fascia(mesh) {
  const points = [at(central, -1.53, 2.35)];
  for (let i = 0; i <= 3; i++) points.push(at(central * (1 - i / 3), 0, 2.35));
  points.push(at(0, 1.53, 2.35));
  const vertices = [], uv = [], index = [];
  points.forEach(([x, z], i) => {
    vertices.push(x, 27.94, z, x, 28.43, z);
    uv.push(i / 5, 0, i / 5, 1);
    if (i) { const k = i * 2; index.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index); geo.computeVertexNormals();
  const sign = new T.Mesh(geo, paintSign(1152, 74, '#252529', p => {
    p.fillStyle = '#d9d5ca'; p.font = 'bold 64px serif';
    p.fillText('L O N E S O M E   D O V E', 283, 39, 536);
    p.fillText('W E S T E R N   B I S T R O', 865, 39, 545);
  }, .04));
  sign.name = 'lonesome_dove_western_bistro';
  sign.receiveShadow = true; mesh.add(sign);
}

function turret(g, r) {
  // Three narrow round-headed lights above the belt, ringed in pale stone.
  const half = Math.PI / 8, d = 1.88 * Math.cos(half), w = 2 * 1.88 * Math.sin(half);
  for (let j = -1; j <= 6; j++) {
    turn(g, central / 2 + j * 2 * half, d);
    const wall = rect(-w / 2, 32.52, w / 2, 35.6);
    if (j < 2) {
      sash(g, r, wall, 0, 33.43, .398, 1.39, '#55231f', 1, 1, 2);
      stone(g).box(0, 33.4, .062, .62, .105, .27);
      ring(g, 0, 34.621, .533, .474, -.035, .14);
      brick(g, '#82452f'); ring(g, 0, 34.621, .475, .219, -.063, .13);
      for (const k of [-1, 1]) stone(g).box(k * .634, 34.63, .045, .262, .076, .126);
    }
    brick(g, '#663328'); solid(g, wall, -.244, .244);
    g.pop();
  }
  g.push(x0, 0, z0);
  metal(g, '#675743').lathe([[1.76, 32.5], [2.22, 32.55], [2.2, 32.66], [2.06, 32.7], [1.99, 32.79], [1.68, 32.81]], 32);
  stone(g, '#988e7c').lathe([[1.67, 35.42], [1.95, 35.49], [2.02, 35.6], [2.18, 35.68], [2.18, 35.79], [1.83, 35.87]], 32);
  const profile = [[1.89, 35.81], [1.82, 36.33], [1.63, 36.92], [1.35, 37.46], [.98, 37.97], [.51, 38.49]];
  metal(g, '#7e8986').lathe(profile, 48);
  metal(g, '#554e46');
  for (let j = 0; j < 24; j++) {
    const a = j * Math.PI / 12, pt = ([rad, y]) => [(rad + .009) * Math.sin(a), y, (rad + .009) * Math.cos(a)];
    for (let i = 1; i < profile.length; i++) g.bar(pt(profile[i - 1]), pt(profile[i]), .016, 4, 1, true);
  }
  metal(g, '#bfc1bb').lathe([[.575, 38.45], [.19, 38.86], [.084, 39.14]], 24);
  metal(g, '#554c47').cyl(0, 39.51, 0, .053, 1.08, 10);
  for (const y of [39.16, 39.38, 39.61, 39.84]) g.cyl(0, y, 0, .112, .092, 10);
  metal(g, '#c5b8a5').sph(0, 40.06, 0, .094, 8, 6);
  g.pop();
}

function gable(g, r, center, west) {
  const b = 2.44, base = 33.31, peak = 36.49;
  const face = poly([[-b, base], [b, base], [0, peak]]);
  g.push(center);
  if (west) {
    sash(g, r, face, 0, 33.67, .371, 1.47, '#632821', 1, 1, 2);
    stone(g).box(0, 33.655, .082, .68, .12, .26);
    ring(g, 0, 34.954, .464, .411, -.076, .154);
    for (const k of [-1, 1]) g.box(k * .683, 34.94, .021, .541, .079, .125);
  } else {
    for (const [w, y] of [[2.61, 34.38], [2.08, 34.7]]) stone(g, '#b19b83').box(0, y, .046, w, .076, .145);
    brick(g, '#5b2c23');
    for (let i = -2; i <= 2; i++) g.box(i * .188, 34.39, .024, .106, 1.37, .165);
    ring(g, 0, 34.93, .49, .396, -.06, .172);
  }
  brick(g); solid(g, face, -2.54, 2.54);
  for (const s of [-1, 1]) {
    const x = s * (b + .21), y = base - .065;
    metal(g, '#716b60');
    g.quad([0, peak + .052, .31], [x, y, .31], [x, y, -3.25], [0, peak + .052, -3.25]);
    for (const [dy, c, w] of [[0, '#a49982', .151], [-.196, '#736959', .12], [-.328, '#918974', .085]]) {
      metal(g, c).bar([0, peak + dy, .26], [x - .11 * s, y + dy, .26], w, 4);
    }
  }
  metal(g, '#73695c').box(0, base - .11, .131, b * 2 + .59, .29, .44);
  g.pop();
}

function entrance(g, r, wall, west) {
  const a = west ? seam : 0, b = west ? 0 : 5.58, mid = (a + b) / 2;
  for (const k of [-1, 1]) {
    const u = mid + k * 1.174;
    sash(g, r, wall, u, 28.97, .936, 3.37);
    stone(g).box(u, 28.91, .075, 1.36, .147, .271);
    brick(g, '#5c2c25');
    teeth(g, u - .87, u + .87, 32.915, .005, .296, .159, .364, .163);
  }
  const span = west ? 2.34 : 1.79;
  for (let i = 0; i < 2; i++) {
    const x = (west ? -1 : 1) * span * (i + .5);
    shop(g, r, wall, x, span - .192, west ? !i : !!i);
    column(g, x + (west ? -.5 : .5) * span);
  }
  band(g, a, b);
  for (const x of [mid - 2.165, mid, mid + 2.165]) {
    brick(g); g.box(x, 30.988, .061, .427, 4.334, .178);
    stone(g).box(x, 32.45, .128, .441, .288, .104);
  }
  gable(g, r, mid, west);
}

// There are three oculi below the six shallow blind arches. The old
// white lettering on the wall has worn almost entirely away.
function jackson(g, r) {
  turn(g, 0);
  const wall = rect(0, 22.45, east, 34.83);
  entrance(g, r, wall, false);
  for (const x of [6.62, 8.82, 11.34, 13.54, 16.06, 18.26, 21.26]) {
    sash(g, r, wall, x, 28.59, .962, 3.10);
    stone(g).box(x, 28.531, .045, 1.34, .127, .22).box(x, 31.81, .044, 1.42, .275, .234);
    if (x < 20) {
      wall.holes.push(hole(x, 33.12, 2.073, .996, 1));
      brick(g, '#68382d').box(x, 33.634, -.186, 2.14, 1.17, .079);
    } else {
      brick(g, '#61302a');
      teeth(g, x - .88, x + .88, 32.53, .042, .286, .156, .377, .155);
      sash(g, r, wall, x, 23.04, 1.32, 3.21, '#362e29');
      stone(g).box(x, 26.375, .032, 1.55, .23, .18);
    }
  }
  for (const x of [5.44, 10.08, 14.8, 19.52, east - .16]) {
    brick(g); g.box(x, 28.61, .035, .31, 12.12, .15);
  }
  for (const x of [7.72, 12.44, 17.16]) {
    const y = 26.47, path = new T.Path();
    path.absarc(x, y, .646, 0, Math.PI * 2, false);
    wall.holes.push(path);
    metal(g, '#241e1d').cyl(x, y, -.215, .687, .09, 22, 1, Math.PI / 2);
    brick(g, '#84462f');
    for (let j = 0; j < 24; j++) {
      const a = j * Math.PI / 12;
      g.box(x + .736 * Math.cos(a), y + .736 * Math.sin(a), .053, .216, .171, .218, 0, 0, a);
    }
    metal(g).bar([x - .187, y + .52, .085], [x - .187, y + 1.29, 1.14], .032, 6)
      .bar([x - .187, y + 1.29, .074], [x - .187, y + 1.29, 1.14], .031, 6);
    g.cyl(x - .187, y + 1.17, 1.14, .181, .216, 10, .34);
  }
  for (let i = 0; i < 124; i++) {
    const x = 10.56 + r() * 3.64, y = 25.76 + r() * 2.32;
    if (Math.hypot(12.44 - x, 26.47 - y) < 1.09) continue;
    const z = .01 + .006 * r();
    g.set(shade('#ab9785', .51 + .41 * r()), .84)
      .quad([x, y, z], [x + .244, y, z], [x + .244, y + .054, z], [x, y + .054, z]);
  }
  brick(g); solid(g, wall, -.322, .322);
  for (const y of [32.98, 34.71]) {
    metal(g, '#887d6c').box(east / 2, y, .071, east, .199, .353);
    metal(g, '#b2a495').box(east / 2, y + .118, .126, east, .071, .361);
  }
  for (const x of [3.12, 5.28, 9.99, 14.78, 19.45]) {
    const h = x < 4 ? 37.13 : 35.56;
    brick(g, '#643428').box(x, (h + 32.4) / 2 - .134, -.546, 1.14, h - 32.4, .84);
    for (const k of [-1, 0, 1]) g.box(x + .413 * k, h - .168, -.546, .295, .38, .844);
  }
  g.pop();
}

function centralStreet(g, r) {
  turn(g, central);
  const wall = rect(seam, 22.42, 0, 33.23);
  entrance(g, r, wall, true);
  brick(g); solid(g, wall, -.324, .324);
  // The return sits back from the projecting triangular front.
  g.box(seam / 2, 33.97, -.371, -seam, 1.644, .278);
  metal(g, '#8a806b').box(seam / 2, 34.798, -.34, -seam, .101, .412);
  const side = rect(north, 22.39, seam, 32.25);
  for (let i = 0; i < 5; i++) {
    const x = north + 1.73 + i * 2.256;
    sash(g, r, side, x, 28.44, 1.095, 1.842);
    stone(g).box(x, 28.38, .034, 1.342, .133, .213);
  }
  for (const [x, w, nx] of [[-15.86, 3.1, 3], [-12.32, 1.46, 1], [-8.64, 4.08, 3]]) {
    sash(g, r, side, x, 23.47, w, 3.79, '#352f2d', nx, 2);
    metal(g, '#3e3934').box(x, 26.09, -.09, w, .133, .197);
    if (nx > 1) g.box(x, 23.773, -.065, w, .556, .231);
    for (const s of [-1, 1]) stone(g).box(x + s * (w / 2 + .066), 25.36, .024, .133, 3.809, .19);
  }
  const c = (north + seam) / 2, w = seam - north;
  brick(g, '#804434'); solid(g, side, -.308, .308);
  metal(g).box(c, 27.494, .104, w - 1.12, .348, .341);
  metal(g, '#534d46').box(c, 32.264, -.057, w, .156, .492);
  g.pop();
}

// Keep the stepped back of the annex against the adjacent mapped lots.
// Only the street parapet is level, the roof behind it falls to the east.
function shells(g) {
  const [x, z] = at(central, seam), [u, v] = at(central, north), end = x0 + east;
  const wall = (a, b, topA, topB = topA) => {
    g.quad([a[0], 22.4, a[1]], [b[0], 22.4, b[1]], [b[0], topB, b[1]], [a[0], topA, a[1]]);
  };
  brick(g, '#69372f');
  wall([end, z0 + radius], [end, z], 34.82, 32.69);
  wall([end, z], [x, z], 32.69, 34.85);
  const [l, t] = at(central, 0, radius - .27);
  const [m, n] = at(central, seam, radius - .27);
  wall([x, z], [m, n], 34.84);
  metal(g, '#60584c');
  up(g, [x, 34.73, z], [end, 32.69, z], [end, 32.69, z0 + radius - .19], [x0, 34.73, z0 + radius - .19]);
  up(g, [x, 34.73, z], [m, 34.73, n], [l, 34.73, t], [x0, 34.73, z0 + radius - .19]);
  const rim = [[u, v], [29.87, -26.49], [29.71, -22.14], [end, -21.48], [end, z], [x, z]];
  const roof = ([x, z]) => [x, 32.24 - .044 * (x - u), z];
  for (let i = 1; i < rim.length; i++) {
    const a = rim[i - 1], b = rim[i], A = roof(a), B = roof(b);
    brick(g, '#6f3c2d'); wall(a, b, A[1], B[1]);
    metal(g, '#6d665c'); up(g, A, B, [23, 32.02, -20.81]);
  }
  up(g, roof(rim[5]), roof(rim[0]), [23, 32.02, -20.81]);
  for (const z of [-23.02, -20.52, -17.07]) {
    g.roofUnit(() => {
      metal(g, '#8f8879').box(21.37, 32.38, z, 1.16, .89, 1.27);
      metal(g, '#403e3a').cyl(21.37, 32.839, z, .471, .062, 12);
    });
  }
}

export function sullivan(W, add) {
  const g = new Geo(), r = rng(1888);
  corner(g, r); turret(g, r); jackson(g, r); centralStreet(g, r); shells(g);
  const mesh = add(g, 207.4, 0, -855.6, .67);
  mesh.name = 'sullivans_saloon'; mesh.material = lit();
  fascia(mesh);
}
