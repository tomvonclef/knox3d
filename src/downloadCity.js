// Fetches the converted city that Knox3D's releases hold, for a game that streams it. Runs in Node, and needs tar.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import { filesOf, LIVE_SHADERS } from './blockTextures.js';

const RELEASES = 'https://github.com/tomvonclef/knox3d/releases';
const BASE = 'city.tar', FULL = 'city-full-textures.tar', SURFACE = 'city-surface-textures.tar', LIVE = 'city-live-surfaces.tar';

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

function requiredFiles(manifest) {
  if (!Array.isArray(manifest?.tiles)) return [];
  const names = new Set();
  for (const tile of manifest.tiles) {
    const { base, full, surface, live } = filesOf(tile);
    for (const name of [...base, ...(manifest.full ? full : []), ...(manifest.surface ? surface : []), ...(manifest.live && live.length ? [...live, ...LIVE_SHADERS] : [])]) names.add(name);
  }
  return [...names];
}

function isSafeEntry(name) {
  return typeof name === 'string' && name.length > 0 && name !== '.' && name !== '..' && basename(name) === name
    && name !== 'manifest.json' && name !== 'manifest.json.new' && name !== 'manifest.json.prev';
}

async function missingFiles(dir, files) {
  const missing = [];
  await Promise.all(files.map(async name => {
    const ok = await stat(join(dir, name)).then(info => info.isFile(), () => false);
    if (!ok) missing.push(name);
  }));
  return missing;
}

async function readPriorManifest(manifestFile) {
  const text = await readFile(manifestFile, 'utf8').catch(() => '');
  if (!text) return { text: '', manifest: null };
  try {
    const parsed = JSON.parse(text);
    return { text, manifest: parsed && Array.isArray(parsed.tiles) ? parsed : null };
  } catch {
    return { text, manifest: null };
  }
}

async function readRecoveryFiles(file) {
  const text = await readFile(file, 'utf8').catch(() => '');
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed?.files) ? parsed.files.filter(isSafeEntry) : [];
  } catch {
    return [];
  }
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
// full adds the 4096-pixel textures, surface the sheets of roughness and metalness, and live what it takes to draw surfaces up close (surfacePlugin.js), where the city has them. If dir already has that city and all its files, nothing is fetched.
// Unrelated files and subdirectories in dir are preserved; only stale assets from the previous manifest are removed.
export async function downloadCity(commit, dir, { full = false, surface = false, live = false } = {}) {
  const from = `${RELEASES}/download/city-${commit}`, manifestFile = join(dir, 'manifest.json');
  const prevManifestFile = `${manifestFile}.prev`;
  const { archives, ...city } = await get(`${from}/city.json`, response => response.json()).catch(error => {
    throw error.missing ? new Error(`Knox3D has no converted city for ${commit}. Pick a version from ${RELEASES}`) : error;
  });
  if (city.source !== commit) throw new Error(`The city of ${commit} says that it is from ${city.source}`);
  const manifest = { ...city, full, ...(surface && { surface }), ...(live && { live }) }, text = `${JSON.stringify(manifest, null, 1)}\n`;
  const required = requiredFiles(manifest);
  const prior = await readPriorManifest(manifestFile);
  if (prior.text === text && !(await missingFiles(dir, required)).length) {
    await rm(prevManifestFile, { force: true });
    return manifest;
  }

  const temp = await mkdtemp(join(tmpdir(), 'knox3d-')), fresh = join(temp, 'city');
  try {
    await mkdir(fresh);
    // older cities have neither surface sheets nor live surfaces
    const has = kind => city.tiles?.some(tile => filesOf(tile)[kind].length), shiny = surface && has('surface'), drawn = live && has('live');
    for (const name of [BASE, ...(full ? [FULL] : []), ...(shiny ? [SURFACE] : []), ...(drawn ? [LIVE] : [])]) {
      if (!archives?.[name]) throw new Error(`City metadata for ${commit} is missing archive ${name}`);
      await unpack(`${from}/${name}`, archives[name], fresh);
    }
    const missingFromArchive = await missingFiles(fresh, required);
    if (missingFromArchive.length) throw new Error(`City archive for ${commit} is missing: ${missingFromArchive.join(', ')}`);
    const expected = new Set(required);
    const names = await readdir(fresh), next = new Set(names);
    const unexpected = names.filter(name => !expected.has(name) || !isSafeEntry(name));
    if (unexpected.length) throw new Error(`City archive for ${commit} has unexpected files: ${unexpected.join(', ')}`);
    const priorOwned = new Set([
      ...(prior.manifest ? requiredFiles(prior.manifest) : []),
      ...(await readRecoveryFiles(prevManifestFile)),
    ]);
    const existing = new Set(await readdir(dir).catch(() => []));
    const collisions = names.filter(name => existing.has(name) && !priorOwned.has(name));
    if (collisions.length) throw new Error(`Refusing to overwrite unowned files in ${dir}: ${collisions.join(', ')}`);
    const recoveryFiles = [...new Set([...priorOwned, ...names])].filter(isSafeEntry);
    // file by file, since dir may be a link, or on another disk. The manifest goes last: without it, the city isn't complete.
    await mkdir(dir, { recursive: true });
    if (recoveryFiles.length) {
      await writeFile(`${prevManifestFile}.new`, `${JSON.stringify({ files: recoveryFiles })}\n`);
      await rename(`${prevManifestFile}.new`, prevManifestFile);
    }
    await rm(manifestFile, { force: true });
    for (const old of priorOwned) {
      if (isSafeEntry(old) && !next.has(old)) await rm(join(dir, old), { force: true });
    }
    for (const name of names) await cp(join(fresh, name), join(dir, name));
    await writeFile(`${manifestFile}.new`, text);
    await rename(`${manifestFile}.new`, manifestFile);
    await rm(prevManifestFile, { force: true });
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  return manifest;
}
