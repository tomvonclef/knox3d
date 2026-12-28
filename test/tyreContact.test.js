import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { KINDS } from '../src/carbody.js';
import { Cars } from '../src/cars.js';

test('all four tires follow a sloping plane after overlap adjustments', () => {
  const walkAt = (x, z) => 12 + .064 * x - .049 * z;
  const spots = [[0, 0, .75], [1.2, 1.2, .75], [9, 3, -1.9], [20, 6, 2.2]];
  const fleet = new Cars({ walkAt, parkingArtifact: () => false }, spots, 0);
  assert.ok(fleet.all.some((car, i) => car.x !== spots[i][0]));
  for (const car of fleet.all) {
    const kind = KINDS[car.k];
    for (const axle of kind.ax) for (const side of [-1, 1]) {
      const p = new Vector3(side * (.975 * kind.W - .125), 0, axle).applyMatrix4(fleet.mat(car));
      assert.ok(Math.abs(p.y - walkAt(p.x, p.z)) < 1e-5);
    }
  }
});

test('garage and viaduct cars retain their explicit deck heights and grades', () => {
  const placement = { viaduct: true, px: -.04, rz: .02 };
  const fleet = new Cars({ parkingArtifact: () => false }, [
    [0, 0, 0, 18], [10, 0, 1, 24, undefined, placement]
  ], 0);
  assert.deepEqual(fleet.all.map(c => [c.y, c.px, c.rz]), [[18, 0, 0], [24, -.04, .02]]);
});
