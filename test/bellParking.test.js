import assert from 'node:assert/strict';
import test from 'node:test';
import { bellParking } from '../src/bellParking.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('South Bell dividers stay off the access lane and west apartment wall', async () => {
  const W = await loadWorld(read);
  const rows = bellParking();
  assert.equal(rows.length, 22);
  const city = { roads: [], cross: [], decks: [], covers: [], lines: [], bays: [], drives: [] };
  const { position: p, aA } = roadPaint({ ...W, city }, {}, [rows], () => false).geometry.attributes;
  let triangles = 0;
  for (let j = 0; j < p.count; j += 3) {
    if (aA.getW(j) !== -2) continue;
    triangles++;
    for (let i = 0; i <= 8; i++) for (let k = 0; k <= 8-i; k++) {
      const at = f => (f(j)*i + f(j+1)*k + f(j+2)*(8-i-k))/8;
      const x = at(n => p.getX(n)), z = at(n => p.getZ(n)), y = at(n => p.getY(n));
      assert.ok(!W.inTraffic(x,z));
      assert.ok(W.surfAt(x,z) - W.walkAt(x,z) < 1);
      assert.ok(y - W.walkAt(x,z) > .012 && y - W.walkAt(x,z) < .09);
    }
  }
  assert.equal(triangles, 88);
});
