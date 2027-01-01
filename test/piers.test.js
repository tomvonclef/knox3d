// Bridge piers that stand in a street. See tools/piers.js.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import { drawnCity } from '../tools/holes.js';
import { inStreets, isKnown } from '../tools/piers.js';

const known = Object.values(JSON.parse(readFileSync(new URL('./piers.json', import.meta.url)))).flat();

test('no bridge pier stands in a street', async () => {
  const { W, solid } = await drawnCity(), found = inStreets({ W, solid });
  const show = l => l.map(({ x, z }) => `${x.toFixed(1)}, ${z.toFixed(1)}`);
  assert.deepEqual(show(found.filter(p => !isKnown(p, known))), [], 'move these: see node tools/piers.mjs');
  assert.deepEqual(known.filter(k => !found.some(p => isKnown(p, [k]))), [], 'these are fixed: take them out of test/piers.json');

  // A leg in Grand Avenue, where one used to stand under Western Avenue
  const x = -546.1, z = -232.4, leg = new T.Mesh(new T.BoxGeometry(1.4, 12, 1.4).translate(x, W.groundAt(x, z) + 5, z));
  const [hit, ...more] = inStreets({ W, solid: [leg] });
  assert.ok(hit && !more.length && Math.hypot(hit.x - x, hit.z - z) < .1);
});
