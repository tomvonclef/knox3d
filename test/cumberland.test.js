import assert from 'node:assert/strict';
import test from 'node:test';
import { campusMasts, campusPaint, campusPoint, campusSignals } from '../src/cumberland.js';
import { roadPaint } from '../src/land.js';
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

test('Cumberland keeps one measured pair through the lane shift and a turn pocket at 16th', () => {
  const roads = W.city.roads.filter(([p, , , name]) => name === 'Cumberland Avenue' && p[0] === -7451);
  assert.equal(roads.length, 1);
  const cross = W.city.cross.filter(([x, z]) => x === -8915 && z === 5668);
  const city = { roads, cross, decks: [], covers: [], lines: [], bays: [], drives: [] };
  const { position, aA, aB } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const [x, z] = campusPoint(0, 0), [a, b] = campusPoint(1, 0);
  const cuts = [[-138, 8.06], [-100, 7.04], [-72, 5.09], [-40, 2.19]];
  const samples = cuts.map(() => []);
  let ribbon = 0, divider = 0, stopEnd = 0;
  for (let i = 0; i < position.count; i++) {
    if (aA.getW(i) >= 0) {
      assert.ok(aB.getY(i) < 0); // no second set of lines from the four-lane ribbon
      ribbon++;
      continue;
    }
    const dx = position.getX(i) - x, dz = position.getZ(i) - z;
    const u = dx * (a - x) + dz * (b - z), v = dz * (a - x) - dx * (b - z);
    if (aA.getW(i) === -1 && u < -156.1) stopEnd = Math.max(stopEnd, v);
    if (aA.getW(i) === -1 && u < -113 && v > 4 && v < 5.6) divider++;
    if (aA.getW(i) !== -5) continue;
    for (const [j, [station]] of cuts.entries()) {
      if (Math.abs(u - station) < 1.6) samples[j].push(v);
    }
  }
  assert.ok(ribbon > 0 && divider > 0);
  assert.ok(stopEnd > 8 && stopEnd < 8.3);
  for (const [j, [, center]] of cuts.entries()) {
    const v = samples[j];
    assert.ok(Math.min(...v) < center - .09 && Math.max(...v) > center + .09);
    assert.ok(v.every(y => Math.abs(y - center) < .55));
  }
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
