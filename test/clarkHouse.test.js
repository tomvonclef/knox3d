import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { clarkHouseLevels, clarkHouse } from '../src/clarkHouse.js';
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
clarkHouseLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => clarkHouse(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;


test('The Clark house follows the street and clears the pavement', async () => {
  assert.deepEqual(parts,[city.parts[1133]]);
  const kerb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left:144, top:576, width:76, height:64 }).greyscale().raw().toBuffer();
  const c = 1/Math.hypot(1,.325), s = .325*c;
  for (const [u,v,y] of [[-13.83,30,42.06],[-13.83,25,37.43],[-19,33.95,39.91],
    [-8,33.95,39.91],[-7,26,36.832]]) {
    const x = -915.2+u*c-v*s, z = -747.5+u*s+v*c;
    assert.ok(Math.abs(hit(x,z)-y) < .002, [x,z,y,hit(x,z)].join());
  }
  for (const m of model) {
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      assert.ok((x+915.2)*c+(z+747.5)*s < -5.89);
      assert.ok(kerb[Math.floor((z+736)*2)*76+Math.floor((x+952)*2)] < 128);
    }
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,a.y+1.5,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 3);
  }
});

test('The Clark yard and curb are clear in the roof and walking grids', () => {
  let count = 0, cleared = 0;
  for (let x = -949; x <= -925; x += 2) for (let z = -733; z <= -707; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (Math.abs(prior[i]-37.08) < .01) {
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
      cleared++;
    } else assert.equal(surf[i],prior[i]);
  }
  assert.ok(count > 35 && cleared > 15, [count,cleared].join());
  for (const [x,z] of [[-934,-730],[-942,-714],[-930,-718]]) {
    assert.equal(hit(x,z),undefined);
    assert.ok(cost0[cell(x,z)]);
  }
  for (const [x,z] of [[-938,-722],[-930,-726]]) assert.equal(cost0[cell(x,z)],0);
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
