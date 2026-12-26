import test from 'node:test';
import assert from 'node:assert/strict';
import { drape, fill, outlines, simplify, soften } from '../tools/roadMarks.js';

const N = 65;
// 255 inside the shape and 0 outside, with a soft edge one sample wide
const draw = depth => Float32Array.from({ length: N * N }, (_, i) => 255 * Math.min(1, Math.max(0, depth(i % N, Math.floor(i / N)) + .5)));
const shapes = samples => fill(outlines(samples, N, N, 127.5).map(loop => simplify(loop, .05)), .5);
const areaOf = triangles => triangles.reduce((sum, [a, b, c]) => sum + Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2, 0);
const box = (x0, y0, x1, y1) => (x, y) => Math.min(x - x0, x1 - x, y - y0, y1 - y);

test('a stripe keeps its width to a fraction of a sample, in a few triangles', () => {
  const triangles = shapes(draw(box(10.3, 20, 13.7, 50)));
  assert.ok(Math.abs(areaOf(triangles) - 3.4 * 30) < 7, String(areaOf(triangles)));
  assert.ok(triangles.length <= 10, String(triangles.length));
});

test('a ring keeps its hole, and paint inside the hole stays', () => {
  const ring = (x, y) => Math.max(6 - Math.abs(Math.hypot(x - 32, y - 32) - 20), 4 - Math.hypot(x - 32, y - 32));
  const area = areaOf(shapes(draw(ring))), wanted = Math.PI * (26 ** 2 - 14 ** 2 + 4 ** 2);
  assert.ok(Math.abs(area / wanted - 1) < .02, `${area} for ${wanted}`);
});

test('a line that runs off the grid ends on its edge, where the next grid takes over', () => {
  const across = shapes(draw(box(-9, 30, 99, 34))).flat().map(p => p[0]);
  assert.equal(Math.min(...across), 0);
  assert.equal(Math.max(...across), N - 1);
});

test('specks and empty grids give nothing', () => {
  assert.deepEqual(shapes(new Float32Array(N * N)), []);
  assert.deepEqual(fill(outlines(draw(box(10, 10, 11, 11)), N, N, 127.5), 20), []);
});

test('marks follow a slope and a crest, face up and keep their area', () => {
  // two triangles that fall away from a ridge at x = 0
  const ground = [0, 2, 0, 0, 2, 4, 4, 0, 0, 0, 2, 0, -4, 0, 0, 0, 2, 4];
  const mark = [[-1, .2], [1, .2], [1, 1], [-1, 1]], P = drape([[mark[0], mark[1], mark[2]], [mark[0], mark[2], mark[3]]], ground, .01);
  let flat = 0;
  for (let i = 0; i < P.length; i += 9) {
    const [ax, , az, bx, , bz, cx, , cz] = P.slice(i, i + 9), up = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    assert.ok(up > 0);
    flat += up / 2;
  }
  assert.ok(Math.abs(flat - 1.6) < 1e-6, String(flat));
  for (let i = 0; i < P.length; i += 3) assert.ok(Math.abs(P[i + 1] - (2 - Math.abs(P[i]) / 2 + .01)) < 1e-9);
});

test('a slanted bar with hard edges comes out as a bar, not a staircase', () => {
  const [c, s] = [Math.cos(.4), Math.sin(.4)];
  const bar = Float32Array.from({ length: N * N }, (_, i) => {
    const x = i % N - 32, y = Math.floor(i / N) - 32;
    return Math.abs(x * c + y * s) < 25 && Math.abs(y * c - x * s) < 5 ? 255 : 0;
  });
  const triangles = fill(outlines(soften(bar, N, N), N, N, 127.5).map(loop => simplify(loop, .6)), 20);
  assert.ok(triangles.length <= 8, String(triangles.length));
  assert.ok(Math.abs(areaOf(triangles) / 500 - 1) < .05, String(areaOf(triangles)));
});

test('a mark stays whole where the ground is almost flat, and is cut where it bends', () => {
  // a strip of 4 m cells whose far half climbs
  const y = x => (x > 20 ? (x - 20) * .1 : (x / 4) % 2 ? .01 : 0), ground = [];
  for (let x = 0; x < 40; x += 4) ground.push(x, y(x), 0, x, y(x), 4, x + 4, y(x + 4), 0, x + 4, y(x + 4), 0, x, y(x), 4, x + 4, y(x + 4), 4);
  const stripe = (a, b) => [[[a, 1], [b, 1], [b, 1.1]], [[a, 1], [b, 1.1], [a, 1.1]]], count = (marks, slack) => drape(marks, ground, .02, slack).length / 9;
  assert.equal(count(stripe(1, 19), .014), 2);
  assert.ok(count(stripe(1, 19), 0) > 10);
  const P = drape(stripe(1, 39), ground, .02, .014);
  assert.ok(P.length / 9 > 2 && P.length / 9 < count(stripe(1, 39), 0));
  for (let i = 0; i < P.length; i += 9) for (const f of [0, .25, .5, .75, 1]) {
    const at = k => P[i + k] + f * (P[i + 3 + k] - P[i + k]), x = at(0), i0 = Math.floor(x / 4) * 4, floor = y(i0) + (y(i0 + 4) - y(i0)) * (x - i0) / 4;
    assert.ok(at(1) - floor > .005 && at(1) - floor < .035, String(at(1) - floor));
  }
});
