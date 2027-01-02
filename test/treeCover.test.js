// The trees that pipeline/2m_tree_fill.py puts in the woods. tools/audit measures how much of the canopy they cover.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { Scene } from 'three';
import { read } from '../src/read-node.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { treeShapes } from '../src/trees.js';
import { QUALITY } from '../src/view.js';
import { loadWorld } from '../src/world.js';
import { drawnTrees } from '../tools/drawnTrees.js';

const W = await loadWorld(read), tiles = [], list = drawnTrees(W, new Scene(), tiles), fill = list.filter(t => t.fill);
const triangles = m => (m.geometry?.index?.count ?? 0) / 3 * (m.count ?? 0);

test('the woods stay within their budget', async () => {
  assert.ok(fill.length > 600, `${fill.length} trees fill the woods`);
  assert.ok(list.length <= 5600, `${list.length} trees`);
  assert.ok(tiles.length <= 141, `${tiles.length} groups to draw`);
  assert.ok((await read('data/trees.dat')).byteLength < 52000);
  // The near trees within 340 m and the far form of all others, from the worst place to stand
  const all = tiles.map(t => [t.x, t.z, triangles(t.hi), triangles(t.lo)]); let worst = 0;
  for (let x = -960; x <= 960; x += 64) for (let z = -960; z <= 960; z += 64) {
    let n = 0;
    for (const [a, b, near, far] of all) n += Math.hypot(a - x, b - z) < 340 ? near : far;
    worst = Math.max(worst, n);
  }
  assert.ok(worst <= 850000, `${worst} triangles`);
});

test('the surveyed trees keep their places and numbers', () => {
  // The look of the whole city follows these numbers. Add new trees at the end of the file.
  const { x, z } = W.trees;
  assert.equal(W.nMapped, 4131);
  assert.equal(createHash('sha256').update(new Int16Array([...x.slice(0, W.nMapped), ...z.slice(0, W.nMapped)])).digest('hex').slice(0, 16), '03869a54af4a6f30');
  assert.equal(new Set(fill.map(t => t.id)).size, fill.length);
  assert.ok(Math.min(...fill.map(t => t.id)) > Math.max(...list.filter(t => !t.fill && t.id !== undefined).map(t => t.id)));
});

test('the new trees stand on open ground, clear of roads, roofs, bridges, water and lamps', () => {
  const roads = roadIndex(W), lamps = lampPlan(W, roads).flatMap(([x, , z, a, k]) => k === 2 ? [[x, z], [x + 2.8 * Math.sin(a), z + 2.8 * Math.cos(a)]] : [[x, z]]); // posts, and the heads that roadway masts hold out
  for (const t of fill) {
    const at = `${t.x}, ${t.z}`;
    assert.ok(Math.abs(t.x) < 1016 && Math.abs(t.z) < 1016 && t.y > .15, at);
    assert.ok(roads.edge(t.x, t.z) > 0 && !W.inTraffic(t.x, t.z), `${at} is on a road`);
    assert.ok(Math.abs(W.walkAt(t.x, t.z) - t.y) < .1, `${at} is on or under something`);
    assert.equal(W.cover(t.x, t.z), null, `${at} is on a cover`);
    assert.ok(t.h > 2.5 && t.h <= 34 && t.crown / 2 <= .71 * t.h, `${at}: ${t.h} m high, ${t.crown} m wide`);
    for (const [x, z] of lamps) assert.ok(Math.hypot(x - t.x, z - t.z) > t.crown * .6 - .5, `${at} hides the lamp at ${x}, ${z}`);
  }
});

test('the new trees keep away from those planted by hand', () => {
  const hand = list.filter(t => t.id === undefined);
  assert.ok(hand.length > 200);
  for (const t of fill) for (const q of hand) assert.ok(Math.hypot(q.x - t.x, q.z - t.z) > q.crown / 2 + 5.2, `${t.x}, ${t.z} is close to ${q.x}, ${q.z}`);
});

// Places in trees.dat, and the height in sevenths of a meter that the crown under the wire has
const WIRED = [
  [26, 113], [41, 160], [47, 115], [48, 141], [75, 108], [135, 106], [173, 48], [176, 104], [183, 73], [205, 111], [242, 104], [253, 116], [256, 106],
  [269, 69], [311, 120], [327, 96], [428, 114], [443, 71], [671, 33], [686, 44], [714, 83], [809, 82], [869, 48], [979, 28], [1008, 38],
  [1176, 71], [1287, 53], [1305, 59], [1554, 55], [1895, 50], [1902, 57], [2111, 55], [2215, 40], [2434, 50]
];
// Detections with no tree: nothing there in the survey or the 2025 aerial, a roof that is gone, one felled tree, two new trees
// that stood in First Creek's mouth, and the ones on the list
const judged = JSON.parse(readFileSync(new URL('../pipeline/false_trees.json', import.meta.url)));
const FALSE = [
  372, 415, 1744, 2681, 2960, 2993, 3223, 3341, 3351, 3371, 3373, 3398, 3458, 3471, 3479, 3506, 3562, 3577, 3589, 3591, 3654, 3686, 3687, 3690, 3691,
  3709, 3720, 3838, 3859, 3869, 3873, 3876, 3904, 3969, 4005, 4041, 4046, 4050, 4053, 4080, 4386, 4600, ...judged.false.map(([i]) => i)
];

