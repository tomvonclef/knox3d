import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { fairParking } from '../src/fairParking.js';

const data = async name => JSON.parse(gunzipSync(await read('data/' + name + '.dat')));
const { lots } = await data('city'), { rows, cars, omit } = await data('cars');
const lines = fairParking();

function inside(x, z, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i] / 10, b = ring[i + 1] / 10, u = ring[j] / 10, v = ring[j + 1] / 10;
    if ((b > z) !== (v > z) && x < a + (u - a) * (z - b) / (v - b)) hit = !hit;
  }
  return hit;
}

test("World's Fair Park's angled parking stays inside the original lot", () => {
  assert.ok(rows.some((x, i) => i % 4 === 0 && x === -5459 && rows[i + 1] === -769));
  const lot = lots.find(r => inside(-545.9, -76.9, r));
  assert.ok(lot);
  const [spine, ...dividers] = lines;
  assert.equal(dividers.filter(([x,,u]) => x < u).length, 23);
  assert.equal(dividers.filter(([x,,u]) => x > u).length, 22);
  assert.ok(Math.hypot(spine[2] - spine[0], spine[3] - spine[1]) > 87);
  for (const [x, z, u, v] of lines) {
    for (let i = 0; i <= 100; i++) {
      assert.ok(inside(x + (u - x) * i / 100, z + (v - z) * i / 100, lot));
    }
  }
});

test('the two rows follow the parked vehicle detections without striping their centers', () => {
  const omitted = new Set(omit.map(p => p.join()));
  let count = 0;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10;
    if (z < -92.8 || z > -12.35 || Math.abs(x + 553.76 - .442 * (z + 106)) > 5.5) continue;
    if (omitted.has([cars[i], cars[i + 1]].join())) continue;
    const distance = Math.min(...lines.map(([a, b, u, v]) => {
      const dx = u - a, dz = v - b;
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - a - t * dx, z - b - t * dz);
    }));
    assert.ok(distance > .9 && distance < 2, [x, z, distance].join());
    count++;
  }
  assert.ok(count >= 40);
});
