// Holes in the ground, through which someone on foot sees what lies under the
// city. See tools/holes.js.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { groundMat } from '../src/land.js';
import { shores } from '../src/shore.js';
import { drawnCity, gaps, onMap, openSides } from '../tools/holes.js';

// Ground from x = -8 to 8, level at 0 west of the edge and 5 m down east of it.
// It is split along the edge as far as z = split. South of there one triangle
// joins the two.
const DROP = -5;
function ground({ low = DROP, split = 8 } = {}) {
  const p = [], quad = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let z = -8; z < 8; z += 4) {
    const w = z + 4;
    if (z >= split) quad([-8, 0, z], [-8, 0, w], [8, low, w], [8, low, z]);
    else { quad([-8, 0, z], [-8, 0, w], [0, 0, w], [0, 0, z]); quad([0, low, z], [0, low, w], [8, low, w], [8, low, z]); }
  }
  return mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)));
}
const mesh = g => new T.Mesh(g, new T.MeshBasicMaterial());
const box = (x0, x1, y0, y1, z0, z1) => mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
const inside = (a, b) => [a, b].every(p => Math.abs(p[0]) < 7.9 && Math.abs(p[2]) < 7.9) || a[0] !== b[0] && Math.abs(a[2]) < 7.9 && a[2] === b[2];
const find = (land, solid = []) => gaps([land], solid, { inside });

test('whole ground has no open side, and a step in it is a gap', () => {
  assert.equal(openSides([ground({ low: 0 })], inside).length, 0); assert.deepEqual(find(ground({ low: 0 })), []);
  const [gap, ...more] = find(ground()); assert.ok(gap && !more.length); assert.ok(Math.abs(gap.at[0]) < .1 && gap.high === 5);
});

test('a wall or a building hides the step', () => {
  assert.deepEqual(find(ground(), [box(-.3, .3, -6, 1, -9, 9)]), [], 'a retaining wall');
  assert.deepEqual(find(ground(), [box(-.2, 30, -6, 40, -30, 30)]), [], 'a building over the lower part');
  assert.deepEqual(find(ground(), [box(0, .3, -6, 1, -9, 9)]), [], 'a wall right at the edge');
  assert.equal(find(ground(), [box(-.3, .3, -6, 1, -9, 0)]).length, 1, 'half a wall');
  assert.equal(find(ground(), [box(-6, 6, 10, 11, -9, 9)]).length, 1, 'under a bridge');
});

test('a split that ends beside a slope leaves a gap, as at Sterchi Lofts', () => {
  const l = find(ground({ split: 0 }), [box(-.3, .3, -6, 1, -9, .1)]); assert.ok(l.length); assert.ok(l.every(g => Math.abs(g.at[2]) < .2), 'where the split ends');
});

let whole; const city = () => whole ??= drawnCity();

test('nobody can see under the city through its ground', async () => {
  const { ground, solid } = await city(); assert.ok(ground.length === 65 && solid.length > 500);
  assert.deepEqual(gaps(ground, solid, { inside: onMap }).map(({ at, high }) => `${high} m high at ${at.join(', ')}`), [], 'close these: see node tools/holes.mjs');
});

// gaps() only knows the triangles, so the shader must not leave out any more
// of them.
test('all of the ground is drawn', () => {
  const shader = { vertexShader: '#include <common>', fragmentShader: T.ShaderLib.standard.fragmentShader, uniforms: {} }; groundMat({}).onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /vec3 land\(vec2/); assert.doesNotMatch(shader.fragmentShader, /\bdiscard\b/);
});

test('the ground ends at the water of the creeks and ponds', async () => {
  const { W, ground } = await city(), flat = r => Math.abs(r.reduce((s, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return s + (x * Z - X * z) / 2; }, 0));
  const l = shores(W); assert.equal(l.length, 5);
  const wet = l.reduce((s, { corners: [r, ...islands] }) => s + flat(r) - islands.reduce((t, i) => t + flat(i), 0), 0);
  let dry = 0; for (const { geometry: { attributes: { position: p }, index } } of ground) {
    if (p.array.some(v => Math.abs(v) > 1024)) continue;   // the land past the edge
    for (let i = 0; i < index.count; i += 3) { const [a, b, c] = [0, 1, 2].map(k => index.getX(i + k)), up = (p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)); assert.ok(up >= 0, 'faces up'); dry += up / 2; }
  }
  const fountain = 24 * 8;   // cutTheatre leaves out 24 triangles under the fountain's paving
  const off = dry - (2048 ** 2 - wet - fountain); assert.ok(Math.abs(off) < 2, `${off.toFixed(1)} m² of ground too many`);
});
