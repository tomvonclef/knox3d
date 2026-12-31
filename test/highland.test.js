import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { highlandLevels, highlandRoof } from '../src/highland.js';
import { read } from '../src/read-node.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo();
const roofs = city.parts.map(part => highlandRoof(part, g)).filter(Boolean);
const mesh = new Mesh(g.done(), new MeshBasicMaterial());
const at = (x,z) => new Raycaster(new Vector3(x,75,z), new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('both Highland ridges step down toward the street', () => {
  assert.equal(roofs.length, 2);
  assert.ok(roofs.every(r => r.lid && r.bare));
  for (const [u, top, front] of [[-28,55.05,53.82],[-9.35,55.82,54.58]]) {
    const sample = (i,j) => at(-985.2 + .934*i + .357*j, 104 - .357*i + .934*j);
    assert.ok(Math.abs(sample(u, 12.4) - top) < .02);
    assert.ok(Math.abs(sample(u, 13.5) - front) < .02);
    assert.ok(Math.abs(sample(u-3, 0) - top + 1) < .02);
    assert.ok(Math.abs(sample(u+3, 19) - front + 1) < .02);
  }
});

test('the Highland height grid follows the slopes and leaves the courtyard clear', () => {
  const surf = new Float32Array(1024 * 1024);
  highlandLevels({ city, surf });
  let hits = 0;
  for (let x = -1023; x < -973; x += 2) for (let z = 91; z < 151; z += 2) {
    const top = at(x,z);
    const y = surf[(z + 1023)/2 * 1024 + (x + 1023)/2];
    if (top !== undefined) {
      hits++;
      assert.ok(Math.abs(top-y) < .001, [x,z,top,y].join());
    } else assert.equal(y, 0);
  }
  assert.ok(hits > 185);
  assert.equal(at(-999,120), undefined);
});
