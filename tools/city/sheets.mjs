// Texture sheet compression (ASTC/BC1), night/surface sheets, and live surface/road map packing.
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import sharp from 'sharp';
import { formats, liveMap, sheetName } from '../../src/blockTextures.js';
import { tableBytes } from '../../src/roadTable.js';
import { NUMBERS, SPOT, usesOwn } from '../../src/surfaceRows.js';
import { ktx2Blocks } from './check.mjs';
import { DARK, GLOSSY, swatches } from './palette.mjs';

const run = promisify(execFile);
const pack = promisify(gzip);

// Sheets are compressed for the GPU, with mipmaps made offline from the full size. ASTC comes straight from the encoder.
// BC1 goes through UASTC, the one route ktx offers.
const SIDE = 2048; // of the ordinary sheets. Laptops get them as exported, up to 4096
const NIGHT_SIDE = 1024; // of the pictures of what shines after dark
const SURFACE_SIDE = 1024; // of the sheets of roughness and metalness. Glass and walls differ by whole panes, so these stay small
const CREATE = ['create', '--assign-primaries', 'bt709', '--generate-mipmap', '--mipmap-filter', 'lanczos4'];
const GLOSSY_SHARE = .002; // the least of the sheet that has to be shiny

const within = side => ({ width: side, height: side, fit: 'inside', withoutEnlargement: true });

// linear: the picture holds measures, not colors
async function compress(input, stem, temp, ktx, uastcQuality, linear = false) {
  const create = [...CREATE, '--assign-tf', linear ? 'linear' : 'srgb'], kind = linear ? 'UNORM' : 'SRGB';
  const png = join(temp, 'sheet.png'), uastc = join(temp, 'sheet-uastc.ktx2');
  const { width, height } = await input.png({ compressionLevel: 1 }).toFile(png), size = [width, height];
  const packed = Object.fromEntries(formats.map(({ id }) => [id, join(temp, `sheet-${id}.ktx2`)]));
  await run(ktx, [...create, '--format', `ASTC_8x8_${kind}_BLOCK`, '--astc-quality', 'medium', ...(linear ? [] : ['--astc-perceptual']), png, packed.astc]);
  await run(ktx, [...create, '--format', `R8G8B8_${kind}`, '--encode', 'uastc', '--uastc-quality', String(uastcQuality), png, uastc]);
  await run(ktx, ['transcode', '--target', 'bc1', uastc, packed.bc1]);
  for (const format of formats) {
    const blocks = ktx2Blocks(new Uint8Array(await readFile(packed[format.id])), format, size, linear);
    await writeFile(sheetName(stem, format), await pack(blocks, { level: 9 }));
  }
  return size;
}

// What shines after dark: lit windows and signs. Returns its size and strength for the manifest, or nothing if it is all dark.
async function writeNight({ image, strength }, stem, temp, ktx) {
  const { channels } = await sharp(image).removeAlpha().stats();
  if (channels.every(({ max }) => max < DARK)) return {};
  const size = await compress(sharp(image).removeAlpha().resize(within(NIGHT_SIDE)), `${stem}-night`, temp, ktx, 0);
  return { night: size, nightStrength: strength };
}

// The same for the cells of the plain colors, each large enough to fill the encoder's blocks
export async function writeLights({ colors, strength }, stem, temp, ktx) {
  const cells = await swatches(colors).png().toBuffer(), { width, height } = await sharp(cells).metadata();
  return { night: await compress(sharp(cells).resize(width * 2, height * 2, { kernel: 'nearest' }), `${stem}-night`, temp, ktx, 0), nightStrength: strength };
}

// How rough and how metallic the sheet is, so that glass can shine beside brick. The exporter leaves occlusion near one, so it is
// set to one here. Sheets where nothing is glossy are left out: a game's own roughness does as well for them.
export async function isGlossy(surface) {
  const { data } = await sharp(surface).removeAlpha().extractChannel(1).raw().toBuffer({ resolveWithObject: true });
  let glossy = 0;
  for (const roughness of data) if (roughness < GLOSSY) glossy++;
  return glossy >= data.length * GLOSSY_SHARE;
}

async function writeSurface(image, stem, temp, ktx) {
  if (!await isGlossy(image)) return {};
  const input = sharp(image).removeAlpha().resize(within(SURFACE_SIDE)).linear([0, 1, 1], [255, 0, 0]);
  return { surface: await compress(input, `${stem}-surface`, temp, ktx, 1, true) };
}

export async function writeLive({ image, rows, roads }, stem, sheet) {
  if (roads) {
    const { data, ...sizes } = roads, bytes = Buffer.from(data, 'base64');
    if (bytes.length !== tableBytes(sizes)) throw new Error('Unexpected size of a table of road paint');
    await writeFile(liveMap(stem), await pack(bytes, { level: 9 }));
    return { live: sizes };
  }
  const { data, info: { width, height } } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (width * SPOT !== sheet.width || height * SPOT !== sheet.height) throw new Error('A map of surfaces must match its sheet');
  const numbers = Buffer.from(rows, 'base64'), count = numbers.length / 4 / NUMBERS, spots = new Uint8Array(width * height * 2);
  for (let i = 0; i < width * height; i++) {
    if (data[i * 3] + data[i * 3 + 1] * 256 > count) throw new Error('A map of surfaces names a row that is not there');
    spots[i * 2] = data[i * 3];
    spots[i * 2 + 1] = data[i * 3 + 1];
  }
  await writeFile(liveMap(stem), await pack(Buffer.concat([spots, numbers]), { level: 9 }));
  const values = new Float32Array(numbers.buffer.slice(numbers.byteOffset, numbers.byteOffset + numbers.length));
  return { live: { size: [width, height], rows: count, ...(usesOwn(values) && { own: true }) } };
}

// Returns the sizes that the manifest gives for the sheet
export async function writeSheets({ image, night, surface, live, landmark }, stem, temp, ktx) {
  const input = () => sharp(image).removeAlpha(), { width, height } = await sharp(image).metadata();
  const large = Math.max(width, height) > SIDE, smaller = input();
  if (large) smaller.resize(within(SIDE)).sharpen({ sigma: .6, m1: .4, m2: 1 });
  const sizes = {
    sheet: await compress(smaller, stem, temp, ktx, 1), ...(night && await writeNight(night, stem, temp, ktx)),
    ...(surface && await writeSurface(surface, stem, temp, ktx)), ...(live && await writeLive(live, stem, { width, height })),
  };
  if (landmark || !large) return sizes;
  return { ...sizes, full: await compress(input(), `${stem}-full`, temp, ktx, 0) };
}
