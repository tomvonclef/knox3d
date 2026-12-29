import { NORTH, repeatAxis, SIDE, SIZE, WEST } from './window.js';

// The survey plus a 512 m apron. A repeat period spans two copies.
export const REACH = 1536, STEP = 8, ROW = 2 * REACH / STEP + 1;
export const PATCH = SIZE * SIDE / 2;
const PERIOD = SIZE * SIDE * 2;
const index = (x, z) => ((z + REACH) * ROW + x + REACH) / STEP;

export function* terrainPatches(repeat) {
  const n = (repeat ? PERIOD : REACH * 2) / PATCH;
  const west = repeat ? WEST : -REACH, north = repeat ? NORTH : -REACH;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const [u, sx] = repeat ? repeatAxis(i, 2) : [i, 1];
    const [v, sz] = repeat ? repeatAxis(j, 2) : [j, 1];
    yield [west + i * PATCH, north + j * PATCH, west + u * PATCH, north + v * PATCH, sx, sz];
  }
}

// Projected ground fits within one block of the target. Include that
// margin on both sides of the block containing the target.
export function patchPosition(start, origin, repeat) {
  const center = origin + SIZE / 2;
  if (repeat) start += PERIOD * Math.round((center - start - PATCH / 2) / PERIOD);
  if (Math.abs(center - start - PATCH / 2) <= PATCH / 2 + 1.5 * SIZE) return start;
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
