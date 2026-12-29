// Central at the tracks: surveyed walls, the walled yard, the signal, signs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { cornerPoint as A, EAST_CURB, southRoad, toCorner, WEST_CURB } from '../src/depotPlan.js';
import { cokeFront, cokeWall, COKE_FRONT, drive, FENCE, front, FRONT_LENGTH, HYDRANT, LAMPS, PLAQUE, POLES, POSTS, SIDE_LENGTH, STUBS, tracksPart, WALK_EDGE, YARD_WALL } from '../src/tracksPlan.js';
import { FENCES } from '../src/walk.js';

const drawn = new Set(); let depth = 0;
const context = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 100 }) : k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k === 'fillText' ? t => { drawn.add(t); } : (...a) => { assert.ok(a.every(v => typeof v !== 'number' || Number.isFinite(v)), k); }, set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ getContext: context }) };
const { meltingPot, meltingPotSigns, PINK } = await import('../src/meltingPot.js'), { cokeBuilding, cokeSigns } = await import('../src/cokeBuilding.js'), { crossingSignal, GATE, MAST } = await import('../src/crossingSignal.js'), { streetSigns, tracksStreet } = await import('../src/tracksStreet.js'), { ART, Boards } = await import('../src/tracksSigns.js');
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
  // A walker inside cannot leave: rays from the middle of the yard toward the
  // street and the tracks all cross a fence.
  const cross = (p, q, [a, b, c, d]) => { const o = (x, y, u, v, m, n) => Math.sign((u - x) * (n - y) - (v - y) * (m - x)); return o(...p, ...q, a, b) !== o(...p, ...q, c, d) && o(a, b, c, d, ...p) !== o(a, b, c, d, ...q); }, near = FENCES.filter(f => { const [s, t] = toCorner(f[0], f[1]); return s > -32 && s < 2 && t > 74 && t < 112; });
  for (const t of [84, 88, 92, 97, 101]) assert.ok(near.some(f => cross(A(-13, t), A(-29, t), f)), `open toward Central at ${t}`);
  for (const s of [-9.5, -12, -14.5]) assert.ok(near.some(f => cross(A(s, 88), A(s, 74), f)), `open toward the tracks at ${s}`);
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

test('the brick walls reach the ground', () => {
  for (const [name, mesh, wall, length] of [['front', pot, front, FRONT_LENGTH], ['drive', pot, drive, SIDE_LENGTH], ['Coca-Cola front', coke, cokeFront, COKE_FRONT]]) for (let i = 1; i < 20; i++) {
    // The pink shop's front, in jacksonCourt.js, fills this opening.
    const u = length * i / 20; if (wall === front && u > PINK[0] - .1 && u < PINK[1] + .1) continue;
    const from = wall(u, .8), [d] = look(from, wall(u, -1), W.walkAt(...from) + .12, mesh); assert.ok(d < 2.6, `${name}: gap at the foot, ${u.toFixed(1)} m along: ${d}`);
  }
});
