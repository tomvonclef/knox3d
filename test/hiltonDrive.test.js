import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { garageWalls } from '../src/hiltonGarage.js';
import { Geo } from '../src/common.js';
import { coveredDrive, driveWall, driveParking, driveStripes } from '../src/hiltonDrive.js';
import { driveStations, entrance, frame, hiltonApproach, hiltonWalk, point, postCount } from '../src/hiltonPlan.js';
import { roofLayout } from '../src/roofLayouts.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const canopy = new Geo(), walls = new Geo(), spans = [];
coveredDrive(canopy, W);
function elevation(i) {
  const part = W.city.parts[i], layout = roofLayout(part), ring = part[0][0];
  const vertices = [];
  for (let j = 0; j < ring.length; j += 2) vertices.push({ x: ring[j] / 10, y: ring[j + 1] / 10 });
  return vertices.filter((b, k) => {
    const a = vertices.at(k - 1), dx = b.x - a.x, dz = b.y - a.y;
    const edge = { a, b, L: Math.hypot(dx, dz), an: Math.atan2(dz, dx) };
    return driveWall(walls, layout.draw, edge, part[1] / 10 - 1.5, part[2] / 10, spans);
  }).length;
}
const counts = [141, 167, 1016, 95].map(elevation);
garageWalls(walls, spans, W.city.parts[141][1] / 10 - 1.5);
const roof = new Mesh(canopy.done()), hotel = new Mesh(walls.done());
const hit = (mesh, u, v, y, dir) => {
  const [x, z] = point(u, v);
  return new Raycaster(new Vector3(x, y, z), dir).intersectObject(mesh)[0];
};

test('Hilton replaces only the drive elevations and recesses the soffit and garage decks', () => {
  assert.deepEqual(counts, [0, 2, 13, 0]);
  const north = new Vector3(-Math.sin(frame[2]), 0, -Math.cos(frame[2]));
  const lobby = hit(hotel, -18, -13, 37, north.clone().negate());
  const room = hit(hotel, -18, -13, 45, north.clone().negate());
  assert.ok(Math.abs(lobby.distance - room.distance - 4.6) < .05);
  const deck = hit(hotel, -32, -31, 35.6, north);
  const rail = hit(hotel, -32, -31, 34, north);
  assert.ok(deck.distance - rail.distance > 1.25);
});

test('Hilton canopy follows the grade with the last bays suspended clear of the doorway', () => {
  const stations = driveStations(), rails = hiltonWalk(W);
  assert.equal(rails.length, postCount + 5);
  assert.equal(stations.length - postCount, 3);
  for (const rail of rails)
    assert.ok(FENCES.some(f => f.every((n, j) => Math.abs(rail[j] - n) < .006)));
  for (const span of hiltonApproach(W)) {
    assert.ok(DECKS.some(d => d.every((n, j) => Math.abs(span[j] - n) < .006)));
    const [x,y,z,a,b,c] = span;
    assert.ok(Math.abs((y + b) / 2 - W.groundAt((x + a) / 2, (z + c) / 2)) < .06);
  }
  for (const [i, [wall, post, y]] of stations.entries()) {
    const [x, z] = point(...post), g = W.groundAt(x, z);
    assert.ok(y - g > 2.45);
    if (i === 0) continue;
    const [a, b, h] = stations[i - 1];
    const mid = [0, 1].map(k => (wall[k] + post[k] + a[k] + b[k]) / 4);
    const top = hit(roof, ...mid, 40, new Vector3(0, -1, 0));
    const bottom = hit(roof, ...mid, 32, new Vector3(0, 1, 0));
    assert.ok(top && bottom && top.point.y > bottom.point.y && bottom.point.y > (y + h) / 2, 'bay ' + i);
  }
});

