import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { business, campusPart, library } from '../src/campusPlan.js';
import { campusRoofs } from '../src/campusRoofs.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const yard = new Geo(), plant = campusRoofs(yard);
const roofs = [new Mesh(yard.done()), ...plant];
const near = (y,h,tolerance = .01) => assert.ok(Math.abs(y-h) < tolerance, y + ' vs ' + h);
function point([x,z,a],u,v) {
  return [x + u*Math.cos(a) + v*Math.sin(a), z - u*Math.sin(a) + v*Math.cos(a)];
}
function top(x,z) {
  return new Raycaster(new Vector3(x,100,z), new Vector3(0,-1,0)).intersectObjects(roofs)[0]?.point.y;
}

test('the library descends in square steps and keeps its plant below the highest deck', async () => {
  const W = await loadWorld(read);
  assert.deepEqual(W.city.parts.flatMap((p,i) => campusPart(p) ? [i] : []),
    [19,20,21,22,23,24,25,26,27,28,29,30,31,32,33]);
  for (const [u,v,h] of [[-19,4,74.16],[-17,-30,67.3],[12,20,62.9],[18,20,58.8],
    [25,20,54.5],[30,21,50.1],[10.9,-4.9,73.15]]) {
    const p = point(library,u,v);
    near(top(...p),h,.21);
    near(W.surfAt(...p),h);
    assert.equal(W.cost0[W.cell(...p)],0);
  }
  assert.equal(top(...point(library,51,-12)),undefined);
  near(W.surfAt(...point(library,51,-12)),44.5);
});

test('the two crossing roofs, atrium and west wing rise separately above Haslam', async () => {
  const W = await loadWorld(read);
  for (const [u,v,h] of [[-27.9,4,46.9],[-18.4,4,48.3],[3.8,-17,56.95],
    [3.8,17,56.95],[15,3.55,59.48]]) {
    const p = point(business,u,v);
    near(top(...p),h,.18);
    near(W.surfAt(...p),h,1.15);
    assert.equal(W.cost0[W.cell(...p)],0);
  }
  for (const p of [point(business,39,-4),point(library,-5,-46)]) {
    assert.equal(top(...p),undefined);
    assert.ok(W.cost0[W.cell(...p)] > 0);
    near(W.walkAt(...p), W.groundAt(...p));
    near(W.surfAt(...p), W.groundAt(...p), .5);
  }
});

test('campus roofs have separate fan banks and no collapsed or repeated faces', () => {
  assert.deepEqual(plant.map(m => m.geometry.userData.roofUnits.length),[7,5]);
  const seen = new Set();
  for (const mesh of roofs) {
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i+=3) {
      const points = [0,1,2].map(k => new Vector3().fromBufferAttribute(pos,i+k));
      const key = points.map(p => p.toArray().join(',')).sort().join('/');
      assert.ok(!seen.has(key),key);
      seen.add(key);
      const [a,b,c] = points;
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 0,key);
    }
  }
});
