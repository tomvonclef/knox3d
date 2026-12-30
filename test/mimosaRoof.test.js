import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { mimosaRoof } from '../src/mimosaRoof.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), roof = new Geo(), walls = [], sides = new Geo();
const facade = ([x,z],[u,v],a,b) => sides.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = W.city.parts.filter(part => mimosaRoof(part,roof,walls,facade));
const [cover,outer] = [roof,sides].map(g => new Mesh(g.done(),new MeshBasicMaterial()));
const down = new Vector3(0,-1,0);
const top = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObject(cover)[0]?.point.y;
const c = Math.cos(20.65*Math.PI/180), s = Math.sin(20.65*Math.PI/180);
const world = (u,v) => [732.6+u*c+v*s,847.1-u*s+v*c];

test('Mimosa has three stepped gables, a short rear bay and an open parking corner', () => {
  assert.deepEqual(parts,[W.city.parts[1035]]);
  assert.equal(parts[0][0][0].length,12);
  assert.equal(parts[0][4],691);
  for (const [u,v,y] of [[0,-6.02,43.84],[0,-1.33,44.4],[0,3.64,45.12],
    [-5,-11.45,43.31],[0,-3.2,42.91],[0,-3.1,43.93],[0,7.1,44.04]]) {
    assert.ok(Math.abs(top(...world(u,v))-y)<.03, [u,v,y]);
  }
  assert.equal(top(...world(4,-11)),undefined);
  assert.equal(top(...world(2,9)),undefined);
  let cells = 0;
  for (let x=715; x<=749; x+=2) for (let z=829; z<=863; z+=2) {
    const y = top(x,z);
    if (y === undefined) assert.notEqual(W.surfAt(x,z).toFixed(2),'43.87');
    else {
      assert.ok(Math.abs(W.surfAt(x,z)-y)<.002,[x,z,y]);
      cells++;
    }
  }
  assert.ok(cells > 85 && cells < 100);
  for (let x=718; x<=746; x+=4) for (let z=830; z<=862; z+=4) {
    if (top(x,z) !== undefined) assert.equal(W.cost0[W.cell(x,z)],0,[x,z]);
  }
  assert.ok(W.cost0[W.cell(722,838)]===0);
  assert.ok(W.cost0[W.cell(730,858)]>0);
});

test('Mimosa walls meet grade and the six visibility spans stay on opaque faces', () => {
  assert.equal(walls.length,6);
  const seen = new Set();
  for (const mesh of [cover,outer]) {
    const p = mesh.geometry.attributes.position;
    for (let i=0; i<p.count; i+=3) {
      const q = [0,1,2].map(j => new Vector3().fromBufferAttribute(p,i+j));
      assert.ok(new Triangle(...q).getArea() > .001);
      const key = q.map(a => a.toArray().join()).sort().join('/');
      assert.ok(!seen.has(key));
      seen.add(key);
    }
  }
  for (const [x,z,u,v,lo,hi] of walls) {
    const normal = new Vector3(v-z,0,x-u).normalize();
    for (let i=0; i<=20; i++) {
      const a = x+(u-x)*i/20, b = z+(v-z)*i/20;
      assert.ok(lo < W.groundAt(a,b) && hi > W.groundAt(a,b));
      for (const y of [lo,hi]) {
        const ray = new Raycaster(new Vector3(a,y,b).add(normal),normal.clone().negate());
        assert.ok(Math.abs(ray.intersectObject(outer)[0]?.distance-1) < .001);
      }
      assert.ok(top(a-normal.x*.01,b-normal.z*.01) > hi);
    }
  }
});
