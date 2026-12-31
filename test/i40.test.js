import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes } from '../src/decks.js';
import { Geo } from '../src/common.js';
import { oakBarriers, oakPier, oakShoulders, solidBarrier, westboundBarriers, westboundShoulders } from '../src/i40.js';

const W = await loadWorld(read);

test('concrete parapets bound the westbound shoulders and leave the ramp open', () => {
  const { D, on } = deckShapes(W.city.decks);
  const d = westboundShoulders(D), g = new Geo();
  assert.equal(d.P.length, 27);
  assert.equal(d.hi[18] - d.lo[18], 22.6);
  assert.equal(d.hi.at(-1), 7.5);
  assert.equal(solidBarrier(13, 1), false);
  for (const s of [-1, 1]) {
    for (const [i, [x, y, z]] of d.P.entries()) {
      if (!solidBarrier(i, s)) continue;
      const v = s < 0 ? d.lo[i] : d.hi[i];
      assert.ok(!on(x + d.side[i][0] * v, y, z + d.side[i][1] * v, d));
    }
  }
  westboundBarriers(g, d, .052);
  const seen = new Set();
  let caps = 0, coping = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    const p = [0, 3, 6].map(j => new Vector3().fromArray(g.p, i + j));
    const [a, b, c] = p;
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    assert.ok(n.lengthSq() > 1e-9);
    const key = p.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!seen.has(key));
    seen.add(key);
    // Coping faces up. The four caps are transverse to the roadway,
    // with their lower heels at the outsides of the fascias.
    n.normalize();
    if (Math.abs(n.y) > .99) {
      assert.ok(n.y > 0);
      coping++;
    }
    for (const [j, s] of [[8, -1], [15, 1], [26, -1], [26, 1]]) {
      const [x, y, z] = d.P[j], [dx, dz] = d.side[j], v = s < 0 ? d.lo[j] : d.hi[j];
      if (a.distanceTo(new Vector3(x + dx * v, y + .05, z + dz * v)) > .001) continue;
      const dot = n.x * dz - n.z * dx;
      if (Math.abs(dot) < .99) continue;
      assert.equal(Math.sign(dot), j === 26 ? 1 : -1);
      caps++;
    }
  }
  assert.equal(caps, 16);
  assert.equal(coping, 58);
  assert.equal(seen.size, (18 + 11) * 10 + 4 * 4);
  for (const side of [-1, 1]) for (let i = 16; i <= 22; i++) {
    const [x, y, z] = d.P[i];
    const X = x + d.side[i][0] * side * 9, Z = z + d.side[i][1] * side * 9;
    assert.ok(Math.abs(y - W.surfAt(X, Z)) < .15);
    assert.equal(W.walkAt(X, Z), W.groundAt(X, Z));
  }
  assert.ok(W.cost0[W.cell(-625.8, -766)]);
  assert.equal(W.walkAt(-625.8, -766), W.groundAt(-625.8, -766));
});

test('the ramp above Oak has continuous shoulders and keeps the avenue open', () => {
  const { D, on } = deckShapes(W.city.decks);
  const d = oakShoulders(D), g = new Geo();
  assert.equal(d.P.length, 40);
  assert.equal(d.lo[12], -3.6);
  assert.equal(d.hi[12], 6.6);
  for (const i of [0, 26, 39]) assert.deepEqual([d.lo[i], d.hi[i]], [-4, 4]);
  for (let i = 2; i <= 24; i++) {
    const [x, y, z] = d.P[i], [u, v] = d.side[i];
    assert.equal(d.hi[i] - d.lo[i], 10.2);
    for (const t of [d.lo[i], d.hi[i]]) assert.ok(!on(x + u * t, y, z + v * t, d));
    const [a, , b] = oakPier(d, i);
    assert.ok(Math.abs((a - x) * u + (b - z) * v - d.lo[i] - 5.1) < 1e-6);
  }
  oakBarriers(g, d, .028);
  const seen = new Set();
  for (let i = 0; i < g.p.length; i += 9) {
    const p = [0, 3, 6].map(j => new Vector3().fromArray(g.p, i + j));
    const [a, b, c] = p;
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    assert.ok(n.lengthSq() > 1e-9);
    const key = p.map(v => v.toArray().join()).sort().join('/');
    assert.ok(!seen.has(key));
    seen.add(key);
    assert.ok(n.normalize().y > -.99);
  }
  assert.equal(seen.size, 24 * 2 * 10 + 4 * 4);
  for (const [x,z] of [[-595,-595],[-595,-589],[-597,-581]]) {
    assert.ok(Math.abs(W.surfAt(x,z) - 33.7) < .15);
  }
  for (const x of [-605,-603,-601,-599,-597,-595]) {
    const z = -592.9 + .4125 * (x + 602.85);
    assert.equal(W.walkAt(x,z), W.groundAt(x,z));
    assert.ok(W.cost0[W.cell(x,z)]);
  }
});
