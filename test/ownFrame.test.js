// Lamps, wear and brick courses stand in each mesh's own coordinates. The bake has the mesh's triangles on the map, and must hand the
// shaders the mesh's own again, or a lamp on a turned building lights nothing.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { frameOf, hasFrames, readOwnFrames, useOwnFrames } from '../tools/ownFrame.js';

const shape = new T.BoxGeometry(4, 6, 2).toNonIndexed(), count = shape.attributes.position.count / 3;
const placed = (x, y, z, turn, scale = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, turn, 0)), new T.Vector3(...scale));

// The box on the map, as bakeTile collects it
function collect(soup, matrix) {
  const box = shape.clone().applyMatrix4(matrix), frame = frameOf(soup, matrix);
  soup.position.push(...box.attributes.position.array);
  soup.normal.push(...box.attributes.normal.array);
  soup.frame.push(...Array(count).fill(frame));
}
const empty = () => ({ position: [], normal: [], frame: [] });
const geometryOf = soup => {
  const geometry = new T.BufferGeometry();
  for (const name of ['position', 'normal']) geometry.setAttribute(name, new T.BufferAttribute(new Float32Array(soup[name]), 3));
  useOwnFrames(geometry, soup, [...soup.frame.keys()]);
  return geometry;
};
// A lamp near a corner of the box, as a landmark's shader has it
const lamplight = (geometry, first) => Array.from({ length: count * 3 }, (_, i) => {
  const at = new T.Vector3().fromBufferAttribute(geometry.attributes.position, first + i), out = new T.Vector3(1.6, 2.6, 2).sub(at), normal = new T.Vector3().fromBufferAttribute(geometry.attributes.normal, first + i);
  return Math.max(0, normal.dot(out.clone().normalize())) / (.2 + out.lengthSq());
});
const near = (a, b, by) => a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < by, `${value} is not ${b[i]}`));

test('a landmark’s own lamp lights it alike wherever it stands and whichever way it faces', () => {
  const soup = empty();
  for (const matrix of [placed(0, 0, 0, 0), placed(207.4, 0, -827.3, .43), placed(-640, 30, 512, -2.1), placed(5, 0, 5, 1, [2, .5, 3])]) collect(soup, matrix);
  const geometry = geometryOf(soup), expected = lamplight(geometryOf(Object.assign(empty(), { position: [...shape.attributes.position.array], normal: [...shape.attributes.normal.array], frame: Array(count).fill(0), frames: [] })), 0);
  assert.ok(Math.max(...expected) > .2, 'the lamp lights the box');
  for (let box = 0; box < 4; box++) near(lamplight(geometry, box * count * 3), expected, 1e-3);
});

test('the matrix rows put every corner and normal back on the map', () => {
  const soup = empty(), matrix = placed(207.4, 3, -827.3, .43, [1, 2, 1]);
  collect(soup, matrix);
  const { position, normal, aRow0, aRow1, aRow2 } = geometryOf(soup).attributes, v = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    const rows = [aRow0, aRow1, aRow2].map(row => new T.Vector4().fromBufferAttribute(row, i)), own = new T.Vector4(...v.fromBufferAttribute(position, i), 1);
    near(rows.map(row => row.dot(own)), soup.position.slice(i * 3, i * 3 + 3), 1e-3);
    const upright = new T.Matrix3().getNormalMatrix(matrix);
    near(v.fromBufferAttribute(normal, i).applyMatrix3(upright).normalize().toArray(), soup.normal.slice(i * 3, i * 3 + 3), 1e-5);
  }
});

test('meshes that stand at the origin are left as they are', () => {
  const soup = empty();
  collect(soup, new T.Matrix4());
  assert.equal(hasFrames(soup), false);
  assert.deepEqual(Object.keys(geometryOf(soup).attributes), ['position', 'normal']);
});

test('the shader reads the matrix of each triangle under three.js’s names', () => {
  const source = readOwnFrames('varying vec3 at;\nvoid main() { at=(modelMatrix*vec4(position,1.)).xyz; }');
  assert.match(source, /#define modelMatrix ownModel/);
  assert.ok(source.indexOf('ownModel=') < source.indexOf('at=(modelMatrix'));
  assert.throws(() => readOwnFrames('void other() {}'), /No main/);
});
