import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { clusters, gaps, isKnown, onMap } from '../tools/holes.js';

const mesh = positions => new T.Mesh(
  new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(positions, 3)),
  new T.MeshBasicMaterial(),
);
const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];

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

test('gaps matches opposing lips across 4 m spatial bucket boundaries and ignores tiny steps', () => {
  // Split exactly on x = 4 (a 4 m bucket boundary), spanning z = 0..4
  const makeStep = drop => mesh([
    ...quad([0, 0, 0], [0, 0, 4], [4, 0, 4], [4, 0, 0]),
    ...quad([4, -drop, 0], [4, -drop, 4], [8, -drop, 4], [8, -drop, 0]),
  ]);
  const inside = (a, b) => Math.abs(a[0] - 4) < 0.05 && Math.abs(b[0] - 4) < 0.05;

  // Tiny step below STEP (0.03 m) is ignored
  assert.deepEqual(gaps([makeStep(0.02)], [], { inside }), []);

  // Real step across the x = 4 bucket boundary is detected with exact height
  const found = gaps([makeStep(3)], [], { inside });
  assert.ok(found.length >= 1);
  assert.ok(found.every(g => g.high === 3 && Math.abs(g.at[0] - 4) < 0.1));

  // Unopposed open edge falls back to 1 m depth
  const cliff = mesh(quad([0, 0, 0], [0, 0, 2], [4, 0, 2], [4, 0, 0]));
  const open = gaps([cliff], [], { inside });
  assert.equal(open.length, 1);
  assert.equal(open[0].high, 1);
});
