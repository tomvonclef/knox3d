import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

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
