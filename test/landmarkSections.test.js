import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, DoubleSide, Vector3, Raycaster } from 'three';
import { Geo } from '../src/common.js';
import { claxtonGeometry } from '../src/claxton.js';
import { immaculateGeometry, immaculateWalk } from '../src/immaculate.js';
import { radius } from '../src/radius.js';
import sites from '../src/roofSections.json' with { type: 'json' };
import { facadeKit } from '../src/facade.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { DECKS, FENCES } from '../src/walk.js';
import { groupParts, within } from '../tools/parts.js';

const world = await loadWorld(read);
const groups = groupParts(world.city).groups;
const transform =
  ({ frame: [x, z, a] }) =>
  (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];
const ct = transform(sites.claxton),
  ic = transform(sites.immaculate),
  es = transform(sites.embassy);
const surface = (p) => world.surfAt(...p);
const near = (value, expected, margin = 0.05) =>
  assert.ok(Math.abs(value - expected) < margin, value + ' differs from ' + expected);
const mesh = (g) => new Mesh(g.done(), new MeshBasicMaterial({ side: DoubleSide }));
const hall = mesh(claxtonGeometry()),
  church = mesh(immaculateGeometry());
const deck = new Geo();
radius(deck);
const pool = mesh(deck);
function above(m, u, v) {
  const ray = new Raycaster(new Vector3(u, 120, v), new Vector3(0, -1, 0));
  return ray.intersectObject(m)[0]?.point.y;
}

test('the section footprints keep their building IDs and suppress the flat shells', () => {
  const { recipe } = facadeKit(world);
  for (const [id, name] of [
    ['b0014', 'Claxton Hall'],
    ['b0397', 'Immaculate Conception Catholic Church'],
    ['b0773', 'William F. Conley Building'],
  ]) {
    const [group, ...others] = groups.filter((g) => g.name === name);
    assert.equal(group.id, id);
    assert.equal(others.length, 0);
    for (const { p, x, z } of group.parts)
      assert.ok(recipe(x, z, p[3][0], p[4], (p[2] - p[1]) / 10, [1, 1, 1]).skip);
  }
  const footprints = (id) => groups.find((g) => g.id === id).parts.map((p) => p.ring);
  const contains = (id, point) => footprints(id).some((r) => within(r, ...point));
  assert.ok(contains('b0014', ct(-18, -24.5)));
  assert.ok(!contains('b0014', ct(-18, -26)));
  assert.ok(!contains('b0397', ic(-1.45, -19)));
  assert.ok(contains('b0397', ic(-1.45, -18)));
  assert.ok(contains('b0397', ic(5, 18)));
});

test('Claxton has nine individual dormer ridges and two higher flat strips', () => {
  near(above(hall, 2, -40), 41.17, 0.16);
  for (const [x, row] of [
    [-2.91, [-36.4, -32.3, -28.3, -24.3]],
    [6.84, [-22.95, -18.2, -14.05, -10, -5.65]],
  ]) {
    for (const v of row) {
      near(above(hall, x, v), 40.22, 0.16);
      // Sample one metre back along the ridge. At the front edge the
      // 2 m cell centre may fall on the lower terrace across the eave.
      near(surface(ct(x - Math.sign(x), v)), 40.22);
      assert.ok(above(hall, x, v - 1.85) < 38.4);
    }
  }
  for (const [x, z, h] of [
    [9, -10, 32.82],
    [-18, -23.5, 39.32],
    [-12.55, -4, 44.05],
    [9, 21, 44.05],
    [-8, 24, 39.7],
  ]) {
    near(above(hall, x, z), h);
    near(surface(ct(x, z)), h);
  }
  assert.equal(hall.geometry.userData.roofUnits.length, 4);
  for (const [x, z] of sites.claxton.units) near(surface(ct(x, z)), 45.2);
});

test('the spire is centred on the nave, above the porch, with an exposed forecourt', () => {
  near(above(church, -1.45, -15.35), 89.54);
  near(surface(ic(-1.45, -15.35)), 89.54);
  near(above(church, -1.45, 0), 63.86, 0.16);
  near(above(church, 6, 0), 58.31, 0.12);
  assert.ok(above(church, -1.45, 18.4) > 58);
  assert.ok(surface(ic(-1.45, -20)) < 48);
  for (const [x, z] of [
    [-98, -490],
    [-102, -486],
    [-730, 822],
  ])
    assert.ok(world.cost0[world.cell(x, z)]);
  for (const [x, z] of [
    [-734, 850],
    [-74, -458],
    [-90, -454],
  ])
    assert.equal(world.cost0[world.cell(x, z)], 0);
  const [decks, rails] = immaculateWalk();
  assert.equal(decks.length, 6);
  assert.equal(rails.length, 9);
  for (const [rows, table] of [
    [decks, DECKS],
    [rails, FENCES],
  ])
    for (const row of rows) assert.ok(table.some((r) => r.every((q, i) => Math.abs(q - row[i]) < 0.006)));
  for (const [, y, , x, h, z] of decks.filter((_, i) => i % 2)) {
    near(y, 48.46);
    near(h, world.groundAt(x, z), 0.18);
  }
});

test('the new Radius lounge clears the pool and the original shaft remains higher', () => {
  for (const p of [
    [44, -83],
    [55, -90],
  ])
    near(surface(es(...p)), 96.92);
  near(surface(es(66, -78)), 99.78);
  near(above(pool, 75.07, -90), 92.92);
  near(above(pool, 77, -99.8), 95.79);
  near(surface(es(77, -99.8)), 95.76);
  near(above(pool, 68.92, -90.2), 98.15);
  const ray = new Raycaster(new Vector3(74.86, 94.1, -97.5), new Vector3(0, 0, -1));
  const wall = ray.intersectObject(pool)[0];
  assert.ok(wall && wall.distance > 3, 'open cabana between the curtains');
});

test('each mesh is finite and has no collapsed faces', () => {
  const p = new Vector3(),
    a = new Vector3(),
    b = new Vector3();
  for (const { geometry: g } of [hall, church, pool]) {
    for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite));
    const vertices = g.attributes.position;
    for (let i = 0; i < vertices.count; i += 3) {
      p.fromBufferAttribute(vertices, i);
      a.fromBufferAttribute(vertices, i + 1).sub(p);
      b.fromBufferAttribute(vertices, i + 2).sub(p);
      assert.ok(a.cross(b).lengthSq() > 1e-18);
    }
  }
});
