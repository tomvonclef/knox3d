import assert from 'node:assert/strict';
import test from 'node:test';
import { campusMasts, campusPaint, campusPoint, campusSignals } from '../src/cumberland.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);

test('Cumberland local stations start at Agee and follow the mapped approach to Circle Drive', () => {
  assert.deepEqual(campusPoint(0, 0), [-745.1, 502.5]);
  const [x, z] = campusPoint(Math.hypot(82.2, 31.5), 0);
  assert.ok(Math.hypot(x + 662.9, z - 471) < .001);
});

test('Cumberland has two solid yellow lines, a white turn line and open junctions', () => {
  const bars = [];
  campusPaint((x, z, u, v, width, road, kind) => bars.push({ x, z, u, v, width, kind }));
  const across = station => {
    const [a, b] = campusPoint(station, 0), [c, d] = campusPoint(station, 1);
    const s = (x, z) => (x - a) * (d - b) - (z - b) * (c - a);
    return bars.filter(({ x, z, u, v }) => s(x, z) * s(u, v) < 0);
  };
  for (const t of [15, 48, 80]) {
    const lines = across(t);
    assert.equal(lines.filter(({ kind }) => kind === 5).length, 2);
    assert.equal(lines.filter(l => l.kind === 1 && Math.hypot(l.u - l.x, l.v - l.z) > 50).length, 1);
  }
  for (const t of [0, 96, 115]) assert.ok(across(t).every(l => l.kind !== 5));
  assert.equal(bars.filter(l => l.kind === 3).length, 4);
});

test('both overhead signal arms clear the pavement and the curb detections stay suppressed', () => {
  const g = new Geo();
  campusSignals(g, W);
  assert.ok(g.p.length > 0 && g.p.every(Number.isFinite));
  for (const { a, heads, y } of campusMasts) {
    for (const v of heads) assert.ok(y - 1.41 - W.groundAt(...campusPoint(a, v)) > 4.5);
  }
  for (const [x, z] of [[-689.8, 488.8], [-691.2, 473.8], [-652.2, 481.2], [-770.2, 505.8]]) assert.ok(W.parkingArtifact(x, z));
});

test('Cumberland lamp bases clear the south edge of the widened turn lanes', () => {
  const poles = lampPlan(W, roadIndex(W)).filter(p => p[4] === 2);
  for (const u of [-20.5, 40.3, 82.3, 124.8]) {
    const v = u < 0 ? 12.45 - .021 * u : 11.45 - .025 * u;
    const [a, b] = campusPoint(u, v);
    const near = poles.filter(([x, , z]) => Math.hypot(x - a, z - b) < 4);
    assert.equal(near.length, 1);
    const [[x, y, z]] = near;
    const [e, f] = campusPoint(u, v + 1);
    assert.ok((x - a) * (e - a) + (z - b) * (f - b) > 1);
    assert.equal(y, W.groundAt(x, z));
  }
});
