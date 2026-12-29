import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { hallDetail } from '../src/hallDetail.js';
import { read } from '../src/read-node.js';
import { westCourt } from '../src/volunteerCourt.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const c = Math.cos(.395), s = Math.sin(.395);
const point = (u,v) => [-847+u*c+v*s,377-u*s+v*c];
const near = (a,b) => assert.ok(Math.abs(a-b)<.01, a+' vs '+b);

test('the west court fills both returns and leaves the passage below it open', () => {
  const g = new Geo();
  hallDetail(g,W.city.parts);
  const mesh = new Mesh(g.done());
  const hit = (x,z,y,dy) => new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,0))
    .intersectObject(mesh)[0]?.point.y;
  for (const [u,v] of [[-61,-15],[-58,-12],[-65,-13],[-67,-22],[-70,-10]]) {
    const p = point(u,v);
    near(W.surfAt(...p),46.3);
    near(hit(...p,55,-1),46.36);
    near(hit(...p,39,1),45.82);
    assert.ok(W.cost0[W.cell(...p)]>0);
    near(W.walkAt(...p),W.groundAt(...p));
  }
  near(hit(...point(-61,-9),55,-1),47.18);
  near(W.surfAt(...point(-70,-13)),67.9);
  const lane = point(-58,-7);
  assert.equal(hit(...lane,55,-1),undefined);
  assert.ok(W.surfAt(...lane)<33);
  near(W.walkAt(...lane),W.groundAt(...lane));
});

test('the courtyard slab, planting bed and coping have no repeated or collapsed triangles', () => {
  const g = new Geo(), seen = new Set();
  westCourt(g);
  const p = g.done().getAttribute('position');
  for (let i=0;i<p.count;i+=3) {
    const vertices = [0,1,2].map(k => new Vector3().fromBufferAttribute(p,i+k));
    const key = vertices.map(v=>v.toArray().join(',')).sort().join('/');
    assert.ok(!seen.has(key),key);
    seen.add(key);
    const [a,b,c] = vertices;
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0,key);
  }
});
