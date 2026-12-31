import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { ageeGables, ageeGableLevels } from '../src/ageeGables.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const ground = new Float32Array(513*513);
const raw = gunzipSync(await read('data/ground.dat'));
for (let i=0, y=0; i<ground.length; i++) {
  y = ((i%513 ? y : 0) + raw.readInt16LE(2*i)) & 65535;
  ground[i] = y/100-20;
}
const groundAt = (x,z) => terrainHeight(ground,x,z);
const ring = city.parts[574][0][0].slice(), surf = new Float32Array(1024**2);
ageeGableLevels({city,surf});
const roof = new Geo(), side = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => side.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => ageeGables(p,roof,walls,facade));
const cover = new Mesh(roof.done()), outer = new Mesh(side.done());
const top = (x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(cover)[0]?.point.y;

test('James Agee crossing gables and both lower roofs match the survey and surface grid', () => {
  assert.deepEqual(parts,[city.parts[574]]);
  assert.deepEqual(parts[0][0][0],ring);
  for (const [x,z,y] of [
    [-860.3763,119.1631,50.46], [-858.1189,119.0775,50.69], [-861.1895,121.3916,54.04],
    [-857.0619,120.0702,55.50], [-855.6432,122.2528,54.95], [-862.2037,124.3732,54.21],
    [-859.0423,125.2434,56.06], [-859.7393,126.8456,56.32], [-858.8683,127.5501,55.49],
    [-860.3489,128.5069,55.10], [-852.3735,125.7265,53.15], [-858.2561,132.2764,50.00],
    [-855.4846,131.2776,50.55], [-851.0955,129.0838,49.86]
  ]) assert.ok(Math.abs(top(x,z)-y)<.12,[x,z,top(x,z),y].join(', '));
  let count = 0;
  for (let x=-869; x<=-845; x+=2) for (let z=111; z<=137; z+=2) {
    const y = top(x,z), h = surf[(z+1023)/2*1024+(x+1023)/2];
    if (y === undefined) assert.equal(h,0);
    else {
      assert.ok(Math.abs(h-y)<.001);
      count++;
    }
  }
  assert.equal(count,43);
  assert.equal(surf.filter(Boolean).length,count);
});

test('James Agee keeps its walls grounded and visibility spans within the split facades', () => {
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
  assert.equal(walls.length,4);
  for (const [x,z,u,v,lo,hi] of walls) {
    const normal = new Vector3(v-z,0,x-u).normalize();
    for (let i=0; i<=20; i++) {
      const a = x+(u-x)*i/20, b = z+(v-z)*i/20;
      assert.ok(lo<groundAt(a,b) && hi<top(a,b));
      for (const y of [lo,hi]) {
        const ray = new Raycaster(new Vector3(a,y,b).add(normal),normal.clone().negate());
        assert.ok(Math.abs(ray.intersectObject(outer)[0]?.distance-1)<.001);
      }
    }
  }
});

test('the distributed James Agee gable and a fresh aerial bake load the same profile', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const { pieces: [piece] } = rows.find(r => r.part === 574 && r.seed === 616);
  const baked = city.parts[574];
  assert.deepEqual([baked[2],baked[6],baked[7].slice(0,3)],[piece.top,piece.rise,piece.form]);
  for (const { top, rise, form } of [piece,{top:488, rise:76, form:[1,162,0]}]) {
    const part = structuredClone(baked);
    part[2] = top;
    part[6] = rise;
    part[7] = [...form,...part[5]];
    if (top === piece.top) Object.freeze(part);
    const world = { city:{parts:[part]}, surf:new Float32Array(surf.length) };
    ageeGableLevels(world);
    assert.deepEqual(part,baked);
    assert.deepEqual(world.surf,surf);
  }
});
