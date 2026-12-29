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

test('the four small Town View crowns follow the surveyed row on the east lawn', async () => {
  const data = gunzipSync(await read('data/trees.dat')), n = data.length / 11;
  const row = [], removed = [];
  for (let i = 0; i < n; i++) {
    const x = data.readInt16LE(2 * i) / 10, z = data.readInt16LE(2 * (i + n)) / 10;
    const tree = townViewTree(x, z);
    if (tree === null) removed.push([x, z]);
    else if (tree) row.push(tree);
  }
  assert.deepEqual(removed.sort(), [[740.7, -708.4], [751.2, -717.3], [755.5, -686.3]]);
  assert.equal(townViewTree(738.8, -696.3), undefined, 'retain the mature tree at the south end');
  assert.equal(row.length, 4);
  row.sort((a, b) => a[1] - b[1]);
  for (const [i, [x, z, height, radius]] of row.entries()) {
    assert.ok(Math.abs(x - 726.7 - 2.24 * i) < .5 && Math.abs(z + 734.9 - 12 * i) < .7);
    assert.ok(height > 3 && height < 7 && radius > 1 && radius < 3);
  }
});
