import test from 'node:test';
import assert from 'node:assert/strict';
import { Color } from 'three';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { deckOf, garageLook, garages } from '../src/garages.js';

test('garage light footings sit flush or slightly embedded across the whole base', async () => {
  const W = await loadWorld(read);
  const base = new Color('#5d605e');
  let count = 0;
  for (const part of W.city.parts.filter(p => garageLook(p)?.poles)) {
    const deck = deckOf(part), points = new Set();
    garages({ ...W, city: { parts: [part] } }, G => {
      // Downward-facing cylinder caps include each centre and every rim vertex.
      for (let i = 0; i < G.p.length; i += 3) {
        if (G.n[i+1] > -.999 || G.c[i] !== base.r || G.c[i+1] !== base.g || G.c[i+2] !== base.b) continue;
        const [x,y,z] = G.p.slice(i,i+3), depth = deck.at(x,z) - y;
        if (depth < -.5) continue; // shaft cap inside the footing
        assert.ok(depth >= -1e-5 && depth < .05, 'embedment ' + depth + ' at ' + [x,z]);
        points.add([x.toFixed(4),z.toFixed(4)].join());
      }
      return {};
    });
    count += points.size / 11; // ten-sided base plus centre
  }
  assert.equal(count, 11);
});
