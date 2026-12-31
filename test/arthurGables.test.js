import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { arthurGableLevels, arthurGables } from '../src/arthurGables.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const cell = (x, z) => ((z + 1024) >> 2) * 512 + ((x + 1024) >> 2);
const cost0 = gunzipSync(await read('data/nav.dat')).subarray(0, 512 * 512);
const surf = new Float32Array(1024 * 1024).fill(28);
const former = city.parts[1108][0][0];
arthurGableLevels({ city, cell, cost0, surf, groundAt: () => 28 });
const yard = new Geo(), exterior = new Geo(), spans = [];
const facade = ([x, z], [u, v], low, high) =>
  exterior.quad([x, low, z], [x, high, z], [u, high, v], [u, low, v]);
const parts = city.parts.filter(p => arthurGables(p, yard, spans, facade));
const roof = new Mesh(yard.done(), new MeshBasicMaterial());
const walls = new Mesh(exterior.done(), new MeshBasicMaterial());
const top = (x, z) => new Raycaster(new Vector3(x, 50, z), new Vector3(0, -1, 0)).intersectObject(roof)[0]?.point.y;
const local = (u, v) => top(-979.9 + (3 * u - v) / Math.sqrt(10), -968.8 + (u + 3 * v) / Math.sqrt(10));

test('the Arthur Street roof has three cross gables joining the east pitch', () => {
  assert.deepEqual(parts, [city.parts[1108]]);
  for (const v of [2.23, 15.61, 23.72]) {
    for (const [u, y] of [[9.2, 35.2], [14, 32.88], [16, 32.88], [18, 32.88]])
      assert.ok(Math.abs(local(u, v) - y) < .01);
    assert.ok(Math.abs(local(17.9, v - 1) - 32.08) < .01);
  }
  for (const v of [6, 20]) {
    assert.equal(local(18, v), undefined);
    assert.ok(Math.abs(local(16, v) - 31.8) < .01);
  }
  const { position } = roof.geometry.attributes, seen = new Set(), point = i => new Vector3().fromBufferAttribute(position, i);
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [point(i), point(i + 1), point(i + 2)];
    const key = [a, b, c].map(v => v.toArray().join()).sort().join('/');
    assert.ok(!seen.has(key) && b.sub(a).cross(c.sub(a)).length() > .001);
    seen.add(key);
  }
});

test('Arthur roof pixels follow the eaves and the old side strips are clear', () => {
  let count = 0;
  for (let x = -989; x < -959; x += 2) for (let z = -969; z < -935; z += 2) {
    const y = top(x, z);
    if (y) count++;
    assert.ok(Math.abs(surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2] - (y ?? 28)) < .001);
  }
  assert.ok(count > 95);
  for (const [x, z] of [[-982, -962], [-986, -950], [-966, -954], [-970, -942]]) {
    assert.ok(within(former, x, z) && !within(parts[0][0][0], x, z));
    assert.ok(cost0[cell(x, z)]);
  }
  assert.equal(cost0[cell(-974, -954)], 0);
});

test('four visibility spans stay inside the inset Arthur Street walls', () => {
  assert.equal(spans.length, 4);
  for (const [x, z, u, v, low, high] of spans) {
    const dir = new Vector3(z - v, 0, u - x).normalize();
    for (const t of [0, .5, 1]) for (const y of [low, high]) {
      const eye = new Vector3(x + (u - x) * t, y, z + (v - z) * t).addScaledVector(dir, -.2);
      const hits = new Raycaster(eye, dir).intersectObject(walls);
      assert.ok(hits.some(h => Math.abs(h.distance - .2) < .001));
    }
  }
});
