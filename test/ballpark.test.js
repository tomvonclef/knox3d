import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { ballparkField, ballparkWalk, INFIELD, LETTERS, MOUND, OUTLINE, outfieldGeometry, outfieldWalls, SKIN, standsGeometry, streetGeometry, streetWalls } from '../src/ballpark.js';
import { delaneyGeometry, delaneyWalls, yardleyGeometry, yardleyWalls } from '../src/ballparkFlats.js';
import * as P from '../src/ballparkPlan.js';
import { read } from '../src/read-node.js';
import { roofTierAnchor } from '../src/roofSites.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { BLOCKS } from '../tools/city/blocks.mjs';

const W = await loadWorld(read), { FT, FIELD } = P;
const shapes = { field: ballparkField(), stands: standsGeometry(), street: streetGeometry(), outfield: outfieldGeometry(), delaney: delaneyGeometry(), yardley: yardleyGeometry() };
const mesh = g => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); return new T.Mesh(b, new T.MeshBasicMaterial({ side: T.DoubleSide })); };
const solid = Object.fromEntries(Object.entries(shapes).map(([k, g]) => [k, mesh(g)]));
// feet above the grass of the first thing met going down at u, v
const down = (on, u, v, from = 200) => { const hit = new T.Raycaster(new T.Vector3(u * FT, FIELD + from * FT, v * FT), new T.Vector3(0, -1, 0)).intersectObjects(on)[0]; return hit && (hit.point.y - FIELD) / FT; };
const near = (a, b, what, room = .2) => assert.ok(Math.abs(a - b) <= room, `${what}: ${a}, not ${b}`);
const grid = function* (step = 4) { for (let u = -330; u < 372; u += step) for (let v = -155; v < 562; v += step) yield [u, v]; };

test('the plan fits the mapped outline of the field and its regulation distances', () => {
  // the map's outline of the wall, OpenStreetMap way 1471697232, at corners that both have
  for (const [x, z, u, v] of [[656.9, -980.8, 90.5, 399.5], [627.4, -957.8, -37.5, 399.9], [547.1, -960.4, -237.5, 237.4], [548.6, -992.8, -173.9, 152.6], [665.4, -1041.7, 229.5, 260.5]]) {
    const [X, Z] = P.place(u, v); assert.ok(Math.hypot(X - x, Z - z) < 2.2, `${u}, ${v}: ${Math.hypot(X - x, Z - z)} m`);
    const [a, b] = P.plan(...P.place(u, v)); near(a, u, 'there and back', 1e-6); near(b, v, 'there and back', 1e-6);
  }
  near(Math.hypot(...P.POLES.left), 325, 'left-field line', 1); near(Math.hypot(...P.POLES.right), 335, 'right-field line', 1.5);
  near(P.OUTFIELD[4][1], 400, 'center field', 1);
  const across = INFIELD.filter(([, v]) => v > 50 && v < 75).reduce((w, [u]) => Math.max(w, Math.abs(u)), 0); assert.ok(across < 63.7, 'the infield grass lies inside the bases');
  for (const q of INFIELD) assert.ok(P.inside(SKIN, ...q) || Math.abs(q[0]) < 8, `${q} is off the infield`);
  for (const q of MOUND) assert.ok(P.inside(INFIELD, ...q));
});

test('every mesh is finite, has real normals and stays small enough to stream', () => {
  for (const [name, most] of [['field', 2000], ['stands', 70000], ['street', 16000], ['outfield', 25000], ['delaney', 50000], ['yardley', 130000]]) {
    const g = shapes[name]; assert.ok(g.p.every(Number.isFinite), name); assert.ok(g.p.length / 9 < most, `${name}: ${g.p.length / 9} triangles`);
    for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `${name} normal ${i / 3}`);
  }
  assert.ok(shapes.stands.chairs > 3000, `${shapes.stands.chairs} chairs`);
});

