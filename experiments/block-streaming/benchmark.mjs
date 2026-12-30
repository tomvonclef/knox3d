// Run with the local preview open: node experiments/block-streaming/benchmark.mjs [origin] --seconds=60 --mode=both
import { mkdir, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { drive, normalRoute, stressRoute } from './benchmark-route.js';
import { hostIntervals, monitorHost } from './benchmark-host.mjs';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    seconds: { type: 'string', default: '60' }, mode: { type: 'string', default: 'both' },
    stress: { type: 'boolean', default: false }, 'no-adapt': { type: 'boolean', default: false },
    'no-predict': { type: 'boolean', default: false }, cold: { type: 'boolean', default: false },
    trace: { type: 'boolean', default: false }, 'cpu-rate': { type: 'string', default: '1' },
    'latency-ms': { type: 'string', default: '0' }, budget: { type: 'string' },
    stationary: { type: 'boolean', default: false }, host: { type: 'boolean' }, profile: { type: 'boolean' },
  },
});
const seconds = Number(values.seconds);
if (values.stationary && values.stress) throw new Error('Choose a stationary or stress run');
const cpuRate = Number(values['cpu-rate']);
const latency = Number(values['latency-ms']);
const budget = Number(values.budget ?? 512);
if (!Number.isFinite(latency) || latency < 0) throw new Error('Expected non-negative latency in milliseconds');
if (!Number.isSafeInteger(budget) || budget < 1 || budget > 8192) throw new Error('Expected a budget of 1 to 8192 MiB');
if (!Number.isFinite(cpuRate) || cpuRate < 1) throw new Error('Expected a CPU slowdown factor of at least 1');
if (!Number.isSafeInteger(seconds) || seconds < 1) throw new Error('Expected a positive integer for --seconds');
const modes = { glb: 'repeat', infinity: 'infinity&repeat', scheduler: 'infinity&scheduler&repeat', city: 'infinity' };
if (values.mode !== 'both' && !Object.hasOwn(modes, values.mode)) throw new Error('Choose both, glb, infinity, scheduler or city');
const viewport = { width: 1280, height: 720 };
const route = values.stress ? stressRoute : normalRoute;

// Keep a rolling browser-wide trace. Stop at the first hitch but leave
// the compressed stream in Chromium until the timed route has finished.
async function startTrace(browser, page) {
  const session = await browser.newBrowserCDPSession();
  const complete = new Promise(resolve => session.once('Tracing.tracingComplete', resolve));
  let ending;
  const stop = () => ending ??= session.send('Tracing.end');
  await page.exposeFunction('stopStreamTrace', stop);
  await session.send('Tracing.start', {
    transferMode: 'ReturnAsStream', streamCompression: 'gzip',
    traceConfig: {
      recordMode: 'recordContinuously', traceBufferSizeInKb: 32768,
      includedCategories: ['toplevel', 'devtools.timeline', 'blink.user_timing', 'v8', 'disabled-by-default-v8.gc',
        'gpu', 'viz', 'dawn', 'blink_gc'],
    },
  });
  return async file => {
    await stop();
    const { stream: handle, dataLossOccurred } = await complete;
    const chunks = [];
    for (;;) {
      const { data, base64Encoded, eof } = await session.send('IO.read', { handle });
      chunks.push(Buffer.from(data, base64Encoded ? 'base64' : 'utf8'));
      if (eof) break;
    }
    await session.send('IO.close', { handle });
    await session.detach();
    await writeFile(file, Buffer.concat(chunks));
    return { file, dataLossOccurred };
  };
}

async function settle(page) {
  await page.waitForFunction(() => {
    const state = window.streamBench?.sample();
    return !document.querySelector('#problem').hidden ||
      (state && !window.streamBench.input && !state.pending && (state.resident || state.deferredVisible));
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
    if (mode !== 'glb') url.search += '&budget=' + budget;
    const page = await browser.newPage({ viewport });
    const session = (values.cold || latency || cpuRate > 1 || values.profile) && await page.context().newCDPSession(page);
    if (values.cold || latency) await session.send('Network.enable');
    if (values.cold) await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url.href);
    const before = await settle(page);
    if (latency) await session.send('Network.emulateNetworkConditions', {
      offline: false, latency, downloadThroughput: -1, uploadThroughput: -1,
    });
    const timeOriginMs = await page.evaluate(() => performance.timeOrigin);
    if (cpuRate > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    const saveTrace = values.trace && await startTrace(browser, page);
    if (values.profile) {
      await session.send('Profiler.enable');
      await session.send('Profiler.setSamplingInterval', { interval: 500 });
      await session.send('Profiler.start');
    }
    const stop = values.host && await monitorHost();
    let result, samples;
    try {
      result = await page.evaluate(drive, { route, seconds, trace: values.trace, stationary: values.stationary, host: values.host });
    } finally {
      if (stop) samples = await stop();
    }
    if (samples) result.host = hostIntervals(samples, timeOriginMs + result.routeStartMs, result.slowFrames);
    if (cpuRate > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const base = `out/block-benchmark/${mode}-${Date.now()}`;
    if (values.profile) {
      result.profile = base + '.cpuprofile';
      await writeFile(result.profile, JSON.stringify((await session.send('Profiler.stop')).profile));
    }
    if (saveTrace) result.trace = await saveTrace(base + '.trace.json.gz');
    const after = await settle(page);
    await page.close();
    if (errors.length) throw new Error(errors.join('\n'));
    const bufferDeltaBytes = after.bufferBytes - before.bufferBytes;
    const textureDeltaBytes = after.textureBytes == null || before.textureBytes == null ? null : after.textureBytes - before.textureBytes;
    const report = { mode, stress: values.stress, cold: values.cold, cpuRate, latency, timeOriginMs, url: url.href, seconds, viewport,
      stationary: values.stationary, route, chromium: browser.version(), before, after, bufferDeltaBytes, textureDeltaBytes, ...result };
    const file = base + '.json';
    await writeFile(file, JSON.stringify(report, null, 2) + '\n');
    console.log(mode, { stress: values.stress, cold: values.cold, cpuRate, trace: result.trace ?? false, fps: result.fps, frameMs: result.frameMs,
      stallsOver33ms: result.stallsOver33ms, stallsOver50ms: result.stallsOver50ms,
      framesMissingTravel: result.framesMissingTravel, framesMissingJump: result.framesMissingJump,
      jumpRecoveryMs: result.jumpRecoveryMs, incompleteJumps: result.incompleteJumps,
      framesMissingVisible: result.framesMissingVisible, framesDeferred: result.framesDeferred, sourceMs: result.sourceMs, loadMs: result.loadMs, peakBufferBytes: result.peakBufferBytes,
      peakTrackedBytes: result.peakTrackedBytes, bufferDeltaBytes, textureDeltaBytes, file });
  }
} finally {
  await browser.close();
}
