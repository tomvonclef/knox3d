import assert from 'node:assert/strict';
import test from 'node:test';
import { ShapeUtils, Vector2 } from 'three';
import { candyFront, candyOutline } from '../src/candy.js';
import { Geo } from '../src/common.js';

test('the Candy Factory has a triangulable roof and a recessed east gallery', () => {
  const ring = candyOutline.map(p => new Vector2(...p));
  const area = Math.abs(ShapeUtils.area(ring));
  const faces = ShapeUtils.triangulateShape(ring, []);
  const triangles = faces.map(f => Math.abs(ShapeUtils.area(f.map(i => ring[i]))));
  assert.equal(faces.length, ring.length - 2);
  assert.ok(Math.abs(area - triangles.reduce((a, b) => a + b, 0)) < 1e-6);
  const front = ring[8].clone().sub(ring[1]).normalize();
  for (const i of [5, 6]) {
    const depth = Math.abs(front.cross(ring[i].clone().sub(ring[1])));
    assert.ok(depth > 2 && depth < 3);
  }
});

test('both brick wings and the recessed link have balconies on the same four levels', () => {
  const G = new Geo(), levels = [39.12, 35.31, 31.5, 27.69];
  let runs = 0;
  candyFront(G, (a, b, build) => {
    const start = G.p.length, width = Math.hypot(a[0] - b[0], a[1] - b[1]);
    assert.ok(width < 20); // these walls have their stock windows disabled
    build(width);
    for (const y of levels) {
      let deck = 0;
      for (let i = start; i < G.p.length; i += 3)
        if (G.p[i + 2] > 1.3 && Math.abs(G.p[i + 1] - y) < .001) deck++;
      assert.ok(deck >= 4);
    }
    runs++;
  });
  assert.equal(runs, 3);
  assert.ok(G.p.every(Number.isFinite));
  assert.equal(G.st.length, 1);
});
