import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { Color, Matrix4 } from 'three';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { fingerprint } from '../tools/city/fingerprint.js';
import { keys, mustRebuild, reuse, scanned, sharedKey, slowestFirst } from '../tools/city/plan.mjs';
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

test('every path in the incremental city scanned allowlist exists on disk', () => {
  assert.ok(scanned.size > 0);
  for (const path of scanned) {
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), `Missing scanned path: ${path}`);
  }
});

test('every block starts at once unless the latest release has the same shared inputs', () => {
  assert.equal(mustRebuild({ shared: 'a' }, 'a'), false);
  for (const city of [{ shared: 'b' }, { inputs }, {}, null, undefined]) assert.equal(mustRebuild(city, 'a'), true);
  assert.equal(mustRebuild({}, undefined), true);
});

test('the slowest blocks start first and none is lost', () => {
  const order = slowestFirst(ids);
  assert.deepEqual(order.slice(0, 3), ['c2', 'b0', 'a6']);
  assert.deepEqual(order.toSorted(), ids.toSorted());
  assert.deepEqual(slowestFirst(['c0a', 'b3', 'a6']), ['a6', 'b3', 'c0a']);
});

test('the scan sees the marks that the exported blocks leave blank', () => {
  assert.equal(new URLSearchParams(scanQuery(BLOCKS)).get('blank'), 'neyland_pilot');
  assert.equal(new URLSearchParams(scanQuery([{ id: 'c2' }])).has('blank'), false);
});

test('fingerprint tracks attributes and ownership independently of random material IDs', async () => {
  const scan = (value, own, uuid, color, turn = 0, code = '') => fingerprint({
    byMat: new Map([[uuid, { kind: 'prop', own, mat: { uuid, color, userData: {}, onBeforeCompile(shader) { shader.fragmentShader += code; } },
      frames: [{ matrix: new Matrix4().makeRotationY(turn) }], frame: [0], a: new Map([['position', [value, 2, 3]]]), size: new Map([['position', 3]]) }]]),
    water: [], pics: [], canopies: [], trees: [],
  });
  const red = new Color(1, 0, 0), bright = new Color(2, 0, 0);
  assert.equal(red.toJSON(), bright.toJSON());
  assert.notEqual(await scan(1, 'sign', 'a', red), await scan(1, 'sign', 'a', bright));
  const original = await scan(1, 'sign', 'a');
  assert.equal(await scan(1, 'sign', 'b'), original);
  assert.notEqual(await scan(1.01, 'sign', 'a'), original);
  assert.notEqual(await scan(1, 'roof_units', 'a'), original);
  assert.notEqual(await scan(1, 'sign', 'a', undefined, 1), original); // patterns follow the object that they are on
  assert.notEqual(await scan(1, 'sign', 'a', undefined, 0, 'light+=1.;'), original); // lamps are in the shader
});

test('fingerprint reads the shader code of a painted wall that bakes its own night picture', async t => {
  const before = globalThis.OffscreenCanvas;
  t.after(() => { if (before) globalThis.OffscreenCanvas = before; else delete globalThis.OffscreenCanvas; });
  globalThis.OffscreenCanvas = class { getContext() { return { drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(4) }) }; } };
  const scan = (code, bakeNight) => fingerprint({
    byMat: new Map(), water: [], canopies: [], trees: [],
    pics: [{ name: 'mural', geometry: { index: null, attributes: {}, drawRange: { start: 0, count: 3 } }, matrixWorld: new Matrix4(), userData: {},
      material: { side: 0, alphaTest: 0, userData: { bakeNight }, map: { image: { width: 1, height: 1 }, flipY: true }, onBeforeCompile(shader) { shader.fragmentShader += code; } } }],
  });
  assert.notEqual(await scan('lamp=1.;', true), await scan('lamp=2.;', true));
  assert.equal(await scan('lamp=1.;', false), await scan('lamp=2.;', false)); // the export only copies this picture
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
  assert.ok(!('shared' in manifest));
  assert.equal(collect(records, inputs, 'key').shared, 'key');
  assert.ok(records.every(record => record.reusedFrom === 'old'));
  for (const file of filesOf(tiles[0]).full) assert.equal(await readFile(join(dir, 'all', file), 'utf8'), file);
});
