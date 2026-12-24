import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { heinsYard, heinsBarriers } from '../src/heins.js';
import { Geo } from '../src/common.js';

test('Heins fence follows the ground, leaves a Hannah entrance and shares its walking barriers', async () => {
  const W = await loadWorld(read), g = new Geo();
  heinsYard(g,W);
  const walls = heinsBarriers(W);
  assert.ok(g.p.every(Number.isFinite));
  const gate = [-869.5,-391.7];
  for (const [x,z,a,b,y,h] of walls) {
    assert.ok(Math.hypot(a-x,b-z) <= 2.901);
    assert.equal(y,Math.min(W.groundAt(x,z),W.groundAt(a,b)));
    assert.equal(h,1.82);
    assert.ok(Math.hypot((x+a)/2-gate[0],(z+b)/2-gate[1]) > 3);
  }
  for (const [x,z] of [[-865.8,-393.2],[-857.8,-357.8],[-837.2,-316.2]]) assert.ok(W.parkingArtifact(x,z));
});
