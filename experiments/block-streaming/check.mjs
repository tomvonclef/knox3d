// With npm run dev:stream running, pass its origin and optionally --infinity.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshGPUInstancing } from '@gltf-transform/extensions';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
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
const scheduled = process.argv.includes('--scheduler');
const infinity = scheduled || process.argv.includes('--infinity');
const mode = scheduled ? 'infinity&scheduler&' : infinity ? 'infinity&' : '';
if (!infinity) for (const { name } of blocks) {
  assert.deepEqual(await vegetation(`out/block-streaming/${name}.glb`, true), await vegetation(`scenes/${name}.glb`), name);
}

const origin = process.argv.slice(2).find(arg => !arg.startsWith('--'));
const url = new URL('/experiments/block-streaming/', origin || 'http://localhost:5173');
if (infinity) url.search = '?' + mode.slice(0, -1);
const output = scheduled ? 'out/block-check/scheduler' : infinity ? 'out/block-check/infinity' : 'out/block-check';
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
    window.lastDrawChange = 0;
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
        const draw = resource.label === 'mesh-lod-draw-vertices';
        if (draw) window.lastDrawChange = performance.now();
        window.live[kind]++;
        if (kind === 'Buffer') window.live.bufferBytes += resource.size;
        resource.destroy = function () {
          if (draw) window.lastDrawChange = performance.now();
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
    // Refinement can temporarily retain both draw buffers during replacement.
    // Compare stable allocations, including retirement after the last resize.
    if (infinity) await page.waitForFunction(() => performance.now() - window.lastDrawChange >= 200);
    const submitted = await page.evaluate(() => window.submitted);
    await page.waitForFunction(mark => window.completed >= mark, submitted, { timeout: 15000 });
    const sample = await page.evaluate(() => ({
      ...window.live, objects: Number(document.querySelector('#location').textContent.match(/(\d+) (?:meshes|parts)/)[1]),
      stats: document.querySelector('#stats').textContent,
      ids: [...document.querySelectorAll('button[data-state=ready]')].map(b => b.textContent),
    }));
    console.log(name, sample);
    assert.ok(sample.objects > 0);
    if (infinity && id === 'b3') assert.match(await page.locator('#location').textContent(), /[1-9]\d* plants/);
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
  await page.waitForURL('**/?' + mode + 'repeat');
  await visit('b3', 'repeat');
  await page.keyboard.down('a');
  await page.waitForFunction(() => {
    const match = document.querySelector('#location').textContent.match(/X (-?\d+)/);
    return match && Number(match[1]) < -600;
  });
  await page.keyboard.up('a');
  await page.waitForTimeout(350); // Let the final velocity sample expire.
  await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('· 0 loading'));
  assert.equal(await page.locator('button[aria-current=true]').textContent(), 'a3');
  assert.equal(await page.locator('button[aria-current=true]').getAttribute('data-state'), 'ready');
  assert.ok(await page.locator('button[data-state=ready]').count() <= 9);
  await page.screenshot({ path: output + '/repeat-west.png' });
  await checkSharing(page, url, output);
  if (infinity) await checkWorld(page, url, output);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

// Keep one quadrant, restore all four, then evict the entire source.
async function checkSharing(page, url, output) {
  const file = infinity ? /\/a1-0\.(astc|bc1)\.gz\.bin/ : /\/a1-northwest-edge\.glb$/;
  let requests = 0;
  const count = request => { if (file.test(request.url())) requests++; };
  page.on('request', count);
  url.search = '?' + mode + 'benchmark&repeat&view=-512,-640,160';
  await page.goto(url.href);
  await page.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden }' });
  await page.waitForFunction(() => window.streamBench);
  async function move(x, z) {
    await page.evaluate(([x, z]) => {
      streamBench.move(x, z);
      return new Promise(requestAnimationFrame);
    }, [x, z]);
    await page.waitForFunction(() => !streamBench.sample().pending);
    const sample = await page.evaluate(() => streamBench.sample());
    assert.equal(sample.missingVisible, 0);
    assert.equal(sample.failed, 0);
    return sample;
  }
  async function corner(name) {
    const sample = await move(-512, -640);
    assert.equal(sample.resident, 4);
    await page.waitForTimeout(1000);
    const png = await page.screenshot({ path: output + '/' + name + '.png' });
    return sharp(png).removeAlpha().raw().toBuffer();
  }
  const a = await corner('corner');
  await move(-257, -385);
  const b = await corner('corner-return');
  assert.equal(requests, 1);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]);
  assert.ok(diff / a.length < .5, 'The corner changed after restoring its reflected copies');
  await move(0, -128);
  // Slow the shared download. Copies that waited for it must all report the wait.
  const delay = 200;
  if (scheduled) {
    await page.route('**/a1-*.mlod', async route => {
      await new Promise(resolve => setTimeout(resolve, delay));
      await route.continue();
    });
    await page.evaluate(() => {
      window.loads = [];
      streamBench.onLoad = ms => loads.push(ms);
    });
  }
  await move(-512, -640);
  assert.equal(requests, 2);
  if (scheduled) {
    const loads = await page.evaluate(() => window.loads);
    console.log('Shared loads', loads);
    assert.equal(loads.length, 4);
    assert.ok(Math.min(...loads) >= delay, 'A copy left out its wait for the shared download');
    // Detail pages can still be waiting. Let them through before the delay goes.
    await page.unrouteAll({ behavior: 'wait' });
  }
  page.off('request', count);
}

