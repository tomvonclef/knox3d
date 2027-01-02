import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { besideHill, hillEdges, hillRibbon, islandCount } from '../src/hillMedian.js';
import islands from '../src/summitMedian.json' with { type: 'json' };
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const kerb = await sharp(Buffer.from(await read('data/kerb.webp'))).greyscale().raw().toBuffer();
// meters inside the pavement, at most 3
const paved = (x, z) => (kerb[Math.floor((z + 1024) * 2) * 4096 + Math.floor((x + 1024) * 2)] - 128) * 3 / 127;

test('the seven islands stand clear of the pavement, with two lanes on either side', () => {
  assert.equal(islandCount, 7);
  for (const rows of islands) for (const [a, b, c, d] of rows.slice(4, -4)) {
    if (Math.hypot(a - c, b - d) > 2) assert.ok(paved((a + c) / 2, (b + d) / 2) < -.5, `${a}, ${b}`);
  }
  let halves = 0;
  for (const road of W.city.roads) {
    const moved = hillRibbon(road);
    if (moved === road) continue;
    halves++;
    const p = moved[0].map(v => v / 10);
    // the first and the last point stay on the junction
    for (let i = 2; i < p.length - 2; i += 2) {
      const dx = p[i] - p[i - 2], dz = p[i + 1] - p[i - 1], l = Math.hypot(dx, dz), edges = hillEdges(road, p[i], p[i + 1], dx / l, dz / l);
      if (edges) assert.ok(edges[1] - edges[0] > 6.5 && paved(p[i], p[i + 1]) > 1.5, `${p[i]}, ${p[i + 1]}`);
    }
  }
  assert.ok(halves >= 9, `${halves} roadways`);
});

test('posts keep to the outer sidewalks', () => {
  const [a, b, c, d, nx, nz] = islands[2][Math.floor(islands[2].length / 2)];
  assert.equal(besideHill((a + c) / 2, (b + d) / 2), false);
  assert.equal(besideHill((a + nx) / 2, (b + nz) / 2)?.[2] ?? false, false);
  const l = Math.hypot(nx - a, nz - b), out = besideHill(nx + (nx - a) / l * 2, nz + (nz - b) / l * 2);
  assert.ok(Math.abs(Math.hypot(out[0] - nx, out[1] - nz) - .9) < .2, out.join());
  assert.deepEqual(besideHill(500, 500), [500, 500]);
});
