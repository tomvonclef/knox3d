// Railroad ties under the tracks, as they are exported. See tools/rails.js.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { shrubs } from '../src/park.js';
import { DRIVES } from '../src/railDrives.js';
import { roadIndex } from '../src/street.js';
import { drawnCity } from '../tools/holes.js';
import { asphalt, measure } from '../tools/rails.js';

const city = await drawnCity(), paved = await asphalt(), { tracks, onPavement, tops, covered, level } = measure(city, paved);
const at = ([x, z]) => `${x.toFixed(1)}, ${z.toFixed(1)}`, runs = tracks.flatMap(t => t.runs);

test('every track lies on ties except in pavement', () => {
  // A few ties at the joints of tracks and at cut ends are missing.
  const bare = runs.filter(r => r.what === 'bare'), long = bare.filter(r => r.length > 4.5);
  assert.deepEqual(long.map(r => `${r.length.toFixed(1)} m from ${at(r.from)} to ${at(r.to)}`), []);
  const sum = what => runs.filter(r => r.what === what).reduce((a, r) => a + r.length, 0);
  assert.ok(sum('bare') < 60, `${sum('bare')} m of bare rails`); assert.ok(sum('ties') > 17000, `${sum('ties')} m on ties`);
});

test('no tie lies on a street or a paved drive', () => {
  assert.deepEqual(onPavement.slice(0, 20).map(at), []);
  // both tracks at Central, Neyland, World's Fair Park Drive, Grand and Jones
  for (const [x, z] of [[187, -930], [186, -934], [-262, 961], [-352, 144], [-481, -214], [958, 571]]) {
    const near = runs.filter(r => r.what === 'street').some(r => Math.min(...[r.from, r.to, [0, 1].map(k => (r.from[k] + r.to[k]) / 2)].map(p => Math.hypot(p[0] - x, p[1] - z))) < 15);
    assert.ok(near, `rails in the street at ${x}, ${z}`);
  }
  for (const [name, line] of Object.entries(DRIVES)) for (const [x, z] of line.slice(1, -1)) assert.ok(paved(x, z), `${name}: no pavement at ${x}, ${z}`);
});

test('ties lie in the ballast, level with the ground or just above it', () => {
  // 5 cm above the ground. Lower, more of them would be under it on rough
  // ground. Higher, they look like beams laid on top.
  const q = (k, f) => tops.map(t => t[k]).sort((a, b) => a - b)[Math.floor(tops.length * f)];
  assert.ok(tops.length > 40000, `${tops.length} faces`);
  for (const f of [.1, .5]) for (const k of ['low', 'high']) assert.ok(q(k, f) > .035 && q(k, f) < .065, `${k} ${f}: ${q(k, f)} m`);
  const under = tops.filter(t => t.low < 0); assert.ok(under.length < tops.length * .006, `${under.length} faces partly under the ground, such as ${under.slice(0, 5).map(t => at(t.at))}`);
});

test('no tie covers a rail', () => {
  assert.deepEqual(covered.map(c => `${at(c.at)}: ${(c.over * 100).toFixed(1)} cm`), []);
});

test('the rails are level across and smooth along the track', () => {
  // On a bank and at the ends of bridges the ground is shaped to a bed (src/railBeds.js).
  const meters = list => list.length / 2, name = list => list.slice(0, 8).map(p => at(p.at)).join('; '), lean = level.filter(p => p.lean > .2), some = level.filter(p => p.lean > .12), bump = level.filter(p => p.bump > .2), bumpy = level.filter(p => p.bump > .12);
  assert.ok(level.length > 32000, `${level.length} spots`);
  // what is left is the last stretch before the bridge at -617, -316, beside a street
  assert.deepEqual(lean.filter(p => Math.hypot(p.at[0] + 617, p.at[1] + 316) > 10).map(p => at(p.at)), []);
  assert.ok(meters(lean) < 6, `${meters(lean)} m lean over 20%: ${name(lean)}`); assert.ok(meters(some) < 40, `${meters(some)} m lean over 12%: ${name(some)}`);
  assert.ok(meters(bump) < 3, `${meters(bump)} m with bumps over 20 cm: ${name(bump)}`); assert.ok(meters(bumpy) < 20, `${meters(bumpy)} m with bumps over 12 cm: ${name(bumpy)}`);
});

test('no rail is buried, and only the last meters before a bridge stand off the ground', () => {
  const ends = city.W.extra.railbridges.flatMap(b => [b[0], b.at(-1)]).map(p => [p[0] / 10, p[1] / 10]);
  for (const p of level) {
    assert.ok(Math.min(...p.over) > 0, `buried at ${at(p.at)}`);
    assert.ok(Math.max(...p.over) < .4 || ends.some(e => Math.hypot(e[0] - p.at[0], e[1] - p.at[1]) < 7), `${Math.max(...p.over)} m above the ground at ${at(p.at)}`);
  }
});

