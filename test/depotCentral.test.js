import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { millMine, millMineWalk, millPart, millPoint, PLAN, POSTS, STEPS } from '../src/millMine.js';
import { lilyCorner, lilyPart, cornerPoint, SHOPS } from '../src/lilyCorner.js';
import { depotCorner, depotCornerPart, depotCornerPoint } from '../src/depotCorner.js';
import { CRANES, depotSite, depotSiteWalk, LINES, siteCleared } from '../src/depotSite.js';
import { depotFurniture, depotStreet } from '../src/depotStreet.js';
import { FENCES } from '../src/walk.js';

// Signs paint on a canvas in the browser. The geometry needs none of it.
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };
const W = await loadWorld(read), made = {};
const add = (g, x, y, z, turn = 0) => {
  const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = turn; m.updateMatrixWorld(); m.raw = g; (made.list ??= []).push(m); return m;
};
for (const f of [millMine, lilyCorner, depotCorner, depotSite, depotFurniture]) f(W, add);
const named = name => made.list.find(m => m.name === name);
const ray = (from, dir, ...meshes) => new T.Raycaster(new T.Vector3(...from), new T.Vector3(...dir).normalize()).intersectObjects(meshes, false)[0];
const near = (a, b, t, what) => assert.ok(Math.abs(a - b) < t, `${what}: ${a}, expected ${b}`);

test('five mapped buildings give way to the measured ones and no others do', () => {
  const taken = W.city.parts.flatMap((p, i) => p[0]?.[0]?.length && (millPart(p) || lilyPart(p) || depotCornerPart(p)) ? [i] : []);
  assert.deepEqual(taken, [432, 509, 727, 728, 729]);
});

test('every face keeps its area and a usable normal', () => {
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (const m of made.list) {
    const p = m.geometry.attributes.position, n = m.geometry.attributes.normal;
    let bad = 0; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); if (!(b.cross(c).lengthSq() > 0)) bad++; }
    assert.equal(bad, 0, `${m.name}: ${bad} collapsed faces`);
    for (let i = 0; i < n.count; i++) assert.ok(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > .99, `${m.name}: normal ${i}`);
  }
});

test('the venue has the surveyed gable and stepped side wall', () => {
  const hall = named('mill_and_mine'), top = (u, w) => { const [x, z] = millPoint(u, w); return ray([x, 60, z], [0, -1, 0], hall).point.y; };
  near(top(29.25, -.4), 34, .15, 'gable peak'); near(top(35.6, -.4), 33.1, .15, 'shoulder');
  for (const [d, y] of STEPS.slice(1, -1)) near(top(PLAN.side - .2, d + .8), y + .08, .12, `step ${d} m back`);
  assert.equal(POSTS.length, 8); for (let i = 2; i < POSTS.length; i++) near(POSTS[i] - POSTS[i - 1], 5.95, .4, 'canopy bay');
});

test('yard doors stand clear of the front wall and the corner column', () => {
  const hall = named('mill_and_mine'), face = PLAN.side;
  // Look square at each leaf 4 cm inside its frame. Brick flush with the wall
  // here would mean that something crosses the opening.
  for (const [a, b] of [[.2, 2.1], [2.4, 4.3], [10.65, 12.5]]) for (const w of [a + .04, a + .3, (a + b) / 2 - .2, (a + b) / 2 + .2, b - .3, b - .04]) for (const y of [27.7, 28.3, 29.1]) {
    const [x, z] = millPoint(face + 1.2, w), [u, v] = millPoint(face, w), hit = ray([x, y, z], [u - x, 0, v - z], hall); assert.ok(hit.distance > 1.2 - .04 && hit.distance < 1.36, `door at ${w} m, ${y}: ${hit.distance}`);
    assert.ok(hit.distance > 1.21 || Math.abs(w - a) < .1 || Math.abs(w - b) < .1, `brick across the door at ${w} m, ${y}`);
  }
  assert.ok(POSTS[0] < .2 - .1, 'the corner column hides the first door');
  // One skin of brick at the corner, from the yard and from the street.
  const skins = (from, dir) => { const h = new T.Raycaster(new T.Vector3(...from), new T.Vector3(...dir)).intersectObject(hall, false); return h.filter(k => k.distance < h[0].distance + .004 && Math.abs(k.face.normal.y) < .5).length; };
  const [cx, cz] = millPoint(1, 0), n = [cx - millPoint(0, 0)[0], cz - millPoint(0, 0)[1]], [qx, qz] = millPoint(0, 1), m = [qx - millPoint(0, 0)[0], qz - millPoint(0, 0)[1]];
  for (const y of [27.93, 28.71, 30.17, 32.43]) { const [x, z] = millPoint(face + 1, -.37), [u, v] = millPoint(face - .13, -1.6); assert.equal(skins([x, y, z], [-n[0], 0, -n[1]]), 1, `yard side at ${y}`); assert.equal(skins([u, y, v], [m[0], 0, m[1]]), 1, `street side at ${y}`); }
});

