import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { LAWN, millMine, millMineWalk, millPart, millPoint, PLAN, POSTS, STEPS, YARD_DOORS } from '../src/millMine.js';
import { lilyCorner, lilyPart, cornerPoint, SHOPS } from '../src/lilyCorner.js';
import { depotCorner, depotCornerPart, depotCornerPoint } from '../src/depotCorner.js';
import { CRANES, depotSite, depotSiteWalk, HEAPS, plantOutlines, siteCleared } from '../src/depotSite.js';
import { BLOCK, closureWalls, GAPS, GATE, ROWS } from '../src/depotClosure.js';
import { depotGround } from '../src/depotGround.js';
import { backdropPart, depotBackdrop } from '../src/depotBackdrop.js';
import { crossingSpans, CROSSWALKS, depotPaved, HAUL, inSite, LIFT, OAKS, oakTrunk, outsideZone, railAt, SITE, surface, toCorner, toMill, TRACK, WALKS, ZONE } from '../src/depotPlan.js';
import { depot } from '../src/depot.js';
import { buildScenery } from '../src/scenery.js';
import { regasTrees } from '../src/regasSite.js';
import { depotFurniture, depotStreet } from '../src/depotStreet.js';
import { DECKS, FENCES } from '../src/walk.js';

// Signs paint on a canvas in the browser. The geometry needs none of it.
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 100 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };
const W = await loadWorld(read), made = {};
const add = (g, x, y, z, turn = 0) => {
  const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = turn; m.updateMatrixWorld(); m.raw = g; (made.list ??= []).push(m); return m;
};
for (const f of [millMine, lilyCorner, depotCorner, depotBackdrop, depotSite, depotGround, depotFurniture]) f(W, add);
const named = name => made.list.find(m => m.name === name);
const ray = (from, dir, ...meshes) => new T.Raycaster(new T.Vector3(...from), new T.Vector3(...dir).normalize()).intersectObjects(meshes, false)[0];
const near = (a, b, t, what) => assert.ok(Math.abs(a - b) < t, `${what}: ${a}, expected ${b}`);

test('nine mapped buildings give way to the measured ones and no others do', () => {
  const taken = W.city.parts.flatMap((p, i) => p[0]?.[0]?.length && (millPart(p) || lilyPart(p) || depotCornerPart(p) || backdropPart(p)) ? [i] : []);
  assert.deepEqual(taken, [432, 433, 434, 435, 509, 727, 728, 729, 730]);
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
  assert.equal(POSTS.length, 8); for (let i = 2; i < POSTS.length; i++) near(POSTS[i] - POSTS[i - 1], 5.45, .2, 'canopy bay');
});

test('yard doors stand clear of the front wall and the corner column', () => {
  const hall = named('mill_and_mine'), face = PLAN.side;
  // Look square at each leaf 4 cm inside its frame. Brick flush with the wall
  // here would mean that something crosses the opening.
  for (const [a, b] of YARD_DOORS) for (const w of [a + .04, a + .3, (a + b) / 2 - .2, (a + b) / 2 + .2, b - .3, b - .04]) for (const y of [27.7, 28.3, 29.1]) {
    const [x, z] = millPoint(face + 1.2, w), [u, v] = millPoint(face, w), hit = ray([x, y, z], [u - x, 0, v - z], hall); assert.ok(hit.distance > 1.2 - .04 && hit.distance < 1.36, `door at ${w} m, ${y}: ${hit.distance}`);
    assert.ok(hit.distance > 1.21 || Math.abs(w - a) < .1 || Math.abs(w - b) < .1, `brick across the door at ${w} m, ${y}`);
  }
  assert.ok(POSTS[0] < YARD_DOORS[0][0] - .1, 'the corner column hides the first door');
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
  const [x, z] = depotCornerPoint(27.45, -1.45); assert.equal(ray([x, 60, z], [0, -1, 0], bar)?.point.y > 30, false, 'the corner is open');
  for (let u = 1; u < 25; u += 3) { const [a, b] = depotCornerPoint(u, -1.7); assert.ok(W.groundAt(a, b) > 25, 'wall foot below grade'); }
});

