import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { riverfrontDoors } from '../src/riverfrontGarages.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read);
const sites = [[909.13, 42.32, 34.1], [946.25, 19.9, 34.6]];
const setback = (x, z) => -.5 * (x - 890.95) - Math.sqrt(.75) * (z - 62.73);

test('two surveyed Riverfront Way gables fit between the bank and the roadway', () => {
  for (const [x, z, peak] of sites) {
    const parts = W.city.parts.filter(([[ring]]) => within(ring, x, z));
    assert.equal(parts.length, 1);
    const [[[ring], base, eave, , , , rise, form]] = parts;
    assert.deepEqual(form.slice(0, 2), [1, 149]);
    assert.equal((eave + rise) / 10, peak);
    assert.equal(W.cost0[W.cell(x, z)], 0);
    assert.ok(Math.abs(W.surfAt(x, z) - peak) < 1.4);
    for (let i = 0; i < 8; i += 2) {
      const a = ring[i]/10, b = ring[i+1]/10, ground = W.groundAt(a, b);
      assert.ok(ground > base/10 - 1.5 && ground < eave/10);
      assert.ok(setback(a, b) > 4.25 + .42, 'even the eaves clear the roadway');
    }
  }
  // The old diagonal corner blocked this road cell.
  assert.equal(W.cost0[W.cell(906, 50)], 10);
  assert.ok(Math.abs(W.surfAt(905, 51) - W.groundAt(905, 51)) < .05);
  for (let d = 16; d <= 76; d++) {
    const x = 890.95 + d * Math.sqrt(.75), z = 62.73 - d * .5;
    assert.ok(W.cost0[W.cell(x, z)]);
    assert.equal(W.walkAt(x, z), W.groundAt(x, z));
  }
});

test('the garage doors and relocated garden beds leave the road clear and preserve the planting sequence', () => {
  const yard = new Geo(), beds = [];
  for (const part of W.city.parts) riverfrontDoors(part, yard, beds);
  assert.equal(beds.length, 10);
  assert.ok(beds.every(([x, z]) => Math.floor(x / 256) === 3 && Math.floor(z / 256) === 0 && setback(x, z) > 12));
  assert.ok(yard.p.length > 0);
  for (let i = 0; i < yard.p.length; i += 3) assert.ok(setback(yard.p[i], yard.p[i+2]) > 4.25);
});
