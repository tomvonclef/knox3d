import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { facadeKit } from '../src/facade.js';
import { farragutRoofRoom } from '../src/farragutPlan.js';
import { farragutRoof } from '../src/farragutRoof.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

test('the Farragut roof follows the survey and the aerials', async () => {
  const g = new Geo();
  farragutRoof(g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: 2 }));
  const top = (x, z) => new Raycaster(new Vector3(x, 90, z), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y;
  for (const [what, x, z, y] of [['west head', 22.6, -36, 73.7], ['lounge', 37.5, -31, 71.25], ['old plant room', 35, -43, 71.25],
    ['north rooms', 55, -45, 70.65], ['north rooms', 59, -44, 69.55], ['shaft', 41.5, -46, 71.1], ['taller shaft', 43.2, -46, 72.1],
    ['parapet', 30, -25.45, 68.05], ['membrane', 15, -42, 66.95], ['terrace', 50, -34, 66.95]]) {
    assert.ok(Math.abs(top(x, z) - y) < .15, `${what}: ${top(x, z)}, not ${y}`);
  }
  // The two light courts stay open. Each lies between the wings.
  for (const x of [21.6, 46]) assert.equal(top(x, -42), undefined);
});

const W = await loadWorld(read), TURN = Math.atan2(.4075, .9132), c = Math.cos(TURN), s = Math.sin(TURN);
const place = (x, z) => [c * x + s * z + 271.2, c * z - s * x - 152.4];
const plan = (x, z) => [c * (x - 271.2) - s * (z + 152.4), s * (x - 271.2) + c * (z + 152.4)];

// People move here as they do in Explorer: a step up of 1.15 m at most, kept
// 1.05 m from buildings and .35 m from fences. Outlines are in decimeters.
const near = (x, z) => { const [u, v] = plan(x, z); return u > -8 && u < 74 && v > -58 && v < -14; };
const parts = W.city.parts.filter(p => p[0][0].length && near(p[0][0][0] / 10, p[0][0][1] / 10));
const walls = [...parts.flatMap(p => p[0].flatMap(r => r.flatMap((_, i) => i % 2 ? [] : [[r[i] / 10, r[i + 1] / 10,
  r[(i + 2) % r.length] / 10, r[(i + 3) % r.length] / 10, p[1] / 10, p[2] / 10, 1.05]]))),
  ...FENCES.filter(f => near(f[0], f[1])).map(([a, b, d, e, lo, h]) => [a, b, d, e, lo, lo + h, .35])];
const decks = DECKS.filter(d => near(d[0], d[2]));
function underfoot(x, z, y) {
  const up = y + 1.15, ground = W.groundAt(x, z), surface = W.surfAt(x, z);
  let floor = surface <= up && surface > ground + 1.4 ? surface : ground;
  for (const [ax, ay, az, bx, , bz, w] of decks) {
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, dx = x - ax, dz = z - az, along = dx * ux + dz * uz;
    if (along >= -.35 && along <= l + .35 && Math.abs(dx * uz - dz * ux) <= w / 2 && ay <= up) floor = Math.max(floor, ay);
  }
  return floor;
}
function pushed(x, z, y) {
  for (let k = 0; k < 3; k++) for (const [ax, az, bx, bz, lo, hi, r] of walls) {
    if (hi < y + .7 || lo > y + 2.2) continue;
    const ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
    const dx = x - ax - ex * t, dz = z - az - ez * t, d = Math.hypot(dx, dz);
    if (d < r && d > 1e-4) { x += dx / d * (r - d); z += dz / d * (r - d); }
  }
  return [x, z];
}

