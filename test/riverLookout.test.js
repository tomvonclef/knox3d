import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { riverLookout, riverLookoutWalk } from '../src/riverLookout.js';
import { DECKS, FENCES } from '../src/walk.js';

test('the south-bank lookout rises above the slope, meets the walk and leaves the lower bank alone', async () => {
  const W = await loadWorld(read), before = W.ground.slice();
  const g = new Geo();
  riverLookout(g,W);
  assert.deepEqual(W.ground, before);
  const mesh = new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
  const surface = (x,z,y=33) => new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
  const c = Math.cos(.485), s = Math.sin(.485);
  const at = (u,v) => [406+c*u+s*v,750-s*u+c*v];
  for (const [u,y] of [[-13,21.85],[-4,21.53],[2,21.37],[9.6,21.19]]) {
    const p = at(u,-1.25);
    assert.ok(Math.abs(surface(...p)-y)<.04);
    assert.ok(W.groundAt(...p)+1<surface(...p));
    assert.ok(Math.abs(surface(...at(u,-2))-22.48)<.06);
  }
  for (const [u,v] of [[-17,5.58],[-10,5.58],[0,6.11],[6,8.58],[13,8.58],[23,8.58]]) {
    const p = at(u,v), h = surface(...p)-W.groundAt(...p);
    assert.ok(h>0 && h<.16,[u,v,h]);
  }
  for (const p of [[378,755],[379.5,757],[381.7,758],[382.3,759.8]]) {
    assert.ok(Math.abs(surface(...p)-W.groundAt(...p)-.044)<.001);
  }
  for (const [u,v] of [[-13,4.55],[-.85,4.62],[12.35,6.9]]) {
    const p = at(u,v), walk = surface(...at(u,v-1.25));
    assert.ok(surface(...p)>walk+1 && surface(...p)<walk+2.1);
    assert.ok(Math.abs(surface(...p,walk+.25)-walk-.19)<.001);
    assert.ok(walk>W.groundAt(...at(u,v-1.25)));
  }
  for (const p of [[379,746],[406,739],[400,672]]) assert.equal(surface(...p),undefined);
});

test('the lookout has a walkable deck, a river guard, six seat barriers and three planting beds', () => {
  const [decks,walls] = riverLookoutWalk();
  assert.equal(walls.length,16);
  assert.equal(walls.filter(f=>f[5]===.81).length,6);
  assert.equal(walls.filter(f=>f[5]===1.8).length,3);
  for (const [rows,actual] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(actual.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)));
  }
});
