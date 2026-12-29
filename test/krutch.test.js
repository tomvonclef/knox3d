import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Color, Raycaster, Vector3 } from 'three';
import { LANDING, krutch, krutchStreams, krutchWalk } from '../src/krutch.js';
import { FALL, WALL, bedAt, bedEdges, footing, krutchBeds, northWall, westWall } from '../src/krutchBanks.js';
import { BENCH, CABINET, CREEK, MONUMENT, PEDESTAL, STONE, benches, bins, columns, grates, jets, lampPosts } from '../src/krutchFixtures.js';
import { krutchArt, padCorners, pads, works } from '../src/krutchArt.js';
import { A, BED, PITS, X, Z, fillKrutchPits, grade, local, paveKrutch, world } from '../src/krutchGround.js';
import { letteringGeometry } from '../src/krutchLettering.js';
import { krutchCrowns, krutchShrubs, ornamentals, replacedInKrutch, rootInKrutch } from '../src/krutchTrees.js';
import { krutchDrops, krutchWater } from '../src/krutchWater.js';
import { read } from '../src/read-node.js';
import { pavings } from '../src/sidewalks.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { lonlat } from '../tools/coordinates.js';

const W = await loadWorld(read);
let park;
krutch(W, (g, x, y, z, turn) => { park = { g, at: [x, y, z, turn] }; return { parent: { add() {} } }; });

test('the park is one finite mesh without empty or repeated triangles', () => {
  const { g, at } = park;
  assert.deepEqual(at, [X, 0, Z, A]);
  assert.ok(g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 155000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < .01, `normal ${i / 3}`);
  const seen = new Set();
  for (let i = 0; i < g.p.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map(k => g.p.slice(i + k, i + k + 3)), e = b.map((n, k) => n - a[k]), f = c.map((n, k) => n - a[k]);
    assert.ok(Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) > 1e-9, `triangle ${i / 9}`);
    const key = [a, b, c].map(p => p.map(n => n.toFixed(4)).join()).sort().join('|');
    assert.ok(!seen.has(key), `triangle ${i / 9} is drawn twice`);
    seen.add(key);
  }
});

test('the park frame converts both ways', () => {
  for (const [u, v] of [[0, 0], [31.5, 33], [104, 75]]) {
    const [x, , z] = world(u, 0, v), [a, b] = local(x, z);
    assert.ok(Math.hypot(a - u, b - v) < 1e-9);
  }
});

test('planted banks match the survey and cover the terrain', () => {
  // [u, v, height] from the 2016 ground returns
  for (const [u, v, h] of [[36.2, 38.9, 37.78], [34.5, 38.9, 37.72], [33.24, 41.1, 37.45], [35.2, 44.45, 37.35], [38.5, 20, 37.15], [36.2, 22, 37.62], [49.6, 67, 36.62]])
    assert.ok(Math.abs(bedAt(W, u, v) - h) < .08, `${u}, ${v}: ${bedAt(W, u, v)}`);
  let below = 0, count = 0;
  for (const grid of krutchBeds(W)) for (const row of grid.slice(1, -1)) for (const [u, y, v] of row.slice(1, -1)) { count++; if (y < grade(W, u, v) - .02) below++; }
  assert.ok(below / count < .02, `${below} of ${count} points lie under the terrain`);
  assert.equal(bedAt(W, 45, 40), null, 'the parking lot is not a bed');
});

test('the walls hold the banks above the parking lot', () => {
  for (const [u, v, top] of westWall.slice(1, 3)) {
    assert.ok(top - grade(W, u + .5, v) > (v < 50 ? 2 : 1.5), `${top - grade(W, u + .5, v)} m at ${v}`);
    assert.ok(top > (bedAt(W, u - .2, v) ?? 0), 'soil stays below the top');
  }
  for (const [u, v] of [[40, 30], [41, 40], [40, 50]]) assert.ok(Math.abs(grade(W, u, v) - 35.55) < .2, `lot at ${u}, ${v}: ${grade(W, u, v)}`);
});

