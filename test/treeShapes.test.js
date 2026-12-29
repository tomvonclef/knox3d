import assert from 'node:assert/strict';
import test from 'node:test';
import { treeShapes } from '../src/trees.js';
import { QUALITY } from '../src/view.js';

function foliageVertices(shape) {
  const leaf = shape.getAttribute('aLeaf');
  let count = 0;
  for (let i = 0; i < leaf.count; i++) if (leaf.getX(i) > .05) count++;
  return count;
}

test('treeShapes defaults to high foliage density and respects a lower setting', () => {
  const defaults = treeShapes().hi.map(foliageVertices);
  assert.ok(defaults.every(count => count > 0));
  assert.deepEqual(defaults, treeShapes(QUALITY.high.leaves).hi.map(foliageVertices));
  assert.ok(foliageVertices(treeShapes(QUALITY.low.leaves).hi[0]) < defaults[0]);
});

test('the pieces of a trunk meet without a gap', () => {
  // The height of every joint in each trunk. Each piece ends in a ring of
  // bark vertices there, so each vertex has a match in the other piece.
  const joints = { 0: [.022, .07, .124], 1: [.022, .07, .2046], 2: [.022, .07, .155], 3: [.06, .5], 5: [.06] };
  const { hi } = treeShapes();
  for (const [kind, heights] of Object.entries(joints)) for (const height of heights) {
    const shape = hi[kind], p = shape.getAttribute('position'), leaf = shape.getAttribute('aLeaf'), ring = [];
    for (let i = 0; i < p.count; i++) if (leaf.getX(i) === 0 && Math.abs(p.getY(i) - height) < 1e-4) ring.push([p.getX(i), p.getY(i), p.getZ(i)].map(n => n.toFixed(6)).join());
    assert.ok(ring.length >= 18, `kind ${kind} has no joint at ${height}`);
    for (const q of ring) assert.ok(ring.filter(k => k === q).length > 1, `kind ${kind} has an open joint at ${height}`);
  }
});