test('a tree measured on a wire has the height of its own crown', () => {
  assert.deepEqual(WIRED.filter(([i, h]) => W.trees.h[i] !== h), []);
  // Neyland Drive: these stood 28 to 34 m tall, as high as the wires above them.
  const row = list.filter(t => Math.hypot(t.x - 329, t.z - 349) < 25);
  assert.ok(row.length > 1);
  for (const t of row) assert.ok(t.h < 24, `${t.x}, ${t.z}: ${t.h} m`);
});

test('no wire or stray return above the crown sets a height', () => {
  // The first repair stopped at a second wire or at one return above these crowns, and left them 2 to 12 m too tall.
  for (const [x, z, h] of [[329.2, -744.9, 11.9], [323.8, -727.4, 4], [384.6, 318.4, 16.6], [-999.3, 316.2, 5.8]]) {
    const t = list.find(t => t.x === x && t.z === z);
    assert.ok(t && Math.abs(t.h - h) < .2, `${x}, ${z}: ${t?.h} m`);
  }
});

test('every tree over 5 m was tall in 2016 or is green in 2025, or its source is on the list', async () => {
  // seen.gz has a bit for each square meter where the survey or the aerial shows something, from tools/audit/scripts/10_trees.py.
  const file = n => readFile(new URL(`../tools/audit/baseline/${n}`, import.meta.url)), seen = gunzipSync(await file('seen.gz')), known = JSON.parse(await file('unseen.json'));
  assert.equal(seen.length, 2048 * 2048 / 8);
  const share = t => {
    const r = Math.max(1.5, t.crown / 2); let n = 0, k = 0;
    for (let j = Math.floor(t.z + 1024 - r); j <= t.z + 1024 + r; j++) for (let i = Math.floor(t.x + 1024 - r); i <= t.x + 1024 + r; i++)
      if (Math.hypot(i - 1023.5 - t.x, j - 1023.5 - t.z) < r) { n++; k += seen[j * 256 + (i >> 3)] >> 7 - (i & 7) & 1; }
    return k / n;
  };
  const on = (t, q) => Math.hypot(t.x - q.x, t.z - q.z) < .2, nothing = list.filter(t => t.h > 5 && Math.max(Math.abs(t.x), Math.abs(t.z)) <= 1010 && share(t) < .2);
  assert.deepEqual(nothing.filter(t => !known.some(q => on(t, q))).map(t => `${t.x}, ${t.z}`), [], 'Nothing was seen here. Take the tree out, or add it with its source to tools/audit/baseline/unseen.json');
  assert.ok(nothing.length > 10, `${nothing.length} of the ${known.length} listed trees found`);
  for (const q of known) { assert.ok(q.source.length > 10); assert.ok(list.some(t => on(t, q)), `${q.x}, ${q.z} is on the list but not on the map`); }
});

test('no new tree stands where the woods were felled', () => {
  // Bare earth, lawn or low growth in the aerials of 2021, 2023 and 2025. x, z and radius
  for (const [x, z, r] of [[680, -912, 12], [750, 992, 14], [-639.5, 523.5, 4], [-948.5, -797, 6], [822, -540, 6], [712, -905, 6], [-886, -695, 6], [940, -575, 8], [975, -613, 4], [-770.5, -1008.5, 4], [-277.5, 481.5, 4], [-272.5, -267.5, 5],
    [1004.5, 898.5, 5], [951.5, 972.5, 5], [-513.5, -494.5, 4], [656.5, -629.5, 1], [-717.5, 471.5, 3], [-581.5, 547.5, 3], [728, 990, 5], [762, 1001, 4], [925, -550, 6],
    [657.5, -407.5, 3], [681.5, -416.5, 3], [685.5, -415.5, 3], [699.5, -420.5, 5], [710.5, -426.5, 4], [727.5, -439.5, 3], [736.5, -443.5, 4], [752.5, -453.5, 3], [758.5, -457.5, 2], [765.5, -463, 1], [773.5, -463.5, 3], [779.5, -467.5, 2],
    [790.5, -473.5, 3], [802.5, -479.5, 3], [817.5, -488.5, 3], [832.5, -498.5, 3], [724, 12.5, 5], [834, -530, 8]])
    assert.deepEqual(fill.filter(t => Math.hypot(t.x - x, t.z - z) < r).map(t => `${t.x}, ${t.z}`), []);
});

