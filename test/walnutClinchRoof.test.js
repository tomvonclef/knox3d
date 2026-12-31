import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector2, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { walnutClinchRoof } from '../src/walnutClinchRoof.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const { city, surf, cost0, cell } = W;
const roof = new Geo(), ring = Array.from({ length: 6 }, () => new Vector2());
const parts = city.parts.filter(p => walnutClinchRoof(p,roof,ring));
const model = new Mesh(roof.done(), new MeshBasicMaterial());
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObject(model)[0]?.point.y;

test('Walnut at Clinch has four distinct roof levels with opposing drainage', () => {
  assert.deepEqual(parts,[city.parts[960]]);
  const c = Math.sqrt(1-.414**2);
  for (const [u,v,y] of [[5,12,42.04],[14.7,12,42.57],[14.7,20,42.21],
    [20,12,39.75],[20,27,39.3],[26,12,43.44],[26,27,44.08],
    [33.4,24,44.82],[19.28,18.56,41.5],[24.82,20.19,45.81]]) {
    const top = hit(11.5+c*u+.414*v,-97.8-.414*u+c*v);
    assert.ok(Math.abs(top-y) < .03,[u,v,top,y].join());
  }
});

test('Walnut roof levels replace only the original surface at the mapped footprint', () => {
  let count = 0;
  for (let x = 11; x <= 55; x += 2) for (let z = -105; z <= -71; z += 2) {
    const y = hit(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    if (y === undefined) assert.ok(Math.abs(surf[k]-41.77) > .01,[x,z,surf[k]].join());
    else {
      assert.ok(Math.abs(y-surf[k]) < .001,[x,z,y,surf[k]].join());
      count++;
    }
  }
  assert.ok(count > 178);
  for (let x = 14; x <= 54; x += 4) for (let z = -102; z <= -74; z += 4)
    if (hit(x,z) !== undefined) {
      // The rear corner cell straddles Walnut. The laser also sees
      // pavement beneath this roof edge, so keep the walkable cell.
      if (x === 46 && z === -102) assert.ok(cost0[cell(x,z)] > 0);
      else assert.equal(cost0[cell(x,z)],0,[x,z].join());
    }
});

test('Walnut roof edges meet the facade and no triangle is degenerate or repeated', () => {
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
      const eye = new Vector3(x+(u-x)*t,39.14,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObject(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001),[i,t].join());
    }
  }
});