test('nothing in the park comes through the wall into the parking lot', () => {
  const lot = [...northWall, ...westWall.slice(1), [54.1, 61.5], [54.1, 30], [60, 17.95]], { p } = park.g;
  const inLot = (u, v) => lot.reduce((hit, [a, b], i) => {
    const [c, d] = lot.at(i - 1);
    return (b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b) ? !hit : hit;
  }, false);
  const toFace = (u, v) => Math.min(...[northWall, westWall].flatMap(line => line.slice(1).map(([c, d], i) => {
    const [a, b] = line[i], t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    return Math.hypot(u - a - t * (c - a), v - b - t * (d - b));
  })));
  for (let i = 0; i < p.length; i += 9) for (const [f, g] of [[1 / 3, 1 / 3], [.1, .1], [.8, .1], [.1, .8], [.5, 0], [0, .5], [.5, .5]]) {
    const [u, y, v] = [0, 1, 2].map(k => p[i + k] * (1 - f - g) + p[i + 3 + k] * f + p[i + 6 + k] * g);
    // The pump house backs onto the lot, and crowns may overhang it.
    if (u > 53.7 && v > 59.5 || y > 38.5 || !inLot(u, v) || y < grade(W, u, v)) continue;
    assert.ok(toFace(u, v) < WALL / 2 + .04, `${u.toFixed(2)}, ${y.toFixed(2)}, ${v.toFixed(2)} stands in the lot`);
  }
});

test('the ground beside the waterfall keeps its survey height', () => {
  for (const [u, v, h] of [[31, 30, 36.81], [32, 30, 36.82], [31, 31, 36.84], [32, 28, 36.76], [33, 27, 36.72], [30, 30, 36.81]])
    assert.ok(footing(W, u, v) > h - .07 && footing(W, u, v) < h + .2, `${u}, ${v}: ${footing(W, u, v)}`);
});

test('the soil south of the pump house is one patch, and stays under the grass', () => {
  const step = .1, bare = new Set();
  for (let i = 480; i < 580; i++) for (let j = 670; j < 745; j++) if ((bedAt(W, i * step, j * step) ?? -1) > grade(W, i * step, j * step)) bare.add(i + ',' + j);
  for (const [i, j] of [...bare].map(k => k.split(',').map(Number))) assert.ok(i < 525 || j < 724, `soil comes up through the grass at ${i / 10}, ${j / 10}`);
  let patches = 0;
  while (bare.size) {
    const todo = [bare.values().next().value];
    let size = 0;
    bare.delete(todo[0]);
    while (todo.length) {
      const [i, j] = todo.pop().split(',').map(Number);
      size++;
      for (const k of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].map(String)) if (bare.delete(k)) todo.push(k);
    }
    if (size > 4) patches++;
  }
  assert.equal(patches, 1);
});

test('mulch pits of the replaced trees turn back into grass', () => {
  const size = 2048, cells = new Uint8Array(size * size * 4), at = (u, v) => { const [x, , z] = world(u, 0, v); return ((Math.floor(z) + size / 2) * size + Math.floor(x) + size / 2) * 4 + 1; };
  const fill = kind => { for (let i = 1; i < cells.length; i += 4) cells[i] = kind * 16 + 7; fillKrutchPits(cells, size); };
  const cell = (x, z) => cells[((z + size / 2) * size + x + size / 2) * 4 + 1];
  fill(1);
  for (const [a, b, , , kind] of PITS) assert.equal(cell(a, b), kind * 16 + 7, 'the paving in the low bits stays');
  assert.equal(cells[at(36, 80)], 16 + 7, 'the bed by the lower pond keeps its mulch');
  fill(2);
  assert.equal(cells[at(44, 78)], 16 + 7, 'no leaf litter between the beds');
  assert.equal(cells[at(36, 73)], 32 + 7);
});

