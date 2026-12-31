// The trees that pipeline/2m_tree_fill.py puts in the woods. tools/audit measures how much of the canopy they cover.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { Scene } from 'three';
import { read } from '../src/read-node.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { loadWorld } from '../src/world.js';
import { drawnTrees } from '../tools/drawnTrees.js';

const W = await loadWorld(read), tiles = [], list = drawnTrees(W, new Scene(), tiles), fill = list.filter(t => t.fill);
const triangles = m => (m.geometry?.index?.count ?? 0) / 3 * (m.count ?? 0);

test('the woods stay within their budget', async () => {
  assert.ok(fill.length > 600, `${fill.length} trees fill the woods`);
  assert.ok(list.length <= 5600, `${list.length} trees`);
  assert.ok(tiles.length <= 140, `${tiles.length} groups to draw`);
  assert.ok((await read('data/trees.dat')).byteLength < 52000);
  // The near trees within 340 m and the far form of all others, from the worst place to stand
  const all = tiles.map(t => [t.x, t.z, triangles(t.hi), triangles(t.lo)]); let worst = 0;
  for (let x = -960; x <= 960; x += 64) for (let z = -960; z <= 960; z += 64) {
    let n = 0;
    for (const [a, b, near, far] of all) n += Math.hypot(a - x, b - z) < 340 ? near : far;
    worst = Math.max(worst, n);
  }
  assert.ok(worst <= 850000, `${worst} triangles`);
});

test('the surveyed trees keep their places and numbers', () => {
  // The look of the whole city follows these numbers. Add new trees at the end of the file.
  const { x, z } = W.trees;
  assert.equal(W.nMapped, 4131);
  assert.equal(createHash('sha256').update(new Int16Array([...x.slice(0, W.nMapped), ...z.slice(0, W.nMapped)])).digest('hex').slice(0, 16), '03869a54af4a6f30');
  assert.equal(new Set(fill.map(t => t.id)).size, fill.length);
  assert.ok(Math.min(...fill.map(t => t.id)) > Math.max(...list.filter(t => !t.fill && t.id !== undefined).map(t => t.id)));
});

test('the new trees stand on open ground, clear of roads, roofs, bridges, water and lamps', () => {
  const roads = roadIndex(W), lamps = lampPlan(W, roads).flatMap(([x, , z, a, k]) => k === 2 ? [[x, z], [x + 2.8 * Math.sin(a), z + 2.8 * Math.cos(a)]] : [[x, z]]); // posts, and the heads that roadway masts hold out
  for (const t of fill) {
    const at = `${t.x}, ${t.z}`;
    assert.ok(Math.abs(t.x) < 1016 && Math.abs(t.z) < 1016 && t.y > .15, at);
    assert.ok(roads.edge(t.x, t.z) > 0 && !W.inTraffic(t.x, t.z), `${at} is on a road`);
    assert.ok(Math.abs(W.walkAt(t.x, t.z) - t.y) < .1, `${at} is on or under something`);
    assert.equal(W.cover(t.x, t.z), null, `${at} is on a cover`);
    assert.ok(t.h > 2.5 && t.h <= 34 && t.crown / 2 <= .71 * t.h, `${at}: ${t.h} m high, ${t.crown} m wide`);
    for (const [x, z] of lamps) assert.ok(Math.hypot(x - t.x, z - t.z) > t.crown * .6 - .5, `${at} hides the lamp at ${x}, ${z}`);
  }
});

test('the new trees keep away from those planted by hand', () => {
  const hand = list.filter(t => t.id === undefined);
  assert.ok(hand.length > 200);
  for (const t of fill) for (const q of hand) assert.ok(Math.hypot(q.x - t.x, q.z - t.z) > q.crown / 2 + 5.2, `${t.x}, ${t.z} is close to ${q.x}, ${q.z}`);
});

test('a tree measured on a power line has the height of its own crown', () => {
  // Neyland Drive: these stood 28 to 34 m tall, as high as the wires above them.
  const row = list.filter(t => Math.hypot(t.x - 329, t.z - 349) < 25 && !t.fill);
  assert.ok(row.length > 1);
  for (const t of row) assert.ok(t.h < 24, `${t.x}, ${t.z}: ${t.h} m`);
});
