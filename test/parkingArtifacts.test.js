import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { Cars } from '../src/cars.js';

const W = await loadWorld(read);

test('highway shadows, rail crossings and roof edges stay out of the parked fleet', () => {
  const rejected = [[-590.2, -745.8], [-335.8, -872.2], [-513.8, -395.8],
    [341.8, -810.2], [-218.2, -5.2], [516.2, 995.8]];
  const spots = [], { cars } = W.cars;
  for (let i = 0; i < cars.length; i += 6) {
    spots.push([cars[i] / 10, cars[i + 1] / 10, 0, undefined, cars.slice(i + 3, i + 6)]);
  }
  for (const [x, z] of rejected) {
    assert.ok(spots.some(([u, v]) => u === x && v === z), 'retain the seeded slot');
    assert.ok(W.parkingArtifact(x, z));
  }
  // The white vehicle in the small south-bank lot remains in the same draw sequence.
  const keeper = [499.2, 990.8];
  const sample = [...rejected, keeper].map(([x, z]) => spots.find(([u, v]) => x === u && z === v));
  const unfiltered = new Cars({ ...W, parkingArtifact: () => false }, sample, 0);
  const filtered = new Cars(W, sample, 0);
  assert.deepEqual(filtered.all, unfiltered.all.slice(-1));
});
