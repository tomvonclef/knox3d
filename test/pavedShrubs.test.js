// Shrubs on the banks around World's Fair Park stand in soil. See pipeline/2n_shrubs.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { pavedShrubs } from '../pipeline/2n_shrubs.mjs';
import { PAVED } from '../src/pavedShrubs.js';

test('no shrub stands on a path, a sidewalk or a parking lot', async () => {
  const left = (await pavedShrubs()).map(([x, z]) => `${Math.round(x)},${Math.round(z)}`).filter(k => !PAVED.has(k));
  assert.deepEqual(left, [], 'run node pipeline/2n_shrubs.mjs');
});
