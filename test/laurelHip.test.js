import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { sidewalk } from '../src/curbs.js';
import { readRoad, streetMarks } from '../src/stripes.js';
import { laurelHip } from '../src/laurelHip.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), roof = new Geo(), walls = [], sides = new Geo();
const facade = ([x,z],[u,v],a,b) => sides.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = W.city.parts.filter(part => laurelHip(part,roof,walls,facade));
const [cover,outer] = [roof,sides].map(g => new Mesh(g.done(),new MeshBasicMaterial()));
const down = new Vector3(0,-1,0);
const top = (x,z) => new Raycaster(new Vector3(x,60,z),down).intersectObject(cover)[0]?.point.y;
const c = Math.cos(23.8*Math.PI/180), s = Math.sin(23.8*Math.PI/180);
const world = (u,v) => [-592.6+u*c+v*s,138.3-u*s+v*c];

test('12th at Laurel keeps the short ridge, both stacks and the lower entrance', () => {
  assert.equal(parts.length, 1);
  for (const [u,v,y] of [[7.35,13,49],[.35,7.2,49.4],[14.48,7.1,49.35],
    [7.1,1,42.76],[2,1,45.44],[12,1,45.44],[-2,10,45.8],[15,14,46.15]]) {
    assert.ok(Math.abs(top(...world(u,v))-y)<.03, [u,v,y]);
  }
  assert.equal(top(...world(-1,.5)), undefined);
  let cells = 0;
  for (let x=-597; x<=-565; x+=2) for (let z=129; z<=161; z+=2) {
    const y = top(x,z);
    if (y === undefined) continue;
    assert.ok(Math.abs(W.surfAt(x,z)-y)<.002,[x,z,y,W.surfAt(x,z)]);
    cells++;
  }
  assert.ok(cells > 80);
});

test('Laurel walls meet grade and the four visibility spans stay on opaque faces', () => {
  assert.equal(walls.length,4);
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

test('the Laurel block has a continuous west walk and parking only on the east', () => {
  const road = W.city.roads.find(r => r[3] === '12th Street' && r[0][0] === -5454 && r[5]);
  const [first, second] = streetMarks(readRoad(road));
  assert.ok(!first.left && first.right && Math.abs(first.until - 75) < .1);
  assert.ok(second.left && second.right);
  // The two-way leg south of Clinch starts at the same map point.
  const south = W.city.roads.find(r => r[3] === '12th Street' && r[0][0] === -5454 && !r[5]);
  const [mark] = streetMarks(readRoad(south));
  assert.equal(mark.lanes, 2);
  assert.ok(!mark.left && mark.right);
  for (let v=2; v<58; v++) {
    assert.ok(sidewalk(...world(15.4, v)) > 0);
    assert.ok(sidewalk(...world(18.5, v)) < 0);
    assert.ok(W.inTraffic(...world(17, v)));
  }
  assert.ok(sidewalk(...world(17,60)) < 0);
  assert.ok(sidewalk(...world(17,-3)) < 0);
});
