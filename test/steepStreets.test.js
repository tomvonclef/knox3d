import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

// Places where a drive or street may climb or drop more than 28% over 8 m. The
// survey is as steep at the last three. Each is [x, z].
const known = [
  // drives that run through or onto a building
  [418, 262], [277, 327], [427, 283], [293, 343], [451, -185], [442, -205], [463, -177], [465, -146], [718, -382], [775, -431],
  // where a tunnel begins: the road on the map runs on for a few meters below the bank
  [-241, -211], [-317, -222],
  // where a bridge begins
  [-4, -677], [599, -261], [-244, 64],
  // beside a wall or terrace
  [430, 84], [500, 28], [489, 39], [-775, 896], [-952, 328],
  [482, 959], [456, 903], [25, -536],
];

test('no street climbs a mound or drops into a pit', async () => {
  const W = await loadWorld(read), steep = [];
  for (const [p, , kind, name, bridge] of W.city.roads) {
    if (bridge || kind > 5) continue;
    const line = []; // a point every meter
    for (let i = 0, rest = 0; i + 3 < p.length; i += 2) {
      const [x, z, u, v] = p.slice(i, i + 4).map(q => q / 10), length = Math.hypot(u - x, v - z);
      for (; rest < length; rest++) line.push([x + (u - x) * rest / length, z + (v - z) * rest / length]);
      rest -= length;
    }
    for (let i = 8; i < line.length; i++) {
      const a = line[i - 8], b = line[i], [x, z] = line[i - 4];
      if (Math.max(...a.map(Math.abs), ...b.map(Math.abs)) > 1016) continue;
      const slope = Math.abs(W.groundAt(...a) - W.groundAt(...b)) / 8;
      if (slope > .28 && !known.some(([u, v]) => Math.hypot(x - u, z - v) < 25))
        steep.push(`${name || 'unnamed'} at (${Math.round(x)}, ${Math.round(z)}): ${Math.round(slope * 100)}%`);
    }
  }
  assert.deepEqual(steep, []);
});

test("First Creek's mouth is open water under both bridges", async () => {
  const W = await loadWorld(read);
  for (const [x, z] of [[670, 222], [674, 232], [676, 242], [680, 254], [684, 264]]) {
    assert.ok(W.ground[(Math.round(z / 4) * 4 + 1024) / 4 * 513 + (Math.round(x / 4) * 4 + 1024) / 4] < -2, `(${x}, ${z})`);
    assert.equal(W.cost0[W.cell(x, z)], 0);
  }
});

test('the ground still carries the ways up to bridges', async () => {
  const W = await loadWorld(read);
  // The survey counts these as deck too, but the bridge that is drawn starts farther on.
  for (const [x, z, height, what] of [[-856, -536, 32.4, 'ramp south of West 5th Avenue'], [-604, -320, 22.2, 'railway by Grand Avenue']])
    assert.ok(Math.abs(W.groundAt(x, z) - height) < .5, `${what}: ground at ${W.groundAt(x, z).toFixed(1)}, not ${height}`);
});
