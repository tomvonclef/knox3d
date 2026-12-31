import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { jonesQuay, jonesQuayWalk, quayPart } from '../src/jonesQuay.js';
import { DECKS, FENCES } from '../src/walk.js';

const W=await loadWorld(read);
const g=new Geo();
jonesQuay(g);
const mesh=new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
const c=Math.cos(.425), s=Math.sin(.425);
const at=(u,v)=>[863+c*u+s*v,402-s*u+c*v];
function hit(x,z) {
  const ray=new Raycaster(new Vector3(x,15,z),new Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0]?.point.y;
}

test('the three rooms by the quay keep their stepped rims and recessed roofs', () => {
  const rows=W.city.parts.filter(quayPart);
  assert.equal(rows.length,1);
  assert.equal(rows[0],W.city.parts[1152]);
  assert.equal(rows[0][2],81);
  assert.equal(rows[0][6],0);
  assert.ok(g.p.every(Number.isFinite));
  for (const [u,v,y] of [[0,-2,7.59],[0,-5.3,8.11],[0,2,6.41],[0,4,6.90],
    [6.1,2.4,6.12],[5,1.05,6.57]]) {
    assert.ok(Math.abs(hit(...at(u,v))-y)<.01,[u,v,y]);
  }
  let count=0;
  for (let x=851;x<=885;x+=2) for (let z=387;z<=415;z+=2) {
    const top=hit(x,z), h=W.surfAt(x,z);
    if (top>5.5 || h>5.5) {
      assert.ok(Math.abs(top-h)<.01,[x,z,top,h]);
      count++;
    }
  }
  assert.ok(count>=26);
  assert.ok(Math.abs(hit(864.8,367.64)-7.08)<.003);
  assert.ok(W.groundAt(864.8,367.64)<.15);
  assert.equal(hit(880,368),undefined);
});

test('the apron meets its walk and the displaced cottage cannot obstruct the approach', () => {
  const [floors,fences]=jonesQuayWalk();
  for (const [rows,all] of [[floors,DECKS],[fences,FENCES]]) {
    for (const row of rows)
      assert.ok(all.some(r=>row.every((v,i)=>Math.abs(r[i]-v)<.006)));
  }
  for (const [x,y,z,a,h,b,w] of floors) {
    for (let i=1;i<20;i++) for (const d of [-.46,0,.46]) {
      const t=i/20, X=x+(a-x)*t+d*w*c, Z=z+(b-z)*t-d*w*s;
      const Y=y+t*(h-y);
      assert.ok(Math.abs(hit(X,Z)-Y)<.002,[X,Z,Y,hit(X,Z)]);
      assert.ok(Math.abs(W.walkAt(X,Z)-Y)<.01,[X,Z,Y,W.walkAt(X,Z)]);
    }
  }
  for (let u=5;u<17;u+=1) {
    const p=at(u,-5.32);
    assert.ok(Math.abs(hit(...p)-3.47)<.002);
    assert.equal(W.walkAt(...p),3.47);
  }
  for (const [u,v,blocked] of [[0,0,true],[10,-2,false],[0,6,false]])
    assert.equal(!W.cost0[W.cell(...at(u,v))],blocked);
});
