// The round corner of the Min H. Kao building: four banded floors on a brick
// base, a roof terrace with umbrellas, and the glass stair tower beside it.
// Centers, radii and levels are fitted to 2016 USGS returns. Umbrella places
// combine those returns with the October 2025 NAIP view. See
// references/university/the-hill.md for what is estimated.
import { BRICK } from './kaoWalls.js';

export const DRUM = { x: -383.6, z: 409.1, r: 7.1, top: 32.3, shades: [17.5, 21.75, 26, 30.3] };
export const TOWER = { x: -376.35, z: 416.7, r: 3.2, top: 42.8 };
// x, z and canopy radius. The last three stood nearer the wall in 2025.
export const UMBRELLAS = [
  [-384.7, 404.2, 1.12], [-382.4, 404.1, 1.12], [-380.4, 405.4, 1.12],
  [-378.9, 408.1, 1.12], [-378.9, 410.6, 1.12],
  [-383.6, 406.4, .95], [-382.4, 408.6, .95], [-381.2, 410.9, .95],
];
const metal = ['#9b9fa1', .5, .25], glass = ['#2b363d', .16, .1], frame = ['#a9adae', .5, .3];
const SEG = 64, TAU = Math.PI * 2;

// True on the open side of the two brick walls that the terrace meets.
export function openTerrace(x, z) {
  const north = -.41 * (x + 387) - .91 * (z - 405);
  const east = .904 * (x + 387) - .428 * (z - 405);
  const south = -.44 * (x + 382.6) - .9 * (z - 414.3);
  return north > 0 || (east > 0 && south > 0);
}

function umbrella(g, x, z, r) {
  const y = DRUM.top;
  g.set('#73777a', .5, .5).cyl(x, y + 1.05, z, .035, 2.1, 6);
  g.set('#5c6063', .7).cyl(x, y + .05, z, .3, .08, 10);
  // a shallow canopy with a small vent cap above it
  g.set('#aeb0b3', .85).cyl(x, y + 2.02, z, r, .3, 8, .2);
  g.set('#a3a6aa', .85).cyl(x, y + 2.24, z, r * .3, .12, 8, .1);
  g.set('#7d8182', .5, .4).cyl(x, y + .74, z, .52, .04, 12);
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4 + x, cx = x + .82 * Math.cos(a), cz = z + .82 * Math.sin(a);
    if (!openTerrace(cx, cz)) continue;
    g.set('#565b5e', .6, .4).box(cx, y + .44, cz, .4, .04, .4, 0, -a);
    g.box(cx + .19 * Math.cos(a), y + .66, cz + .19 * Math.sin(a), .035, .42, .4, 0, -a);
    for (const s of [-.16, .16])
      g.box(cx - s * Math.sin(a), y + .22, cz + s * Math.cos(a), .34, .44, .03, 0, -a);
  }
}

function drum(g) {
  const { x, z, r, top, shades } = DRUM;
  const sill = shades[0] - 1.35;
  g.set(...BRICK).cyl(x, (8 + sill) / 2, z, r, sill - 8, SEG);
  g.set('#c9bca4').cyl(x, sill - .06, z, r + .06, .16, SEG);
  shades.forEach((y, i) => {
    // recessed strip of windows with its mullions
    g.set(...glass).cyl(x, y - .7, z, r - .16, 1.32, SEG);
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28, px = x + (r - .13) * Math.cos(a), pz = z + (r - .13) * Math.sin(a);
      if (openTerrace(px, pz)) g.set(...frame).box(px, y - .7, pz, .08, 1.32, .07, 0, -a);
    }
    // sunshade: a thin rim on brackets, then the metal panels above it
    g.set('#a7abad', .45, .3).cyl(x, y, z, r + .85, .07, SEG);
    g.cyl(x, y - .02, z, r + .9, .13, SEG, 1, 0, 0, 0, true);
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28, px = x + (r + .4) * Math.cos(a), pz = z + (r + .4) * Math.sin(a);
      if (openTerrace(px, pz)) g.set('#7f8486', .5, .3).box(px, y - .1, pz, .8, .12, .05, 0, -a);
    }
    const end = i < shades.length - 1 ? shades[i + 1] - 1.36 : top - .02, h = end - y;
    g.set(...metal).cyl(x, y + h / 2, z, r, h, SEG);
    for (let k = 1; k < 3; k++)
      g.set('#7c8082', .6, .2).cyl(x, y + h * k / 3, z, r + .012, .035, SEG, 1, 0, 0, 0, true);
    for (let k = 0; k < 14; k++) {
      const a = (k + .5) * TAU / 14, px = x + r * Math.cos(a), pz = z + r * Math.sin(a);
      if (openTerrace(px, pz)) g.box(px, y + h / 2, pz, .03, h, .03, 0, -a);
    }
  });
  // terrace: coping outside the rail, paving within
  g.set('#b4b6b5', .6, .15).lathe([[r + .1, top - .06], [r + .1, top + .2], [6.3, top + .2], [6.3, top - .01]], SEG, x, 0, z);
  g.set('#8f8a80', .92).cyl(x, top - .04, z, 6.35, .1, SEG);
  const R = 6.2, n = 40, at = k => [x + R * Math.cos(k * TAU / n), z + R * Math.sin(k * TAU / n)];
  for (let k = 0; k < n; k++) {
    const [ax, az] = at(k), [bx, bz] = at(k + 1);
    if (!openTerrace(ax, az) || !openTerrace(bx, bz)) continue;
    g.set('#8d9294', .4, .6).bar([ax, top, az], [ax, top + 1.12, az], .03);
    g.bar([ax, top + 1.12, az], [bx, top + 1.12, bz], .035);
    for (let j = 1; j < 6; j++) g.bar([ax, top + .2 + j * .15, az], [bx, top + .2 + j * .15, bz], .009, 3);
  }
  for (const u of UMBRELLAS) umbrella(g, ...u);
}

