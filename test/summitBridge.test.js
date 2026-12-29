import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { summitDeck, summitSpan, summitWalk } from '../src/summitBridge.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { onDeck } from '../tools/deckPaint.js';

const W = await loadWorld(read);
const g = new Geo(), road = [];
summitDeck(W, g, (...vertices) => road.push(...vertices.flatMap(([p]) => p)));
const length = Math.hypot(86.6, 37.6);
const point = (u, v) => [351.1 + (86.6 * u + 37.6 * v) / length, -699.5 + (86.6 * v - 37.6 * u) / length];

// Vertical ray through the actual triangles, including the sloped underside.
function hits(mesh, x, z) {
  const ys = [];
  for (let i = 0; i < mesh.length; i += 9) {
    const a = mesh[i], b = mesh[i + 2], u = mesh[i + 3] - a, v = mesh[i + 5] - b;
    const p = mesh[i + 6] - a, q = mesh[i + 8] - b, d = u * q - v * p;
    if (Math.abs(d) < 1e-8) continue;
    const s = ((x - a) * q - (z - b) * p) / d, t = ((z - b) * u - (x - a) * v) / d;
    if (s >= -1e-6 && t >= -1e-6 && s + t <= 1.000001) ys.push(mesh[i + 1] * (1 - s - t) + mesh[i + 4] * s + mesh[i + 7] * t);
  }
  return ys;
}

test('Summit Hill has one crowned roadway, raised sidewalks and outer parapets', () => {
  assert.equal(W.city.decks.filter(summitSpan).length, 4);
  for (const [u, crest] of [[20, 29.70], [40, 31.10], [60, 32.31], [80, 33.39]]) {
    for (const [v, offset] of [[-13, -.12], [-6, 0], [0, -.11], [8, -.26]]) {
      const ys = hits(road, ...point(u, v));
      assert.ok(ys.length && Math.max(...ys) - Math.min(...ys) < 1e-5);
      assert.ok(Math.abs(ys[0] - crest - offset) < .04);
    }
    for (const [v, outside] of [[-15.5, -16.8], [10, 11.2]]) {
      const walk = Math.max(...hits(g.p, ...point(u, v)));
      const rail = Math.max(...hits(g.p, ...point(u, outside)));
      assert.ok(Math.abs(rail - walk - .81) < .05);
    }
  }
  for (const s of [2.01, 95.99]) for (const v of [-14, -8, -3, 2, 5, 8.6]) {
    const p = point(s - .5 * v, v), gap = Math.max(...hits(road, ...p)) - W.groundAt(...p);
    assert.ok(gap >= 0 && gap < .15, 'approach gap ' + gap);
  }
});

test('no piers or slab intrude into James White Parkway', () => {
  for (let z = -758; z < -694; z++) for (const x of [415.43, 376.9 - (z + 730.1) * .133]) {
    for (const offset of [-5, 0, 5]) for (const y of hits(g.p, x + offset, z)) {
      const gap = y - W.groundAt(x + offset, z);
      assert.ok(gap > 4.5, 'clearance ' + gap);
    }
  }
});

test('all Summit Hill markings sit above the shared deck and export as bridge paint', () => {
  const roads = W.city.roads.filter(summitSpan);
  assert.equal(roads.length, 2);
  const city = { roads, decks: W.city.decks, cross: [], covers: [], lines: [], bays: [], drives: [] };
  const { position, aA } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const marks = new Set(), yellow = new Set();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    if (Math.hypot(x - 397, z + 726) > 60) continue;
    const flag = aA.getW(i);
    assert.ok(onDeck(flag) && flag < 0);
    const lift = position.getY(i) - Math.max(...hits(road, x, z));
    assert.ok(lift > .02 && lift < .08, 'paint lift ' + lift);
    const v = (37.6 * (x - 351.1) + 86.6 * (z + 699.5)) / length;
    if (flag < -4.5) yellow.add(Math.round((v - aA.getX(i)) * 100));
    else if (aA.getZ(i) < .1) marks.add(Math.round((v - aA.getX(i)) * 10));
  }
  assert.deepEqual(yellow, new Set([-583, -557]));
  assert.deepEqual(marks, new Set([-93, -20, 16, 53]));
});

test('the walking strips and both railings match the raised deck', () => {
  const [decks, rails] = summitWalk(W);
  for (const [rows, world] of [[decks, DECKS], [rails, FENCES]]) {
    assert.ok(rows.length > 20);
    for (const row of rows) assert.ok(world.some(r => r.every((v, i) => Math.abs(v - row[i]) < .006)));
  }
  const p = [416.27, -740.13], y = hits(road, ...p)[0];
  assert.ok(Math.abs(W.surfAt(...p) - y) < .15);
  assert.ok(Math.abs(W.walkAt(...p) - y) < .15);
});
