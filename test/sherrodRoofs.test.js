import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { sherrodLevels, sherrodRoof } from '../src/sherrodRoofs.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));

const heights = async (name,n) => {
  const raw = gunzipSync(await read('data/'+name+'.dat'));
  const d = new Int16Array(raw.buffer,raw.byteOffset,n*n);
  for (let i = 0; i < d.length; i++) if (i%n) d[i] += d[i-1];
  return Float32Array.from(d,v => v/100-20);
};
const ground = await heights('ground',513), surf = await heights('surf',1024), prior = surf.slice();
const readNav = await read('data/nav.dat');
const cost0 = gunzipSync(readNav).subarray(0,512*512);
const cell = (x,z) => ((z+1024)>>2)*512 + ((x+1024)>>2);
const groundAt = (x,z) => terrainHeight(ground,x,z);
// Keep the original polygons as fixtures even after city.dat is rebuilt.
const old = [[7849,8760,7837,8978,7625,8967,7637,8749],
  [7573,8940,7470,9043,7367,8940,7470,8837]];
sherrodLevels({city,surf,cost0,cell,groundAt});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => sherrodRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;


test('Sherrod houses follow the two measured ridge lines and both shallow slopes', () => {
  assert.deepEqual(parts, [city.parts[1111],city.parts[1151]]);
  for (const [X,Z,degrees,u,v,y] of [[769,886,24,0,1.08,44.62],[769,886,24,2,-2,41.98],
    [769,886,24,-2,4.12,42.09],[769,886,24,1,8.8,41.576],[749,895,25,-2.1,-3,45.78],
    [749,895,25,1,2.2,45.78],[749,895,25,4,1,42.536]]) {
    const angle = degrees*Math.PI/180;
    const x = X+u*Math.cos(angle)+v*Math.sin(angle), z = Z-u*Math.sin(angle)+v*Math.cos(angle);
    assert.ok(Math.abs(hit(x,z)-y) < .002, [x,z,y,hit(x,z)].join());
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const check = grade(a,d,a.y+1.5,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 1.4, JSON.stringify(check));
  }
});

test('Sherrod yard cells are clear of the old roof heights and walking barriers', () => {
  let count = 0, cleared = 0;
  for (let x = 735; x <= 787; x += 2) for (let z = 873; z <= 905; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (old.some(ring => ring.every((a,j) => {
      const k = (j+2)%8;
      return j%2 || (ring[k]-a)*(10*z-ring[j+1]) >= (ring[k+1]-ring[j+1])*(10*x-a);
    }))) {
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001, [x,z,surf[i],groundAt(x,z)].join());
      cleared++;
    } else assert.equal(surf[i],prior[i]);
  }
  assert.ok(count > 55 && cleared > 70, [count,cleared].join());
  for (const [x,z] of [[746,886],[766,878],[778,890],[782,886]]) {
    assert.equal(hit(x,z),undefined);
    assert.ok(cost0[cell(x,z)]);
  }
  for (const [x,z] of [[746,894],[754,894],[770,886],[770,890]]) assert.equal(cost0[cell(x,z)],0);
});

test('Sherrod wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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

test('Legacy and newly baked Sherrod parts use the same outlines and surveyed roof heights', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const pieces = [1111,1151].map(id => rows.find(r => r.part === id).pieces[0]);
  const baked = pieces.map(({ring,base,top,rise,form},i) => {
    const [,,,style,seed,color] = parts[i];
    return [ring,base,top,style,seed,color,rise,[...form,...color]];
  });
  assert.deepEqual(parts,baked);
  const legacy = old.map((ring,i) => {
    const [,,,style,seed,color] = parts[i];
    return i ? [[ring],349,418,style,seed,color,30,[1,45,0,...color]]
      : [[ring],329,411,style,seed,color,12,[3,93,0,...color]];
  });
  for (const input of [legacy,baked]) {
    const next = { city:{parts: structuredClone(input)}, surf:prior.slice(),
      cost0:gunzipSync(readNav).subarray(0,512*512), cell, groundAt };
    sherrodLevels(next);
    assert.deepEqual(next.city.parts,baked);
    assert.deepEqual(next.surf,surf);
    assert.deepEqual(next.cost0,cost0);
  }
});
