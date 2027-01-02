import assert from 'node:assert/strict';
import test from 'node:test';
import { rayTriangle } from '../tools/raycast.js';

test('rayTriangle returns signed distance for front/back hits and 0 for misses', () => {
  // Triangle in the z = 0 plane: (0,0,0), (2,0,0), (0,2,0)
  // Edge a = (2,0,0), edge b = (0,2,0), normal a x b = (0,0,4) (+z)
  const verts = new Float64Array([
    0, 0, 0, 2, 0, 0, 0, 2, 0,
    10, 0, 0, 12, 0, 0, 10, 2, 0,
  ]);

  // Ray from +z toward -z hits front face -> det = a . (d x b) = (2,0,0).(2,0,0) > 0 -> +t
  const front = rayTriangle(verts, 0, [0.5, 0.5, 5], [0, 0, -1]);
  assert.ok(Math.abs(front - 5) < 1e-12);

  // Ray from -z toward +z hits back face -> -t
  const back = rayTriangle(verts, 0, [0.5, 0.5, -3], [0, 0, 1]);
  assert.ok(Math.abs(back + 3) < 1e-12);

  // Non-zero offset into triangle buffer
  const second = rayTriangle(verts, 9, [10.5, 0.5, 4], [0, 0, -1]);
  assert.ok(Math.abs(second - 4) < 1e-12);

  // Outside triangle, parallel ray, and hit behind minT all return 0
  assert.equal(rayTriangle(verts, 0, [2, 2, 5], [0, 0, -1]), 0);
  assert.equal(rayTriangle(verts, 0, [0.5, 0.5, 1], [1, 0, 0]), 0);
  assert.equal(rayTriangle(verts, 0, [0.5, 0.5, -5], [0, 0, -1]), 0);
  assert.equal(rayTriangle(verts, 0, [0.5, 0.5, 1e-5], [0, 0, -1], 1e-12, 1e-3), 0);
});
