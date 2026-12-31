import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { sherrodHillLevels, sherrodHillRoof } from '../src/sherrodHill.js';
import { terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const cell = (x,z) => ((z+1024)>>2)*512+((x+1024)>>2);
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0,512*512);
const surf = new Float32Array(1024*1024);
const grid = new Int16Array(gunzipSync(await read('data/ground.dat')).buffer);
const ground = new Float32Array(513*513);
for (let j = 0; j < ground.length; j += 513) {
  let row = 0;
  for (let i = j; i < j+513; i++) {
    row = (row+grid[i]) & 65535;
    ground[i] = row/100-20;
  }
}
const groundAt = (x,z) => terrainHeight(ground,x,z);
const neighbor = structuredClone(city.parts[1139]);
sherrodHillLevels({city,cell,cost0,surf,groundAt,navH:new Float32Array(512*512)});
const g = new Geo(), spans = [], faces = [];
const parts = city.parts.filter(part => sherrodHillRoof(part,g,spans,(...f) => faces.push(f)));
const roof = new Mesh(g.done(), new MeshBasicMaterial());
const hit = (x,z) => new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(roof)[0]?.point.y;

test('Sherrod uphill house clears the bank and releases the yard below the old south wall', () => {
  assert.deepEqual(parts,[city.parts[1138]]);
  assert.deepEqual(city.parts[1139],neighbor);
  assert.equal(spans.length,4);
  assert.equal(faces.length,4);
  for (const [[x,z],[u,v],lo,hi] of faces) for (let i = 0; i <= 100; i++) {
    const h = groundAt(x+(u-x)*i/100,z+(v-z)*i/100);
    assert.ok(h>lo && hi-h>1.9);
  }
  for (const [x,z] of [[806,1006],[810,1010],[814,1010]]) assert.equal(cost0[cell(x,z)],0);
  for (const [x,z] of [[802,1022],[806,1018],[810,1022]]) assert.ok(cost0[cell(x,z)]);
  assert.equal(hit(814,1019),undefined);
});

test('Sherrod north and west gables join the hipped east wing on the surface grid', () => {
  for (const [u,v] of [[.55,-4],[-4,1.34],[4,-1.44]]) {
    const x = 805+u*Math.cos(.493)+v*Math.sin(.493);
    const z = 1012-u*Math.sin(.493)+v*Math.cos(.493);
    assert.ok(Math.abs(hit(x,z)-69.25) < .001);
  }
  let count = 0;
  for (let x = 793; x <= 819; x += 2) for (let z = 999; z <= 1023; z += 2) {
    const y = hit(x,z);
    if (y === undefined) continue;
    assert.ok(Math.abs(surf[(z+1023)/2*1024+(x+1023)/2]-y)<.001);
    count++;
  }
  assert.equal(count,40);
});