test('the walks are plain concrete as far as the curbs, and the bed by the hotel is mulch', () => {
  const size = 2048, cells = new Uint8Array(size * size * 4), at = (u, v) => { const [x, , z] = world(u, 0, v); return ((Math.floor(z) + size / 2) * size + Math.floor(x) + size / 2) * 4; };
  for (let i = 0; i < cells.length; i += 4) { cells[i + 1] = 1; cells[i + 3] = 5; }
  for (const [u, v, k] of [[36, 46, 11], [50, 112, 11], [90, 74, 1], [12.8, 60, 10], [17, 13.9, 0], [50, 13.9, 0]]) cells[at(u, v) + 1] = k;
  paveKrutch(cells, size, 42, 7);
  for (const v of [15.5, 108]) for (const u of [17, 40, 50]) assert.equal(cells[at(u, v) + 3], 42, `up to the curb at ${u}, ${v}`);
  for (const [u, k] of [[17, 42], [50, 5]]) assert.equal(cells[at(u, 13.9) + 3], k, `street cells at ${u}`);
  assert.ok(pavings.krutch.lot >= 2, 'no lot shows between the walk and the curb of Market');
  for (const [u, v] of [[27, 24], [27, 94], [37, 104], [60, 64], [99, 75], [104, 84]]) assert.deepEqual([...cells.slice(at(u, v) + 1, at(u, v) + 4)], [0, 7, 42], `${u}, ${v}`);
  for (const [u, v] of [[111, 75], [60, 112], [5, 60]]) assert.deepEqual([...cells.slice(at(u, v) + 1, at(u, v) + 4)], [1, 0, 5], `${u}, ${v}`);
  assert.equal(cells[at(36, 46) + 1], 0, 'no hole under the ponds');
  assert.equal(cells[at(50, 112) + 1], 11, 'water elsewhere stays');
  assert.equal(cells[at(12.8, 60) + 1], 10, 'so does the street');
  for (const u of [64, 85, 109]) assert.equal(cells[at(u, 55) + 1] >> 4, 1, `mulch at ${u}`);
});

test('benches, bins and stones stand apart on open ground', () => {
  const [, fences] = krutchWalk(W), things = [...benches.map(([u, v]) => [u, v, BENCH]), ...bins.map(([u, v]) => [u, v, .33]), [...CABINET, .7], STONE, ...columns.map(([u, v]) => [u, v, .33]), ...lampPosts.map(([u, v]) => [u, v, .13])];
  things.forEach(([u, v, r], i) => things.slice(i + 1).forEach(([a, b, q]) => assert.ok(Math.hypot(a - u, b - v) > r + q, `${u}, ${v} against ${a}, ${b}`)));
  for (const [x, z] of krutchCrowns(W)) { const [u, v] = local(x, z); for (const [a, b, r] of things.slice(0, -lampPosts.length)) assert.ok(Math.abs(b - v) > .75 || Math.abs(a - u) > r + .4, `trunk ${u}, ${v} at ${a}, ${b}`); }
  for (const [u, v] of CREEK) assert.ok(u > BED[0] && u < BED[2] && v > BED[1] && v < BED[3]);
  assert.ok(fences.length > 100);
  assert.equal(jets.length, 18);
});

test('the west path runs down to the lawn, and its soil stays behind the stones', () => {
  const { p, c } = park.g, soil = new Color('#4b3a2e'), shore = [[31.54, 47.5], [31.86, 49], [32.1, 50.2], [32.03, 51.3], [31.8, 52.5], [31.64, 53.3], [31.4, 54.5], [31.01, 56.5]];
  let ends = 0, slope = 0;
  for (let i = 0; i < p.length; i += 9) {
    const P = [0, 3, 6].map(k => p.slice(i + k, i + k + 3)); // [u, height, v]
    if (!P.every(([u, y, v]) => y < 38 && u > 25 && u < 32.6 && v > 46 && v < 57)) continue;
    // A cut straight across the bank, standing clear of the ground
    if (P.every(q => Math.abs(q[2] - P[0][2]) < 1e-3 && q[2] < 56) && P.some(([u, y, v]) => y > grade(W, u, v) + .1)) ends++;
    if (Math.abs(c[i] - soil.r) + Math.abs(c[i + 1] - soil.g) + Math.abs(c[i + 2] - soil.b) > 1e-3) continue;
    slope++;
    for (const [u, , v] of P) {
      const k = Math.max(1, shore.findIndex(q => q[1] >= v)), [a, b] = shore[k - 1], [x, z] = shore[k];
      if (v >= 47.5) assert.ok(u < a + (x - a) * (v - b) / (z - b), `soil at ${u}, ${v} covers the stones`);
    }
  }
  assert.equal(ends, 0);
  assert.ok(slope >= 16);
});

test('the streams run downhill between the three ponds', () => {
  const p = krutchStreams(), heights = p.filter((_, i) => i % 3 === 1);
  assert.equal(p.length % 9, 0);
  assert.ok(Math.min(...heights) >= 35.589 && Math.max(...heights) <= 36.678);
  const levels = W.city.ponds.flatMap(([polys, y]) => polys.map(q => [q[0][0] / 10, q[0][1] / 10, y + .12]))
    .filter(([x, z]) => Math.hypot(x - 140, z + 180) < 60).map(q => +q[2].toFixed(3)).sort();
  assert.deepEqual(levels, [35.59, 36.34, 36.56]);
  assert.equal(FALL.water, levels[2]);
  // tools/water.js drops a triangle that covers no ground
  for (let i = 0; i < p.length; i += 9) {
    const [x, , z, a, , b, c, , d] = p.slice(i, i + 9);
    assert.ok(Math.abs((b - z) * (c - x) - (a - x) * (d - z)) > .01, `triangle ${i / 9} is upright`);
  }
});

