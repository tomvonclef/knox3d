import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { BRIDGES, RAMPS, WALK, bridgeFloor, bridgePoint, coliseumBridge, coliseumWalk, coliseumWalks, floorAt, landings, onRing, towerPart } from '../src/coliseumRamps.js';
import { garages } from '../src/garages.js';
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

test('the ground stays under every turn of the ramps', () => {
  for (const ramp of RAMPS) {
    const angles = ramp.floor.map(f => f[0]), low = Math.min(...angles), high = Math.max(...angles);
    for (let t = low; t <= high; t += 2) for (let r = ramp.r[0]; r <= ramp.r[1] + .01; r += (ramp.r[1] - ramp.r[0]) / 4) {
      const over = floorAt(ramp, t) - .28 - W.groundAt(...onRing(ramp, t, r));
      assert.ok(over > 0, `ground ${-over} m into ramp ${ramp.name} at ${t}, ${r}`);
    }
  }
});

test('a walker can step from the parkway bridge to the lot at its south end', () => {
  const b = BRIDGES[1], y = bridgeFloor(b, b.reach), end = bridgePoint(b, b.reach, 0);
  assert.notEqual(stand(...end, y), null);
  for (const s of [b.reach + .5, b.reach + 1]) {
    const p = bridgePoint(b, s, 0);
    assert.ok(Math.abs(W.walkAt(...p) - y) < .4, `${W.walkAt(...p)} beside a deck at ${y}`);
    assert.ok(W.cost0[W.cell(...p)] > 0);
  }
  // The deck is solid from the cover to its end, and the surface carries it.
  for (let s = b.s[1]; s < b.reach; s += .5) assert.notEqual(stand(...bridgePoint(b, s, 0), bridgeFloor(b, s)), null);
  assert.ok(Math.abs(W.surfAt(961, -163) - y) < .1);
});

test('every landing leads from one floor to the next with nothing in the way', () => {
  const made = coliseumWalks(W, Geo), soup = Object.values(made).map(G => G.p), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  garages(W, G => { const o = {}; Object.defineProperty(o, 'name', { set(n) { if (/^coliseum_garage_[ab]$/.test(n)) soup.push(G.p); } }); return o; });
  assert.equal(soup.length, 9);          // three here, and three terraces to a garage
  // Fraction of the way from p to q at which a face is met, or null.
  const hits = (p, q, faces) => {
    const d = q.map((v, k) => v - p[k]);
    for (const f of faces) {
      const [a, b, c] = f, u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), h = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]], det = u[0] * h[0] + u[1] * h[1] + u[2] * h[2];
      if (Math.abs(det) < 1e-9) continue;
      const s = p.map((w, k) => w - a[k]), g = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det, r = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], w = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / det, t = (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / det;
      if (g >= 0 && w >= 0 && g + w <= 1 && t >= 0 && t <= 1) return t;
    }
    return null;
  };
  const side = (o, u, v) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]), cross = (p, q, a, b) => side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0;
  const all = landings();
  assert.equal(all.length, 7);
  all.forEach(({ a, b, c, d, y }, i) => {
    const A = mid(a, b), B = mid(c, d), L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], garage = i === 0 || i === 2;
    const faces = soup.flatMap(p => { const o = []; for (let k = 0; k < p.length; k += 9) if (Math.hypot(p[k] - A[0], p[k + 2] - A[1]) < 200) o.push([p.slice(k, k + 3), p.slice(k + 3, k + 6), p.slice(k + 6, k + 9)]); return o; })
      .filter(f => [0, 2].every(k => Math.max(...f.map(v => v[k])) > Math.min(A[k / 2], B[k / 2]) - 3 && Math.min(...f.map(v => v[k])) < Math.max(A[k / 2], B[k / 2]) + 3));
    for (const v of [-.6, 0, .6]) {
      const at = t => [A[0] + e[0] * t - e[1] * v, A[1] + e[1] * t + e[0] * v], from = -1.5, to = L + 1, p = at(from), q = at(to);
      for (const h of [.4, .74, 1.4]) assert.equal(hits([p[0], y + h, p[1]], [q[0], y + h, q[1]], faces), null, `landing ${i}: blocked ${h} m up, ${v} m off the middle`);
      for (const f of FENCES) if (f[4] < y + 1.4 && f[4] + f[5] > y + .3) assert.ok(!cross(p, q, [f[0], f[1]], [f[2], f[3]]), `landing ${i}: fence ${f}`);
      for (let t = from; t <= to; t += .1) {
        const [x, z] = at(t);
        assert.notEqual(stand(x, z, y), null, `landing ${i}: nothing to walk on at ${t.toFixed(1)} of ${L.toFixed(1)} m`);
        // The garages' decks belong to the city mesh, at the height of their part.
        if (!garage || t < L) assert.notEqual(hits([x, y + .35, z], [x, y - .35, z], faces), null, `landing ${i}: hole at ${t.toFixed(1)} of ${L.toFixed(1)} m`);
        else assert.ok(Math.abs(W.city.parts[i ? 148 : 147][2] / 10 - y) < .1);
      }
    }
  });
});

test('the generated walk data carries the ramps', () => {
  const near = (list, row) => list.some(r => r.every((v, i) => i >= row.length || Math.abs(v - row[i]) < .02));
  for (const row of decks) assert.ok(near(DECKS, row), `deck ${row}`);
  for (const row of fences) assert.ok(near(FENCES, row), `fence ${row}`);
});
