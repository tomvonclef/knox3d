import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, Vector3 } from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { jacksonStall, jacksonLotPaint, lotLights, lotPoint, lotBulbs, lotFixtures } from '../src/jacksonLot.js';

const W = await loadWorld(read);

test('Jackson lot leaves the centre drive open and preserves parking outside its footprint', () => {
  const dividers = [];
  jacksonLotPaint((x, z, u, v, width, r, type) => dividers.push({ x, z, u, v, type }));
  assert.equal(dividers.filter(d => d.type === 5).length, 2);
  const along = (x, z) => (x - 111) * Math.cos(.659) - (z + 736) * Math.sin(.659);
  for (const { x, z, u, v, type } of dividers) {
    assert.ok([x, z, u, v].every(Number.isFinite));
    if (type === 5) continue;
    const a = along(x, z), b = along(u, v);
    if (Math.max(a, b) < 96 || Math.min(a, b) > 96) continue;
    assert.ok((x - 111) * Math.sin(.659) + (z + 736) * Math.cos(.659) < -77);
  }
  assert.ok(!jacksonStall(...lotPoint(109, -35)));
  assert.ok(!jacksonStall(...lotPoint(90, -89)));
});

test('Jackson car footprints miss each other, the three lights and the entrance', () => {
  const bodies = [], cars = W.cars.cars;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10;
    if (!jacksonStall(x, z) || W.parkingArtifact(x, z)) continue;
    const box = new OBB(new Vector3(), new Vector3(.93, 1, 2.35));
    box.applyMatrix4(new Matrix4().makeRotationY(Math.PI / 2 - cars[i + 2] * Math.PI / 180).setPosition(x, 0, z));
    assert.ok(!bodies.some(b => b.intersectsOBB(box)), 'overlap ' + [x, z]);
    for (const [u, v] of lotLights) {
      const [a, b] = lotPoint(u, v);
      const p = new Vector3(a, 0, b);
      assert.ok(box.clampPoint(p, new Vector3()).distanceTo(p) > .327, 'lamp ' + [x, z]);
    }
    bodies.push(box);
  }
  assert.equal(bodies.length, 17);
  assert.ok(W.parkingArtifact(165.8, -831.2));
  assert.ok(W.parkingArtifact(181.2, -841.2));
  assert.equal(lotBulbs.length, 6);
  const g = new Geo();
  lotFixtures(g, W);
  assert.ok(g.p.every(Number.isFinite));
});
