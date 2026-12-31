import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector2, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { fairRailRoof } from '../src/fairRailRoof.js';
import { loadWorld } from '../src/world.js';

const {city,surf} = await loadWorld(read);
const roof = new Geo(), ring = Array.from({length:15}, () => new Vector2());
const parts = city.parts.filter(p => fairRailRoof(p,roof,ring));
const model = new Mesh(roof.done(),new MeshBasicMaterial());
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,40,z),down).intersectObject(model)[0]?.point.y;

test('The roof west of the tracks has four raised vents, a spire and stepped sheds', () => {
  assert.deepEqual(parts,[city.parts[483]]);
  const c = Math.sqrt(1-.48**2);
  for (const [u,v,y] of [[2,7,27.34],[6.55,23,29.52],[6.68,11.35,30.58],
    [6.59,20.57,30.58],[6.49,29.78,30.58],[6.41,39.04,30.58],
    [7.23,47.64,36.06],[4,47.52,29.52],[4,52.3,27.23],[19,11.36,25.78],
    [19,17,24.49],[16,27,24.79],[16,35,23.89],[-2,26,26.02],[-1,37,25.2]]) {
    const y1 = hit(-548.1+c*u+.48*v,-308.9-.48*u+c*v);
    assert.ok(Math.abs(y-y1) < .03,[u,v,y1,y].join());
  }
});

test('Surface samples follow the stepped roof, including the west equipment', () => {
  let count = 0;
  for (let x = -551; x <= -505; x += 2) for (let z = -321; z <= -259; z += 2) {
    const y = hit(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    if (y === undefined) assert.ok(surf[k] < 23.45,[x,z,surf[k]].join());
    else {
      assert.ok(Math.abs(y-surf[k]) < .001,[x,z,y,surf[k]].join());
      count++;
    }
  }
  assert.ok(count > 275);
});

test('All fifteen wall tops meet the hips and sheds, with no zero-area or repeated triangles', () => {
  const pos = model.geometry.attributes.position, faces = new Set();
  for (let i = 0; i < pos.count; i += 3) {
    const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(pos,i+j));
    assert.ok(new Triangle(...tri).getArea() > .001);
    const key = tri.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  for (let i = 0; i < ring.length; i++) {
    const {x,y:z} = ring[i], {x:u,y:v} = ring[(i+1)%ring.length];
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.25,.5,.75,.99]) {
      const eye = new Vector3(x+(u-x)*t,23.56,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObject(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001),[i,t].join());
    }
  }
});
