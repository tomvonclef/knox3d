import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { Color } from 'three';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { fingerprint } from '../tools/city/fingerprint.js';
import { keys, reuse, sharedKey } from '../tools/city/plan.mjs';
import { collect, filesOf } from '../tools/city/pack.mjs';
import { scanQuery } from '../tools/city/scan.mjs';

const ids = BLOCKS.map(b => b.id);
const hashes = Object.fromEntries(ids.map(id => [id, 'original']));
const inputs = keys('shared', hashes);

test('shared inputs and unknown files invalidate all blocks', () => {
  const key = (path, blob) => sharedKey([blob + '\t' + path]);
  for (const path of ['src/common.js', 'src/land.js', 'src/market.js', 'src/stadium.js', 'public/data/city.dat', 'tools/bake.js', 'src/new.js']) {
    const a = keys(key(path, 'a'), hashes), b = keys(key(path, 'b'), hashes);
    assert.ok(ids.every(id => a[id] !== b[id]), path);
  }
  assert.equal(key('src/sterchi.js', 'a'), key('src/sterchi.js', 'b'));
  assert.throws(() => keys('shared', {}), /Missing fingerprint/);
});

test('the scan sees the marks that the exported blocks leave blank', () => {
  assert.equal(new URLSearchParams(scanQuery(BLOCKS)).get('blank'), 'neyland_pilot');
  assert.equal(new URLSearchParams(scanQuery([{ id: 'c2' }])).has('blank'), false);
});

test('fingerprint tracks attributes and ownership independently of random material IDs', async () => {
  const scan = (value, own, uuid, color, turn = 1) => fingerprint({
    byMat: new Map([[uuid, { kind: 'prop', own, mat: { uuid, color, userData: {}, onBeforeCompile() {} },
      frames: [{ elements: [turn, 0, 0] }], frame: [0], a: new Map([['position', [value, 2, 3]]]), size: new Map([['position', 3]]) }]]),
    water: [], pics: [], canopies: [], trees: [],
  });
  const red = new Color(1, 0, 0), bright = new Color(2, 0, 0);
  assert.equal(red.toJSON(), bright.toJSON());
  assert.notEqual(await scan(1, 'sign', 'a', red), await scan(1, 'sign', 'a', bright));
  const original = await scan(1, 'sign', 'a');
  assert.equal(await scan(1, 'sign', 'b'), original);
  assert.notEqual(await scan(1.01, 'sign', 'a'), original);
  assert.notEqual(await scan(1, 'roof_units', 'a'), original);
  assert.notEqual(await scan(1, 'sign', 'a', undefined, -1), original); // patterns follow the object that they are on
});

test('reuse matching blocks with their full textures and record the source commit', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'reuse-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const tiles = ids.map(id => ({ id, parts: [{ file: id + '-0.mlod', albedo: id + '-0', sheet: true, full: true }] }));
  const city = { source: 'old', inputs, tiles };
  const restore = (name, keys, prev = city) => reuse(prev, keys, 'new', dir, join(dir, name));
  assert.deepEqual(await restore('legacy', inputs, { tiles }), ids);
  await assert.rejects(restore('missing', inputs), /ENOENT/);
  for (const tile of tiles) {
    const { base, full } = filesOf(tile);
    for (const file of [...base, ...full]) await writeFile(join(dir, file), file);
  }
  assert.deepEqual(await restore('one', keys('shared', { ...hashes, c1: 'edited' })), ['c1']);
  assert.ok(!(await readdir(join(dir, 'one'))).some(name => name.startsWith('c1')));
  assert.deepEqual(await restore('all', inputs), []);
  const records = await Promise.all(ids.map(id => readFile(join(dir, 'all', id + '.json'), 'utf8').then(JSON.parse)));
  assert.throws(() => collect(records), /Unverified reuse/);
  assert.throws(() => collect(records, { ...inputs, b3: 'different' }), /Unverified reuse of b3/);
  const manifest = collect(records, inputs);
  assert.equal(manifest.source, 'new');
  assert.equal(manifest.reusedFrom.b3, 'old');
  assert.deepEqual(manifest.inputs, inputs);
  assert.ok(records.every(record => record.reusedFrom === 'old'));
  for (const file of filesOf(tiles[0]).full) assert.equal(await readFile(join(dir, 'all', file), 'utf8'), file);
});
