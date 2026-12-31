import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { Geo } from '../src/common.js';
import { parkwayBarrier } from '../src/parkwayBend.js';
import { FENCES } from '../src/walk.js';
import { roadPaint } from '../src/land.js';
import { lampPlan, roadIndex } from '../src/street.js';

const W = await loadWorld(read);

test('James White Parkway median, ramp wall and walking barriers share the bend', () => {
  const g = new Geo(), rows = parkwayBarrier(W, g);
  const wall = new Mesh(g.done(), new MeshBasicMaterial());
  assert.equal(rows.length, 80);
  const poles = lampPlan(W, roadIndex(W)).filter(([x, y, z]) =>
    x > 580 && x < 732 && z > -216 && z < -86 && y < W.groundAt(x, z) + 1);
  for (const [j, row] of rows.entries()) {
    assert.ok(FENCES.some(f => row.every((v, i) => Math.abs(v - f[i]) < .0051)));
    const [a, b, c, d] = row;
    for (let i = 0; i <= 12; i++) {
      const x = a + (c - a) * i/12, z = b + (d - b) * i/12;
      const ray = new Raycaster(new Vector3(x, 60, z), new Vector3(0, -1, 0));
      const h = ray.intersectObject(wall)[0].point.y;
      const rise = h - W.groundAt(x, z);
      assert.ok(j < 38 ? rise > 1.1 && rise < 1.44 : rise > .65 && rise < 5.9);
      assert.ok(row[4] < W.groundAt(x, z));
      assert.ok(W.surfAt(x, z) >= h - .001);
      if (x > 590 && x < 690) assert.ok(Math.abs(h - W.surfAt(x, z)) < .001);
      for (const [u, , v] of poles) assert.ok(Math.hypot(x - u, z - v) > .8);
    }
  }
  assert.ok(Math.abs(W.surfAt(625.03, -141.64) - 13.86) < .1);
  assert.ok(Math.abs(W.surfAt(724.4, -99) - 22.31) < .01);
  // Under the flyover the walking barrier does not lower its deck.
  assert.ok(W.surfAt(708, -88.62) > 20);
});

test('seven diagonals, two yellow edges and a dashed divider stay over pavement', async () => {
  const roads = W.city.roads.filter(([p, , , name]) =>
    name === 'James White Parkway' && (p[0] === 5758 || p.at(-2) === 5850));
  const city = { roads, decks: [], bays: [], lines: [], cross: [], covers: [], drives: [] };
  const { position, aA, aB } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 3188, top: 1608, width: 288, height: 284 }).greyscale().raw().toBuffer();
  const diagonals = [[589,-216],[601,-194],[615,-168],[635,-142],[657,-121],[679,-106],[702,-98]];
  const count = diagonals.map(() => 0);
  let yellow = 0, white = 0, north = false, south = false;
  for (let i = 0; i < position.count; i += 3) {
    const kind = aA.getW(i), x = position.getX(i), z = position.getZ(i);
    if (x < 570 || x > 712 || z < -220 || z > -78) continue;
    if (kind >= 0) {
      if (kind === 18) { south = true; assert.equal(aB.getX(i), 190); }
      if (kind === 17) { north = true; assert.ok(Math.abs(aB.getY(i) - 342.16) < .01); }
      continue;
    }
    if (kind !== -1 && kind !== -5) continue;
    const p = [i, i+1, i+2].map(j => [position.getX(j), position.getY(j), position.getZ(j)]);
    const [[a,,b],[c,,d],[e,,f]] = p;
    const area = ((d-b)*(e-a) - (c-a)*(f-b))/2;
    assert.ok(area > -1e-6);
    if (kind === -5) yellow += area;
    else if (aA.getZ(i) < .2) white += area;
    else {
      const j = diagonals.findIndex(([u, v]) => Math.hypot(x-u, z-v) < 7);
      assert.ok(j >= 0, `unexpected hatch at ${x}, ${z}`);
      count[j] += area;
    }
    for (let m = 0; m <= 4; m++) for (let n = 0; n <= 4 - m; n++) {
      const [u, y, v] = p[0].map((q, j) => (q*m + p[1][j]*n + p[2][j]*(4-m-n))/4);
      assert.ok(Math.abs(y - W.groundAt(u, v) - .055) < .001);
      assert.ok(curb[Math.floor((v+220)*2)*288 + Math.floor((u-570)*2)] > 128);
    }
  }
  assert.ok(north && south);
  assert.ok(yellow > 54 && yellow < 58 && white > 86 && white < 93, `${yellow}, ${white}`);
  for (const area of count) assert.ok(area > 1.9 && area < 2.2);
});
