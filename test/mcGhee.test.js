import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { MASSES, STEPS, TOWER, library, mcGheeWalk, place, solidWalls } from '../src/mcGhee.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = library(new Geo(), W);
const flat = (x, z) => [(x - 77.5) * .9092 - (z - 74.7) * .4163, (x - 77.5) * .4163 + (z - 74.7) * .9092];
const points = [];
for (let i = 0; i < g.p.length; i += 3) points.push([...flat(g.p[i], g.p[i + 2]), g.p[i + 1]]);

test('the library is finite, light and inside its lot', () => {
  assert.ok(g.p.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 25000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `normal ${i / 3}`);
  for (const [u, v, y] of points) assert.ok(u > -1.1 && u < 44.8 && v > -42.3 && v < 1.1 && y > 31.9 && y < 50.6, `${u}, ${v}, ${y}`);
});

test('roof, stair tower and drums stand at their surveyed heights', () => {
  const top = keep => Math.max(...points.filter(keep).map(p => p[2]));
  assert.ok(Math.abs(top(([u, v]) => u > 13 && u < 18 && v < -38.5) - 50.4) < .2, 'stair tower');
  assert.ok(Math.abs(top(([u, v]) => u > 43.6 && v > -25 && v < -19) - 47.3) < .2, 'tall drum');
  assert.ok(Math.abs(top(([u, v]) => u > 43.6 && v > -36 && v < -26) - 41.3) < .2, 'low mass');
  assert.ok(Math.abs(top(([u, v]) => u > 25 && u < 43 && v < -38.3) - 46.3) < .2, 'Church Avenue front');
});

test('no wall lets you see into the hollow building', () => {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide })), ray = new T.Raycaster();
  // from outside each wall, straight in: something has to stand in the way before the middle of the building
  const look = (from, to, y, at) => {
    const a = new T.Vector3(from[0], y, from[1]), b = new T.Vector3(to[0], y, to[1]);
    ray.set(a, b.clone().sub(a).normalize()); ray.far = a.distanceTo(b);
    assert.ok(ray.intersectObject(mesh).length, at);
  };
  for (const y of [35.6, 39.3, 42.8, 44.4, 45.5]) {
    for (let u = .15; u < 43.1; u += .13) {
      look(place(u, -46), place(u, -36.2), y, `north ${u.toFixed(2)}, ${y}`);
      look(place(u, 4), place(u, -1.4), y, `south ${u.toFixed(2)}, ${y}`);
    }
    for (let v = -38.2; v < -.1; v += .13) {
      look(place(48, v), place(41.8, v), y, `east ${v.toFixed(2)}, ${y}`);
      look(place(-4, v), place(1.4, v), y, `west ${v.toFixed(2)}, ${y}`);
    }
  }
});

test('brick masses keep their gaps', () => {
  for (const [name, list] of Object.entries(MASSES)) list.forEach(([a, b], i) => {
    assert.ok(a < b && a > .5 && b < (name === 'south' ? 43.2 : 38.4) - .5, `${name} ${i}`);
    if (i) assert.ok(a - list[i - 1][1] >= 1, `${name} ${i}`);
  });
});

test('a walker climbs from the sidewalk to the doors, and walls stop them elsewhere', () => {
  const [decks, walls] = mcGheeWalk(), near = (list, row) => list.some(q => q.every((n, i) => Math.abs(n - row[i]) < .006));
  for (const row of decks) assert.ok(near(DECKS, row));
  for (const row of walls) assert.ok(near(FENCES, row));
  const [[x, y, z, , top]] = decks;
  assert.ok(Math.abs(W.groundAt(x, z) - y) < .15, `first step ${y - W.groundAt(x, z)} m off the sidewalk`);
  assert.ok(Math.abs(top - y - STEPS.count * STEPS.rise) < 1e-6);
  const crosses = (a, b) => walls.some(w => {
    const c = [w[0], w[1]], d = [w[2], w[3]], s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0;
  });
  const u = 43.2 - (STEPS.x[0] + STEPS.x[1]) / 2;
  assert.ok(!crosses(place(u, -43), place(u, -38.6)), 'steps are open');
  assert.ok(crosses(place(u, -38.6), place(u, -36)), 'doors');
  assert.ok(crosses(place((TOWER.u[0] + TOWER.u[1]) / 2, -43), place(15.4, -38)), 'stair tower');
  assert.ok(crosses(place(47, -31), place(43.5, -31)), 'brick on Walnut Street');
});

test('hidden-wall spans lie inside the glass', () => {
  for (const [x, z, a, b, lo, hi] of solidWalls) {
    for (const [u, v] of [flat(x, z), flat(a, b)]) assert.ok(u > .9 && u < 42 && v > -37 && v < -.9);
    assert.ok(lo < hi && hi < 46.1);
  }
});
