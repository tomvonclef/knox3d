import assert from 'node:assert/strict';
import test from 'node:test';
import { pointInDecimeterRing, pointInPolygon } from '../src/geom2d.js';
import { inside as campusInside } from '../src/campusPlan.js';
import { within as partsWithin } from '../tools/parts.js';

test('pointInPolygon handles convex, concave, and empty polygons', () => {
  const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
  assert.equal(pointInPolygon(square, 5, 5), true);
  assert.equal(pointInPolygon(square, -1, 5), false);
  assert.equal(pointInPolygon(square, 11, 5), false);
  assert.equal(pointInPolygon(square, 5, -0.1), false);

  // L-shaped concave polygon
  const lShape = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]];
  assert.equal(pointInPolygon(lShape, 2, 8), true);
  assert.equal(pointInPolygon(lShape, 8, 2), true);
  assert.equal(pointInPolygon(lShape, 8, 8), false);

  // Reversed winding gives identical containment
  assert.equal(pointInPolygon(lShape.toReversed(), 2, 8), true);
  assert.equal(pointInPolygon(lShape.toReversed(), 8, 8), false);
  assert.equal(pointInPolygon([], 0, 0), false);
});

test('pointInDecimeterRing scales meters to decimeter rings and matches re-exports', () => {
  // 10 m x 10 m square in decimeters: [0..100] x [0..100]
  const ring = [0, 0, 100, 0, 100, 100, 0, 100];
  for (const fn of [pointInDecimeterRing, campusInside, partsWithin]) {
    assert.equal(fn(ring, 5, 5), true);
    assert.equal(fn(ring, 0.1, 9.9), true);
    assert.equal(fn(ring, 10.1, 5), false);
    assert.equal(fn(ring, -0.1, 5), false);
    assert.equal(fn([], 0, 0), false);
  }
});
