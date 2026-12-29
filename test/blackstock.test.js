import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { blackstockIsland, blackstockHeight } from '../src/blackstock.js';

test('the Tulip refuge meets the road and the walker follows the crown and both ramp panels', async () => {
  const W = await loadWorld(read), g = new Geo();
  blackstockIsland(g);
  assert.equal(W.walkAt(-679.9, -431.27), 19.60);
  assert.equal(blackstockHeight(-676.9, -424.5), undefined);
  assert.equal(blackstockHeight(-686.1, -426.1), undefined);
  const faces = new Set();
  let warnings = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map(j => new Vector3().fromArray(g.p, i + j));
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    assert.ok(n.lengthSq() > 1e-12);
    const key = [a, b, c].map(p => p.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
    if (n.y > .01) {
      const p = a.clone().add(b).add(c).divideScalar(3);
      assert.ok(Math.abs(W.walkAt(p.x, p.z) - p.y) < .0001);
      for (const q of [a, b, c, p]) assert.ok(q.y > W.groundAt(q.x, q.z));
      if (g.c[i] === 1) warnings++;
    } else if (Math.abs(n.y) < 1e-8 && n.length() > .01) {
      assert.ok([a, b, c].some(p => p.y < W.groundAt(p.x, p.z)));
    } else assert.ok(n.y >= 0);
  }
  assert.equal(warnings, 4);
});
