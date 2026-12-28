import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { trimDraws } from '../src/visibility.js';
import { packScene, packTriangles, trimStreetTile } from '../src/meshBuffers.js';

const tri = [0, 0, 0, 1, 0, 0, 0, 1, 0], flat = [0, 0, 0, 1, 0, 0, 2, 0, 0];
function mesh(...faces) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(faces.flat(), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(faces.flatMap(() => [0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  return g;
}
const expand = (g, name) => {
  const a = g.attributes[name];
  return Array.from(g.index.array).flatMap(i => Array.from(a.array.slice(i * a.itemSize, (i + 1) * a.itemSize)));
};

test('remove only exact repeated and collapsed faces, keeping seams, thin faces and winding', () => {
  const reverse = [0, 0, 0, 0, 1, 0, 1, 0, 0], thin = [0, 0, 0, 1, 0, 0, 0, 1e-12, 0];
  const g = mesh(tri, tri, flat, reverse, thin, tri);
  const colors = new Float32Array(18);
  colors[15] = 1;
  g.setAttribute('tone', new T.BufferAttribute(colors, 1));
  packTriangles(g);
  assert.deepEqual(expand(g, 'position'), Array.from(new Float32Array([...tri, ...reverse, ...thin, ...tri])));
  assert.deepEqual(expand(g, 'tone'), [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]);
  assert.equal(g.attributes.position.count, 5);
  assert.ok(g.index.array instanceof Uint16Array);
});

test('a removable unit keeps its own faces and index range even at the end of the mesh', () => {
  const g = mesh(flat, tri, tri, tri, flat, tri);
  g.userData.roofUnits = [{ start: 9, count: 9 }];
  packTriangles(g);
  assert.deepEqual(g.userData.roofUnits, [{ start: 3, count: 3 }]);
  assert.deepEqual(expand(g, 'position'), [...tri, ...tri]);
});

test('street tiles retain aligned camera, shadow and rooftop ranges after trimming', () => {
  const g = mesh(flat, tri, flat, tri, flat, tri, flat);
  g.setAttribute('aC', new T.Uint8BufferAttribute(Array.from({ length: 84 }, (_, i) => i), 4, true));
  g.userData.roofUnits = [{ start: 3, count: 3, shadowStart: 15, shadowCount: 3 }];
  assert.deepEqual(trimStreetTile(g, 6, 6), { start: 3, end: 6, shadowCount: 6 });
  assert.deepEqual(g.userData.roofUnits, [{ start: 0, count: 3, shadowStart: 6, shadowCount: 3 }]);
  assert.deepEqual(Array.from(g.attributes.position.array), [...tri, ...tri, ...tri]);
  assert.ok(g.attributes.aC.normalized);
  assert.deepEqual([0, 12, 24].map(i => g.attributes.aC.array[i]), [12, 36, 60]);
});

test('packing preserves full vertex indices beyond the 16-bit limit', () => {
  const faces = Array.from({ length: 22000 }, (_, i) => tri.map((x, j) => j % 3 === 2 ? i : x));
  const g = mesh(...faces, ...faces);
  packTriangles(g);
  assert.ok(g.index.array instanceof Uint32Array);
  assert.equal(g.index.array.at(-1), 65999);
});

test('camera and shadow draws use independent bounds and restore the full export range', () => {
  const g = mesh(...Array.from({ length: 10 }, (_, i) => tri.map((v, j) => j % 3 === 0 ? v + i * 10 : v)));
  g.setIndex(Array.from({ length: 30 }, (_, i) => i));
  g.setAttribute('aM', new T.Float32BufferAttribute(new Float32Array(120), 4));
  const m = new T.Mesh(g, new T.MeshStandardMaterial());
  m.position.x = 10;
  m.updateMatrixWorld();
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, .1, 20);
  const shadow = camera.clone();
  camera.position.set(20, 0, 5);
  shadow.position.set(80, 0, 5);
  camera.updateMatrixWorld();
  shadow.updateMatrixWorld();
  trimDraws(m, 3);
  m.onBeforeShadow(null, m, camera, shadow);
  assert.deepEqual(g.drawRange, { start: 21, count: 3 });
  m.onAfterShadow();
  assert.deepEqual(g.drawRange, { start: 0, count: Infinity });
  m.onBeforeRender(null, null, camera);
  assert.deepEqual(g.drawRange, { start: 3, count: 3 });
  m.onAfterRender();
  assert.deepEqual(g.drawRange, { start: 0, count: Infinity });
});

test('transparent surfaces keep their original layers', () => {
  const glass = mesh(tri, tri);
  glass.setAttribute('aM', new T.Float32BufferAttribute(new Float32Array(24), 4));
  packScene(new T.Mesh(glass, new T.MeshStandardMaterial({ transparent: true })));
  assert.equal(glass.index, null);
  assert.equal(glass.attributes.position.count, 6);
});

test('building shadow prefixes keep their original offsets when vertices are shared', () => {
  const g = mesh(tri, tri, flat, tri);
  g.setAttribute('aW', new T.Float32BufferAttribute(new Float32Array(48), 4));
  packTriangles(g);
  assert.deepEqual(expand(g, 'position'), [...tri, ...tri, ...flat, ...tri]);
});
