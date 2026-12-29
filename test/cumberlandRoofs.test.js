import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { cumberlandPart, hoskins, mossman } from '../src/cumberlandPlan.js';
import { cumberlandRoofs } from '../src/cumberlandRoofs.js';
import { mossmanBuilding } from '../src/mossman.js';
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
  check(mossman,[[0,-19,58.9],[24,-15,55.933,1.2],[-15,2.7,52.1],[-4.35,28,48.89,.85]]);
  near(top(...point(mossman,-4.35,16.5)),46.225);
  near(top(...point(mossman,12,34.5)),37.55);
  near(top(...point(mossman,24,-25)),57.09);
  near(top(...point(mossman,-24,3)),57.09);
  near(W.surfAt(...point(mossman,9,28)),41.85);
  for (const p of [point(mossman,32,-8),point(hoskins,-18,-30)]) {
    assert.equal(top(...p),undefined);
    assert.ok(W.cost0[W.cell(...p)] > 0);
    near(W.walkAt(...p),W.groundAt(...p));
  }
});

test('Mossman has four large fans, three west stacks and four east stacks', () => {
  for (const x of [-8.05,-3.55]) for (const z of [-4.38,.83]) {
    near(top(...point(mossman,x,z)),58.1235); // hub
    near(top(...point(mossman,x+1.96,z)),58.06); // rolled lip
    near(top(...point(mossman,x+.8,z+.5)),57.881);
    near(W.surfAt(...point(mossman,x,z)),57.85);
  }
  for (const [x,r,stations] of [[-18.32,.8,[-6.95,-4.65,-2.35]],[2.83,.89,[-6.17,-3.23,-.29,2.65]]]) {
    for (const v of stations) {
      near(top(...point(mossman,x,v)),58.17);
      near(top(...point(mossman,x+r,v)),59.55);
    }
  }
  near(top(...point(mossman,-18.32,2.85)),52.1);
  near(top(...point(mossman,7.6,2.85)),57.375);
});

test('Cumberland roofs have separate fan banks and no collapsed or repeated faces', () => {
  assert.deepEqual(plant.map(m => m.geometry.userData.roofUnits.length),[6,16]);
  const seen = new Set();
  for (const mesh of [...roofs,mossmanBuilding(undefined,W)]) {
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
