import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { court, east, tower } from '../src/loneTree.js';
import * as P from '../src/loneTreePlan.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read), { COURT, T: TOWER } = P, parts = W.city.parts;
const shapes = Object.fromEntries(Object.entries({ tower, east, court }).map(([k, draw]) => { const g = new Geo(); draw(g, W, []); return [k, g]; }));
const mesh = g => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); return new T.Mesh(b, new T.MeshBasicMaterial({ side: T.DoubleSide })); };
const all = Object.values(shapes).map(mesh), ground = (u, v) => W.groundAt(...P.point(u, v));
const down = (u, v, from = 100) => new T.Raycaster(new T.Vector3(u, from, v), new T.Vector3(0, -1, 0)).intersectObjects(all)[0]?.point.y;
const near = (a, b, what, room = .15) => assert.ok(Math.abs(a - b) <= room, `${what}: ${a}, not ${b}`);

test('Lone Tree Pass stays small and sound', () => {
  for (const [name, most] of [['tower', 12500], ['east', 7000], ['court', 3500]]) { const g = shapes[name]; assert.ok(g.p.every(Number.isFinite), name); assert.ok(g.p.length / 9 < most, `${name}: ${g.p.length / 9} triangles`); }
});

test('its two roofs stand at the heights on the drawings, in the model and on the map', () => {
  const [low, high] = [942, 943].map(i => parts[i]);
  assert.ok(P.loneTreePart(low) && P.loneTreePart(high)); near(low[2] / 10, P.FASCIA, 'eaves on Gay', .25); near(high[2] / 10, P.PARAPET, 'parapet', .05);
  for (const [u, v, h] of [[0, -8, 63.9], [-15, -18, P.OVERRUN], [20, 9.5, P.FASCIA - .12], [0, TOWER.v1 - .1, P.PARAPET]]) near(down(u, v), h, `roof at ${u}, ${v}`);
  near(W.surfAt(...P.point(0, -8)), 63.9, 'tower in the surface', .3); near(W.surfAt(...P.point(20, 9)), 48.2, 'Gay Street building in the surface', .3);
});

test('its walls reach the ground along Gay and the alley meets the back', () => {
  const foot = shapes.east.p.reduce((m, y, i) => i % 3 === 1 ? Math.min(m, y) : m, 1e9);
  for (let u = -20; u <= 26; u += 2) assert.ok(foot < ground(u, 24.5) - .2, `Gay Street wall at ${u}`);
  for (let u = -24; u <= 26; u += 2) assert.ok(ground(u, TOWER.v0 - 1) < COURT + 1.3, `the alley at ${u} is ${ground(u, TOWER.v0 - 1)}`);
  assert.ok(ground(-20, 25) - ground(26, 24.5) > 1.8, 'Gay Street falls toward Vine');
});

test('the walls that hide what is behind them have no gaps', () => {
  for (const [name, draw] of Object.entries({ tower, east })) {
    const spans = [], g = new Geo(); draw(g, W, spans); assert.equal(spans.length, 4, name);
    for (const [x, z, u, v, lo, hi] of spans) {
      const L = Math.hypot(u - x, v - z), n = new T.Vector3(-(v - z) / L, 0, (u - x) / L), ray = new T.Raycaster(undefined, undefined, 0, 1.1);
      // only the faces near the span, which keeps this quick
      const close = []; for (let i = 0; i < g.p.length; i += 9) { const q = g.p.slice(i, i + 9), d = [0, 3, 6].map(k => (q[k] - x) * n.x + (q[k + 2] - z) * n.z); if (Math.min(...d) < .7 && Math.max(...d) > -.7) close.push(...q); }
      const m = mesh({ p: close });
      for (let s = .13; s < L; s += .47) for (let y = lo + .07; y < hi; y += .43) {
        const at = new T.Vector3(x + (u - x) * s / L, y, z + (v - z) * s / L);
        // from half a meter on either side
        assert.ok([1, -1].some(k => { ray.set(at.clone().addScaledVector(n, k * .5), n.clone().multiplyScalar(-k)); return ray.intersectObject(m).length; }), `${name}: open at ${at.toArray().map(q => q.toFixed(2))}`);
      }
    }
  }
});

test('the ground stays under the courtyard, the steps and the patio', () => {
  for (let u = -25; u < 26; u += .5) for (let v = -.8; v < 23; v += .5) {
    const at = P.point(u, v), h = P.loneTreeHeight(W, ...at); if (h === undefined) continue;
    assert.ok(W.groundAt(...at) < h + .02, `ground through the floor at ${u}, ${v}: ${W.groundAt(...at)} over ${h}`);
  }
});

