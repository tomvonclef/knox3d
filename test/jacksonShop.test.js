import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { courtPoint, jacksonCourt, shopLine } from '../src/jacksonCourt.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('the Central shop has four inset panes and a grounded lamp', async () => {
  let mesh;
  jacksonCourt(g => (mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }))));
  // The front runs along the surveyed wall that meltingPot.js draws.
  const [[x0, z0], [x1, z1]] = shopLine, angle = Math.atan2(z0 - z1, x1 - x0), c = Math.cos(angle), s = Math.sin(angle);
  const point = (u, y, d) => new T.Vector3(x0 + u*c + d*s, y, z0 - u*s + d*c);
  const depth = (u, y) => {
    const ray = new T.Raycaster(point(u, y, 1), new T.Vector3(-s, 0, -c), 0, 1);
    return 1 - ray.intersectObject(mesh)[0]?.distance;
  };
  // Only the outer two windows have the central vertical glazing bar.
  for (const u of [1.045, 4.34]) assert.ok(depth(u, 25.49) > depth(u + .2, 25.49) + .1);
  for (const u of [2.195, 3.195]) assert.ok(Math.abs(depth(u, 25.49) - .27) < .002);
  const W = await loadWorld(read);
  const pole = point(5.63, 0, 2.07);
  const ground = W.walkAt(...courtPoint(pole.x, pole.z));
  // The flared foot is a hollow lathe. Probe across the rim on
  // either side of the measured pavement rather than up its axis.
  for (const y of [ground - .015, ground + .015]) {
    const ray = new T.Raycaster(pole.setY(y), new T.Vector3(1, 0, 0), 0, .17);
    const radius = ray.intersectObject(mesh)[0]?.distance;
    assert.ok(radius > .14 && radius < .16);
  }
});
