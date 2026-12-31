import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { neylandLanding,pavilionWalk,pavilionPier } from '../src/neylandLanding.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS,FENCES } from '../src/walk.js';

const W=await loadWorld(read), g=new Geo();
neylandLanding(g);
const mesh=new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
const at=(u,v)=>[15+u*Math.cos(.624)+v*Math.sin(.624),612-u*Math.sin(.624)+v*Math.cos(.624)];
const hit=(x,z,h=10)=>new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('pavilion has a hip roof over a public terrace and two lower paths',()=>{
  assert.ok(g.p.every(Number.isFinite));
  assert.equal(W.extra.piers.filter(pavilionPier).length,2);
  for(const [u,v,h] of [[-1.3,.1,8.57],[-1.31,2.1,6.94],[2.9,1,2.91],[6.2,-5.2,1.35],[6.2,3.3,.85],[-9,3.5,.85],[0,6.1,.85]]) {
    const p=at(u,v);
    assert.ok(Math.abs(hit(...p)-h)<.04,[u,v,h]);
    assert.ok(Math.abs(W.walkAt(...p)-Math.min(2.91,h))<.01);
  }
  for (const sign of [-1,1]) {
    assert.ok(W.groundAt(...at(13*sign,2))<.15);
  }
});

test('both approaches, the crosswalk and the metal ends clear the bank and join the floats',()=>{
  const [decks,walls]=pavilionWalk();
  for (const [rows,actual] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(actual.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)));
  }
  for(const [i,[x,y,z,a,h,b,w]] of decks.entries()) {
    const dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    for(let j=0;j<=100;j++) for (let f=-5;f<=5;f++) {
      const t=j/100, u=x+t*dx+f*w*dz/(10*len), v=z+t*dz-f*w*dx/(10*len), k=y+t*(h-y);
      assert.ok(W.groundAt(u,v)<k,[i,u,v,k]);
      if (j>0 && j<100 && !f) assert.ok(Math.abs(W.walkAt(u,v)-k)<.1,[i,u,v,k,W.walkAt(u,v)]);
    }
    // The last two long timber docks are built by the generic pier code.
    if (i===13||i===15) continue;
    for (let j=0;j<23;j++) {
      const t=(j+.5)/23,k=y+t*(h-y);
      assert.ok(Math.abs(hit(x+t*dx,z+t*dz,k+.24)-k)<(i===2?.18:.1),[i,j]);
    }
  }
});
