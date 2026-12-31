import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { dawsonLevels, dawsonRoof } from '../src/dawsonRoofs.js';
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
dawsonLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => dawsonRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;


test('Dawson houses have a hip roof, two lower covers and a gable with a rear extension', () => {
  assert.deepEqual(parts, [city.parts[1119],city.parts[1143]]);
  for (const [angle,u,v,h] of [[.396,2.31,-12.8,41.48],[.396,2.31,-6.8,38.175],
    [.396,8.495,-13,35.04],[.396,-3.84,-12,35.57],[.422,-10,8.7,32.574],
    [.422,-2,15.69,35.48],[.422,-2,23.91,32.67],[.422,-8,20.4,32.846]]) {
    const x = 830+u*Math.cos(angle)+v*Math.sin(angle), z = 818-u*Math.sin(angle)+v*Math.cos(angle);
    assert.ok(Math.abs(hit(x,z)-h) < .002, [u,v,h,hit(x,z)].join());
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,a.z > 818 ? 29.3 : 30.1,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 2.8);
  }
});

test('Dawson walking grid and roof heights clear the yards on both sides of Mimosa', () => {
  let count = 0, cleared = 0;
  for (let x = 811; x < 849; x += 2) for (let z = 791; z < 849; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (Math.abs(prior[i]-32.85) < .01 || Math.abs(prior[i]-35.44) < .01) {
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
      cleared++;
    }
  }
  assert.ok(count > 75 && cleared > 45, [count,cleared].join());
  for (const [x,z] of [[818,802],[834,802],[826,826],[838,830],[834,842]]) {
    assert.equal(hit(x,z),undefined);
    assert.ok(cost0[cell(x,z)]);
  }
  for (const [x,z] of [[826,806],[830,834],[838,838]]) assert.equal(cost0[cell(x,z)],0);
});

test('Dawson wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
  assert.equal(walls.length,8);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});
