import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { duncan } from '../src/duncan.js';
import { farragut } from '../src/farragut.js';
import { holston } from '../src/holston.js';
import { plaza } from '../src/plaza.js';
import { read } from '../src/read-node.js';
import { sterchi } from '../src/sterchi.js';
import { hideBehindWalls } from '../src/visibility.js';
import { loadWorld } from '../src/world.js';

test('wall spans follow the builder frame and skip tilted or narrow faces', () => {
  const g = new Geo(), walls = [];
  g.push(10, 3, 5, 0, Math.PI / 2).recordWall(walls, 0, 0, 8, 0, 1, 4);
  g.pop().push(0, 0, 0, .2).recordWall(walls, 0, 0, 8, 0, 1, 4);
  g.pop().recordWall(walls, 0, 0, .3, 0, 1, 4);
  g.recordWall(walls, 0, 0, 8, 0, 1, 1.3);
  assert.equal(walls.length, 1);
  const expected = [10, 4.8, 10, -2.8, 4.2, 6.8];
  assert.ok(expected.every((n, i) => Math.abs(walls[0][i] - n) < 1e-9));
});

// Keep each mesh in its own frame for the ray and camera checks.
const world = await loadWorld(read), group = new T.Group();
function add(g) {
  const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  group.add(mesh);
  return mesh;
}
// Signs need a drawing context even when testing only the wall geometry.
const context = new Proxy({}, { get: () => () => {} });
globalThis.document = { createElement: () => ({ getContext: () => context }) };
try {
  sterchi(world, add);
  plaza(world, add);
  duncan(world, add);
  holston(world, add);
  farragut(add);
} finally {
  delete globalThis.document;
}

test('the model backs the ends and middle of every downtown span', () => {
  for (const [name, count] of [['sterchi_lofts', 4], ['riverview_tower', 6],
    ['john_j_duncan_federal_building', 2], ['holston', 4], ['farragut_hotel', 6]]) {
    const mesh = group.getObjectByName(name);
    const walls = mesh.userData.solidWalls;
    assert.equal(walls.length, count, name);
    assert.ok(!mesh.material.transparent);
    for (const [x, z, u, v, lo, hi] of walls) {
      const normal = new T.Vector3(v - z, 0, x - u).normalize();
      for (const t of [0, .5, 1]) for (const y of [lo, (lo + hi) / 2, hi]) {
        const p = new T.Vector3(x + t * (u - x), y, z + t * (v - z));
        // Include the inset inside the lofts and the 55 cm Duncan wall.
        const ray = new T.Raycaster(p.addScaledVector(normal, -.31), normal, 0, .62);
        assert.ok(ray.intersectObject(mesh, false).length, [name, x, z, t, y].join(' '));
      }
    }
  }
});

test('open courts, the arcade and the terraces stay visible', () => {
  const scene = new T.Scene(), sun = new T.DirectionalLight();
  const camera = new T.PerspectiveCamera(58, 1.5, .8, 500);
  function visible(name, eye, target) {
    const object = new T.Mesh(new T.BoxGeometry()), city = new T.Group();
    object.position.fromArray(target);
    city.add(object);
    camera.position.fromArray(eye);
    camera.lookAt(object.position);
    camera.updateMatrixWorld();
    hideBehindWalls(scene, sun, city, group.getObjectByName(name));
    scene.onBeforeRender(null, scene, camera);
    const shown = object.layers.isEnabled(0);
    scene.onAfterRender();
    return shown;
  }
  assert.ok(visible('sterchi_lofts', [-30, 33, -16], [12, 33, -16]));
  assert.ok(visible('john_j_duncan_federal_building', [-30, 35, 30], [0, 35, 0]));
  assert.ok(visible('riverview_tower', [0, 100, 30], [0, 100, 10]));
  assert.ok(!visible('riverview_tower', [0, 55, 30], [0, 55, 10]));
  for (const x of [21.5, 44]) assert.ok(visible('farragut_hotel', [x, 45, -60], [x, 45, -41]));
  for (const x of [10, 33, 55]) assert.ok(!visible('farragut_hotel', [x, 45, -60], [x, 45, -41]));
});
