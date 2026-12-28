import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { DRUM } from '../src/kaoDrum.js';
import { eleventhWalk } from '../src/eleventhPlan.js';
import { BANK, RAIL, around, KAO_TREES, PIERS, SIGN, STEPS, kaoGrounds, kaoGroundWalk, kaoShrubs, kaoTree } from '../src/kaoGrounds.js';
import { EAVE, LINK_TOP, kaoWalls, kaoWing } from '../src/kaoWalls.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';

const world = await loadWorld(read);
const at = (u, v) => [-374 + u * Math.cos(.425) + v * Math.sin(.425), 443 - u * Math.sin(.425) + v * Math.cos(.425)];

test('the drawn wings replace the building, its four terraces and the south strip', () => {
  assert.deepEqual(world.city.parts.filter(kaoWing).map(p => p[2]).sort(), [197, 197, 197, 197, 202, 386]);
  assert.ok(Math.abs(world.surfAt(...at(2, 34.8)) - LINK_TOP) < .1);
  // the stair tower is glass in the map data, not brick
  assert.equal(world.city.parts.find(p => p[4] === 625 && p[2] === 428)[3][0], 3);
  // the gable over the Middle Way entrance
  assert.ok(world.surfAt(...at(-29.5, -25.2)) > 43);
});

test('walls and grounds are finite, closed at the eaves and leave the stack balanced', () => {
  for (const draw of [kaoWalls, kaoGrounds]) {
    const g = new Geo();
    draw(g, world);
    assert.equal(g.st.length, 1);
    assert.ok(g.p.length && g.p.every(Number.isFinite) && g.n.every(Number.isFinite));
  }
  const g = new Geo();
  kaoWalls(g);
  let top = -99;
  for (let i = 1; i < g.p.length; i += 3) top = Math.max(top, g.p[i]);
  assert.ok(top >= EAVE && top < 41);
});

test('the sign stands between its piers and faces the crossing', () => {
  const bearing = ([x, z]) => (Math.atan2(x - DRUM.x, DRUM.z - z) * 180 / Math.PI + 360) % 360;
  const [a, b] = PIERS.map(bearing);
  assert.ok(a < SIGN.bearing - SIGN.half && b > SIGN.bearing + SIGN.half);
  assert.ok(Math.abs((a + b) / 2 - SIGN.bearing) < 1);
  assert.equal(SIGN.text, 'THE UNIVERSITY OF TENNESSEE');
});

test('planting stays clear of the walls, and old crowns inside the site are replaced', () => {
  const rings = world.city.parts.filter(p => p[4] === 625).map(p => p[0][0]);
  for (const [x, z, top, r] of KAO_TREES) {
    assert.ok(kaoTree(x, z), `${x}, ${z}`);
    assert.ok(top > world.groundAt(x, z) + 1.5 && r > 1);
    assert.ok(!rings.some(ring => within(ring, x, z)), `${x}, ${z}`);
  }
  for (const [x, z] of kaoShrubs(world)) assert.ok(!rings.some(ring => within(ring, x, z)), `${x}, ${z}`);
  assert.ok(kaoTree(-363.7, 418.1));
  assert.ok(!kaoTree(-341.4, 404.8));
});

test('the steps climb from the pavement to the landing', () => {
  const [[steps, landing], walls] = kaoGroundWalk(world);
  assert.equal(steps[1], STEPS.foot);
  assert.equal(steps[4], STEPS.top);
  assert.equal(landing[1], STEPS.top);
  assert.ok(Math.abs(world.groundAt(steps[0], steps[2]) - STEPS.foot) < .5);
  assert.ok(walls.length > BANK.length && walls.flat().every(Number.isFinite));
});

test('the lawn below the Dougherty terrace is level, without a mound', () => {
  for (const p of [[15.5, 38], [15.5, 44], [16, 50]]) assert.ok(Math.abs(world.groundAt(...at(...p)) - 11) < .3);
});

test('walk, surface and nav heights follow the terrace, low roofs and skybridge', () => {
  assert.ok(Math.abs(world.walkAt(...at(15.5, 38)) - world.groundAt(...at(15.5, 38))) < .3);
  assert.ok(Math.abs(world.surfAt(-343.19, 478.45) - 12.12) < .01);
  assert.equal(Math.round(world.surfAt(-398.6, 408) * 10), 136);
  for (const [x, z] of [[-382, 470], [-378, 470], [-374, 474], [-374, 478]]) assert.ok(world.cost0[world.cell(x, z)] > 0, `${x}, ${z}`);
});

test('every raised pad has a walk strip and the low roofs are fenced', () => {
  const [decks, walls] = kaoGroundWalk(world);
  for (const [u, v] of [[13.4, 50], [16.4, 36], [18, 58], [18, 72.5]]) {
    const [x, z] = at(u, v);
    assert.ok(decks.some(([ax, ay, az, bx, , bz, w]) => {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), t = ((x - ax) * dx + (z - az) * dz) / L;
      return ay === 12.12 && t >= 0 && t <= L && Math.abs((x - ax) * dz - (z - az) * dx) / L < w / 2;
    }), `${u}, ${v}`);
  }
  const crosses = ([ax, az, bx, bz], p, q) => {
    const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    return s([ax, az], [bx, bz], p) * s([ax, az], [bx, bz], q) < 0 && s(p, q, [ax, az]) * s(p, q, [bx, bz]) < 0;
  };
  for (const [p, q] of [[[-8, -46], [-8, -42]], [[18, 72.5], [18, 69]], [[19.5, 58], [23, 58]], [[17, -26.2], [17, -24.8]]])
    assert.ok(walls.some(w => crosses(w, at(...p), at(...q))), `${p} to ${q}`);
  // West of the guard rail the wall of the bridge's steps takes over.
  assert.ok(walls.some(w => crosses(w, [-432, 423.5], [-432, 426])));
  const steps = eleventhWalk(world)[1];
  for (const x of [-440, -436]) assert.ok(steps.some(w => crosses(w, [x, 423], [x, 427])), `${x}`);
  assert.ok(steps.some(w => Math.hypot(w[2] - RAIL[0][0], w[3] - RAIL[0][1]) < .5));
});

test('the export anchor of the sign lies on its own wall, clear of the drum center', () => {
  const [x, z] = around(SIGN.r, SIGN.bearing);
  assert.ok(x > -382 && x < -372 && z > 397 && z < 408);
});
