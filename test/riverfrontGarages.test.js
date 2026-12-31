import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { LAND, roadPaint } from '../src/land.js';
import { riverfrontApron } from '../src/riverfrontParking.js';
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

test('three parallel bays at the east end lie on the surveyed apron outside the travel lanes', () => {
  const roads = W.city.roads.filter(r => r[3] === 'Riverfront Way');
  const city = { roads, drives: [], cross: [], covers: [], lots: [], bays: [], lines: [] };
  const { aA, position } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const ends = new Set();
  assert.ok(LAND.includes(riverfrontApron));
  for (let i = 0; i < position.count; i += 3) {
    if (aA.getW(i) !== -2 || position.getX(i) < 960) continue;
    const corners = [i, i+1, i+2].map(j => [position.getX(j), position.getY(j), position.getZ(j)]);
    const along = corners.map(([x, , z]) => Math.sqrt(.75)*(x-965.55) - .5*(z-19.67));
    if (Math.max(...along) - Math.min(...along) < .2)
      ends.add(Math.round(along.reduce((a, b) => a + b) / 3));
    for (let j = 0; j <= 6; j++) for (let k = 0; k <= 6-j; k++) {
      const [x, y, z] = corners[0].map((a, n) => a + (corners[1][n]-a)*j/6 + (corners[2][n]-a)*k/6);
      const u = Math.sqrt(.75)*(x-965.55) - .5*(z-19.67), v = -.5*(x-965.55) - Math.sqrt(.75)*(z-19.67);
      const ground = W.groundAt(x, z);
      assert.ok(v > 4.25 && v < 7.25 && u > 2.6 && u < 22.35);
      assert.ok(Math.abs(ground - (28.375 + .00617*u + .02355*v)) < .06);
      assert.ok(y - ground > .04 && y - ground < .075);
      assert.equal(W.walkAt(x, z), ground);
    }
  }
  assert.deepEqual([...ends].sort((a, b) => a-b), [3, 9, 15, 22]);
});
