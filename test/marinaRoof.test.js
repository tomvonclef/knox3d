import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { DECKS, FENCES } from '../src/walk.js';
import { marinaRoofLevels, marinaCanopy, slipRoof, slipWalk } from '../src/marinaRoof.js';

const index = (x,z) => (z+1023)/2*1024+(x+1023)/2;

test('only the flat Volunteer Landing slip roof becomes a shallow gable', async () => {
  const city = JSON.parse(gunzipSync(await read('data/city.dat')));
  const parts = city.parts.filter(marinaCanopy);
  assert.equal(parts.length,1);
  const p = parts[0], before = structuredClone(p);
  const other = structuredClone(city.parts[782]);
  const surf = new Float32Array(1024*1024);
  const W = {city,surf,groundAt:()=>-5};
  surf[index(725,263)] = 5.09;
  surf[index(727,267)] = 1.05;
  surf[index(771,251)] = 8.18;
  marinaRoofLevels(W);
  assert.deepEqual(p[0],before[0]);
  assert.equal(p[2],42);
  assert.equal(p[6],11);
  assert.equal(p[7][0],1);
  assert.ok(Math.abs(p[7][1]-65.106)<.001);
  assert.deepEqual(city.parts[782],other);
  assert.equal(surf[index(725,263)],-5);
  assert.ok(Math.abs(surf[index(727,267)]-1.05)<.001);
  assert.ok(Math.abs(surf[index(771,251)]-8.18)<.001);
  for (const [x,z,y] of [[743,269,5.25],[735,277,4.34],[751,263,4.50],[755,265,4.25]])
    assert.ok(Math.abs(surf[index(x,z)]-y)<.12);
  assert.equal(surf.filter(h=>h>4 && h<5.4).length,227);
});

test('both upstream marina roofs follow their ridges and step around the connector', async () => {
  const city=JSON.parse(gunzipSync(await read('data/city.dat')));
  const before=structuredClone(city.parts);
  const surf=new Float32Array(1024*1024);
  const W={city,surf,groundAt:()=>-5};
  marinaRoofLevels(W);
  const g=new Geo();
  const selected=city.parts.flatMap((part,i)=>slipRoof(g,part) ? [i] : []);
  assert.deepEqual(selected,[130,131]);
  for (let i=0;i<city.parts.length;i++)
    if (!selected.includes(i) && !marinaCanopy(before[i])) assert.deepEqual(city.parts[i],before[i]);
  const mesh=new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
  const ray=(x,z,y=10)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
    .intersectObject(mesh).map(hit=>hit.point.y);
  for (const [x,z,slope,wide,narrow] of [
    [815.2,216.9,38.5/75.8,24,58],[896,175.4,83.7/113.8,58,24]
  ]) {
    const s=Math.sin(Math.atan(slope)), c=Math.cos(Math.atan(slope));
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    for (const u of [wide,narrow]) {
      const y=ray(...at(u,13.2));
      assert.ok(y[0]>7.02 && y[0]<7.11);
      assert.ok(Math.abs(y[0]-y[1]-.19)<.001);
      for (const v of [2,22]) {
        const p=at(u,v);
        assert.ok(ray(...p)[0]<6.42);
        const up=new Raycaster(new Vector3(p[0],2,p[1]),new Vector3(0,1,0));
        assert.ok(up.intersectObject(mesh)[0]?.point.y>5.6);
      }
    }
    assert.ok(ray(...at(wide,25))[0]>5.85);
    assert.equal(ray(...at(narrow,25)).length,0);
  }
  const [floors,posts]=slipWalk();
  for (const [rows,all] of [[floors,DECKS],[posts,FENCES]])
    for (const row of rows) assert.ok(all.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)));
  for (const [x,y,z,p,,q] of floors) for (let j=1;j<30;j++) {
    const t=j/30;
    assert.ok(Math.abs(ray(x+(p-x)*t,z+(q-z)*t,3)[0]-y)<.002);
    assert.ok(y>.15);
  }
  for (const [x,z] of [[893,179],[897,179],[899,181],[905,189],[925,173],[863,207]])
    assert.ok(Math.abs(surf[index(x,z)]-ray(x,z)[0])<.01,[x,z,surf[index(x,z)],ray(x,z)]);
});
