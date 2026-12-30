// Run after the Infinity bundle. Keep the viewer and Three.js out of the
// preview by baking its actual planting layout and shared prototypes here.
import { writeFile } from 'node:fs/promises';
import { treeShapes } from '../../src/trees.js';
import { open } from '../../tools/browser.mjs';
import { BLOCKS } from '../../tools/city/blocks.mjs';
import { cityIndex } from './city.js';

const save = (name, data) => writeFile('out/block-streaming-infinity/' + name, data);
const { b, url, close } = await open(5398);
let plants;
try {
  const page = await b.newPage({ viewport: { width: 64, height: 64 } });
  await page.goto(url + '?view=78,62,-196,78,52,-250&q=high');
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 360000 });
  const { atlas, rows } = await page.evaluate(() => {
    // The distance switch also stores ordinary street furniture, without a kind.
    const trees = window.city.trees.filter(t => t.kind !== undefined), rows = [];
    for (const { kind, hi } of trees) {
      // count excludes rejected candidates still in the allocation.
      for (let i = 0; i < hi.count; i++) rows.push([
        kind, ...hi.instanceMatrix.array.subarray(i * 16, i * 16 + 16),
        ...hi.instanceColor.array.subarray(i * 3, i * 3 + 3), 1,
      ]);
    }
    return { rows, atlas: trees[0].hi.material.map.image.toDataURL() };
  });
  await save('leaves.png', Buffer.from(atlas.split(',')[1], 'base64'));
  plants = rows;
} finally {
  await close();
}

// Reuse the viewer's far crowns for the aerial camera. Keep its full shrubs,
// which are small enough to vanish with just six sprays.
const { hi, lo } = treeShapes();
lo[4] = hi[4];
const shapes = lo.map(({ attributes: { position, normal, uv, aLeaf }, index }) => {
  // Same crown shading and tint as the GLB exporter, without palette buckets.
  const colors = [], wood = [], leaves = [];
  for (let i = 0; i < position.count; i++) {
    const f = Math.max(0, Math.min(1, (position.getY(i) - .3) / .65));
    const h = aLeaf.getX(i) * (.62 + .48 * f * f * (3 - 2 * f)) * 1.75, t = aLeaf.getY(i);
    colors.push(h * (.72 + .5 * t), h * (1.02 + .04 * t), h * (.8 - .08 * t), 1);
  }
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
    // Lite's procedural fronts are clockwise. Leaves draw both sides.
    (aLeaf.getX(a) < .05 ? wood : leaves).push(a, c, b);
  }
  return { positions: [...position.array], normals: [...normal.array], uv: [...uv.array], colors, wood, leaves };
});

const city = cityIndex(BLOCKS);
const blocks = Object.fromEntries(BLOCKS.map(({ id }) => [id, shapes.map(() => [])]));
for (const [kind, ...row] of plants) {
  const tile = city.at(row[12], row[14]);
  if (tile) blocks[tile.id][kind].push(row);
}
const counts = {};
let total = 0;
for (const [id, groups] of Object.entries(blocks)) {
  counts[id] = groups.map(group => group.length);
  const data = [];
  for (const group of groups) {
    for (const row of group) data.push(...row.slice(0, 16));
    for (const row of group) data.push(...row.slice(16));
    total += group.length;
  }
  await save('plants-' + id + '.bin', new Float32Array(data));
}
await save('vegetation.json', JSON.stringify({ shapes, counts }));
console.log('Prepared', total, 'trees and shrubs in', BLOCKS.length, 'blocks');
