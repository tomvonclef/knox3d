import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { sidewalk } from '../src/curbs.js';
import { besideDriveway, drawDriveways, KIND, openings, readDriveways } from '../src/driveways.js';

const W = await loadWorld(read), drives = readDriveways(W.city);
const near = (x, z) => drives.find(d => Math.hypot(d.x - x, d.z - z) < 1);

test('every driveway leaves a street by a sensible opening', () => {
  assert.ok(drives.length > 400 && drives.length < 450, drives.length);
  for (const d of drives) {
    const at = `${d.x}, ${d.z}`, road = W.city.roads[d.road];
    assert.ok(road && road[2] <= 4 && !road[4], `${at} is on a street`);
    assert.ok(Object.values(KIND).includes(d.kind), at);
    assert.ok(Math.abs(Math.hypot(d.nx, d.nz) - 1) < 1e-6, at);
    assert.ok(d.width >= 2 && d.width <= 40, `${at} is ${d.width} m wide`);
    assert.ok(d.depth >= 1.2 && d.depth <= 3, at);
    assert.ok(d.tone.every(v => v > 0 && v < 1), at);
  }
});

test('driveways do not overlap along a curb', () => {
  for (const a of drives) for (const b of drives) {
    if (a === b || a.nx * b.nx + a.nz * b.nz < .9) continue;
    const u = (b.z - a.z) * a.nx - (b.x - a.x) * a.nz, o = (b.x - a.x) * a.nx + (b.z - a.z) * a.nz;
    if (Math.abs(o) < 2) assert.ok(Math.abs(u) > (a.width + b.width) / 2 - .5, `${a.x}, ${a.z} and ${b.x}, ${b.z}`);
  }
});

test('the paint carries each driveway on the ground', () => {
  const points = [];
  drawDriveways(W.city, (x, y, z, a, b, c) => points.push([x, y, z, ...a, ...b, ...c]), W.groundAt);
  assert.ok(points.length > drives.length * 6 && points.length % 3 === 0);
  assert.ok(points.length < 26000, `${points.length} vertices`);
  for (const p of points) {
    assert.ok(p.length === 15 && p.every(Number.isFinite));
    assert.ok(Math.abs(p[1] - W.groundAt(p[0], p[2]) - .05) < 1e-6);
  }
});

test('nobody parks across a driveway, and posts stand beside it', () => {
  const gaps = openings(W.city);
  for (const d of drives) {
    assert.ok(gaps.get(d.road).some(g => g.to - g.from > d.width && Math.abs(g.side) === 1));
    const x = d.x + d.nx * .9, z = d.z + d.nz * .9;
    assert.ok(W.inTraffic(x, z), `${d.x}, ${d.z}`);
    const [a, b] = besideDriveway(W.driveway, x, z);
    assert.ok(Math.hypot(a - x, b - z) > d.width / 2, `${d.x}, ${d.z}`);
  }
  assert.deepEqual(besideDriveway(W.driveway, 78, -326), [78, -326]);
  assert.deepEqual(besideDriveway(undefined, 1, 2), [1, 2]);
});

test('known entrances have the right surface', () => {
  assert.equal(near(-666, 353.1).kind, KIND.apron);
  assert.equal(near(-139.5, 726.3).kind, KIND.mouth);
  assert.equal(near(-514.8, -717.7).kind, KIND.end);
});

test('the west lot on Clark opens between the two grass verges', () => {
  const d = near(-967.6, -602.1);
  assert.equal(W.city.roads[d.road][3], 'Clark Street Northwest');
  assert.equal(d.kind, KIND.mouth);
  assert.ok(d.nx < 0 && d.nz < 0);
  // A meter behind the curb, the full entrance should be clear of posts.
  for (const u of [-3, 0, 3, 5, -5]) {
    const x = d.x + d.nx - u * d.nz, z = d.z + d.nz + u * d.nx;
    assert.equal(!!W.driveway(x, z), Math.abs(u) < 4);
  }
});

test('the Blackstock field entrance spans the walk without a second strip behind it', () => {
  const d = near(-947.9, -242.23);
  assert.equal(W.city.roads[d.road][3], 'Blackstock Avenue Southwest');
  assert.equal(d.kind, KIND.apron);
  assert.ok(d.depth > 2.8 && d.depth < 3);
  for (const u of [-7.5, 0, 7.5]) {
    const x = d.x - d.nz * u, z = d.z + d.nx * u;
    assert.ok(sidewalk(x - .2*d.nx, z - .2*d.nz) < 0);
    assert.ok(sidewalk(x + .2*d.nx, z + .2*d.nz) > 0);
    for (const t of [.1, 1.5, 2.8]) {
      const a = x + t*d.nx, b = z + t*d.nz;
      assert.ok(W.driveway(a, b) && W.inTraffic(a, b));
      assert.equal(W.walkAt(a, b), W.groundAt(a, b));
    }
  }
  const drives = W.city.drives.filter(([x, z]) => x === -9483 && z === -2410);
  const depths = [];
  drawDriveways({ ...W.city, drives }, (x, y, z, a) => depths.push(a[1]), W.groundAt);
  const back = Math.max(...depths);
  assert.ok(back >= d.depth && back <= 3);
});

test('the old brick walk at Kendrick Place has its measured curb', () => {
  // Locust: u meters west of the middle of the mapped street, s along it
  const locust = (s, u) => sidewalk(-123.9 + .433 * s - .902 * u, -231.3 + .902 * s + .433 * u);
  for (const s of [90, 95, 100]) { assert.ok(locust(s, 4) > .5); assert.ok(locust(s, 2.4) < 0); }
  // Union: u meters south of its middle
  const union = (s, u) => sidewalk(-150.7 + .911 * s + .412 * u, -135.1 - .412 * s + .911 * u);
  for (const s of [20, 32, 44, 52]) { assert.ok(union(s, 5.9) > .3); assert.ok(union(s, 4.2) < 0); }
  assert.ok(W.inTraffic(-85.8, -141.8), 'a strip of sun on the walk is not a car');
});

test('the Hilton entrance interrupts the Clinch parking lane across both portals', () => {
  const d = near(45, -68.7);
  assert.equal(W.city.roads[d.road][3], 'Clinch Avenue');
  const gap = openings(W.city).get(d.road).find(o => o.side === -1 && o.to - o.from >= 11.4);
  assert.ok(gap);
  for (const u of [-5, 0, 5]) {
    const x = d.x + u * d.nz, z = d.z - u * d.nx;
    assert.ok(W.driveway(x, z));
  }
});
