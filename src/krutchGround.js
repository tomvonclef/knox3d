// Krutch Park's own frame, and the terrain under it. This file is read
// by world.js, so it stays plain numbers without three.js.
// u runs east along Union Avenue and v south along Market Street.
export const X = 100, Z = -223, A = .423, C = Math.cos(A), S = Math.sin(A);
export const world = (u, y, v) => [X + C * u + S * v, y, Z - S * u + C * v];
export const local = (x, z) => [C * (x - X) - S * (z - Z), S * (x - X) + C * (z - Z)];
export const grade = (W, u, v) => W.groundAt(X + C * u + S * v, Z - S * u + C * v);

// Samples in and beside the water that the carved mask left above it.
// Each lies under the stream, a bank or the landing: [x, z, height].
const UNDERWATER = [[148, -176, 36.2], [152, -176, 35.95], [156, -180, 36.4], [160, -180, 36.15], [168, -180, 36.05],
  [172, -172, 35.4], [172, -168, 35], [172, -164, 33.5]];

// The narrow channel upstream of Krutch Park's lower pond is missing
// from the carved water mask. At the downstream footbridge the sampled
// path is higher than the streambed. Keep this cut inside the park,
// below the surveyed deck and both approaches in krutch.js.
//
// A concrete wall holds the planted bank 2.2 m above the parking lot.
// Four-meter samples smooth that step into a ramp across the stalls.
// Set the samples behind and beside the wall to the lot's own level.
// krutchBanks.js draws the bank that covers them.
export function lowerKrutchGround(W) {
  const lower = (x, z, y) => {
    const i = (z + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], y);
  };
  for (const [z, y] of [[-180, 35.91], [-176, 35.63]]) lower(172, z, y);
  for (const sample of UNDERWATER) lower(...sample);
  for (let x = 128; x <= 172; x += 4) for (let z = -236; z <= -176; z += 4) {
    const [u, v] = local(x, z);
    if (u > 33.6 && u < 42.6 && v > 25 && v < 56.5) lower(x, z, v < 31 ? 35.68 : 35.52);
    if (u > 36.8 && u < 44.2 && v > 20.9 && v <= 25) lower(x, z, 35.75);
  }
}

// Two of the mapped trees that krutchTrees.js replaces leave mulch pits
// in the ground raster. Paint those cells like the grass around them.
// [west, north, east, south] in the park's frame, and the kind of ground
// from pipeline/2b_land.py, stored above the low four bits.
export const PITS = [[29.5, 73, 40.3, 76, 2], [73, 60.5, 78.5, 63, 0]];
export function fillKrutchPits(cells, size) {
  const half = size / 2;
  for (const [a, b, c, d, kind] of PITS) {
    const p = [[a, b], [c, b], [c, d], [a, d]].map(([u, v]) => world(u, 0, v)), x = p.map(q => q[0]), z = p.map(q => q[2]);
    for (let j = Math.floor(Math.min(...z)); j <= Math.max(...z); j++) for (let i = Math.floor(Math.min(...x)); i <= Math.max(...x); i++) {
      const [u, v] = local(i + .5, j + .5), k = ((j + half) * size + i + half) * 4 + 1;
      if (u >= a && u <= c && v >= b && v <= d && cells[k] >> 4 === 1) cells[k] = cells[k] & 15 | kind << 4;
    }
  }
}

// The park's walks and plaza are plain scored concrete, up to the curb of
// Market Street and the brick by Gay. The map gives them the brick strips
// of a plaza and, at the east end, Gay Street's own paving. paving is a
// number from sidewalks.js and turn its direction. The strip by the hotel
// is a mulched bed, not lawn. [west, north, east, south] A sliver of the
// mapped plaza runs up to EDGE meters farther, to the sidewalks of Union
// and Clinch, which keep their own paving. The land shader cuts the ground
// away in WATER squares, a meter wide, which left holes in the paths. The
// ground lies below the ponds here, so it can stay.
const EDGE = 2.6, WATER = 11;
export const PARK = [12.4, 17, 107.4, 106.8], BED = [62.6, 46, 107, 63.2];
export function paveKrutch(cells, size, paving, turn) {
  const half = size / 2, within = ([a, b, c, d], u, v) => u >= a && u <= c && v >= b && v <= d;
  for (let j = -280; j < -80; j++) for (let i = 80; i < 260; i++) {
    const [u, v] = local(i + .5, j + .5), k = ((j + half) * size + i + half) * 4;
    if (within(PARK, u, v) && (cells[k + 1] & 15) === WATER) cells[k + 1] &= 240;
    const sliver = (cells[k + 1] & 15) === 1 && !cells[k + 3] && within([PARK[0] - EDGE, PARK[1] - EDGE, PARK[2], PARK[3] + EDGE], u, v);
    if (sliver || within(PARK, u, v) && (cells[k + 1] & 15) < 2) { cells[k + 1] &= 240; cells[k + 2] = turn; cells[k + 3] = paving; }
    if (within(BED, u, v) && cells[k + 1] >> 4 < 3) cells[k + 1] = cells[k + 1] & 15 | 16;
  }
}
