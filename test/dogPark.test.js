// PetSafe Downtown Dog Park: src/dogPark.js
import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { CHAIN, GATEWAY, PLAZA, dogParkGeo, dogParkLamps, dogParkWalk } from '../src/dogPark.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = dogParkGeo(new Geo(), W), rows = dogParkWalk(W);

test('the park is finite, light enough to stream and stands on the ground', () => {
  assert.ok(g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 50000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.p.length; i += 3) {
    const up = g.p[i + 1] - W.groundAt(g.p[i], g.p[i + 2]);
    assert.ok(up > -.9 && up < 31, `${up} m from the ground at ${g.p[i]}, ${g.p[i + 2]}`);
  }
});

test('no triangle is without area', () => {
  let flat = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    const a = [0, 1, 2].map(k => g.p[i + 3 + k] - g.p[i + k]), b = [0, 1, 2].map(k => g.p[i + 6 + k] - g.p[i + k]);
    if (Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) < 1e-9) flat++;
  }
  assert.equal(flat, 0);
});

// Everywhere a person 50 cm wide can get to from a start, on a grid, without crossing a fence
const D = .25, BODY = .25;
function walkFrom(from) {
  const gap = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(a + u * t - x, b + v * t - z); };
  const key = (i, j) => i * 1000 + j, open = (i, j) => rows.every(r => gap(276 + i * D, -676 + j * D, r) > BODY);
  const first = [Math.round((from[0] - 276) / D), Math.round((from[1] + 676) / D)], seen = new Set([key(...first)]), todo = [first];
  while (todo.length) {
    const [i, j] = todo.pop();
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a > 300 || b > 560 || seen.has(key(a, b)) || !open(a, b)) continue;
      seen.add(key(a, b)); todo.push([a, b]);
    }
  }
  return (x, z) => seen.has(key(Math.round((x - 276) / D), Math.round((z + 676) / D)));
}

test('the fence has no way in but the gates, and both let a walker through', () => {
  const large = [306, -625], small = [322, -566], street = walkFrom(GATEWAY.at(0, 2.5));
  for (const p of [large, small, GATEWAY.at(0, -1), PLAZA.at(0, -1), PLAZA.at(0, 2.5)]) assert.ok(street(...p), `${p}`);
  // Shut the openings one entrance at a time
  const shut = (...walls) => { rows.push(...walls.map(([a, b]) => [...a, ...b])); const reach = walkFrom(GATEWAY.at(0, 2.5)); rows.splice(-walls.length); return reach; };
  const front = [GATEWAY.at(-1.59, 0), GATEWAY.at(1.59, 0)], plaza = [PLAZA.at(-1.59, 0), PLAZA.at(1.59, 0)];
  assert.ok(shut(front)(...large) && shut(front)(...small), 'through the plaza gate');
  assert.ok(shut(plaza)(...large), 'through the gateway');
  const both = shut(front, plaza);
  assert.ok(!both(...large) && !both(...small), 'closed all the way round');
});

test('the game has these barriers', () => {
  const near = FENCES.filter(f => f[0] > 283 && f[0] < 341 && f[1] > -671 && f[1] < -543);
  for (const row of rows) assert.ok(near.some(f => f.every((n, i) => Math.abs(n - row[i]) < .006)), `${row}`);
});

test('generated street furniture keeps clear of the fences, and the lamps light up', () => {
  const lamps = lampPlan(W, roadIndex(W)), own = dogParkLamps(W);
  for (const [x, y, z] of own) assert.ok(lamps.some(l => l[0] === x && l[1] === y && l[2] === z && l[4] === 9));
  for (const [x, , z, , kind] of lamps) if (kind !== 9) for (const [a, b, c, d] of rows) {
    const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)));
    assert.ok(Math.hypot(a + u * t - x, b + v * t - z) > .5, `a street lamp at ${x}, ${z}`);
  }
});

test('the tall fence closes the side along the creek on dry, drawn ground', () => {
  for (const [x, z] of CHAIN) assert.ok(W.groundAt(x, z) > 18.5, `${x}, ${z}`);
});
