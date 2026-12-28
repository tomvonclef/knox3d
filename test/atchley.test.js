import assert from 'node:assert/strict';
import test from 'node:test';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import * as T from 'three';
import { atchleyRoof } from '../src/atchley.js';
import { Geo } from '../src/common.js';
import { site, roofAt, atchleyWalk, outline, local } from '../src/atchleyPlan.js';
import { loadWorld } from '../src/world.js';

test('Atchley, Carmichael and Heins keep road wear without painted lanes or curb bays', () => {
  const paint = name => {
    const city = { roads: [[[0, 0, 750, 0], 85, 4, name, 0, 0, 0]], cross: [] };
    return roadPaint({ city, groundAt: () => 0 }, {}, [], () => false).geometry.attributes;
  };
  const other = paint('Other Street');
  assert.ok(other.aB.getY(0) > 0);
  for (const name of ['Atchley Street', 'Carmichael Street', 'Heins Street']) {
    const { aA, aB, position } = paint(name);
    assert.deepEqual(position.array, other.position.array);
    assert.deepEqual(aA.array, other.aA.array);
    for (let i = 0; i < aB.count; i++) if (aA.getW(i) > 0) assert.ok(aB.getY(i) < 0);
  }
});

test('Atchley roof and tree shadows no longer spawn parked cars', async () => {
  const W = await loadWorld(read);
  for (const [x, z] of [[992.8, 873.2], [988.2, 872.8], [981.8, 873.2], [986.2, 840.2], [970.2, 876.8]]) {
    assert.ok(W.parkingArtifact(x, z));
  }
  assert.equal(W.parkingArtifact(957.8, 867.2), false);
});

test('Atchley roof heights agree with the rendered hips, porch and rear wing', () => {
  const g = new Geo();
  atchleyRoof(g);
  const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  for (const [u, v] of [[-14, 3], [-10, 2], [-5, -4], [-3.6, -.6], [-6.85, -3.1],
    [-7.1, 2.75], [-1.4, 3.5], [.5, 0], [-1.2, -4.65]]) {
    const ray = new T.Raycaster(new T.Vector3(u, 45, v), new T.Vector3(0, -1, 0));
    const y = ray.intersectObject(mesh)[0].point.y;
    assert.ok(Math.abs(roofAt(u, v) - y) < .065, [u, v, roofAt(u, v), y].join(', '));
  }
  assert.equal(roofAt(3, 0), undefined);
});

test('the house closes its walking outline and leaves Atchley Street open', async () => {
  const W = await loadWorld(read), walls = atchleyWalk();
  assert.equal(walls.length, outline.length);
  for (const [i, segment] of walls.entries()) {
    assert.deepEqual(segment.slice(2, 4), walls[(i + 1) % walls.length].slice(0, 2));
  }
  const centre = site(-6, -.5);
  assert.equal(W.cost0[W.cell(...centre)], 0);
  assert.ok(W.cost0[W.cell(1013.3, 878.05)]);
  const [x, z] = centre.map(n => Math.floor(n / 2) * 2 + 1);
  assert.ok(Math.abs(W.surfAt(x, z) - roofAt(...local(x, z))) < .001);
});
