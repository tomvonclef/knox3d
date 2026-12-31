// Central at the tracks: surveyed walls, the walled yard, the signal, signs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { cornerPoint as A, EAST_CURB, southRoad, surface, toCorner, WEST_CURB } from '../src/depotPlan.js';
import { KINDS } from '../src/carbody.js';
import { depotGround } from '../src/depotGround.js';
import { cokeFront, cokeWall, COKE_FRONT, drive, FENCE, front, FRONT_LENGTH, HYDRANT, LAMPS, PLAQUE, POLES, POSTS, SIDE_LENGTH, STUBS, tracksPart, WALK_EDGE, YARD_WALL } from '../src/tracksPlan.js';
import { FENCES } from '../src/walk.js';

const drawn = new Set(); let depth = 0;
const context = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 100 }) : k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k === 'fillText' ? t => { drawn.add(t); } : (...a) => { assert.ok(a.every(v => typeof v !== 'number' || Number.isFinite(v)), k); }, set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ getContext: context }) };
const { meltingPot, meltingPotSigns, PINK } = await import('../src/meltingPot.js'), { cokeBuilding, cokeSigns } = await import('../src/cokeBuilding.js'), { crossingSignal, GATE, MAST } = await import('../src/crossingSignal.js'), { streetSigns, tracksParked, tracksStreet } = await import('../src/tracksStreet.js'), { ART, Boards } = await import('../src/tracksSigns.js');
const W = await loadWorld(read), made = [], add = (g, x, y, z, turn = 0) => { const m = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = turn; m.updateMatrixWorld(true); made.push(m); return m; };
for (const f of [meltingPot, cokeBuilding, crossingSignal, tracksStreet]) f(W, add);
for (const m of made) { m.material = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.children.forEach(c => { c.material = m.material; }); m.updateMatrixWorld(true); }
const named = n => made.find(m => m.name === n), pot = named('melting_pot_building'), coke = named('coca_cola_building');
// First hit from a point toward another, both [x, z], at height y.
const look = (from, to, y, mesh) => { const o = new T.Vector3(from[0], y, from[1]), d = new T.Vector3(to[0] - from[0], 0, to[1] - from[1]), L = d.length(); return [new T.Raycaster(o, d.normalize()).intersectObject(mesh, false)[0]?.distance, L]; };

test('every mesh is finite and has no collapsed triangle', () => {
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (const m of made) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const area = b.sub(a).cross(c.sub(a)).length(); assert.ok(area > 1e-10, `${m.name}, triangle ${i / 3}: ${area}`); } }
});

test('the fronts stand on the surveyed walls, not on the map outlines', () => {
  for (const u of [1.5, 7.5, 15.2, 25.6]) { const [d] = look(front(u, 4), front(u), 30.6, pot); assert.ok(Math.abs(d - 4) < .06, `Melting Pot at ${u}: ${d}`); }
  for (const v of [8.6, 13.6, 24]) { const [d] = look(drive(v, 4), drive(v), 30.6, pot); assert.ok(d > 3.5 && d < 4.06, `drive at ${v}: ${d}`); }
  for (const u of [3, 6.8, 11.4]) { const [d] = look(cokeFront(u, 4), cokeFront(u), 30.4, coke); assert.ok(Math.abs(d - 4) < .06, `Coca-Cola front at ${u}: ${d}`); }
  for (const u of [1, 9, 11.5]) { const [d] = look(cokeWall(u, 4), cokeWall(u), 30.9, coke); assert.ok(Math.abs(d - 4) < .06, `painted wall at ${u}: ${d}`); }
  // The city does not draw the same two buildings again, and only those two.
  assert.deepEqual(W.city.parts.filter(p => p[0][0]?.length && tracksPart(p)).map(p => p[4]).sort((a, b) => a - b), [592, 995]);
});

test('three map outlines move back to the survey and no other does', () => {
  const north = seed => { const ring = W.city.parts.find(p => p[4] === seed && p[0][0]?.length && (([s, t]) => s > -75 && s < 20 && t > 70 && t < 130)(toCorner(p[0][0][0] / 10, p[0][0][1] / 10)))[0][0], t = []; for (let i = 0; i < ring.length; i += 2) t.push(toCorner(ring[i] / 10, ring[i + 1] / 10)[1]); return Math.min(...t); };
  assert.ok(Math.abs(north(535) - 78.36) < .1, String(north(535))); assert.ok(Math.abs(north(877) - 79.2) < .1); assert.ok(Math.abs(north(934) - 80.15) < .1);
});

