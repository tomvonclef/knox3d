import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { onCouncil } from '../src/councilPlace.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('Council Place shoulder lines stay on the widened pavement through the bend', async () => {
  const W = await loadWorld(read);
  const roads = W.city.roads.filter(r => r[3] === 'Council Place Southeast');
  const city = { roads, cross: [], decks: [], bays: [], lines: [], drives: [], covers: [] };
  const { position: p, aA } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 3680, top: 3288, width: 60, height: 60 }).greyscale().raw().toBuffer();
  const faces = new Set();
  for (let i = 0; i < p.count; i += 3) {
    if (aA.getW(i) !== -1 || Math.hypot(p.getX(i) - 831, p.getZ(i) - 636) > 19) continue;
    const face = [i, i + 1, i + 2].map(j => [p.getX(j), p.getY(j), p.getZ(j)]);
    const [[a, , b], [c, , d], [e, , f]] = face;
    assert.ok(Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-6);
    const key = face.map(v => v.join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
    for (let s = 0; s <= 10; s++) for (let t = 0; t <= 10 - s; t++) {
      const [x, y, z] = face[0].map((v, j) => (v * (10 - s - t) + face[1][j] * s + face[2][j] * t) / 10);
      const ground = W.groundAt(x, z);
      assert.ok(y - ground > .025 && y - ground < .08);
      assert.ok(onCouncil(x, z) && W.inTraffic(x, z));
      assert.equal(W.walkAt(x, z), ground);
      assert.ok(W.cost0[W.cell(x, z)] > 0);
      assert.ok(curb[Math.floor((z - 620) * 2) * 60 + Math.floor((x - 816) * 2)] >= 128);
    }
  }
  assert.equal(faces.size, 158);
  assert.ok(!onCouncil(830, 627));
});
