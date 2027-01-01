import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { andrewJohnson } from '../src/andrewJohnson.js';
import { andrewJohnsonWalk, place } from '../src/andrewJohnsonRoofs.js';
import { at, K, lastRow, neylandSeatsWalk, roofed, upper } from '../src/neylandSeats.js';
import { read } from '../src/read-node.js';
import { buildStadium } from '../src/stadium.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { withoutBrowser } from '../tools/level.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read), st = W.city.stadium, c = Math.cos(st.a), s = Math.sin(st.a);
const world = (x, z) => [st.cx + c * x - s * z, st.cz + s * x + c * z];

// The highest face over each point [x, z], from flat lists of triangles.
function highest(triangles, points) {
  const top = points.map(() => -Infinity);
  for (const t of triangles) for (let i = 0; i < t.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = t.slice(i, i + 9), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(D) < 1e-6) continue;
    const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
    for (let j = 0; j < points.length; j++) {
      const [x, z] = points[j];
      if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D;
      if (u >= 0 && v >= 0 && u + v <= 1) top[j] = Math.max(top[j], u * ay + v * by + (1 - u - v) * cy);
    }
  }
  return top;
}

test('people and the robot stand on the drawn rows all round Neyland Stadium', async () => {
  const scene = await withoutBrowser(async () => buildStadium(W, new T.Scene()));
  scene.updateMatrixWorld(true);
  const rows = [], v = new T.Vector3();
  scene.traverse(m => {
    if (m.name !== 'neyland_seating') return;
    const p = m.geometry.attributes.position, ix = m.geometry.index, t = [];
    for (let i = 0; i < (ix ?? p).count; i++) t.push(...v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld));
    rows.push(new Float32Array(t));
  });
  const open = [], covered = [];
  for (let k = .5; k < K; k++) for (const d of [3, 12, 21, 30, 38.5, 40, 47, 53, 57]) {
    const roof = roofed(at(k, 45)[0]);
    if (d > Math.min(lastRow(Math.floor(k)), lastRow(Math.ceil(k))) - .5) continue;
    (roof && d > 42 ? covered : open).push(world(...at(k, d)));
  }
  assert.ok(open.length > 400 && covered.length > 40);
  highest(rows, open).forEach((y, i) => assert.ok(Math.abs(W.surfAt(...open[i]) - y) < .05, `${open[i]}: ${W.surfAt(...open[i])}, drawn at ${y}`));
  // Under the north roof, the decks carry people on the rows below it.
  highest(rows, covered).forEach((y, i) => {
    const [x, z] = covered[i], under = DECKS.map(([ax, ay, az, bx, by, bz, w]) => {
      const l = Math.hypot(bx - ax, bz - az), u = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, side = ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l;
      return u >= 0 && u <= l && Math.abs(side) <= w / 2 ? ay + (by - ay) * u / l : -Infinity;
    }).filter(h => h > y - 3 && h < y + 3);
    assert.ok(under.length && Math.abs(Math.max(...under) - y) < .3, `${x}, ${z}: ${under}, drawn at ${y}`);
    assert.ok(W.surfAt(x, z) > y + 3, 'the robot and landings stay on the roof');
  });
});

test('places that stood above the seats are level with their rows', () => {
  for (const [x, z] of [[-483, 905], [-395, 757], [-333, 905]]) {
    const near = [-1, 1].flatMap(a => [W.surfAt(x + a, z), W.surfAt(x, z + a)]), here = W.surfAt(x, z);
    assert.ok(here < 60 && near.every(y => Math.abs(y - here) < .75), `${x}, ${z}: ${here}, ${near}`);
  }
});

test('the walls of the stands are in the walk data', () => {
  const [decks, walls] = neylandSeatsWalk(W), close = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < .011);
  for (const [want, have] of [[decks, DECKS], [walls, FENCES]]) for (const a of want) assert.ok(have.some(b => close(a, b)), `${a}`);
  // A rim all round, except inside the towers
  const rim = d => walls.some(([ax, az, bx, bz]) => { const [x, z] = world(...at(d, 59.9)), l = Math.hypot(bx - ax, bz - az), u = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l; return u > -.1 && u < l + .1 && Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l < .3; });
  for (let k = .5; k < K; k++) if (Math.abs(at(k, 45)[0]) > 48 && lastRow(Math.floor(k)) + lastRow(Math.ceil(k)) === 120) assert.ok(rim(k), `bay ${k}`);
});