function tower(g) {
  const { x, z, r, top } = TOWER, yaw = .425;
  g.push(x, 0, z, 0, yaw);
  const P = (k, y, q = r) => { const a = (k + .5) * TAU / 8; return [q * Math.cos(a), y, q * Math.sin(a)]; };
  // CylinderGeometry starts half a face round from P
  const turn = Math.PI / 8, shaft = 36.2, porch = 32.6;
  g.set(...BRICK).cyl(0, 9.3, 0, r + .05, 2.2, 8, 1, 0, turn);
  g.set('#28323a', .14, .1).cyl(0, (10.4 + porch) / 2, 0, r, porch - 10.4, 8, 1, 0, turn);
  // an open gallery level with the roof terrace, then the pale lift shaft
  g.set('#4a4f52', .8).cyl(0, (porch + shaft) / 2, 0, r - .9, shaft - porch, 8, 1, 0, turn);
  g.set('#ccd1d2', .5, .2).cyl(0, (shaft + top) / 2, 0, r, top - shaft, 8, 1, 0, turn);
  for (const y of [porch, shaft]) g.set('#c2c8c9', .5, .25).cyl(0, y + .15, 0, r + .16, .95, 8, 1, 0, turn);
  for (let k = 0; k < 8; k++) {
    g.set(...frame).bar(P(k, 10.4), P(k, shaft), .1);
    const a = P(k, 0, r + .02), b = P(k + 1, 0, r + .02), m = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    g.bar([m[0], 10.4, m[1]], [m[0], porch, m[1]], .045);
    for (let y = 10.9, j = 0; y < porch - .3; y += 1.0625, j++) {
      const floor = [14.1, 18.35, 22.6, 26.85, 31.1].some(f => Math.abs(f - y) < .54);
      g.set(...(floor ? ['#b5b8b8', .5, .3] : frame)).bar([a[0], y, a[2]], [b[0], y, b[2]], floor ? .15 : .04);
    }
    g.set(...frame).bar([a[0], porch + 1.65, a[2]], [b[0], porch + 1.65, b[2]], .035);
    // green glass on the two faces toward the intersection
    if (k === 6 || k === 7) {
      const A = P(k, 0, r + .03), B = P(k + 1, 0, r + .03), at = (f, y) => [A[0] + (B[0] - A[0]) * f, y, A[2] + (B[2] - A[2]) * f];
      g.set('#7fa59c', .15, .1).quad(at(.08, 37.4), at(.08, 42), at(.92, 42), at(.92, 37.4));
      g.set(...frame);
      for (let y = 37.4; y <= 42.01; y += .92) g.bar(at(.08, y), at(.92, y), .035);
      for (const f of [.08, .5, .92]) g.bar(at(f, 37.4), at(f, 42), .035);
    }
  }
  g.set('#c9cac7', .7).cyl(0, top + .08, 0, r + .15, .3, 8, 1, 0, Math.PI / 8);
  // open crown: posts carrying five hoops
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8, c = 2.4 * Math.cos(a), s = 2.4 * Math.sin(a);
    g.set('#9da2a4', .4, .6).bar([c, top, s], [c, 47.9, s], .055, 6);
  }
  for (const y of [44.4, 45.3, 46.15, 47, 47.9]) g.tor(0, y, 0, 2.4, .075, 6, 32);
  g.pop();
}

export function kaoDrum(g) {
  drum(g);
  tower(g);
}

// The parts keep both volumes in the map data; these meshes replace their walls.
export const kaoCorner = ([, , top, , seed]) => seed === 625 && (top === 323 || top === 428);
