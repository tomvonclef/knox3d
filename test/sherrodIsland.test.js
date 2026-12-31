import assert from 'node:assert/strict';
import test from 'node:test';
import { LAND } from '../src/land.js';
import { read } from '../src/read-node.js';
import { sherrodGrass, sherrodIsland } from '../src/sherrodIsland.js';
import { sherrodStops } from '../src/crossings.js';
import { loadWorld } from '../src/world.js';

test('the Sherrod lawn follows the terrain between the travel lanes and four stop lines', async () => {
  const W = await loadWorld(read);
  assert.ok(LAND.includes(sherrodGrass));
  const edges = sherrodIsland.map(([x, z], i) => {
    const [u, v] = sherrodIsland[(i + 1) % sherrodIsland.length];
    return (a, b) => ((b - z) * (u - x) - (a - x) * (v - z)) / Math.hypot(u - x, v - z);
  });
  const depth = (x, z) => Math.min(...edges.map(f => f(x, z)));
  assert.ok(depth(726.8, 879.7) > 2);
  for (const [x, z] of sherrodIsland) assert.ok(Math.abs(depth(x, z)) < 1e-6);
  for (const [x, z] of [[722,878], [726,878], [730,878], [734,878], [726,882]]) {
    assert.ok(depth(x, z) > 0);
    assert.equal(W.cost0[W.cell(x, z)], 13);
    assert.equal(W.walkAt(x, z), W.groundAt(x, z));
  }
  const roads = W.city.roads.filter(([p]) =>
    p[0] === 7108 && p[1] === 8702 || p[0] === 7228 && p[1] === 8912);
  assert.equal(roads.length, 3);
  for (const [[a, b, u, v], width] of roads) {
    const offset = ([x, z]) => ((10*x - a)*(v - b) - (10*z - b)*(u - a)) / Math.hypot(u - a, v - b);
    const side = Math.sign(offset(sherrodIsland[0]));
    for (const p of sherrodIsland) assert.ok(side * offset(p) > width/2 + 2, 'within 20 cm of lane');
  }
  sherrodStops((x, z, u, v, width) => {
    for (let i = 0; i <= 10; i++)
      assert.ok(depth(x + (u - x)*i/10, z + (v - z)*i/10) < -width/2);
  });
});
