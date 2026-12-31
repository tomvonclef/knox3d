import assert from 'node:assert/strict';
import test from 'node:test';
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { cutParkway, parkwayShoulder, parkwayWall } from '../src/parkwayWall.js';
import { FENCES } from '../src/walk.js';

const W = await loadWorld(read);
const hit = (mesh,x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
function at(u,d) {
  const v = 5.98-.005*u+d;
  return [980+u*Math.cos(.55)+v*Math.sin(.55),-225-u*Math.sin(.55)+v*Math.cos(.55)];
}

test('Historic Preservation stays above the parkway at the measured wall', () => {
  const g = new BufferGeometry(), p = [], idx = [];
  for (let j = 0; j <= 64; j++) for (let i = 0; i <= 64; i++) {
    const x = 768+i*4, z = -256+j*4, a = j*65+i;
    p.push(x,W.ground[(z+1024)/4*513+(x+1024)/4],z);
    if (i<64 && j<64) idx.push(a,a+65,a+1,a+1,a+65,a+66);
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('normal',new Float32BufferAttribute(p.length,3));
  g.setIndex(idx);
  cutParkway(g,W);
  const terrain = new Mesh(g,new MeshBasicMaterial());
  for (let u = -44; u <= 44; u += 2) for (const d of [-2,-.4,.4,2]) {
    const [x,z] = at(u,d), h = hit(terrain,x,z);
    assert.ok(Math.abs(W.groundAt(x,z)-h)<.001);
    assert.ok(Math.abs(W.walkAt(x,z)-h)<.001);
  }
  assert.ok(Math.abs(W.groundAt(...at(0,-1))-27.87)<.04);
  assert.ok(Math.abs(W.groundAt(...at(0,1))-24.12)<.04);
  assert.ok(W.surfAt(...at(-44,0))>35);
});

test('retaining wall, cap and collision segments run between the two road surfaces', () => {
  const g = new Geo(), rows = parkwayWall(W,g);
  const wall = new Mesh(g.done(),new MeshBasicMaterial());
  assert.equal(rows.length,90);
  for (const row of rows)
    assert.ok(FENCES.some(f => row.every((q,i) => Math.abs(f[i]-q)<.0051)));
  for (let u = -43.5; u <= 44; u++) {
    const cap = hit(wall,...at(u,0));
    assert.ok(Math.abs(cap-W.surfAt(...at(u,0)))<.05);
    assert.ok(cap-W.groundAt(...at(u,-.4))>.45);
    assert.ok(cap-W.groundAt(...at(u,.4))>.45);
  }
});

test('the high shoulder stops on its own side of the wall', () => {
  for (let u = -24; u <= 24; u++) {
    const p = at(u,.65), edge = parkwayShoulder(...p);
    assert.ok(W.groundAt(...edge)-W.groundAt(...p)>2.4);
    assert.deepEqual(parkwayShoulder(...at(u,-1)), at(u,-1));
  }
});
