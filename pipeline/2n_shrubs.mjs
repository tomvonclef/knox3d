// Writes src/pavedShrubs.js: shrubs around World's Fair Park and the west side whose roots land on paving or asphalt.
// shrubs() in src/park.js picks spots by the slope of the ground alone, and only the
// browser reads the painted ground maps. Run `node pipeline/2n_shrubs.mjs` after changing
// land.webp, land-overlay.webp, kind.webp or the terrain under a bank.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { roadIndex } from '../src/street.js';
import { shrubs } from '../src/park.js';

const M = 4096, T = 32, near = .4;   // meters of soft ground a root needs around it
const pixels = async name => {
  const { data, info } = await sharp(Buffer.from(await read(`data/${name}.webp`))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
/** True on grass or planting, `near` meters or more from its edge, and on rocks and bare ground. */
export async function rootable() {
  const land = (await pixels('land')).data, sheet = await pixels('land-overlay'), kind = (await pixels('kind')).data;
  // As joinLand() in src/groundMaps.js, which needs a canvas.
  for (let a = 0; a + T < sheet.height; a += T + 1) for (let b = 0; b < sheet.width; b += T) {
    const [i, j, , used] = sheet.data.subarray((a * sheet.width + b) * 4);
    if (used) for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
      const from = ((a + 1 + v) * sheet.width + b + u) * 4;
      if (sheet.data[from + 3]) land[((j * T + v) * M + i * T + u) * 4 + 2] = sheet.data[from + 2];
    }
  }
  return (x, z) => {
    const k = Math.floor((z + 1024) * 2) * M + Math.floor((x + 1024) * 2);
    const c = (Math.floor(z + 1024) * 2048 + Math.floor(x + 1024)) * 4, what = kind[c] > 128 ? kind[c + 1] % 16 : 0;
    return land[k * 4 + 2] - 128 > near * 127 / 3 || [3, 4, 9, 11].includes(what);
  };
}
export async function pavedShrubs() {
  const W = await loadWorld(read), soft = await rootable();
  return shrubs(W, roadIndex(W).edge, true, true).filter(([x, z]) => x < -60 && z < 380 && !soft(x, z));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const keys = [...new Set((await pavedShrubs()).map(([x, z]) => `${Math.round(x)},${Math.round(z)}`))].sort();
  await writeFile(new URL('../src/pavedShrubs.js', import.meta.url),
    `// Bank shrubs that would stand on paving, as rounded "x,z". Written by pipeline/2n_shrubs.mjs.\nexport const PAVED = new Set('${keys.join(' ')}'.split(' '));\n`);
  console.log(keys.length, 'shrubs on paving');
}
