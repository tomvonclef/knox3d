import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { townViewTree, treeShapes } from '../src/trees.js';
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

test('Town View has four small east lawn crowns and the surveyed mature tree west of the bend', async () => {
  const data = gunzipSync(await read('data/trees.dat')), n = data.length / 11;
  const row = [], removed = [], west = [];
  for (let i = 0; i < n; i++) {
    const x = data.readInt16LE(2 * i) / 10, z = data.readInt16LE(2 * (i + n)) / 10;
    const tree = townViewTree(x, z);
    if (tree === null) removed.push([x, z]);
    else if (tree) (x > 900 ? west : row).push(tree);
  }
  assert.deepEqual(removed.sort(), [[740.7, -708.4], [751.2, -717.3], [755.5, -686.3]]);
  assert.equal(townViewTree(738.8, -696.3), undefined, 'retain the mature tree at the south end');
  assert.deepEqual(west, [[974.6, -720.3, 14.2, 7]]);
  assert.equal(row.length, 4);
  row.sort((a, b) => a[1] - b[1]);
  for (const [i, [x, z, height, radius]] of row.entries()) {
    assert.ok(Math.abs(x - 726.7 - 2.24 * i) < .5 && Math.abs(z + 734.9 - 12 * i) < .7);
    assert.ok(height > 3 && height < 7 && radius > 1 && radius < 3);
  }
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