test('the mill shops keep two parapets, set-back rooms and their openings', () => {
  const shop = named('white_lily_corner'), top = (s, t) => { const [x, z] = cornerPoint(s, t); return ray([x, 70, z], [0, -1, 0], shop).point.y; };
  near(top(SHOPS.front + .15, -10), 34.2, .1, 'low parapet'); near(top(SHOPS.front + .15, -3), 37.95, .1, 'high parapet');
  near(top(7, -2), 40.95, .2, 'first room'); near(top(13, -4), 42.3, .2, 'second room'); near(top(27, -6), 47.7, .15, 'warehouse roof'); near(top(19, 3), 52.9, .2, 'bin room');
  // Glass sits behind the stucco in all nine upper windows on Central.
  for (const [t, y] of [[-12.14, 31], [-9.9, 31], [-7.63, 31], [-3.91, 31], [-1.55, 31], [-4.26, 34.6], [-1.89, 34.6]]) { const [x, z] = cornerPoint(-6, t + .16), [u, v] = cornerPoint(0, t + .16), hit = ray([x, y - .3, z], [u - x, 0, v - z], shop); assert.ok(hit.distance > 6.5, `window at ${t}: ${hit.distance}`); }
});

test('the painted corner is cut at the junction and meets the pavement', () => {
  const bar = named('depot_central_corner'), top = (u, w) => { const [x, z] = depotCornerPoint(u, w); return ray([x, 60, z], [0, -1, 0], bar).point.y; };
  near(top(12, -1.4), 35.7, .12, 'Depot parapet'); near(top(23, 30), 32.6, .3, 'lower shed');
  const [x, z] = depotCornerPoint(27.75, -1.45); assert.equal(ray([x, 60, z], [0, -1, 0], bar)?.point.y > 30, false, 'the corner is open');
  for (let u = 1; u < 25; u += 3) { const [a, b] = depotCornerPoint(u, -1.7); assert.ok(W.groundAt(a, b) > 25, 'wall foot below grade'); }
});

test('cranes stand where the crossed sight lines put them', () => {
  for (const [i, c] of CRANES.entries()) { const box = new T.Box3().setFromObject(named('depot_tower_crane_' + (i + 1))); assert.ok(box.max.y > c.slew + 4.5 && box.max.y < c.slew + 6.5); assert.ok(box.min.y < W.groundAt(...c.at) + .1); near(Math.hypot(...c.aim), 1, .01, 'jib bearing'); }
  // Clear of each other through a full turn at their own heights.
  const [a, b] = CRANES; assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 60);
});

test('the haul gate on Central stays open and felled trees stay out', () => {
  const [p, q] = [LINES.central[1], LINES.tracks[0]], gap = Math.hypot(p[0] - q[0], p[1] - q[1]); near(gap, 6.3, .5, 'gate');
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [ox, oz] = cornerPoint(-4, 19); const hit = ray([ox, W.groundAt(ox, oz) + 1, oz], [m[0] - ox, 0, m[1] - oz], named('depot_building_site'));
  assert.ok(!hit || hit.distance > Math.hypot(m[0] - ox, m[1] - oz) + 3, 'something blocks the gate');
  const t = W.trees; let cut = 0; for (let i = 0; i < W.nTrees; i++) cut += siteCleared(t.x[i] / 10, t.z[i] / 10); assert.ok(cut > 0 && cut < 40, `${cut} trees`);
});

test('generated furniture leaves the two streets but not the blocks around them', () => {
  for (const p of [[90, -962], [140, -1001], [165, -970]]) assert.ok(depotStreet(...p)); for (const p of [[-20, -880], [200, -870], [60, -1020], [0, 0]]) assert.ok(!depotStreet(...p));
});

test('walk barriers match the fences that are drawn', () => {
  const round = r => r.map(v => Math.round(v * 100) / 100).join();
  const saved = new Set(FENCES.map(round)); for (const f of [...millMineWalk()[1], ...depotSiteWalk()[1]]) assert.ok(saved.has(round(f)), `run pipeline/2g_walk.mjs: ${round(f)}`);
});
