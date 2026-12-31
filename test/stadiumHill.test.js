import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector2, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { stadiumHillRoof, stadiumHillLevels } from '../src/stadiumHill.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo(), ring = Array.from({length: 12}, () => new Vector2());
const changes = city.parts.map(part => stadiumHillRoof(part,g,ring)).filter(Boolean);
const mesh = new Mesh(g.done(),new MeshBasicMaterial());
const ray = (x,z) => new Raycaster(new Vector3(x,65,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
const top = (u,v) => ray(-474 + Math.cos(.445)*u + Math.sin(.445)*v,
  664 - Math.sin(.445)*u + Math.cos(.445)*v);
const surf = new Float32Array(1024**2);
stadiumHillLevels({city,surf});
const at = (x,z) => surf[(z+1023)/2*1024+(x+1023)/2];

test('the three Middle Drive terraces keep their survey heights without generated plant', () => {
  assert.deepEqual(changes.map(m => m.y1),[36.69,40.35,51.98]);
  assert.ok(changes.every(m => m.lid && m.bare));
  assert.equal(stadiumHillRoof([[[0,0]],0,558,null,370],g,ring),undefined);
  assert.equal(ring.length,8);
  assert.ok(Math.abs(ring[5].distanceTo(ring[6])-16.83)<.001);
  assert.equal(g.roofUnits.length,3);
});

test('both pitches, the central flat, dormers and south equipment match measured sections', () => {
  for (const [u,v,y] of [[-23,-8.25,52.86],[-23,-5.25,54.77],[-23,-1.5,55.58],
    [-23,3.75,54.35],[-23,6.25,52.72],[10,-10,55.78],[5,4,59.12],[-3,5,58.21]]) {
    assert.ok(Math.abs(top(u,v)-y)<.12);
  }
  for (const d of [-18.27,-8.57,1.09,20.64]) assert.ok(Math.abs(top(d+.02,-8)-54.82)<.03);
});

test('two-metre surface follows the slopes and leaves the stadium approach intact', () => {
  let hits = 0;
  for (let x = -505; x <= -443; x += 2) for (let z = 641; z <= 695; z += 2) {
    const y = ray(x,z);
    if (y === undefined || y < 51) continue;
    assert.ok(Math.abs(at(x,z)-y)<.001);
    hits++;
  }
  assert.ok(hits > 210);
  assert.equal(at(-447,693),0);
  assert.ok(at(-501,669) > 53 && at(-501,669) < 54);
  assert.ok(Math.abs(at(-481,683)-36.69)<.001);
  assert.ok(Math.abs(at(-463,675)-40.35)<.001);
});
