// PetSafe Downtown Dog Park: src/dogPark.js
import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { CHAIN, GATEWAY, PLAZA, DIVIDER, TIP, dogParkGeo, dogParkLamps, dogParkWalk, panels } from '../src/dogPark.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = dogParkGeo(new Geo(), W), rows = dogParkWalk(W);

test('the park is finite, light enough to stream and stands on the ground', () => {
  assert.ok(g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  assert.ok(g.p.length / 9 < 70000, `${g.p.length / 9} triangles`);
  for (let i = 0; i < g.p.length; i += 3) {
    const up = g.p[i + 1] - W.groundAt(g.p[i], g.p[i + 2]);
    assert.ok(up > -.9 && up < 31, `${up} m from the ground at ${g.p[i]}, ${g.p[i + 2]}`);
  }
});

test('no triangle is without area', () => {
  let flat = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    const a = [0, 1, 2].map(k => g.p[i + 3 + k] - g.p[i + k]), b = [0, 1, 2].map(k => g.p[i + 6 + k] - g.p[i + k]);
    if (Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) < 1e-9) flat++;
  }
  assert.equal(flat, 0);
});

// Everywhere a person 50 cm wide can get to from a start, on a grid, without crossing a fence
const D = .25, BODY = .25;
const NX = 300, NZ = 560, cell = (x, z) => Math.round((z + 676) / D) * NX + Math.round((x - 276) / D);
function block(grid, [a, b, c, d]) { // marks every cell whose middle is too near a wall
  const u = c - a, v = d - b, low = (p, q, o) => Math.max(0, Math.floor((Math.min(p, q) - BODY - o) / D)), high = (p, q, o, n) => Math.min(n - 1, Math.ceil((Math.max(p, q) + BODY - o) / D));
  for (let j = low(b, d, -676); j <= high(b, d, -676, NZ); j++) for (let i = low(a, c, 276); i <= high(a, c, 276, NX); i++) {
    const x = 276 + i * D, z = -676 + j * D, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)));
    if (Math.hypot(a + u * t - x, b + v * t - z) <= BODY) grid[j * NX + i] = 1;
  }
  return grid;
}
function flood(grid, nx, start) { // what connects to start without crossing a marked cell
  const seen = new Uint8Array(grid.length), todo = [start];
  assert.ok(!grid[start], 'starts in the open'); seen[start] = 1;
  while (todo.length) {
    const q = todo.pop(), x = q % nx;
    for (const w of [x ? q - 1 : -1, x < nx - 1 ? q + 1 : -1, q - nx, q + nx]) if (w >= 0 && w < grid.length && !seen[w] && !grid[w]) { seen[w] = 1; todo.push(w); }
  }
  return seen;
}
const walls = rows.reduce(block, new Uint8Array(NX * NZ));
const walkFrom = (from, ...more) => { const seen = flood(more.reduce((grid, [a, b]) => block(grid, [...a, ...b]), walls.slice()), NX, cell(...from)); return (x, z) => !!seen[cell(x, z)]; };

// Shut as extra walls in some of the walks below
const gateway = [GATEWAY.at(-1.59, 0), GATEWAY.at(1.59, 0)], middle = [PLAZA.at(-1.59, 0), PLAZA.at(1.59, 0)];
const large = [306, -625], small = [322, -566], street = GATEWAY.at(0, 2.5), yard = PLAZA.at(0, -.9);

test('both sides and both yards can be walked to, and back out to the street', () => {
  const out = walkFrom(street);
  for (const p of [large, small, GATEWAY.at(0, -1), yard, PLAZA.at(0, 2.5), [318.5, -589], [319.2, -583.6]]) assert.ok(out(...p), `${p}`);
  for (const from of [large, small]) assert.ok(walkFrom(from)(...street), `locked in at ${from}`);
});

