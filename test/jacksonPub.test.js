import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { centralWest } from '../src/centralWest.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('the Jackson service door sits behind a shallow arch between two circular openings', async t => {
  const W = await loadWorld(read);
  const original = globalThis.document;
  t.after(() => {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });
  const context = new Proxy({}, { get: () => () => {} });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  let pub;
  centralWest(W, g => (pub = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }))));
  const corner = new T.Vector3(-11.987716, 0, 7.495857);
  const across = new T.Vector3(-.99687, 0, .079059);
  const outward = new T.Vector3(-across.z, 0, across.x);
  const depth = (x, y) => {
    const start = corner.clone().addScaledVector(across, x).addScaledVector(outward, .5).setY(y);
    const hit = new T.Raycaster(start, outward.clone().negate(), 0, 1).intersectObject(pub, false)[0];
    assert.ok(hit, 'missing wall or backing at ' + [x,y]);
    return hit.distance - .5;
  };
  for (const [x,y] of [[9.79,25.86],[21.39,26.034]]) {
    assert.ok(depth(x,y) > .06);
    assert.ok(Math.abs(depth(x,y-.81)) < .001);
  }
  assert.ok(Math.abs(depth(16.62,25.974)) < .001);
  assert.ok(depth(19.17,24.29) > .12);
  assert.ok(depth(19.17,25.616) > .17);
  assert.ok(Math.abs(depth(19.72,25.616)) < .001);
  assert.ok(depth(20.15,25.8) < -.1);
});
