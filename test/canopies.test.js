import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh } from 'three';
import { Geo } from '../src/common.js';
import { crossover } from '../src/crossover.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { addCanopies } from '../tools/canopies.js';
import { Glb } from '../tools/glb.js';

test('the Henley sheets stay together with separate perforated and glazed materials', async () => {
  const meshes = [];
  crossover(await loadWorld(read), g => {
    const mesh = new Mesh(g.done());
    meshes.push(mesh);
    return mesh;
  });
  const mesh = meshes.find(m => m.userData.crossoverCanopies);
  assert.equal(mesh.parent.name, 'henley_street_crossover');
  const glb = new Glb(), root = glb.node({ name: 'b3' });
  // Only the browser has a canvas. The test supplies the encoded bytes.
  const count = await addCanopies(glb, root, mesh, -128, 0, () => new Uint8Array([1]));
  const { nodes, meshes: output, accessors, materials, textures, samplers } = glb.j;
  assert.equal(count, mesh.geometry.attributes.position.count / 3);
  assert.equal(nodes[1].name, 'henley_street_crossover_canopies');
  assert.deepEqual(nodes[root].children, [1]);
  const primitives = output[nodes[1].mesh].primitives;
  let screens = 0, panes = 0;
  for (const { attributes, indices, material } of primitives) {
    const m = materials[material], pbr = m.pbrMetallicRoughness;
    assert.equal(m.alphaMode, 'BLEND');
    assert.equal(m.doubleSided, true);
    assert.ok(m.extras.nightEmissiveFactor[1] > 0);
    assert.equal(accessors[attributes.COLOR_0].count, accessors[attributes.POSITION].count);
    if (pbr.baseColorTexture) {
      const sampler = samplers[textures[pbr.baseColorTexture.index].sampler];
      assert.equal(sampler.wrapS, 10497);
      assert.equal(accessors[attributes.TEXCOORD_0].count, accessors[attributes.POSITION].count);
      screens += accessors[indices].count / 3;
    } else {
      assert.ok(pbr.baseColorFactor[3] > 0 && pbr.baseColorFactor[3] < 1);
      panes += accessors[indices].count / 3;
    }
  }
  assert.deepEqual([screens, panes], [356, 428]);
});

test('only drawn panel indices are emitted, in block coordinates', async () => {
  const g = new Geo().set('#bccdc5', .22, 0, .12, 31)
    .quad([0, 0, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0]).done();
  g.setIndex([0, 1, 2, 0, 2, 5, 0, 1, 2]);
  g.setDrawRange(3, 3);
  const mesh = new Mesh(g);
  mesh.userData.screenFrame = [0, 0, 1, 0];
  mesh.position.set(-140, 32, 27);
  mesh.scale.set(2, 1, 3);
  mesh.updateMatrixWorld();
  const glb = new Glb(), root = glb.node({ name: 'b3' });
  assert.equal(await addCanopies(glb, root, mesh, -128, 0), 1);
  const position = glb.j.accessors[glb.j.meshes[0].primitives[0].attributes.POSITION];
  assert.deepEqual(position.min, [-14, 32, 27]);
  assert.deepEqual(position.max, [-12, 32, 30]);
  assert.equal(glb.j.images.length, 0);
});

test('Regas guard panes export as clear two-sided glass without a screen mask or night glow', async () => {
  const { courtGlass } = await import('../src/regas.js');
  const mesh = courtGlass(), glb = new Glb(), root = glb.node({ name: 'b0' });
  assert.equal(await addCanopies(glb, root, mesh, -192, -832), 40);
  const [m] = glb.j.materials;
  assert.equal(m.name, mesh.name);
  assert.equal(m.alphaMode, 'BLEND');
  assert.equal(m.doubleSided, true);
  assert.equal(m.pbrMetallicRoughness.baseColorFactor[3], mesh.material.opacity);
  assert.equal(m.pbrMetallicRoughness.baseColorTexture, undefined);
  assert.equal(m.extras, undefined);
});
