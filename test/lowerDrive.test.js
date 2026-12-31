import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { lowerDriveLevels, lowerDriveRoof } from '../src/lowerDrive.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const surf = new Float32Array(1024*1024);
lowerDriveLevels({ city, surf });
const roof = new Geo(), exterior = new Geo(), spans = [];
const face = ([x,z],[u,v],a,b) => exterior.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => lowerDriveRoof(p,roof,spans,face));
const building = [roof,exterior].map(g => new Mesh(g.done(),new MeshBasicMaterial()));
const hit = (x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObjects(building)[0]?.point.y;

test('Lower Drive has joined pitched ridges, an open court and a lower east wing', () => {
  assert.deepEqual(parts, [city.parts[43]]);
  assert.ok(roof.p.every(Number.isFinite));
  for (const [u,v,y] of [
    [-10,-18.54,47.15], [-15,9.1,47.15], [4.55,0,47.15], [-3,0,42.75],
    [15,15.29,43.5], [2,-15,44.95], [7,-22,44.165], [-10,-13.6,42.89], [-13,0,0]
  ]) {
    const x = -335 + u*Math.cos(.43) + v*Math.sin(.43);
    const z = 680 - u*Math.sin(.43) + v*Math.cos(.43);
    assert.ok(Math.abs((hit(x,z) ?? 0) - y) < .01);
  }
  let samples = 0;
  for (let x = -367; x <= -303; x += 2) for (let z = 647; z <= 713; z += 2) {
    const y = hit(x,z);
    if (y) samples++;
    assert.ok(Math.abs(surf[(z+1023)/2*1024 + (x+1023)/2] - (y ?? 0)) < .001);
  }
  assert.ok(samples > 295);
});

test('Lower Drive occluders stay on solid walls, including the stepped roof transition', () => {
  assert.ok(spans.length >= 12);
  for (const [x,z,u,v,low,high] of spans) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [0,.5,1]) for (const y of [low,high]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.2);
      const hits = new Raycaster(eye,dir).intersectObjects(building);
      assert.ok(hits.some(h => Math.abs(h.distance-.2) < .001));
    }
  }
});
