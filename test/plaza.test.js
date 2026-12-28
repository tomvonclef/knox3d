import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { plaza, plazaDeck, plazaWalk } from '../src/plaza.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const RY = .4217;
const pt = (u, v) => [355.5 + u * Math.cos(RY) + v * Math.sin(RY), 30.3 - u * Math.sin(RY) + v * Math.cos(RY)];

test('First Tennessee Plaza south deck stays level to the railing and is written to src/walk.js', () => {
  const decks = plazaDeck();
  for (const row of decks) {
    assert.ok(DECKS.some(d => d.every((v, i) => Math.abs(v - row[i]) < .01)));
  }
  const at = (u, v) => {
    const [x, z] = pt(u, v), found = decks.filter(([x0, , z0, x1, , z1, width]) => {
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), t = ((x - x0) * dx + (z - z0) * dz) / (len * len);
      return t >= 0 && t <= 1 && Math.abs((x - x0) * -dz + (z - z0) * dx) / len <= width / 2 + 1e-6;
    });
    for (const d of found) assert.equal(d[1], d[4]);
    return found.length ? Math.max(...found.map(d => d[1])) : null;
  };
  // Points along the south deck (including u=25, v=76 where the 4 m ground grid dipped to 29.86) lie inside the deck.
  for (const [u, v] of [[6, 72], [25, 72], [25, 76], [35, 76], [44, 76], [50, 76]]) assert.equal(at(u, v), 31.45, `(${u}, ${v})`);
  // The survey drops beside the garage.
  assert.equal(at(52.5, 74), 31.09);
  // Walking onto the deck from the plaza is level to within 12 cm.
  for (let u = 5; u < 53; u += .5) {
    const v = u > 48 && u < 51.6 ? 64 : 70, step = at(u, v + .05) - W.walkAt(...pt(u, v - .05));
    assert.ok(Math.abs(step) < .12, `step of ${step} at u=${u}`);
  }
});

test('First Tennessee Plaza south railing meets the deck at 31.45 m and leaves the footbridge gap open', () => {
  const fences = plazaWalk();
  for (const row of fences) {
    assert.ok(FENCES.some(f => f.every((v, i) => Math.abs(v - row[i]) < .01)));
  }
  const deckRails = fences.slice(0, 2);
  for (const rail of deckRails) {
    assert.equal(rail[4], 31.45);
    assert.ok(rail[4] + rail[5] >= 32.8);
  }
  const crosses = (u0, v0, u1, v1) => deckRails.some(([ax, az, bx, bz]) => {
    const [cx, cz] = pt(u0, v0), [dx, dz] = pt(u1, v1);
    const side = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
    return side(ax, az, bx, bz, cx, cz) * side(ax, az, bx, bz, dx, dz) < 0
      && side(cx, cz, dx, dz, ax, az) * side(cx, cz, dx, dz, bx, bz) < 0;
  });
  for (const u of [10, 25, 39, 46, 48, 52]) assert.ok(crosses(u, 75, u, 78), `rail should block u=${u}`);
  // The gap must match the footbridge: no rail across its deck, no opening beside it.
  const [d] = W.city.decks.filter(d => Math.hypot(d[0][0] / 10 - pt(42.4, 74)[0], d[0][1] / 10 - pt(42.4, 74)[1]) < 1);
  assert.ok(d, 'footbridge deck');
  const mid = (d[0][0] / 10 - 355.5) * Math.cos(RY) - (d[0][1] / 10 - 30.3) * Math.sin(RY), half = d[1] / 20 + .4;
  for (let u = mid - half + .1; u < mid + half - .1; u += .2) assert.equal(crosses(u, 75, u, 78), false, `rail crosses the footbridge at u=${u}`);
  for (const u of [mid - half - .2, mid + half + .2]) assert.ok(crosses(u, 75, u, 78), `open drop beside the footbridge at u=${u}`);
});

test('First Tennessee Plaza geometry has finite vertices and unit normals', () => {
  const meshes = [];
  const root = new T.Group();
  const prevDoc = globalThis.document;
  const ctx = new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 100 }) : () => {} });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
  try {
    plaza(W, (G, x, y, z, ry = 0) => {
      const mesh = new T.Mesh(G.done());
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      root.add(mesh);
      meshes.push({ G, mesh });
      return mesh;
    });
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
  const foot = meshes.find(({ mesh }) => mesh.name === 'plaza_foot');
  assert.ok(foot);
  assert.ok(foot.G.p.every(Number.isFinite));
  for (let i = 0; i < foot.G.n.length; i += 3) {
    assert.ok(Math.hypot(foot.G.n[i], foot.G.n[i + 1], foot.G.n[i + 2]) > .99, `bad normal at ${i / 3}`);
  }
});
