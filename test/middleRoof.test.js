import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector2, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { middleRoof, middleLevels } from '../src/middleRoof.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo(), ring = Array.from({length: 4}, () => new Vector2());
const matches = city.parts.map(p => middleRoof(p,g,ring)).filter(Boolean);
const mesh = new Mesh(g.done(),new MeshBasicMaterial());
const ray = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
const top = (u,v) => ray(-316 + Math.cos(.4274)*u + Math.sin(.4274)*v,
  578 - Math.sin(.4274)*u + Math.cos(.4274)*v);
const surf = new Float32Array(1024**2);
middleLevels({city,surf});
const at = (x,z) => surf[(z+1023)/2*1024+(x+1023)/2];

test('Middle Drive retains three wall tiers and replaces the axis-aligned fourth part', () => {
  assert.deepEqual(matches.map(m => m.y1 ?? m),[20.82,31.79,39.07,'skip']);
  assert.ok(matches.slice(0,3).every(m => m.lid && m.bare));
  assert.equal(middleRoof([[[0,0]],0,466,null,655],g,ring),undefined);
  assert.ok(Math.abs(ring[0].distanceTo(ring[1])-44.84)<.001);
  assert.ok(Math.abs(ring[1].distanceTo(ring[2])-16.63)<.001);
  assert.equal(g.roofUnits.length,7);
});

test('the upper screen encloses an open well, separate cap and setback plant', () => {
  for (const [u,v,y] of [[-7.8,-44,41.51],[-6.6,-44,41.51],[0,-54,42.75],[3,-42,46.41],
    [1.75,-45,46.91],[8,-29,42.75],[0,-32,41.9],[0,-6,35.41],[-4,-2,33.81]]) {
    assert.ok(Math.abs(top(u,v)-y)<.001);
  }
  // These rays reach a flat membrane drawn by the city facade builder.
  for (const [u,v] of [[-4,-36],[4,-29],[0,-66.6],[0,-20.3]]) assert.equal(top(u,v),undefined);
});

test('the two-metre surface follows the raised roof and leaves Middle Drive alone', () => {
  let hits = 0;
  for (let x = -369; x <= -281; x += 2) for (let z = 471; z <= 589; z += 2) {
    const y = ray(x,z);
    if (y === undefined) continue;
    assert.ok(Math.abs(at(x,z)-y)<.001);
    hits++;
  }
  assert.ok(hits > 100);
  assert.equal(at(-339,597),0);
  assert.ok(Math.abs(at(-315,573)-31.79)<.001);
});
