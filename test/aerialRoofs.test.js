import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { curbDraw, uncoveredCar } from '../src/aerialSeeds.js';
import { groupParts } from '../tools/parts.js';

const W = await loadWorld(read), parts = W.city.parts;
const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));

test('corrected parts keep their numbers and carry the traced outlines', () => {
  for (const row of rows) {
    const part = parts[row.part];
    assert.equal(part[4], row.pieces[0]?.seed ?? row.seed, `part ${row.part}`);
    if (row.gone) assert.deepEqual(part[0], [[]]);
    else {
      const [first] = row.pieces;          // a piece without a ring keeps the outline it had
      if (first.ring) assert.deepEqual(part[0], first.ring, `part ${row.part}`);
      assert.equal(part[2], first.top, `part ${row.part}`);
    }
  }
});

test('demolished buildings keep an empty slot and leave their ground open', () => {
  const gone = rows.filter(r => r.gone).map(r => r.part), listed = new Set(groupParts(W.city).groups.flatMap(g => g.parts.map(q => q.i)));
  assert.deepEqual(gone, [354, 734, 895, 896, 897, 1037, 1112, 1134]);
  for (const id of gone) assert.ok(!listed.has(id), `part ${id} is still listed`);
  assert.equal(parts.filter(p => !p[0][0].length).length, gone.length);
});

test('spots opened by the corrections stay out of the seeded draws', () => {
  assert.equal(new Set(rows.map(r => r.part)).size, rows.length);
  const { cars } = W.cars, late = [];
  for (let i = 0; i < cars.length; i += 6) if (uncoveredCar(cars[i] / 10, cars[i + 1] / 10)) late.push([cars[i] / 10, cars[i + 1] / 10]);
  assert.equal(late.length, 21);
  for (const [x, z] of late) assert.ok(W.surfAt(x, z) - W.walkAt(x, z) < 1.8, `car under a roof at ${x}, ${z}`);
  assert.equal(curbDraw(-697.2, 90, true), false);
  assert.equal(curbDraw(99.2, 362.3, false), true);
  assert.equal(curbDraw(0, 0, true), true);
});
