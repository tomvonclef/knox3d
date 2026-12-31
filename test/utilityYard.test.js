// The electrical yard east of the Convention Center and the rooms on the
// Holston's roof stand where the 2016 survey has them.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { WALL, utilityYard, utilityYardWalk } from '../src/utilityYard.js';
import { loadWorld } from '../src/world.js';
import { landmarkMeshes } from '../tools/level.js';

const W = await loadWorld(read);
const top = (meshes, x, z) => new T.Raycaster(new T.Vector3(x, 200, z), new T.Vector3(0, -1, 0)).intersectObjects(meshes)[0]?.point.y;

test('nobody can walk into the yard', () => {
  const fences = utilityYardWalk(W)[1], ends = new Map();
  for (const f of fences) {
    assert.ok(FENCES.some(g => g.join() === f.join()), 'run node pipeline/2g_walk.mjs');
    assert.ok(f[5] > 2, 'the wall is too tall to climb');
    for (const p of [f.slice(0, 2).join(), f.slice(2, 4).join()]) ends.set(p, (ends.get(p) ?? 0) + 1);
  }
  // The gate meets the west wall between two of its points.
  const loose = [...ends].filter(([, n]) => n < 2).map(([p]) => p);
  assert.deepEqual(loose.sort(), ['-130,291.4', '-130.4,288.4']);
  const [, a, b] = WALL[0][0], t = (288.4 - a[1]) / (b[1] - a[1]);
  assert.ok(Math.abs(a[0] + t * (b[0] - a[0]) + 130.4) < .1, 'the gate touches the wall');
});

test('the floor covers the yard and the wall has its surveyed tops', () => {
  const meshes = [];
  utilityYard(W, g => { const m = new T.Mesh(g.done(), new T.MeshBasicMaterial()); meshes.push(m); return m; });
  for (const [x, z] of [[-120, 275], [-104, 258], [-90, 265], [-85, 280], [-124, 286]]) assert.ok(Math.abs(top(meshes, x, z) - 22.01) < .06, 'floor at ' + [x, z]);
  for (const run of WALL) for (const [y, ...p] of run) for (let i = 1; i < p.length; i++) {
    const at = top(meshes, (p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2);
    assert.ok(Math.abs(at - y) < .01, at + ' for ' + y);
  }
  // The bank stays below the top of the wall.
  for (const run of WALL) for (const [y, ...p] of run) for (const [x, z] of p) assert.ok(W.groundAt(x, z) < y);
});

test('the Holston keeps its two brick rooms and dark roof', async () => {
  const { meshes } = await landmarkMeshes(), hotel = meshes.filter(m => m.name === 'holston');
  assert.equal(hotel.length, 1);
  hotel[0].updateWorldMatrix(true, false);
  const at = (u, v) => { const p = hotel[0].localToWorld(new T.Vector3(u, 0, v)); return top(hotel, p.x, p.z); };
  for (const [u, v, y] of [[-26, -37, 94.5], [-31.2, -38, 96.05], [-39, -37, 90.95], [-60, -36, 87.92], [-22, -29, 87.92]]) assert.ok(Math.abs(at(u, v) - y) < .1, [u, v, at(u, v)].join());
});