test('field, concourse, roofs, poles and board stand at the levels in the drawings and photographs', () => {
  near(P.height(P.CONCOURSE), 905 * FT - 247.72, 'concourse, above sea level', .01); near(FIELD, 887 * FT - 247.72, 'grass, above sea level', .01);
  for (const [u, v] of [[0, 200], [-60, 90], [60, 90], [150, 250], [-150, 250], [0, 330]]) near(down([solid.field], u, v), 0, `grass at ${u}, ${v}`, .01);
  near(down([solid.field], 0, 59), .8, 'mound');
  near(down([solid.stands, solid.outfield], -262, 120), 18, 'concourse'); near(down([solid.stands, solid.outfield], -270, 240), 18, 'plaza side');
  near(down([solid.delaney], -335, 200), 128.5, 'Delaney roof'); near(down([solid.delaney], -297, 150), P.PARTS.get(919)[6], 'Delaney terrace', .8);
  const park = { p: [...shapes.stands.p, ...shapes.outfield.p] }, top = (g, keep) => { let h = -99; for (let i = 0; i < g.p.length; i += 3) if (keep(g.p[i] / FT, g.p[i + 2] / FT)) h = Math.max(h, (g.p[i + 1] - FIELD) / FT); return h; };
  for (const [u, v, h] of P.LIGHTS) near(top(park, (a, b) => Math.hypot(a - u, b - v) < 1.3), h, `pole at ${u}`, 1.5);
  near(top(park, (a, b) => Math.hypot(a - P.POLES.right[0], b - P.POLES.right[1]) < .5), 44.6, 'foul pole');
  near(top(park, (a, b) => b > 401.5 && b < 403.5 && a > -31 && a < 32), 36.6, 'batter’s eye');
});

test('the field is open ground, and nothing in the survey pokes through what was built', () => {
  const tiers = Object.values(P.BLOCKS).map(P.footing), deck = P.deck(); let cells = 0;
  for (const [u, v] of grid()) {
    const lid = P.inside(P.WALL, u, v) ? 0 : tiers.some(r => P.inside(r, u, v)) ? 1 : P.inside(deck, u, v) ? 18 : P.inside(P.POOL, u, v) ? 17.5 : P.inside(P.YARD, u, v) || P.inside(P.PENS, u, v) ? -.05 : null;
    if (lid === null) continue;
    const [x, z] = P.place(u, v), ground = (W.outAt(x, z) - FIELD) / FT; assert.ok(ground < lid, `ground at ${ground.toFixed(1)} feet comes through ${lid} at ${u}, ${v}`);
    if (z <= -1022) continue;
    if (lid === 0 && P.inside(P.GRASS, u, v)) { cells++; near(W.surfAt(x, z), FIELD, `top at ${u}, ${v}`, .02); near(W.walkAt(x, z), FIELD, `walk at ${u}, ${v}`, .3); assert.ok(W.cost0[W.cell(x, z)] > 0, `closed at ${u}, ${v}`); }
  }
  // nor does it slope out over the water in front of the creek wall
  for (let t = 180; t < 325; t += 2) for (const s of [P.LEDGE + 1, P.LEDGE + 5]) { const h = (W.groundAt(...P.place(...P.creek(t, s))) - FIELD) / FT; assert.ok(h < -12, `ground at ${h.toFixed(1)} feet beside the wall at ${t}, ${s}`); }
  assert.ok(cells > 1500, `${cells} points on the grass`);
});

test('people can stand on the concourse and the footbridge, and not in the stands or the creek', () => {
  for (const [u, v] of [[-265, 180], [-270, 230], [-265, 310]]) { const [x, z] = P.place(u, v); assert.ok(W.cost0[W.cell(x, z)] > 0, `${u}, ${v}`); near(W.walkAt(x, z), P.height(18), `${u}, ${v}`, .2); }
  const [bx, bz] = P.place(68, 492); near(W.walkAt(bx, bz), P.height(18), 'footbridge', .3);
  for (const [t, s] of [[60, 28], [150, 28], [280, 28]]) { const [x, z] = P.place(...P.creek(t, s)); assert.equal(W.cost0[W.cell(x, z)], 0, 'creek'); assert.ok(W.groundAt(x, z) < P.height(-20), 'creek bed'); }
  const [[stair]] = ballparkWalk(); near(stair[1], P.height(18), 'top step', .01); assert.ok(Math.abs(stair[4] - W.groundAt(stair[3], stair[5])) < .5, `foot ${stair[4]}, ground ${W.groundAt(stair[3], stair[5])}`);
  assert.ok(DECKS.some(d => d.length === 7 && stair.every((v, i) => Math.abs(v - d[i]) < .02)), 'src/walk.js is current');
});

