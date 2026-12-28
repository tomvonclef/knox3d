import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { graveyardWalk, place, slabs, stones } from '../src/graveyard.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = stones(new Geo(), W);
const flat = (x, z) => [(x - 382) * .9092 - (z + 168.2) * .4163, (x - 382) * .4163 + (z + 168.2) * .9092];

test('the graves are finite, light enough to stream and inside the lawn', () => {
  assert.ok(g.p.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 30000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `normal ${i / 3}`);
  for (let i = 0; i < g.p.length; i += 3) {
    const [u, v] = flat(g.p[i], g.p[i + 2]);
    assert.ok(u > -.5 && u < 36.5 && v > -46 && v < -2.8, `${u}, ${v}`);
    assert.ok(!(u > 23.3 && v > -18), 'clear of the hall');
    const up = g.p[i + 1] - W.groundAt(g.p[i], g.p[i + 2]);
    assert.ok(up > -.9 && up < 3, `${up} m from the ground`);
  }
});

test('headstones stand apart from each other and from the tree trunks', () => {
  slabs.forEach(([u, v, h], i) => {
    assert.ok(h >= .25 && h < 1.3);
    for (const [a, b] of slabs.slice(i + 1)) assert.ok(Math.hypot(a - u, b - v) > .09);
  });
  const { trees, nTrees } = W;
  for (let i = 0; i < nTrees; i++) {
    const [u, v] = flat(trees.x[i] / 10, trees.z[i] / 10);
    if (u > -1 && u < 37 && v > -46 && v < -3) for (const s of slabs) assert.ok(Math.hypot(s[0] - u, s[1] - v) > .6, `${s} at a trunk`);
  }
});

test('monuments and taller stones stop a walker, and the path stays open', () => {
  const rows = graveyardWalk(W);
  for (const row of rows) assert.ok(FENCES.some(f => f.every((n, i) => Math.abs(n - row[i]) < .006)));
  const crosses = (a, b) => rows.some(w => {
    const c = [w[0], w[1]], d = [w[2], w[3]], side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  });
  assert.ok(crosses(place(12.8, -19.6), place(14.8, -19.6)), 'obelisk');
  assert.ok(crosses(place(10, -4), place(10, -2)), 'ramp railing');
  assert.ok(!crosses(place(4, -4), place(4, -15)), 'flagstones');
});
