import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Scene } from 'three';
import { ornamentals } from '../src/krutchTrees.js';
import { read } from '../src/read-node.js';
import { setSeason } from '../src/seasons.js';
import { inStadium } from '../src/trees.js';
import { loadWorld } from '../src/world.js';
import { ORIGIN, lonlat } from '../tools/coordinates.js';
import { drawnTrees, handBuilt } from '../tools/drawnTrees.js';

const W = await loadWorld(read), tiles = [], list = drawnTrees(W, new Scene(), tiles), byHand = handBuilt(W).length;
const { features } = JSON.parse(readFileSync(new URL('../gis/trees.geojson', import.meta.url), 'utf8'));

test('gis/trees.geojson lists the trees of the scene', () => {
  const row = (at, h, crown, ground) => [...at, h, crown, ground].join();
  const file = features.map(({ geometry: { coordinates }, properties: p }) => row(coordinates, p.height_m, p.crown_m, p.ground_m));
  const scene = list.map(t => row(lonlat(t.x, t.z), +t.h.toFixed(1), +t.crown.toFixed(1), +(t.y + ORIGIN.elevation).toFixed(1)));
  assert.ok(list.every(t => [t.x, t.y, t.z].every(Number.isFinite) && t.h > .5 && t.crown > .3));
  const missing = scene.filter(r => !file.includes(r)), stale = file.filter(r => !scene.includes(r));
  assert.deepEqual([missing.slice(0, 5), stale.slice(0, 5), file.length], [[], [], scene.length], 'run node tools/gis.mjs');
});

test('every tree drawn is on the list once, and nothing else is', () => {
  // Read from the instances themselves, not from what buildTrees reports
  const drawn = [];
  for (const { kind, hi } of tiles) if (kind !== 4) for (let i = 0; i < hi.count; i++) { const e = hi.instanceMatrix.array.subarray(i * 16, i * 16 + 16); drawn.push([e[12], e[14], e[13], e[5]]); }
  const planted = list.slice(0, -byHand), used = new Set(), stadium = inStadium(W);
  // One clipped crown by World's Fair Park Drive is drawn in seven pieces
  const piece = ([x, z]) => Math.hypot(x + 278.94, z - 42.98) < 1.6;
  assert.equal(drawn.filter(piece).length, 7);
  assert.equal(planted.filter(t => piece([t.x, t.z])).length, 1);
  assert.equal(drawn.length - 6, planted.length);
  for (const [x, z, y, h] of drawn) {
    const i = planted.findIndex((t, k) => !used.has(k) && Math.hypot(t.x - x, t.z - z) < .01);
    if (i < 0) { assert.ok(piece([x, z]), `the tree at ${x.toFixed(1)}, ${z.toFixed(1)} is not on the list`); continue; }
    used.add(i);
    assert.ok(!stadium(x, z), `${x}, ${z} is in the stadium`);
    // The foot is up to 15 cm above the buried end of the trunk
    assert.ok(Math.abs(planted[i].y - y) < .16, `the tree at ${x}, ${z} has its foot at ${y}, not ${planted[i].y}`);
    // Pines are drawn an eighth taller than surveyed, and saplings at 3.5 m or more
    if (planted[i].id === undefined) assert.ok(Math.abs(planted[i].h - h) < .01, `the tree at ${x}, ${z} is ${h} m tall`);
  }
  assert.equal(used.size, planted.length);
});

test('the small trees in Krutch Park lose their leaves in winter, and the shrubs do not', () => {
  const tile = tiles.find(t => t.x === 146 && t.z === -182 && t.kind === 4), small = list.slice(-byHand).slice(0, ornamentals.length);
  // Foliage above head height belongs to the small trees
  const high = m => Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array.subarray(i * 16 + 12, i * 16 + 15)).filter(([x, y, z]) => small.some(t => Math.hypot(t.x - x, t.z - z) < t.crown / 2 && y > t.y + 1)).length;
  const all = tile.hi.count, leaves = high(tile.hi);
  assert.equal(leaves, ornamentals.reduce((n, _, k) => n + 5 + k % 2, 0));
  setSeason('winter');
  for (const m of [tile.hi, tile.lo]) { assert.equal(high(m), 0); assert.equal(m.count, all - leaves); }
  // The mesh that casts the shadows follows
  const cast = tile.hi.children[0]; cast.onBeforeShadow(); assert.equal(cast.count, tile.hi.count); cast.onAfterShadow();
  for (const name of ['spring', 'autumn', 'summer']) { setSeason(name); for (const m of [tile.hi, tile.lo]) assert.equal(m.count, all); }
});