const ponds = W.city.ponds.flatMap(([polys, y]) => polys.map(q => [Array.from({ length: q[0].length / 2 }, (_, i) => local(q[0][i * 2] / 10, q[0][i * 2 + 1] / 10)), y + .12]))
  .filter(([[[u, v]]]) => u > 0 && u < 110 && v > 0 && v < 110);
const within = (u, v, P) => P.reduce((hit, [a, b], i) => {
  const [c, d] = P.at(i - 1);
  return (b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b) ? !hit : hit;
}, false);
const stream = krutchStreams(), flows = [];
for (let i = 0; i < stream.length; i += 9) flows.push([0, 3, 6].map(k => { const [u, v] = local(stream[i + k], stream[i + k + 2]); return [u, stream[i + k + 1], v]; }));
// The height of the water, or null on dry land.
const waterAt = (u, v) => {
  let y = null;
  for (const [P, level] of ponds) if (within(u, v, P)) y = Math.max(y ?? -9, level);
  for (const [a, b, c] of flows) {
    const D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    const s = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (v - c[2])) / D, t = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (v - c[2])) / D;
    if (s >= 0 && t >= 0 && s + t <= 1) y = Math.max(y ?? -9, s * a[1] + t * b[1] + (1 - s - t) * c[1]);
  }
  return y;
};

test('no ground comes up through the water, and the island stands above it', () => {
  for (let v = 28; v < 93; v += .2) for (let u = 22; u < 50; u += .2) {
    const y = waterAt(u, v);
    // The stones along the edge cover the last 25 cm.
    if (y === null || grade(W, u, v) < y || bedAt(W, u, v) !== null) continue;
    const edge = Array.from({ length: 16 }, (_, k) => waterAt(u + .25 * Math.cos(k * .3927), v + .25 * Math.sin(k * .3927)));
    assert.ok(edge.includes(null), `ground above the water at ${u.toFixed(1)}, ${v.toFixed(1)}`);
  }
  for (const [u, v] of [[29.3, 62.8], [29.6, 64.8], [30.5, 66], [32, 67], [36.4, 65.5]]) assert.ok(bedAt(W, u, v) > 36.4, `island at ${u}, ${v}`);
});

test('no stone lies on the landing', () => {
  const p = park.g.p, inner = LANDING.map(([u, v]) => [33.069 + (u - 33.069) * .84, 64.411 + (v - 64.411) * .84]);
  for (let i = 0; i < p.length; i += 3) if (within(p[i], p[i + 2], inner)) assert.ok(p[i + 1] < 36.83, `${p[i]}, ${p[i + 1]}, ${p[i + 2]}`);
});

test('gis/ lists the trees that the park draws, not the ones it replaces', () => {
  const file = readFileSync(new URL('../gis/trees.geojson', import.meta.url), 'utf8'), at = (x, z) => file.includes(`"coordinates":[${lonlat(x, z).join()}]`);
  for (let i = 0; i < W.nTrees; i++) { const x = W.trees.x[i] / 10, z = W.trees.z[i] / 10; if (replacedInKrutch(x, z)) assert.ok(!at(x, z), `${x}, ${z} is still listed`);
    const root = rootInKrutch(x, z);
    if (root) assert.ok(at(...root) && !at(x, z), `${x}, ${z} is listed where the map has it, not where trees.js draws it`);
  }
  for (const [x, z] of krutchCrowns(W)) assert.ok(at(x, z), `${x}, ${z} is missing: run tools/gis.mjs`);
});

