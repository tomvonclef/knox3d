import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { DECK, FLOORS, PARAPET, TERRACE, WALLS, height, place, regasSquare, regasWalk, solidWalls } from '../src/regas.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { BLOCKS } from '../tools/city/blocks.mjs';

const W = await loadWorld(read), g = regasSquare(new Geo(), W);
// the drawings' feet: along Depot Avenue, and back from it
const plan = (x, z) => { const a = x + 10.3, b = z + 901.4; return [(.78622 * a - .61795 * b + 108.75) / .3048, (-.61795 * a - .78622 * b - .75) / .3048]; };
const points = [];
for (let i = 0; i < g.p.length; i += 3) points.push([...plan(g.p[i], g.p[i + 2]), g.p[i + 1]]);
const geometry = new T.BufferGeometry();
geometry.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));

test('Regas Square is finite, light enough to stream and stays on its lot', () => {
  assert.ok(g.p.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 90000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `normal ${i / 3}`);
  for (const [u, d, y] of points) assert.ok(u > -7 && u < 359.5 && d > -14 && d < 123.5 && y > 26 && y < 60.2, `${u}, ${d}, ${y}`);
});

test('floors, parapet and corner stand at the heights in the approved drawings', () => {
  const top = keep => points.reduce((high, p) => (keep(p) ? Math.max(high, p[2]) : high), 0), near = (a, b, what) => assert.ok(Math.abs(a - b) < .15, `${what}: ${a}, not ${b}`);
  near(top(([u, d]) => u > 64 && u < 93.5 && d < -3), height(PARAPET), 'Depot Avenue parapet');
  near(top(([u, d]) => u < 12 && d < -12), height(201.6), 'corner roof');
  const [x, z] = place(175, 20), down = new T.Raycaster(new T.Vector3(x, 80, z), new T.Vector3(0, -1, 0));
  near(down.intersectObject(mesh)[0].point.y, height(FLOORS[0]), 'courtyard');
  for (const u of [138, 172, 215]) {
    const [px, pz] = place(u, 42);
    down.set(new T.Vector3(px, 80, pz), new T.Vector3(0, -1, 0));
    near(down.intersectObject(mesh)[0].point.y, height(DECK), 'roof behind the courtyard parapet');
  }
  for (let i = 1; i < 5; i++) near(height(FLOORS[i]) - height(FLOORS[i - 1]), 3.658, 'twelve feet a floor');
  assert.ok(Math.abs(W.surfAt(...place(60, 60)) - height(DECK)) < .1, 'the map has the same roof');
});

test('the front meets the pavement along the slope of Depot Avenue', () => {
  for (const [u, y] of [[0, 100.45], [355, 96.25]]) {
    const ground = W.groundAt(...place(u, -8));
    assert.ok(Math.abs(ground - height(y)) < .4, `${u}: ground ${ground}, drawn ${height(y)}`);
  }
  const foot = points.reduce((low, p) => Math.min(low, p[2]), 99);
  for (let u = 0; u <= 355; u += 15) for (const d of [-4, 121]) assert.ok(foot < W.groundAt(...place(u, d)) - .3, `gap under the wall at ${u}, ${d}`);
});

test('each wall is one run of stretches with its openings inside them', () => {
  for (const [name, { run }] of Object.entries(WALLS)) run.forEach(([kind, a, b, , openings = []], i) => {
    if (i) assert.equal(a, run[i - 1][2], `${name} ${i}`);
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    for (const q of openings) assert.ok(Math.min(...q) > lo + .5 && Math.max(...q) < hi - .5, `${name} ${kind} ${q}`);
  });
});

test('no wall lets you see into the hollow building', () => {
  const ray = new T.Raycaster();
  const look = (from, to, y) => {
    const [p, q] = [from, to].map(at => { const [x, z] = place(...at); return new T.Vector3(x, height(y), z); });
    ray.set(p, q.clone().sub(p).normalize()); ray.far = p.distanceTo(q);
    assert.ok(ray.intersectObject(mesh).length, `${from} to ${to} at ${y}`);
  };
  for (const y of [103, 126, 162, 178]) {
    const open = y < 112 ? 15 : 0; // the arcades at street level
    for (let u = 5 + open; u < 340; u += 23) look([u, -30], [u, 60], y), look([u, 150], [u, 70], y);
    for (let d = 3 + open; d < 95; d += 13) look([-30, d], [60, d], y), look([390, d], [300, d], y);
  }
});

test('the market has a level terrace up to its doors, closed by rails except at the steps', () => {
  const [decks, rails] = regasWalk(W), [terrace, steps] = decks, floor = height(99.4);
  assert.equal(terrace[1], floor); assert.equal(terrace[4], floor); assert.equal(steps[4], floor);
  const rise = floor - steps[1];
  assert.ok(rise > .4 && rise < .9, `${rise} m of steps`);
  // nothing stands across the way in, and the rails leave no other gap along the edge
  const front = rails.slice(0, 2).map(r => [plan(r[0], r[1])[0], plan(r[2], r[3])[0]]);
  assert.ok(front[0][1] < 253 && front[1][0] > 261 && front[0][0] < TERRACE.from + 1 && front[1][1] > TERRACE.to - 1);
  for (const row of [...decks.map(d => [d[0], d[2], d[3], d[5], d[1], d[6]]), ...rails]) assert.ok(DECKS.concat(FENCES).some(q => q.length > 5 && Math.hypot(q[0] - row[0], (q.length > 6 ? q[2] : q[1]) - row[1]) < .02), 'src/walk.js is current');
});

test('the streamed block keeps the lettering on the sign exact', () => {
  const { exactColors } = BLOCKS.find(b => b.id === 'b0'), area = exactColors.find(e => e.node === 'regas_square');
  let letters = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    const c = [0, 1, 2].map(k => (g.p[i + k] + g.p[i + 3 + k] + g.p[i + 6 + k]) / 3), blue = g.c[i + 2] > g.c[i] * 4 && g.c[i + 2] > .1;
    if (!blue) continue;
    letters++; assert.ok(c.every((v, k) => v > area.min[k] && v < area.max[k]), `${c}`);
  }
  assert.ok(letters > 200, `${letters} blue triangles`);
});

test('hidden-wall spans lie inside the building', () => {
  for (const [x, z, a, b, lo, hi] of solidWalls) {
    for (const [u, d] of [plan(x, z), plan(a, b)]) assert.ok(u > 10 && u < 345 && d > 8 && d < 101, `${u}, ${d}`);
    assert.ok(lo > 31 && lo < hi && hi < height(DECK));
  }
});
