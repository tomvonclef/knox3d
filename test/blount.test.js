import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { jacksonPanels } from '../src/blount.js';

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
