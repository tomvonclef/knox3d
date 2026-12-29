import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { clarkLevels, clarkRoof } from '../src/clarkRoof.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));

const heights = async (name,n) => {
  const raw = gunzipSync(await read('data/'+name+'.dat'));
  const d = new Int16Array(raw.buffer,raw.byteOffset,n*n);
  for (let i = 0; i < d.length; i++) if (i%n) d[i] += d[i-1];
  return Float32Array.from(d,v => v/100-20);
};
const ground = await heights('ground',513), surf = await heights('surf',1024), prior = surf.slice();
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0,512*512);
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
const groundAt = (x,z) => terrainHeight(ground,x,z);
clarkLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => clarkRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;


test('Clark has two drained bays and a raised divider above the uphill corner', () => {
  assert.deepEqual(parts, [city.parts[1049]]);
  for (const [u,v,h] of [[1,2,34.9],[16,2,35.05],[16,17,35.05],[7,10,35.7],
    [2.5,4.3,36.42],[2.5,14,36.29],[17.4,7,35.92]]) {
    const x = -998 + .95324*u - .3022*v, z = -595 + .3022*u + .95324*v;
    assert.ok(Math.abs(hit(x,z)-h) < .001);
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,parts[0][1]/10,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 2);
  }
});

test('Clark roof heights and walking grid clear the east walk and south parking lot', () => {
  let count = 0, cleared = 0;
  for (let x = -1009; x < -973; x += 2) for (let z = -601; z < -563; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001);
      count++;
    } else if (Math.abs(prior[i]-34.64) < .01) {
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
      cleared++;
    }
  }
  assert.ok(count > 85 && cleared > 60);
  for (let x = -1010; x < -972; x += 4) for (let z = -602; z < -562; z += 4)
    if (hit(x,z)) assert.equal(cost0[cell(x,z)],0);
  for (const [x,z] of [[-982,-582],[-982,-578],[-998,-570],[-994,-570]]) {
    assert.equal(hit(x,z),undefined);
    assert.equal(cost0[cell(x,z)],13);
  }
});

test('Clark wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
