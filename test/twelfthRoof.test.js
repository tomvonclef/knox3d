import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { twelfthLevels, twelfthRoof } from '../src/twelfthRoof.js';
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
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0,512*512);
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
twelfthLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => twelfthRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObjects(model)[0]?.point.y;


test('12th Street has three main roof sections, four dormers and four large cross gables', () => {
  assert.deepEqual(parts,[city.parts[445]]);
  const c = 1/Math.hypot(1,.785), s = -.785*c;
  for (const [u,v,y] of [[8.8,7,51.122],[7.72,20,51.57],[8.8,44,51.122],
    [2,5.27,49.8],[2,12.46,49.8],[2,38.93,49.8],[2,45.93,49.8],
    [18.85,9.02,51.122],[18.85,42.38,51.122],[-1.9,25.65,51.2],[17.4,25.73,51.36]]) {
    const x = -680.8+u*c-v*s, z = -95+u*s+v*c;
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

test('12th Street height grid follows the new roof and leaves neighboring cells alone', () => {
  let count = 0;
  for (let x = -685; x <= -631; x += 2) for (let z = -109; z <= -51; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (surf[i] !== prior[i]) {
      assert.ok(prior[i] > 47.6 && prior[i] < 51.2);
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
    }
  }
  assert.ok(count > 222);
  for (const [x,z] of [[-678,-98],[-674,-102]]) {
    assert.equal(cost0[cell(x,z)],13);
    assert.equal(hit(x,z),undefined);
  }
  assert.equal(cost0[cell(-674,-98)],0);
});

test('12th Street wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
  assert.equal(walls.length,6);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});

test('12th Street roof data agrees with the pipeline for both old and rebuilt city parts', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const { ring,top,rise,form } = rows.find(row => row.part === 445).pieces[0];
  const expected = city.parts[445];
  assert.deepEqual(expected[0],ring);
  assert.deepEqual([expected[2],expected[6],expected[7].slice(0,3)],[top,rise,form]);
  for (const outline of [[[-6808,-950]],ring]) {
    const part = structuredClone(expected);
    part[0] = outline;
    const grid = prior.slice();
    twelfthLevels({city:{parts:[part]},surf:grid,cost0,cell,groundAt});
    assert.deepEqual(part,expected);
    assert.deepEqual(grid,surf);
  }
});