test('nobody on foot falls through the Farragut roof or walks into what stands on it', () => {
  // Open deck beside each room, in both wings, on the terraces and under the overhang
  const starts = [[6, -32], [16, -43], [8, -41], [27, -42], [20, -26.1], [37, -27.5], [45, -28], [46.5, -37.6], [51, -42], [58, -36], [55, -41.5], [62, -45]];
  const solid = [[15, 39.2, -38.46, -28.4], [28.54, 40.26, -45.86, -38.46], [31.14, 40.26, -46.91, -38.46], [53.4, 57.7, -46.96, -43],
    [57.7, 60.7, -46, -42.6], [9.05, 11.45, -36.95, -33.05], [39.25, 44.75, -36.7, -33.6]];
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, seen = new Set(), wrong = new Set();
  for (let i = 0; i < 180; i++) {
    let [x, z] = place(...starts[i % starts.length]), y = 66.95, way = random() * 6.28;
    for (let t = 0; t < 900; t++) {
      if (t % 30 === 0) way += (random() - .5) * 3;
      [x, z] = pushed(x + Math.sin(way) * .15, z + Math.cos(way) * .15, y);
      y = underfoot(x, z, y);
      const [u, v] = plan(x, z), spot = `${u.toFixed()}, ${v.toFixed()}`;
      if (y < 66.6 || y > 67.1 || solid.some(([a, b, n, m]) => u > a && u < b && v > n && v < m)) { wrong.add(`${spot} at ${y.toFixed(1)}`); break; }
      seen.add(spot);
    }
  }
  assert.deepEqual([...wrong], []);
  // They reach every part of the deck, and the strip between glass and parapet.
  for (const [u, v] of [[5, -45], [16, -45], [14, -30], [20, -27], [30, -27], [38, -27], [27, -45], [46, -28], [50, -45], [61, -40]]) {
    assert.ok([-1, 0, 1].some(i => [-1, 0, 1].some(j => seen.has(`${u + i}, ${v + j}`))), `nobody got to ${u}, ${v}`);
  }
});

test('the robot lands on what is drawn on the Farragut roof', () => {
  const g = new Geo();
  farragutRoof(g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: 2 }));
  const drawn = (u, v) => new Raycaster(new Vector3(u, 90, v), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y ?? 0;
  // At or near the middle of each part
  for (const [what, u, v, y] of [['lounge', 37, -30, 71.25], ['lounge over the courts', 35.5, -43, 71.25], ['lounge west of it', 29.8, -42, 71.25], ['west end of the lounge', 14, -36, 71.25],
    ['overhang', 27, -27, 71.25], ['west head', 22.6, -36, 73.7], ['middle head', 33.4, -34.5, 74.25], ['casing', 29.5, -36.5, 72.95], ['kiosk', 10.25, -35, 69.76], ['housing', 42, -35.15, 70.75],
    ['north room', 55.5, -45, 70.65], ['lower north room', 59.2, -44.3, 69.55], ['shaft', 41.5, -45.8, 71.1], ['taller shaft', 43.3, -45, 72.1],
    ['Gay terrace', 6, -31, 67.01], ['east terrace', 52, -32, 67.01], ['north of the east terrace', 50, -42, 67.01]]) {
    const [x, z] = place(u, v), under = W.surfAt(x, z);
    assert.ok(Math.abs(under - y) < .1, `${what}: ${under}, not ${y}`);
  }
  // No cell stands above or below everything drawn within its 2 m, but for
  // the thin parapets, umbrellas and ducts.
  const wrong = [], half = [-1.35, -.7, 0, .7, 1.35];
  for (let u = 1; u < 65; u++) for (let v = -49; v < -23; v++) {
    const [x, z] = place(u, v), cell = [2 * Math.floor(x / 2) + 1, 2 * Math.floor(z / 2) + 1], [a, b] = plan(...cell), y = W.surfAt(...cell);
    if (b < -49 || y > 40 && y < 60) continue; // the neighbors' roofs
    const tops = half.flatMap(i => half.map(j => drawn(a + i, b + j)));
    if (y > 60 ? !tops.some(h => Math.abs(h - y) < .15) : tops.every(h => h > 60)) wrong.push(`${u}, ${v}: ${y.toFixed(2)}`);
  }
  assert.deepEqual(wrong, []);
});

test('the map has the outlines that are drawn on the Farragut', () => {
  const old = W.city.parts.filter(farragutRoofRoom);
  assert.deepEqual(old.map(p => p[2]), [707, 696, 708, 713]);
  // The city builder finds the hotel by the middle of its outline, and leaves it out.
  const [[ring], base, top, [style], seed] = W.city.parts[281], n = ring.length / 2;
  const middle = i => ring.reduce((sum, v, j) => sum + (j % 2 === i ? v : 0), 0) / n / 10;
  assert.ok(facadeKit(W).recipe(middle(0), middle(1), style, seed, (top - base) / 10, [1, 1, 1]).skip);
  const inside = (u, v) => { const [x, z] = place(u, v); return parts.some(p => p[4] === 195 && within(p[0][0], x, z)); };
  for (const [u, v] of [[21.6, -40], [46, -40], [30, -48]]) assert.ok(!inside(u, v), `${u}, ${v} is open`);
  for (const [u, v] of [[10, -46], [26.5, -41], [49, -41]]) assert.ok(inside(u, v), `${u}, ${v} is the hotel`);
});
