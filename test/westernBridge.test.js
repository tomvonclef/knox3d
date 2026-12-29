import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes } from '../src/decks.js';
import { westernSpans } from '../src/westernBridge.js';

test('Western Avenue keeps one bridge section across the join above Grand', async () => {
  const W = await loadWorld(read);
  const { D } = deckShapes(W.city.decks.filter(d => d[3] === 'Western Avenue'));
  const [east, west] = westernSpans(D);
  assert.deepEqual(east.P.at(-1), west.P[0]);
  assert.deepEqual(east.side.at(-1), west.side[0]);
  assert.equal(east.lo.at(-1), west.lo[0]);
  assert.equal(east.hi.at(-1), west.hi[0]);
  assert.equal(east.src[0].at(-1), west.src[0][2]);
  for (const d of [east, west]) {
    for (const [i, [x, y, z]] of d.P.entries()) {
      assert.ok(Math.abs(d.hi[i] - d.lo[i] - 27) < .001);
      if (!i || i === d.P.length - 1) continue;
      const [dx, dz] = d.side[i];
      for (const v of [d.hi[i] - 1.6, 0, d.lo[i] + 1.6]) {
        assert.ok(Math.abs(W.surfAt(x + dx * v, z + dz * v) - y) < .1);
      }
    }
  }
  // Median offsets at three unobstructed USGS cross sections.
  for (const [i, north, south] of [[4, 12.86, 14.15], [10, 12.54, 14.49], [16, 12.19, 14.75]]) {
    assert.ok(Math.abs(east.hi[i] - north) < .15);
    assert.ok(Math.abs(east.lo[i] + south) < .15);
  }
  assert.ok(W.surfAt(-537, -228) > W.groundAt(-537, -228) + 8);
});
