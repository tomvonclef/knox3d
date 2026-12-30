import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { marinaRoofLevels, marinaCanopy } from '../src/marinaRoof.js';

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
