import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { calhouns } from '../src/calhouns.js';
import { Geo } from '../src/common.js';
import { cityCountyTower } from '../src/courtyard.js';
import { read } from '../src/read-node.js';
import { buildStadium } from '../src/stadium.js';
import { hideBehindWalls } from '../src/visibility.js';
import { loadWorld } from '../src/world.js';

test('solid boxes keep the original mesh and inset every span', () => {
  const walls = [];
  const box = new Geo().solidBox(walls, -4, 8, 1, 7, -2, 6);
  assert.deepEqual(box.p, new Geo().box(2, 4, 2, 12, 6, 8).p);
  assert.equal(walls.length, 4);
  for (const [x, z, u, v, lo, hi] of walls) {
    assert.ok(x > -4 && x < 8 && u > -4 && u < 8);
    assert.ok(z > -2 && z < 6 && v > -2 && v < 6);
    assert.ok(1 < lo && lo < hi && hi < 7);
  }
  // A local transform would put untransformed spans in the wrong place.
  box.push(20).solidBox(walls, -4, 8, 1, 7, -2, 6).pop();
  box.solidBox(walls, -4, 8, 1, 1.1, -2, 6);
  box.M.makeScale(2, 1, 1);
  box.solidBox(walls, -4, 8, 1, 7, -2, 6);
  assert.equal(walls.length, 4);
});

// Aim at a small object across the building. Use the model's local frame
// for both points and let the viewer transform the walls into world space.
function hidden(root, eye, target) {
  const scene = new T.Scene(), sun = new T.DirectionalLight(), city = new T.Group();
  const camera = new T.PerspectiveCamera(60, 1, .8, 1500);
  const object = new T.Mesh(new T.BoxGeometry());
  city.add(root, object);
  scene.add(city, sun);
  root.localToWorld(camera.position.fromArray(eye));
  root.localToWorld(object.position.fromArray(target));
  camera.lookAt(object.position);
  camera.updateMatrixWorld();
  hideBehindWalls(scene, sun, city, new T.Group());
  scene.onBeforeRender(null, scene, camera);
  const result = !object.layers.isEnabled(0);
  scene.onAfterRender();
  return result;
}

function landmark(build) {
  let mesh;
  build((g, x, y, z, yaw) => {
    mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    return mesh;
  });
  return mesh;
}

test('Calhoun’s keeps views under the dining room and along the west deck', () => {
  const m = landmark(calhouns);
  assert.ok(hidden(m, [17, 5, 38], [17, 5, 12]));
  assert.ok(hidden(m, [17, 9, 38], [17, 9, -10]));
  assert.ok(hidden(m, [17, 4, -7], [17, 4, 12]));
  assert.ok(!hidden(m, [17, 2, 38], [17, 2, 18]));
  assert.ok(!hidden(m, [-8, 5, 38], [-8, 5, -10]));
});

test('City County garage and offices leave the screen and upper terrace open', () => {
  const m = landmark(cityCountyTower);
  assert.ok(hidden(m, [74, 13, 85], [74, 13, 35]));
  assert.ok(hidden(m, [74, 25, -10], [74, 25, 38]));
  assert.ok(!hidden(m, [74, 13, 80], [74, 13, 66]));
  assert.ok(!hidden(m, [74, 37, 70], [74, 37, 32]));
});

test('Neyland blocks views through both suite towers but leaves the ends open', async () => {
  const world = await loadWorld(read);
  // The video boards need a canvas even though these checks only use geometry.
  const context = new Proxy({}, { get: () => () => {} });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  let stadium;
  try {
    stadium = buildStadium(world, new T.Scene());
  } finally {
    delete globalThis.document;
  }
  for (const s of [-1, 1]) {
    assert.ok(hidden(stadium, [0, 20, 120 * s], [0, 20, 0]));
    assert.ok(hidden(stadium, [0, 20, 0], [0, 20, 120 * s]));
    assert.ok(!hidden(stadium, [60, 20, 120 * s], [60, 20, 0]));
  }
});
