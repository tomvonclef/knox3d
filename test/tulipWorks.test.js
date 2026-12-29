import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { tulipLevels, tulipWorks } from '../src/tulipWorks.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const surf = new Float32Array(1024*1024).fill(26);
const cost0 = new Uint8Array(512*512).fill(13);
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
const W = { city, surf, cost0, cell, groundAt: () => 26 };
tulipLevels(W);
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => tulipWorks(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;

test('Tulip and Heins have two roof levels, two rear pitches and a canopy', () => {
  assert.deepEqual(parts, [city.parts[1019],city.parts[1020]]);
  for (const [u,v,h] of [[14,2,30.44],[14,7,34.98],[7,15,34.98],[17,20,32.5],
    [20,24,31.39],[3,38,30.932],[20,38,29.376]]) {
    const x = -846.4 + (3*u-v)/Math.sqrt(10), z = -487.3 + (u+3*v)/Math.sqrt(10);
    assert.ok(Math.abs(hit(x,z)-h) < .001);
  }
  assert.equal(hit(-842,-482), undefined);
  assert.equal(cost0[cell(-842,-482)], 13);
  let count = 0;
  for (let x = -863; x < -812; x += 2) for (let z = -491; z < -432; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    assert.ok(Math.abs(surf[i]-(y ?? 26)) < .001, [x,z,y,surf[i]].join());
    if (y) count++;
  }
  assert.ok(count > 190);
  for (let x = -862; x < -812; x += 4) for (let z = -490; z < -432; z += 4) {
    const y = hit(x,z);
    if (y && Math.abs(y-30.44) > .001) assert.equal(cost0[cell(x,z)],0);
  }
});

test('Tulip wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
  const faces = new Set();
  for (const m of model) {
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(pos,i+j));
      assert.ok(new Triangle(...tri).getArea() > .001);
      const key = tri.map(v => v.toArray().join()).sort().join('/');
      assert.ok(!faces.has(key));
      faces.add(key);
    }
  }
  assert.equal(walls.length,7);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});