test('drops land at the water and the jets stay under a meter', () => {
  const drops = krutchDrops(W);
  assert.ok(drops.length < 2500);
  for (const [[x, y, z], a, up, b, t] of drops) {
    const end = y + up * t - 4.905 * t * t;
    assert.ok(t > 0 && t < 1.2 && [x, y, z, a, b].every(Number.isFinite));
    assert.ok(Math.abs(end - (y > 37 ? FALL.water : y)) < .001, `ends at ${end}`);
    assert.ok(up * up / 19.62 < 1);
  }
  const water = krutchWater(W, A);
  assert.ok(water.renderOrder > 0, 'drawn after the ponds, which would cover it');
  assert.ok(water.receiveShadow, 'dark at night under the trees');
  const [gu, gv, w, l] = grates[0];
  for (const [u, v] of jets) assert.ok(u > 102.9 && u < 105.6 && v > 71.4 && v < 78.6 && Math.abs(u - gu) < w / 2 && Math.abs(v - gv) < l / 2, 'over the grate, inside the mapped fountain');
  // Camera fitting casts rays at every mesh, and the undrawn squares are a meter wide.
  water.updateMatrixWorld();
  const [x, y, z] = drops[0][0];
  assert.equal(new Raycaster(new Vector3(x, y, z + 5), new Vector3(0, 0, -1)).intersectObject(water).length, 0);
});

test('trees stand on the drawn ground, clear of the lamps, bridges and wall', () => {
  const crowns = krutchCrowns(W), decks = krutchWalk(W)[0];
  for (const [x, z, top, r, y] of crowns) {
    const [u, v] = local(x, z);
    assert.ok(Math.abs(y - footing(W, u, v)) < 1e-9 && top - y > 7 && r > 2);
    for (const [a, b] of lampPosts) assert.ok(Math.hypot(a - u, b - v) > .75, `trunk ${u}, ${v} at a lamp`);
    for (const [a, , b, c, , d, w] of decks) {
      const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
      assert.ok(Math.hypot(x - a - t * (c - a), z - b - t * (d - b)) > w / 2 + .1, `trunk ${u}, ${v} on a deck`);
    }
    if (v > 25 && v < 58) assert.ok(Math.abs(u - 37.42) > .4, `trunk ${u}, ${v} in the wall`);
  }
  for (const s of krutchShrubs(W)) assert.ok(s.slice(0, 5).every(Number.isFinite) && s[3] > .2);
  const { trees, nTrees } = W;
  let found = 0;
  for (let i = 0; i < nTrees; i++) if (replacedInKrutch(trees.x[i] / 10, trees.z[i] / 10)) found++;
  assert.equal(found, 8, 'every replaced tree is still on the map');
  const moved = Array.from({ length: nTrees }, (_, i) => rootInKrutch(trees.x[i] / 10, trees.z[i] / 10)).filter(Boolean);
  assert.equal(moved.length, 2, 'so are the two that are drawn elsewhere');
});

// Every trunk where trees.js draws it: the park's own, and the mapped ones it keeps
const trunks = [...krutchCrowns(W).map(([x, z]) => local(x, z)), ...ornamentals,
  ...Array.from({ length: W.nTrees }, (_, i) => [W.trees.x[i] / 10, W.trees.z[i] / 10]).filter(([x, z]) => !replacedInKrutch(x, z)).map(([x, z]) => local(...rootInKrutch(x, z) || [x, z]))];

test('nothing planted or built stands in a pond, and no trunk on a pad', () => {
  assert.equal(ponds.length, 3);
  const corners = pads.flatMap(padCorners);
  // The upper pond's outline runs on beneath the raised bank.
  for (const [u, v] of [...trunks, ...corners, ...lampPosts, ...columns])
    assert.ok(!ponds.some(([P, water]) => within(u, v, P) && footing(W, u, v) < water), `${u}, ${v} is in a pond`);
  // The raised edge of the west path would bury a pad.
  for (const [u, v] of corners) assert.ok(!(u > 26 && u < 32.2 && v > 47.4 && v < 56.6), `pad at ${u}, ${v} is in the west path`);
  for (const [u, v, w, l, turn] of pads) for (const [a, b] of trunks) {
    const c = Math.cos(turn), s = Math.sin(turn), across = Math.abs((a - u) * c - (b - v) * s) - w / 2, along = Math.abs((a - u) * s + (b - v) * c) - l / 2;
    assert.ok(Math.max(across, along) > .4, `trunk ${a}, ${b} on a pad`);
  }
});

