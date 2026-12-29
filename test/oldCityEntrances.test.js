import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { courtPoint, jacksonCourt, jacksonCourtWalk } from '../src/jacksonCourt.js';
import { centralWest, pubWalk } from '../src/centralWest.js';
import { packTriangles } from '../src/meshBuffers.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { DECKS, FENCES } from '../src/walk.js';

const [paths, rails] = jacksonCourtWalk();
const distance = ([x, z], [a, b, c, d]) => {
  const dx = c - a, dz = d - b;
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(a + t * dx - x, b + t * dz - z);
};

test('the Jackson roof and curved masonry retain their profile at viewer precision', async () => {
  let geometry;
  jacksonCourt(g => { geometry = g.done(); return {}; });
  const count = geometry.attributes.position.count;
  packTriangles(geometry);
  assert.equal(geometry.index.count, count);
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const down = (z, y) => new T.Raycaster(new T.Vector3(0, y, z), new T.Vector3(0, -1, 0))
    .intersectObject(mesh)[0].point.y;
  for (const r of [1.4, 2.8, 4.8]) assert.ok(Math.abs(down(r, 33) - (29.16 - .503 * r)) < .06);
  for (const [r, y] of [[4.7, 23.55], [4.4, 23.693], [4.1, 23.837], [3.7, 23.98]]) {
    assert.ok(Math.abs(down(r, 25) - y) < .002);
  }
  const W = await loadWorld(read);
  let previous = 0;
  for (const z of [10.6, 9.5, 8.1]) {
    const y = down(z, 23.54);
    assert.ok(y > W.groundAt(...courtPoint(0, z)) && y > previous && y < 23.55);
    previous = y;
  }
});

test('the pub keeps its sign and painted wall batches separate from solid fittings', async t => {
  const W = await loadWorld(read);
  const context = new Proxy({}, { get: () => () => {} });
  const original = globalThis.document;
  t.after(() => {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  let pub;
  centralWest(W, g => (pub = new T.Mesh(g.done())));
  assert.deepEqual(pub.children.map(m => m.name).sort(), ['jackson_painted_panels', 'music_pub']);
  const count = pub.geometry.attributes.position.count;
  packTriangles(pub.geometry);
  assert.equal(pub.geometry.index.count, count);
});

test('both stairs admit a walker while guardrails and closed doors block crossings', () => {
  const gap = (x, z) => Math.min(...rails.map(row => distance(courtPoint(x, z), row)));
  for (const [x, z] of [[-5.95, 10.8], [-5.95, 9], [8.4, -1.89], [5, -2.14], [0, 4]]) assert.ok(gap(x, z) > .4);
  for (const [x, z] of [[0, 10.8], [0, 3.27], [6.85 + .49 * 1.18 + .5, -.935]]) assert.ok(gap(x, z) < .01);
  assert.ok(paths.some(([, y, , , h]) => y === 23.55 && h === 23.98));
});

test('the published walking data includes the court and both pub steps', async () => {
  const pub = pubWalk(await loadWorld(read));
  const includes = (all, row) => all.some(a => row.every((v, i) => Math.abs(a[i] - v) < .0051));
  for (const row of [...paths, ...pub]) assert.ok(includes(DECKS, row));
  for (const row of rails) assert.ok(includes(FENCES, row));
});
