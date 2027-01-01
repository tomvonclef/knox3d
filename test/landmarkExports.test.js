import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { facadeKit } from '../src/facade.js';
import { groupParts, within } from '../tools/parts.js';

test('the hotel has a setback above the terrace and no overlapping generic tower', async () => {
  const world = await loadWorld(read);
  const hotel = groupParts(world.city).groups.find(g => g.name === 'Andrew Johnson Hotel');
  const { recipe } = facadeKit(world);
  assert.equal(hotel.parts.length, 7);
  const [podium] = hotel.parts;
  for (const { ring, x, z, p, i } of hotel.parts) {
    const [, base, top, [style], seed] = p;
    assert.ok(recipe(x, z, style, seed, (top - base) / 10, [1, 1, 1]).skip);
    assert.equal(within(ring, 428, 176), i === podium.i);
  }
  assert.ok(hotel.parts.some(({ ring, p }) => p[2] > 800 && within(ring, 441, 168)));
});

test('exported wall descriptions follow the model styles', async () => {
  const { city } = await loadWorld(read);
  const file = new URL('../gis/buildings.geojson', import.meta.url);
  const { features } = JSON.parse(readFileSync(file, 'utf8'));
  const labels = new Map([[3, 'glass curtain wall'], [5, 'industrial'], [7, 'stone masonry']]);
  // An empty outline holds the number of a building that no longer stands.
  assert.equal(features.length, city.parts.filter(([rings]) => rings[0].length).length);
  for (const { id, properties } of features) {
    const style = city.parts[id][3][0];
    if (labels.has(style)) assert.equal(properties.walls, labels.get(style), 'part ' + id);
  }
});
