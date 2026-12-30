import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { shrubs } from '../src/park.js';
import { roadIndex } from '../src/street.js';

const W = await loadWorld(read);

test('south bank comes up to the surveyed shore on both sides of the bend', () => {
  // Medians of the 2016 class 2 returns within 95 cm on each axis.
  for (const [x, z, y] of [
    [344, 752, 1.42], [356, 752, 2.42], [376, 744, 2.36], [384, 740, 2.48],
    [400, 728, 1.21], [412, 724, 2.24], [428, 720, 3.06], [436, 716, 3.37],
    [448, 708, 1.70], [700, 512, 1.02], [704, 508, 1.62], [708, 504, 1.82],
    [712, 500, 1.78], [716, 496, .84], [720, 496, 2.45], [736, 484, 1.91],
  ]) {
    assert.ok(Math.abs(W.groundAt(x, z) - y) < .4, [x, z].join());
  }
});

test('the river meets each slope once without isolated patches of water', () => {
  for (const [west, east, north, south] of [[328, 464, 684, 764], [700, 740, 464, 520]]) {
    for (let x = west; x <= east; x += .25) {
      assert.ok(W.groundAt(x, north) < .15);
      let dry = false;
      for (let z = north; z <= south; z += .25) {
        if (W.groundAt(x, z) > .15) dry = true;
        else assert.ok(!dry, 'water behind bank at ' + [x, z]);
      }
      assert.ok(dry, 'missing bank at ' + x);
    }
  }
});

test('no false deck or submerged walking cell at the bank', () => {
  for (const [x, z] of [[350, 750], [362, 750], [386, 734], [390, 730], [394, 730],
    [410, 722], [422, 722], [462, 698], [706, 506], [710, 502], [718, 498], [730, 490]]) {
    const k = W.cell(x, z);
    assert.ok(Math.abs(W.navH[k] - W.groundAt(x, z)) < .001);
    if (W.cost0[k]) assert.ok(W.groundAt(x, z) > .15);
    for (const a of [x - 1, x + 1]) for (const b of [z - 1, z + 1]) {
      assert.equal(W.walkAt(a, b), W.groundAt(a, b));
      assert.ok(W.surfAt(a, b) >= W.groundAt(a, b) - .001);
    }
  }
});

test('changing the bank leaves the four Summit Hill planters in place', () => {
  const plaza = shrubs(W, roadIndex(W).edge, true).slice(-20);
  assert.ok(Math.hypot(plaza[1][0] - 25.52844, plaza[1][1] + 423.94565) < .001);
  assert.ok(Math.hypot(plaza[4][0] - 27.08234, plaza[4][1] + 425.40319) < .001);
});
