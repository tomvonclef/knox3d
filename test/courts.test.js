import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { centres, yaw } from '../src/courtGround.js';
import { ballCourts } from '../src/ballCourts.js';

const s = Math.sin(yaw), c = Math.cos(yaw);
const point = ([x, z], u, v) => [x + s * u + c * v, z + c * u - s * v];

test('each backboard matches the survey and each rim stands 10 ft over the pad', async () => {
  const W = await loadWorld(read);
  const boards = [[537.32, -503.75], [548.43, -480.01], [519.62, -494.78], [530.73, -471.04]];
  let G;
  ballCourts(W, g => { G = g; return {}; });
  for (const centre of centres) for (const d of [-1, 1]) {
    const [a, b] = point(centre, 13.1064 * d, 0), [u, v] = boards.shift();
    assert.ok(Math.hypot(a - u, b - v) < .02);
    const [x, z] = point(centre, 12.73 * d, 0), ground = W.groundAt(x, z);
    let top = 0;
    for (let i = 0; i < G.p.length; i += 3) {
      const r = Math.hypot(G.p[i] - x, G.p[i + 2] - z);
      if (r > .22 && r < .25) top = Math.max(top, G.p[i + 1]);
    }
    assert.ok(Math.abs(top - ground - 3.048) < .005);
  }
});

test('court centre lines and approaches follow the measured grade and remain walkable', async () => {
  const W = await loadWorld(read);
  for (const [index, centre] of centres.entries()) {
    for (let u = -14; u <= 14; u++) for (let v = -7; v <= 7; v++) {
      const p = point(centre, u, v);
      const plane = index ? 24.166 - .0059 * u + .0105 * v : 24.39 - .0013 * u + .0146 * v;
      assert.ok(Math.abs(W.groundAt(...p) - plane) < .12);
      assert.equal(W.walkAt(...p), W.groundAt(...p));
    }
  }
  // The steep bank immediately outside the south-east corner must remain.
  assert.ok(W.groundAt(560, -480) > 25.6);
  assert.ok(Math.abs(W.groundAt(582.83, -504.7) - 32.302) < .01);
});
