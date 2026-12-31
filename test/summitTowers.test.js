import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { drawLayout, roofLayout } from '../src/roofLayouts.js';
import { towerLevels } from '../src/summitTowers.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const surf = new Float32Array(1024 * 1024).fill(73.52);
const at = (x, z) => (z + 1023) / 2 * 1024 + (x + 1023) / 2;
surf[at(-229, -389)] = 79.33;
surf[at(-259, -421)] = 44;
towerLevels({ city, surf, groundAt: () => 42 });
const layout = roofLayout(city.parts[412]), g = new Geo(), base = city.parts[412][2] / 10 - layout.parapet;
const vents = drawLayout(g, layout, base);

test('Summit Towers has two stepped rooms, a narrower central room and twelve roof vents', () => {
  assert.ok(roofLayout(city.parts[413]).skip);
  assert.ok(Math.abs(base - 73.92) < .001);
  assert.equal(vents.length, 12);
  for (const [kind, , y] of vents) {
    assert.equal(kind, 'mush');
    assert.equal(y, base);
  }
  const areas = new Map();
  for (let i = 0; i < g.p.length; i += 9) {
    const [x, y, z, a, b, c, p, q, r] = g.p.slice(i, i + 9);
    if (y !== b || y !== q) continue;
    const area = ((c - z) * (p - x) - (a - x) * (r - z)) / 2;
    assert.ok(area > 0);
    const level = Math.round(y * 100) / 100;
    areas.set(level, (areas.get(level) || 0) + area);
  }
  assert.deepEqual([...areas.keys()].sort(), [75.31, 75.33, 76.44, 76.45, 79.31]);
  assert.ok(Math.abs(areas.get(79.31) - 39.21) < .02);
});

test('Summit Towers removes the large square and preserves the lower street', () => {
  const near = (x, z, y) => assert.ok(Math.abs(surf[at(x, z)] - y) < .005, [x, z, surf[at(x, z)]].join(', '));
  near(-225, -387, 79.31);
  near(-229, -389, 73.92);
  near(-259, -421, 44);
  near(-249, -419, 42);
  near(-241, -407, 76.44);
  near(-209, -369, 76.45);
});