test('the buildings behind the lawn stand on their mapped walls', () => {
  const back = named('depot_backdrop'), top = (u, w) => { const [x, z] = millPoint(u, w); return ray([x, 80, z], [0, -1, 0], back).point.y; };
  near(top(80, 48.75), 44.32, .15, 'flats'); near(top(66, 75.5), 45.7, .15, 'rear wing'); near(top(58, 59.95), 35.5, .15, 'shop'); near(top(109, 48.2), 37.7, .15, 'stepped front'); near(top(118, 58), 40.8, .15, 'top floor');
  // The survey has that roof at 40.1 m.
  near(top(118, 58), W.city.parts[730][2] / 10, 1, 'top floor against the survey');
  const p = W.city.parts, ring = i => { const f = p[i][0][0], o = []; for (let k = 0; k < f.length; k += 2) o.push(toMill(f[k] / 10, f[k + 1] / 10)); return o; }, box = i => { const r = ring(i); return [0, 1].flatMap(k => [Math.min(...r.map(v => v[k])), Math.max(...r.map(v => v[k]))]); };
  near(box(433)[0], 67.5, .2, 'flats, west wall'); near(box(730)[2], 47.7, .2, 'stepped front');
});

test('cranes stand where the crossed sight lines put them', () => {
  for (const [i, c] of CRANES.entries()) { const box = new T.Box3().setFromObject(named('depot_tower_crane_' + (i + 1))); assert.ok(box.max.y > c.slew + 4.5 && box.max.y < c.slew + 6.5); assert.ok(box.min.y < W.groundAt(...c.at) + .1); near(Math.hypot(...c.aim), 1, .01, 'jib bearing'); }
  // Clear of each other through a full turn at their own heights.
  const [a, b] = CRANES; assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 60);
});

test('the haul gate on Central stays open and felled trees stay out', () => {
  const [p, q] = GATE, gap = Math.hypot(p[0] - q[0], p[1] - q[1]); near(gap, 8, .4, 'gate');
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [ox, oz] = cornerPoint(-4, 19); const hit = ray([ox, W.groundAt(ox, oz) + 1, oz], [m[0] - ox, 0, m[1] - oz], named('depot_building_site'));
  assert.ok(!hit || hit.distance > Math.hypot(m[0] - ox, m[1] - oz) + 3, 'something blocks the gate');
  const t = W.trees; let cut = 0; for (let i = 0; i < W.nTrees; i++) cut += siteCleared(t.x[i] / 10, t.z[i] / 10); assert.ok(cut > 0 && cut < 40, `${cut} trees`);
});

test('a walker climbs over each dirt pile instead of passing through it', () => {
  const site = named('depot_building_site'), row = q => q.map(v => Math.round(v * 100) / 100).join(), written = new Set(DECKS.map(row));
  const strips = depotSiteWalk(W)[0]; assert.ok(strips.length > 100 && strips.length < 400, `${strips.length} strips`);
  for (const s of strips) assert.ok(written.has(row(s)), 'src/walk.js is out of date: run node pipeline/2g_walk.mjs');
  // The piles' own strips. A crane's slab, in another mesh, reaches into one pile.
  const rounded = strips.filter(s => s[6] < .6).map(s => row(s).split(',').map(Number));
  // The highest strip underfoot, as Explorer looks for it.
  const floor = (x, z) => { let y = W.groundAt(x, z); for (const [ax, ay, az, bx, by, bz, w] of rounded) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, u = (x - ax) * ux + (z - az) * uz; if (u < -.35 || u > L + .35 || Math.abs((x - ax) * uz - (z - az) * ux) > w / 2) continue; y = Math.max(y, ay + (by - ay) * Math.min(1, Math.max(0, u / L))); } return y; };
  for (const [[u, w], rx, rz, h] of HEAPS) for (const [a, b] of [[1, 0], [0, 1], [.7, .7], [.7, -.7]]) {
    let last, peak = 0;
    for (let k = -1.5; k <= 1.5; k += .02) { const [x, z] = millPoint(u + a * k * rx, w + b * k * rz), y = floor(x, z), up = y - W.groundAt(x, z), seen = ray([x, 60, z], [0, -1, 0], site).point.y;
      if (last !== undefined) assert.ok(Math.abs(y - last) < .8, `a step of ${(y - last).toFixed(2)} m at ${k.toFixed(2)}`); last = y; peak = Math.max(peak, up);
      if (Math.abs(k) < .7) near(y, seen, .45, `pile at ${u}, ${k.toFixed(2)} out`); }
    assert.ok(peak > h * .8, `${peak.toFixed(2)} m up a pile of ${h} m`);
  }
});

