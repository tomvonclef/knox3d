import { BLOCKS } from '../tools/city/blocks.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { schoolPart, schoolRoofs } from '../src/schoolRoofs.js';
import { cityCountyTower } from '../src/courtyard.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const world = await loadWorld(read);
const meshes = [];
function add(geo) {
  const mesh = new Mesh(geo.done(), new MeshBasicMaterial({ side: DoubleSide }));
  meshes.push(mesh);
  return mesh;
}
schoolRoofs(add);
cityCountyTower(world, add);
const [walters, green, county] = meshes;
function top(mesh, x, z, y = 80) {
  const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0));
  return ray.intersectObject(mesh)[0]?.point.y;
}
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < .06, `${actual} should be near ${expected}`);
}

test('only the five school parts bypass the usual roof treatment', () => {
  const selected = world.city.parts.flatMap((part, i) => schoolPart(part) ? [[i, schoolPart(part)]] : []);
  assert.deepEqual(selected, [[49, 'walters'], [50, 'plant'], [51, 'plant'], [170, 'green'], [171, 'upper']]);
  for (const [x, z] of [[-670, 586], [820, -643], [352, 303]]) {
    assert.equal(world.cost0[world.cell(x, z)], 0);
  }
});

test('Walters has separated high units and two lower banks', () => {
  for (const x of [23, 31]) near(top(walters, x, 30), 43.55);
  assert.equal(top(walters, 27, 30), undefined);
  near(top(walters, 17, 18), 41.45);
  near(top(walters, 17, 55), 41.46);
});

test('Walters coping follows the projections without bridging across the returns', () => {
  for (const [x, z] of [[.3, 22], [13, .3], [41, -2.2], [41, 73.8], [59.6, 30], [54.3, 64]]) {
    near(top(walters, x, z), 38.41);
  }
  for (const [x, z] of [[41, .3], [41, 71], [54.3, 30]]) {
    assert.equal(top(walters, x, z), undefined);
  }
});

test('Green follows both surveyed falls and steps back at the play yard', () => {
  near(top(green, 68, 30), 68.56);
  assert.equal(top(green, 69, 37), undefined);
  near(top(green, 105, 26.5), 68.52);
  near(top(green, 105, 37.5), 68.63);
  near(top(green, 105, 40.5), 69.20);
  near(top(green, 105, 53.5), 69.47);
});

test('Green intermediate roofs stop short of the courtyard and high L', () => {
  near(top(green, 105, 30), 68.57);
  near(top(green, 105, 48), 69.32);
  assert.equal(top(green, 79, 45), undefined);
  assert.equal(top(green, 61, 35), undefined);
});

test('river court is open to the sky, with a rounded east bay and a rail', () => {
  for (const z of [33, 40, 47]) near(top(county, 74, z), 35.24);
  near(top(county, 89.35, 50), 39.22);
  near(top(county, 85, 50), 35.17);
  near(top(county, 74, 52.66), 36.2575);
});

test('school roofs and their base parts share a single streamed block', () => {
  for (const [id, parts] of [['y5', [49, 50, 51]], ['f1', [170, 171]]]) {
    for (const i of parts) {
      const ring = world.city.parts[i][0][0];
      for (let j = 0; j < ring.length; j += 2) {
        const x = ring[j] / 10, z = ring[j + 1] / 10;
        const owners = BLOCKS.filter(({ box: [a, b, c, d] }) => x >= a && x < c && z >= b && z < d);
        assert.deepEqual(owners.map(block => block.id), [id]);
      }
    }
  }
});

test('Walters exports each casing and lid together, leaving curbs and ducts fixed', () => {
  const { userData, attributes: { position } } = walters.geometry;
  assert.equal(userData.roofUnits.length, 19);
  for (const { start, count } of userData.roofUnits) {
    const heights = Array.from({ length: count }, (_, i) => position.getY(start + i));
    near(Math.min(...heights), 37.78);
    assert.ok(Math.max(...heights) > 39);
  }
});

test('river glazing keeps the photographed divisions and recessed glass on each floor', () => {
  const p = county.geometry.getAttribute('position');
  function row(left, right, depth, bottom, bays, halfLeft = false, halfRight = false) {
    // Count the front edges of the upright metal frames, excluding the
    // two transoms. Glass stops 81 mm behind the leading edges.
    const edges = new Set(), glazing = new Set();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) - bottom, z = p.getZ(i) - depth;
      if (x < left - .001 || x > right + .001) continue;
      if (Math.abs(y) < .001 && Math.abs(z - .155) < .001) edges.add(x);
      if (Math.abs(y - .04) < .001 && Math.abs(z - .074) < .001) glazing.add(x);
    }
    assert.equal(edges.size, 2 * (bays - 1));
    assert.equal(glazing.size, bays + 1);
    const lines = [...glazing].sort((a, b) => a - b);
    const width = lines[2] - lines[1];
    near(lines[1] - left, width * (halfLeft ? .5 : 1), .002);
    near(right - lines.at(-2), width * (halfRight ? .5 : 1), .002);
  }
  row(.52, 147.55, 52.69, 31.4, 96);
  row(.52, 63.35, 52.7, 35.12, 41);
  row(95.1, 147.55, 52.7, 35.12, 34);
  row(2.45, 145.62, 29.7, 43.42, 92);
  for (const bottom of [47.56, 51.53, 55.5]) {
    row(0, 63.4, 30.53, bottom, 42, true);
    row(63.4, 84.1, 26.5, bottom, 14, true, true);
    row(84.1, 148.07, 30.53, bottom, 42, false, true);
  }
});
