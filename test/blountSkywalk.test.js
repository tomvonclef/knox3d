import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, Vector3, Triangle } from 'three';
import { blountSkywalk } from '../src/blountSkywalk.js';
import { skywalkRoof } from '../src/blountSkywalkPlan.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

let passage;
blountSkywalk((g, x, y, z, yaw) => {
  passage = new Mesh(g.done());
  passage.position.set(x, y, z);
  passage.rotation.y = yaw;
  return passage;
});
const place = (v, u) => passage.localToWorld(new Vector3(v, 0, u));

test('East Blount span has two pitched roof planes and distinct nonzero faces', () => {
  const p = passage.geometry.attributes.position;
  const faces = new Set();
  let area = 0;
  for (let i = 0; i < p.count; i += 3) {
    const vertices = [0, 1, 2].map(j => new Vector3().fromBufferAttribute(p, i + j));
    const triangle = new Triangle(...vertices);
    assert.ok(triangle.getArea() > .00001);
    const key = vertices.map(v => v.toArray().join()).sort().join('|');
    assert.ok(!faces.has(key));
    faces.add(key);
    if (vertices.every(v => v.y > 40.74)) {
      const normal = triangle.getNormal(new Vector3());
      assert.ok(normal.y > .94);
      area += triangle.getArea() * normal.y;
    }
  }
  assert.ok(Math.abs(area - 60.31 * 4.08) < .01);
  assert.equal(passage.userData.solidWalls, undefined);
});

test('the passage meets both buildings and clears the East Blount lanes', async () => {
  const W = await loadWorld(read);
  for (const u of [-26.25, 34.06]) for (const v of [-1.71, 0, 1.71]) {
    const { x, z } = place(v, u);
    assert.ok(W.city.parts.some(([[ring], lo, hi]) => within(ring, x, z) && lo <= 366 && hi >= 375));
  }
  for (let u = -11; u <= 11; u += .5) {
    for (const v of [-2, -1, 0, 1, 2]) {
      const { x, z } = place(v, u);
      assert.ok(Math.abs(W.surfAt(x, z) - (41.43 - Math.abs(v) / 3)) < .001);
      assert.equal(W.walkAt(x, z), W.groundAt(x, z));
      assert.ok(36.62 - W.walkAt(x, z) > 7.5);
    }
    for (const v of [-2.1, 2.1]) {
      const { x, z } = place(v, u);
      assert.equal(skywalkRoof(x, z), undefined);
    }
  }
});
