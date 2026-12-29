// With npm run dev:stream running, pass its origin as the first argument.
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
for (const { name } of blocks) {
  assert.deepEqual(await vegetation(`out/block-streaming/${name}.glb`, true), await vegetation(`scenes/${name}.glb`), name);
}

const url = new URL('/experiments/block-streaming/', process.argv[2] || 'http://localhost:5173');
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu'] });
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 720 } });
  const errors = [];
  page.on('pageerror', e => { console.error(e); errors.push(e.message); });
  page.on('console', m => { if (m.type() === 'error') { console.error(m.text()); errors.push(m.text()); } });
  await mkdir('out/block-check', { recursive: true });
  await page.addInitScript(() => {
    // Count explicit GPU allocations and destruction without retaining resources.
    window.live = { Buffer: 0, Texture: 0 };
    window.live.bufferBytes = 0;
    // Lite retires removed meshes after submission, independently of frame rate.
    const done = GPUQueue.prototype.onSubmittedWorkDone;
    window.fences = 0;
    GPUQueue.prototype.onSubmittedWorkDone = function () {
      window.fences++;
      return done.call(this).finally(() => window.fences--);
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
    await page.waitForFunction(() => window.fences === 0, null, { timeout: 15000 });
    const sample = await page.evaluate(() => ({
      ...window.live, meshes: parseInt(document.querySelector('#location').textContent),
      stats: document.querySelector('#stats').textContent,
      ids: [...document.querySelectorAll('button[data-state=ready]')].map(b => b.textContent),
    }));
    console.log(name, sample);
    assert.ok(sample.meshes > 0 && sample.ids.length <= 9);
    await page.screenshot({ path: 'out/block-check/' + name + '.png' });
    return sample;
  }
  await visit('b3', 'park');
  const start = await visit('c2', 'start');
  for (let i = 0; i < 2; i++) {
    const far = await visit('d1', 'away' + i);
    assert.ok(!far.ids.includes('b2'));
    assert.ok(far.Buffer < start.Buffer && far.Texture < start.Texture && far.bufferBytes < start.bufferBytes);
    const back = await visit('c2', 'back' + i);
    assert.deepEqual(back.ids, start.ids);
    assert.equal(back.meshes, start.meshes);
    assert.equal(back.Buffer, start.Buffer);
    assert.equal(back.bufferBytes, start.bufferBytes);
    assert.equal(back.Texture, start.Texture);
  }
  await page.locator('#mode').click();
  await page.waitForURL('**/?repeat');
  await visit('b3', 'repeat');
  await page.keyboard.down('a');
  await page.waitForFunction(() => {
    const match = document.querySelector('#location').textContent.match(/X (-?\d+)/);
    return match && Number(match[1]) < -600;
  });
  await page.keyboard.up('a');
  await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('· 0 loading'));
  assert.equal(await page.locator('button[aria-current=true]').textContent(), 'd3');
  assert.equal(await page.locator('button[aria-current=true]').getAttribute('data-state'), 'ready');
  assert.ok(await page.locator('button[data-state=ready]').count() <= 9);
  await page.screenshot({ path: 'out/block-check/repeat-west.png' });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
