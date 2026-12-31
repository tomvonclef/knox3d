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

test('orange containers, cars and bare earth no longer stand in as tents', () => {
  const { tents } = W.cars, shown = [], hidden = [];
  for (let i = 0; i < tents.length; i += 3) (W.parkingArtifact(tents[i], tents[i + 1]) ? hidden : shown).push([tents[i], tents[i + 1]]);
  const near = (list, x, z) => list.some(p => Math.hypot(p[0] - x, p[1] - z) < .1);
  for (const [x, z] of [[751.38, -867.8], [734.21, -865.68], [284.55, -784.05], [-617.38, -551.05], [-658.71, -151.32], [-538.43, 689.55], [-946.11, 896.89]]) assert.ok(near(hidden, x, z), [x, z].join());
  // The marquee west of the tracks, and canopies between the cars.
  for (const [x, z] of [[-634.36, -401.88], [-551.04, -169.12], [-718.9, 293.3], [-148.59, 699.9]]) assert.ok(near(shown, x, z), [x, z].join());
  assert.equal(tents.length, 66 * 3, 'every detection keeps its place in the draws');
});

// Each detection takes a random draw, so one that is dropped from the list
// instead of hidden changes the color of other tents and which cars stay.
test('every false tent is still detected and is hidden only by the omission list', async () => {
  const source = await readFile(new URL('../pipeline/parking.py', import.meta.url), 'utf8');
  const list = source.match(/^FALSE_TENTS = \[\n([^]*?)^\]/m)[1].replace(/#.*/g, '');
  const pairs = [...list.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m => m.slice(1).join());
  const { tents, omit } = W.cars, found = new Set(), hidden = new Set(omit.map(pair => pair.join()));
  for (let i = 0; i < tents.length; i += 3) found.add([Math.round(tents[i] * 10), Math.round(tents[i + 1] * 10)].join());
  assert.equal(new Set(pairs).size, 22);
  for (const id of pairs) {
    assert.ok(found.has(id), 'missing from the detections ' + id);
    assert.ok(hidden.has(id), 'missing from the omission list ' + id);
  }
});
