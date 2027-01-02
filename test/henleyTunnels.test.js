import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { henleyTunnels, tunnelMouth } from '../src/henleyTunnels.js';
import { read } from '../src/read-node.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { drawnCity } from '../tools/holes.js';

const W = await loadWorld(read);
// The middle of each mouth and the way in, as x, z.
const MOUTHS = [[-319.8, -222.4, -.73, -.69], [-243.1, -213.9, -.81, -.58], [-382.4, -282.2, .73, .69], [-366.9, -302.2, .81, .58]];
// x, z and the median height of the 2016 survey within a meter.
const SURVEY = [
  [-313, -216, 20.07], [-300, -203.5, 21.07], [-281, -185.5, 22.83], [-239, -210.5, 21.27], [-226, -198.5, 22.54], [-390, -290.5, 21.76], [-373, -306, 22.75],
  [-307, -224, 27.07], [-290, -207, 26.75], [-270, -187, 26.14], [-228, -212, 29.28], [-212, -198, 28.02], [-364, -301, 29.73]
];
const ray = (from, way, far = 300) => { const r = new Raycaster(new Vector3(...from), new Vector3(...way).normalize(), 0, far); return things => r.intersectObjects(things)[0]; };

test('the ramps lie in their trenches and the streets above them', () => {
  for (const [x, z, y] of SURVEY) assert.ok(Math.abs(W.groundAt(x, z) - y) < .2, `${x}, ${z}: ${W.groundAt(x, z).toFixed(2)}, surveyed ${y}`);
  for (const [x, z, u, v] of MOUTHS) {
    const ramp = W.walkAt(x - u, z - v), street = W.walkAt(x + 1.5 * u, z + 1.5 * v);
    assert.ok(street - ramp > 6, `${x}, ${z}: ${ramp.toFixed(1)} and ${street.toFixed(1)}`);
  }
});

test('the drawn ground has the height that groundAt gives on both sides of the walls', async () => {
  const { ground } = await drawnCity();
  for (const [x, z, u, v] of MOUTHS) for (const d of [-6, -2, -.3, .3, 2, 6]) for (const side of [-4, 0, 4]) {
    const X = x + u * d - v * side, Z = z + v * d + u * side, hit = ray([X, 60, Z], [0, -1, 0])(ground);
    assert.ok(hit && Math.abs(hit.point.y - W.groundAt(X, Z)) < .01, `${X}, ${Z}`);
  }
});

test('each mouth opens into a closed tunnel, and the far end shows', () => {
  const g = new Geo(); henleyTunnels(W, g);
  const city = [new Mesh(g.done(), new MeshBasicMaterial())], back = [new Mesh(city[0].geometry, new MeshBasicMaterial({ side: 1 }))];
  let seams = 0;
  for (const [x, z, u, v] of MOUTHS) {
    const y = W.groundAt(x - u, z - v);
    for (const side of [-5, 0, 5]) for (const up of [.5, 2, 4]) for (const turn of [-.5, -.2, .2, .5]) for (const tip of [-.1, .05]) {
      const from = [x - .5 * u - v * side, y + up, z - .5 * v + u * side], look = ray(from, [u - v * turn, tip, v + u * turn]), front = look(city), behind = look(back);
      assert.ok(front && !(behind && behind.distance < front.distance - .001), `a hole at ${x}, ${z}`);
    }
    assert.ok(!ray([x - u, y + 2, z - v], [u, 0, v], 60)(city), `${x}, ${z} is blocked`);
    // The floor carries on from the ramp all the way across.
    for (const side of [-5, -3, -1, 1, 3, 5]) for (let d = -1; d < 3; d += .25) {
      const X = x + u * d - v * side, Z = z + v * d + u * side, hit = ray([X, y + 2, Z], [0, -1, 0])(city);
      if (hit && W.groundAt(X - u * .5, Z - v * .5) < y + 1) { assert.ok(Math.abs(hit.point.y - W.groundAt(X - u * .5, Z - v * .5)) < .12, `a step at ${X}, ${Z}`); seams++; }
    }
  }
  assert.ok(seams > 30, `${seams} places at the seams`);
});

test('nobody can walk into a mouth or off a wall', () => {
  const rows = henleyTunnels(W);
  for (const row of rows) assert.ok(FENCES.some(f => row.every((q, i) => Math.abs(f[i] - q) < .0051)), row.join());
  for (const [x, z] of MOUTHS) assert.ok(rows.some(([a, b, c, d]) => tunnelMouth((a + c) / 2, (b + d) / 2) && Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) < 3));
});
