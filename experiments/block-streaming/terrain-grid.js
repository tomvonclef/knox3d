import { NORTH, SIDE, SIZE, WEST } from './window.js';

// The survey plus a 512 m apron. The repeating view uses the central 4 × 4
// blocks only, split in halves so each patch has a unique nearest copy.
export const REACH = 1536, STEP = 8, ROW = 2 * REACH / STEP + 1;
const PERIOD = SIZE * SIDE, PATCH = PERIOD / 2;
const index = (x, z) => ((z + REACH) * ROW + x + REACH) / STEP;

// Opposite edges of downtown have unrelated elevations. Join only the
// fallback at the lower of the two, including all four corners.
export function joinEdges(heights) {
  function join(a, b) { heights[a] = heights[b] = Math.min(heights[a], heights[b]); }
  for (let x = WEST; x <= WEST + PERIOD; x += STEP) {
    join(index(x, NORTH), index(x, NORTH + PERIOD));
  }
  for (let z = NORTH; z <= NORTH + PERIOD; z += STEP) {
    join(index(WEST, z), index(WEST + PERIOD, z));
  }
}

export function* terrainPatches(repeat) {
  const width = repeat ? PERIOD : REACH * 2;
  for (let z = 0; z < width; z += PATCH) for (let x = 0; x < width; x += PATCH) {
    yield [x + (repeat ? WEST : -REACH), z + (repeat ? NORTH : -REACH)];
  }
}

// Projected ground fits within one block of the target. Include that
// margin on both sides of the block containing the target.
export function patchPosition(start, origin, repeat) {
  const distance = origin + SIZE / 2 - (start + PATCH / 2);
  if (repeat) return start + PERIOD * Math.round(distance / PERIOD);
  if (Math.abs(distance) <= PATCH / 2 + 1.5 * SIZE) return start;
}

export function terrainGeometry(heights, x, z) {
  const n = PATCH / STEP, stride = n + 1, count = stride ** 2;
  const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2), indices = new Uint32Array(n * n * 6);
  let k = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const a = j * stride + i, u = x + i * STEP, v = z + j * STEP;
    const h = index(u, v);
    positions[a * 3] = i * STEP;
    positions[a * 3 + 1] = heights[h] / 100;
    positions[a * 3 + 2] = j * STEP;
    const dx = Math.abs(u) < REACH ? heights[h - 1] - heights[h + 1] : 0;
    const dz = Math.abs(v) < REACH ? heights[h - ROW] - heights[h + ROW] : 0;
    const up = 200 * STEP, length = Math.hypot(dx, up, dz);
    normals[a * 3] = dx / length;
    normals[a * 3 + 1] = up / length;
    normals[a * 3 + 2] = dz / length;
    uvs[a * 2] = (u + REACH) / (2 * REACH);
    uvs[a * 2 + 1] = (v + REACH) / (2 * REACH);
    if (i < n && j < n) {
      // Same NE–SW diagonal as the source ground, clockwise for Lite.
      indices[k++] = a;
      indices[k++] = a + 1;
      indices[k++] = a + stride;
      indices[k++] = a + 1;
      indices[k++] = a + stride + 1;
      indices[k++] = a + stride;
    }
  }
  return [positions, normals, indices, uvs];
}