test('the sculptures stand clear of each other, the trees and the lamps', () => {
  works.forEach(([name, u, v, , , , , half], i) => {
    for (const [other, a, b, , , , , size] of works.slice(i + 1)) assert.ok(Math.hypot(a - u, b - v) > half + size + .5, `${name} and ${other}`);
    for (const [a, b] of trunks) assert.ok(Math.hypot(a - u, b - v) > half + .5, `${name} in the tree at ${a}, ${b}`);
    for (const [a, b] of lampPosts) assert.ok(Math.hypot(a - u, b - v) > half + .3, `${name} in the lamp at ${a}, ${b}`);
  });
});

test('the inscriptions lie on the pedestal and on the dedication stone', () => {
  const g = letteringGeometry(W), p = g.attributes.position, uv = g.attributes.uv, [u, v, , side] = MONUMENT;
  assert.ok(Array.from(uv.array).every(n => n >= 0 && n <= 1));
  let stone = 0;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getZ(i);
    if (Math.hypot(a - STONE[0], b - STONE[1]) < STONE[2] + .01) { stone++; assert.ok(Math.abs(p.getY(i) - grade(W, a, b) - .024) < 1e-5); continue; }
    assert.ok(Math.hypot(a - u, b - v) < side * .75 && p.getY(i) < PEDESTAL.top && p.getY(i) > grade(W, u, v) + .3, `${a}, ${b}`);
  }
  assert.equal(stone, p.count - 18);
});

test('every part of a sculpture is joined to the rest or stands on something', () => {
  const g = new park.g.constructor(), spans = [], { push, pop } = g, C = .025;
  let depth = 0;
  g.push = (...a) => { if (!depth++) spans.push([g.p.length, a[1]]); return push.apply(g, a); };
  g.pop = () => { const r = pop.call(g); if (!--depth) spans.at(-1).push(g.p.length); return r; };
  krutchArt(W, g);
  assert.equal(spans.length, works.length);
  for (const [n, [from, base, to]] of spans.entries()) {
    // Sample every triangle, and join those with samples in touching cells
    const count = (to - from) / 9, join = Array.from({ length: count }, (_, i) => i), cells = new Map(), low = Array(count).fill(Infinity);
    const find = i => { while (join[i] !== i) i = join[i] = join[join[i]]; return i; };
    for (let i = 0; i < count; i++) {
      const [a, b, c] = [0, 3, 6].map(k => g.p.slice(from + i * 9 + k, from + i * 9 + k + 3)), size = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const m = Math.ceil(Math.max(size(a, b), size(b, c), size(c, a)) / .02);
      low[i] = Math.min(a[1], b[1], c[1]) - base;
      for (let p = 0; p <= m; p++) for (let q = 0; q <= m - p; q++) {
        const key = a.map((v, k) => Math.floor((v + (b[k] - v) * p / m + (c[k] - v) * q / m) / C)).join();
        if (cells.has(key)) join[find(i)] = find(cells.get(key)); else cells.set(key, i);
      }
    }
    for (const [key, i] of cells) {
      const [x, y, z] = key.split(',').map(Number);
      for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1]]) {
        const other = cells.get([x + a, y + b, z + c].join());
        if (other !== undefined) join[find(i)] = find(other);
      }
    }
    const lowest = new Map();
    for (let i = 0; i < count; i++) lowest.set(find(i), Math.min(lowest.get(find(i)) ?? Infinity, low[i]));
    for (const y of lowest.values()) assert.ok(y < .02, `part of ${works[n][0]} hangs ${y.toFixed(2)} m up`);
  }
});

