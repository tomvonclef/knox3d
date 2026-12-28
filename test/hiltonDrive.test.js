import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { coveredDrive, driveWall, driveParking, driveStripes } from '../src/hiltonDrive.js';
import { driveStations, frame, hiltonApproach, hiltonWalk, point } from '../src/hiltonPlan.js';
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
const roof = new Mesh(canopy.done()), hotel = new Mesh(walls.done());
const hit = (mesh, u, v, y, dir) => {
  const [x, z] = point(u, v);
  return new Raycaster(new Vector3(x, y, z), dir).intersectObject(mesh)[0];
};

test('Hilton replaces only the drive elevations and recesses the soffit and garage decks', () => {
  assert.deepEqual(counts, [2, 2, 13, 0]);
  const north = new Vector3(-Math.sin(frame[2]), 0, -Math.cos(frame[2]));
  const lobby = hit(hotel, -18, -13, 37, north.clone().negate());
  const room = hit(hotel, -18, -13, 45, north.clone().negate());
  assert.ok(lobby.distance - room.distance > 1);
  const deck = hit(hotel, -32, -31, 35.6, north);
  const rail = hit(hotel, -32, -31, 34, north);
  assert.ok(deck.distance - rail.distance > 1.25);
});

test('Hilton canopy bays follow the grade, with collision segments only at the posts', () => {
  const stations = driveStations(), rails = hiltonWalk(W);
  assert.equal(rails.length, 20);
  for (const span of hiltonApproach(W)) {
    assert.ok(DECKS.some(d => d.every((n, j) => Math.abs(span[j] - n) < .006)));
    const [x,y,z,a,b,c] = span;
    assert.ok(Math.abs((y + b) / 2 - W.groundAt((x + a) / 2, (z + c) / 2)) < .06);
  }
  for (const [i, [wall, post, y]] of stations.entries()) {
    const [x, z] = point(...post), g = W.groundAt(x, z);
    assert.ok(y - g > 2.45);
    if (i < rails.length) assert.ok(FENCES.some(f => f.every((n, j) => Math.abs(rails[i][j] - n) < .006)));
    if (i === 0) continue;
    const [a, b, h] = stations[i - 1];
    const mid = [0, 1].map(k => (wall[k] + post[k] + a[k] + b[k]) / 4);
    const top = hit(roof, ...mid, 40, new Vector3(0, -1, 0));
    const bottom = hit(roof, ...mid, 32, new Vector3(0, 1, 0));
    assert.ok(top && bottom && top.point.y > bottom.point.y && bottom.point.y > (y + h) / 2, 'bay ' + i);
  }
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
