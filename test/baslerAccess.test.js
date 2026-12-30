import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { baslerDecks, baslerHeight, baslerWalk } from '../src/baslerDecks.js';

const c=Math.cos(-.57594), s=Math.sin(-.57594);
const point=(u,v)=>[-156.096+c*u+s*v,811.075-s*u+c*v];
const g=new Geo();
baslerDecks(g);
const mesh=new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
function trace(u,v,h,upper=false) {
  const [x,z]=point(u,v);
  const hit=new Raycaster(new Vector3(x,h+.2,z),new Vector3(0,-1,0)).intersectObject(mesh)[0];
  const y=hit?.point.y, expected=baslerHeight(x,z,upper);
  assert.ok(Math.abs(y-h)<.05 && Math.abs(y-expected)<.05,[u,v,h,y,expected]);
}

test('Basler fixed walk receives a separate shore gangway under the launch ramp', () => {
  for (const side of [-.7,0,.7]) {
    for (let i=0;i<=90;i+=3) {
      const u=-6.7+i/5;
      const h=Math.max(1.18,Math.min(2.96,2.95-1.77*(u+3.4)/12.65));
      trace(u-.539*side,-48.984+.64*u+.842*side,h);
    }
    for (let v=-72.8;v<-10.5;v+=2) trace(11.4+side,v,1.18);
  }
  trace(14,-41.2,1.18);
  trace(14,-72.4,1.18);
  trace(10.73,-74.05,1.18);
  trace(14.53,-74.05,1.18);
  const [x,z]=point(7,-44.5);
  assert.ok(Math.abs(baslerHeight(x,z)-1.5)<.055);
  assert.ok(Math.abs(baslerHeight(x,z,true)-4.02)<.001);
  const overhead=new Raycaster(new Vector3(x,1.65,z),new Vector3(0,1,0)).intersectObject(mesh)[0];
  assert.ok(overhead.point.y-baslerHeight(x,z)>2.2);
});

test('Basler launch ramp and bent gangway carry the terrace down onto the low float', () => {
  for (const side of [-.6,0,.6]) {
    for (let i=0;i<=150;i+=5) {
      const v=-42.45-i/5;
      trace(7.765+side,v,Math.min(4.02,4.02+3.4*(v+46.5)/26),true);
    }
    for (let i=0;i<=50;i+=2) {
      const f=i/50;
      trace(7.765+side+3.205*f,-72.5-11.17*f,.62-.25*f,true);
    }
    for (let i=0;i<=100;i+=4) trace(13.24+side+9.11*i/100,-83.3-41.85*i/100,.34);
  }
  trace(23,-128,.34);
  assert.equal(baslerHeight(-69.85,710.65),undefined);
  const [spans]=baslerWalk();
  assert.ok(spans.some(([a,h,b,p,k,q,w])=>h===4.02&&k===.62&&w===2.57&&Math.abs(Math.hypot(a-p,b-q)-26)<.001));
});
