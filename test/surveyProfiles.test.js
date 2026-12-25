import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, Raycaster, Vector2, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { bayPoint } from '../src/northBay.js';
import { dabneyBay, northRamp, vision } from '../src/surveyProfiles.js';

const W = await loadWorld(read);
function heights(build) {
  const G = new Geo();
  build(G);
  const mesh = new Mesh(G.done());
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  return (x,z) => new Raycaster(new Vector3(x,100,z), new Vector3(0,-1,0))
    .intersectObject(mesh).map(hit => hit.point.y);
}
function near(y, target, tolerance = .65) {
  assert.ok(Math.abs(y-target) < tolerance, `${y} expected near ${target}`);
}

test('north ramp returns across the slope with open levels above the street', () => {
  const ray = heights(G => northRamp(G,W.groundAt));
  for (const t of [-21,1,17]) {
    const z = 706.7-.097*t+.00326*t*t;
    for (const [d,y] of [[3,40.08+.0623*t],[10,39.72-.0663*t]]) {
      const hits = ray(t-450,z+d);
      near(hits[0],y);
      assert.equal(hits.length,4);
      near(hits[0]-hits[1],3.22,.01);
      assert.ok(W.walkAt(t-450,z+d) < hits.at(-1));
    }
  }
});

test('Vision rises through the shelf to the plateau between two towers', () => {
  const ray = heights(vision);
  for (const [u,t,y] of [[2,6,43.5],[2,14,50],[2,24,58],[2,35,68.4],[2,47,74.4],[-37,27,80],[37,27,80]])
    near(ray(961+.875*u+.484*t,-143.7-.484*u+.875*t)[0],y,1);
});

test('Dabney cuts the central bay only and lowers the game surface with it', () => {
  const r = W.city.parts[82][0][0], ring = [];
  for (let i=0; i<r.length; i+=2) ring.push(new Vector2(r[i]/10,r[i+1]/10));
  const ray = heights(G => dabneyBay(G,ring));
  for (const [t,y] of [[9,33.6],[24,38],[29,31.1],[36,31.1]]) {
    const p = bayPoint(2,t);
    near(ray(...p)[0],y);
    near(W.surfAt(...p),y);
  }
  for (const u of [-18,18]) assert.equal(ray(...bayPoint(u,28)).length,0);
});
