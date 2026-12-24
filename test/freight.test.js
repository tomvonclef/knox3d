import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { freightBody, yardStock } from '../src/freight.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('Gay Street freight keeps the through track and the two gaps open', () => {
  const at = (u, v) => yardStock(-42 + u * .785 + v * .62, -735 - u * .62 + v * .785);
  assert.deepEqual([20, 38, 71, 103, 153].map(u => at(u, -1.5)),
    ['round', 'grey', 'oxide', null, 'oxide']);
  assert.deepEqual([27, 56, 88].map(u => at(u, 6.4)), ['black', 'cream', null]);
  assert.equal(at(79, -9), null);
  assert.equal(at(79, -24), undefined);
  assert.equal(at(180, -1.5), undefined);
});

test('car bodies clear the rail and leave both couplers exposed', () => {
  for (const kind of ['black', 'cream', 'grey', 'round', 'oxide']) {
    const g = freightBody(new Geo(), kind);
    assert.equal(g.st.length, 1);
    assert.ok(g.p.every(Number.isFinite));
    let top = 0;
    for (let i = 0; i < g.p.length; i += 3) {
      assert.ok(Math.abs(g.p[i]) < 1.53);
      assert.ok(g.p[i + 1] > .6);
      assert.ok(Math.abs(g.p[i + 2]) < 7.4);
      top = Math.max(top, g.p[i + 1]);
    }
    assert.ok(top > 4.4 && top < 4.85);
  }
});

test('standing stock does not share the Jackson ballast with parked cars', async () => {
  const W = await loadWorld(read);
  const { cars } = W.cars;
  let count = 0;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10;
    const u = (x + 42) * .785 - (z + 735) * .62;
    const v = (x + 42) * .62 + (z + 735) * .785;
    if (u > 45 && u < 189 && v > 1 && v < 17.5) {
      assert.ok(W.parkingArtifact(x, z));
      count++;
    }
  }
  assert.ok(count >= 23);
});
