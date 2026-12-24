import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { jacksonPanels, hillRail, blountWalk } from '../src/blount.js';

test('Craighead-Jackson raised panels face the street and leave a short upper field', () => {
  for (const [w, h, door] of [[.39, 1.52, false], [.409, 1.84, false], [.456, 2.03, true]]) {
    const g = new Geo();
    jacksonPanels(g, 0, 0, 0, w, h, door);
    const fields = [];
    for (let i = 0; i < g.p.length; i += 3) {
      const [x, y, z] = g.p.slice(i, i + 3);
      assert.ok(Math.abs(x) < w / 2 && y > 0 && y < h);
      assert.ok(z <= 0 && z > -.015 && g.n[i + 2] < 0);
      if (z === 0) fields.push(y);
    }
    const edges = [...new Set(fields)].sort((a, b) => a - b);
    assert.equal(edges.length, 6);
    const ratio = (edges[5] - edges[4]) / (edges[3] - edges[2]);
    assert.ok(door ? ratio > .35 && ratio < .43 : ratio > .55 && ratio < .65);
  }
});

test('five Hill Avenue rail bays follow the grade and share endpoints with the walk barriers', () => {
  const W = { groundAt: (x, z) => 22.5 - .03 * (x - 522) };
  const bays = [];
  hillRail(W, (a, b) => bays.push([a, b]));
  assert.equal(bays.length, 5);
  const [, fences] = blountWalk(W);
  const angle = .407 + Math.PI / 2;
  const world = ([x, , z]) => [510 + Math.cos(angle) * x + Math.sin(angle) * z,
    193 - Math.sin(angle) * x + Math.cos(angle) * z];
  for (const [i, [a, b]] of bays.entries()) {
    if (i) assert.deepEqual(bays[i - 1][1], a);
    assert.ok(a[1] > a[3] && b[1] > a[1]);
    const ends = [...world(a), ...world(b)];
    const barrier = fences.find(f => ends.every((n, j) => Math.abs(n - f[j]) < .001));
    assert.ok(barrier && barrier[4] <= b[3] && barrier[4] + barrier[5] > b[1] + 1.05);
  }
});
