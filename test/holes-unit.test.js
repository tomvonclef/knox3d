import assert from 'node:assert/strict';
import test from 'node:test';
import { clusters, isKnown, onMap } from '../tools/holes.js';

test('clusters merges nearby views keeping the clearest representative and max depth', () => {
  const grouped = clusters([
    { at: [10, 1, 20], from: [8, 2, 18], points: 5, deep: 1.2 },
    { at: [12, 1, 22], from: [9, 2, 19], points: 14, deep: 0.9 },
    { at: [50, 1, 20], from: [48, 2, 18], points: 7, deep: 2.4 },
  ]);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].points, 14);
  assert.equal(grouped[0].views, 2);
  assert.equal(grouped[0].deep, 1.2);
  assert.equal(grouped[1].points, 7);
  assert.equal(grouped[1].views, 1);
});

test('isKnown checks 3D proximity within reach and onMap checks the detailed map edge', () => {
  const known = [[10, 2, 30]];
  assert.equal(isKnown([15, 2, 35], known, 12), true);
  assert.equal(isKnown([25, 2, 30], known, 12), false);
  assert.equal(onMap([1024, 0, -1024], [1032, 0, 0]), true);
  assert.equal(onMap([1033, 0, 0], [0, 0, 0]), false);
});
