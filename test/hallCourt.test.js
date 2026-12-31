import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { hallCourt, hallCourtLevels } from '../src/hallCourt.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const ground = new Float32Array(513*513);
const raw = gunzipSync(await read('data/ground.dat'));
for (let i=0, y=0; i<ground.length; i++) {
  y = ((i%513 ? y : 0) + raw.readInt16LE(2*i)) & 65535;
  ground[i] = y/100-20;
}
const groundAt = (x,z) => terrainHeight(ground,x,z);

const roof = new Geo(), side = new Geo(), walls = [], surf = new Float32Array(1024**2);
const facade = ([x,z],[u,v],a,b) => side.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const nav = gunzipSync(await read('data/nav.dat'));
const cell = (x,z) => ((z+1024)>>2)*512+((x+1024)>>2);
const cost0 = Uint8Array.from(nav.subarray(0,512**2));
const navH = Float32Array.from(new Uint16Array(nav.buffer,nav.byteOffset+512**2,512**2), h=>h/100-20);
const original = structuredClone([city.parts[757],city.parts[1314]]);
const costs = cost0.slice(), heights = navH.slice();
const W = {city,surf,groundAt,cell,cost0,navH};
hallCourtLevels(W);
const parts = city.parts.filter(p => hallCourt({city},p,roof,walls,facade));

const cover = new Mesh(roof.done()), outer = new Mesh(side.done());
const top = (x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(cover)[0]?.point.y;

test('Hall of Fame courtyard fits both surveyed sets of shed roofs', () => {
  const readings = [
    [578.7202,-656.5840,45.15], [580.4606,-649.6929,45.42], [584.8649,-646.1862,46.71],
    [588.1695,-651.7394,45.64], [587.5232,-658.3313,45.15], [592.1929,-662.6164,43.99],
    [597.5330,-663.5548,45.35], [594.7628,-656.3465,43.86], [595.2744,-652.0276,48.61],
    [597.1798,-658.7935,49.92], [597.8606,-647.9292,50.11], [603.1009,-649.5974,48.19],
    [601.4759,-659.2625,48.41], [600.5248,-643.9981,45.85], [582.7253,-642.1645,42.72],
  ];
  for (const [x,z,y] of readings) assert.ok(Math.abs(top(x,z)-y)<.12,[x,z,top(x,z),y].join(', '));
  let count = 0;
  for (let x=573; x<=609; x+=2) for (let z=-671; z<=-637; z+=2) {
    const y = top(x,z), h = surf[(z+1023)/2*1024+(x+1023)/2];
    if (y === undefined) assert.ok(h===0 || Math.abs(h-groundAt(x,z))<.001);
    else {
      assert.ok(Math.abs(h-y)<.001);
      count++;
    }
  }
  assert.equal(count,117);
  assert.equal(surf.filter(Boolean).length,count+7);
});

test('both courtyard parts retain their source split and only the two northern setbacks change', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const {pieces} = rows.find(r=>r.seed===754 && r.part===757);
  assert.deepEqual(parts,[city.parts[757],city.parts[1314]]);
  assert.deepEqual(parts[0],original[0]);
  assert.deepEqual(parts[1].slice(1),original[1].slice(1));
  assert.deepEqual(parts[1][0][0].slice(0,22),original[1][0][0].slice(0,22));
  for (const [i,part] of original.entries()) {
    const {ring,top,rise,form} = pieces[i];
    assert.deepEqual([part[0],part[2],part[6],part[7].slice(0,3)],[ring,top,rise,form]);
    assert.equal(hallCourt({city:{parts:[part]}},part),false);
  }
});

test('northern setbacks restore seven surface samples and reopen only the walkable center', () => {
  for (const [x,z] of [[577,-663],[579,-663],[577,-661],[579,-661],[577,-659],[585,-663],[587,-663]]) {
    assert.equal(top(x,z),undefined);
    assert.equal(surf[(z+1023)/2*1024+(x+1023)/2],Math.fround(groundAt(x,z)));
  }
  const k = cell(578,-662);
  assert.equal(costs[k],0);
  assert.equal(cost0[cell(586,-662)],0);
  costs[k]=13;
  heights[k]=groundAt(578,-662);
  assert.deepEqual(cost0,costs);
  assert.deepEqual(navH,heights);
  const shape = structuredClone(parts), samples = surf.slice();
  hallCourtLevels(W);
  assert.deepEqual(parts,shape);
  assert.deepEqual(surf,samples);
  assert.deepEqual(cost0,costs);
  assert.deepEqual(navH,heights);
});

test('Hall of Fame courtyard keeps its walls grounded and visibility spans within the split facades', () => {
  const seen = new Set();
  for (const m of [cover,outer]) {
    const p = m.geometry.attributes.position;
    for (let i=0; i<p.count; i+=3) {
      const q = [0,1,2].map(j => new Vector3().fromBufferAttribute(p,i+j));
      const key = q.map(v => v.toArray().join(',')).sort().join('/');
      assert.ok(!seen.has(key) && new Triangle(...q).getArea()>.001,key);
      seen.add(key);
      if (m !== outer || i%6 || q[0].y>45) continue;
      const end = new Vector3().fromBufferAttribute(p,i+5);
      const g = grade(q[0],end,q[0].y+1.5,q[1].y,groundAt);
      assert.equal(g.maxAirGap,0);
      assert.ok(g.minRoofClearance>2.0);
    }
  }
  assert.equal(walls.length,8);
  for (const [x,z,u,v,lo,hi] of walls) {
    const normal = new Vector3(v-z,0,x-u).normalize();
    for (let i=0; i<=20; i++) {
      const a = x+(u-x)*i/20, b = z+(v-z)*i/20;
      assert.ok(lo<groundAt(a,b));
      for (const y of [lo,hi]) {
        const ray = new Raycaster(new Vector3(a,y,b).add(normal),normal.clone().negate());
        assert.ok(Math.abs(ray.intersectObject(outer)[0]?.distance-1)<.001);
      }
    }
  }
});