test('nobody walks through the fence, or off the plaza into the creek', () => {
  const [, fences] = ballparkWalk(), side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const blocked = (from, to, h) => { const a = P.place(...from), b = P.place(...to); return FENCES.some(([x, z, p, q, foot, tall]) => { const c = [x, z], d = [p, q]; return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 && P.height(h + 1) > foot && P.height(h + 1) < foot + tall; }); };
  for (const f of fences) assert.ok(FENCES.some(q => f.every((v, i) => Math.abs(v - q[i]) < .02)), 'src/walk.js is current');
  // straight out from the middle of the outfield, every four feet along the fence that lies inside the map
  let tried = 0;
  for (const [line, middle] of [[P.OUTFIELD, [0, 250]], [P.RIGHT, [-120, 230]]]) for (let i = 1; i < line.length; i++) for (let t = .03; t < 1; t += .05) {
    const [a, b] = [line[i - 1], line[i]], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L = Math.hypot(q[0] - middle[0], q[1] - middle[1]), n = [(q[0] - middle[0]) / L, (q[1] - middle[1]) / L];
    if (P.place(...q)[1] < -1022) continue; tried++; assert.ok(blocked([q[0] - n[0] * 6, q[1] - n[1] * 6], [q[0] + n[0] * 6, q[1] + n[1] * 6], 0), `${q}`);
  }
  assert.ok(tried > 90, `${tried} tries`); assert.ok(blocked([50, 390], [50, 407], 0));
  for (const t of [10, 100, 200, 270]) assert.ok(blocked(P.creek(t, P.BANK + 5), P.creek(t, P.BANK - 6), 18), `greenway at ${t}`);
  // the stair and the footbridge stay open
  assert.ok(!blocked([-296, 263], [-364, 263], 10)); assert.ok(!blocked([116, 438], [30, 526], 18));
});

test('the map keeps its 36 numbers for the site, each at the height of what is drawn there', () => {
  const mine = W.city.parts.flatMap((p, i) => P.ballparkPart(p) ? [i] : []); assert.deepEqual(mine, [...P.PARTS.keys()].sort((a, b) => a - b)); assert.equal(mine.length, 36);
  for (const [n, [, seed, , , , lo, hi, ring]] of P.PARTS) { const p = W.city.parts[n]; assert.equal(p[4], seed); near(p[1] / 10, P.height(lo), `foot of ${n}`, .06); near(p[2] / 10, P.height(hi), `top of ${n}`, .06); assert.equal(p[0][0].length, ring.length * 2); for (const [u, v] of ring) assert.ok(!P.inside(P.GRASS, u, v), `${n} stands on the grass`); }
  for (const name of ['Covenant Health Park', 'Beauford Delaney Building', 'Yardley Flats Apartments']) assert.equal(W.city.named.filter(q => q[0] === name).length, 1, name);
});

test('roofs meet their walls: no gap shows from straight above', () => {
  const rings = { delaney: [P.DELANEY, P.TOWER], yardley: Object.values(P.YARDLEY).filter(r => r !== P.YARDLEY.base), street: [...Object.values(P.SHOPS), P.CLUBHOUSE, ...Object.values(P.KITCHENS)] };
  for (const [name, list] of Object.entries(rings)) for (const ring of list) {
    const c = ring.reduce((s, q) => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length], [0, 0]);
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; for (let t = .1; t < 1; t += .2) { const e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L = Math.hypot(c[0] - e[0], c[1] - e[1]), n = [(c[0] - e[0]) / L, (c[1] - e[1]) / L]; for (const d of [.4, 1.2, 3]) { const u = e[0] + n[0] * d, v = e[1] + n[1] * d; if (!P.inside(ring, u, v)) continue; const h = down(Object.values(solid), u, v); assert.ok(h > 30, `${name}: open at ${u.toFixed(1)}, ${v.toFixed(1)} (${h})`); } } });
  }
});