test('nobody can walk in under the banks, even by wading the stream', () => {
  const inPark = (x, z) => { const [u, v] = local(x, z); return u > 5 && u < 115 && v > 5 && v < 115; };
  const fences = FENCES.filter(([x, z]) => inPark(x, z)), decks = DECKS.filter(([x, , z]) => inPark(x, z));
  const side = (a, b, c, d, x, z) => (c - a) * (z - b) - (d - b) * (x - a);
  const blocked = (x, z, r, s) => fences.some(([a, b, c, d]) => side(a, b, c, d, x, z) * side(a, b, c, d, r, s) < 0 && side(x, z, r, s, a, b) * side(x, z, r, s, c, d) < 0);
  const onDeck = (x, z) => decks.some(([a, , b, c, , d, w]) => {
    const L = (c - a) ** 2 + (d - b) ** 2, t = ((x - a) * (c - a) + (z - b) * (d - b)) / L;
    return t >= 0 && t <= 1 && Math.abs(side(a, b, c, d, x, z)) <= w / 2 * Math.sqrt(L);
  });
  const inWall = (u, v) => [northWall, westWall].some(line => line.slice(1).some(([c, d], i) => {
    const [a, b] = line[i], t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    return Math.hypot(u - a - t * (c - a), v - b - t * (d - b)) <= WALL / 2;
  }));
  // Several grids, so that a narrow gap shows in one of them. Offset
  // each, so that no point lies on a wall's own line.
  for (const [step, offset] of [[.4, .137], [.4, .033], [.3, .071], [.25, .09]]) {
    const at = n => n * step + offset, seen = new Set(), todo = [[24, 45].map(n => Math.round(n / step))];
    let under = '';
    while (todo.length && !under) {
      const [i, j] = todo.pop(), [x, , z] = world(at(i), 0, at(j));
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        const u = at(a), v = at(b), key = a + ',' + b;
        if (seen.has(key) || u < 15 || u > 65 || v < 12 || v > 108) continue;
        const [r, , s] = world(u, 0, v);
        if (blocked(x, z, r, s) || !W.cost0[W.cell(r, s)] && !onDeck(r, s)) continue;
        seen.add(key); todo.push([a, b]);
        if (!onDeck(r, s) && !inWall(u, v) && (bedAt(W, u, v) ?? 0) - W.walkAt(r, s) > .45) under = `${u.toFixed(2)}, ${v.toFixed(2)}`;
      }
    }
    assert.equal(under, '', `walked in under the soil on the ${step} m grid`);
    assert.ok(seen.size * step ** 2 > 1500, `${seen.size} places reached`);
  }
});

test('walls, beds, columns and the monument stop a walker, and the paths stay open', () => {
  const rows = krutchWalk(W)[1];
  for (const row of rows) assert.ok(FENCES.some(f => f.every((n, i) => Math.abs(n - row[i]) < .006)), 'src/walk.js is stale: run pipeline/2g_walk.mjs');
  const crosses = (p, q) => {
    const [a, , b] = world(p[0], 0, p[1]), [c, , d] = world(q[0], 0, q[1]);
    return rows.some(([x, z, r, s]) => {
      const side = (i, j, k, l, m, n) => (k - i) * (n - j) - (l - j) * (m - i);
      return side(a, b, c, d, x, z) * side(a, b, c, d, r, s) < 0 && side(x, z, r, s, a, b) * side(x, z, r, s, c, d) < 0;
    });
  };
  assert.ok(crosses([39, 40], [36, 40]), 'west wall');
  assert.ok(crosses([44, 60], [44, 63]), 'south wall');
  assert.ok(crosses([53, 64], [56, 64]), 'pump house');
  assert.ok(crosses([80, 92], [80, 95]), 'screen');
  assert.ok(crosses([MONUMENT[0], 93.5], [MONUMENT[0], 98]), 'monument');
  for (const [u, v] of columns) assert.ok(crosses([u - 1, v + .1], [u + 1, v + .1]), 'column');
  for (const [u, v] of benches) for (const x of [-.8, 0, .8]) {
    assert.ok(crosses([u + x, v - .8], [u + x, v + .8]), `bench at ${u}, ${v}`);
    assert.ok(!crosses([u + 1.4, v - .8], [u + 1.4, v + .8]) && !crosses([u - 1.4, v - .8], [u - 1.4, v + .8]), `beside the bench at ${u}, ${v}`);
  }
  assert.ok(!crosses([66, 64.6], [100, 64.6]) && !crosses([66, 85.3], [100, 85.3]), 'walks along the lawn');
  assert.ok(!crosses([37.2, 107.5], [37.4, 98]), 'gate');
  assert.ok(!crosses([26.5, 32], [25, 40]) && !crosses([25, 40], [26, 48]), 'west path');
  assert.ok(!crosses([47.5, 74.8], [59, 74.9]), 'walk to Gay Street');
  assert.ok(northWall.length > 4 && bedEdges.length === 6 && works.length === 15);
});

test('nothing solid stands in a lamp, a pad or the gate', () => {
  for (const [i, [u, v]] of lampPosts.entries()) {
    for (const [a, b] of lampPosts.slice(i + 1)) assert.ok(Math.hypot(a - u, b - v) > 2.5);
    for (const [a, b, w] of pads) assert.ok(Math.hypot(a - u, b - v) > w / 2 + .2, `lamp ${u}, ${v} on a pad`);
    for (const [a, b] of columns) assert.ok(Math.hypot(a - u, b - v) > .7);
  }
});
