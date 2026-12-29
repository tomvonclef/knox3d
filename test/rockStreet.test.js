import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { rockLevels, rockRoof } from '../src/rockStreet.js';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo();
const roofs = city.parts.map(part => rockRoof(part, g)).filter(Boolean);
const mesh = new Mesh(g.done(), new MeshBasicMaterial());
const ray = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
const grid = new Float32Array(1024*1024);
rockLevels({ city, surf: grid });

test('three Rock Street roofs omit generated plant and preserve nearby buildings', () => {
  assert.deepEqual(roofs.map(r => r.y1).sort((a,b) => a-b), [21.1,22.7,28.72]);
  assert.ok(roofs.every(r => r.bare && r.lid));
  assert.equal(rockRoof([[[0,0]],0,299,null,446],g), undefined);
  assert.equal(grid[(517+1023)/2*1024 + (-15+1023)/2], 0);
  assert.ok(Math.abs(grid[(517+1023)/2*1024 + (17+1023)/2] - 21.1) < .001);
});

test('Rock Street ridge, eaves and raised rim match measured sections and surface grid', () => {
  for (const [x,z,a,b,profile] of [
    [-37.925,523.475,8.3,5.1,[[-4,29.21],[1.02,30.866],[5.8,29.29]]],
    [-19.45,547.75,9.15,6.81,[[-3.9,24.1],[5.4,24.1],[6.35,23.16]]]
  ]) {
    for (const [u,y] of profile) {
      const d = u/Math.hypot(a,b);
      assert.ok(Math.abs(ray(x + d*a, z + d*b) - y) < .03);
    }
  }
  let hits = 0;
  for (let x = -49; x <= -9; x += 2) for (let z = 507; z <= 559; z += 2) {
    const y = ray(x,z);
    if (y === undefined) continue;
    hits++;
    assert.ok(Math.abs(grid[(z+1023)/2*1024 + (x+1023)/2] - y) < .001);
  }
  assert.ok(hits > 70);
});
