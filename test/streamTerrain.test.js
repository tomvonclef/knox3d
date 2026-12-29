import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { PATCH, patchPosition, REACH, ROW, STEP, terrainGeometry, terrainPatches } from '../experiments/block-streaming/terrain-grid.js';
import { underlay } from '../experiments/block-streaming/terrain-prepare.mjs';
import { NORTH, SIDE, SIZE, WEST } from '../experiments/block-streaming/window.js';

test('the coarse triangles stay below the 4 m survey and inside the camera depth estimate', async () => {
  const { outAt } = await loadWorld(read);
  const heights = underlay(outAt);
  assert.equal(heights.length, ROW ** 2);
  // Both grids split NE to SW. Checking all corners of the fine grid
  // also covers all intersections of the two triangulations.
  for (let z = -1024; z <= 1024; z += 4) for (let x = -1024; x <= 1024; x += 4) {
    const i = (x + REACH) / STEP, j = (z + REACH) / STEP;
    const ne = heights[Math.floor(j) * ROW + Math.ceil(i)];
    const sw = heights[Math.ceil(j) * ROW + Math.floor(i)];
    const y = (ne + sw) / 200;
    assert.ok(y >= -5 && y <= Math.max(-5, outAt(x, z) - .49));
  }
});

test('patches cover the projected window at city edges and at large positive and negative offsets', () => {
  for (const repeat of [false, true]) {
    const patches = [...terrainPatches(repeat)];
    assert.equal(patches.length, repeat ? 16 : 36);
    for (const far of repeat ? [-1e10, 0, 1e10] : [0]) {
      for (const [axis, start] of [[0, WEST], [1, NORTH]]) {
        for (let i = -3; i <= 6; i++) {
          const origin = far + start + i * SIZE;
          if (!repeat && (origin >= 1024 || origin + SIZE <= -1024)) continue;
          const xs = new Set(patches.map(p => patchPosition(p[axis], origin, repeat)));
          for (let d = -SIZE; d <= SIZE * 2; d += STEP) {
            const x = origin + d;
            assert.ok([...xs].some(left => left <= x && x <= left + 512));
          }
        }
      }
    }
  }
});

test('reflected fallback shares edge heights and corners without lowering either side', () => {
  const heights = Int16Array.from({ length: ROW ** 2 }, (_, i) => i % 5000);
  const seen = new Map(), period = 2 * SIDE * SIZE;
  for (const [x, z, u, v, sx, sz] of terrainPatches(true)) {
    const [positions] = terrainGeometry(heights, u, v);
    for (let i = 0; i < positions.length; i += 3) {
      const key = [(x - WEST + (sx < 0 ? PATCH : 0) + sx * positions[i]) % period,
        (z - NORTH + (sz < 0 ? PATCH : 0) + sz * positions[i + 2]) % period].join(',');
      if (seen.has(key)) assert.equal(positions[i + 1], seen.get(key));
      seen.set(key, positions[i + 1]);
    }
  }
  assert.equal(seen.size, (period / STEP) ** 2);
});
