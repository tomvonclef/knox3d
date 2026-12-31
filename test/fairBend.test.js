import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { fairBendRoof } from '../src/fairBend.js';

const W = await loadWorld(read), g = new Geo();
const parts = W.city.parts.filter(p => fairBendRoof(p, g));
const mesh = new Mesh(g.done());
const c = Math.cos(35*Math.PI/180), s = Math.sin(35*Math.PI/180);
const world = (u,v) => [-405.1+u*c+v*s, -411.6-u*s+v*c];
const top = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0))
  .intersectObject(mesh)[0]?.point.y;

test('the Fair Park bend roof follows the survey across the barrel and enclosure', () => {
  assert.deepEqual(parts, [W.city.parts[723]]);
  for (const [x,z,y] of [
    [13,-14,40.38], [13,-11,41.08], [13,-7,41.52], [13,-1,40.9],
    [37,-14,40.59], [37,-11,41.2], [37,-7,41.52], [37,-1,40.73],
    [28,-15.5,42.77], [28,-14,42.47], [28,-12,42.32]
  ]) {
    const h = top(...world(x,z));
    assert.ok(Math.abs(h-y)<.10, [x,z,y,h].join());
  }
});

test('The arch by the rail yard meets all four mapped walls with unique nondegenerate faces', () => {
  const p = mesh.geometry.attributes.position, faces = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const tri = [0, 1, 2].map(j => new Vector3().fromBufferAttribute(p, i + j));
    assert.ok(new Triangle(...tri).getArea() > .001);
    const key = tri.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  const ring = parts[0][0][0], wall = fairBendRoof(parts[0], new Geo()).y1;
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i] / 10, z = ring[i + 1] / 10;
    const dx = ring[(i + 2) % 8] / 10 - x, dz = ring[(i + 3) % 8] / 10 - z;
    const dir = new Vector3(-dz, 0, dx).normalize();
    for (const t of [.01, .25, .5, .75, .99]) {
      const eye = new Vector3(x + dx * t, wall + .04, z + dz * t).addScaledVector(dir, -.1);
      const hits = new Raycaster(eye, dir).intersectObject(mesh);
      assert.ok(hits.some(h => Math.abs(h.distance - .1) < .001), [i, t].join());
    }
  }
});

test('surveyed arch and equipment agree with the surface grid', () => {
  let count = 0;
  for (let x=-411; x<=-355; x+=2) for (let z=-457; z<=-409; z+=2) {
    const y = top(x,z);
    if (y === undefined) {
      assert.ok(Math.abs(W.surfAt(x,z)-40.44)>.01, [x,z].join());
      continue;
    }
    assert.ok(Math.abs(W.surfAt(x,z)-y)<.15, [x,z,y,W.surfAt(x,z)].join());
    count++;
  }
  assert.ok(count>195);
});
