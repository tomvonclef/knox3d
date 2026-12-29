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

// Mapped trees that krutchTrees.js replaces leave mulch pits in the ground
// raster, and single mulched cells stand in the grass by Union. Paint those
// like the grass around them. By the lower pond a strip of leaf litter
// between two mulched beds turns to mulch, up to the footbridge. The shader
// picks a cell up to 1.1 m away, so the paved cells along a bed need the
// kind of that bed too: any other shows as slivers inside its edge.
// [west, north, east, south] in map meters, and the kind of ground from
// pipeline/2b_land.py, stored above the low four bits. Keep these on the
// map's grid: an edge at the park's angle shows as a staircase.
export const PITS = [[190, -200, 199, -194, 0], [189, -193, 192, -186, 0], [138, -226, 143, -221, 2], [137, -222, 138, -215, 2],
  [154, -230, 160, -225, 2], [162, -226, 163, -224, 2], [148, -198, 150, -194, 2], [141, -197, 148, -190, 1], [148, -194, 149, -191, 1],
  [170, -173, 174, -165, 1], [172, -175, 174, -173, 1], [181, -178, 182, -177, 1], [179, -177, 180, -176, 1], [174, -175, 176, -174, 1],
  [169, -173, 170, -172, 1], [167, -172, 168, -171, 1], [166, -171, 167, -170, 1], [165, -170, 166, -169, 1], [164, -169, 165, -168, 1], [163, -168, 164, -167, 1]];
export function fillKrutchPits(cells, size) {
  for (const [a, b, c, d, kind] of PITS) for (let j = b; j < d; j++) for (let i = a; i < c; i++) {
    const k = ((j + size / 2) * size + i + size / 2) * 4 + 1;
    if (cells[k] >> 4 < 3) cells[k] = cells[k] & 15 | kind << 4;
  }
}

// The park's walks and plaza are plain scored concrete, up to the curb of
// Market Street and the brick by Gay. The map gives them the brick strips
// of a plaza and, at the east end, Gay Street's own paving. paving is a
// number from sidewalks.js and turn its direction. The strip by the hotel
// is a mulched bed, not lawn. [west, north, east, south] A sliver of the
// mapped plaza runs up to EDGE meters farther, to the curbs of Union and
// Clinch. The curb of Market cuts through the first street cells, so those
// are paved too, and the joints run in the street's direction. The land shader cuts the ground away in
// WATER squares, a meter wide, which left holes in the paths. The ground lies
// below the ponds here, so it can stay.
const EDGE = 2.6, KERB = 23, WATER = 11;
export const JOINTS = 1.156;
export const PARK = [12.4, 17, 107.4, 106.8], BED = [61.8, 45.5, 110.5, 63.9];
export function paveKrutch(cells, size, paving, turn) {
  const half = size / 2, curb = [], within = ([a, b, c, d], u, v) => u >= a && u <= c && v >= b && v <= d;
  for (let j = -280; j < -80; j++) for (let i = 80; i < 260; i++) {
    const [u, v] = local(i + .5, j + .5), k = ((j + half) * size + i + half) * 4;
    if (within(PARK, u, v) && (cells[k + 1] & 15) === WATER) cells[k + 1] &= 240;
    const sliver = (cells[k + 1] & 15) === 1 && within([PARK[0] - EDGE, PARK[1] - EDGE, PARK[2], PARK[3] + EDGE], u, v);
    if (sliver || within(PARK, u, v) && (cells[k + 1] & 15) < 2) { cells[k + 1] &= 240; cells[k + 2] = turn; cells[k + 3] = paving; if (u < KERB) curb.push(k); }
    if (within(BED, u, v) && cells[k + 1] >> 4 < 3) cells[k + 1] = cells[k + 1] & 15 | 16;
  }
  for (const k of curb) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const n = k + (j * size + i) * 4, kind = cells[n + 1] & 15;
    if (cells[n + 3] && cells[n + 3] !== paving && (kind === 0 || kind === 10)) { cells[n + 2] = turn; cells[n + 3] = paving; }
  }
}
