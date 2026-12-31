import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { westernSpans } from '../src/westernBridge.js';
import { Geo } from '../src/common.js';
import { ramseyLevels, ramseyRoof } from '../src/ramseyRoof.js';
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
const navH = new Float32Array(512*512);
const legacy = structuredClone(city.parts.slice(741,743));
ramseyLevels({city,surf,cost0,cell,groundAt,navH});
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => ramseyRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObjects(model)[0]?.point.y;


const c = 1/Math.hypot(1,.32), s = .32*c;
const world = (u,v) => [-837.7+u*c-v*s,-282.1+u*s+v*c];

test('Ramsey warehouses have a gable, a low shed and a sloping roof with a taller housing', () => {
  assert.deepEqual(parts,city.parts.slice(741,743));
  for (const [u,v,y] of [[13.65,22,30.12],[3,20,27.19],[23,10,27.55],
    [8.1,14.4,29.87],[19.4,14.4,29.78],[31,6,26.03],[36,14,38.1],[36,5,35.67],[55,20,34.49]]) {
    const [x,z] = world(u,v);
    assert.ok(Math.abs(hit(x,z)-y) < .02, [x,z,y,hit(x,z)].join());
  }
  const p = model[1].geometry.attributes.position;
  for (let i = 0; i < p.count; i += 6) {
    const [a,b,d] = [0,1,5].map(k => new Vector3().fromBufferAttribute(p,i+k));
    if (a.y > 25) {
      // The exposed part of the taller wall meets the shed along its entire length.
      for (const t of [.01,.5,.99]) {
        const x = a.x+t*(d.x-a.x)-c*.01, z = a.z+t*(d.z-a.z)-s*.01;
        assert.ok(Math.abs(hit(x,z)-a.y) < .01);
      }
      continue;
    }
    const check = grade(a,d,a.y+1.5,b.y,groundAt);
    assert.equal(check.maxAirGap,0);
    assert.ok(check.minRoofClearance > 1.4, JSON.stringify(check));
  }
});

test('Ramsey Street height grid follows the new roof and leaves neighboring cells alone', () => {
  let count = 0;
  for (let x = -849; x <= -779; x += 2) for (let z = -285; z <= -223; z += 2) {
    const y = hit(x,z), i = (z+1023)/2*1024+(x+1023)/2;
    if (y) {
      assert.ok(Math.abs(surf[i]-y) < .001, [x,z,surf[i],y].join());
      count++;
    } else if (surf[i] !== prior[i]) {
      assert.ok([28.67,34.67].includes(+prior[i].toFixed(2)));
      assert.ok(Math.abs(surf[i]-groundAt(x,z)) < .001);
    }
  }
  assert.ok(count > 495);
  const decks = deckShapes(city.decks).D;
  westernSpans(decks);
  for (const deck of decks) sampleDeck(deck,0,k => {
    const x = (k%1024)*2-1023, z = (k>>10)*2-1023;
    if (x >= -849 && x <= -779 && z >= -285 && z <= -223)
      assert.equal(surf[k],prior[k]);
  });
});

test('The passage between Ramsey warehouses is open at grade from end to end', () => {
  for (let v = 0; v <= 35; v += .25) {
    for (const u of [26.1,27.6,29.1]) assert.equal(hit(...world(u,v)),undefined);
  }
  for (const [x,z] of [[-810,-274],[-814,-270],[-814,-266],[-814,-262],[-818,-258],[-818,-254],
    [-818,-250],[-822,-246],[-822,-242]]) {
    assert.equal(cost0[cell(x,z)],13);
    assert.ok(Math.abs(navH[cell(x,z)]-groundAt(x,z)) < .001);
    assert.equal(hit(x,z),undefined);
  }
  for (const [x,z] of [[-830,-242],[-790,-242]]) assert.equal(cost0[cell(x,z)],0);
});

test('Ramsey Street wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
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
  assert.equal(walls.length,9);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});

test('Ramsey Street roof data agrees with the pipeline for both old and rebuilt city parts', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const baked = parts.map(([, , ,style,seed,color],i) => {
    const {ring,base,top,rise,form,plane} = rows.find(r => r.part === 741+i).pieces[0];
    return [ring,base,top,style,seed,color,rise,...(rise ? [[...form,...color]] : [null,[[[ring],...plane]]])];
  });
  assert.deepEqual(parts,baked);
  for (const pair of [legacy,baked]) {
    const grid = prior.slice();
    ramseyLevels({city:{parts:pair},surf:grid,cost0,cell,groundAt,navH});
    assert.deepEqual(pair,parts);
    assert.deepEqual(grid,surf);
  }
});