test('feet stay on the ground beside the shaped beds', () => {
  for (const [x, z] of [[-176, 590], [-184, 574], [-164, 618], [-600, -332], [152, 938], [-152, 634], [957, 86]]) assert.ok(Math.abs(city.W.walkAt(x, z) - city.W.groundAt(x, z)) < .01, `${x}, ${z}`);
});

// Every corner that moved, with the ground as it was and as it is
const { W } = city, now = W.ground.slice(), was = now.slice(), SIDE = 513; for (const [k, y] of W.surveyed) was[k] = y;
const ground = (from, spots) => { W.ground.set(from); const list = spots.map(([x, z]) => W.groundAt(x, z)); W.ground.set(now); return list; };

test('the beds leave the streets beside them as they were', () => {
  const spots = []; // both edges and the middle, every half meter
  for (const [p, w, kind, , bridge] of W.city.roads) if (!bridge && kind <= 5) for (let i = 0; i + 3 < p.length; i += 2) {
    const [a, b, c, d] = p.slice(i, i + 4).map(v => v / 10), l = Math.hypot(c - a, d - b) || 1;
    for (let t = 0; t < l; t += .5) for (const o of [-w / 20, 0, w / 20]) { const x = a + ((c - a) * t - (d - b) * o) / l, z = b + ((d - b) * t + (c - a) * o) / l; if (Math.max(Math.abs(x), Math.abs(z)) < 1020) spots.push([x, z]); }
  }
  const old = ground(was, spots), y = ground(now, spots);
  assert.deepEqual(spots.filter((_, i) => Math.abs(y[i] - old[i]) > .35).map(at), []);
});

test('no bank beside a bed is a cliff', () => {
  const ends = W.extra.railbridges.flatMap(b => [b[0], b.at(-1)]).map(p => [p[0] / 10, p[1] / 10]), steep = [], angle = (g, [a, b, c]) => Math.atan(Math.hypot(g[b] - g[a], g[c] - g[a]) / 4) * 180 / Math.PI;
  for (const k of W.surveyed.keys()) for (const n of [k, k - 1, k - SIDE, k - SIDE - 1]) for (const T of [[n, n + 1, n + SIDE], [n + SIDE + 1, n + SIDE, n + 1]]) if (T.includes(k)) {
    const x = (n % SIDE) * 4 - 1022, z = Math.floor(n / SIDE) * 4 - 1022, slope = angle(now, T), limit = ends.some(e => Math.hypot(e[0] - x, e[1] - z) < 8) ? 71 : 63;
    if (slope > limit && slope > angle(was, T)) steep.push(`${at([x, z])}: ${slope.toFixed()} degrees`);
  }
  assert.deepEqual(steep, []);
  // the stone abutment and the truss at the river bridge stay in sight
  assert.ok(W.groundAt(144, 940) < 8, `${W.groundAt(144, 940)}`);
});

test('no shrub stands on a shaped bed', () => {
  const near = ([x, z]) => W.extra.rails.some(([p]) => p.some((_, i) => { if (i % 2 || i + 3 >= p.length) return false; const [a, b, c, d] = p.slice(i, i + 4).map(v => v / 10), t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < 2; }));
  assert.deepEqual(shrubs(W, roadIndex(W).edge, true).filter(s => W.surveyed.has(Math.round((s[1] + 1024) / 4) * SIDE + Math.round((s[0] + 1024) / 4)) && near(s)).map(at), []);
});

// The highest thing under a point within reach of the ground there
const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), boxes = city.solid.filter(m => m.geometry.attributes.color).map(m => { m.updateWorldMatrix(true, false); return [m, new T.Box3().setFromObject(m)]; });
const above = (x, z, y) => { ray.set(new T.Vector3(x, y, z), down); return ray.intersectObjects(boxes.filter(([, b]) => x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z).map(b => b[0]), false)[0]?.point.y; };

test('the rails come down to the bridge over Second Creek without a step', () => {
  // The track from the south passes below the corner of the footbridge.
  const [a, b] = [[-187.8, 839.6], [-156.4, 789.8]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  for (const o of [-.75, .75]) { let last = null; for (let d = 6; d > -2; d -= .1) { const y = above(b[0] - dx * d - dz * o, b[1] - dz * d + dx * o, 4.6); assert.ok(y > 3.2 && y < 3.7, `${y} at ${d}`); if (last) assert.ok(Math.abs(y - last) < .025, `${last} to ${y} at ${d.toFixed(1)}, rail ${o}`); last = y; } }
});

test('a raised rail slopes down where it meets the flush one', () => {
  // the end of the lot at Basler Boathouse, along both rails
  const [a, b] = [[-187.8, 839.6], [-160.3, 796]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  for (const o of [-.75, .75]) { let last = null; for (let d = -1.5; d < 1; d += .05) { const y = above(b[0] + dx * d - dz * o, b[1] + dz * d + dx * o, 4.6); assert.ok(y > 3.3 && y < 3.7, `${y} at ${d}`); if (last) assert.ok(Math.abs(y - last) < .012, `${last} to ${y} at ${d.toFixed(2)}, rail ${o}`); last = y; } }
});
