import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { cumberlandPart, hoskins, mossman } from '../src/cumberlandPlan.js';
import { cumberlandRoofs } from '../src/cumberlandRoofs.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const yard = new Geo(), plant = cumberlandRoofs(yard);
const roofs = [new Mesh(yard.done()), ...plant];
const W = await loadWorld(read);
const near = (y,h,tolerance = .01) => assert.ok(Math.abs(y-h) < tolerance, y + ' vs ' + h);
function point([x,z,a],u,v) {
  return [x + u*Math.cos(a) + v*Math.sin(a), z - u*Math.sin(a) + v*Math.cos(a)];
}
function top(x,z) {
  return new Raycaster(new Vector3(x,100,z), new Vector3(0,-1,0)).intersectObjects(roofs)[0]?.point.y;
}
function check(site, samples) {
  for (const [u,v,h,tolerance] of samples) {
    const p = point(site,u,v);
    near(top(...p),h);
    near(W.surfAt(...p),h,tolerance);
    assert.equal(W.cost0[W.cell(...p)],0);
  }
}

test('Hoskins terraces descend behind the tower and expose the roof inside its parapet', () => {
  assert.deepEqual(W.city.parts.flatMap((p,i) => cumberlandPart(p) ? [i] : []),[34,35,36,37,38,306]);
  check(hoskins,[[-30,5,47],[-6,1,51.28],[9,-5,45.93],[15,16,54],
    [23,-5,49.45],[23,9,44.8],[33,8,47.35]]);
  near(top(...point(hoskins,10.84,21.44)),57.68);
  near(W.surfAt(...point(hoskins,6,6)),42.9);
});

test('Mossman pitches surround a deep plant yard and drop behind the entrance', () => {
  check(mossman,[[0,-19,53.9],[24,-15,51.6,.95],[-5,3.9,47.1],[-4.35,28,49.89,.85]]);
  near(top(...point(mossman,-4.08,.2)),52.83);
  near(W.surfAt(...point(mossman,9,28)),45.2);
  for (const p of [point(mossman,32,-8),point(hoskins,-18,-30)]) {
    assert.equal(top(...p),undefined);
    assert.ok(W.cost0[W.cell(...p)] > 0);
    near(W.walkAt(...p),W.groundAt(...p));
  }
});

test('Cumberland roofs have separate fan banks and no collapsed or repeated faces', () => {
  assert.deepEqual(plant.map(m => m.geometry.userData.roofUnits.length),[6,12]);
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
