import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { hideBehindWalls } from '../src/visibility.js';

function fixture(row) {
  const scene = new T.Scene(), sun = new T.DirectionalLight(), camera = new T.PerspectiveCamera(55, 1.5, .8, 1500);
  const wall = new T.Mesh(new T.BoxGeometry()), front = new T.Mesh(new T.BoxGeometry()), rear = new T.Mesh(new T.BoxGeometry()), city = new T.Group();
  wall.userData.solidWalls = [row];
  front.position.z = -5;
  rear.position.z = -27;
  city.add(wall, front, rear);
  scene.add(city, sun);
  sun.position.set(0, 500, 10);
  scene.updateMatrixWorld(true);
  hideBehindWalls(scene, sun, city, new T.Group());
  scene.onBeforeRender(null, scene, camera);
  return { front, rear, scene };
}

test('reject nonfinite or collapsed occluders before they can hide unrelated meshes', () => {
  for (const row of [[-10, -10, NaN, -10, -3, 6], [-10, -10, -10, -10, -3, 6],
    [-10, -10, 10, -10, 6, 6]]) assert.throws(() => fixture(row), /Invalid solid wall/);
});

test('a wall hides only the rear mesh and restores the layer after rendering', () => {
  const { front, rear, scene } = fixture([-10, -10, 10, -10, -3, 6]);
  assert.ok(front.layers.isEnabled(0));
  assert.ok(!rear.layers.isEnabled(0));
  scene.onAfterRender();
  assert.ok(rear.layers.isEnabled(0));
});
