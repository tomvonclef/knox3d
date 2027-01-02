import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, ShapeUtils, Vector2, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { facadeKit } from '../src/facade.js';
import { samHoustonPorch } from '../src/samHouston.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { loneTreePart } from '../src/loneTreePlan.js';
import { curbDraw, uncoveredCar } from '../src/aerialSeeds.js';
import { readDriveways } from '../src/driveways.js';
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
  assert.deepEqual(gone, [354, 734, 895, 896, 897, 1037, 1112, 1134, 477]);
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

test('no lane or curb cut runs into the buildings added from the aerial', () => {
  const added = rows.filter(r => r.why === 'aerial and shadow').map(r => parts[r.part][0][0]);
  assert.equal(added.length, 10);
  const blocked = (x, z) => added.some(r => within(r, x, z));
  for (const [p, , , name] of W.city.roads) for (let i = 0; i + 3 < p.length; i += 2) {
    const [ax, az, bx, bz] = p.slice(i, i + 4).map(v => v / 10), n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
      assert.ok(!blocked(x, z), `${name || 'a lane'} runs indoors at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    }
  }
  for (const { x, z, nx, nz } of readDriveways(W.city)) for (let d = 0; d <= 6; d += .5) {
    assert.ok(!blocked(x + nx * d, z + nz * d), `the curb cut at ${x}, ${z} leads indoors`);
  }
});

test('road numbers still point to their roads', () => {
  const { roads, bays, lines, drives } = W.city;
  assert.deepEqual(bays.map(([i]) => roads[i][0].slice(0, 2)), [[-1632, -648], [-313, 6117], [-690, 2023], [-10540, -3823], [-6483, -7394], [5529, -2739], [3691, -5440], [4460, -4059], [3953, 3436], [2799, 3999]]);
  assert.deepEqual(lines.map(([i]) => roads[i][0].slice(0, 2)), [[-3840, -8154], [-3840, -8154], [-528, -10540], [-528, -10540], [7918, -874]]);
  // A curb cut lies at the edge of the street that it names. The painted curb can
  // lie 4 m outside the mapped width, the limit in pipeline/2j_driveways.py.
  for (const [x, z, , , , , i] of drives) {
    const [p, w] = roads[i];
    // walnutMouth.json carries the street on for 9.5 m past its mapped end.
    if (x === 2968 && z === 4075) { assert.deepEqual(p.slice(-2), [2867, 4131]); continue; }
    let gap = Infinity;
    for (let k = 0; k + 3 < p.length; k += 2) {
      const ex = p[k + 2] - p[k], ez = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * ex + (z - p[k + 1]) * ez) / (ex * ex + ez * ez || 1)));
      gap = Math.min(gap, Math.hypot(p[k] + ex * t - x, p[k + 1] + ez * t - z) - w / 2);
    }
    assert.ok(gap < 40, `the cut at ${x}, ${z} is ${gap / 10} m from road ${i}`);
  }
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
    // test/loneTree.test.js has the two at Lone Tree Pass, where the roof lies below its parapet.
    // Pitched and sloping pieces have their own heights, and holes are open.
    const part = parts[id];
    if (gone || loneTreePart(part) || part[0].length > 1 || part[6] || part[8] || pieces[0].plane || !pieces[0].ring) continue;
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

test('Sam Houston Street has a pitched roof with a lower porch and two clear apron ends', () => {
  const part = parts[1146], [[ring], base, top, [style], seed, , rise, form] = part;
  const piece = rows.find(row => row.part === 1146).pieces[0];
  assert.deepEqual(form.slice(0,3), piece.form);
  assert.equal(rise, piece.rise);
  const kit = facadeKit({ city: { roads: [], parts: [part] } });
  const look = kit.recipe(994.41, 998, style, seed, (top - base)/10, [1,1,1]);
  assert.equal(look.kn, 1, 'skip the generated porch');
  assert.equal(look.y1 + rise/10, 49.54);
  const g = new Geo();
  samHoustonPorch(part, g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial());
  const down = new Vector3(0,-1,0);
  for (const [x,z] of [[989,999], [989,1001], [991,1003]]) {
    const hit = new Raycaster(new Vector3(x,60,z),down).intersectObject(mesh)[0];
    assert.ok(hit && Math.abs(hit.point.y - W.surfAt(x,z)) < .02);
    assert.ok(hit.point.y > W.walkAt(x,z) + 2.5);
  }
  for (const [x,z] of [[986,994], [990,1006]]) {
    assert.equal(within(ring,x,z), false);
    assert.ok(W.cost0[W.cell(x,z)]);
    assert.equal(W.walkAt(x,z), W.groundAt(x,z));
  }
  assert.equal(W.cost0[W.cell(994,998)], 0);
  assert.ok(W.surfAt(995,999) > 49.4);
  assert.ok(Math.abs(W.surfAt(985,995) - W.groundAt(985,995)) < .01);
});