test('the yard is closed by its stepped wall, and every stub clears the walk', () => {
  STUBS.forEach(([t, east, west], i) => { assert.ok(west < east && west > WALK_EDGE(t) - .02, `stub ${i} on the walk`); if (i) assert.ok(east < STUBS[i - 1][1] && t > STUBS[i - 1][0]); });
  assert.ok(YARD_WALL.west > STUBS[0][1] && PLAQUE.s < STUBS.at(-1)[2]);
  // A walker inside cannot leave: spread out from two places in the yard on a
  // 5 cm grid, shoulders 8 cm wide, and see whether the street is reached.
  const near = FENCES.map(f => [toCorner(f[0], f[1]), toCorner(f[2], f[3])]).filter(([[s, t]]) => s > -32 && s < 2 && t > 74 && t < 112); near.push([[-8.24, 78], [-8.24, 111]]);
  const H = .05, S0 = -31, T0 = 70, N = 520, M = 840, shut = new Uint8Array(N * M), R = .04;
  for (const [a, b] of near) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; for (let i = Math.floor((Math.min(a[0], b[0]) - R - S0) / H); i <= (Math.max(a[0], b[0]) + R - S0) / H + 1; i++) for (let j = Math.floor((Math.min(a[1], b[1]) - R - T0) / H); j <= (Math.max(a[1], b[1]) + R - T0) / H + 1; j++) { if (i < 0 || j < 0 || i >= N || j >= M) continue; const s = S0 + i * H, t = T0 + j * H, k = Math.max(0, Math.min(1, ((s - a[0]) * (b[0] - a[0]) + (t - a[1]) * (b[1] - a[1])) / L / L)); if (Math.hypot(s - a[0] - k * (b[0] - a[0]), t - a[1] - k * (b[1] - a[1])) <= R) shut[i * M + j] = 1; } }
  for (const [s, t] of [[-13, 90], [-18, 101.5]]) { const seen = Uint8Array.from(shut), q = [Math.round((s - S0) / H) * M + Math.round((t - T0) / H)]; seen[q[0]] = 1; while (q.length) { const c = q.pop(), i = c / M | 0, j = c % M, u = S0 + i * H, v = T0 + j * H; assert.ok(u > EAST_CURB(v) && v > 76, `out of the yard at ${u.toFixed(2)}, ${v.toFixed(2)}`); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = (i + x) * M + j + y; if (i + x >= 0 && i + x < N && j + y >= 0 && j + y < M && !seen[e]) { seen[e] = 1; q.push(e); } } } }
});

test('the street keeps its width, and nothing stands in it', () => {
  for (let t = 76; t < 112; t += 2) { const w = EAST_CURB(t) - WEST_CURB(t); assert.ok(w > 7.5 && w < 11.5, `${w} m wide at ${t}`); }
  for (const [s, t] of [...LAMPS, HYDRANT, ...Object.values(POLES)]) assert.ok(s > EAST_CURB(t) + .1 || s < WEST_CURB(t) - .1, `in the road: ${s}, ${t}`);
  for (const [s, t] of POSTS) assert.ok(s < EAST_CURB(t) - .5 && s > EAST_CURB(t) - 3.2, 'posts in the hatched lane');
  assert.ok(southRoad(...A(-25, 90)) && !southRoad(...A(-7, 40)) && !southRoad(...A(-70, 90)));
  assert.ok(FENCE.from - FENCE.step * (FENCE.count - 1) < -90);
});

test('the signal arm clears the road and the gate stands beside it', () => {
  const m = named('central_crossing_signal'), y = W.groundAt(...A(-16, MAST[1]));
  for (const s of [-13.5, -15, -17]) { const [x, z] = A(s, MAST[1]), up = new T.Raycaster(new T.Vector3(x, y + .5, z), new T.Vector3(0, 1, 0)).intersectObject(m, false)[0]; assert.ok(up && up.distance > 5, `arm ${up?.distance} m up at ${s}`); }
  assert.ok(MAST[0] > -13 && GATE[0] > -12, 'both on the east side');
});

