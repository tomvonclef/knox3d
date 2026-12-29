import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { grandGableLevels, grandDormer } from '../src/grandGable.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const current = city.parts.find(p => p[4] === 902 && p[0][0][0] === -7804);
const surf = new Float32Array(1024*1024), cost0 = new Uint8Array(512*512).fill(13);
const navH = new Float32Array(512*512), cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
const idx = (x,z) => (z+1023)/2*1024 + (x+1023)/2;
surf[idx(-775,-135)] = 34.08;
cost0[cell(-774,-134)] = 0;
const grid = {city,surf,cost0,navH,cell,groundAt: () => 29.3};
grandGableLevels(grid);

test('Grand Avenue keeps the low uphill eave and clears the old collision fringe', () => {
  assert.equal(current[2],328);
  assert.equal(current[6],27);
  assert.ok(Math.abs(current[7][1]-149.75)<.01);
  assert.ok(Math.abs(surf[idx(-767,-135)]-32.94)<.02);
  assert.ok(Math.abs(surf[idx(-761,-147)]-35.38)<.02);
  assert.equal(cost0[cell(-762,-146)],0);
  assert.equal(cost0[cell(-774,-134)],13);
  assert.ok(Math.abs(navH[cell(-774,-134)]-29.3)<.001);
  assert.ok(Math.abs(surf[idx(-775,-135)]-29.3)<.001);
  assert.equal(surf[idx(-785,-147)],0);
});

test('the street-side dormer matches the survey and the roof grid', () => {
  const g = new Geo();
  grandDormer(current,g);
  const mesh = new Mesh(g.done(),new MeshBasicMaterial());
  for (const [x,z,y] of [[-763,-155,34.83],[-761,-153,34.28]]) {
    const hits = new Raycaster(new Vector3(x,45,z),new Vector3(0,-1,0)).intersectObject(mesh);
    assert.ok(Math.abs(hits[0].point.y-y)<.02);
    assert.ok(Math.abs(hits[0].point.y-surf[idx(x,z)])<.001);
  }
});
