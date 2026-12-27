import assert from 'node:assert/strict';
import test from 'node:test';
import { deckPainter, onDeck, overlap } from '../tools/deckPaint.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`);

test('the bridge bit survives the no-parking flag and excludes crossing bars on the ground', () => {
  assert.equal(onDeck(256 + 3 * 32 + 2), true);
  assert.equal(onDeck(866), true); // Clinch Avenue
  assert.equal(onDeck(512 + 4 * 32 + 1), false); // Circle Drive
  for (const flag of [0, 98, -1, -2, -3, -4, -5]) assert.equal(onDeck(flag), false);
  for (const flag of [-.75, -1.75, -2.75, -3.75, -4.75]) assert.equal(onDeck(flag), true);
});

test('paint follows the local deck slope and skips other levels and zero-area overlaps', () => {
  // Both triangles climb 25 cm per meter. Their centers are at very different heights.
  const road = [0, 10.05, 0, 0, 10.05, 20, 20, 15.05, 0];
  const deck = [15, 13.75, 1, 16, 14, 1, 15, 13.75, 2];
  const points = overlap(road, deck);
  assert.equal(points.length, 3);
  for (const [a, b, c, u, v, w] of points) {
    close(a + b + c, 1);
    close(u + v + w, 1);
    close(20 * c, 15 + v);
    close(20 * b, 1 + w);
  }
  for (const offset of [-4, 4]) {
    assert.deepEqual(overlap(road, deck.map((x, i) => i % 3 === 1 ? x + offset : x)), []);
  }
  assert.deepEqual(overlap(road, [0, 10, 0, 20, 15, 0, 1, 10.25, -1]), []); // shared edge
  assert.deepEqual(overlap(road, [0, 10, 0, 1, 11, 0, 2, 12, 0]), []); // vertical face
});

test('a ribbon crossing two atlas charts keeps its lane coordinates and covers the seam once', () => {
  const tri = [1, 10.05, 1, 1, 10.05, 4, 5, 10.05, 3];
  // An unflagged triangle precedes the bridge ribbon.
  const attrs = new Map([
    ['position', [...tri, ...tri]], ['normal', Array(6).fill([0, 1, 0]).flat()],
    ['aA', [...Array(12).fill(0), -2, 21, 5.5, 866, -2, 24, 5.5, 866, 2, 23, 5.5, 866]],
    ['aB', [...Array(12).fill(0), ...Array(3).fill([10, 30, 0, 40]).flat()]]
  ]);
  const src = { n: 2, a: attrs, size: new Map([['position', 3], ['normal', 3], ['aA', 4], ['aB', 4]]) };
  const paint = deckPainter([src]), batches = new Map(), face = [0, 1, 0];
  // The diagonal x + z = 6 separates charts with different orientations.
  paint([0, 10, 0, 0, 10, 6, 6, 10, 0], [0, .375, 0, 0, .375, .375], [1, 0, 0], face, batches);
  paint([6, 10, 0, 0, 10, 6, 6, 10, 6], [1, .625, .625, 1, .625, .625], [0, 0, -1], face, batches);
  const batch = batches.get(src), p = batch.a.get('position'), a = batch.a.get('aA');
  assert.equal(batch.n, 3); // a quadrilateral and a triangle
  let area = 0;
  for (let i = 0; i < batch.n * 3; i++) {
    const x = p[3 * i], z = p[3 * i + 2], first = i < 6;
    assert.ok(first ? x + z <= 6 + 1e-8 : x + z >= 6 - 1e-8);
    close(a[4 * i], x - 3);
    close(a[4 * i + 1], z + 20);
    close(a[4 * i + 3], 866);
    close(batch.a.get('aB')[4 * i + 1], 30);
    close(batch.uv[2 * i], first ? x / 16 : 1 - z / 16);
    close(batch.uv[2 * i + 1], first ? (6 - z) / 16 : 1 - x / 16);
    assert.deepEqual(batch.tangent.slice(3 * i, 3 * i + 3), first ? [1, 0, 0] : [0, 0, -1]);
    assert.deepEqual(batch.face.slice(3 * i, 3 * i + 3), face);
    if (i % 3 === 0) {
      const j = 3 * i;
      const twice = (p[j + 5] - z) * (p[j + 6] - x) - (p[j + 3] - x) * (p[j + 8] - z);
      assert.ok(twice > 0);
      area += twice / 2;
    }
  }
  close(area, 6);
});
