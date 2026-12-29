import assert from 'node:assert/strict';
import test from 'node:test';
import { krutch, krutchStreams, krutchWalk } from '../src/krutch.js';
import { FALL, bedAt, bedEdges, footing, krutchBeds, northWall, westWall } from '../src/krutchBanks.js';
import { MONUMENT, columns, jets, lampPosts, pads } from '../src/krutchFixtures.js';
import { A, X, Z, grade, local, world } from '../src/krutchGround.js';
import { krutchCrowns, krutchShrubs, replacedInKrutch } from '../src/krutchTrees.js';
import { krutchDrops } from '../src/krutchWater.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
let park;
krutch(W, (g, x, y, z, turn) => { park = { g, at: [x, y, z, turn] }; return { parent: { add() {} } }; });

test('the park is one finite mesh without empty or repeated triangles', () => {
  const { g, at } = park;
  assert.deepEqual(at, [X, 0, Z, A]);
  assert.ok(g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 140000, `${g.p.length / 9} triangles`);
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

test('the streams run downhill between the three ponds', () => {
  const p = krutchStreams(), heights = p.filter((_, i) => i % 3 === 1);
  assert.equal(p.length % 9, 0);
  assert.ok(Math.min(...heights) >= 35.589 && Math.max(...heights) <= 36.678);
  const levels = W.city.ponds.flatMap(([polys, y]) => polys.map(q => [q[0][0] / 10, q[0][1] / 10, y + .12]))
    .filter(([x, z]) => Math.hypot(x - 140, z + 180) < 60).map(q => +q[2].toFixed(3)).sort();
  assert.deepEqual(levels, [35.59, 36.34, 36.56]);
  assert.equal(FALL.water, levels[2]);
});

test('drops land at the water and the jets stay under a meter', () => {
  const drops = krutchDrops(W);
  assert.ok(drops.length < 2500);
  for (const [[x, y, z], a, up, b, t] of drops) {
    const end = y + up * t - 4.905 * t * t;
    assert.ok(t > 0 && t < 1.2 && [x, y, z, a, b].every(Number.isFinite));
    assert.ok(Math.abs(end - (y > 37 ? FALL.water : y)) < .001, `ends at ${end}`);
    assert.ok(up * up / 19.62 < .8);
  }
  for (const [u, v] of jets) assert.ok(u > 102.9 && u < 105.6 && v > 71.4 && v < 78.6, 'inside the mapped fountain');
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
  assert.ok(!crosses([37.2, 107.5], [37.4, 98]), 'gate');
  assert.ok(!crosses([26.5, 32], [25, 40]) && !crosses([25, 40], [26, 48]), 'west path');
  assert.ok(!crosses([47.5, 74.8], [59, 74.9]), 'walk to Gay Street');
  assert.ok(northWall.length > 4 && bedEdges.length === 3 && pads.length === 7);
});

test('nothing solid stands in a lamp, a pad or the gate', () => {
  for (const [i, [u, v]] of lampPosts.entries()) {
    for (const [a, b] of lampPosts.slice(i + 1)) assert.ok(Math.hypot(a - u, b - v) > 2.5);
    for (const [a, b, w] of pads) assert.ok(Math.hypot(a - u, b - v) > w / 2 + .2, `lamp ${u}, ${v} on a pad`);
    for (const [a, b] of columns) assert.ok(Math.hypot(a - u, b - v) > .7);
  }
});
