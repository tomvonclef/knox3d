import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, Raycaster, Vector3, MeshBasicMaterial, DoubleSide } from 'three';
import { Geo } from '../src/common.js';
import { eastCourtRoofs } from '../src/baker.js';

test('Baker east wing keeps the well below the membrane and the two platforms distinct', () => {
  const g = new Geo();
  eastCourtRoofs(g);
  const geometry = g.done();
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide }));
  for (const [u, v, expected] of [
    [58, 27, 47.81], [60, 26, 44.64], [67.4, 32, 44.64], [70, 30, 47.81],
    [63, 16, 49.13], [64, 36, 49.07], [64, 43, 48.9],
    [78, 32, 47.42], [80, 35, 48.945], [83.4, 36, 49.375], [73, 41, 48.59],
  ]) {
    const ray = new Raycaster(new Vector3(u, 70, v), new Vector3(0, -1, 0));
    const hit = ray.intersectObject(mesh)[0];
    assert.ok(hit && Math.abs(hit.point.y - expected) < .01, 'survey sample at ' + [u, v]);
  }
  const ranges = geometry.userData.roofUnits;
  assert.equal(ranges.length, 9);
  let end = 0;
  for (const { start, count } of ranges) {
    assert.ok(start >= end && count > 0);
    end = start + count;
  }
  assert.ok(end <= geometry.attributes.position.count);
});
