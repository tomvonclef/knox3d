import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { cinderella, cinderellaFooting, cinderellaLighting } from '../src/cinderella.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { FENCES } from '../src/walk.js';

test('Cinderella ramp has ten lights, two protected sign legs and flush swale lining', async () => {
  const W=await loadWorld(read), g=new Geo();
  cinderella(W,g);
  const mesh=new Mesh(g.done(),new MeshBasicMaterial());
  const top=(x,z)=>new Raycaster(new Vector3(x,70,z),new Vector3(0,-1,0))
    .intersectObject(mesh)[0]?.point.y;
  const x=-844.96, z=-683.39, y=W.groundAt(x,z);
  assert.ok(Math.abs(top(x,z)-67.03)<.01 && Math.abs(y-27.1)<.1);
  for (let i=0;i<10;i++) {
    const a=.148+i*Math.PI/5;
    assert.ok(Math.abs(top(x+1.5*Math.cos(a),z+1.5*Math.sin(a))-66.51)<.05);
    assert.equal(top(x+1.5*Math.cos(a+.31),z+1.5*Math.sin(a+.31)),undefined);
  }
  const pools=[];
  cinderellaLighting(W,(...v)=>pools.push(v));
  assert.deepEqual(pools[0].slice(0,2),[x,z]);
  assert.ok(Math.abs(pools[0][2]+y-66.09)<.01);
  const fence=cinderellaFooting(W);
  assert.equal(fence.length,10);
  for (const row of fence) {
    assert.ok(FENCES.some(f=>row.every((v,j)=>Math.abs(v-f[j])<.0051)));
    const [a,b,c,d,h,t]=row, u=(a+c)/2, v=(b+d)/2;
    assert.ok(h<W.groundAt(u,v) && h+t>30);
  }
  assert.ok(Math.abs(top(-856.37,-648.47)-30.55)<.01);
  for (const [a,b] of [[-855.25,-647.07],[-857.73,-649.63]]) {
    const p=new Vector3(a,26,b+.5);
    assert.ok(new Raycaster(p,new Vector3(0,0,-1),0,1).intersectObject(mesh).length);
  }
  // The strip runs downhill and tees into the channel across the slope.
  for (const [a,b] of [[-848.3,-682],[-847.3,-669.7],[-844.8,-666],[-841.8,-661.8],
    [-847,-657],[-832,-668.6]]) {
    assert.ok(Math.abs(top(a,b)-W.groundAt(a,b)-.025)<.002);
    assert.ok(Math.abs(W.walkAt(a,b)-W.groundAt(a,b))<.01);
  }
});
