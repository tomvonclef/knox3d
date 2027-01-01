// Bridge piers that stand in the way. See tools/piers.js and src/piers.js.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import { drawnCity } from '../tools/holes.js';
import { pierPoint } from '../src/piers.js';
import { inTheWay, isKnown } from '../tools/piers.js';

const known = Object.values(JSON.parse(readFileSync(new URL('./piers.json', import.meta.url)))).flat();

test('no bridge pier stands in a street, on a track or on a service road', async () => {
  const { W, solid } = await drawnCity(), found = inTheWay({ W, solid });
  const show = l => l.map(({ on, x, z }) => `${on}: ${x.toFixed(1)}, ${z.toFixed(1)}`);
  assert.deepEqual(show(found.filter(p => !isKnown(p, known))), [], 'move these: see node tools/piers.mjs');
  assert.deepEqual(known.filter(k => !found.some(p => isKnown(p, [k]))), [], 'these are fixed: take them out of test/piers.json');

  // Legs where there used to be some: in Grand Avenue, and on a track under
  // North Gay Street
  for (const [on, x, z] of [['street', -546.1, -232.4], ['track', -47.1, -720.8]]) {
    const leg = new T.Mesh(new T.BoxGeometry(1.4, 12, 1.4).translate(x, W.groundAt(x, z) + 5, z));
    const [hit, ...more] = inTheWay({ W, solid: [leg] });
    assert.ok(hit?.on === on && !more.length && Math.hypot(hit.x - x, hit.z - z) < .1);
  }
  // A wall 20 m long with a track between its end and its middle
  const wall = new T.Mesh(new T.BoxGeometry(20, 12, .2).translate(-523, W.groundAt(-523, -434) + 5, -434));
  assert.ok(inTheWay({ W, solid: [wall] }).some(({ on }) => on === 'track'));
});

test('a pier moves to the nearest point of its bridge with free ground', () => {
  const deck = { w: 5, side: Array(9).fill([0, 1]) }, foot = k => ({ x: k * 6, z: 0, tall: false });
  assert.equal(pierPoint(deck, 4, foot, () => true), 4);
  // A track or street 3 m to either side of the point
  assert.equal(pierPoint(deck, 4, foot, x => Math.abs(x - 24) > 3), 5);
  assert.equal(pierPoint(deck, 4, foot, x => Math.abs(x - 27) > 6), 3);
  // One leg in the way is enough.
  assert.equal(pierPoint(deck, 4, foot, (x, z) => Math.abs(x - 24) > 3 || z < 0), 5);
  // A wall is wider than two legs.
  const street = (x, z) => Math.abs(x - 24) > 3 || z < 4;
  assert.equal(pierPoint(deck, 4, foot, street), 4);
  assert.equal(pierPoint(deck, 4, k => ({ ...foot(k), tall: true }), street), 5);
  // With nowhere to go, it stays.
  assert.equal(pierPoint(deck, 4, foot, () => false), 4);
});
