import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { hideBehindWalls } from '../src/visibility.js';
import { mirrorGlass, mirrors } from '../src/reflections.js';

function fixture(row, side = T.FrontSide) {
  const scene = new T.Scene(), sun = new T.DirectionalLight(), camera = new T.PerspectiveCamera(55, 1.5, .8, 1500);
  const wall = new T.Mesh(new T.BoxGeometry()), front = new T.Mesh(new T.BoxGeometry()), rear = new T.Mesh(new T.BoxGeometry()), city = new T.Group();
  wall.material.side = side;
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

test('a reflection sees past a wall behind its camera', () => {
  const { rear, scene } = fixture([-10, -10, 10, -10, -3, 6]);
  scene.onAfterRender();
  const cube = new T.CubeCamera(.15, 900, null);
  cube.position.z = -15;
  cube.coordinateSystem = T.WebGLCoordinateSystem;
  cube.updateCoordinateSystem();
  cube.updateMatrixWorld();
  scene.onBeforeRender(null, scene, cube.children[5]);
  assert.ok(rear.layers.isEnabled(0));
});

test('distant glass drops stale light without capturing another cube', () => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(), pane = new T.Mesh();
  const g = pane.material.userData.mirror = mirrorGlass([0, 0, 0]);
  scene.add(pane);
  let draws = 0;
  const r = { coordinateSystem: T.WebGLCoordinateSystem, getRenderTarget() {}, setRenderTarget() {}, clear() {}, render() { draws++; } };
  const refresh = mirrors({ scene, cam, dome: new T.Mesh(), r });
  refresh('day');
  cam.position.z = 95;
  assert.ok(refresh('night'));
  assert.equal(g.uniforms.uMirrorK.value.y, 0);
  assert.equal(refresh('night'), false);
  assert.equal(draws, 6);
  cam.position.z = 0;
  refresh('night');
  assert.equal(g.uniforms.uMirrorK.value.y, 1);
  assert.equal(draws, 12);
});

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

test('only overlapping opaque two-sided panels can hide a mesh together', () => {
  function visible(options = {}, start = -.2, hideRight) {
    const scene = new T.Scene(), city = new T.Group(), sun = new T.DirectionalLight();
    const camera = new T.PerspectiveCamera(60, 1, .8, 1500);
    const left = new T.Mesh(), right = new T.Mesh(), rear = new T.Mesh(new T.BoxGeometry());
    left.material.side = T.DoubleSide;
    right.material = new T.MeshBasicMaterial({ side: T.DoubleSide, ...options });
    left.userData.solidWalls = [[-8, -10, .2, -10, -3, 3]];
    right.userData.solidWalls = [[start, -12, 8, -12, -3, 3]];
    rear.position.z = -24;
    city.add(left, right, rear);
    scene.add(city, sun);
    scene.updateMatrixWorld(true);
    hideBehindWalls(scene, sun, city, new T.Group());
    hideRight?.(right);
    scene.onBeforeRender(null, scene, camera);
    const result = rear.layers.isEnabled(0);
    scene.onAfterRender();
    return result;
  }
  assert.ok(!visible());
  assert.ok(visible({}, .25));
  assert.ok(visible({ side: T.FrontSide }));
  assert.ok(visible({ transparent: true }));
  assert.ok(visible({ alphaTest: .5 }));
  assert.ok(visible({ alphaHash: true }));
  assert.ok(visible({ visible: false }));
  assert.ok(visible({}, -.2, m => { m.visible = false; }));
  assert.ok(visible({}, -.2, m => m.layers.disable(0)));
});

test('a two-sided wall keeps its individual planes when one end crosses the near plane', () => {
  const { rear, scene } = fixture([-10, 2, 10, -12, -3, 3], T.DoubleSide);
  assert.ok(!rear.layers.isEnabled(0));
  scene.onAfterRender();
  assert.ok(rear.layers.isEnabled(0));
});

test('overlapping brick faces hide a whole mesh but keep clipped meshes and shadow casters', () => {
  const scene = new T.Scene(), sun = new T.DirectionalLight(), city = new T.Group();
  const camera = new T.PerspectiveCamera(60, 1, .8, 1500);
  const wall = new T.Mesh(new T.BoxGeometry());
  wall.position.set(0, 5, -10);
  wall.rotation.y = Math.PI / 2;
  wall.userData.combineWalls = true;
  // Neither face covers the center box alone. Reverse the second face.
  wall.userData.solidWalls = [[0, -9, 0, .2, -8, -2], [2, 10, 2, -.2, -8, -2]];
  const box = x => {
    const m = new T.Mesh(new T.BoxGeometry());
    m.position.set(x, 0, -24);
    city.add(m);
    return m;
  };
  const center = box(0), edge = box(14), caster = box(4);
  caster.castShadow = true;
  city.add(wall);
  sun.position.set(0, 100, -24);
  sun.target.position.set(0, 0, -24);
  scene.add(city, sun, sun.target);
  scene.updateMatrixWorld(true);
  hideBehindWalls(scene, sun, city, new T.Group());
  scene.onBeforeRender(null, scene, camera);
  assert.ok(!center.layers.isEnabled(0));
  assert.ok(edge.layers.isEnabled(0));
  assert.ok(caster.layers.isEnabled(0));
  scene.onAfterRender();
  assert.ok(center.layers.isEnabled(0));

  camera.position.z = -13;
  camera.updateMatrixWorld();
  scene.onBeforeRender(null, scene, camera);
  assert.ok(center.layers.isEnabled(0));
  scene.onAfterRender();

  // Both panels are now more than 120 m ahead. Do not reuse the cover.
  camera.position.z = 115;
  camera.updateMatrixWorld();
  scene.onBeforeRender(null, scene, camera);
  assert.ok(center.layers.isEnabled(0));
  scene.onAfterRender();
});