test('false detections stay hidden', () => {
  assert.deepEqual(FALSE.filter(i => W.trees.h[i]), []);
  for (const i of FALSE) assert.ok(!list.some(t => t.x === W.trees.x[i] / 10 && t.z === W.trees.z[i] / 10), `tree ${i} is drawn`);
});

test('the trees judged by eye are the ones on the list, and the rest of them stand', () => {
  const { false: gone, standing, unsure } = judged, at = ([i, x, z]) => W.trees.x[i] === Math.round(x * 10) && W.trees.z[i] === Math.round(z * 10);
  assert.deepEqual([...gone, ...standing, ...unsure].filter(row => !at(row)), []);
  assert.deepEqual([...standing, ...unsure].filter(([i]) => !W.trees.h[i]), []);
});

test('tall crowns with open space below them, and heights estimated from later aerials, are left alone', () => {
  // The first version of the wire repair took these for trees under wires. Heights in meters, from the survey or the estimate
  for (const [x, z, h] of [[790.3, 174.3, 25.7], [812.5, 171.8, 27], [229.5, 824.8, 24], [-865.6, 82.4, 15.7], [-245.2, 568.6, 20.4], [-259.8, -461.5, 14.1],
    [-981.7, -682.2, 15], [-932.3, 566.3, 24.3], [901.4, 973.8, 25], [-232.2, 687.8, 29.6], [-632.1, -55.4, 13], [706.1, -8.8, 13], [753.7, 190.1, 13], [-221.1, 594.4, 13]]) {
    const t = list.find(t => t.x === x && t.z === z);
    assert.ok(t && Math.abs(t.h - h) < .1, `${x}, ${z}: ${t?.h} m`);
  }
});

test('the new trees are about as tall as the mapped ones round them', () => {
  const old = list.filter(t => !t.fill), ratio = fill.map(t => {
    const near = old.map(q => [Math.hypot(q.x - t.x, q.z - t.z), q.h]).sort((a, b) => a[0] - b[0]).slice(0, 4), q = t.h / Math.max(...near.map(q => q[1]));
    assert.ok(q < 1.4, `${t.x}, ${t.z}: ${t.h} m, ${q.toFixed(2)} times the tallest of its neighbors`);
    return q;
  }).sort((a, b) => a - b);
  assert.ok(ratio[ratio.length >> 1] > .55 && ratio[ratio.length >> 1] < .85, `${ratio[ratio.length >> 1]}`);
});

test('filling the woods changes the look of no other tree', () => {
  // The same city without the new trees. They come last in their groups, so all matrices and colors before theirs must be equal.
  const n = W.nMapped, { x, z, y, h, r, c } = W.trees, bare = Object.assign(Object.create(W), { nTrees: n, trees: { x: x.slice(0, n), z: z.slice(0, n), y: y.slice(0, n), h: h.slice(0, n), r: r.slice(0, n), c: c.slice(0, 3 * n) } });
  const before = []; drawnTrees(bare, new Scene(), before);
  const key = t => [t.x, t.z, t.kind].join(), after = Map.groupBy(tiles, key); let trees = 0;
  for (const [k, group] of Map.groupBy(before, key)) group.forEach((t, i) => {
    const now = after.get(k)?.[i]; assert.ok(now, k);
    if (!t.hi.isInstancedMesh) return;
    assert.ok(now.hi.count >= t.hi.count, k); trees += t.hi.count;
    for (const [part, size] of [['instanceMatrix', 16], ['instanceColor', 3]]) if (t.hi[part]) assert.ok(t.hi[part].array.subarray(0, t.hi.count * size).every((v, j) => v === now.hi[part].array[j]), `${part} of ${k}`);
  });
  assert.ok(trees > 4000, `${trees} trees compared`);
});

test('the list gives every crown the width that the viewer draws', () => {
  const reach = treeShapes(QUALITY.high.leaves).hi.map(G => { const p = G.attributes.position, leaf = G.attributes.aLeaf, d = []; for (let i = 0; i < p.count; i++) if (leaf.getX(i) > .05) d.push(Math.hypot(p.getX(i), p.getZ(i))); return d.sort((a, b) => a - b)[Math.floor(d.length * .93)]; });
  const drawn = new Map(); for (const { kind, hi } of tiles) if (kind !== 4 && hi.isInstancedMesh) for (let i = 0; i < hi.count; i++) { const e = hi.instanceMatrix.array.subarray(i * 16, i * 16 + 16); drawn.set([e[12].toFixed(1), e[14].toFixed(1)].join(), reach[kind] * (Math.hypot(e[0], e[2]) + Math.hypot(e[8], e[10]))); }
  let n = 0;
  for (const t of list) if (t.found !== undefined) { const crown = drawn.get([t.x.toFixed(1), t.z.toFixed(1)].join()); if (crown === undefined) continue; n++; assert.ok(Math.abs(t.crown / crown - 1) < .07, `${t.x}, ${t.z}: ${t.crown} m on the list, ${crown} m drawn`); }
  assert.ok(n > 4500, `${n} crowns compared`);
});
