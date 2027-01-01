// Packs the converted blocks in out/city/blocks/ into out/city/release/, as src/downloadCity.js expects them.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { filesOf, LIVE_SHADERS } from '../../src/blockTextures.js';
import { BLOCKS } from './blocks.mjs';

export { filesOf };

const OUT = fileURLToPath(new URL('../../out/city', import.meta.url)), FROM = join(OUT, 'blocks'), TO = join(OUT, 'release');

export function collect(records, inputs, shared) {
  const ids = BLOCKS.map(({ id }) => id), missing = ids.filter((_, i) => !records[i]);
  if (missing.length) throw new Error(`Not converted yet: ${missing.join(' ')}`);
  const sources = new Set(records.map(({ source }) => source));
  if (sources.size > 1) throw new Error(`Blocks from different versions: ${[...sources].join(', ')}`);
  const manifest = { version: 1, source: records[0].source, tiles: records.map(({ tile }) => tile) };
  for (const [i, { tile, reusedFrom, input }] of records.entries()) {
    if (tile.id !== ids[i]) throw new Error(`Wrong block for ${ids[i]}`);
    if (reusedFrom && (!input || inputs?.[tile.id] !== input)) throw new Error(`Unverified reuse of ${tile.id}`);
  }
  if (inputs && ids.every(id => inputs[id])) {
    if (shared) manifest.shared = shared; // plan.mjs compares it with the next commit's
    manifest.inputs = inputs;
    manifest.reusedFrom = Object.fromEntries(records.filter(r => r.reusedFrom).map(r => [r.tile.id, r.reusedFrom]));
  }
  return manifest;
}

async function describe(path) {
  const sum = createHash('sha256');
  for await (const chunk of createReadStream(path)) sum.update(chunk);
  return { sha256: sum.digest('hex'), bytes: (await stat(path)).size };
}

async function pack() {
  const records = await Promise.all(BLOCKS.map(({ id }) => readFile(join(FROM, `${id}.json`), 'utf8').then(JSON.parse, () => null)));
  const inputs = process.env.CITY_INPUTS && JSON.parse(process.env.CITY_INPUTS);
  const manifest = collect(records, inputs, process.env.CITY_SHARED), files = manifest.tiles.map(filesOf), archives = {};
  if (inputs && manifest.source !== process.env.GITHUB_SHA) throw new Error('Wrong city commit');
  const named = new Set([...files.flatMap(f => Object.values(f).flat()), ...BLOCKS.map(({ id }) => `${id}.json`), ...LIVE_SHADERS]);
  const stray = (await readdir(FROM)).filter(name => !named.has(name));
  if (stray.length) throw new Error(`Not in any block: ${stray.join(' ')}`);
  await rm(TO, { recursive: true, force: true });
  await mkdir(TO, { recursive: true });
  for (const [kind, archive] of [['base', 'city.tar'], ['full', 'city-full-textures.tar'], ['surface', 'city-surface-textures.tar'], ['live', 'city-live-surfaces.tar']]) {
    const wanted = files.flatMap(f => f[kind]);
    if (!wanted.length) continue;
    if (kind === 'live') wanted.push(...LIVE_SHADERS); // npm run city -- shaders
    // the same blocks always make the same archive
    execFileSync('tar', ['--sort=name', '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '-cf', join(TO, archive), '-C', FROM, ...wanted]);
    archives[archive] = await describe(join(TO, archive));
  }
  await writeFile(join(TO, 'city.json'), `${JSON.stringify({ ...manifest, archives }, null, 1)}\n`);
  console.log(`Knox3D ${manifest.source}: ${records.length} blocks`, archives);
}

if (import.meta.main) await pack();
