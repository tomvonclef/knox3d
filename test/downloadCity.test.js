import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { filesOf, LIVE_SHADERS } from '../src/blockTextures.js';
import { downloadCity } from '../src/downloadCity.js';

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function makeRelease(root, commit, tiles, { omitBase = [], omitFull = [] } = {}) {
  const stage = join(root, `stage-${commit}`);
  await mkdir(stage, { recursive: true });
  const baseFiles = [], fullFiles = [];
  for (const tile of tiles) {
    const { base, full } = filesOf(tile);
    for (const name of base) {
      if (omitBase.includes(name)) continue;
      baseFiles.push(name);
      await writeFile(join(stage, name), `${commit}:${name}`);
    }
    for (const name of full) {
      if (omitFull.includes(name)) continue;
      fullFiles.push(name);
      await writeFile(join(stage, name), `${commit}:full:${name}`);
    }
  }
  const baseTarPath = join(root, `${commit}-city.tar`);
  execFileSync('tar', ['-cf', baseTarPath, '-C', stage, ...baseFiles]);
  const baseTar = await readFile(baseTarPath);
  const archives = {
    'city.tar': { sha256: sha256(baseTar), bytes: baseTar.length },
  };
  const blobs = new Map([[`/download/city-${commit}/city.tar`, baseTar]]);
  if (fullFiles.length) {
    const fullTarPath = join(root, `${commit}-city-full-textures.tar`);
    execFileSync('tar', ['-cf', fullTarPath, '-C', stage, ...fullFiles]);
    const fullTar = await readFile(fullTarPath);
    archives['city-full-textures.tar'] = { sha256: sha256(fullTar), bytes: fullTar.length };
    blobs.set(`/download/city-${commit}/city-full-textures.tar`, fullTar);
  }
  for (const [kind, archive] of [['surface', 'city-surface-textures.tar'], ['live', 'city-live-surfaces.tar']]) {
    const files = tiles.flatMap(tile => filesOf(tile)[kind]);
    if (!files.length) continue;
    if (kind === 'live') files.push(...LIVE_SHADERS);
    for (const name of files) await writeFile(join(stage, name), `${commit}:${kind}:${name}`);
    const path = join(root, `${commit}-${archive}`);
    execFileSync('tar', ['-cf', path, '-C', stage, ...files]);
    const tar = await readFile(path);
    archives[archive] = { sha256: sha256(tar), bytes: tar.length };
    blobs.set(`/download/city-${commit}/${archive}`, tar);
  }
  const cityJson = Buffer.from(`${JSON.stringify({ version: 1, source: commit, tiles, archives }, null, 1)}\n`);
  blobs.set(`/download/city-${commit}/city.json`, cityJson);
  return blobs;
}

function tileFixture(id, { sheet = true, night = false, full = false, surface = false, live = false } = {}) {
  return {
    id,
    parts: [
      { file: `${id}-plain.mlod`, albedo: `${id}-plain.webp` },
      ...(sheet ? [{
        file: `${id}-sheet.mlod`,
        albedo: `${id}-sheet`,
        sheet: 2048,
        ...(night ? { night: 1024 } : {}),
        ...(full ? { full: 4096 } : {}),
        ...(surface ? { surface: 1024 } : {}),
        ...(live ? { live: { size: [512, 512], rows: 3 } } : {}),
      }] : []),
    ],
  };
}

async function withMockFetch(releases, fn) {
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async url => {
    const pathname = new URL(url).pathname.replace(/^\/tomvonclef\/knox3d\/releases/, '');
    requests.push(pathname);
    for (const blobs of releases) {
      if (blobs.has(pathname)) {
        return new Response(blobs.get(pathname), { status: 200 });
      }
    }
    return new Response('not found', { status: 404 });
  };
  try {
    return await fn(requests);
  } finally {
    globalThis.fetch = original;
  }
}

