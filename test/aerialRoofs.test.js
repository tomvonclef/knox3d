import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ShapeUtils, Vector2 } from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { curbDraw, uncoveredCar } from '../src/aerialSeeds.js';
import { groupParts, within } from '../tools/parts.js';

const W = await loadWorld(read), parts = W.city.parts;
const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));

test('corrected parts keep their numbers and carry the traced outlines', () => {
  for (const row of rows) {
    const part = parts[row.part];
    assert.equal(part[4], row.pieces[0]?.seed ?? row.seed, `part ${row.part}`);
    if (row.gone) assert.deepEqual(part[0], [[]]);
    else {
      const [first] = row.pieces;          // a piece without a ring keeps the outline it had
      if (first.ring) assert.deepEqual(part[0], first.ring, `part ${row.part}`);
      assert.equal(part[2], first.top, `part ${row.part}`);
    }
  }
});

test('demolished buildings keep an empty slot and leave their ground open', () => {
  const gone = rows.filter(r => r.gone).map(r => r.part), grouped = groupParts(W.city), listed = new Set(grouped.groups.flatMap(g => g.parts.map(q => q.i)));
  assert.deepEqual(gone, [354, 734, 895, 896, 897, 1037, 1112, 1134]);
  for (const id of gone) assert.ok(!listed.has(id), `part ${id} is still listed`);
  assert.equal(parts.filter(p => !p[0][0].length).length, gone.length);
  // The wing that src/hiltonPlan.js adds on loading keeps its number too.
  assert.deepEqual([parts[1294][4], parts[1294][2]], [435, 379]);
  // The exporter looks up the home of every part.
  assert.ok(grouped.parts.every(q => q.home));
});

test('new outlines have no repeated corners or edges that double back', () => {
  // An edge out and straight back draws a wall with no thickness.
  for (const { part, pieces } of rows) for (const { ring } of pieces) for (const r of ring ?? []) {
    const n = r.length / 2, at = i => r.slice(i % n * 2, i % n * 2 + 2).join();
    for (let i = 0; i < n; i++) {
      assert.notEqual(at(i), at(i + 1), `part ${part} repeats ${at(i)}`);
      assert.notEqual(at(i), at(i + 2), `part ${part} doubles back at ${at(i + 1)}`);
    }
  }
});

test('roof triangles cover each outline once and leave courtyards open', () => {
  // A hole that touches the outer edge breaks the triangulation. Draw it as a notch.
  const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2;
  parts.forEach(([rings], id) => {
    if (!rings[0].length) return;
    const P = rings.map((r, k) => {
      const o = Array.from({ length: r.length / 2 }, (_, i) => new Vector2(r[2 * i] / 10, r[2 * i + 1] / 10));
      return area(o) > 0 === (k === 0) ? o : o.reverse();
    });
    const plan = P.reduce((s, r) => s + area(r), 0), faces = ShapeUtils.triangulateShape(P[0], P.slice(1)), all = P.flat();
    const drawn = faces.reduce((s, f) => s + Math.abs(area(f.map(i => all[i]))), 0);
    assert.ok(Math.abs(drawn - plan) < .5, `part ${id}: ${drawn} m² of roof on a plan of ${plan}`);
  });
});

test('spots opened by the corrections stay out of the seeded draws', () => {
  assert.equal(new Set(rows.map(r => r.part)).size, rows.length);
  const { cars } = W.cars, late = [];
  for (let i = 0; i < cars.length; i += 6) if (uncoveredCar(cars[i] / 10, cars[i + 1] / 10)) late.push([cars[i] / 10, cars[i + 1] / 10]);
  assert.equal(late.length, 21);
  for (const [x, z] of late) assert.ok(W.surfAt(x, z) - W.walkAt(x, z) < 1.8, `car under a roof at ${x}, ${z}`);
  assert.equal(curbDraw(-697.2, 90, true), false);
  assert.equal(curbDraw(99.2, 362.3, false), true);
  assert.equal(curbDraw(0, 0, true), true);
});

test('a flat replacement roof covers its whole outline in the surface', () => {
  let cells = 0;
  for (const { part: id, pieces, gone } of rows) {
    // Pitched and sloping pieces have their own heights, and holes are open.
    const part = parts[id];
    if (gone || part[0].length > 1 || part[6] || part[8] || pieces[0].plane || !pieces[0].ring) continue;
    const [ring] = part[0], xs = ring.filter((v, i) => i % 2 === 0), zs = ring.filter((v, i) => i % 2);
    for (let x = Math.ceil(Math.min(...xs) / 20) * 2 + 1; x < Math.max(...xs) / 10; x += 2) {
      for (let z = Math.ceil(Math.min(...zs) / 20) * 2 + 1; z < Math.max(...zs) / 10; z += 2) {
        if (Math.abs(x) > 1020 || Math.abs(z) > 1020 || !within(ring, x, z)) continue;
        cells++;
        assert.ok(W.surfAt(x, z) > part[2] / 10 - .06, `part ${id} at ${x}, ${z}: ${W.surfAt(x, z)}`);
      }
    }
  }
  assert.ok(cells > 500, `${cells} cells`);
  assert.ok(Math.abs(W.surfAt(-569, 49) - 52.5) < .02);
});
