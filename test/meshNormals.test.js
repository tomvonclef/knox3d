import assert from 'node:assert/strict';
import test from 'node:test';
import { packTriangles } from '../src/meshBuffers.js';
import { depot } from '../src/depot.js';
import { read } from '../src/read-node.js';
import { buildScenery } from '../src/scenery.js';
import { curbBack, depotGrade, depotPath, depotWells, terminalUV, wellEdge } from '../src/terminalPlan.js';
import { loadWorld } from '../src/world.js';

const world = await loadWorld(read);

function checkNormals(geometry, name) {
  const { normal, position } = geometry.attributes;
  assert.equal(normal.count, position.count, name);
  for (let i = 0; i < normal.count; i++) {
    const length = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i));
    if (!(length > 0 && Number.isFinite(length))) assert.fail(`${name} has an invalid normal at vertex ${i}`);
  }
}

function depotMeshes() {
  const meshes = [];
  depot(world, geo => {
    const mesh = { geometry: geo.done() };
    meshes.push(mesh);
    return mesh;
  });
  return meshes;
}

test('Southern Station has valid normals on both sides of the stepped gables', () => {
  const meshes = depotMeshes();
  for (const mesh of meshes) checkNormals(mesh.geometry, mesh.name);
  // Valid local normals alone cannot detect a face that flattens
  // when its three corners are rounded in city coordinates.
  for (const name of ['southern_station', 'southern_freight_office', 'southern_depot_walk']) {
    const { geometry } = meshes.find(mesh => mesh.name === name);
    const count = geometry.attributes.position.count;
    packTriangles(geometry);
    assert.equal(geometry.index.count, count, name + ' lost collapsed or duplicate faces');
  }
});

test('the weathered sidewalk follows the West Depot walking grade across every slab', () => {
  const walk = depotMeshes().find(mesh => mesh.name === 'southern_depot_walk');
  const { position, normal, aM } = walk.geometry.attributes;
  let paving = 0;
  for (let i = 0; i < position.count; i++) {
    if (aM.getW(i) !== 35) continue;
    const [u] = terminalUV(position.getX(i), position.getZ(i));
    assert.ok(Math.abs(position.getY(i) - depotGrade(u)) < .001);
    assert.ok(normal.getY(i) > .99);
    paving++;
  }
  assert.ok(paving > 0);
});

test('West Depot slabs keep one color across the walk and leave seven full tree openings', () => {
  const walk = depotMeshes().find(mesh => mesh.name === 'southern_depot_walk');
  const { position, color, aM } = walk.geometry.attributes;
  const rows = new Map();
  assert.equal(depotWells.length, 7);
  assert.ok(depotPath.rail - .11 - wellEdge > 2);
  for (let i = 0; i < position.count; i += 3) {
    if (aM.getW(i) !== 35) continue;
    const triangle = [i, i + 1, i + 2].map(j => terminalUV(position.getX(j), position.getZ(j)));
    for (const [k, [u, v]] of triangle.entries()) {
      if (v > depotPath.rail - .7) continue; // uneven dirt along the fence
      const key = Math.round(u * 1000);
      const rgb = [color.getX(i + k), color.getY(i + k), color.getZ(i + k)];
      if (rows.has(key)) assert.deepEqual(rgb, rows.get(key));
      else rows.set(key, rgb);
    }
    if (triangle.some(([, v]) => v < wellEdge - .002)) {
      const us = triangle.map(([u]) => u);
      for (const { left, right } of depotWells)
        assert.ok(Math.max(...us) <= left + .002 || Math.min(...us) >= right - .002);
    }
  }
  assert.ok(rows.size >= depotPath.panels * 2);
  for (const { left, right } of depotWells) assert.ok((right - left) * (wellEdge - curbBack) > 4);
});

test('scenery has valid normals through the center of the World’s Fair Park fountain', () => {
  let spokes = 0;
  buildScenery(world, []).traverse(mesh => {
    if (!mesh.isMesh) return;
    checkNormals(mesh.geometry, mesh.name || 'scenery');
    const p = mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (Math.abs(p.getX(i) + 364.96) < .01 && Math.abs(p.getZ(i) + 62.76) < .01) {
        assert.ok(mesh.geometry.attributes.normal.getY(i) > .99);
        spokes++;
      }
    }
  });
  assert.equal(spokes, 32, 'each sector has one upward-facing triangle at the center');
});
