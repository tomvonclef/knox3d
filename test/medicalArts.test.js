import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { FRONTS, building, place, solidWalls } from '../src/medicalArts.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = building(new Geo(), W);
const flat = (x, z) => [(x - 67) * .9092 - (z - 207.3) * .4163, (x - 67) * .4163 + (z - 207.3) * .9092];
const points = [];
for (let i = 0; i < g.p.length; i += 3) points.push([...flat(g.p[i], g.p[i + 2]), g.p[i + 1]]);

test('the building is finite, light enough to stream and stays on its lot', () => {
  assert.ok(g.p.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 90000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `normal ${i / 3}`);
  for (const [u, v, y] of points) {
    assert.ok(u > -22.1 && u < .55 && v > -29.3 && v < 33.2, `${u}, ${v}`);
    assert.ok(y > 29 && y < 78);
    if (v < .5) assert.ok(y < 42 && u > -1.3, 'only the front of the low wing is drawn here');
  }
});

test('parapets, roof and penthouse stand at their surveyed heights', () => {
  const top = keep => Math.max(...points.filter(keep).map(p => p[2]));
  assert.ok(Math.abs(top(([u, v]) => u > -.6 && v > 5 && v < 28) - 68.3) < .4, 'Locust Street');
  assert.ok(Math.abs(top(([u, v]) => u > -2 && v > 32.6) - 66.1) < .4, 'corner');
  assert.ok(Math.abs(top(([u, v]) => u > -8 && u < -7 && v > 19 && v < 30.5) - 70.6) < .2, 'penthouse');
  assert.ok(Math.abs(top(([u, v]) => u > -14.8 && u < -11 && v > 20.8 && v < 22.8) - 71.5) < .2, 'tank room');
});

test('openings on each front fit between its ends and leave wall between them', () => {
  for (const { a, b, bays, margin, shops, door, arch } of FRONTS) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (L - 2 * margin) / bays;
    const spans = shops.map(([p, q, w]) => { const x = margin + (p + q + 1) / 2 * P; return [x - w / 2, x + w / 2]; });
    if (door) spans.push([margin + door * P - 2.1, margin + door * P + 2.1]);
    if (arch) spans.push([margin + arch * P - 1.2, margin + arch * P + 1.2]);
    spans.sort((p, q) => p[0] - q[0]);
    spans.forEach(([x0, x1], i) => assert.ok(x0 > .3 && x1 < L - .3 && (!i || x0 > spans[i - 1][1] + .2), `${x0}, ${x1}`));
  }
});

test('hidden-wall spans lie inside the tower', () => {
  for (const [x, z, a, b, lo, hi] of solidWalls) {
    for (const [u, v] of [flat(x, z), flat(a, b)]) assert.ok(u > -21.4 && u < -.3 && v > .9 && v < 32.4);
    assert.ok(lo < hi && hi < 65.1);
  }
  const [x, z] = place(0, 0);
  assert.ok(Math.hypot(x - 67, z - 207.3) < 1e-9);
});
