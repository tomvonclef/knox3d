// [seconds, x, z] at height 160. Start at the center of c2 so the same nine
// blocks are needed even on the first visit, before retention takes effect.
export const normalRoute = [[0, 128, -256], [2.5, 384, -512], [6.5, 384, 82], [11, -246, 82],
  [14, -696, 82], [17, -246, -110], [20, 128, -256]];

// [seconds, x, z, height = 160]. Reverse at 288 m/s, zoom, then
// traverse both repeat seams. Equal times jump and hold for two seconds.
export const stressRoute = [
  [0, 128, -256], [2, 704, -256], [4, 128, -256],
  [4.75, 128, -256, 65], [5.5, 128, -256, 240], [6, 128, -256],
  [6, -768, 82], [8, -768, 82], [16, 768, 82],
  [16, -384, -512], [18, -384, -512], [20, 128, -256],
];

// Keep the camera clock in the browser so automation round trips cannot affect pacing.
export async function drive({ route, seconds, trace, stationary, host }, browser = window) {
  const bench = browser.streamBench, panel = browser.document.querySelector('#problem');
  const frames = [], loads = [], preparations = [], stalls = [], timeline = [], recoveries = [], travelMisses = [];
  const slowFrames = host ? [] : undefined;
  const nextFrame = () => new Promise(resolve => browser.requestAnimationFrame(resolve));
  // A hidden tab can suspend rAF until after it is visible again.
  let interrupted = browser.document.hidden;
  const interrupt = () => { interrupted = true; };
  browser.document.addEventListener('visibilitychange', interrupt, { once: true });
  const start = await nextFrame();
  const initialStalls = bench.diagnostics().total;
  let last = start, elapsed = 0, peakBufferBytes = 0, peakReservedBytes = 0;
  let peakTextureBytes = 0, peakTrackedBytes = 0, peakRetainedCopyBytes = 0, peakPendingRetirements = 0;
  let framesMissingTravel = 0, framesMissingJump = 0, stalled33 = 0, stalled50 = 0;
  let segment = 0, jumpedAt, jumps = 0, miss;
  let lastRenderMs = bench.renderMs, framesDeferred = 0;
  bench.onLoad = ms => loads.push(ms);
  bench.onPrepare = ms => preparations.push(ms);
  while (elapsed < seconds) {
    const now = await nextFrame(), ms = Math.round((now - last) * 1000) / 1000;
    elapsed = (now - start) / 1000;
    last = now;
    const state = bench.sample();
    if (state.deferredVisible) framesDeferred++;
    if (!panel.hidden || state.failed) throw new Error(panel.innerText || 'Block load failed');
    if (interrupted || browser.document.hidden || state.bufferBytes == null) throw new Error('Lost visibility or GPU buffer tracking');
    if (state.reservedBytes > state.budgetBytes) throw new Error('Exceeded streaming budget');
    // This sample belongs to the previous move. Only count a jump until
    // the destination is ready or the stationary hold ends.
    if (jumpedAt !== undefined) {
      miss = undefined;
      if (state.missingVisible) framesMissingJump++;
      else {
        recoveries.push(now - jumpedAt);
        jumpedAt = undefined;
      }
    } else if (state.missingVisible) {
      framesMissingTravel++;
      if (!miss && travelMisses.length < 120) {
        miss = { elapsed, x: state.x, z: state.z, height: state.height, frames: 0 };
        travelMisses.push(miss);
      }
      if (miss) miss.frames++;
    } else miss = undefined;
    peakBufferBytes = Math.max(peakBufferBytes, state.bufferBytes);
    if (state.textureBytes == null) peakTextureBytes = peakTrackedBytes = null;
    else if (peakTextureBytes !== null) {
      peakTextureBytes = Math.max(peakTextureBytes, state.textureBytes);
      peakTrackedBytes = Math.max(peakTrackedBytes, state.bufferBytes + state.textureBytes);
    }
    peakRetainedCopyBytes = Math.max(peakRetainedCopyBytes, state.retainedCopyBytes ?? 0);
    peakPendingRetirements = Math.max(peakPendingRetirements, state.pendingRetirements ?? 0);
    peakReservedBytes = Math.max(peakReservedBytes, state.reservedBytes ?? 0);
    frames.push(ms);
    // The long interval starts in the previous callback. Keep both CPU
    // render times so a delayed callback isn't mistaken for slow JS.
    if (ms > 50) {
      slowFrames?.push(elapsed);
      if (++stalled50 === 1 && trace) {
        performance.mark('Knox3D first frame over 50 ms');
        void browser.stopStreamTrace();
      }
    }
    if (ms > 33 && ++stalled33 <= 120) stalls.push({
      elapsed, ms, x: state.x, z: state.z, pending: state.pending, missingVisible: state.missingVisible, pacing: state.pacing,
      lastRenderMs, lastMoveMs: state.moveMs, renderMs: bench.renderMs,
    });
    lastRenderMs = bench.renderMs;
    if (elapsed >= timeline.length) timeline.push({ elapsed, ...state });
    if (elapsed >= seconds) break;
    if (stationary) continue;
    const t = elapsed % route.at(-1)[0];
    const i = route.findIndex(([time]) => time > t);
    const [a, ax, az, ah = 160] = route[i - 1], [b, bx, bz, bh = 160] = route[i];
    const jump = i !== segment && a === route[i - 2]?.[0];
    if (i !== segment) jumpedAt = jump ? now : undefined;
    if (jump) jumps++;
    segment = i;
    const u = (t - a) / (b - a);
    bench.move(ax + (bx - ax) * u, az + (bz - az) * u, ah + (bh - ah) * u, jump ? undefined : now);
  }
  browser.document.removeEventListener('visibilitychange', interrupt);
  bench.onLoad = undefined;
  bench.onPrepare = undefined;
  const diagnostics = bench.diagnostics();
  diagnostics.total -= initialStalls;
  diagnostics.events = diagnostics.events.filter(event => event.now > start);
  if (!stationary) bench.move(route[0][1], route[0][2], 160);
  function summarize(samples) {
    samples.sort((a, b) => a - b);
    const percentile = p => samples[Math.ceil(samples.length * p) - 1] ?? null;
    return { count: samples.length, p50: percentile(.5), p95: percentile(.95), p99: percentile(.99), worst: percentile(1) };
  }
  return { routeStartMs: start, fps: frames.length / elapsed, frameMs: summarize(frames), loadMs: summarize(loads),
    sourceMs: summarize(preparations), framesDeferred, jumpRecoveryMs: summarize(recoveries), incompleteJumps: jumps - recoveries.length,
    travelMisses, framesMissingTravel, framesMissingJump, framesMissingVisible: framesMissingTravel + framesMissingJump,
    stallsOver33ms: stalled33, stallsOver50ms: stalled50, diagnostics,
    peakBufferBytes, peakTextureBytes, peakTrackedBytes, peakRetainedCopyBytes, peakPendingRetirements,
    peakReservedBytes, stalls, slowFrames, timeline };
}
