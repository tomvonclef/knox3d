import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { centralBulbs, glassBlocks, partyWall } from '../src/centralRow.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

test('South Central glass blocks leave pointing between thirteen rows', () => {
  const g = new Geo();
  glassBlocks(g, 0, 0, 2.256, 1.162);
  const rows = new Map();
  for (let i = 0; i < g.p.length; i += 18) {
    if (Math.abs(g.p[i + 2] + .061) > .0001 || g.n[i + 2] < .99) continue;
    const x = g.p[i], y = g.p[i + 1];
    assert.ok(x > -1.128 && g.p[i + 3] < 1.128);
    assert.ok(y > 0 && g.p[i + 7] < 1.162);
    if (rows.has(y)) assert.ok(x > rows.get(y).right);
    rows.set(y, { right: g.p[i + 3], count: (rows.get(y)?.count || 0) + 1 });
  }
  assert.equal(rows.size, 13);
  for (const row of rows.values()) assert.equal(row.count, 19);
});

test('each west curb crook supplies one night light and replaces nearby procedural lamps', async () => {
  const W = await loadWorld(read);
  const lamps = lampPlan(W, roadIndex(W)), bulbs = centralBulbs(W);
  assert.equal(bulbs.length, 5);
  for (const [x, y, z] of bulbs) {
    const near = lamps.filter(p => Math.hypot(p[0] - x, p[2] - z) < 4);
    assert.equal(near.length, 1);
    assert.deepEqual(near[0].slice(0, 5), [x, y, z, 0, 9]);
    assert.ok(y > 25 && y < 25.5);
  }
  for (const [x, z] of [[237.044, -743.993], [242.772, -723.789]]) {
    assert.ok(!lamps.some(p => Math.hypot(p[0] - x, p[2] - z) < .1));
  }
});

test('the finish stays on the sloping party wall above the low shops', () => {
  const g = new Geo();
  partyWall(g, [106, 6], [104, 26]);
  let finish = 0;
  for (let i = 0; i < g.p.length; i += 3) {
    const [x, y, z] = g.p.slice(i, i + 3);
    const projection = x - (106 - .1 * (z - 6));
    assert.ok(projection > -.0001 && projection < .12);
    assert.ok(y >= 26.41 && y <= 30.84);
    if (Math.abs(projection - .019) < .0001) {
      assert.ok(g.n[i] > .98);
      finish++;
    }
  }
  assert.ok(finish > 1000);
});
