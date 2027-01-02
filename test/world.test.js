import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { HALF, loadWorld, sampleTriGrid } from '../src/world.js';

test('navigation and surface grids include the north and west edges only', async () => {
  const W = await loadWorld(read);
  for (const [position, cell, surface] of [
    [-1024.5, -1, -1],
    [-1024, 0, 0],
    [-1023.5, 0, 0],
    [1023.5, 511, 1023],
    [1024, -1, -1],
    [1024.5, -1, -1],
  ]) {
    for (const [x, z, navIndex, surfIndex] of [
      [position, 0, 256 * 512 + cell, 512 * 1024 + surface],
      [0, position, cell * 512 + 256, surface * 1024 + 512],
    ]) {
      const point = '(' + x + ', ' + z + ')';
      if (cell < 0) {
        assert.equal(W.cell(x, z), -1, point);
        assert.equal(W.surfAt(x, z), 400, point);
        assert.equal(W.walkAt(x, z), W.groundAt(x, z), point);
      } else {
        assert.equal(W.cell(x, z), navIndex, point);
        assert.equal(W.surfAt(x, z), W.surf[surfIndex], point);
      }
    }
  }
});

test('sampleTriGrid interpolates piecewise-linearly across the NE-to-SW diagonal and clamps edges', () => {
  // 2x2 grid: NW=0, NE=10, SW=10, SE=0 -> ridge along the NE-SW diagonal (u + v = 1)
  const grid = new Float32Array([0, 10, 10, 0]);
  assert.equal(sampleTriGrid(grid, 2, 0, 0), 0);
  assert.equal(sampleTriGrid(grid, 2, 1, 0), 10);
  assert.equal(sampleTriGrid(grid, 2, 0, 1), 10);
  assert.equal(sampleTriGrid(grid, 2, 1, 1), 0);
  // Center (0.5, 0.5) lies on the NE-SW diagonal -> 10 (bilinear would give 5)
  assert.equal(sampleTriGrid(grid, 2, 0.5, 0.5), 10);
  // NW triangle (a + b < 1) and SE triangle (a + b > 1)
  assert.equal(sampleTriGrid(grid, 2, 0.25, 0.25), 5);
  assert.equal(sampleTriGrid(grid, 2, 0.75, 0.75), 5);
  // Clamping outside [0, stride - 1]
  assert.equal(sampleTriGrid(grid, 2, -2, 0), 0);
  assert.equal(sampleTriGrid(grid, 2, 5, 5), 0);
});

test('outAt matches groundAt inside, meets groundAt continuously at ±1024 m, and joins farAt at ±1216 m', async () => {
  const W = await loadWorld(read);
  for (const [x, z] of [[0, 0], [-HALF, 100], [HALF, -200], [300, -HALF], [-400, HALF]]) {
    assert.equal(W.outAt(x, z), W.groundAt(x, z));
  }
  // Continuity across the ±1024 m detailed map edge and ±1216 m rim outer edge
  for (const sign of [-1, 1]) {
    for (const fixed of [-600, 0, 600]) {
      const e1024 = sign * HALF;
      assert.ok(Math.abs(W.outAt(e1024 + sign * 0.01, fixed) - W.groundAt(e1024, fixed)) < 0.05);
      assert.ok(Math.abs(W.outAt(fixed, e1024 + sign * 0.01) - W.groundAt(fixed, e1024)) < 0.05);

      const e1216 = sign * (HALF + 192);
      assert.equal(W.outAt(e1216, fixed), W.farAt(e1216, fixed));
      assert.equal(W.outAt(e1216 + sign * 50, fixed), W.farAt(e1216 + sign * 50, fixed));
      assert.ok(Math.abs(W.outAt(e1216 - sign * 0.01, fixed) - W.farAt(e1216, fixed)) < 0.05);
      assert.equal(W.outAt(fixed, e1216), W.farAt(fixed, e1216));
      assert.ok(Math.abs(W.outAt(fixed, e1216 - sign * 0.01) - W.farAt(fixed, e1216)) < 0.05);
    }
  }
});
