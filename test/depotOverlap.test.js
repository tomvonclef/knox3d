// Kept apart from depotCentral.test.js so that it runs alongside it.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { millMine } from '../src/millMine.js';
import { lilyCorner } from '../src/lilyCorner.js';
import { depotCorner } from '../src/depotCorner.js';
import { depotSite } from '../src/depotSite.js';
import { depotFurniture } from '../src/depotStreet.js';
import { depotGround } from '../src/depotGround.js';
import { depotBackdrop } from '../src/depotBackdrop.js';
import { overlaps } from './overlap.js';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };
const W = await loadWorld(read);

test('the check sees two walls that cross in one plane, and not a joint', () => {
  const box = (x, w, shade) => { const g = new T.BoxGeometry(w, 3, .3).toNonIndexed(); g.translate(x, 0, 0); g.setAttribute('color', new T.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(shade), 3)); return g; };
  const pair = (a, b) => { const g = new T.BufferGeometry(); for (const k of ['position', 'color']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); return new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); };
  assert.ok(overlaps(pair(box(0, 2, .3), box(1.5, 2, .6))).length > 0);
  assert.equal(overlaps(pair(box(0, 2, .3), box(2, 2, .6)), { reach: 60 }).length, 0);
});

for (const [f, name] of [[millMine, 'mill_and_mine'], [lilyCorner, 'white_lily_corner'], [depotCorner, 'depot_central_corner'], [depotFurniture, 'depot_street_fixtures'], [depotSite, 'depot_building_site'], [depotBackdrop, 'depot_backdrop'], [depotGround, 'depot_central_paving'], [depotGround, 'depot_central_markings'], [depotGround, 'central_grade_crossing']]) test(`${name} has no visible overlapping faces`, () => {
  const made = []; f(W, (g, x, y, z, turn = 0) => { const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = turn; made.push(m); return m; });
  const hits = overlaps(made.find(m => m.name === name), { least: .1, reach: 60 });
  assert.equal(hits.length, 0, hits.slice(0, 8).map(h => h.join(' ')).join(' | '));
});
