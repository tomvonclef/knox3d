import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { BLOCKS } from '../tools/city/blocks.mjs';
import { exportArguments } from '../tools/city/build.mjs';
import { saveGlb } from '../tools/save-glb.mjs';

async function output(t) {
  const dir = await mkdtemp(join(tmpdir(), 'glb-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test('an interrupted upload keeps the previous block and a retry replaces it', async t => {
  const dir = await output(t);
  const target = join(dir, 'park.glb');
  await writeFile(target, 'previous');
  const save = saveGlb(dir, [{ name: 'park' }]);
  async function upload(source) {
    const req = Object.assign(Readable.from(source), { method: 'POST', url: '/?f=park.glb' });
    const res = { statusCode: 200, end() {} };
    await save(req, res);
    assert.deepEqual(await readdir(dir), ['park.glb']);
    return res.statusCode;
  }
  async function* interrupted() {
    yield Buffer.from('partial');
    throw new Error('interrupted');
  }
  t.mock.method(console, 'error', () => {});
  assert.equal(await upload(interrupted()), 500);
  assert.equal(await readFile(target, 'utf8'), 'previous');
  assert.equal(await upload(['complete']), 200);
  assert.equal(await readFile(target, 'utf8'), 'complete');
});

// Run the CLI in a child because it exits explicitly. Substitute only the browser and bake.
function runExport(status, ...args) {
  const browser = `
    export const ROOT = process.cwd();
    export function listen() { return []; }
    export function open() {
      globalThis.fetch = async () => new Response('disk full', { status: ${status} });
      const page = { goto(url) { console.log(url); }, waitForFunction() {}, evaluate(fn, opts) { return fn(opts); }, close() {} };
      return { b: { newPage: () => page }, url: 'http://localhost/', close() {} };
    }
  `;
  const bake = 'export function bakeTile(opts) { return { blob: new Blob(), rep: { opts } }; }';
  const setup = `
    import { registerHooks } from 'node:module';
    const modules = ${JSON.stringify({ './browser.mjs': browser, '/tools/bake.js': bake })};
    registerHooks({ resolve(id, context, next) {
      if (!Object.hasOwn(modules, id)) return next(id, context);
      return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(modules[id]) };
    } });
  `;
  return spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(setup),
    'tools/export.mjs', ...args], { cwd: new URL('../', import.meta.url), encoding: 'utf8' });
}

test('HTTP 500 names the failed job and makes the export command fail', async t => {
  const dir = await output(t);
  const result = runExport(500, 'park', '0,0,1,1', '--out', dir);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /park .*HTTP 500 disk full/);
  assert.deepEqual(await readdir(dir), []);
});

test('the exporter accepts a box with a negative west edge, before or after the options', async t => {
  const dir = await output(t), box = [-664, 500, -408, 756];
  const options = ['--density', '12', '--ground', '2048', '--marks', '--out', dir];
  for (const args of [['the-hill', box.join(), ...options], [...options, 'the-hill', box.join()]]) {
    const result = runExport(200, ...args);
    assert.equal(result.status, 0, result.stderr);
    const { opts } = JSON.parse(result.stdout.slice(result.stdout.indexOf('{')));
    assert.deepEqual([opts.name, opts.box, opts.density, opts.ground, opts.marks, opts.cars], ['the-hill', box, 12, 2048, true, false]);
  }
});

test('the exporter accepts the arguments the city build gives it for a western block', async t => {
  const dir = await output(t);
  const west = BLOCKS.find(b => b.box[0] < 0);
  const result = runExport(200, ...exportArguments(west), '--out', dir);
  assert.equal(result.status, 0, result.stderr);
  const { opts } = JSON.parse(result.stdout.slice(result.stdout.indexOf('{')));
  assert.deepEqual([opts.name, opts.box, opts.marks], [west.name, west.box, true]);
});

test('the exporter leaves out the marks it is asked to, and refuses those it does not know', async t => {
  const dir = await output(t), stadium = BLOCKS.find(({ blank }) => blank);
  const result = runExport(200, ...exportArguments(stadium), '--out', dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /&blank=neyland_pilot\n/);
  assert.doesNotMatch(runExport(200, 'x', '0,0,9,9', '--out', dir).stdout, /blank/);
  const refused = runExport(200, 'x', '0,0,9,9', '--blank', 'neyland_plot', '--out', dir);
  assert.equal(refused.status, 1);
  assert.match(refused.stdout, /neyland_plot blank/);
});
