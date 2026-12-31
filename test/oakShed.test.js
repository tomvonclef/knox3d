import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { oakShedLevels, oakShed } from '../src/oakShed.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));

const heights = async (name,n) => {
  const raw = gunzipSync(await read('data/'+name+'.dat'));
  const d = new Int16Array(raw.buffer,raw.byteOffset,n*n);
  for (let i = 0; i < d.length; i++) if (i%n) d[i] += d[i-1];
  return Float32Array.from(d,v => v/100-20);
};
const legacy = structuredClone(city.parts[1034]);
const ground = await heights('ground',513), surf = await heights('surf',1024), prior = surf.slice();
const groundAt = (x,z) => terrainHeight(ground,x,z);
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0,512*512);
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
oakShedLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => oakShed(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObjects(model)[0]?.point.y;


test('The shed south of Oak Avenue has a red gable and five pairs of pale roof panels', () => {
  assert.deepEqual(parts,[city.parts[1034]]);
  const c = 1/Math.hypot(1,.615), s = .615*c;
  const world = (u,v) => [-509.4+u*c-v*s,-533.4+u*s+v*c];
  for (const [u,v,y] of [[7.34,1,27.14],[1,12,23.97],[13,20,24.31]]) {
    const [x,z] = world(u,v);
    assert.ok(Math.abs(hit(x,z)-y) < .02, [x,z,y,hit(x,z)].join());
  }
  const pale = (u,v) => {
    const [x,z] = world(u,v);
    const h = new Raycaster(new Vector3(x,60,z),down).intersectObjects(model)[0];
    return h.object.geometry.attributes.color.getY(h.face.a) > .5;
  };
  for (const u of [5,9]) for (const v of [1.22,5.02,8.82,12.62,16.42]) {
    assert.ok(pale(u,v));
    assert.ok(!pale(u,v+1));
  }
  assert.ok(pale(7.36,21));
  assert.ok(!pale(2,1.22));
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,a.y+1.5,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 1.4, JSON.stringify(check));
  }
});

test('Oak Avenue height grid follows the new roof and leaves neighboring cells alone', () => {
  let count = 0;
  for (let x = -525; x <= -493; x += 2) for (let z = -537; z <= -501; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (surf[i] !== prior[i]) {
      assert.ok(prior[i] >= 23.7 && prior[i] <= 26.8);
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
    }
  }
  assert.ok(count > 85);
  for (const [x,z] of [[-522,-518],[-522,-514],[-518,-510]]) {
    assert.equal(cost0[cell(x,z)],13);
    assert.equal(hit(x,z),undefined);
  }
  assert.equal(cost0[cell(-502,-530)],0);
});

test('Oak Avenue wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
  assert.equal(walls.length,4);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});

test('Oak Avenue roof data agrees with the pipeline for both old and rebuilt city parts', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const { ring,top,rise,form,roof } = rows.find(row => row.part === 1034).pieces[0];
  const expected = city.parts[1034];
  const baked = [ring,legacy[1],top,legacy[3],legacy[4],roof,rise,[...form,...roof]];
  assert.deepEqual(expected,baked);
  for (const part of [legacy,baked]) {
    const grid = prior.slice();
    oakShedLevels({city:{parts:[part]},surf:grid,cost0,cell,groundAt});
    assert.deepEqual(part,expected);
    assert.deepEqual(grid,surf);
  }
});
