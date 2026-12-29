// Run with the local preview open: node experiments/block-streaming/benchmark.mjs [origin] --seconds=60 --mode=both
import { mkdir, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    seconds: { type: 'string', default: '60' }, mode: { type: 'string', default: 'both' },
    'no-predict': { type: 'boolean', default: false },
  },
});
const seconds = Number(values.seconds);
if (!Number.isSafeInteger(seconds) || seconds < 1) throw new Error('Expected a positive integer for --seconds');
const modes = { glb: 'repeat', infinity: 'infinity&repeat', city: 'infinity' };
if (values.mode !== 'both' && !Object.hasOwn(modes, values.mode)) throw new Error('Choose both, glb, infinity or city');
const viewport = { width: 1280, height: 720 };
// [seconds, x, z] at height 160. Start at the center of c2 so the same nine
// blocks are needed even on the first visit, before retention takes effect.
const route = [[0, 128, -256], [2.5, 384, -512], [6.5, 384, 82], [11, -246, 82],
  [14, -696, 82], [17, -246, -110], [20, 128, -256]];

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

// Keep the camera clock in the browser so automation round trips cannot affect pacing.
async function drive({ route, seconds }) {
  const bench = window.streamBench, panel = document.querySelector('#problem');
  const frames = [], loads = [], stalls = [], timeline = [];
  const nextFrame = () => new Promise(requestAnimationFrame);
  const start = await nextFrame();
  let last = start, elapsed = 0, peakBufferBytes = 0, peakReservedBytes = 0, framesMissingVisible = 0;
  let lastRenderMs = bench.renderMs, lastMoveMs = 0;
  bench.onLoad = ms => loads.push(ms);
  while (elapsed < seconds) {
    const now = await nextFrame(), ms = Math.round((now - last) * 1000) / 1000;
    elapsed = (now - start) / 1000;
    last = now;
    const state = bench.sample();
    if (!panel.hidden || state.failed) throw new Error(panel.innerText || 'Block load failed');
    if (document.hidden || state.bufferBytes == null) throw new Error('Lost visibility or GPU buffer tracking');
    if (state.reservedBytes > state.budgetBytes) throw new Error('Exceeded streaming budget');
    if (state.missingVisible > 0) framesMissingVisible++;
    peakBufferBytes = Math.max(peakBufferBytes, state.bufferBytes);
    peakReservedBytes = Math.max(peakReservedBytes, state.reservedBytes ?? 0);
    frames.push(ms);
    const t = elapsed % route.at(-1)[0];
    const i = route.findIndex(([time]) => time > t);
    const [a, ax, az] = route[i - 1], [b, bx, bz] = route[i];
    const u = (t - a) / (b - a), x = ax + (bx - ax) * u, z = az + (bz - az) * u;
    // The long interval starts in the previous callback. Keep both CPU
    // render times so a delayed callback isn't mistaken for slow JS.
    if (ms > 50) stalls.push({
      elapsed, ms, x: state.x, z: state.z, pending: state.pending, missingVisible: state.missingVisible,
      lastRenderMs, lastMoveMs, renderMs: bench.renderMs,
    });
    lastRenderMs = bench.renderMs;
    if (elapsed >= timeline.length) timeline.push({ elapsed, ...state });
    const moving = performance.now();
    bench.move(x, z, 160, now);
    lastMoveMs = performance.now() - moving;
  }
  bench.onLoad = undefined;
  bench.move(route[0][1], route[0][2], 160);
  function summarize(samples) {
    samples.sort((a, b) => a - b);
    const percentile = p => samples[Math.ceil(samples.length * p) - 1] ?? null;
    return { count: samples.length, p50: percentile(.5), p95: percentile(.95), p99: percentile(.99), worst: percentile(1) };
  }
  return { fps: frames.length / elapsed, frameMs: summarize(frames), loadMs: summarize(loads),
    peakBufferBytes, peakReservedBytes, framesMissingVisible, stalls, timeline };
}

const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu'] });
try {
  await mkdir('out/block-benchmark', { recursive: true });
  for (const mode of values.mode === 'both' ? ['glb', 'infinity'] : [values.mode]) {
    const url = new URL('/experiments/block-streaming/', positionals[0] || 'http://localhost:5173');
    url.search = '?benchmark&' + modes[mode] + '&view=128,-256,160' + (values['no-predict'] ? '&noPredict' : '');
    const page = await browser.newPage({ viewport });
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
    const report = { mode, url: url.href, seconds, viewport, route, chromium: browser.version(), before, after, bufferDeltaBytes, ...result };
    const file = `out/block-benchmark/${mode}-${Date.now()}.json`;
    await writeFile(file, JSON.stringify(report, null, 2) + '\n');
    console.log(mode, { fps: result.fps, frameMs: result.frameMs, stallsOver50ms: result.stalls.length,
      framesMissingVisible: result.framesMissingVisible, loadMs: result.loadMs, peakBufferBytes: result.peakBufferBytes, bufferDeltaBytes, file });
  }
} finally {
  await browser.close();
}
