import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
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

test('HTTP 500 names the failed job and makes the export command fail', async t => {
  const dir = await output(t);
  // Run the CLI in a child because it exits explicitly. Substitute only the browser and bake.
  const browser = `
    export const ROOT = process.cwd();
    export function listen() { return []; }
    export function open() {
      globalThis.fetch = async () => new Response('disk full', { status: 500 });
      const page = { goto() {}, waitForFunction() {}, evaluate(fn, opts) { return fn(opts); }, close() {} };
      return { b: { newPage: () => page }, url: 'http://localhost/', close() {} };
    }
  `;
  const bake = 'export function bakeTile() { return { blob: new Blob(), rep: {} }; }';
  const setup = `
    import { registerHooks } from 'node:module';
    const modules = ${JSON.stringify({ './browser.mjs': browser, '/tools/bake.js': bake })};
    registerHooks({ resolve(id, context, next) {
      if (!Object.hasOwn(modules, id)) return next(id, context);
      return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(modules[id]) };
    } });
  `;
  const result = spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(setup),
    'tools/export.mjs', 'park', '0,0,1,1', '--out', dir], { cwd: new URL('../', import.meta.url), encoding: 'utf8' });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /park .*HTTP 500 disk full/);
  assert.deepEqual(await readdir(dir), []);
});
