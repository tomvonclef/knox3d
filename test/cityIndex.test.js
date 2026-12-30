import assert from 'node:assert/strict';
import test from 'node:test';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { cityIndex } from '../experiments/block-streaming/city.js';

const ids = tiles => tiles.map(tile => tile.id).sort();

test('every released box is addressable, including larger blocks and the narrow edge strips', () => {
  const city = cityIndex(BLOCKS);
  assert.deepEqual(city.bounds, [-1024, -1024, 1024, 1024]);
  for (const { id, box: [x, z, x1, z1] } of BLOCKS) {
    for (const [u, v] of [[x, z], [(x + x1) / 2, (z + z1) / 2], [x1 - .01, z1 - .01]]) {
      assert.equal(city.at(u, v)?.key, id);
      const visible = BLOCKS.filter(({ box: [l, t, r, b] }) => l <= u + 256 && r >= u - 256 && t <= v + 192 && b >= v - 192);
      assert.deepEqual(ids(city.query(u, v, 256, 192)), ids(visible));
    }
  }
  assert.equal(city.at(-900, -900), undefined);
  assert.deepEqual(city.query(-900, -900, 20, 20), []);
});

test('a seam belongs to one block but the view includes both, without duplicate parts', () => {
  const parts = [{ file: 'example.mlod' }];
  const city = cityIndex([
    { id: 'large', box: [-530, -520, -128, 10] },
    { id: 'small', box: [-128, -24, -40, 10], parts },
    { id: 'near', box: [-30, -24, 0, 10] },
  ]);
  const tile = city.at(-128, 0);
  assert.equal(tile.parts, parts);
  assert.equal(tile.dx, 0);
  assert.equal(tile.dz, 0);
  assert.deepEqual(ids(city.query(-128, 0, 0, 0)), ['large', 'small']);
  assert.deepEqual(city.query(-80, 0, 10, 5), [tile]);
  assert.equal(city.at(-40, 0), undefined);
  assert.deepEqual(city.query(-35, 0, 4, 5), []);
});
