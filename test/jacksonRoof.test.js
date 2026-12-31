import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { jacksonRoof, jacksonRoofLevels } from '../src/jacksonRoof.js';
import { read } from '../src/read-node.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const roof = new Geo();
const selected = city.parts.filter(part => jacksonRoof(part, roof));
const mesh = new Mesh(roof.done(), new MeshBasicMaterial());
const level = (x, z) => new Raycaster(new Vector3(x, 60, z), new Vector3(0, -1, 0))
  .intersectObject(mesh)[0]?.point.y;

test('the west membrane rises from the street and the east bay has a shallow central ridge', () => {
  assert.equal(selected.length, 1);
  assert.equal(selected[0][4], 470);
  assert.ok(!jacksonRoof([[[0, 0]], 0, 0, [], 470], roof));
  const at = (u, v) => level(-212.4 + 24.2 * u + 10.6 * v + .1 * u * v, -514.4 - 17.5 * u + 14.7 * v);
  assert.ok(Math.abs(at(.23, .11) - 38.6) < .04);
  assert.ok(Math.abs(at(.31, .85) - 39.4) < .04);
  assert.ok(at(.39, .5) > 39.6);
  assert.ok(Math.abs(at(.69, .3) - 38.73) < .04);
  for (const u of [.43, .97]) assert.ok(at(u, .34) < 38.48);
  assert.ok(Math.abs(at(.57, .65) - 39.87) < .01);
});

test('West Jackson roof surfaces meet the walls and agree with the height grid', () => {
  const surf = new Float32Array(1024 * 1024);
  jacksonRoofLevels({ city, surf });
  let hits = 0;
  for (let z = -535; z <= -497; z += 2) for (let x = -215; x <= -175; x += 2) {
    const y = level(x, z);
    assert.ok(Math.abs((y ?? 0) - surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)]) < .005);
    if (y !== undefined) hits++;
  }
  assert.ok(hits > 130 && hits < 140);
  const faces = new Set();
  for (let i = 0; i < roof.p.length; i += 9) {
    const points = [0, 3, 6].map(k => new Vector3().fromArray(roof.p, i + k));
    const key = points.map(p => p.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
    const [a, b, c] = points;
    assert.ok(b.sub(a).cross(c.sub(a)).length() > 1e-5);
  }
  assert.equal(Math.min(...roof.p.filter((_, i) => i % 3 === 1)), Math.fround(38.3));
});
