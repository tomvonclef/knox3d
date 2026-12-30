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
import { depot } from '../src/depot.js';
import { depotDetails } from '../src/depotDetails.js';
import { millYard } from '../src/millYard.js';
import { muralWall } from '../src/muralWall.js';
import { meltingPot } from '../src/meltingPot.js';
import { cokeBuilding } from '../src/cokeBuilding.js';
import { crossingSignal } from '../src/crossingSignal.js';
import { tracksStreet } from '../src/tracksStreet.js';
import { tracksBackdrop } from '../src/tracksBackdrop.js';
import { overlaps } from './overlap.js';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 100 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };
const W = await loadWorld(read);

test('the check sees two walls that cross in one plane, and not a joint', () => {
  const box = (x, w, shade) => { const g = new T.BoxGeometry(w, 3, .3).toNonIndexed(); g.translate(x, 0, 0); g.setAttribute('color', new T.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(shade), 3)); return g; };
  const pair = (a, b) => { const g = new T.BufferGeometry(); for (const k of ['position', 'color']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); return new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); };
  assert.ok(overlaps(pair(box(0, 2, .3), box(1.5, 2, .6))).length > 0);
  assert.equal(overlaps(pair(box(0, 2, .3), box(2, 2, .6)), { reach: 60 }).length, 0);
});

for (const [f, name] of [[millMine, 'mill_and_mine'], [lilyCorner, 'white_lily_corner'], [depotCorner, 'depot_central_corner'], [depotFurniture, 'depot_street_fixtures'], [depotSite, 'depot_building_site'], [muralWall, 'central_mural_wall'], [depotBackdrop, 'depot_backdrop'], [depotGround, 'depot_central_paving'], [depotGround, 'depot_central_markings'], [depotGround, 'central_grade_crossing'], [depot, 'central_street_mill'], [millYard, 'mill_white_wing'], [depotDetails, 'depot_details'], [meltingPot, 'melting_pot_building'], [cokeBuilding, 'coca_cola_building'], [crossingSignal, 'central_crossing_signal'], [tracksStreet, 'central_tracks_street'], [tracksStreet, 'central_tracks_ground'], [tracksBackdrop, 'central_tracks_backdrop']]) test(`${name} has no visible overlapping faces`, () => {
  const made = []; f(W, (g, x, y, z, turn = 0) => { const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = turn; made.push(m); return m; });
  const mesh = made.find(m => m.name === name), at = new T.Vector3();
  // Faces buried in the ground can share a plane unseen.
  // The mill’s big windows have two slivers behind the glass.
  const hits = overlaps(mesh, { least: f === depot ? .14 : .1, reach: 60 }).filter(([, ...p]) => { at.set(...p).applyMatrix4(mesh.matrixWorld); return at.y > W.groundAt(at.x, at.z); });
  assert.equal(hits.length, 0, hits.slice(0, 8).map(h => h.join(' ')).join(' | '));
});