test('people can walk in from Summit Hill Drive and from the corner of Gay and Vine', () => {
  const deck = (u, v) => { const [x, z] = P.point(u, v); let best; for (const [ax, ay, az, bx, by, bz, w] of DECKS) { const ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez), t = ((x - ax) * ex + (z - az) * ez) / l / l, d = Math.abs((x - ax) * ez - (z - az) * ex) / l; if (t >= -.001 && t <= 1.001 && d <= w / 2) best = Math.max(best ?? -1e9, ay + (by - ay) * t); } return best; };
  const f = P.stairs(W), climb = (path, what) => { let last; for (const [u, v] of path) { const h = deck(u, v); assert.ok(h !== undefined, `${what}: no floor at ${u}, ${v}`); if (last !== undefined) assert.ok(Math.abs(h - last) < .35, `${what}: a step of ${h - last} at ${u}, ${v}`); last = h; } };
  const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((p, k) => p + (b[k] - p) * i / n));
  climb(line([-20.6, 2.6], [-26.2, 2.6], 28), 'Summit Hill steps'); climb(line([25.2, 7.5], [25.2, 16.8], 46), 'Vine stair');
  near(f.steps.foot, ground(-27.6, 2.6), 'foot of the Summit Hill steps', .35); near(f.well.foot, ground(27.4, 17), 'foot of the Vine stair', .35);
  for (const [name, flight] of Object.entries({ steps: f.steps, well: f.well, a: f.entry[0], b: f.entry[1] })) { assert.ok(flight.rise > .1 && flight.rise < .19, `${name} rises ${flight.rise}`); assert.ok(flight.tread >= .27, name); }
  for (let u = -12; u < 24; u += 4) { near(deck(u, 3), COURT, `courtyard at ${u}`, .01); near(W.walkAt(...P.point(u, 3)), COURT, `walk at ${u}`, .3); }
  // no fence crosses the two ways in
  const hit = (a, b) => { const [p, q] = [P.point(...a), P.point(...b)]; for (const [x, z, X, Z, y, h] of FENCES) { const d = (q[0] - p[0]) * (Z - z) - (q[1] - p[1]) * (X - x), t = ((x - p[0]) * (Z - z) - (z - p[1]) * (X - x)) / d, s = ((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / d; if (t > 0 && t < 1 && s > 0 && s < 1 && y < COURT && y + h > 33) return true; } return false; };
  assert.ok(!hit([-28.5, 2.6], [20, 2.6])); assert.ok(!hit([25.2, 3], [25.2, 18]));
});

test('the Pryor Brown Garage is gone and its lot is smooth, open ground', () => {
  assert.deepEqual(parts[477][0], [[]]);
  let most = -1e9, least = 1e9;
  for (let x = 218; x < 250; x += 2) for (let z = -32; z < 0; z += 2) { const g = W.groundAt(x, z); most = Math.max(most, g); least = Math.min(least, g); near(W.surfAt(x, z), g, `surface at ${x}, ${z}`, .6); near(W.walkAt(x, z), g, `walk at ${x}, ${z}`, .6); assert.ok(W.cost0[W.cell(x, z)], `closed at ${x}, ${z}`); assert.ok(!parts.some(p => p[0][0].length && within(p[0][0], x, z)), `a building at ${x}, ${z}`); }
  assert.ok(most - least < 2, `${least} to ${most}`);
});

// Outlines newer than the 2016 survey once took their roofs from the old ground.
// Most of these older ones look like garages and halls cut into hillsides, but
// nobody has checked them one by one. Take a number out when it is corrected.
test('no new building has its roof in the ground', () => {
  const known = [15, 40, 41, 67, 147, 148, 192, 277, 510, 614, 778, 938, 1307], found = [];
  parts.forEach((p, id) => {
    const r = p[0][0]; if (!r.length) return;
    const xs = r.filter((_, i) => i % 2 === 0).map(v => v / 10), zs = r.filter((_, i) => i % 2).map(v => v / 10), box = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    if (box.some(v => Math.abs(v) > 1023)) return;
    let cells = 0, under = 0;
    for (let x = box[0] + .5; x < box[1]; x++) for (let z = box[2] + .5; z < box[3]; z++) if (within(r, x, z)) { cells++; if (W.groundAt(x, z) >= p[2] / 10) under++; }
    if (under > cells / 4) found.push(id);
  });
  assert.deepEqual(found.filter(i => !known.includes(i)), [], 'the ground covers over a quarter of these roofs');
  assert.deepEqual(known.filter(i => !found.includes(i)), [], 'corrected: take these out of the list');
});
