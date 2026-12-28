import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { coverKind, readCovers } from '../src/covers.js';
import { ROWS, courtAt, kendrick, kendrickWalk, place, solidWalls, sweep } from '../src/kendrick.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const flat = ([x, z]) => {
  const a = x + 87.7, b = z + 145.2;
  return [-.91008 * a + .41443 * b, -.41443 * a - .91008 * b];
};
const build = () => { let g; const mesh = { userData: {} }; kendrick(W, geo => { g = geo; return mesh; }); return { g, mesh }; };
const { g, mesh } = build();

test('each row steps down the hill in seven houses that meet at their party walls', () => {
  for (const { houses } of ROWS) {
    assert.equal(houses.length, 7);
    houses.forEach((h, i) => {
      assert.ok(h.p <= h.a && h.a < h.b && h.b <= h.q && h.back < h.front && h.front < h.top && h.cornice < h.top);
      assert.ok(h.door > h.p && h.door < h.q && (h.door < h.a || h.door > h.b), 'the door is beside the bay');
      const up = houses[i - 1];
      if (up) { assert.equal(up.q, h.p); assert.ok(h.cornice < up.cornice && h.top < up.top && h.back < up.back); }
    });
  }
});

test('the rowhouses are finite, stay in their plot and stand in the ground', () => {
  assert.ok(g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 130000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.p.length; i += 3) {
    const [u, v] = flat([g.p[i], g.p[i + 2]]);
    assert.ok(u > -.8 && u < 49 && v > -18.6 && v < 13.4, `${u}, ${v}`);
    assert.ok(g.p[i + 1] > 27 && g.p[i + 1] < 46);
  }
  assert.equal(mesh.name, 'kendrick_place');
});

test('the bay roofs and courtyard arches leave no zero-length normals', () => {
  for (let i = 0; i < g.n.length; i += 3) {
    if (Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) < .99) assert.fail('Invalid normal at vertex ' + i / 3);
  }
});

test('a profile keeps its distance from both walls at a corner', () => {
  const s = new Geo();
  sweep(s, [[0, 0], [0, 5], [3, 8]], [[.4, 1], [.4, 2]], false);
  const n = flat(place(0, 0)), far = [];
  for (let i = 0; i < s.p.length; i += 3) far.push(flat([s.p[i], s.p[i + 2]]).map((q, j) => q - n[j]));
  assert.equal(s.p.length / 9, 4);
  for (const [u, v] of far) {
    const a = -u, b = (v - 5 - u) / Math.SQRT2;       // meters out from each wall's line
    assert.ok(Math.abs(Math.max(a, b) - .4) < .002, `${a}, ${b}`);
  }
});

test('walls and the gate stop a walker and are written to the walk file', () => {
  const walls = kendrickWalk(W)[1];
  for (const row of walls) assert.ok(FENCES.some(f => f.every((v, i) => Math.abs(v - row[i]) < .006)));
  const crosses = (u0, v0, u1, v1) => walls.some(w => {
    const [a, b, c, d] = [flat(w.slice(0, 2)), flat(w.slice(2, 4)), [u0, v0], [u1, v1]];
    const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  });
  assert.ok(crosses(-1, -2.8, 2, -2.8), 'gate');
  assert.ok(crosses(47, -2.8, 50, -2.8), 'wall at the west end');
  for (const u of [.6, 6, 13, 21, 29.7, 37, 43.7, 47.8]) { assert.ok(crosses(u, 14, u, 5)); assert.ok(crosses(u, -18, u, -9)); assert.ok(crosses(u, -2.8, u, 4)); }
  for (const u of [2, 20, 45]) assert.ok(courtAt(W, u, -2.8) >= W.groundAt(...place(u, -2.8)));
});

test('the hidden-wall spans are inside the houses', () => {
  for (const [x, z, a, b, lo, hi] of solidWalls()) {
    const p = flat([x, z]), q = flat([a, b]);
    const row = ROWS.find(r => [p, q].every(([, v]) => v > Math.min(r.court, r.wall) - .01 && v < Math.max(r.court, r.wall) + .01));
    assert.ok(row && lo < hi);
    for (const h of row.houses) if (h.q > Math.min(p[0], q[0]) + .01 && h.p < Math.max(p[0], q[0]) - .01) assert.ok(hi < h.back);
  }
});

test('the lid and the drain at the gate match the photograph', () => {
  const near = (name, u, v) => readCovers(W.city).find(c => { const [a, b] = flat([c.x, c.z]); return c.kind === coverKind(name) && Math.hypot(a - u, b - v) < .5; });
  const lid = near('manhole', -.8, -1.8), drain = near('channel', -.7, -1.25);
  assert.ok(lid && drain, 'the drain leaves the foot of the corner downpipe');
  const dx = lid.x - drain.x, dz = lid.z - drain.z;
  const separation = Math.abs(dx * drain.ux + dz * drain.uz) - (drain.along + lid.along) / 2;
  assert.ok(separation > .05, 'the channel clears the lid by at least 5 cm');
});