test('the roofs of the Andrew Johnson Building are where the model draws them, up to their edges', async () => {
  const t = [], points = [], turn = new T.Matrix4();
  await withoutBrowser(async () => andrewJohnson(W, (geo, x, y, z, a) => {
    t.push(new T.BufferAttribute(new Float32Array(geo.p), 3).applyMatrix4(turn.makeRotationY(a).setPosition(x, y, z)).array);
    return new T.Object3D();
  }));
  for (let u = -18; u < 24.2; u += .75) for (let v = -27; v < 19.3; v += .75) points.push(place(u, v));
  const drawn = highest(t, points);
  let checked = 0;
  drawn.forEach((y, i) => {
    if (y < 30 && y > -Infinity || y === -Infinity) return;
    const have = W.surfAt(...points[i]), [x, z] = points[i];
    // Cornices hang over the edges.
    if ([0, 1, 2, 3, 4, 5, 6, 7].some(a => Math.abs(W.surfAt(x + 1.5 * Math.cos(a * Math.PI / 4), z + 1.5 * Math.sin(a * Math.PI / 4)) - have) > 2)) return;
    checked++;
    // Parapets and the small units on the roofs stand up to 6.5 m over them.
    assert.ok(y - have < 6.6 && have - y < .35, `${points[i]}: ${have}, drawn at ${y}`);
  });
  assert.ok(checked > 1500);
  // The court, the strip beside the tower and the service wing
  for (const [u, v, y] of [[18, -3, 30.27], [24, 8.7, 30.27], [9.6, -10, 36.66], [16, 14, 39.41], [-16, 14, 39.34], [-16, 0, 40.36]])
    assert.ok(Math.abs(W.surfAt(...place(u, v)) - y) < .01, `${u}, ${v}`);
  // Just outside, people stand on the ground.
  for (const [u, v] of [[24.6, -3], [18, -15.6], [24.6, 14], [16, 19.8], [0, -28]]) {
    const [x, z] = place(u, v);
    assert.ok(Math.abs(W.surfAt(x, z) - W.groundAt(x, z)) < 1.5, `${u}, ${v}: ${W.surfAt(x, z)}`);
  }
});

test('the walls behind the Andrew Johnson tower stop at the lower roofs', () => {
  const top = (u, v) => Math.max(...W.city.parts.filter(p => p[4] === 396 && p[1] < 300 && within(p[0][0], ...place(u, v))).map(p => p[2] / 10));
  for (const [u, v, y] of [[18, -3, 30.3], [9.6, -10, 36.7], [0, -23, 32.3], [16, 14, 40.1], [-16, 0, 40.1]]) assert.equal(top(u, v), y);
});

// The fences within r of a place that stop someone whose feet are at y
const stops = (x, z, y, r = .1) => FENCES.filter(([ax, az, bx, bz, lo, h]) => {
  const ex = bx - ax, ez = bz - az, u = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
  return Math.hypot(x - ax - ex * u, z - az - ez * u) < r && lo <= y + 2.2 && lo + h >= y + .7;
});

test('the wall round the field is closed except for the gap at the north end', () => {
  const open = [];
  for (let k = 0; k < K; k += .02) {
    const [x, z] = at(k, 0);
    // at() follows the curve of a corner bay and the fence its chord.
    if (!stops(...world(x, z), st.y).length) open.push([x, z]);
  }
  assert.ok(open.length > 20 && open.every(([x, z]) => x === -60 && Math.abs(z) < 2.5), `${open.slice(0, 4).join(' ')}`);
  // Nothing else stops them on the way out under the stands.
  for (let x = -61; x > -121; x--) { const [X, Z] = world(x, 0); assert.ok(!stops(X, Z, W.groundAt(X, Z), .4).length, `${x}`); }
});

test('nobody walks into the chimney, the sloping glass or the suites on the towers', () => {
  const wall = (u, v, y) => assert.ok(stops(...place(u, v), y).length, `${u}, ${v} at ${y}`);
  for (let t = 0; t <= 1; t += .1) {
    for (const u of [7.22, 9.52]) for (const y of [36.66, 39.41, 81.38]) wall(u, 5.04 + 2.16 * t, y);
    for (const v of [5.04, 7.2]) for (const y of [36.66, 39.41, 81.38]) wall(7.22 + 2.3 * t, v, y);
    // Beside the glass, everyone is stopped up to where they could step onto it.
    for (const u of [-13.94, 7.43]) for (let y = 27; y < 39.9 - 7.62 * t - 1.15; y += 1) wall(u, -19.4 - 8.22 * t, y);
  }
  for (const a of andrewJohnsonWalk()) assert.ok(FENCES.some(b => a.every((v, i) => Math.abs(v - b[i]) < .011)), `${a}`);
  for (const [x, z] of [[-35.7, 97], [37.7, 97], [1, 102.14], [1, 92.1], [-39.75, -95], [40.65, -95], [.45, -102.14], [.45, -88.82]])
    assert.ok(stops(...world(x, z), st.y + 53.5).length, `${x}, ${z}`);
});

test('the crown and penthouse of the hotel have the outlines that are drawn', () => {
  for (let u = -13; u < 10; u += .5) for (let v = -18; v < 18; v += .5) {
    if (u > 7 && v > 4.9 && v < 7.3) continue;   // the chimney
    const [x, z] = place(u, v), y = W.surfAt(x, z);
    assert.equal(within(W.city.parts[187][0][0], x, z), y > 89 && u < 7.43, `crown ${u}, ${v}`);
    assert.equal(within(W.city.parts[188][0][0], x, z), y > 94, `penthouse ${u}, ${v}`);
  }
});
