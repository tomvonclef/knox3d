import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { read } from '../../src/read-node.js';
import { loadWorld } from '../../src/world.js';
import { REACH, ROW, STEP } from './terrain-grid.js';

export function underlay(outAt) {
  const heights = new Int16Array(ROW * ROW);
  let i = 0;
  for (let z = -REACH; z <= REACH; z += STEP) for (let x = -REACH; x <= REACH; x += STEP) {
    // Every vertex of the 4 m survey is a corner or edge midpoint of
    // the 8 m triangles. Lower both ends below each midpoint so a coarse
    // face cannot cut through a road or bank when its block arrives.
    let low = Infinity;
    for (let dz = -4; dz <= 4; dz += 4) for (let dx = -4; dx <= 4; dx += 4) {
      low = Math.min(low, outAt(x + dx, z + dz));
    }
    // Keep the riverbed within the y = -5 projection used by footprint().
    heights[i++] = Math.round(Math.max(-5, low - .5) * 100);
  }
  return heights;
}

export async function prepareTerrain(outDir) {
  const { outAt } = await loadWorld(read);
  await writeFile(outDir + '/terrain.bin', underlay(outAt));
  // far.webp stores woods, roads and built ground in RGB at 4 m/pixel.
  // Tint the central printed map to the same daylight palette.
  const size = REACH / 2, pad = (2048 - size) / 2;
  const pixels = await sharp(await read('data/far.webp'))
    .extract({ left: pad, top: pad, width: size, height: size }).raw().toBuffer();
  for (let i = 0; i < pixels.length; i += 3) {
    const x = (i / 3 % size) * 4 + 2 - REACH, z = Math.floor(i / 3 / size) * 4 + 2 - REACH;
    if (Math.max(Math.abs(x), Math.abs(z)) < 1024) continue;
    const woods = pixels[i] / 255, road = pixels[i + 1] / 255, built = pixels[i + 2] / 255;
    const land = 100 + 43 * built - 36 * woods;
    const paving = land + (114 - land) * road, grass = (1 - built) * (1 - road);
    pixels.set(outAt(x, z) <= 0 ? [61, 86, 88] : [paving, paving + 10 * grass, paving - 38 * grass], i);
  }
  const city = await sharp(await read('data/mini.webp')).resize(512).linear(.56).png().toBuffer();
  await sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .composite([{ input: city }]).webp({ quality: 88 }).toFile(outDir + '/terrain.webp');
}
