import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { southCentralRoof } from '../src/southCentralRoof.js';
import { loadWorld } from '../src/world.js';

test('the South Central gable and paired roof units match the upper grid', async () => {
  const W = await loadWorld(read), g = new Geo(), profiles = [];
  for (const part of W.city.parts) {
    const fit = southCentralRoof(part,g);
    if (fit) profiles.push([part[4],fit.y1,fit.lid,fit.bare]);
  }
  assert.deepEqual(profiles, [[983,15.33,1,1],[926,13.21,1,1]]);
  assert.equal(g.roofUnits.length,2);
  const mesh = new Mesh(g.done(),new MeshBasicMaterial());
  const level = (x,z) => new Raycaster(new Vector3(x,40,z),new Vector3(0,-1,0))
    .intersectObject(mesh)[0]?.point.y;
  let count = 0;
  for (let x = 537; x <= 563; x += 2) for (let z = -73; z <= -29; z += 2) {
    const h = level(x,z);
    if (h === undefined) {
      assert.ok(Math.abs(W.surfAt(x,z)-16.72) > .01 && Math.abs(W.surfAt(x,z)-13.54) > .01);
      continue;
    }
    assert.ok(Math.abs(W.surfAt(x,z)-h) < .001);
    assert.ok(h > W.groundAt(x,z)+2);
    count++;
  }
  assert.equal(count,114);
  // Probe both pitches and the low equipment group away from cell centers.
  const local = (i,u,v) => {
    const [x,z,a] = i ? [546.2,-46.2,Math.atan2(3.5,9.1)] : [539.1,-65.1,Math.atan2(7.4,17.3)];
    return level(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
  };
  for (const u of [1,9,18]) {
    const v = 7.99-.018*u, ridge = local(0,u,v);
    assert.ok(ridge > 17.54 && ridge < 17.59);
    for (const side of [-1,1]) assert.ok(Math.abs(ridge-local(0,u,v+side*4)-1) < .001);
  }
  assert.ok(Math.abs(local(1,5,12)-14.16) < .001);
  assert.ok(Math.abs(local(1,6,14)-14.5) < .001);
  assert.ok(local(1,1,5)-local(1,9,5) > .17);
});
