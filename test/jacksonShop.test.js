import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { courtPoint, jacksonCourt } from '../src/jacksonCourt.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('the Central shop has four inset panes, six upper sashes and a grounded lamp', async () => {
  let mesh;
  jacksonCourt(g => (mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }))));
  const angle = Math.atan2(16.17, 7.45), c = Math.cos(angle), s = Math.sin(angle);
  const point = (u, y, d) => new T.Vector3(8.9 + u*c + d*s, y, -5.93 - u*s + d*c);
  const depth = (u, y) => {
    const ray = new T.Raycaster(point(u, y, 1), new T.Vector3(-s, 0, -c), 0, 1);
    return 1 - ray.intersectObject(mesh)[0]?.distance;
  };
  // Only the outer two windows have the central vertical glazing bar.
  for (const u of [1.027, 3.776]) assert.ok(depth(u, 25.34) > depth(u + .18, 25.34) + .1);
  for (const u of [1.9255, 2.7365]) assert.ok(Math.abs(depth(u, 25.34) - .47) < .002);
  for (const u of [1.054, 2.54, 4.025]) {
    for (const y of [28.55, 30.86]) {
      assert.ok(depth(u + .516, y) > depth(u + .09, y) + .09);
    }
  }
  const W = await loadWorld(read);
  const pole = point(4.585, 0, 3.305);
  const ground = W.walkAt(...courtPoint(pole.x, pole.z));
  // The flared foot is a hollow lathe. Probe across the rim on
  // either side of the measured pavement rather than up its axis.
  for (const y of [ground - .015, ground + .015]) {
    const ray = new T.Raycaster(pole.setY(y), new T.Vector3(1, 0, 0), 0, .17);
    const radius = ray.intersectObject(mesh)[0]?.distance;
    assert.ok(radius > .14 && radius < .16);
  }
});
