import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector2, Vector3, ShapeUtils } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { bayPoint, dabneyPart, fanCenter, membrane } from '../src/northBay.js';
import { dabneyBay } from '../src/surveyProfiles.js';
import { dabneyRoofs, dabneyPlant, wellRing } from '../src/dabney.js';

const W = await loadWorld(read);
const r = W.city.parts[82][0][0], ring = [], g = new Geo();
for (let i=0; i<r.length; i+=2) ring.push(new Vector2(r[i]/10,r[i+1]/10));
dabneyBay(g,ring);
dabneyRoofs(g,ring);
const well = wellRing(), all = [...ring,...well];
// Include the flat membrane to catch a filled recess or a retained southeast lid.
for (const tri of ShapeUtils.triangulateShape(ring,[well])) {
  g.tri(...tri.reverse().map(i => [all[i].x,membrane,all[i].y]));
}
const plant = dabneyPlant(), meshes = [new Mesh(g.done()),plant];
function top(u,t) {
  const [x,z] = bayPoint(u,t);
  return new Raycaster(new Vector3(x,90,z),new Vector3(0,-1,0)).intersectObjects(meshes)[0]?.point.y;
}
const near = (y,h,tolerance=.06) => assert.ok(Math.abs(y-h)<tolerance,y+' vs '+h);

test('Dabney–Buehler retains the north inset and opens the lower central roof', () => {
  assert.deepEqual(W.city.parts.flatMap((p,i)=>dabneyPart(p) ? [i] : []),[82,83,84,85,86]);
  for (const [u,t,h] of [[-27,14,47.41],[22,34,48.32],[0,29,31.1],[0,47,45.35],
    [9,52,49.44],[-16,70,48.93],[-2,74,43.65],[15,77,48.47],[-4,87,50.18],
    [13,98,48.87],[1,112,49.44],[-16,124,52.74],[12,110,34.8],[24,123,34.8]]) {
    near(top(u,t),h);
    near(W.surfAt(...bayPoint(u,t)),h,.62);
  }
  assert.equal(top(0,101),undefined);
  assert.equal(top(24,136),undefined);
  const road = bayPoint(24,136);
  assert.ok(W.cost0[W.cell(...road)]>0);
  near(W.walkAt(...road),W.groundAt(...road));
});

test('the eight separate fan cells stand below the main roof', () => {
  assert.equal(plant.geometry.userData.roofUnits.length,8);
  for (let i=0;i<8;i++) {
    near(top(19,fanCenter(i)),43.26);
    near(W.surfAt(...bayPoint(19,fanCenter(i))),41.7);
  }
});

test('Dabney profiles contain no duplicate or collapsed triangles', () => {
  const seen = new Set();
  for (const mesh of meshes) {
    const p = mesh.geometry.attributes.position;
    for (let i=0;i<p.count;i+=3) {
      const points = [0,1,2].map(k=>new Vector3().fromBufferAttribute(p,i+k));
      const key = points.map(v=>v.toArray().join(',')).sort().join('/');
      assert.ok(!seen.has(key),key);
      seen.add(key);
      const [a,b,c] = points;
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0,key);
    }
  }
});
