import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { BRIDGES, RAMPS, WALK, bridgeFloor, bridgePoint, coliseumBridge, coliseumWalk, coliseumWalks, floorAt, landings, onRing, towerPart } from '../src/coliseumRamps.js';
import { DECKS, FENCES } from '../src/walk.js';

const W = await loadWorld(read), [decks, fences] = coliseumWalk();
// Height of the deck nearest y at x, z, if any lies within reach.
const stand = (x, z, y, reach = .35) => decks.reduce((best, [a, ya, b, c, yc, d, w]) => {
  const e = c - a, f = d - b, t = Math.max(0, Math.min(1, ((x - a) * e + (z - b) * f) / (e * e + f * f)));
  if (Math.hypot(a + e * t - x, b + f * t - z) > w / 2 + .05) return best;
  const h = ya + (yc - ya) * t;
  return Math.abs(h - y) < reach && (best === null || Math.abs(h - y) < Math.abs(best - y)) ? h : best;
}, null);

test('the two sagging map bridges and the false house give way to the modeled ones', () => {
  assert.equal(W.city.decks.filter(coliseumBridge).length, 2);
  assert.equal(W.city.parts.filter(towerPart).length, 2);
  assert.equal(DECKS.filter(([a, , b]) => Math.hypot(a - 803.8, b + 440.1) < .5).length, 0);
});

test('every face is finite, has area and winds outward', () => {
  const made = coliseumWalks(W, Geo);
  assert.deepEqual(Object.keys(made), ['ramps', 'walks', 'stair']);
  for (const [name, G] of Object.entries(made)) {
    const p = G.p, o = p.slice(0, 3); let volume = 0;
    for (let i = 0; i < p.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map(k => [p[i + k] - o[0], p[i + k + 1] - o[1], p[i + k + 2] - o[2]]);
      const u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok(Math.hypot(...n) > 1e-6, `${name}: collapsed face at ${p.slice(i, i + 9)}`);
      volume += (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) / 6;
    }
    assert.ok(volume > 0, `${name} is inside out`);
  }
  // The deck itself must face the sky, or its shadows show as stripes.
  const p = made.ramps.p, deck = [p[1], p[4], p[7]], up = (p[5] - p[2]) * (p[6] - p[0]) - (p[3] - p[0]) * (p[8] - p[2]);
  assert.ok(Math.max(...deck) - Math.min(...deck) < .3 && up > 0);
});

test('a walker can follow each ramp from its garage to the footbridge and the plaza walk', () => {
  for (const ramp of RAMPS) {
    const mid = (ramp.r[0] + ramp.r[1]) / 2, end = ramp.floor.at(-1)[0], sign = Math.sign(end - ramp.open);
    for (let t = ramp.open + sign; (end - t) * sign > 1; t += 3 * sign) {
      const [x, z] = onRing(ramp, t, mid), y = floorAt(ramp, t);
      assert.notEqual(stand(x, z, y), null, `ramp ${ramp.name} at ${t}`);
      const over = floorAt(ramp, t - 360 * sign);
      if ((t - 360 * sign - ramp.floor[0][0]) * sign > 0) assert.ok(over - .28 - y > 1.95, `headroom on ${ramp.name} at ${t}`);
    }
  }
  for (const { a, b, c, d, y } of landings()) for (const [p, q] of [[a, b], [c, d]]) assert.notEqual(stand((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y), null);
  const [b] = BRIDGES;
  for (let s = b.s[0]; s <= b.s[1]; s += 2) assert.notEqual(stand(...bridgePoint(b, s, 0), bridgeFloor(b, s)), null);
  for (const [x, z] of WALK.line.slice(1, -1)) assert.equal(stand(x, z, WALK.y), WALK.y);
});

test('the footbridges clear the roads and their piers stand off the lanes', () => {
  for (const b of BRIDGES) for (let s = b.s[0] + 4; s < b.s[1] - 2; s += 1) {
    const p = bridgePoint(b, s, 0), clear = bridgeFloor(b, s) - .95 - W.groundAt(...p);
    if (b.name === 'howard_baker' ? s > 62 && s < 89 : s > 82 && s < 125) assert.ok(clear > 4.2, `${b.name} at ${s}: ${clear}`);
  }
});

test('the generated walk data carries the ramps', () => {
  const near = (list, row) => list.some(r => r.every((v, i) => i >= row.length || Math.abs(v - row[i]) < .02));
  for (const row of decks) assert.ok(near(DECKS, row), `deck ${row}`);
  for (const row of fences) assert.ok(near(FENCES, row), `fence ${row}`);
});
