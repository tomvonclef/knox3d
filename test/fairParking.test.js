import sharp from 'sharp';
import { depotParking } from '../src/depotParking.js';
import { vineParking } from '../src/vineParking.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { fairParking } from '../src/fairParking.js';
import { hillParking } from '../src/hillParking.js';

const data = async name => JSON.parse(gunzipSync(await read('data/' + name + '.dat')));
const { lots, roads } = await data('city'), { rows, cars, omit } = await data('cars');
const lines = fairParking();

function inside(x, z, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i] / 10, b = ring[i + 1] / 10, u = ring[j] / 10, v = ring[j + 1] / 10;
    if ((b > z) !== (v > z) && x < a + (u - a) * (z - b) / (v - b)) hit = !hit;
  }
  return hit;
}

function nearest(x, z, lines) {
  return Math.min(...lines.map(([a, b, u, v]) => {
    const dx = u - a, dz = v - b;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - a - t * dx, z - b - t * dz);
  }));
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
    const distance = nearest(x, z, lines);
    assert.ok(distance > .9 && distance < 2, [x, z, distance].join());
    count++;
  }
  assert.ok(count >= 40);
});

test('West Hill dividers stay on the lot and leave the entry aisle open', () => {
  const lot = lots.find(r => inside(-144.2, 436.4, r));
  assert.ok(lot && inside(-135.6, 432.5, lot));
  for (const [a, b] of [[-1442, 4364], [-1356, 4325]]) {
    assert.ok(rows.some((x, i) => i % 4 === 0 && x === a && rows[i + 1] === b));
  }
  const lines = hillParking();
  assert.equal(new Set(lines.map(q => q.join())).size, lines.length);
  assert.equal(new Set(lines.filter(([x, z, u, v]) => z === v && x > u).map(q => q[1])).size, 9);
  assert.equal(new Set(lines.filter(([x, z, u, v]) => z === v && x < u).map(q => q[1])).size, 9);
  for (const [x, z, u, v] of lines) {
    for (let i = 0; i <= 50; i++) {
      const a = x + (u - x) * i / 50, b = z + (v - z) * i / 50;
      assert.ok(inside(a, b, lot));
      if (b > 432 && b < 449) assert.ok(Math.abs(a + 150.35 - .45 * (b - 434)) > 1.8);
    }
  }
  for (let i = 0; i < 6; i++) {
    assert.ok(nearest(-152.65 + 1.4 * i, 434.05 + 3.225 * i, lines) < .1);
  }
  const omitted = new Set(omit.map(p => p.join()));
  let count = 0;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10;
    if (x < -160 || x > -126 || z < 416 || z > 456) continue;
    if (omitted.has([cars[i], cars[i + 1]].join())) continue;
    assert.ok(nearest(x, z, lines) >= .89);
    count++;
  }
  assert.equal(count, 7);
});

test('West Vine leaves both parked rows and the aisle clear', () => {
  const [axis, width] = roads.find(([p]) => p[0] === -1098 && p[1] === -4929);
  const aisle = [];
  for (let i = 2; i + 3 < axis.length; i += 2)
    aisle.push(axis.slice(i, i+4).map(x => x/10));
  const lines = vineParking(), omitted = new Set(omit.map(p => p.join()));
  assert.equal(new Set(lines.map(q => q.join())).size, lines.length);
  for (const [x,z,u,v] of lines) {
    assert.ok(Math.hypot(x-u,z-v) <= .73);
    for (const [a,b] of [[x,z],[u,v]]) {
      assert.ok(nearest(a,b,aisle) > width/20 + .05, [a,b,nearest(a,b,aisle)].join());
    }
  }
  let count = 0;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i]/10, z = cars[i+1]/10;
    if (x <= -125 || x >= -10 || Math.abs(z+538.6+.42*(x+62.4)) >= 13) continue;
    if (omitted.has([cars[i],cars[i+1]].join())) continue;
    const gap = nearest(x,z,lines);
    assert.ok(gap > 1 && gap < 1.4, [x,z,gap].join());
    count++;
  }
  assert.equal(count,6);
});

test('West Depot preserves the eastern row and keeps the measured bays clear of the drives', async () => {
  const lot = lots.find(r => inside(-235, -725, r)), lines = depotParking();
  assert.ok(lot && inside(-173.2, -723.3, lot));
  assert.equal(rows.filter((x, i) => i % 4 === 0 && x === -1732 && rows[i + 1] === -7233).length, 1);
  assert.equal(lines.length, 55);
  assert.equal(new Set(lines.map(q => q.join())).size, lines.length);
  // On the rail side the mapped ring stops short of the visible
  // parking surface. Check the same lot channel the shader samples.
  const pavement = await sharp(Buffer.from(await read('data/land.webp')))
    .extract({ left: 1488, top: 536, width: 180, height: 120 }).extractChannel(1).raw().toBuffer();
  const [axis, width] = roads.find(([p]) => p[0] === -2321 && p[1] === -7485);
  const aisle = [axis.map(v => v/10)];
  for (const [a, b, u, v] of lines) {
    assert.ok(Math.hypot(u-a, v-b) < 4.6);
    for (let i = 0; i <= 20; i++) {
      const x = a + (u-a)*i/20, z = b + (v-b)*i/20;
      assert.ok(pavement[Math.floor((z+756)*2)*180 + Math.floor((x+280)*2)] > 128, [x,z].join());
      assert.ok(nearest(x,z,aisle) > width/20 + 1);
    }
  }
  // Stripe centers in the October flight and cars in the retained rows.
  for (const [x,z] of [[-262,-738.5],[-224.4,-735.4],[-263,-726.3],[-261,-714.8],[-214,-706.1]])
    assert.ok(nearest(x,z,lines) < .18);
  for (const [x,z] of [[-243.2,-736.8],[-240.8,-736.2],[-206.2,-734.8],[-242.8,-723.8],[-242.8,-715.2]])
    assert.ok(nearest(x,z,lines) > 1);
});
