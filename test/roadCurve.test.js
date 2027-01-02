import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { joinEnds, rounded } from '../src/roadCurve.js';
import { neylandBarrier } from '../src/parkwayBend.js';
import { FENCES } from '../src/walk.js';

const W = await loadWorld(read);

test('a corner becomes a curve within half a meter of it and keeps the stations', () => {
  const line = [[0, 0], [30, 0], [55, 15], [55.5, 15.1], [80, 50]], [p, s] = rounded(line);
  assert.deepEqual([p[0], p.at(-1)], [line[0], line.at(-1)]);
  assert.ok(Math.abs(s.at(-1) - line.slice(1).reduce((l, [x, z], i) => l + Math.hypot(x - line[i][0], z - line[i][1]), 0)) < 1e-9);
  for (let i = 1; i < s.length; i++) assert.ok(s[i] > s[i - 1]);
  for (const [x, z] of line) assert.ok(Math.min(...p.slice(1).map(([c, d], i) => {
    const [a, b] = p[i], u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v)));
    return Math.hypot(a + u * t - x, b + v * t - z);
  })) <= .51);
  const turn = i => Math.abs(Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) - Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]));
  for (let i = 1; i + 1 < p.length; i++) if (p[i][0] < 50) assert.ok(turn(i) < .25);
  assert.deepEqual(rounded(line, () => true)[0], line);
});

test('two ways that carry on from each other share a direction where they meet', () => {
  const a = { p: [[0, 0], [10, 0]] }, b = { p: [[10, 0], [20, 2]] }, c = { p: [[20, 2], [20, 30]] };
  joinEnds([a, b, c]);
  assert.deepEqual([a.onward[1].map(v => +v.toFixed(3)), b.onward[0].map(v => +v.toFixed(3))], [[.981, .196], [1, 0]]);
  assert.ok(!b.onward[1] && !c.onward); // a corner stays one
});

test('the Neyland Drive barrier keeps off the lanes and stops walkers', () => {
  const rows = neylandBarrier(W), ways = W.city.roads.filter(r => r[3] === 'Neyland Drive' && r[5]);
  assert.ok(rows.length > 90);
  for (const row of rows) {
    assert.ok(FENCES.some(f => row.every((v, i) => Math.abs(v - f[i]) < .0051)));
    for (const [line] of ways) for (let i = 0; i + 3 < line.length; i += 2) {
      const [a, b, c, d] = line.slice(i, i + 4).map(v => v / 10), u = c - a, v = d - b;
      const t = Math.min(1, Math.max(0, ((row[0] - a) * u + (row[1] - b) * v) / (u * u + v * v)));
      assert.ok(Math.hypot(a + u * t - row[0], b + v * t - row[1]) > 3.3);
    }
  }
});
