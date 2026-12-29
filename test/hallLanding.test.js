import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, hallNorth } from '../src/decks.js';

test('the south landing of Hall of Fame carries both northbound lanes above the bank', async () => {
  const W = await loadWorld(read);
  const { D, on } = deckShapes(W.city.decks.filter(d => d[3] === 'Hall of Fame Drive'));
  const span = D.find(d => hallNorth(d.src));
  const point = (i,v) => [span.P[i][0] + v*span.side[i][0], span.P[i][2] + v*span.side[i][1]];
  for (let i = 0; i < 3; i++) {
    assert.ok(span.hi[i] > 8 && span.hi[i] < 9);
    assert.ok(span.lo[i] < -2);
    const [x,z] = point(i,span.hi[i]);
    assert.ok(!on(x,36,z,span));
  }
  for (const v of [0,1.75,3.5,5.25,7]) {
    const start = point(0,v);
    assert.ok(Math.abs(W.groundAt(...start)-36) < .15);
    for (let j = 1; j < 24; j++) {
      const i = Math.floor(j/12), t = j/12-i, p = point(i,v), q = point(i+1,v);
      const [x,z] = p.map((a,k) => a + t*(q[k]-a));
      assert.equal(W.walkAt(x,z),36);
      assert.ok(Math.abs(W.surfAt(x,z)-36) < .1);
      assert.ok(W.cost0[W.cell(x,z)]);
    }
  }
  assert.ok(W.groundAt(459.63,-819.52) < 35);
});
