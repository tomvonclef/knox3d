import { readFile } from 'node:fs/promises';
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

test('uncertain detections remain seeded and excluded at their exact tile coordinates', async () => {
  const review = JSON.parse(await readFile(new URL('../pipeline/parking_review.json', import.meta.url), 'utf8'));
  const candidates = new Set(), reviewed = new Set();
  const { cars } = W.cars;
  for (let i = 0; i < cars.length; i += 6) candidates.add([cars[i], cars[i + 1]].join());
  for (const [tile, pairs] of Object.entries(review)) {
    for (const [x, z] of pairs) {
      const id = [x, z].join();
      assert.equal(tile, [x, z].map(v => Math.floor(v / 1280) * 128).join());
      assert.ok(candidates.has(id), 'missing source detection ' + id);
      assert.ok(!reviewed.has(id), 'duplicate exclusion ' + id);
      reviewed.add(id);
      assert.ok(W.parkingArtifact(x / 10, z / 10), 'visible artifact ' + id);
    }
  }
  // Trailer yard, park drive, building edge, and tree canopy at Atchley.
  for (const id of ['6402,5738', '-3762,1792', '2198,-3988', '9702,8768']) assert.ok(reviewed.has(id));
});

test('clearance exclusions match the baked city and leave the surveyed Jackson rows available', async () => {
  const data = JSON.parse(await readFile(new URL('../pipeline/parking_clearance.json', import.meta.url), 'utf8'));
  const { cars, omit } = W.cars;
  const baked = new Set(omit.map(pair => pair.join()));
  const aerial = new Set(), seen = new Set();
  for (let i = 0; i < cars.length; i += 6) aerial.add([cars[i], cars[i + 1]].join());
  for (const [source, groups] of Object.entries(data)) {
    for (const [x, z] of Object.values(groups).flat()) {
      const key = [x, z].join();
      assert.equal(aerial.has(key), source === 'aerial', 'wrong parking layer ' + key);
      assert.ok(!seen.has(key) && baked.has(key), 'duplicate or missing exclusion ' + key);
      seen.add(key);
      assert.ok(W.parkingArtifact(x / 10, z / 10));
    }
  }
  for (const [x, z] of [[1654, -8607], [1607, -8669], [1639, -8627], [1570, -8706], [1291, -8497]]) {
    assert.ok(aerial.has([x, z].join()));
    assert.ok(!W.parkingArtifact(x / 10, z / 10));
  }
});
