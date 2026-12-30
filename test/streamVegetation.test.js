import assert from 'node:assert/strict';
import test from 'node:test';
import { plantGroups, updatePlants } from '../experiments/block-streaming/vegetation.js';

const matrix = (x, z) => [0, 0, -3, 0, 0, 7, 0, 0, 4, 0, 0, 0, x, 11, z, 1];
const red = [1, 0, 0, 1], green = [0, 1, 0, 1];

test('plant groups retain transforms and tints across empty kinds and reject partial files', () => {
  const data = new Float32Array([...matrix(10, 2), ...matrix(11, 3), ...red, ...green, ...matrix(12, 4), ...green]);
  const groups = plantGroups(data, [2, 0, 1]);
  assert.deepEqual([...groups[0].colors], [...red, ...green]);
  assert.equal(groups[1].matrices.length, 0);
  assert.deepEqual([...groups[2].matrices], matrix(12, 4));
  assert.throws(() => plantGroups(data.subarray(1), [2, 0, 1]), /size/);
  assert.throws(() => plantGroups(data, [2, 0, 0]), /size/);
});

test('adjacent repeats share tree prototypes without rounding the root or shifting retained trees on eviction', () => {
  const mesh = () => ({ position: { set(x, y, z) { Object.assign(this, { x, y, z }); } } });
  const crown = mesh(), trunk = mesh(), pool = { crown, meshes: [crown, trunk] };
  const offset = 9_999_999_000;
  const west = { dx: offset - 1024, dz: -offset, groups: plantGroups(new Float32Array([...matrix(511.875, 4.25), ...red]), [1]) };
  const east = { dx: offset, dz: -offset, groups: plantGroups(new Float32Array([...matrix(-511.75, -2.5), ...green]), [1]) };
  const active = new Set([west, east]);
  updatePlants(pool, 0, active);
  const buffer = crown.thinInstances.matrices;
  for (const m of pool.meshes) {
    assert.equal(m.position.x + m.thinInstances.matrices[12], offset - 512.125);
    assert.equal(m.position.x + m.thinInstances.matrices[28], offset - 511.75);
    assert.equal(m.position.z + m.thinInstances.matrices[30], -offset - 2.5);
  }
  active.delete(west);
  updatePlants(pool, 0, active);
  assert.equal(crown.thinInstances.matrices, buffer);
  assert.deepEqual([...buffer.subarray(0, 16)], matrix(-511.75, -2.5));
  assert.equal(crown.position.x + buffer[12], offset - 511.75);
  assert.deepEqual([...crown.thinInstances.colors.subarray(0, 4)], green);
  active.clear();
  updatePlants(pool, 0, active);
  assert.equal(crown.thinInstances.count, 0);
  assert.equal(trunk.thinInstances.count, 0);
});