test('the hotel entrance is open under the tower up to the recessed doors', () => {
  const south = new Vector3(Math.sin(frame[2]), 0, Math.cos(frame[2]));
  const up = new Vector3(0, 1, 0);
  const door = hit(hotel, -11.7, -9, 34.1, south);
  assert.ok(Math.abs(door.distance - 4.7) < .12);
  for (const v of [-8, -6.5, -4.5]) {
    const ceiling = hit(hotel, -18, v, 37, up);
    assert.ok(Math.abs(ceiling.point.y - entrance.head) < .01);
  }
  const pier = hit(hotel, -25, -10, 38, south);
  const foot = hit(hotel, -25, -10, 34, south);
  assert.ok(foot.distance - pier.distance > 1.6);
  const [x, z, a, b] = hiltonWalk(W)[postCount + 1];
  const d = Math.abs((foot.point.x - x) * (b - z) - (foot.point.z - z) * (a - x));
  assert.ok(d / Math.hypot(a - x, b - z) < .05);
  for (const [x,z] of [[18,18], [22,14], [26,14]]) {
    assert.ok(W.cost0[W.cell(x,z)] > 0);
    assert.equal(W.walkAt(x,z), W.groundAt(x,z));
    assert.ok(W.surfAt(x,z) > 80);
  }
  assert.equal(W.cost0[W.cell(22,18)], 0);
  const end = hiltonApproach(W).at(-1);
  assert.ok(Math.hypot(end[3] - door.point.x, end[5] - door.point.z) < .5);
});

test('Hilton drive geometry has no collapsed or repeated faces', () => {
  const seen = new Set();
  for (const G of [walls, canopy]) {
    const p = new Float32Array(G.p);
    for (let j = 0; j < p.length; j += 9) {
      const vs = [0, 3, 6].map(i => new Vector3().fromArray(p, j + i));
      const key = vs.map(v => v.toArray().join()).sort().join('/');
      assert.ok(!seen.has(key), key);
      seen.add(key);
      const [a, b, c] = vs;
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 0);
    }
  }
});

test('Hilton vehicles clear the canopy and align between the painted stalls', () => {
  const spots = [[20.8, 9.2, 3.456], [14.2, 13.2, 3.456]];
  driveParking(W, spots);
  const cars = spots.filter(([x,z]) => !W.parkingArtifact(x,z) && !W.inTraffic(x,z));
  assert.equal(cars.length, 4);
  const lines = driveStripes();
  for (let i = 0; i < 4; i++) {
    const [x,z] = [0,1].map(k => (lines[i][k] + lines[i][k+2] + lines[i+1][k] + lines[i+1][k+2]) / 4);
    assert.ok(cars.some(([a,b]) => Math.hypot(a - x, b - z) < .01));
    for (const [a,b] of hiltonWalk(W)) assert.ok(Math.hypot(a - x, b - z) > 3.25);
  }
});


test('Hilton visibility spans stay behind opaque surfaces at both jambs', () => {
  assert.ok(spans.length > 10);
  for (const [x,z,a,b,low,high] of spans) {
    const normal = new Vector3(b - z, 0, x - a).normalize();
    for (const t of [0, .4, 1]) for (const y of [low, (low + high) / 2, high]) {
      const eye = new Vector3(x + (a - x) * t, y, z + (b - z) * t).addScaledVector(normal, 2);
      const wall = new Raycaster(eye, normal.clone().negate()).intersectObject(hotel)[0];
      assert.ok(wall && wall.distance < 2.001);
    }
  }
});

test('Clinch has two recessed vehicle lanes and closed side returns', () => {
  const south = new Vector3(Math.sin(frame[2]), 0, Math.cos(frame[2]));
  const along = new Vector3(Math.cos(frame[2]), 0, -Math.sin(frame[2]));
  for (const u of [34, 40]) {
    const back = hit(hotel, u, -73, 32.7, south);
    assert.ok(Math.abs(back.distance - 7.41) < .02);
  }
  const west = hit(hotel, 34, -67, 32.7, along.clone().negate());
  const east = hit(hotel, 40, -67, 32.7, along);
  assert.ok(Math.abs(west.distance - 2.66) < .02);
  assert.ok(Math.abs(east.distance - 3.14) < .02);
  // The same height meets solid concrete away from the portal and in
  // the uphill service yard, where the lowest deck is below grade.
  assert.ok(hit(hotel, 25, -73, 32.4, south).distance < 2.45);
  assert.ok(hit(hotel, 40, -32, 32.9, south.clone().negate()).distance < 2.3);
});
