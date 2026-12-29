import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { arthurLevels, arthurRoof } from '../src/arthurRoof.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0,512*512);
const surf = new Float32Array(1024*1024).fill(40.88);
arthurLevels({ city, cell, cost0, surf, groundAt: () => 32 });
const yard = new Geo(), exterior = new Geo(), walls = [];
const facade = ([x,z],[u,v],low,high) =>
  exterior.quad([x,low,z], [x,high,z], [u,high,v], [u,low,v]);
const parts = city.parts.filter(p => arthurRoof(p,yard,walls,facade));
const mesh = g => new Mesh(g.done(),new MeshBasicMaterial());
const roof = mesh(yard), building = [roof,mesh(exterior)];
const hit = (x,z) => new Raycaster(new Vector3(x,55,z),new Vector3(0,-1,0)).intersectObjects(building)[0]?.point.y;

test('Arthur Street has a stepped north edge, two roof pitches and sixteen equipment housings', () => {
  assert.deepEqual(parts, [city.parts[1015]]);
  assert.equal(roof.geometry.userData.roofUnits.length, 16);
  for (const [u,v,y] of [
    [15,-13,41.04], [0,-11,41.56], [0,1.4,41.235], [0,12,41.02], [0,25,41.1],
    [-24.75,-2.56,42.58], [13.19,26.14,42.41], [6,32,42.01]
  ]) {
    const x = -939 + u*Math.cos(.164) + v*Math.sin(.164);
    const z = -856 - u*Math.sin(.164) + v*Math.cos(.164);
    assert.ok(Math.abs(hit(x,z) - y) < .01);
    assert.ok(within(parts[0][0][0],x,z));
  }
  let samples = 0;
  for (let x = -975; x < -900; x += 2) for (let z = -879; z < -812; z += 2) {
    const y = hit(x,z);
    if (y) samples++;
    assert.ok(Math.abs(surf[(z+1023)/2*1024 + (x+1023)/2] - (y ?? 32)) < .001);
  }
  assert.ok(samples > 470);
});

test('Arthur Street leaves the north aisle open and every visibility span on an opaque wall', () => {
  for (const [x,z] of [[-938,-870],[-934,-870],[-950,-866],[-930,-822]]) {
    assert.equal(hit(x,z), undefined);
    assert.ok(cost0[cell(x,z)]);
  }
  for (let x = -974; x < -900; x += 4) for (let z = -878; z < -812; z += 4) {
    if (hit(x,z)) assert.equal(cost0[cell(x,z)], 0);
  }
  assert.equal(walls.length, 9);
  for (const [x,z,u,v,low,high] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [0,.5,1]) for (const y of [low,high]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.2);
      const hits = new Raycaster(eye,dir).intersectObjects(building);
      assert.ok(hits.some(h => Math.abs(h.distance-.2) < .001));
    }
  }
});
