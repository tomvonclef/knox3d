import test from 'node:test';
import assert from 'node:assert/strict';
import { mainThreshold } from '../src/fort.js';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

test('James White’s Fort front threshold meets the lawn on both sides', async () => {
  const W = await loadWorld(read), g = new Geo();
  mainThreshold(g,0,28.458);
  const c = Math.cos(.445), s = Math.sin(.445);
  const bottom = Math.min(...g.p.filter((_,i)=>i%3===1));
  const sides = new Set();
  for (let i=0;i<g.p.length;i+=3) {
    if (g.p[i+1] !== bottom || g.p[i+2] < .1) continue;
    const u=-7.44+g.p[i], v=22.702+g.p[i+2];
    const h=W.groundAt(743.28+c*u+s*v,.275-s*u+c*v);
    assert.ok(bottom<h && h<28.404);
    sides.add(Math.sign(g.p[i]));
  }
  assert.equal(sides.size,2);
});
