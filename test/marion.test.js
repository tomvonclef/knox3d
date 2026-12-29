import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { marionPaint, onMarion } from '../src/marion.js';
import { PAINT } from '../src/crossings.js';
import { roadPaint } from '../src/land.js';

test('the Marion turn lane and hatched median stay inside the surveyed curb', async () => {
  const W = await loadWorld(read);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 400, top: 0, width: 150, height: 160 }).greyscale().raw().toBuffer();
  const paved = (x, z) => curb[Math.floor((z + 1024) * 2) * 150 + Math.floor((x + 824) * 2)] >= 128;
  for (const [x, z] of [[-794.75, -1006.63], [-775.36, -984.6], [-778.42, -982.53], [-771, -968]]) {
    assert.ok(paved(x, z) && onMarion(x, z) && W.inTraffic(x, z));
    assert.ok(W.cost0[W.cell(x, z)]);
    assert.equal(W.walkAt(x, z), W.groundAt(x, z));
  }
  for (const x of [-783, -765]) {
    assert.ok(!paved(x, -980) && !onMarion(x, -980));
  }

  // Inspect the actual road mesh with just the Marion approach loaded.
  const roads = W.city.roads.filter(r => r[3] === 'Marion Street');
  const city = { roads, covers: [], cross: [], lines: [], bays: [], drives: [] };
  const { position, aA, aB } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const faces = new Set();
  for (let i = 0; i < position.count; i += 3) {
    if (position.getZ(i) > -942 || position.getX(i) < -825 || position.getX(i) > -750) continue;
    if (aA.getW(i) >= 0) {
      assert.equal(aB.getY(i), -1, 'the generic centerline must be suppressed');
      continue;
    }
    const face = [i, i + 1, i + 2].map(j => [position.getX(j), position.getZ(j)]);
    const [[a, b], [c, d], [e, f]] = face;
    assert.ok(Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 0);
    const key = face.map(p => p.join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  assert.ok(faces.size > 0);
});

test('the Marion zebra, lane markings and both arrow heads have distinct faces', () => {
  const bars = [], arrows = [];
  marionPaint((x, z, u, v, width, road, kind = PAINT.white) => {
    bars.push([x, z, u, v, width, kind]);
    assert.ok(onMarion(x, z) && onMarion(u, v));
    assert.ok(Math.hypot(u - x, v - z) > .05 && width > 0);
  }, (x, y, z) => arrows.push([x, z]), () => 0);
  assert.equal(bars.filter(b => b[4] === .32).length, 41);
  assert.equal(bars.filter(b => b[4] === .34 && b[5] === PAINT.yellow).length, 11);
  assert.equal(bars.filter(b => b[4] === .69).length, 1);
  assert.equal(new Set(bars.map(b => b.join())).size, bars.length);
  assert.ok(arrows.some(([x]) => x < -777) && arrows.some(([x]) => x > -776));
  for (let i = 0; i < arrows.length; i += 3) {
    const [[a, b], [c, d], [e, f]] = arrows.slice(i, i + 3);
    assert.ok((c - a) * (f - b) - (d - b) * (e - a) < 0);
  }
});
