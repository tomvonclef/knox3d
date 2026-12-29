// With npm run dev:stream running, pass its origin and optionally --infinity.
import { chromium } from 'playwright';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshGPUInstancing } from '@gltf-transform/extensions';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import blocks from '../../tools/blocks.json' with { type: 'json' };

// Compare every plant by prototype and local transform, at glTF float precision.
const io = new NodeIO().registerExtensions([EXTMeshGPUInstancing]);
async function vegetation(file, preview = false) {
  const root = (await io.read(file)).getRoot(), meshes = root.listMeshes();
  const plants = [];
  for (const parent of root.listNodes().filter(n => n.getName() === 'trees')) {
    const trees = parent.listChildren().filter(n => n.getMesh());
    if (preview) assert.equal(new Set(trees.map(n => n.getMesh())).size, trees.length, `${file} repeats a tree mesh`);
    for (const node of trees) {
      const mesh = meshes.indexOf(node.getMesh());
      const batch = node.getExtension('EXT_mesh_gpu_instancing');
      if (batch) {
        assert.deepEqual(node.getTranslation(), [0, 0, 0]);
        assert.deepEqual(node.getRotation(), [0, 0, 0, 1]);
        assert.deepEqual(node.getScale(), [1, 1, 1]);
        const attrs = ['TRANSLATION', 'ROTATION', 'SCALE'].map(key => batch.getAttribute(key));
        for (let i = 0; i < attrs[0].getCount(); i++) plants.push([mesh, ...attrs.flatMap(a => a.getElement(i, []))]);
      } else {
        plants.push([mesh, ...node.getTranslation(), ...node.getRotation(), ...node.getScale()].map(Math.fround));
      }
    }
  }
  return plants.sort();
}
const infinity = process.argv.includes('--infinity');
if (!infinity) for (const { name } of blocks) {
  assert.deepEqual(await vegetation(`out/block-streaming/${name}.glb`, true), await vegetation(`scenes/${name}.glb`), name);
}

const origin = process.argv.slice(2).find(arg => arg !== '--infinity');
const url = new URL('/experiments/block-streaming/', origin || 'http://localhost:5173');
if (infinity) url.search = '?infinity';
const output = infinity ? 'out/block-check/infinity' : 'out/block-check';
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu'] });
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 720 } });
  const errors = [];
  page.on('pageerror', e => { console.error(e); errors.push(e.message); });
  page.on('console', m => { if (m.type() === 'error') { console.error(m.text()); errors.push(m.text()); } });
  let ranges = 0;
  page.on('response', r => { if (r.status() === 206 && r.url().endsWith('.mlod')) ranges++; });
  await mkdir(output, { recursive: true });
  await page.addInitScript(() => {
    // Count explicit GPU allocations and destruction without retaining resources.
    window.live = { Buffer: 0, Texture: 0 };
    window.live.bufferBytes = 0;
    // Lite retires removed meshes after submission, independently of frame rate.
    const done = GPUQueue.prototype.onSubmittedWorkDone;
    window.submitted = window.completed = 0;
    GPUQueue.prototype.onSubmittedWorkDone = function () {
      window.submitted++;
      return done.call(this).finally(() => window.completed++);
    };
    for (const kind of ['Buffer', 'Texture']) {
      const method = 'create' + kind, create = GPUDevice.prototype[method];
      GPUDevice.prototype[method] = function (...args) {
        const resource = create.apply(this, args), destroy = resource.destroy;
        window.live[kind]++;
        if (kind === 'Buffer') window.live.bufferBytes += resource.size;
        resource.destroy = function () {
          window.live[kind]--;
          if (kind === 'Buffer') window.live.bufferBytes -= resource.size;
          delete resource.destroy;
          return destroy.call(this);
        };
        return resource;
      };
    }
  });
  await page.goto(url.href);
  async function visit(id, name) {
    await page.getByRole('button', { name: id, exact: true }).click();
    await page.waitForFunction(id => !document.querySelector('#problem').hidden ||
      (document.querySelector('button[aria-current=true]')?.textContent === id &&
       document.querySelector('#stats').textContent.includes('· 0 loading') &&
       document.querySelector('button[aria-current=true]').dataset.state === 'ready'), id, { timeout: 60000 });
    assert.equal(await page.locator('#problem').isVisible(), false, await page.locator('#problem').innerText());
    if (infinity) await page.waitForFunction(() =>
      /^[1-9]\d*k triangles\n\d+ parts · [1-9]\d* pages/.test(document.querySelector('#location').textContent));
    // MeshLoD submits work every frame. Wait for work already queued at arrival.
    const submitted = await page.evaluate(() => window.submitted);
    await page.waitForFunction(mark => window.completed >= mark, submitted, { timeout: 15000 });
    const sample = await page.evaluate(() => ({
      ...window.live, objects: Number(document.querySelector('#location').textContent.match(/(\d+) (?:meshes|parts)/)[1]),
      stats: document.querySelector('#stats').textContent,
      ids: [...document.querySelectorAll('button[data-state=ready]')].map(b => b.textContent),
    }));
    console.log(name, sample);
    assert.ok(sample.objects > 0);
    if (!infinity) assert.ok(sample.ids.length <= 9);
    await page.screenshot({ path: output + '/' + name + '.png' });
    return sample;
  }
  await visit('b3', 'park');
  if (infinity) {
    assert.ok(ranges > 0);
    assert.equal(await page.locator('#grid button').count(), 61);
    await visit('e0d', 'stadium');
    await visit('c7b', 'river');
  }
  await page.waitForFunction(() => /\d+ FPS/.test(document.querySelector('#metrics b').textContent) &&
    document.querySelector('#metrics polyline').points.length &&
    [...document.querySelectorAll('#metrics dd')].every(el => Number.isFinite(parseFloat(el.textContent))));
  const start = await visit('c2', 'start');
  for (let i = 0; i < 2; i++) {
    const far = await visit(infinity ? 'x6' : 'd1', 'away' + i);
    assert.ok(!far.ids.includes('b2'));
    assert.ok(far.Buffer < start.Buffer && far.Texture < start.Texture && far.bufferBytes < start.bufferBytes);
    const back = await visit('c2', 'back' + i);
    assert.deepEqual(back.ids, start.ids);
    assert.equal(back.objects, start.objects);
    // A shared MeshLoD block can retain pages from the previous viewpoint.
    if (infinity) {
      assert.ok(back.Buffer <= start.Buffer * 1.05 && back.bufferBytes <= start.bufferBytes * 1.05);
    } else {
      assert.equal(back.Buffer, start.Buffer);
      assert.equal(back.bufferBytes, start.bufferBytes);
    }
    assert.equal(back.Texture, start.Texture);
  }
  await page.locator('#mode').click();
  await page.waitForURL(infinity ? '**/?infinity&repeat' : '**/?repeat');
  await visit('b3', 'repeat');
  await page.keyboard.down('a');
  await page.waitForFunction(() => {
    const match = document.querySelector('#location').textContent.match(/X (-?\d+)/);
    return match && Number(match[1]) < -600;
  });
  await page.keyboard.up('a');
  await page.waitForTimeout(350); // Let the final velocity sample expire.
  await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('· 0 loading'));
  assert.equal(await page.locator('button[aria-current=true]').textContent(), 'd3');
  assert.equal(await page.locator('button[aria-current=true]').getAttribute('data-state'), 'ready');
  assert.ok(await page.locator('button[data-state=ready]').count() <= 9);
  await page.screenshot({ path: output + '/repeat-west.png' });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
