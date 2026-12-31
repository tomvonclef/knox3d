import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Mesh, Raycaster, Vector3 } from 'three';
import { stationRoofUnits } from '../src/civic.js';
import { Geo } from '../src/common.js';

test('L&N plant clears the parapets and seats on both office roof pitches', () => {
  const g = new Geo();
  stationRoofUnits(g);
  const { attributes: { position }, userData: { roofUnits } } = g.done();
  const slab = new Geo();
  slab.box(-15.39, 36.09, 1.17, 19.86, .14, 14.28, .05).box(3.29, 36.11, 23.16, 9.5, .14, 31.2, 0, 0, .074);
  const roof = new Mesh(slab.done()), down = new Vector3(0, -1, 0), boxes = [];
  for (const { start, count } of roofUnits) {
    const b = new Box3().setFromArray(position.array.subarray(3 * start, 3 * (start + count)));
    assert.ok(b.max.y > 36.42 && b.max.y < 37.46);
    if (b.min.x < 0) assert.ok(b.min.x > -25.08 && b.max.x < -5.96 && b.min.z > -5.6 && b.max.z < 8);
    else assert.ok(b.min.x > -1.35 && b.max.x < 7.8 && b.min.z > 7.96 && b.max.z < 38.5);
    assert.ok(!boxes.some(prev => b.intersectsBox(prev)));
    boxes.push(b);

    const feet = new Set();
    for (let i = start; i < start + count; i++) {
      const { x, y, z } = new Vector3().fromBufferAttribute(position, i);
      if (y > b.max.y - .1) continue;
      const [hit] = new Raycaster(new Vector3(x, 40, z), down).intersectObject(roof);
      assert.ok(hit && Math.abs(hit.point.y - y - .025) < .001);
      feet.add([x, z].join());
    }
    assert.equal(feet.size, 4);
  }
  assert.equal(boxes.filter(b => b.max.x < 0).length, 17);
  assert.equal(boxes.filter(b => b.min.x > 0).length, 22);
  assert.equal(boxes.filter(b => b.min.x > -8.1 && b.max.x < -6).length, 5);
});
