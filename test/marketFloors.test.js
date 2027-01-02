import assert from 'node:assert/strict';
import test from 'node:test';
import { Raycaster, Scene, Vector3 } from 'three';
import { FRONTS, buildMarket, marketWalls } from '../src/market.js';
import { read } from '../src/read-node.js';
import { squareTrees } from '../src/street.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 100 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };

const W = await loadWorld(read), scene = new Scene();
buildMarket(W, scene, { shadow: 0 });
scene.updateMatrixWorld(true);

test('no Market Square shop floor lies below its sidewalk', () => {
  const buried = [];
  for (const s of FRONTS) for (let k = -9; k <= 9; k++) {
    const u = s.L * k / 20, x = s.m[0] + s.dx * u - s.dz * 1.6, z = s.m[1] + s.dz * u + s.dx * 1.6;
    const deep = W.walkAt(x, z) - s.y;
    if (deep > .4) buried.push(`${x.toFixed(1)}, ${z.toFixed(1)}: ${deep.toFixed(2)} m`);
  }
  assert.deepEqual(buried, []);
});

test('every Market Square door ends at its sidewalk', () => {
  const off = [];
  let doors = 0;
  for (const s of FRONTS) for (const [u, dy] of s.entries || []) {
    const x = s.m[0] + s.dx * u - s.dz * .6, z = s.m[1] + s.dz * u + s.dx * .6, h = s.y + dy - W.walkAt(x, z);
    doors++;
    if (Math.abs(h) > .3) off.push(`${x.toFixed(1)}, ${z.toFixed(1)}: ${h.toFixed(2)} m`);
  }
  assert.ok(doors > 50);
  assert.deepEqual(off, []);
});

test('the floor of the stage follows the paving', () => {
  const ray = new Raycaster(), down = new Vector3(0, -1, 0), off = [];
  for (let u = -4.5; u <= 4.5; u += 2.25) for (let v = -6; v <= 6; v += 2) {
    const x = 64.6 + u * .912 + v * .41, z = -338.2 - u * .41 + v * .912, y = W.walkAt(x, z);
    ray.set(new Vector3(x, y + 1, z), down);
    const h = ray.intersectObjects(scene.children.filter(m => !m.isInstancedMesh), false)[0]?.point.y - y;
    if (!(h > 0 && h < .12)) off.push(`${x.toFixed(1)}, ${z.toFixed(1)}: ${h.toFixed(2)} m`);
  }
  assert.deepEqual(off, []);
});

test('nobody walks through the stage towers, its low wall or the alley gateway', () => {
  const near = (a, b) => Math.abs(a - b) < .011;
  const walls = marketWalls();
  assert.equal(walls.length, 21);
  for (const w of walls) assert.ok(FENCES.some(f => [0, 1, 2, 3].every(i => near(f[i], w[i]))), 'src/walk.js is stale: run pipeline/2g_walk.mjs');
});

test('the square\'s tree pits lie on level paving', () => {
  const trees = squareTrees(W);
  assert.ok(trees.length);
  for (const [x, z] of trees) {
    const h = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => W.walkAt(x + a, z + b));
    assert.ok(Math.max(...h) - Math.min(...h) < .2, `${x}, ${z}`);
  }
});
