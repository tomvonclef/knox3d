import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Color, Group, Vector2, Vector3 } from 'three';
import { Cars } from '../src/cars.js';
import { Geo } from '../src/common.js';
import { Roofs } from '../src/roofs.js';
import { Tiles } from '../src/street.js';

test('large roof tiles and street tiles pair each AC unit with its own shadow', () => {
  const roofs = new Roofs(h => new Color(h).toArray()), small = new Tiles();
  for (const [x, side, seed] of [[0, 23, 6], [60, 48, 1], [120, 48, 2]]) {
    const corners = [[x, 0], [x, side], [x + side, side], [x + side, 0]];
    roofs.add([corners.map(([u, v]) => new Vector2(u, v))], 54, 42, 5, seed, .36);
  }
  const inside = (x, z, [[a, , b]]) => x >= a.x && x <= b.x && z >= a.y && z <= b.y;
  const big = roofs.build(small, inside, { shadow: 4096 });
  const units = new Set(['cond', 'rtuS', 'rtuM', 'rtuL', 'tower'].map(k => big.proto(k)));
  for (const tiles of [big, small]) {
    // Before packing, only the visible stamps exist. Ignore ducts, vents and stair heads.
    const stamps = [...tiles.t.values()].flatMap(t => t.a).filter(([p]) => units.has(p));
    assert.ok(stamps.length > 0);
    const scene = new Group();
    tiles.build(undefined, scene, null, true);
    let i = 0;
    for (const { geometry: g } of scene.children) {
      const pos = g.attributes.position;
      const bounds = (start, count) => new Box3().setFromArray(pos.array.subarray(3 * start, 3 * (start + count)));
      let end = 0, shadowEnd = g.drawRange.count;
      for (const { start, count, shadowStart, shadowCount } of g.userData.roofUnits ?? []) {
        const [p, x, y, z] = stamps[i++];
        assert.ok(start >= end && count === p.n && count > 0 && start + count <= g.drawRange.count);
        assert.ok(shadowStart >= shadowEnd && shadowCount === p.sh.n && shadowCount > 0 && shadowStart + shadowCount <= pos.count);
        const visible = bounds(start, count), shadow = bounds(shadowStart, shadowCount);
        const center = new Vector3(x, y + .5, z);
        assert.ok(visible.containsPoint(center) && shadow.containsPoint(center));
        assert.ok(visible.intersectsBox(shadow));
        end = start + count;
        shadowEnd = shadowStart + shadowCount;
      }
    }
    assert.equal(i, stamps.length);
  }
});

test('landmarks mark only the vertices drawn for each unit', () => {
  const g = new Geo();
  const box = x => g.box(x, 1, 0, 1, 1, 1);
  box(0);
  g.roofUnit(() => { box(1); box(2); });
  box(3);
  g.roofUnit(() => box(4));
  box(5);
  assert.deepEqual(g.done().userData.roofUnits, [{ start: 36, count: 72 }, { start: 144, count: 36 }]);
});

test('car impacts respect height when supplied and retain the original four-argument behavior', () => {
  const cars = new Cars({ parkingArtifact: () => false }, [[0, 0, 0, 10], [0, 0, 0, 30]], 2);
  cars.load(new Group());
  const hits = [], hit = car => hits.push(car.y);
  cars.crush(0, 0, 3, hit, 30);
  assert.deepEqual(hits, [30]);
  cars.crush(0, 0, 3, hit);
  assert.deepEqual(hits, [30, 10]);
});
