import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { cooperRoof } from '../src/cooperRoof.js';

const W = await loadWorld(read), g = new Geo();
const parts = W.city.parts.filter(p => cooperRoof(p, g));
const mesh = new Mesh(g.done());
const c = Math.cos(.587), s = Math.sin(.587);
const world = (u, v) => [-437.25 + u * c + v * s, -990.75 - u * s + v * c];
const top = (x, z) => new Raycaster(new Vector3(x, 40, z), new Vector3(0, -1, 0))
  .intersectObject(mesh)[0]?.point.y;

test('only the Daniels corner gets the barrel, raised front edge and screen', () => {
  assert.deepEqual(parts, [W.city.parts[971]]);
  for (const u of [-11, 0, 11]) for (const [v, y] of [
    [-8.25, 29.70], [-5.25, 30.76], [-2.25, 31.38], [.75, 31.61],
    [3.25, 31.45], [5.25, 31.18], [8.25, 30.4]
  ]) {
    const h = top(...world(u, v));
    assert.ok(Math.abs(h - y) < .06, [u, v, y, h].join());
  }
  for (const [u, v, y] of [[-14.95, 0, 32], [-13.84, 0, 35.77], [-13.79, 3, 34.87]])
    assert.ok(Math.abs(top(...world(u, v)) - y) < .02);
});

test('Cooper roof meets all four mapped walls with unique nondegenerate faces', () => {
  const p = mesh.geometry.attributes.position, faces = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const tri = [0, 1, 2].map(j => new Vector3().fromBufferAttribute(p, i + j));
    assert.ok(new Triangle(...tri).getArea() > .001);
    const key = tri.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  const ring = parts[0][0][0], wall = cooperRoof(parts[0], new Geo()).y1;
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

test('Cooper surface heights follow the barrel and clear the old gable overhang', () => {
  let n = 0;
  for (let x = -457; x <= -417; x += 2) for (let z = -1009; z <= -973; z += 2) {
    const u = (x + 437.25) * c - (z + 990.75) * s, v = (x + 437.25) * s + (z + 990.75) * c;
    if (Math.abs(u) > 16 || Math.abs(v) > 10.2) continue;
    const y = top(x, z);
    if (y === undefined) assert.ok(W.surfAt(x, z) < 29, [x, z, W.surfAt(x, z)].join());
    else {
      assert.ok(Math.abs(W.surfAt(x, z) - y) < .01, [x, z, y, W.surfAt(x, z)].join());
      n++;
    }
  }
  assert.ok(n > 135);
});
