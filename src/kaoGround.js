// Levels at Min Kao that the terrain grid cannot hold. This file has no
// drawing code, because src/world.js loads it. FRAME is the roof frame of
// src/roofProfiles.json: u crosses the building and v runs along it.
export const FRAME = [-374, 443, .425];
const cos = Math.cos(FRAME[2]), sin = Math.sin(FRAME[2]);
export const site = (u, v) => [FRAME[0] + u * cos + v * sin, FRAME[1] - u * sin + v * cos];
export const local = (x, z) => [(x - FRAME[0]) * cos - (z - FRAME[1]) * sin, (x - FRAME[0]) * sin + (z - FRAME[1]) * cos];

// Flat-roofed brick box against the north wall: u0, v0, u1, v1, top.
export const BOX = [-17.3, -44.3, 1, -40, 13.6];
// The paved terrace along the Dougherty building stands a meter above the
// lawn, behind a wall the grid is too coarse for. The last two are low
// brick boxes with flat roofs.
export const TERRACE = [
  [12, 34.6, 14.9, 73.5, 12.12], [14.9, 34.6, 17.8, 37, 12.12], [14.9, 55.4, 20.9, 61.6, 12.12],
  [14.9, 71.3, 20.9, 73.5, 12.12], [14.9, 61.6, 21.9, 65.9, 15.35], [14.9, 65.9, 21.9, 71.3, 14.15]
];

const inRing = (r, x, z) => {
  let odd = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] / 10 > z !== r[j + 1] / 10 > z &&
      x < (r[j] - r[i]) / 10 * (z - r[i + 1] / 10) / ((r[j + 1] - r[i + 1]) / 10) + r[i] / 10) odd = !odd;
  return odd;
};

// The grid blurs two drops: the entrance steps and the retaining wall of the
// terrace. Take the terrain down to the lower side, and the walking and top
// surface heights with it. src/kaoGrounds.js draws what stands above.
export function lowerKaoGround(W) {
  const cells = [];
  for (let z = 399; z < 512; z += 2) for (let x = -377; x < -318; x += 2) cells.push([x, z, W.groundAt(x, z)]);
  const walks = [];
  for (let z = 398; z < 512; z += 4) for (let x = -378; x < -318; x += 4) walks.push([x, z, W.groundAt(x, z)]);
  for (const [x, z, y] of [
    [-368, 408, 8.5], [-368, 412, 8.45], [-372, 412, 9], [-368, 416, 9], [-364, 416, 8.9],
    [-356, 460, 10.3], [-348, 460, 10.2], [-356, 464, 10.3], [-352, 464, 10.3], [-348, 464, 10.2],
    [-344, 464, 10.4], [-356, 468, 10.5], [-352, 468, 10.8], [-348, 468, 10.9], [-344, 468, 10.7],
    [-352, 472, 11], [-348, 472, 11], [-344, 472, 11], [-348, 476, 11], [-344, 476, 11],
    [-344, 480, 11], [-340, 480, 11], [-344, 484, 11], [-340, 484, 11], [-336, 484, 11],
    [-332, 484, 11], [-340, 488, 11], [-336, 488, 11], [-332, 488, 11], [-328, 488, 11.1],
    [-340, 492, 11], [-336, 492, 11], [-332, 492, 11], [-328, 492, 11.2], [-340, 496, 11],
    [-336, 496, 11], [-332, 496, 11.1], [-328, 496, 11.2], [-336, 500, 11], [-332, 500, 11],
    [-328, 500, 11.2], [-332, 504, 11.3], [-328, 504, 11.4]
  ]) {
    const i = (z + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], y);
  }
  const parts = W.city.parts.filter(p => Math.abs(p[0][0][0] / 10 + 350) < 90 && Math.abs(p[0][0][1] / 10 - 460) < 140);
  for (const [x, z, was] of cells) {
    const now = W.groundAt(x, z);
    if (was - now > .05 && !parts.some(p => inRing(p[0][0], x, z))) W.surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)] = now;
  }
  for (const [x, z, was] of walks) {
    const now = W.groundAt(x, z), k = W.cell(x, z);
    if (was - now > .05 && W.cost0[k]) W.navH[k] = Math.min(W.navH[k], now);
  }
  for (const [u0, v0, u1, v1, top] of [BOX, ...TERRACE])
    for (let z = 397; z < 520; z += 2) for (let x = -415; x < -315; x += 2) {
      const [u, v] = local(x, z), k = ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
      if (u > u0 && u < u1 && v > v0 && v < v1 && !parts.some(p => inRing(p[0][0], x, z))) W.surf[k] = top;
    }
}
