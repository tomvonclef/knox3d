import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { UNDER_STATION, BESIDE_WALLS } from '../src/streetBeds.js';

const W = await loadWorld(read);
// At these spots a second street lies higher, right beside the first, and the 4 m grid can't hold both.
const WALLED = [[581, -253], [569, -274], [-470, -238]];
// Starts of ramps and streets that share a corner of the ground with a bed
const KEPT = [[-471.6, -346.2, 29.3], [602, -235, 17.82], [593, -257, 18.89], [-262, -183, 26.02], [598, -241, 17.84]];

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

test('East Church Avenue has ground behind its bridge, and walkers stay on it', () => {
  // The corner of the ground that holds up the north lane and sidewalk. The ramp beside James White Parkway passes just below.
  assert.ok(Math.abs(W.groundAt(596, -240) - 17.97) < .02, `${W.groundAt(596, -240)}`);
  // along the avenue from 14 m before the end of the deck to 10 m behind it
  for (const o of [-5, -2.5, 0, 2.5, 5]) for (let s = -14; s <= 10; s += .5) {
    const x = 602 + .8597 * s + .5108 * o, z = -235.2 - .5108 * s + .8597 * o, y = W.walkAt(x, z);
    assert.ok(y > 17 && y < 18.5, `${y.toFixed(2)} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  }
});
