import assert from 'node:assert/strict';
import test from 'node:test';
import { roadPaint } from '../src/land.js';
import { fifthBulbs, fifthDeck, fifthProfile, fifthWalk } from '../src/fifth.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('Fifth Avenue bridge carries its paint without parking overlays', () => {
  const vertices = (name, bridge) => {
    const roads = [[[-5072, -10213, -6339, -9451, -6435, -9423], 110, 3, name, bridge, 0, 0]];
    const city = { roads, cross: [], decks: [] };
    const W = { city, groundAt: () => 25, walkAt: () => 27 };
    const pos = roadPaint(W, {}, [], () => false).geometry.attributes.position;
    return Array.from({ length: pos.count }, (_, i) => pos.getZ(i)).filter(z => z < -940).length;
  };
  assert.equal(vertices('West 5th Avenue', 1), 0);
  assert.ok(vertices('West 5th Avenue', 0) > 0);
  assert.ok(vertices('Other Street', 1) > 0);
});

test('the service road has diagonal hatching and no centre stripe or zebra crossing', () => {
  const roads = [[[-6049, -9236, -6636, -9300, -6674, -9363], 85, 4, 'West 5th Avenue', 0, 0, 0]];
  const city = { roads, cross: [[-6508, -9286, 1]], decks: [] };
  const W = { city, groundAt: () => 25 };
  const { position, aA, aB } = roadPaint(W, {}, [], () => false).geometry.attributes;
  let hatch = 0, median = 0;
  for (let j = 0; j < position.count; j++) {
    const x = position.getX(j), z = position.getZ(j), type = aA.getW(j);
    if (type > 0) assert.ok(aB.getY(j) < 0);
    if (type === -1 && x > -691 && x < -674 && z > -929 && aA.getZ(j) > .12) hatch++;
    if (type === -5) median++;
    if (type < 0) assert.ok(Math.hypot(x + 650.8, z + 928.6) > 4);
  }
  assert.equal(hatch, 30);
  assert.ok(median > 0);
});

test('West 5th Avenue has a crowned deck, two raised walks and paired edge barriers', async () => {
  const W = await loadWorld(read), src = W.city.decks.find(d => d[3] === 'West 5th Avenue');
  const profile = fifthProfile(src), [walks, rails] = fifthWalk(W);
  const top = [];
  fifthDeck(src, new Geo(), (...vertices) => top.push(...vertices));
  // The shader uses upward normals on both sides of the crown.
  // Reversed triangles make half the deck face away from the sun.
  for (let i = 0; i < top.length; i += 3) {
    const [[a], [b], [c]] = top.slice(i, i + 3);
    assert.ok((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0);
  }
  assert.equal(profile.length, 27);
  assert.equal(walks.length, 78);
  assert.equal(rails.length, 46);
  for (const { point, s } of profile) {
    const row = top.filter(([, , t]) => t === s);
    const y = u => row.filter(([, x]) => x === u).map(([p]) => p[1]);
    assert.equal(y(0)[0], point(0)[1]);
    for (const side of [-1, 1]) {
      const heights = y(side * 6.06);
      assert.ok(Math.abs(Math.min(...heights) - point(0)[1] + .08484) < .001);
      assert.ok(Math.abs(Math.max(...heights) - point(0)[1] - .067) < .001);
    }
  }
  assert.ok(Math.abs(profile[15].point(0)[1] - 28.885) < .001);
  assert.ok(Math.abs(profile[19].point(0)[1] - 27.727) < .001);
  for (const [x, z, u, v, y, h] of rails) {
    assert.ok(Math.hypot(x - u, z - v) < 7);
    assert.ok(h >= 1.2 && y > 26);
  }
});

test('West 5th uses the three survey light clusters and leaves empty curb cuts clear', async () => {
  const W = await loadWorld(read);
  const heads = fifthBulbs(W, new Geo());
  assert.deepEqual(heads, fifthBulbs(W));
  const survey = [[-513.59, 39.08, -1024.8], [-556.81, 38.55, -984.88], [-605.65, 36.57, -971.61]];
  assert.equal(heads.length, survey.length);
  heads.forEach((head, i) => assert.ok(head.every((v, j) => Math.abs(v - survey[i][j]) < .02)));
  for (const [x, z] of [[-641.2, -932.2], [-680.2, -947.8], [-643.2, -935.2]]) assert.ok(W.parkingArtifact(x, z));
});
