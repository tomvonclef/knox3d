// Run with the local preview open: node experiments/block-streaming/benchmark.mjs [origin] --seconds=60 --mode=both
import { mkdir, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { drive, normalRoute, stressRoute } from './benchmark-route.js';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    seconds: { type: 'string', default: '60' }, mode: { type: 'string', default: 'both' },
    stress: { type: 'boolean', default: false }, 'no-adapt': { type: 'boolean', default: false },
    'no-predict': { type: 'boolean', default: false }, cold: { type: 'boolean', default: false },
  },
});
const seconds = Number(values.seconds);
if (!Number.isSafeInteger(seconds) || seconds < 1) throw new Error('Expected a positive integer for --seconds');
const modes = { glb: 'repeat', infinity: 'infinity&repeat', city: 'infinity' };
if (values.mode !== 'both' && !Object.hasOwn(modes, values.mode)) throw new Error('Choose both, glb, infinity or city');
const viewport = { width: 1280, height: 720 };
const route = values.stress ? stressRoute : normalRoute;

async function settle(page) {
  await page.waitForFunction(() => {
    const state = window.streamBench?.sample();
    return !document.querySelector('#problem').hidden || (state?.resident && !state.pending);
  }, null, { timeout: 60000 });
  // Allow GPU retirement and finer geometry pages to catch up at the starting camera.
  await page.waitForTimeout(1000);
  return page.evaluate(() => {
    const panel = document.querySelector('#problem');
    if (!panel.hidden) throw new Error(panel.innerText);
    return window.streamBench.sample();
  });
}

const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu'] });
try {
  await mkdir('out/block-benchmark', { recursive: true });
  for (const mode of values.mode === 'both' ? ['glb', 'infinity'] : [values.mode]) {
    const url = new URL('/experiments/block-streaming/', positionals[0] || 'http://localhost:5173');
    url.search = '?benchmark&' + modes[mode] + '&view=128,-256,160' + (values['no-predict'] ? '&noPredict' : '');
    if (values['no-adapt']) url.search += '&noAdapt';
    const page = await browser.newPage({ viewport });
    if (values.cold) {
      const session = await page.context().newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    }
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url.href);
    const before = await settle(page);
    const result = await page.evaluate(drive, { route, seconds });
    const after = await settle(page);
    await page.close();
    if (errors.length) throw new Error(errors.join('\n'));
    const bufferDeltaBytes = after.bufferBytes - before.bufferBytes;
    const report = { mode, stress: values.stress, cold: values.cold, url: url.href, seconds, viewport,
      route, chromium: browser.version(), before, after, bufferDeltaBytes, ...result };
    const file = `out/block-benchmark/${mode}-${Date.now()}.json`;
    await writeFile(file, JSON.stringify(report, null, 2) + '\n');
    console.log(mode, { stress: values.stress, cold: values.cold, fps: result.fps, frameMs: result.frameMs,
      stallsOver33ms: result.stallsOver33ms, stallsOver50ms: result.stallsOver50ms,
      framesMissingTravel: result.framesMissingTravel, framesMissingJump: result.framesMissingJump,
      jumpRecoveryMs: result.jumpRecoveryMs, incompleteJumps: result.incompleteJumps,
      framesMissingVisible: result.framesMissingVisible, loadMs: result.loadMs, peakBufferBytes: result.peakBufferBytes, bufferDeltaBytes, file });
  }
} finally {
  await browser.close();
}
