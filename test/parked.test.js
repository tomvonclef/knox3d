import assert from 'node:assert/strict';
import test from 'node:test';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Cars } from '../src/cars.js';
import { Glb } from '../tools/glb.js';
import { addParked } from '../tools/parked.js';

const W = { parkingArtifact: x => x === 6, walkAt: (x, z) => .04 * x + .09 * z + 3 };

async function block(spots, box) {
  const glb = new Glb(), [x, z, u, v] = box;
  const root = glb.node({ name: 'tile', translation: [(x + u) / 2, 0, (z + v) / 2] });
  const counts = addParked(glb, root, W, spots, box);
  const { scene } = await new GLTFLoader().parseAsync(await glb.done().arrayBuffer(), '');
  scene.updateMatrixWorld();
  const nodes = scene.getObjectByName('parked_cars').children;
  assert.equal(nodes.length, counts.cars);
  let triangles = 0;
  scene.traverse(m => { if (m.isMesh) triangles += m.geometry.index.count / 3; });
  assert.equal(triangles, counts.carTriangles);
  return { nodes, glb };
}

test('cars use their final centres for block ownership and preserve street slopes and elevated decks', async () => {
  const spots = [[-20, 2, .4], [0, 0, .2], [10.15, 5, 0], [11.3, 5, 0],
    [6, 9, .1], [18, 2, .15, 20], [20, 5, 0], [14, 10, -1], [10, 9, .4, 19]];
  const fleet = new Cars(W, spots, 0);
  assert.ok(fleet.all[2].x < 10); // The neighbour pushes this car across the seam.
  for (const [box, ids] of [[[0, 0, 10, 10], [1, 2]], [[10, 0, 20, 10], [3, 4, 7]]]) {
    const { nodes } = await block(spots, box);
    assert.equal(nodes.length, ids.length);
    for (const [i, id] of ids.entries()) {
      const expected = fleet.mat(fleet.all[id]).elements;
      nodes[i].matrixWorld.elements.forEach((n, j) => assert.ok(Math.abs(n - expected[j]) < .0001));
    }
  }
  const glb = new Glb(), root = glb.node({ name: 'tile' });
  assert.deepEqual(addParked(glb, root, W, spots, [30, 0, 40, 10]), { cars: 0, carTriangles: 0 });
  assert.equal(glb.j.nodes.length, 1);
  assert.equal(glb.j.materials.length, 0);
});

test('paint variants share each detailed body and leave wheels, lamps and trim untinted', async () => {
  const spots = Array.from({ length: 72 }, (_, i) =>
    [i % 12 * 4, Math.floor(i / 12) * 7, 0, undefined, i % 2 ? [255, 0, 0] : [0, 92, 192]]);
  const { nodes, glb } = await block(spots, [0, 0, 50, 60]);
  assert.equal(nodes.length, 72);
  assert.equal(glb.j.meshes.length, 8);
  const bodies = new Map();
  for (const node of nodes) {
    const [paint, trim, glass, metal] = node.children;
    assert.equal(paint.material.clearcoat, 1);
    assert.ok(trim.material.roughness > glass.material.roughness);
    assert.ok(metal.material.metalness > .5);
    for (const m of [trim, glass, metal]) assert.ok(m.geometry.attributes.color);
    const kind = node.name.split('_')[1];
    if (!bodies.has(kind)) bodies.set(kind, node);
    const original = bodies.get(kind);
    node.children.forEach((m, i) => {
      assert.equal(m.geometry.attributes.position, original.children[i].geometry.attributes.position);
      if (i) assert.equal(m.material, original.children[i].material);
    });
  }
  assert.equal(bodies.size, 4);
  assert.ok(nodes[0].children[0].material.color.b > nodes[1].children[0].material.color.b);
});