test('complete cache skips archive downloads; missing geometry or texture repairs the cache', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-cache-'));
  try {
    const commit = 'aaa1111';
    const tile = tileFixture('b3', { sheet: true, night: true, full: true });
    const release = await makeRelease(work, commit, [tile]);
    const dest = join(work, 'mesh');

    await withMockFetch([release], async requests => {
      // Fresh install with full textures
      await downloadCity(commit, dest, { full: true });
      assert.deepEqual(requests, [
        `/download/city-${commit}/city.json`,
        `/download/city-${commit}/city.tar`,
        `/download/city-${commit}/city-full-textures.tar`,
      ]);

      // Complete cache: only metadata is fetched
      requests.length = 0;
      await downloadCity(commit, dest, { full: true });
      assert.deepEqual(requests, [`/download/city-${commit}/city.json`]);

      // Missing geometry file triggers repair
      await rm(join(dest, 'b3-plain.mlod'));
      requests.length = 0;
      await downloadCity(commit, dest, { full: true });
      assert.ok(requests.includes(`/download/city-${commit}/city.tar`));
      assert.equal(await readFile(join(dest, 'b3-plain.mlod'), 'utf8'), `${commit}:b3-plain.mlod`);

      // Missing night texture triggers repair
      await rm(join(dest, 'b3-sheet-night.astc.gz.bin'));
      requests.length = 0;
      await downloadCity(commit, dest, { full: true });
      assert.ok(requests.includes(`/download/city-${commit}/city.tar`));
      assert.equal(await readFile(join(dest, 'b3-sheet-night.astc.gz.bin'), 'utf8'), `${commit}:b3-sheet-night.astc.gz.bin`);

      // Missing full texture triggers repair
      await rm(join(dest, 'b3-sheet-full.bc1.gz.bin'));
      requests.length = 0;
      await downloadCity(commit, dest, { full: true });
      assert.ok(requests.includes(`/download/city-${commit}/city-full-textures.tar`));
      assert.equal(await readFile(join(dest, 'b3-sheet-full.bc1.gz.bin'), 'utf8'), `${commit}:full:b3-sheet-full.bc1.gz.bin`);
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('incomplete archive fails clearly and never publishes manifest.json', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-missing-'));
  try {
    const commit = 'bad2222';
    const tile = tileFixture('c2', { sheet: true });
    const release = await makeRelease(work, commit, [tile], { omitBase: ['c2-sheet.bc1.gz.bin'] });
    const dest = join(work, 'mesh');

    await withMockFetch([release], async () => {
      await assert.rejects(
        () => downloadCity(commit, dest),
        /missing: c2-sheet\.bc1\.gz\.bin/,
      );
      await assert.rejects(() => readFile(join(dest, 'manifest.json'), 'utf8'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('preserves unrelated files and subdirectories across fresh, mixed, dedicated, linked and full-to-base installs', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-dir-'));
  try {
    const commit1 = 'c111111';
    const commit2 = 'c222222';
    const rel1 = await makeRelease(work, commit1, [tileFixture('a1', { sheet: true, full: true })]);
    const rel2 = await makeRelease(work, commit2, [tileFixture('b2', { sheet: true, full: true })]);

    await withMockFetch([rel1, rel2], async () => {
      // 1. Mixed destination with unrelated file and subdirectory
      const mixed = join(work, 'mixed');
      await mkdir(join(mixed, 'custom'), { recursive: true });
      await writeFile(join(mixed, 'other.txt'), 'keep me');
      await writeFile(join(mixed, 'custom', 'nested.txt'), 'keep nested');

      await downloadCity(commit1, mixed, { full: true });
      assert.equal(await readFile(join(mixed, 'other.txt'), 'utf8'), 'keep me');
      assert.equal(await readFile(join(mixed, 'custom', 'nested.txt'), 'utf8'), 'keep nested');
      assert.equal(await readFile(join(mixed, 'a1-sheet-full.astc.gz.bin'), 'utf8'), `${commit1}:full:a1-sheet-full.astc.gz.bin`);

      // Full-to-base change retires stale full sheets while preserving unrelated files
      await downloadCity(commit1, mixed, { full: false });
      const afterBase = new Set(await readdir(mixed));
      assert.ok(afterBase.has('other.txt'));
      assert.ok(afterBase.has('custom'));
      assert.ok(afterBase.has('manifest.json'));
      assert.ok(afterBase.has('a1-sheet.astc.gz.bin'));
      assert.ok(!afterBase.has('a1-sheet-full.astc.gz.bin'));
      assert.ok(!afterBase.has('a1-sheet-full.bc1.gz.bin'));

      // 2. Dedicated destination upgrades commit1 -> commit2 and retires commit1's blocks
      const dedicated = join(work, 'dedicated');
      await downloadCity(commit1, dedicated, { full: true });
      await downloadCity(commit2, dedicated, { full: false });
      const afterUpgrade = new Set(await readdir(dedicated));
      assert.ok(afterUpgrade.has('b2-plain.mlod'));
      assert.ok(!afterUpgrade.has('a1-plain.mlod'));
      assert.ok(!afterUpgrade.has('a1-sheet-full.astc.gz.bin'));

      // 3. Linked destination keeps symlink intact and preserves unrelated entries
      const target = join(work, 'real-target');
      const linkDir = join(work, 'mesh-link');
      await mkdir(target, { recursive: true });
      await writeFile(join(target, 'keep.txt'), 'still here');
      await symlink(target, linkDir);

      await downloadCity(commit1, linkDir, { full: true });
      assert.ok((await lstat(linkDir)).isSymbolicLink());
      assert.equal(await readFile(join(target, 'keep.txt'), 'utf8'), 'still here');
      assert.equal(await readFile(join(target, 'a1-sheet-full.bc1.gz.bin'), 'utf8'), `${commit1}:full:a1-sheet-full.bc1.gz.bin`);

      await downloadCity(commit2, linkDir, { full: false });
      assert.ok((await lstat(linkDir)).isSymbolicLink());
      const linkedEntries = new Set(await readdir(target));
      assert.ok(linkedEntries.has('keep.txt'));
      assert.ok(linkedEntries.has('b2-plain.mlod'));
      assert.ok(!linkedEntries.has('a1-plain.mlod'));
      assert.ok(!linkedEntries.has('a1-sheet-full.bc1.gz.bin'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('base-only install does not claim caller-provided full textures on later repair or refresh', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-full-owner-'));
  try {
    const commit1 = 'd111111';
    const commit2 = 'd222222';
    const rel1 = await makeRelease(work, commit1, [tileFixture('a1', { sheet: true, full: true })]);
    const rel2 = await makeRelease(work, commit2, [tileFixture('b2', { sheet: true, full: true })]);
    const dest = join(work, 'mesh');
    await mkdir(dest, { recursive: true });
    await writeFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'caller-owned');

    await withMockFetch([rel1, rel2], async () => {
      // Base-only install leaves the caller-provided full texture intact
      await downloadCity(commit1, dest, { full: false });
      assert.equal(await readFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'utf8'), 'caller-owned');

      // Repairing the base-only install still preserves the caller-provided full texture
      await rm(join(dest, 'a1-plain.mlod'));
      await downloadCity(commit1, dest, { full: false });
      assert.equal(await readFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'utf8'), 'caller-owned');

      // Upgrading from a base-only install to commit2 still preserves the caller-provided full texture
      await downloadCity(commit2, dest, { full: false });
      assert.equal(await readFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'utf8'), 'caller-owned');
      assert.ok(!(await readdir(dest)).includes('a1-plain.mlod'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('retry after interrupted refresh removes stale assets using recovery metadata', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-recover-'));
  try {
    const commit1 = 'e111111';
    const commit2 = 'e222222';
    const rel1 = await makeRelease(work, commit1, [tileFixture('a1', { sheet: true, full: true })]);
    const rel2 = await makeRelease(work, commit2, [tileFixture('b2', { sheet: true, full: true })]);
    const dest = join(work, 'mesh');

    await withMockFetch([rel1, rel2], async () => {
      await downloadCity(commit1, dest, { full: true });
      await writeFile(join(dest, 'unrelated.txt'), 'keep');

      // Simulate an interrupted refresh that persisted manifest.json.prev and removed manifest.json
      // before deleting commit1's assets.
      const prevManifest = JSON.parse(await readFile(join(dest, 'manifest.json'), 'utf8'));
      const owned = prevManifest.tiles.flatMap(tile => {
        const { base, full } = filesOf(tile);
        return [...base, ...full];
      });
      await writeFile(join(dest, 'manifest.json.prev'), `${JSON.stringify({ files: owned })}\n`);
      await rm(join(dest, 'manifest.json'));

      // Retry finishes commit2, removes commit1's stale geometry and full textures, and cleans up manifest.json.prev
      await downloadCity(commit2, dest, { full: false });
      const entries = new Set(await readdir(dest));
      assert.ok(entries.has('manifest.json'));
      assert.ok(entries.has('b2-plain.mlod'));
      assert.ok(entries.has('unrelated.txt'));
      assert.ok(!entries.has('manifest.json.prev'));
      assert.ok(!entries.has('a1-plain.mlod'));
      assert.ok(!entries.has('a1-sheet-full.astc.gz.bin'));
      assert.ok(!entries.has('a1-sheet-full.bc1.gz.bin'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('rejects archives containing unexpected files before touching destination', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-extra-'));
  try {
    const commit = 'f111111';
    const tile = tileFixture('c2', { sheet: true });
    const stage = join(work, 'stage');
    await mkdir(stage, { recursive: true });
    const { base } = filesOf(tile);
    for (const name of base) await writeFile(join(stage, name), `${commit}:${name}`);
    await writeFile(join(stage, 'other.txt'), 'malicious');
    const tarPath = join(work, 'city.tar');
    execFileSync('tar', ['-cf', tarPath, '-C', stage, ...base, 'other.txt']);
    const tarBytes = await readFile(tarPath);
    const blobs = new Map([
      [`/download/city-${commit}/city.tar`, tarBytes],
      [`/download/city-${commit}/city.json`, Buffer.from(`${JSON.stringify({
        version: 1,
        source: commit,
        tiles: [tile],
        archives: { 'city.tar': { sha256: sha256(tarBytes), bytes: tarBytes.length } },
      }, null, 1)}\n`)],
    ]);
    const dest = join(work, 'mesh');
    await mkdir(dest, { recursive: true });
    await writeFile(join(dest, 'other.txt'), 'caller-owned');

    await withMockFetch([blobs], async () => {
      await assert.rejects(
        () => downloadCity(commit, dest),
        /unexpected files: other\.txt/,
      );
      assert.equal(await readFile(join(dest, 'other.txt'), 'utf8'), 'caller-owned');
      assert.deepEqual(await readdir(dest), ['other.txt']);
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('rejects collisions with unowned files before journaling recovery metadata', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-collide-'));
  try {
    const commit = 'f222222';
    const rel = await makeRelease(work, commit, [tileFixture('a1', { sheet: true, full: true })]);
    const dest = join(work, 'mesh');
    await mkdir(dest, { recursive: true });
    await writeFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'caller-owned');

    await withMockFetch([rel], async () => {
      await downloadCity(commit, dest, { full: false });
      await assert.rejects(
        () => downloadCity(commit, dest, { full: true }),
        /unowned files.*a1-sheet-full\.bc1\.gz\.bin/,
      );
      assert.equal(await readFile(join(dest, 'a1-sheet-full.bc1.gz.bin'), 'utf8'), 'caller-owned');
      const entries = new Set(await readdir(dest));
      assert.ok(entries.has('manifest.json'));
      assert.ok(!entries.has('manifest.json.prev'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

for (const [kind, archiveName, file] of [['surface', 'city-surface-textures.tar', 'b3-sheet-surface.astc.gz.bin'], ['live', 'city-live-surfaces.tar', 'b3-sheet-live.gz.bin'], ['live', 'city-live-surfaces.tar', 'walls.wgsl']]) test(`${kind} files such as ${file} arrive only when asked for, and leave when no longer wanted`, async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-optional-'));
  try {
    const commit = `${kind}111`, dest = join(work, 'mesh');
    const release = await makeRelease(work, commit, [tileFixture('b3', { full: true, surface: true, live: true })]);
    const archive = `/download/city-${commit}/${archiveName}`;
    await withMockFetch([release], async requests => {
      const plain = await downloadCity(commit, dest, { full: true });
      assert.ok(!(kind in plain)); // the same manifest that games already hold
      assert.ok(!requests.includes(archive));
      assert.ok(!(await readdir(dest)).includes(file));

      await downloadCity(commit, dest, { full: true, [kind]: true });
      assert.ok(requests.includes(archive));
      assert.equal(await readFile(join(dest, file), 'utf8'), `${commit}:${kind}:${file}`);

      requests.length = 0;
      await downloadCity(commit, dest, { full: true, [kind]: true });
      assert.deepEqual(requests, [`/download/city-${commit}/city.json`]);

      await downloadCity(commit, dest, { full: true });
      assert.ok(!(await readdir(dest)).includes(file));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

test('a city from before there were surface sheets or live surfaces still installs when they are asked for', async () => {
  const work = await mkdtemp(join(tmpdir(), 'knox3d-dl-older-'));
  try {
    const commit = 'older11', dest = join(work, 'mesh');
    const release = await makeRelease(work, commit, [tileFixture('b3', { full: true })]);
    await withMockFetch([release], async requests => {
      await downloadCity(commit, dest, { full: true, surface: true, live: true });
      assert.ok(!requests.some(url => /surface|live/.test(url)));
      assert.ok((await readdir(dest)).includes('manifest.json'));
    });
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});
