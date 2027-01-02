import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { UNDER_STATION, BESIDE_WALLS } from '../src/streetBeds.js';

const W = await loadWorld(read);
// At these spots a second street lies higher, right beside the first, and the 4 m grid can't hold both.
const WALLED = [[581, -253], [569, -274], [-470, -238]];
// Starts of ramps and streets that share a corner of the ground with a bed
const KEPT = [[-471.6, -346.2, 29.3], [602, -235, 17.82], [593, -257, 18.89], [-262, -183, 25.91]];

test('streets beside walls and under Knoxville Station are level from curb to curb', () => {
  for (const row of [...UNDER_STATION, ...BESIDE_WALLS]) for (let i = 1; i + 3 < row.length; i += 3) {
    const [a, b, h, c, d, k] = row.slice(i, i + 6), l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l;
    for (let s = 2; s <= l - 2; s += 2) for (const o of [-row[0] + .5, 0, row[0] - .5]) {
      const x = a + u * s - v * o, z = b + v * s + u * o, off = W.groundAt(x, z) - h - (k - h) * s / l;
      if (WALLED.some(([p, q]) => Math.hypot(x - p, z - q) < 3)) continue;
      assert.ok(Math.abs(off) < .4, `${off.toFixed(2)} m off at ${x.toFixed(0)}, ${z.toFixed(0)}`);
    }
  }
});

test('streets next to those keep their heights', () => {
  for (const [x, z, y] of KEPT) assert.ok(Math.abs(W.groundAt(x, z) - y) < .1, `${x}, ${z} is ${W.groundAt(x, z).toFixed(2)}`);
});
