import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Plane, Vector3 } from 'three';
import { facadeVisibility } from '../src/facadeVisibility.js';

const eye = new Vector3(), forward = new Vector3(0, 0, -1);
const target = new Box3(new Vector3(-4, -2, -21), new Vector3(4, 2, -19));
const left = [.2, -10, -5, -10, -3, 3], right = [5, -12, -.2, -12, -3, 3];
function frame(rows, n = forward, near = .5) {
  const f = facadeVisibility();
  f.add(rows);
  f.update(eye, new Plane(n, -near));
  return f;
}

test('overlapping facades at different depths can cover one object together', () => {
  assert.ok(!frame([left]).hides(target));
  assert.ok(!frame([right]).hides(target));
  assert.ok(frame([right, left]).hides(target));
  assert.ok(!frame([left, [5, -12, .25, -12, -3, 3]]).hides(target));
});

test('keep back faces, partial heights, foreground boxes and clipped walls out of the cover', () => {
  for (const row of [[-5,-10,5,-10,-3,3], [5,-10,-5,-10,-3,1], [5,-10,-5,-10,-1,3],
    [5,-20,-5,-20,-4,4], [5,-1,-5,-12,-3,3]]) assert.ok(!frame([row]).hides(target));
  assert.ok(!frame([left,right], forward, 9.9).hides(target));
  assert.ok(!frame([left,right], new Vector3(0,.6,-.8), 6.5).hides(target));
});

test('off-axis and overhead views cannot reuse cover from a previous frame', () => {
  const f = frame([left,right]);
  assert.ok(f.hides(target));
  for (const n of [new Vector3(0,1,0), new Vector3(0,0,1), new Vector3(1,0,0)]) {
    f.update(eye, new Plane(n,-.5));
    assert.ok(!f.hides(target));
  }
});

test('a camera looking east uses the same winding and world elevation', () => {
  const f = facadeVisibility();
  f.add([[110, 205, 110, 195, 25, 31]]);
  f.update(new Vector3(100,28,200), new Plane(new Vector3(1,0,0), -100.5));
  assert.ok(f.hides(new Box3(new Vector3(119,26,196), new Vector3(121,30,204))));
});
