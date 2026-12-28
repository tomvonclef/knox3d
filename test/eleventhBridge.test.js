import assert from 'node:assert/strict';
import test from 'node:test';
import { Triangle, Vector3 } from 'three';
import { eleventhStreet } from '../src/eleventhBridge.js';
import { DECK, FLOORS, FLIGHTS, HANDRAILS, LEVELS, PLAZA_RING, RAIL, RAMP, SPAN, STEPS, TOWERS, WALLS,
  arch, east, eleventhBridge, eleventhLevels, eleventhWalk, floorAt, local, point, stepSide, west } from '../src/eleventhPlan.js';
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
});

test('the terrain correction leaves routing heights outside the landings alone', () => {
  const navH = W.navH.slice(), road = W.cell(-458, 398), lawn = W.cell(-462, 342);
  navH[road] = 14.25;
  navH[lawn] = 19.1;
  eleventhLevels({ ...W, navH, ground: W.ground.slice(), surf: W.surf.slice() });
  assert.equal(navH[road], 14.25);
  assert.equal(navH[lawn], Math.fround(19.1));
  assert.equal(navH[W.cell(-470, 366)], Math.fround(W.groundAt(-470, 366)));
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
  for (const w of [-1, 0, 1]) foot(stepSide(1, w), STEPS.foot, .1);
  foot([-52.2, -12], 26.63, .15);
  foot([-67, -4], 26.47, .15);
});

test('the bridge meets both landings within 10 cm', () => {
  const [decks] = eleventhWalk(W);
  assert.ok(decks.length > 30 && decks.flat().every(Number.isFinite));
  for (const [a, b] of [[[25.4, 0], [25.8, 0]], [[-27.2, 0], [-27.6, 0]], [west(.1, 0), west(-.1, 0)], [east(.1, 0), east(-.1, 0)]])
    assert.ok(Math.abs(floorAt(...a) - floorAt(...b)) < .1);
  assert.equal(FLOORS.length, 11);
});

test('the curved flight starts flush with the plaza and every tread clears the lawn', () => {
  const { n, half, foot, top } = STEPS;
  const [a, b] = stepSide(0, -half);
  const start = PLAZA_RING.findIndex(([u, v]) => a === u && b === v);
  assert.ok(start >= 0);
  assert.deepEqual(PLAZA_RING[start + 1], stepSide(0, half));
  for (let i = 0; i < n - 1; i++) {
    const y = top + (foot - top) * (i + 1) / n;
    for (const w of [-half, 0, half]) for (const t of [i, i + .5, i + 1]) {
      assert.ok(ground(...stepSide(t / (n - 1), w)) < y, `buried tread ${i} at offset ${w}`);
    }
  }
});

test('the walking strips cover both sides of each handrail through the turns', () => {
  const [decks, fences] = eleventhWalk(W);
  const covered = ([u, v]) => {
    const [x, z] = point(u, v);
    return decks.some(([a, , b, c, , d, width]) => {
      const dx = c - a, dz = d - b, len = Math.hypot(dx, dz);
      const along = ((x - a) * dx + (z - b) * dz) / len;
      const across = ((x - a) * dz - (z - b) * dx) / len;
      return along >= -.001 && along <= len + .001 && Math.abs(across) <= width / 2;
    });
  };
  for (const w of [-.55, .55]) for (let i = -5; i <= 200; i++) {
    const t = i / 200;
    assert.ok(covered(stepSide(t, w)), `curved flight at ${t}, ${w}`);
    assert.ok(covered(east(t * 15, w)), `east flight at ${t}, ${w}`);
    assert.ok(covered(west(t * RAMP.end, w)), `west ramp at ${t}, ${w}`);
  }
  for (const rail of HANDRAILS) for (let i = 1; i < rail.length; i++) {
    const [x, z] = point(...rail[i - 1]), [a, b] = point(...rail[i]);
    assert.ok(fences.some(f => f[0] === x && f[1] === z && f[2] === a && f[3] === b));
  }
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

test('the spans that hide distant buildings stay on solid brick at both landings', () => {
  let g;
  const mesh = eleventhStreet(W, G => { g = G; return { userData: {} }; });
  const brick = [], nearest = new Vector3();
  for (let i = 0; i < g.p.length; i += 9) {
    if (g.m[i / 3 * 4 + 3] !== 27) continue;
    brick.push(new Triangle(...[0, 3, 6].map(k => new Vector3().fromArray(g.p, i + k))));
  }
  const spans = mesh.userData.solidWalls;
  assert.ok(spans.some(([, z]) => z < 0) && spans.some(([, z]) => z > 0));
  for (const [x, z, u, v, lo, hi] of spans) {
    assert.ok(hi > lo);
    for (const t of [0, .25, .5, .75, 1]) for (const y of [lo, (lo + hi) / 2, hi]) {
      const p = new Vector3(x + (u - x) * t, y, z + (v - z) * t);
      assert.ok(brick.some(f => f.closestPointToPoint(p, nearest).distanceTo(p) < .00001),
        `no brick at ${p.toArray()}`);
    }
  }
});

test('the mesh has finite vertices, unit normals and upward-facing wall caps', () => {
  let g;
  const mesh = eleventhStreet(W, G => { g = G; return { userData: {} }; });
  assert.equal(mesh.name, 'eleventh_street_bridge');
  assert.equal(g.st.length, 1);
  assert.ok(g.p.every(Number.isFinite));
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < .01);
  // Coincident end caps can face opposite ways, so ignore winding here.
  const faces = new Set();
  for (let i = 0; i < g.p.length; i += 9) {
    const key = [i, i + 3, i + 6].map(j => g.p.slice(j, j + 3).map(Math.fround).join()).sort().join('|');
    assert.ok(!faces.has(key), `duplicate face at ${key}`);
    faces.add(key);
  }
  for (const line of WALLS) for (let j = 1; j < line.length; j++) {
    const [u, v, y] = line[j - 1], [a, b, h] = line[j];
    const middle = [(v + b) / 2, (h + y) / 2, (u + a) / 2];
    let found = false;
    for (let i = 0; i < g.p.length; i += 9) {
      if (g.n[i + 1] > .7 && middle.every((x, k) => Math.abs((g.p[i + k] + g.p[i + k + 6]) / 2 - x) < .001)) {
        found = true;
        break;
      }
    }
    assert.ok(found, `missing top of wall at ${middle}`);
  }
});
