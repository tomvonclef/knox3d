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

test('the long eastern roof widens to the southwest over its measured wall footprint', async () => {
  const { loadWorld } = await import('../src/world.js');
  const W = await loadWorld(read), part = W.city.parts[667];
  assert.equal(part[4],927);
  assert.equal(part[2],211);
  assert.deepEqual(part[0][0],[90,5334,33,5194,295,5077,316,5154]);
  assert.equal(rockRoof(part,new Geo()).y1,21.1);
  assert.equal(rockRoof([[[65,5276,0,0,0,60]],108,212,null,927],new Geo()),undefined);
  // Return clusters on the added lip. The old roof occupied the
  // second set of grid cells even though they face open ground.
  for (const [x,z] of [[9,533],[11,531],[13,529],[15,527],[17,525],[29,509]]) {
    assert.ok(Math.abs(W.surfAt(x,z)-21.1)<.001, [x,z]);
  }
  for (const [x,z] of [[5,517],[13,515],[17,513],[29,519],[31,517]]) {
    assert.ok(Math.abs(W.surfAt(x,z)-W.groundAt(x,z))<.001,[x,z]);
  }
  for (const [x,z] of [[6,518],[30,510],[14,526],[18,526],[10,530],[14,530]])
    assert.equal(W.cost0[W.cell(x,z)],0);
  for (const [x,z] of [[14,514],[30,518]]) {
    assert.equal(W.cost0[W.cell(x,z)],13);
    assert.ok(Math.abs(W.walkAt(x,z)-W.groundAt(x,z))<.001);
  }
});
