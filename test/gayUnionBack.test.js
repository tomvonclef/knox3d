import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo, rng } from '../src/common.js';
import { gayUnionBack } from '../src/gayUnion.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('Woodruff roof housings line up on the north side facing Fire Street', async () => {
  const g = new Geo();
  gayUnionBack(g, rng(424), await loadWorld(read));
  const mesh = new Mesh(g.done(), new MeshBasicMaterial());
  const top = (x,z) => new Raycaster(new Vector3(x,70,z), new Vector3(0,-1,0))
    .intersectObject(mesh)[0]?.point.y;
  // Heights measured on the upper surfaces, including the thin metal caps.
  for (const [x,z,h] of [[-41.5,-38.22,58.41],[-42,-28,59.52],[-41.6,-26,59.71],
    [-41.3,-23,60.95],[-41.5,-19,59.57],[-34.4,-18.8,58.81]]) {
    assert.ok(Math.abs(top(x,z)-h)<.08, [x,z,h,top(x,z)].join());
  }
  // The former offset box and the strip between the groups are clear.
  assert.ok(Math.abs(top(-37.7,-23)-57.07)<.08);
  assert.ok(Math.abs(top(-41.5,-33)-56.72)<.08);
});
