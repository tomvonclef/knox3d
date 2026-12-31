import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { besideCover, COVERS, coverKind, drawCovers, readCovers } from '../src/covers.js';
import { cathedralTrees, marketTrees, planted, streetTrees } from '../src/plants.js';
import { lampPlan, roadIndex, squareTrees } from '../src/street.js';

const W = await loadWorld(read), covers = readCovers(W.city), roads = roadIndex(W);
const corners = c => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
  const u = c.along / 2 * i, v = c.across / 2 * j;
  return [c.x + c.ux * u - c.uz * v, c.z + c.uz * u + c.ux * v];
});
const within = (c, x, z, room = 0) => {
  const dx = x - c.x, dz = z - c.z;
  return Math.abs(dx * c.ux + dz * c.uz) < c.along / 2 + room && Math.abs(dz * c.ux - dx * c.uz) < c.across / 2 + room;
};

test('the walks have every kind of cover', () => {
  assert.ok(covers.length > 2000 && covers.length < 3000, covers.length);
  const count = name => covers.filter(c => c.kind === coverKind(name)).length;
  for (const name of ['manhole', 'valve', 'handhole', 'pair', 'box', 'grating', 'vault', 'channel', 'soil', 'mulch']) assert.ok(count(name) > 0, name);
  assert.ok(count('soil') > 200);
  assert.ok(covers.every(c => COVERS[c.kind]));
});

test('covers lie on the walk, clear of roads, driveways and each other', () => {
  for (const c of covers) {
    const at = `${COVERS[c.kind].name} at ${c.x}, ${c.z}`;
    // curb extensions reach up to a meter into the width the map gives the road
    assert.ok(roads.edge(c.x, c.z) > -1.2, `${at} is on the road`);
    for (const [x, z] of corners(c)) {
      assert.ok(!W.driveway(x, z), `${at} is in a driveway`);
      // on the walk itself, not on a bridge over it
      assert.ok(Math.abs(W.walkAt(x, z) - W.groundAt(x, z)) < .1, at);
    }
  }
  const sorted = [...covers].sort((a, b) => a.x - b.x);
  sorted.forEach((a, i) => {
    for (let k = i + 1; k < sorted.length && sorted[k].x - a.x < 3; k++) {
      const b = sorted[k];
      if (a.pit && b.pit) continue;
      assert.ok(!corners(b).some(([x, z]) => within(a, x, z)) && !corners(a).some(([x, z]) => within(b, x, z)), `${a.x}, ${a.z} and ${b.x}, ${b.z}`);
    }
  });
});

test('covers lie on pavement, not on a lawn', async () => {
  // As joinLand() in src/groundMaps.js: a clear pixel of the overlay leaves the land as it was
  const [land, sheet] = await Promise.all(['land', 'land-overlay'].map(name => sharp(fileURLToPath(new URL(`../public/data/${name}.webp`, import.meta.url))).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
  const tiles = new Map(), { data, info: { width, height } } = sheet;
  if (width > 1) for (let y = 0; y < height; y += 33) for (let x = 0; x < width; x += 32) {
    const i = (y * width + x) * 4;
    if (data[i + 3]) tiles.set(`${data[i]},${data[i + 1]}`, ((y + 1) * width + x) * 4);
  }
  const soft = (x, z) => {
    const c = Math.floor((x + 1024) * 2), r = Math.floor((z + 1024) * 2), start = tiles.get(`${c >> 5},${r >> 5}`), i = start + ((r & 31) * width + (c & 31)) * 4;
    return (start !== undefined && data[i + 3] ? data[i + 2] : land.data[(r * land.info.width + c) * 4 + 2]) > 134;
  };
  assert.ok(soft(-711.3, -149.3), 'the lawn east of the campus tower has clear pixels in the overlay');
  assert.deepEqual(covers.filter(c => soft(c.x, c.z)).map(c => `${COVERS[c.kind].name} at ${c.x}, ${c.z}`), []);
});

test('each pit holds a tree, and no tree has two', () => {
  const P = planted(W), trees = Array.from({ length: P.nTrees }, (_, i) => [P.trees.x[i] / 10, P.trees.z[i] / 10]);
  for (const c of covers) {
    const held = trees.filter(([x, z]) => within(c, x, z, .05)).length;
    assert.ok(c.pit ? held === 1 : !held, `${COVERS[c.kind].name} at ${c.x}, ${c.z} holds ${held}`);
  }
  for (const [x, z] of [...cathedralTrees, ...marketTrees, ...squareTrees(W), ...streetTrees.map(t => [t.x, t.z])]) assert.equal(W.cover(x, z), null, `${x}, ${z}`);
});

test('lamps and generated furniture stand clear of the covers', () => {
  for (const [x, , z] of lampPlan(W, roads)) assert.equal(W.cover(x, z), null, `${x}, ${z}`);
  for (const c of covers) for (const room of [.22, .5]) {
    const [x, z] = besideCover(W.cover, c.x + c.ux * .1, c.z + c.uz * .1, room);
    assert.equal(W.cover(x, z, room), null, `${c.x}, ${c.z}`);
  }
  assert.deepEqual(besideCover(W.cover, 78, -326), [78, -326]);
  assert.deepEqual(besideCover(undefined, 1, 2), [1, 2]);
});

test('the paint carries two triangles for each cover, facing up', () => {
  const p = [];
  drawCovers(W.city, (x, y, z, a, b, c) => p.push([x, y, z, ...a, ...b, ...c]), W.groundAt);
  assert.equal(p.length, covers.length * 6);
  for (let i = 0; i < p.length; i += 3) {
    const [a, b, c] = p.slice(i, i + 3);
    assert.ok((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0);
    for (const v of [a, b, c]) assert.ok(v.length === 15 && v.every(Number.isFinite) && Math.abs(v[1] - W.groundAt(v[0], v[2]) - .055) < 1e-6);
  }
});

test('photographed covers are where they were seen', () => {
  const near = (name, x, z, d = 5) => covers.some(c => c.kind === coverKind(name) && Math.hypot(c.x - x, c.z - z) < d);
  assert.ok(near('vault', 28.6, -649.8), 'Emporium');
  assert.ok(near('grating', 178.7, -96.5), 'Custom House');
  assert.ok(near('manhole', -86.6, -144.4) && near('channel', -85.8, -142.8), 'Kendrick Place');
  assert.ok(near('mulch', 117.4, -198.2), 'Arnstein Building');
});