test('a fence keeps the two sides apart', () => {
  const north = walkFrom(street, middle);
  assert.ok(north(...large), 'through the gateway');
  assert.ok(north(...small) && north(...yard), 'on through the middle yard, gate by gate');
  // with the yard closed off as well, neither side leads to the other
  const inner = [[PLAZA.at(-1.59, 0), TIP], [PLAZA.at(1.59, 0), TIP]];
  assert.ok(!walkFrom(large, gateway, ...inner)(...small));
  assert.ok(!walkFrom(street, middle, ...inner)(...small));
  // each inner gate serves its own side
  assert.ok(walkFrom(yard, middle, gateway, inner[1])(...large) && !walkFrom(yard, middle, gateway, inner[1])(...small));
  assert.ok(walkFrom(yard, middle, gateway, inner[0])(...small) && !walkFrom(yard, middle, gateway, inner[0])(...large));
});

test('the fence has no way in but the gates', () => {
  const both = walkFrom(street, gateway, middle);
  for (const p of [large, small, yard]) assert.ok(!both(...p), `${p}`);
});

// The same with what is drawn: anything from knee to hip height, on a grid of
// 4 cm. With the two front gates shut, nothing 30 cm wide gets in.
test('the drawn fence has no gaps', () => {
  const S = .04, nx = 1600, nz = 3400, X = 280, Z = -674, at = (x, z) => Math.floor((z - Z) / S) * nx + Math.floor((x - X) / S), solid = new Uint8Array(nx * nz);
  const fill = (x, z) => { const q = at(x, z); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (q + j * nx + i >= 0) solid[q + j * nx + i] = 1; };
  for (let i = 0; i < g.p.length; i += 9) {
    const t = [0, 3, 6].map(k => g.p.slice(i + k, i + k + 3)), n = Math.ceil(Math.max(...t.map((a, k) => Math.hypot(...a.map((v, c) => v - t[(k + 1) % 3][c])))) / .05);
    for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) {
      const [x, y, z] = [0, 1, 2].map(k => t[0][k] + (t[1][k] - t[0][k]) * a / n + (t[2][k] - t[0][k]) * b / n), up = y - W.groundAt(x, z);
      if (up > .3 && up < 1.1) fill(x, z);
    }
  }
  for (const [a, b] of [gateway, middle]) for (let t = 0; t <= 1; t += .005) fill(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
  const seen = flood(solid, nx, at(...street));
  assert.ok(seen[at(...PLAZA.at(0, 2.5))], 'the sidewalk is open');
  for (const p of [large, small, yard]) assert.ok(!seen[at(...p)], `a gap leads to ${p}`);
});

test('nothing slips under the tall fence', () => {
  for (const line of [CHAIN, DIVIDER.slice(-2)]) line.slice(1).forEach((b, i) => {
    const a = line[i], on = (p, q, s) => p.map((v, k) => v + (q[k] - v) * s), y = p => W.groundAt(...p), n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
    for (let k = 0; k < n; k++) for (const [p, q] of panels(W, on(a, b, k / n), on(a, b, (k + 1) / n))) for (let s = 0; s <= 1; s += .1) {
      const gap = y(p) + (y(q) - y(p)) * s + .04 - y(on(p, q, s));
      assert.ok(gap < .15, `${gap} m at ${on(p, q, s)}`);
    }
  });
});

test('the game has these barriers', () => {
  const near = FENCES.filter(f => f[0] > 283 && f[0] < 341 && f[1] > -671 && f[1] < -543);
  for (const row of rows) assert.ok(near.some(f => f.every((n, i) => Math.abs(n - row[i]) < .006)), `${row}`);
});

test('generated street furniture keeps clear of the fences, and the lamps light up', () => {
  const lamps = lampPlan(W, roadIndex(W)), own = dogParkLamps(W);
  for (const [x, y, z] of own) assert.ok(lamps.some(l => l[0] === x && l[1] === y && l[2] === z && l[4] === 9));
  for (const [x, , z, , kind] of lamps) if (kind !== 9) for (const [a, b, c, d] of rows) {
    const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)));
    assert.ok(Math.hypot(a + u * t - x, b + v * t - z) > .5, `a street lamp at ${x}, ${z}`);
  }
});

test('the tall fence closes the side along the creek on dry, drawn ground', () => {
  for (const [x, z] of CHAIN) assert.ok(W.groundAt(x, z) > 18.5, `${x}, ${z}`);
});
