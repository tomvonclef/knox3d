import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { DRUM, TOWER, UMBRELLAS, kaoDrum, kaoCorner, openTerrace } from '../src/kaoDrum.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';

const world = await loadWorld(read);
const parts = world.city.parts.filter(kaoCorner);

test('the map data holds the drum and the glass tower where they are drawn', () => {
  assert.equal(parts.length, 2);
  for (const [part, { x, z, r, top }] of [[parts[0], DRUM], [parts[1], TOWER]]) {
    assert.equal(part[2], Math.round(top * 10));
    const [ring] = part[0];
    for (let i = 0; i < ring.length; i += 2)
      assert.ok(Math.abs(Math.hypot(ring[i] / 10 - x, ring[i + 1] / 10 - z) - r) < .1);
  }
  for (const [x, z] of [[-382, 404], [-379, 409]]) {
    assert.ok(Math.abs(world.surfAt(x, z) - DRUM.top) < .1);
    assert.equal(world.cost0[world.cell(x, z)], 0);
  }
});

test('umbrellas stand on the open terrace, clear of the walls and each other', () => {
  const kao = world.city.parts[124][0][0];
  UMBRELLAS.forEach(([x, z, r], i) => {
    assert.ok(Math.hypot(x - DRUM.x, z - DRUM.z) + r < 6.35);
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, px = x + r * Math.cos(a), pz = z + r * Math.sin(a);
      assert.ok(openTerrace(px, pz) && !within(kao, px, pz));
    }
    for (const [X, Z, R] of UMBRELLAS.slice(i + 1)) assert.ok(Math.hypot(X - x, Z - z) > r + R - .3);
  });
});

test('no car is left on the drum or the planted wedge', () => {
  const { cars } = world.cars;
  let removed = 0;
  for (let i = 0; i < cars.length; i += 6) {
    const x = cars[i] / 10, z = cars[i + 1] / 10;
    const near = Math.hypot(x - DRUM.x, z - DRUM.z) < 9 || Math.hypot(x + 373.5, z - 398.5) < 4;
    if (near) { removed++; assert.ok(world.parkingArtifact(x, z)); }
  }
  assert.equal(removed, 7);
});

test('the meshes are finite and reach the surveyed heights', () => {
  const g = new Geo();
  kaoDrum(g);
  assert.equal(g.st.length, 1);
  assert.ok(g.p.length > 0 && g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  let canopy = 0, crown = 0;
  for (let i = 0; i < g.p.length; i += 3) {
    const [x, y, z] = g.p.slice(i, i + 3);
    if (Math.hypot(x - TOWER.x, z - TOWER.z) < 3) crown = Math.max(crown, y);
    else if (Math.hypot(x - DRUM.x, z - DRUM.z) < 6) canopy = Math.max(canopy, y);
  }
  assert.ok(canopy > 34.5 && canopy < 34.7);
  assert.ok(crown > 47.8 && crown < 48.1);
});
