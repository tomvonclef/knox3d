import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { hannahHeight, hannahIsland } from '../src/hannahIsland.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('the Hannah island tapers toward Blackstock and supports the walking surface', async () => {
  const W = await loadWorld(read);
  const g = new Geo();
  hannahIsland(g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial());
  const hit = (x,z) => new Raycaster(new Vector3(x,21,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
  for (const [x,z] of [[-753.4,-358],[-750,-358.1],[-745,-359],[-738,-363]]) {
    assert.ok(Math.abs(hit(x,z) - 18.92) < .04);
  }
  for (const [x,z] of [[-754,-358],[-751,-356],[-745,-362],[-741,-359],[-737,-363]]) {
    assert.equal(hit(x,z), undefined);
    assert.equal(hannahHeight(x,z), undefined);
  }
  let n = 0;
  for (let i = 0; i < 68; i++) for (let j = 0; j < 32; j++) {
    const x = -753.91 + i/4, z = -363.91 + j/4, y = hit(x,z);
    if (y === undefined) {
      assert.equal(hannahHeight(x,z), undefined);
      continue;
    }
    assert.ok(Math.abs(y-W.walkAt(x,z)) < .001);
    assert.ok(y > W.groundAt(x,z) + .05);
    assert.ok(W.cost0[W.cell(x,z)]);
    n++;
  }
  assert.ok(n / 16 > 33 && n / 16 < 36);
  for (let x = -753; x <= -737; x += 2) for (let z = -363; z <= -357; z += 2) {
    const y = hit(x,z);
    if (y !== undefined) assert.ok(Math.abs(W.surfAt(x,z)-y) < .001);
  }
});
