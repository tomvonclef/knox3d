// Packs the converted blocks in out/city/blocks/ into out/city/release/, as src/downloadCity.js expects them.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formats, sheetName } from '../../src/blockTextures.js';
import { BLOCKS } from './blocks.mjs';

const OUT = fileURLToPath(new URL('../../out/city', import.meta.url)), FROM = join(OUT, 'blocks'), TO = join(OUT, 'release');

// The files that a block's row of the manifest names: those that every game needs, and the full-size textures
export function filesOf({ parts }) {
  const sheets = stem => formats.map(format => sheetName(stem, format));
  return {
    base: parts.flatMap(({ file, albedo, sheet, night }) => [file, ...(sheet ? sheets(albedo) : [albedo]), ...(night ? sheets(`${albedo}-night`) : [])]),
    full: parts.flatMap(({ albedo, full }) => (full ? sheets(`${albedo}-full`) : [])),
  };
}

export function collect(records) {
  const ids = BLOCKS.map(({ id }) => id), missing = ids.filter((_, i) => !records[i]);
  if (missing.length) throw new Error(`Not converted yet: ${missing.join(' ')}`);
  const sources = new Set(records.map(({ source }) => source));
  if (sources.size > 1) throw new Error(`Blocks from different versions: ${[...sources].join(', ')}`);
  return { version: 1, source: records[0].source, tiles: records.map(({ tile }) => tile) };
}

async function describe(path) {
  const sum = createHash('sha256');
  for await (const chunk of createReadStream(path)) sum.update(chunk);
  return { sha256: sum.digest('hex'), bytes: (await stat(path)).size };
}

async function pack() {
  const records = await Promise.all(BLOCKS.map(({ id }) => readFile(join(FROM, `${id}.json`), 'utf8').then(JSON.parse, () => null)));
  const manifest = collect(records), files = manifest.tiles.map(filesOf), archives = {};
  const named = new Set([...files.flatMap(({ base, full }) => [...base, ...full]), ...BLOCKS.map(({ id }) => `${id}.json`)]);
  const stray = (await readdir(FROM)).filter(name => !named.has(name));
  if (stray.length) throw new Error(`Not in any block: ${stray.join(' ')}`);
  await rm(TO, { recursive: true, force: true });
  await mkdir(TO, { recursive: true });
  for (const [kind, archive] of [['base', 'city.tar'], ['full', 'city-full-textures.tar']]) {
    // the same blocks always make the same archive
    execFileSync('tar', ['--sort=name', '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '-cf', join(TO, archive), '-C', FROM, ...files.flatMap(f => f[kind])]);
    archives[archive] = await describe(join(TO, archive));
  }
  await writeFile(join(TO, 'city.json'), `${JSON.stringify({ ...manifest, archives }, null, 1)}\n`);
  console.log(`Knox3D ${manifest.source}: ${records.length} blocks`, archives);
}

if (import.meta.main) await pack();
