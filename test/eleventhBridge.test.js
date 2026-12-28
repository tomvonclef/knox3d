import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { eleventhStreet } from '../src/eleventhBridge.js';
import { DECK, FLOORS, FLIGHTS, LEVELS, RAIL, RAMP, SPAN, STEPS, TOWERS, WALLS, arch, east, eleventhBridge, eleventhWalk, floorAt, local, mappedLine, point, stepAt, west } from '../src/eleventhPlan.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read);
const ground = (u, v) => W.groundAt(...point(u, v));

test('one straight, level deck replaces the sagging one from the map', () => {
  const found = W.city.decks.filter(eleventhBridge);
  assert.equal(found.length, 1);
  const [d] = found[0];
  for (let i = 0; i < d.length; i += 3) {
    assert.equal(d[i + 2], DECK * 10);
    assert.ok(Math.abs(local(d[i] / 10, d[i + 1] / 10)[1]) < .1);
  }
  assert.ok(!W.city.decks.some(([p, w]) => w === 52 && p[0] === -4487));
});

test('the truss clears Cumberland Avenue and meets its towers', () => {
  for (let u = -8; u <= 11; u++) for (const v of [-2.4, 0, 2.4]) assert.ok(arch(u) - ground(u, v) > 9, `${u}, ${v}`);
  // no steel hangs below the ends of the arch
  assert.ok(Math.abs(arch(SPAN[0]) - arch(SPAN[1])) < .1);
  assert.ok(arch(SPAN[0]) > 23.4 && arch(1.95) < DECK - .5);
  assert.ok(SPAN[0] > TOWERS[1] + .7 && SPAN[1] < TOWERS[2] - .7);
});

test('surface heights follow the new deck and drop the old one', () => {
  for (let u = -26; u <= 25; u += 3) assert.ok(Math.abs(W.surfAt(...point(u, 0)) - DECK) < .1, `${u}`);
  const [x, z] = [-463.2, 390];
  assert.ok(Math.abs(W.surfAt(x, z) - W.groundAt(x, z)) < .5);
  // People below the bridge stay on the road.
  assert.ok(W.walkAt(...point(0, 0)) < 15);
  assert.ok(mappedLine.length === 5);
});

test('no terrain comes through the deck, plaza, ramp or landings', () => {
  for (let u = -66; u < 36; u += .5) for (let v = -20; v < 16; v += .5) {
    const y = floorAt(u, v);
    if (y) assert.ok(ground(u, v) < y + .03, `${u}, ${v}: ${ground(u, v)} over ${y}`);
  }
});

test('the ways down reach the ground', () => {
  const foot = (p, y, most) => assert.ok(Math.abs(ground(...p) - y) < most, `${p}: ${ground(...p)} and ${y}`);
  foot(east(FLIGHTS[3] + 3, 2.4), LEVELS[4], .3);
  foot(west(17.1, 2.4), RAMP.foot, .3);
  foot(stepAt(1), STEPS.foot, .5);
  foot([-52.2, -12], 26.63, .15);
  foot([-67, -4], 26.47, .15);
});

test('floors join without a step wider than a stair', () => {
  const [decks] = eleventhWalk(W);
  assert.ok(decks.length > 30 && decks.flat().every(Number.isFinite));
  for (const [a, b] of [[[25.4, 0], [25.8, 0]], [[-27.2, 0], [-27.6, 0]], [west(.1, 0), west(-.1, 0)], [east(.1, 0), east(-.1, 0)]])
    assert.ok(Math.abs(floorAt(...a) - floorAt(...b)) < .1);
  assert.equal(FLOORS.length, 11);
});

test('walk.js holds the same decks and barriers', () => {
  const [decks, fences] = eleventhWalk(W), key = r => r.map(v => Math.round(v * 100) / 100).join();
  for (const [mine, list] of [[decks, DECKS], [fences, FENCES]]) {
    const have = new Set(list.map(key));
    for (const row of mine) assert.ok(have.has(key(row)), key(row));
  }
  // the bridge itself stays open from end to end between its rails
  for (const [x, z, a, b, foot, tall] of fences) {
    const p = local(x, z), q = local(a, b);
    if (foot + tall < DECK || foot > RAIL) continue;
    for (let t = 0; t <= 1; t += .05) {
      const u = p[0] + (q[0] - p[0]) * t, v = p[1] + (q[1] - p[1]) * t;
      assert.ok(!(u > -45 && u < 29 && Math.abs(v) < 1.3), `barrier at ${u}, ${v}`);
    }
  }
});

test('the mesh is finite, has unit normals and stays within budget', () => {
  let g;
  const mesh = eleventhStreet(W, G => { g = G; return {}; });
  assert.equal(mesh.name, 'eleventh_street_bridge');
  assert.equal(g.st.length, 1);
  assert.ok(g.p.every(Number.isFinite));
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < .01);
  assert.ok(g.p.length / 9 < 40000, `${g.p.length / 9} triangles`);
  assert.ok(WALLS.every(line => line.length > 1));
});
