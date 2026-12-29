import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { ageeLevels, ageeRoof } from '../src/ageeRoof.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));

const heights = async (name,n) => {
  const raw = gunzipSync(await read('data/'+name+'.dat'));
  const d = new Int16Array(raw.buffer,raw.byteOffset,n*n);
  for (let i = 0; i < d.length; i++) if (i%n) d[i] += d[i-1];
  return Float32Array.from(d,v => v/100-20);
};
const ground = await heights('ground',513), surf = await heights('surf',1024), prior = surf.slice();
const groundAt = (x,z) => terrainHeight(ground,x,z);
ageeLevels({city,surf});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => ageeRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObjects(model)[0]?.point.y;


test('James Agee has two gables facing the street and a low entrance roof', () => {
  assert.deepEqual(parts,[city.parts[472]]);
  const c = 1/Math.hypot(1,.383), s = -.383*c;
  for (const [u,v,y] of [[6.59,12,51.77],[4.1,10,50.53],[10,6,50.08],
    [.9,3.45,50.5],[1.1,16.07,50.5],[1.1,9.7,47.1],[6,20,49.12]]) {
    const x = -907.8+u*c-v*s, z = 15.9+u*s+v*c;
    assert.ok(Math.abs(hit(x,z)-y) < .02, [x,z,y,hit(x,z)].join());
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,a.y+1.5,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 1.4, JSON.stringify(check));
  }
});

test('James Agee Street height grid follows the new roof and leaves neighboring cells alone', () => {
  let count = 0;
  for (let x = -909; x <= -887; x += 2) for (let z = 11; z <= 37; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else assert.equal(surf[i],prior[i]);
  }
  assert.ok(count > 52);
});

test('James Agee Street wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
  assert.deepEqual(walls.map(([x,z,u,v]) => Math.round(100*Math.hypot(x-u,z-v))), [1122,1810,730]);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});

test('James Agee roof data agrees with the pipeline for both old and rebuilt city parts', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const { ring,top,rise,form } = rows.find(row => row.part === 472).pieces[0];
  const expected = city.parts[472];
  assert.deepEqual(expected[0],ring);
  assert.deepEqual([expected[2],expected[6],expected[7].slice(0,3)],[top,rise,form]);
  for (const outline of [[[-9078,159]],ring]) {
    const part = structuredClone(expected);
    part[0] = outline;
    const grid = prior.slice();
    ageeLevels({city:{parts:[part]},surf:grid});
    assert.deepEqual(part,expected);
    assert.deepEqual(grid,surf);
  }
});