test('all signs and flags share one mesh and one canvas without overlapping', () => {
  const b = new Boards(); depth = 0; meltingPotSigns(b); cokeSigns(b); streetSigns(b); const m = b.mesh(); assert.equal(depth, 0, 'canvas state');
  assert.equal(m.material.map.image.width, 2048); assert.ok(m.geometry.attributes.position.count < 6000);
  for (const word of ['FITNESS', 'ONE', 'TOWING', 'ENFORCED', 'Parking', 'USA']) assert.ok(drawn.has(word), word);
  const all = Object.entries(ART); for (const [i, [n, [x, y, w, h]]] of all.entries()) { assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024, n); for (const [k, [u, v, p, q]] of all.slice(i + 1)) assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${n} over ${k}`); }
});

test('flags show from both sides, and lettering from the front only', () => {
  const b = new Boards(); cokeSigns(b); const m = b.mesh(); assert.equal(m.material.side, T.FrontSide);
  const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, q = [new T.Vector3(), new T.Vector3(), new T.Vector3()], sides = {};
  for (let i = 0; i < p.count; i += 3) {
    q.forEach((v, k) => v.fromBufferAttribute(p, i + k)); const n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])), c = [0, 1].map(k => (uv.array[2 * i + k] + uv.array[2 * i + 2 + k] + uv.array[2 * i + 4 + k]) / 3), px = [c[0] * 2048, (1 - c[1]) * 1024];
    const [name] = Object.entries(ART).find(([, [x, y, w, h]]) => px[0] > x && px[0] < x + w && px[1] > y && px[1] < y + h), s = sides[name] ??= { n: new T.Vector3(), area: 0 }; s.n.add(n); s.area += n.length();
  }
  assert.deepEqual(Object.keys(sides).sort(), ['cocktails', 'crest', 'power', 'shop', 'tennessee', 'titans']);
  // Faces turned both ways cancel out. A sign's all look the same way.
  for (const [name, { n, area }] of Object.entries(sides)) assert.ok(['cocktails', 'shop'].includes(name) ? n.length() > area * .99 : n.length() < area * 1e-3, name);
});

test('the brick walls reach the ground', () => {
  for (const [name, mesh, wall, length] of [['front', pot, front, FRONT_LENGTH], ['drive', pot, drive, SIDE_LENGTH], ['Coca-Cola front', coke, cokeFront, COKE_FRONT]]) for (let i = 1; i < 20; i++) {
    // The pink shop's front, in jacksonCourt.js, fills this opening.
    const u = length * i / 20; if (wall === front && u > PINK[0] - .1 && u < PINK[1] + .1) continue;
    const from = wall(u, .8), [d] = look(from, wall(u, -1), W.walkAt(...from) + .12, mesh); assert.ok(d < 2.6, `${name}: gap at the foot, ${u.toFixed(1)} m along: ${d}`);
  }
});

test('the asphalt keeps one tone between the stop bars and Jackson', () => {
  const start = made.length; depotGround(W, add); const road = made.splice(start).find(m => m.name === 'depot_central_paving'); road.updateMatrixWorld(true);
  const colour = road.geometry.attributes.color, tone = (s, t) => { const [x, z] = A(s, t), h = new T.Raycaster(new T.Vector3(x, 40, z), new T.Vector3(0, -1, 0)).intersectObject(road, false).at(-1); return colour.getX(h.face.a); };
  for (const k of [.2, .5, .8]) { const L = []; for (let t = 82; t < 112; t += 1.5) L.push(tone(WEST_CURB(t) + (EAST_CURB(t) - WEST_CURB(t)) * k, t)); assert.ok(Math.max(...L) - Math.min(...L) < .02, `${k}: ${L.map(v => v.toFixed(3))}`); }
  // The apron runs under the start of the east walk.
  assert.ok(surface(...A(-16.9, 76.5)) !== undefined, 'the mapped sidewalk shows');
});

test('the walks join what they meet without a ledge', () => {
  for (const [name, at] of [['west', t => WEST_CURB(t) - .6], ['west, by the wall', t => WEST_CURB(t) - 2.3], ['east', t => EAST_CURB(t) + 1], ['east, by the wall', t => EAST_CURB(t) + 2]]) for (let t = 100; t < 116; t += .25) { const [a, b] = [t, t + .25].map(v => W.walkAt(...A(at(v), v))); assert.ok(Math.abs(a - b) < .09, `${name} at ${t}: ${a.toFixed(2)} to ${b.toFixed(2)}`); }
});

test('parked cars stand clear of the walls, and nothing grows into them', () => {
  const v = new T.Vector3(), q = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (const [x, z, turn, , , { kind }] of tracksParked()) { const K = KINDS[kind], y = W.walkAt(x, z), s = Math.sin(turn), c = Math.cos(turn), roof = Math.max(...K.top.map(p => p[1])); for (const m of made) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) {
    q.forEach((n, k) => n.fromBufferAttribute(p, i + k)); if (Math.hypot(q[0].x - x, q[0].z - z) > 7) continue; const n = Math.min(30, Math.ceil(Math.max(q[0].distanceTo(q[1]), q[1].distanceTo(q[2]), q[2].distanceTo(q[0])) / .1)) || 1;
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { v.set(0, 0, 0).addScaledVector(q[0], 1 - (u + w) / n).addScaledVector(q[1], u / n).addScaledVector(q[2], w / n); const h = v.y - y, dx = v.x - x, dz = v.z - z; if (h < .2 || h > roof || Math.abs(dx * s + dz * c) > K.L / 2 - .05) continue; const half = h < 1.05 ? K.W : K.W - (K.W - K.rw) * (h - 1.05) / (roof - 1.05); assert.ok(Math.abs(dx * c - dz * s) > half - .02, `${m.name} in the ${K.n} at ${toCorner(x, z).map(e => e.toFixed(1))}`); }
  } } }
});

test('the wires over the tracks hang from the crossarm, and the roof keeps its units', () => {
  const start = made.length; depotGround(W, add); const p = made.splice(start).find(m => m.name === 'central_grade_crossing').geometry.attributes.position, street = named('central_tracks_street').geometry.attributes.position, v = new T.Vector3(), arm = [], ends = [];
  const [px, pz] = A(-15.7, 42); for (const [g, out] of [[p, arm], [street, ends]]) for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i); if (v.y > 36.5 && Math.hypot(v.x - px, v.z - pz) < 1.4) out.push(v.clone()); }
  assert.ok(ends.length > 8 && arm.length); for (const e of ends) assert.ok(arm.some(a => a.distanceTo(e) < .35), `a wire starts in the air at ${toCorner(e.x, e.z).map(k => k.toFixed(2))}, ${e.y.toFixed(2)}`);
  assert.equal(coke.geometry.userData.roofUnits?.length, 3);
});
