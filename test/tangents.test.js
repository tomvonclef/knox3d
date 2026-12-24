import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { Glb } from '../tools/glb.js';
import { weldBaked } from '../tools/tangents.js';

const square = {
  position: [0,0,0, 0,0,1, 1,0,0, 1,0,0, 0,0,1, 1,0,1],
  normal: Array(6).fill([0, 1, 0]).flat(),
  uv: [0,0, 0,1, 1,0, 1,0, 0,1, 1,1]
};

function checkFrames(g) {
  assert.equal(g.tangent.length, g.normal.length / 3 * 4);
  for (let k = 0; k < g.tangent.length / 4; k++) {
    const t = new Vector3().fromArray(g.tangent, k * 4);
    const n = new Vector3().fromArray(g.normal, k * 3);
    assert.ok(Math.abs(t.length() - 1) < 1e-6);
    assert.ok(Math.abs(n.dot(t)) < 1e-6);
    assert.equal(g.tangent[k * 4 + 3], 1);
  }
}

test('ground follows the eastward bake axis projected onto the smooth slope', () => {
  const slope = new Vector3(-1, 2, -2).normalize();
  const normal = square.normal.slice();
  slope.toArray(normal, 0);
  const g = weldBaked({ ...square, normal });
  checkFrames(g);
  assert.deepEqual([...g.index], [0, 1, 2, 2, 1, 3]);
  const east = new Vector3(1, 0, 0).projectOnPlane(slope).normalize();
  assert.ok(east.distanceTo(new Vector3().fromArray(g.tangent)) < 1e-6);
  // The baked green channel points north even though the GLB's V runs south.
  const north = new Vector3(0, 1, 0).cross(new Vector3().fromArray(g.tangent, 4));
  assert.equal(north.z * g.tangent[7], -1);
  const glb = new Glb();
  const mesh = glb.mesh('ground', [g]);
  const { TANGENT, POSITION } = glb.j.meshes[mesh].primitives[0].attributes;
  const a = glb.j.accessors[TANGENT];
  assert.equal(a.type, 'VEC4');
  assert.equal(a.componentType, 5126);
  assert.equal(a.count, glb.j.accessors[POSITION].count);
});

test('rotated atlas frames split a shared corner only across chart seams', () => {
  const east = [1, 0, 0], south = [0, 0, 1];
  assert.equal(weldBaked(square, [east, east]).position.length / 3, 4);
  const g = weldBaked(square, [east, south]);
  checkFrames(g);
  assert.notEqual(g.index[2], g.index[3]);
  assert.deepEqual([...g.tangent.slice(8, 12)], [1, 0, 0, 1]);
  assert.deepEqual([...g.tangent.slice(12, 16)], [0, 0, 1, 1]);
});

test('swatches and thin faces parallel to the chart axis get a stable frame', () => {
  const normal = Array(3).fill([0, 0, 1]).flat().concat(square.normal.slice(9));
  const g = weldBaked({ ...square, normal }, [null, [0, 1, 1e-12]]);
  checkFrames(g);
  assert.equal(g.tangent[0], 1);
  assert.equal(g.tangent[14], 1);
  assert.throws(() => weldBaked(square, [null]), /axis per triangle/);
});

test('missing normals follow winding before coincident corners are welded', () => {
  const position = [0,0,0, 0,0,1, 1,0,0, 0,0,0, 1,0,0, 0,0,1];
  const normal = new Float32Array(18);
  const g = weldBaked({ position, normal }, [null, null]);
  checkFrames(g);
  assert.deepEqual([...g.index], [0, 1, 2, 3, 4, 5]);
  for (let i = 0; i < 6; i++) assert.equal(g.normal[3 * i + 1], i < 3 ? 1 : -1);
  assert.ok(normal.every(x => x === 0));
});

test('collapsed trim gets a valid frame without changing adjacent authored normals', () => {
  const g = weldBaked({ position: Array(9).fill(0), normal: [0,0,0, 1,0,0, 0,0,0] });
  checkFrames(g);
  assert.deepEqual([...g.normal], [0,1,0, 1,0,0]);
});
