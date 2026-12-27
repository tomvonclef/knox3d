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