test('no slit between two parts of a front lets you see through a building', () => {
  // look along Florida Street and across the Delaney's plaza from shallow angles
  const ray = new T.Raycaster(), look = (on, [a, b], [p, q], h) => { const from = new T.Vector3(a * FT, FIELD + h * FT, b * FT), to = new T.Vector3(p * FT, FIELD + h * FT, q * FT); ray.set(from, to.clone().sub(from).normalize()); ray.far = from.distanceTo(to); return ray.intersectObject(on).length; };
  for (const h of [14, 40, 60, 70]) for (let v = -70; v < 540; v += 1.3) {
    if (v > 246 && v < 323) continue; // the way in from Willow Avenue
    for (const slant of [-60, 0, 60]) assert.ok(look(solid.yardley, [430, v + slant], [330, v - slant * .47], h), `Yardley at ${v.toFixed(1)}, ${h}, ${slant}`);
  }
  for (const h of [5, 25, 40, 70, 100, 120]) for (let v = h > 47 ? 50 : 0; v < 246; v += 1.7) for (const u of [-440, -230]) assert.ok(look(solid.delaney, [u, v], [-340, v], h), `Delaney at ${v.toFixed(1)}, ${h}`);
});

test('hidden-wall spans stand inside opaque walls, clear of the field', () => {
  for (const [name, list] of [['street', streetWalls], ['outfield', outfieldWalls], ['delaney', delaneyWalls], ['yardley', yardleyWalls]]) for (const [x, z, a, b, lo, hi] of list) {
    assert.ok(lo < hi); const ray = new T.Raycaster(), n = new T.Vector3(b - z, 0, x - a).normalize();
    for (const t of [.05, .3, .5, .7, .95]) for (const s of [.06, .5, .94]) for (const side of [-1, 1]) { // from either side something opaque covers the span
      const p = new T.Vector3(x + (a - x) * t, lo + (hi - lo) * s, z + (b - z) * t), from = p.clone().addScaledVector(n, side * 400 * FT); ray.set(from, p.clone().sub(from).normalize()); ray.far = from.distanceTo(p) - .02;
      assert.ok(ray.intersectObject(solid[name]).length, `${name} span ${[x, z, a, b].map(v => (v / FT).toFixed())} is bare at ${t}, ${s}, ${side}`);
    }
    for (const [u, v] of [[x / FT, z / FT], [a / FT, b / FT]]) assert.ok(!P.inside(P.WALL, u, v));
  }
});

test('a game that fills in around the blocks draws no second building here', () => {
  const covered = ([x, z]) => BLOCKS.some(({ box: [w, n, e, s] }) => x >= w && x < e && z >= n && z < s);
  for (const n of P.PARTS.keys()) assert.ok(covered(roofTierAnchor(W.city.parts[n]) ?? [1e6, 0]), `part ${n}`);
  for (const [x, z] of W.farB) { const [u, v] = P.plan(x, z); assert.ok(!(u > -376 && u < 366 && v > -153 && v < 560), `coarse box at ${x}, ${z}`); }
});

test('the whole park streams with one block, and its lettering has every stroke', () => {
  const home = ([x, z]) => BLOCKS.find(({ box: [w, n, e, s] }) => x >= w && x < e && z >= n && z < s)?.id;
  assert.deepEqual([P.ballparkAnchor, P.delaneyAnchor, P.yardleyAnchor].map(home), ['e0d', 'd0b', 'f0a']);
  // measured as tools/bake.js does, which cuts anything longer than 260 m at the edges of the blocks
  const M = new T.Matrix4().makeRotationY(P.TURN);
  for (const [name, g] of Object.entries(shapes)) { const size = new T.Box3().setFromArray(g.p).applyMatrix4(M).getSize(new T.Vector3()); assert.ok(Math.max(size.x, size.z) < 260, `${name}: ${size.x.toFixed()} by ${size.z.toFixed()} m`); }
  for (const c of 'COVENANT HEALTH PARK THE DELANEY 400 325 335') assert.ok(LETTERS[c], c);
  near(OUTLINE.reduce((w, q) => Math.max(w, q[0]), 0), 124, 'board'); 
});
