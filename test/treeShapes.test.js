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
  // Bark vertices, by height: each joint is shared by the piece below and the one above.
  const { hi } = treeShapes();
  for (const kind of [0, 1, 2, 3, 5]) {
    const shape = hi[kind], p = shape.getAttribute('position'), leaf = shape.getAttribute('aLeaf'), rings = new Map();
    for (let i = 0; i < p.count; i++) if (leaf.getX(i) === 0 && p.getY(i) < .19 && Math.hypot(p.getX(i), p.getZ(i)) < .05) {
      const y = p.getY(i).toFixed(5);
      if (!rings.has(y)) rings.set(y, []);
      rings.get(y).push([p.getX(i), p.getZ(i)].map(n => n.toFixed(5)).join());
    }
    let joints = 0;
    for (const at of [.022, .06, .07]) for (const [y, points] of rings) if (Math.abs(y - at) < 1e-4 && points.length > 12) {
      joints++;
      for (const q of new Set(points)) assert.ok(points.filter(k => k === q).length > 1, `kind ${kind} has an open joint at ${y}`);
    }
    assert.ok(joints > 0, `kind ${kind} has no joint to check`);
  }
});
