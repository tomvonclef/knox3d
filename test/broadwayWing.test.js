import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { broadwayWingRoof } from '../src/broadwayWing.js';

const W = await loadWorld(read), g = new Geo();
const parts = W.city.parts.filter(p => broadwayWingRoof(p, g));
const mesh = new Mesh(g.done());
const a = Math.atan2(2.9,32.9), c = Math.cos(a), s = Math.sin(a);
const world = (u,v) => [-358.3+u*c+v*s, -898.1+u*s-v*c];
const top = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0))
  .intersectObject(mesh)[0]?.point.y;

test('the west wing by Broadway has its own lower ridge and leaves the notch open', () => {
  assert.deepEqual(parts, [W.city.parts[966]]);
  for (const [x,z,y] of [
    [3,1,32.13], [3,6.45,33.49], [3,10.5,32.47], [3,13,31.83],
    [19,1,32.12], [19,6.45,33.48], [19,10.49,34.49], [19,13,33.87], [19,21,31.9]
  ]) {
    const h = top(...world(x,z));
    assert.ok(Math.abs(h-y)<.06, [x,z,y,h].join());
  }
  for (const z of [15,18,22]) assert.equal(top(...world(3,z)), undefined);
});

test('both roof sections meet the six existing walls and cover the mapped area once', () => {
  let area = 0;
  const p = mesh.geometry.attributes.position, faces = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const tri = [0, 1, 2].map(j => new Vector3().fromBufferAttribute(p, i + j));
    const face = new Triangle(...tri);
    assert.ok(face.getArea() > .001);
    area += face.getArea()*face.getNormal(new Vector3()).y;
    const key = tri.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  assert.ok(Math.abs(area-690.32) < .01, area);
  const ring = parts[0][0][0], wall = broadwayWingRoof(parts[0], new Geo()).y1;
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i] / 10, z = ring[i + 1] / 10;
    const dx = ring[(i + 2) % ring.length] / 10 - x, dz = ring[(i + 3) % ring.length] / 10 - z;
    const dir = new Vector3(-dz, 0, dx).normalize();
    for (const t of [.01, .25, .5, .75, .99]) {
      const eye = new Vector3(x + dx * t, wall + .04, z + dz * t).addScaledVector(dir, -.1);
      const hits = new Raycaster(eye, dir).intersectObject(mesh);
      assert.ok(hits.some(h => Math.abs(h.distance - .1) < .001), [i, t].join());
    }
  }
});

test('the survey levels agree with both roofs and the overhang is clear', () => {
  let count = 0;
  for (let x=-359; x<=-323; x+=2) for (let z=-921; z<=-895; z+=2) {
    const y = top(x,z);
    if (y === undefined) {
      assert.ok(W.surfAt(x,z)<31, [x,z,W.surfAt(x,z)].join());
      continue;
    }
    assert.ok(Math.abs(W.surfAt(x,z)-y)<.01, [x,z,y,W.surfAt(x,z)].join());
    count++;
  }
  assert.equal(count, 173);
});
