import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { blackstockCrossing, marionPaint, onMarion } from '../src/marion.js';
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

test('the Blackstock zebra and diagonal ladder reach the flared ramps and stay on the road', async () => {
  const W = await loadWorld(read);
  const roads = W.city.roads.filter(r => (r[3] === 'Blackstock Avenue Southwest' && r[0][0] === -7732)
    || (r[3] === 'West 5th Avenue' && r[0][0] === -6435));
  const cross = W.city.cross.filter(([x, z]) => x === -7731 && z === -9397 || x === -7543 && z === -9477);
  assert.equal(cross.length, 2);
  const bars = [];
  for (const [x, z] of cross) {
    assert.ok(blackstockCrossing(x / 10, z / 10, (...args) => bars.push(args)));
  }
  assert.equal(bars.filter(([x]) => x < -758.5).length, 50); // 49 stripes and the stop line
  assert.equal(bars.length, 66); // two rails and 14 rungs on the east side
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 416, top: 88, width: 200, height: 200 }).greyscale().raw().toBuffer();
  const paved = (x, z) => {
    const X = (x + 816) * 2 - .5, Z = (z + 980) * 2 - .5;
    const i = Math.floor(X), j = Math.floor(Z), k = i + j * 200, a = X - i, b = Z - j;
    return (1 - b) * ((1 - a) * curb[k] + a * curb[k + 1])
      + b * ((1 - a) * curb[k + 200] + a * curb[k + 201]) >= 128;
  };
  for (const [x, z] of [[-787.8, -944.3], [-759, -936], [-751.6, -957], [-756.7, -936], [-763, -916]]) {
    assert.ok(paved(x, z) && onMarion(x, z) && W.inTraffic(x, z));
    assert.ok(W.cost0[W.cell(x, z)]);
    assert.equal(W.walkAt(x, z), W.groundAt(x, z));
  }
  for (const [x, z] of [[-752.1, -934.4], [-750.4, -959.9], [-759, -931.6], [-790.4, -942.4]]) {
    assert.ok(!paved(x, z) && !onMarion(x, z), 'signal base behind curb');
  }
  const city = { roads, covers: [], cross, lines: [], bays: [], drives: [] };
  const { position, aA, aB } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const faces = new Set();
  for (let i = 0; i < position.count; i += 3) {
    if (aA.getW(i) >= 0 && aA.getZ(i) === 5.5 && aA.getY(i) < 18) {
      assert.ok(aB.getX(i) > 17.7, 'lane dividers end before the angled stop line');
    }
    if (aA.getW(i) !== -1 || Math.abs(position.getX(i) + 771) > 24 || Math.abs(position.getZ(i) + 945) > 15) continue;
    const face = [i, i + 1, i + 2].map(j => [position.getX(j), position.getZ(j)]);
    for (const [x, z] of face) assert.ok(paved(x, z), 'paint on asphalt');
    const [[a, b], [c, d], [e, f]] = face;
    assert.ok(Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 0);
    faces.add(face.map(p => p.join()).sort().join('/'));
  }
  assert.equal(faces.size, 194);
});