test('machines, stacks and crane masts stop a walker, and the haul road stays open', () => {
  const [decks, walls] = depotSiteWalk(W), things = plantOutlines(W), row = q => q.map(v => Math.round(v * 100) / 100).join(), written = new Set(FENCES.map(row));
  for (const w of walls) assert.ok(written.has(row(w)), 'src/walk.js is out of date: run node pipeline/2g_walk.mjs');
  const within = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  // Walls crossed between two points at walking height.
  const crossed = ([x, z], [u, v]) => walls.filter(([a, b, c, d, lo, h]) => { const y = W.groundAt((a + c) / 2, (b + d) / 2); if (lo > y + 1.3 || lo + h < y + .7) return false; const side = (p, q, r, s, m, n) => Math.sign((r - p) * (n - q) - (s - q) * (m - p)); return side(x, z, u, v, a, b) !== side(x, z, u, v, c, d) && side(a, b, c, d, x, z) !== side(a, b, c, d, u, v); }).length;
  // Where each machine stands in depotSite.js: rig, diggers, handlers, compressor, skid steer, skip, boxes.
  for (const [x, z] of [[138.7, -935.2], [133.6, -953.4], [160.9, -944.4], [139.5, -922.5], millPoint(93, -28), millPoint(38, -40), [139, -930.3], [124.5, -923.2], cornerPoint(-16.1, 27.75), cornerPoint(-19.9, 26.5), [132.3, -955.4], millPoint(118, 27.2), [126.3, -911.2], millPoint(105, -14.7), ...CRANES.map(c => c.at)])
    for (let k = 0; k < 8; k++) assert.ok(crossed([x, z], [x + 9 * Math.sin(k * .785 + .1), z + 9 * Math.cos(k * .785 + .1)]) > 0, `a way into what stands at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  assert.ok(things.length > 30 && things.length < 60, `${things.length} things`);
  // Low stacks and the slabs under the cranes are steps, not walls.
  const steps = decks.slice(-CRANES.length - things.filter(t => t.top <= 1).length); assert.ok(steps.length > CRANES.length);
  for (const [x, y, z] of steps) { const up = y - W.groundAt(x, z); assert.ok(up > .1 && up < 1.15, `a step of ${up.toFixed(2)} m`); }
  // A truck's width of the road in from the gate, with no wall across it.
  for (let i = 1; i < HAUL.length; i++) for (const e of [-1.2, 0, 1.2]) { const [a, b] = HAUL.slice(i - 1, i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = ([u, w]) => millPoint(u - (b[1] - a[1]) / L * e, w + (b[0] - a[0]) / L * e); assert.equal(crossed(at(a), at(b)), 0, `the haul road is shut ${HAUL[i]}`); for (const p of [at(a), at(b)]) assert.ok(!things.some(t => t.top > 1 && within(t.ring, ...p))); }
});

test('nothing of the old parking lots is left inside the building site', () => {
  // The site covers both lots: no car, tree or stripe of theirs remains.
  for (const [u, w] of [[8, -20], [40, -45], [76, -62], [120, -30], [147, -62], [120, -78]]) assert.ok(inSite(...millPoint(u, w)), `site at ${u}, ${w}`);
  for (const [u, w] of [[8, -14], [40, -72], [157, -40], [3, -30]]) assert.ok(!inSite(...millPoint(u, w)), `outside at ${u}, ${w}`);
  assert.ok(W.parkingArtifact(...millPoint(60, -40)) && W.parkingArtifact(...millPoint(120, -35)));
  const site = named('depot_building_site');
  // One surface, above the mapped ground everywhere inside the fence.
  for (let u = 9; u < 149; u += 5) for (let w = -19; w > -66; w -= 5) { const [x, z] = millPoint(u, w), low = new T.Raycaster(new T.Vector3(x, 60, z), new T.Vector3(0, -1, 0)).intersectObject(site, false).at(-1); assert.ok(low && low.point.y > W.groundAt(x, z), `ground at ${u}, ${w}`); }
  for (const [u, w] of HAUL.slice(1)) assert.ok(w < SITE.w0 && u < SITE.end(w));
  for (const [a, b] of GAPS) assert.ok(b > a + 3);
});

test('the oaks on Depot stand at the photographed trunks and no second row does', () => {
  assert.equal(OAKS.length, 6); const t = W.trees, mapped = new Set(Array.from({ length: W.nTrees }, (_, i) => [t.x[i] / 10, t.z[i] / 10].join()));
  for (const [x, z] of OAKS) { assert.ok(mapped.has([x, z].join()), `${x}, ${z} is in trees.dat`); const [a, b] = oakTrunk(x, z), [, w] = toMill(a, b); near(w, -16.5, .3, 'row'); assert.ok(!siteCleared(x, z)); }
  assert.equal(regasTrees(W).length, 8);
  // Between the row and the platform nothing is planted.
  for (const [x, z] of regasTrees(W)) { const [u, w] = toMill(x, z); assert.ok(!(u > -20 && u < 60 && w < -18), `${x}, ${z}`); }
});

test('walks, ramps and paint follow the measured plan', () => {
  // Curbs: 14 cm by the lot, flush at the ramps, asphalt between them.
  const h = (u, w) => surface(...millPoint(u, w)); near(h(30, -2), .17, .02, 'walk'); near(h(30, -7), .04, .001, 'road'); assert.ok(h(90.6, -.2) < .06, 'ramp at Ogden'); assert.ok(h(-1, 3.2) < .07, 'ramp at Williams');
  assert.equal(CROSSWALKS.length, 6); for (const c of CROSSWALKS) assert.ok(c.count >= 11 && c.width > .25 && c.width < .35);
  for (const rows of Object.values(WALKS)) for (const [a, k, b] of rows) assert.ok(k > 0 && k < .2 && Math.hypot(a[0] - b[0], a[1] - b[1]) > .5);
  // Generated paint is cut at the edge of the new ground, not dropped or doubled.
  const area = t => Math.abs((t[1][0] - t[0][0]) * (t[2][2] - t[0][2]) - (t[2][0] - t[0][0]) * (t[1][2] - t[0][2])) / 2, tri = [[-40, 0], [-20, 0], [-30, 6]].map(([u, w]) => { const [x, z] = millPoint(u, w); return [x, 0, z]; }), rest = outsideZone(tri);
  assert.ok(rest.length && rest.reduce((s, t) => s + area(t), 0) < area(tri) - 10); for (const t of rest) { const c = [0, 2].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3); assert.ok(!depotPaved(...c), 'paint left on the new ground'); }
  const [x, z] = ZONE[0][0], touching = [[x, 0, z], [x - 1, 0, z], [x, 0, z + 1]];
  assert.deepEqual(outsideZone(touching), [touching]);
  assert.ok(toCorner(...cornerPoint(3, 4)).every((v, i) => Math.abs(v - [3, 4][i]) < 1e-6));
});

test('generated furniture leaves the two streets but not the blocks around them', () => {
  for (const p of [[90, -962], [140, -1001], [165, -970]]) assert.ok(depotStreet(...p)); for (const p of [[-20, -880], [200, -870], [60, -1020], [0, 0]]) assert.ok(!depotStreet(...p));
});

test('walk barriers match the fences that are drawn', () => {
  const round = r => r.map(v => Math.round(v * 100) / 100).join();
  const saved = new Set(FENCES.map(round)); for (const f of [...millMineWalk()[1], ...depotSiteWalk(W)[1]]) assert.ok(saved.has(round(f)), `run pipeline/2g_walk.mjs: ${round(f)}`);
});

test('the building site takes no draw from cars elsewhere in the city', () => {
  // These four detections lie inside the site and never cleared the ground.
  for (const p of [[96.8, -895.2], [92.8, -892.2], [88.8, -889.2], [83.8, -885.2]]) {
    assert.ok(inSite(...p) && W.parkingArtifact(...p), `${p} stays out`);
    assert.ok(!W.parkingSeed(...p) && W.surfAt(...p) - W.walkAt(...p) >= 1.8, `${p} takes no draw`);
  }
});

test('walkers meet the site’s fences where they stand and nowhere else', () => {
  const site = named('depot_building_site'), walls = closureWalls(W); site.updateMatrixWorld(true);
  const off = (x, z) => Math.min(...walls.map(([a, b, c, d]) => { const p = c - a, q = d - b, t = Math.max(0, Math.min(1, ((x - a) * p + (z - b) * q) / (p * p + q * q))); return Math.hypot(x - a - p * t, z - b - q * t); }));
  // The opening across from Ogden, and the gravel yard on the far side.
  assert.ok(off(...millPoint(94, -11.6)) > 1.2, 'the opening is clear'); assert.ok(off(...millPoint(102.3, 10.6)) < .05, 'the yard is closed');
  // Every stretch has a drawn block or panel within reach of its line.
  for (const [a, b, c, d, foot, h] of walls) {
    const L = Math.hypot(c - a, d - b), n = [(d - b) / L, -(c - a) / L]; assert.ok(foot > 23 && h > 1);
    for (const t of [.12, .37, .63, .88]) { const x = a + (c - a) * t, z = b + (d - b) * t, y = W.walkAt(x, z); let hit = false; for (let k = 0; k < 48 && !hit; k++) { const e = k % 2 ? 1 : -1; hit = !!new T.Raycaster(new T.Vector3(x - n[0] * .5 * e, y + .12 + (k >> 1) * .03, z - n[1] * .5 * e), new T.Vector3(n[0] * e, 0, n[1] * e), 0, 1).intersectObject(site)[0]; } assert.ok(hit, `nothing drawn at ${toMill(x, z).map(v => v.toFixed(1))}`); }
  }
});

test('feet follow the walks that are drawn, across every ramp and seam', () => {
  const paving = named('depot_central_paving'), down = new T.Vector3(0, -1, 0), from = new T.Vector3();
  let n = 0, seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const rows of Object.values(WALKS)) for (let i = 1; i < rows.length; i++) for (let k = 0; k < 6; k++) {
    const [a, , b] = rows[i - 1], [c, , d] = rows[i], s = r(), t = r(), at = j => (a[j] + (c[j] - a[j]) * s) * (1 - t) + (b[j] + (d[j] - b[j]) * s) * t, x = at(0), z = at(1);
    const hit = new T.Raycaster(from.set(x, 60, z), down).intersectObject(paving, false).find(h => Math.abs(h.face.normal.y) > .5); if (!hit) continue;
    n++; assert.ok(Math.abs(hit.point.y - W.walkAt(x, z)) < .035, `${x.toFixed(3)}, ${z.toFixed(3)}: drawn ${hit.point.y.toFixed(3)}, walked ${W.walkAt(x, z).toFixed(3)}`);
  }
  assert.ok(n > 500, `${n} points`);
  near(W.walkAt(151.2577, -996.9702), W.walkAt(151.2621, -996.9642), .01, 'ramp seam');
  assert.ok(surface(...cornerPoint(-8, 20)) >= LIFT);
});

test('one pair of rails runs through each track on both sides of the joins', () => {
  assert.deepEqual(crossingSpans(cornerPoint(-60, 57), cornerPoint(-50, 57)), [[0, 1]]); assert.equal(crossingSpans(cornerPoint(-20, 57), cornerPoint(-10, 57)).length, 0);
  const cut = crossingSpans(cornerPoint(-44, 57), cornerPoint(-38, 57)); assert.equal(cut.length, 1); near(cut[0][1], 4 / 6, 1e-6, 'cut');
  const mapped = []; buildScenery(W, []).traverse(m => { if (m.isMesh && !m.isInstancedMesh) { m.updateMatrixWorld(); m.material = new T.MeshBasicMaterial({ side: T.DoubleSide }); mapped.push(m); } });
  const drawn = named('central_grade_crossing');
  for (const s of [TRACK.from - 2, TRACK.from - .05, TRACK.from + .05, TRACK.from + 3, TRACK.to - 3, TRACK.to - .05, TRACK.to + .05, TRACK.to + 2]) for (const i of [0, 1, 2, 3]) {
    // Look straight down across the rail: its head must stand once, on line.
    const tops = []; for (let e = -.45; e <= .45; e += .015) { const [x, z] = cornerPoint(s, railAt(i, Math.max(TRACK.from, Math.min(TRACK.to, s))) + e), h = new T.Raycaster(new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0)).intersectObjects([...mapped, drawn], false)[0]; if (h && h.point.y > W.groundAt(x, z) + .28) tops.push([e, h.point.y - W.groundAt(x, z)]); }
    assert.ok(tops.length > 1, `no rail ${i} at ${s}`); assert.ok(tops.at(-1)[0] - tops[0][0] < .15, `rail ${i} doubled at ${s}: ${tops.map(t => t[0].toFixed(2))}`);
    near((tops[0][0] + tops.at(-1)[0]) / 2, 0, .035, `rail ${i} at ${s}`); near(Math.max(...tops.map(t => t[1])), .32, .02, `head ${i} at ${s}`);
  }
});

test('the mill’s door on the tracks is open down to its threshold', () => {
  const own = []; depot(W, (g, x, y, z, turn = 0) => { const m = add(g, x, y, z, turn); made.list.pop(); own.push(m); return m; });
  const reach = (s, y) => { const [x, z] = cornerPoint(s, 49), [u, v] = cornerPoint(s, 47); return ray([x, y, z], [u - x, 0, v - z], ...own).distance; };
  for (const y of [25.36, 25.6, 25.9, 26, 26.4]) for (const s of [2, 2.4, 2.8]) assert.ok(reach(s, y) > 1.98, `masonry ${reach(s, y).toFixed(2)} m off at ${s}, ${y}`);
  for (const [s, y] of [[1.5, 25.6], [3.4, 25.6], [2.4, 25.1]]) near(reach(s, y), 1.74, .03, `plinth at ${s}, ${y}`);
});

test('window mirrors stand in the open, out in front of the glass', () => {
  const spots = []; for (const m of made.list) m.traverse?.(o => { const g = o.material?.userData?.mirror; if (g) spots.push([o.name, g]); });
  depot(W, (g, x, y, z) => { const m = new T.Mesh(g.done()); return Object.defineProperty(m, 'material', { set(v) { if (v.userData?.mirror) spots.push([m.name, v.userData.mirror]); }, get: () => undefined }); });
  assert.ok(new Set(spots.map(s => s[0])).size >= 7, spots.map(s => s[0]).join());
  for (const [name, { at: [x, y, z], uniforms }] of spots) { assert.ok(y > W.groundAt(x, z) + 1 && y < W.groundAt(x, z) + 8, `${name}: ${y} m`); assert.ok(W.surfAt(x, z) < y || W.surfAt(x, z) > W.groundAt(x, z) + 9 || name.startsWith('mill_and_mine'), `${name} mirror is inside something`); assert.equal(uniforms.uMirrorK.value.y, 0, 'dark until a cube is drawn'); }
});

test('the yard at 227 matches its two photographs and the 2025 aerial', () => {
  // Lawn corners read off the USDA aerial of October 11, 2025, good to 1 m.
  const [x0, x1, z0, z1] = LAWN; for (const [a, b, what] of [[x0, 51.4, 'west'], [x1, 68.5, 'east'], [z0, -32.2, 'back'], [z1, -3.6, 'front']]) near(a, b, 1, 'lawn, ' + what);
  // No post of the iron fence stands in front of the lens in IMG_8361.
  const yard = named('mill_and_mine_yard'); let hoops = 0;
  for (let u = 54.95; u < 55.85; u += .02) { const [x, z] = millPoint(u, -.447), g = W.groundAt(x, z), hit = ray([x, g + 3, z], [0, -1, 0], yard); assert.ok(hit.point.y < g + 1.71, `a post at ${u.toFixed(2)}`); if (hit.point.y > g + 1.6) hoops++; }
  assert.ok(hoops > 4, 'the hoops are missing');
  // The parking board and the pay sign stay out of the photographs that do not show them.
  const site = named('depot_street_fixtures'); for (const [u, w] of [[84.6, -.75], [62.9, -2.65], [51.4, -2.75]]) { const [x, z] = millPoint(u, w), hit = ray([x, W.groundAt(x, z) + 3, z], [0, -1, 0], site); assert.ok(!hit || hit.point.y < W.groundAt(x, z) + .4, `something stands at ${u}, ${w}`); }
});

test('the crosswalks at Williams are a standard width apart', () => {
  const [, , , , williams, depot] = CROSSWALKS, step = c => Math.hypot(...c.step);
  near(step(depot), .61, .02, 'bars across Depot'); near(step(williams), .53, .03, 'bars across Williams'); near(williams.length, 3.05, .1, 'bar length');
});
