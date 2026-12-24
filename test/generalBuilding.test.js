import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo, rng } from '../src/common.js';
import { generalEntrance } from '../src/generalBuilding.js';

const g = new Geo();
generalEntrance(g, rng(625));
const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
function face(x, y) {
  const ray = new T.Raycaster(new T.Vector3(x, y, 2), new T.Vector3(0, 0, -1));
  const hit = ray.intersectObject(mesh)[0];
  assert.ok(hit, 'opening at ' + [x, y]);
  return hit.point.z;
}

test('Market Street has a single south door, a display sill and a recessed north entry', () => {
  const x = 5.961, y = 35.9;
  assert.ok(face(x - .404, y) > face(x, y) + .08);
  assert.ok(face(x + .404, y) < face(x, y));
  for (const d of [-1, 1]) assert.ok(face(x + d * .621, y) > face(x + .404, y));
  assert.ok(face(9.978, 35.1) > 0);
  assert.ok(face(9.978, 36.5) < -.2);
  assert.ok(face(13.977, y) < face(x, y) - .14);
});

test('carved jambs have relief and lanterns stand clear of the wall', () => {
  assert.ok(g.p.every(Number.isFinite));
  for (const x of [5.961, 9.978, 13.977]) {
    const z = Array.from({ length: 24 }, (_, i) => face(x + 1.278, 36 + i / 80));
    assert.ok(Math.max(...z) - Math.min(...z) > .015);
    assert.ok(face(x, 39.83) > .11);
  }
  for (const x of [3.774, 7.951, 11.968, 16.105]) assert.ok(face(x, 37.476) > .5);
});
