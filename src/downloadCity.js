// Fetches the converted city that Knox3D's releases hold, for a game that streams it. Runs in Node, and needs tar.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';

const RELEASES = 'https://github.com/tomvonclef/knox3d/releases';
const BASE = 'city.tar', FULL = 'city-full-textures.tar';

async function get(url, use, waits = [1000, 5000, 15000]) {
  try {
    const response = await fetch(url);
    if (response.ok) return await use(response);
    throw Object.assign(new Error(`${url}: ${response.status}`), { missing: response.status === 404 });
  } catch (error) {
    if (error.missing || !waits.length) throw error;
    await new Promise(done => setTimeout(done, waits[0]));
    return get(url, use, waits.slice(1));
  }
}

// The Knox3D commit of the newest city made from main
export async function latestCity() {
  return (await get(`${RELEASES}/latest/download/city.json`, response => response.json())).source;
}

async function unpack(url, { sha256 }, into) {
  const archive = `${into}.tar`;
  await get(url, async ({ body }) => {
    const sum = createHash('sha256');
    const check = new Transform({ transform(chunk, _, next) { sum.update(chunk); next(null, chunk); } });
    await pipeline(Readable.fromWeb(body), check, createWriteStream(archive));
    if (sum.digest('hex') !== sha256) throw new Error(`${url} arrived damaged`);
  });
  await promisify(execFile)('tar', ['-xf', archive, '-C', into]);
  await rm(archive);
}

// Fills dir with the blocks of one Knox3D commit and a manifest.json that names their files, and returns the manifest.
// full adds the 4096-pixel building textures. If dir already has that city, nothing is fetched.
export async function downloadCity(commit, dir, { full = false } = {}) {
  const from = `${RELEASES}/download/city-${commit}`, manifestFile = join(dir, 'manifest.json');
  const { archives, ...city } = await get(`${from}/city.json`, response => response.json()).catch(error => {
    throw error.missing ? new Error(`Knox3D has no converted city for ${commit}. Pick a version from ${RELEASES}`) : error;
  });
  if (city.source !== commit) throw new Error(`The city of ${commit} says that it is from ${city.source}`);
  const manifest = { ...city, full }, text = `${JSON.stringify(manifest, null, 1)}\n`;
  if (await readFile(manifestFile, 'utf8').catch(() => '') === text) return manifest;

  const temp = await mkdtemp(join(tmpdir(), 'knox3d-')), fresh = join(temp, 'city');
  try {
    await mkdir(fresh);
    for (const name of full ? [BASE, FULL] : [BASE]) await unpack(`${from}/${name}`, archives[name], fresh);
    // file by file, since dir may be a link, or on another disk. The manifest goes last: without it, the city isn't complete.
    await mkdir(dir, { recursive: true });
    await rm(manifestFile, { force: true });
    const names = await readdir(fresh);
    for (const old of await readdir(dir)) if (!names.includes(old)) await rm(join(dir, old), { recursive: true });
    for (const name of names) await cp(join(fresh, name), join(dir, name));
    await writeFile(`${manifestFile}.new`, text);
    await rename(`${manifestFile}.new`, manifestFile);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  return manifest;
}
