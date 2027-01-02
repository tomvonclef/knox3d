import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from 'three';
import { FRONTS, buildMarket } from '../src/market.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 100 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }) }) };

// Rails, tables and chairs end below 1.25 m. Anything broad from there to 1.95 m is a roof too low to walk under.
test('nothing broad hangs at head height in front of the Market Square buildings', async () => {
  const W = await loadWorld(read), scene = new Scene();
  buildMarket(W, scene, { shadow: 0 });
  const low = [];
  let roofs = 0;
  for (const mesh of scene.children) {
    if (mesh.isInstancedMesh) continue;
    const p = mesh.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 9) {
      const ax = p[i + 3] - p[i], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], bz = p[i + 8] - p[i + 2];
      if (Math.abs(ax * bz - az * bx) < .4) continue; // under 0.2 square meters seen from above
      const [x, y, z] = [0, 1, 2].map(k => (p[i + k] + p[i + 3 + k] + p[i + 6 + k]) / 3);
      const front = FRONTS.find(s => {
        const u = (x - s.m[0]) * s.dx + (z - s.m[1]) * s.dz, v = (z - s.m[1]) * s.dx - (x - s.m[0]) * s.dz;
        return Math.abs(u) < s.L / 2 && v > .5 && v < 4;
      });
      if (!front) continue;
      const room = y - W.walkAt(x, z);
      if (room >= 1.95 && room < 4) roofs++;
      if (room > 1.25 && room < 1.95) low.push(`${x.toFixed(1)}, ${z.toFixed(1)}: ${room.toFixed(2)} m`);
    }
  }
  assert.ok(roofs > 100, `only ${roofs} awning faces found`);
  assert.deepEqual(low, []);
});