// Compare real rendered detail across distant copies. A quarter-metre pan
// must still move pixels even where adjacent float32 values are 1024 m apart.
async function checkWorld(page, url, output) {
  async function start(search) {
    url.search = '?' + mode + 'benchmark&' + search;
    await page.goto(url.href);
    await page.addStyleTag({ content: 'header, footer, .credit, #metrics { visibility: hidden }' });
    await page.waitForFunction(() => window.streamBench || !document.querySelector('#problem').hidden);
    assert.equal(await page.locator('#problem').isVisible(), false, await page.locator('#problem').innerText());
  }
  async function capture(name) {
    const png = await page.screenshot({ path: output + '/' + name + '.png' });
    return sharp(png).removeAlpha().raw().toBuffer();
  }
  // Exclude every detailed block, including the one under the camera.
  await start('budget=1&view=-246,82,160');
  await page.waitForFunction(() => document.querySelector('#stats').textContent.includes('Deferred in view'));
  assert.equal(await page.evaluate(() => streamBench.sample().resident), 0);
  const terrain = await capture('terrain');
  const colors = new Set();
  for (let i = 0; i < terrain.length; i += 3 * 37) colors.add(terrain.readUIntBE(i, 3));
  assert.ok(colors.size > 100, 'No textured terrain under the streaming window');

  await start('repeat&view=-246.125,82.375,160');
  async function pair(offset, name) {
    const x = offset - 246.125, z = 82.375 - offset;
    await page.evaluate(([x, z]) => streamBench.move(x, z), [x, z]);
    await page.waitForFunction(() => {
      const s = streamBench.sample();
      return !document.querySelector('#problem').hidden || (!streamBench.input && s.resident && !s.pending && !s.missingVisible);
    }, null, { timeout: 60000 });
    assert.equal(await page.locator('#problem').isVisible(), false, await page.locator('#problem').innerText());
    await page.waitForTimeout(1000); // Allow streaming refinements to settle.
    const a = await capture(name);
    await page.evaluate(([x, z]) => streamBench.move(x + .25, z), [x, z]);
    await page.waitForFunction(x => streamBench.sample().x === x, x + .25);
    const b = await capture(name + '-pan');
    return [a, b];
  }
  function difference(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
    return sum / a.length;
  }
  const [a, b] = await pair(0, 'local');
  const motion = difference(a, b);
  assert.ok(motion > 1, 'No visible local camera movement');
  for (const offset of [2 ** 33, -(2 ** 33)]) {
    const [c, d] = await pair(offset, 'remote-' + offset);
    const error = Math.max(difference(a, c), difference(b, d));
    console.log('Precision', { offset, motion, error });
    assert.ok(error < motion / 10, 'Distant copy lost sub-metre detail');
  }

  // Force one long task after the visual checks, outside measured routes.
  const previous = await page.evaluate(() => {
    const before = streamBench.sample().pacing.limitedFrames;
    requestAnimationFrame(() => {
      const end = performance.now() + 80;
      while (performance.now() < end) { /* hold the main thread */ }
    });
    return before;
  });
  await page.waitForFunction(before => streamBench.sample().pacing.limitedFrames > before &&
    streamBench.diagnostics().events.some(event => event.ms > 50), previous);
  await page.addStyleTag({ content: '#metrics { visibility: visible }' });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Save stalls/ }).click();
  const log = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  assert.ok(log.events.some(event => event.ms > 50 && event.renderMs >= 0 && event.bufferBytes > 0 && event.textureBytes > 0 && event.unknownTextures === 0));
}
