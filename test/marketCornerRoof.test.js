import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector2, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { marketCornerRoof } from '../src/marketCornerRoof.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const { city, surf, cost0, cell } = W;
const roof = new Geo(), ring = Array.from({ length: 6 }, () => new Vector2());
const parts = city.parts.filter(p => marketCornerRoof(p,roof,ring));
const model = new Mesh(roof.done(), new MeshBasicMaterial());
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObject(model)[0]?.point.y;

test('Market at Cumberland has two gables and a recessed equipment well', () => {
  assert.deepEqual(parts,[city.parts[692]]);
  const c = Math.sqrt(1-.42**2);
  for (const [u,v,y] of [[11.38,2,46.8],[11.38,22,46.8],[2.54,9,43.96],[5,5,43.54],
    [6.25,6.76,44.74],[6.44,8.35,44.56],[6.74,9.89,44.69],[3.81,9.3,44.46],
    [6.22,19,41.78],[.22,10.2,43.05],[16.3,19.7,43.1]]) {
    const top = hit(208.5+c*u+.42*v,40.5-.42*u+c*v);
    assert.ok(Math.abs(top-y) < .08,[u,v,top,y].join());
  }
});

test('Market roof heights and wall positions agree with the world grids', () => {
  let count = 0;
  for (let x = 207; x <= 235; x += 2) for (let z = 33; z <= 61; z += 2) {
    const y = hit(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    if (y === undefined) assert.ok(Math.abs(surf[k]-44.35) > .01,[x,z,surf[k]].join());
    else {
      assert.ok(Math.abs(y-surf[k]) < .001,[x,z,y,surf[k]].join());
      count++;
    }
  }
  assert.ok(count > 78);
  assert.equal(cost0[cell(214,38)],13);
  assert.equal(cost0[cell(218,58)],0);
  for (let x = 206; x <= 234; x += 4) for (let z = 30; z <= 62; z += 4)
    if (hit(x,z) !== undefined) assert.equal(cost0[cell(x,z)],0);
});

test('Market gable faces meet the facade and no triangle is degenerate or repeated', () => {
  const pos = model.geometry.attributes.position, faces = new Set();
  for (let i = 0; i < pos.count; i += 3) {
    const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(pos,i+j));
    assert.ok(new Triangle(...tri).getArea() > .001);
    const key = tri.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  for (let i = 0; i < ring.length; i++) {
    const { x, y:z } = ring[i], { x:u, y:v } = ring[(i+1)%ring.length];
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.25,.5,.75,.99]) {
      const eye = new Vector3(x+(u-x)*t,41.7,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObject(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001),[i,t].join());
    }
  }
});
