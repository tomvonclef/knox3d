import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { tulipFooting, tulipLighting, tulipMast } from '../src/tulipMast.js';
import { FENCES } from '../src/walk.js';

test('ten lamps clear the grassy slope above the Tulip footing', async () => {
  const W=await loadWorld(read), g=new Geo();
  tulipMast(W,g);
  const mast=new Mesh(g.done(),new MeshBasicMaterial());
  const x=-892.85, z=-520.93;
  const hit=(dx,dz)=>new Raycaster(new Vector3(x+dx,70,z+dz),new Vector3(0,-1,0))
    .intersectObject(mast)[0]?.point.y;
  assert.ok(Math.abs(hit(.05,.05)-62.09)<.01);
  const y=W.groundAt(x,z);
  assert.ok(Math.abs(y-24.48)<.04);
  assert.ok(Math.abs(W.walkAt(x,z)-y)<.01);
  for (let i=0; i<10; i++) {
    // October image, body centers on a 1.5 m radius, 36 degrees apart.
    const a=(9+i*36)*Math.PI/180;
    assert.ok(Math.abs(hit(1.5*Math.cos(a),1.5*Math.sin(a))-61.57)<.05);
    assert.equal(hit(1.5*Math.cos(a+Math.PI/10),1.5*Math.sin(a+Math.PI/10)),undefined);
  }
  const fence=tulipFooting(W);
  assert.equal(fence.length,8);
  for (const [i,row] of fence.entries()) {
    assert.ok(FENCES.some(f=>row.every((v,j)=>Math.abs(v-f[j])<.0051)));
    const [a,b,c,d,h,t]=row, next=fence[(i+1)%fence.length];
    assert.ok(Math.hypot(c-next[0],d-next[1])<.001);
    assert.ok(W.groundAt(a,b)>h && W.groundAt(a,b)<y+.43);
    assert.ok(h+t>60);
  }
  const pools=[];
  tulipLighting(W,(...row)=>pools.push(row));
  assert.equal(pools.length,1);
  assert.deepEqual(pools[0].slice(0,2),[x,z]);
  assert.ok(Math.abs(pools[0][2]+y-61.15)<.01);
});
