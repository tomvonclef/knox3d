import assert from 'node:assert/strict';
import test from 'node:test';
import { hostIntervals } from '../experiments/block-streaming/benchmark-host.mjs';
import { drive, normalRoute, stressRoute } from '../experiments/block-streaming/benchmark-route.js';

// Supply the same frame clock and page hooks as Chromium, without waiting.
async function run(route, seconds, step, missing = () => false, suspendAt, trace = false, stationary = false) {
  let now = -step;
  const moves = [], stops = [];
  const document = Object.assign(new EventTarget(), { querySelector: () => ({ hidden: true }) });
  const result = await drive({ route, seconds, trace, stationary, host: true }, {
    stopStreamTrace() { stops.push(now); },
    requestAnimationFrame(resolve) {
      now += step;
      if (now === suspendAt) for (const hidden of [true, false]) {
        document.hidden = hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      }
      resolve(now);
    },
    document,
    streamBench: {
      sample: () => ({ ...moves.at(-1), moveMs: 2, deferredVisible: now === 100 ? 1 : 0, bufferBytes: now === 100 ? 4 : 1, textureBytes: now === 100 ? 1 : 3, missingVisible: Number(missing(now)) }),
      move(x, z, height, time) { moves.push({ x, z, height, time }); },
      diagnostics: () => ({ total: now ? 2 : 1, events: now ? [{ now: 0 }, { now }] : [{ now }] }),
    },
  });
  return { moves, result, stops };
}

test('regular benchmark keeps its original route and excludes startup diagnostics', async () => {
  const { moves, result } = await run(normalRoute, 20, 50);
  assert.ok(moves.every(m => m.height === 160));
  assert.equal(moves.find(m => m.time === 14000).x, -696);
  assert.equal(result.jumpRecoveryMs.count, 0);
  assert.equal(result.stallsOver33ms, 400);
  assert.equal(result.stallsOver50ms, 0);
  assert.equal(result.stalls.length, 120);
  assert.equal(result.framesDeferred, 1);
  assert.equal(result.timeline[1].moveMs, 2);
  assert.equal(result.routeStartMs, 0);
  assert.equal(result.timeline[1].moveMs, result.stalls.find(s => s.elapsed === 1).lastMoveMs);
  assert.deepEqual(result.diagnostics, { total: 1, events: [{ now: 20000 }] });
});

test('stress reverses, zooms, jumps without interpolation, and separates recovery from travel', async () => {
  const { moves, result } = await run(stressRoute, 40, 25, t => t === 6000 || t === 6025 || t === 6050);
  assert.equal(moves.find(m => m.time === 2000).x, 704);
  assert.equal(moves.find(m => m.time === 4000).x, 128);
  assert.equal(moves.find(m => m.time === 4750).height, 65);
  assert.equal(moves.find(m => m.time === 5500).height, 240);
  assert.deepEqual(moves.filter(m => m.time === undefined).map(m => m.x), [-768, -384, -768, -384, 128]);
  assert.equal(result.jumpRecoveryMs.count, 4);
  assert.equal(result.jumpRecoveryMs.worst, 75);
  assert.equal(result.framesMissingJump, 2);
  assert.equal(result.framesMissingTravel, 1);
  assert.equal(result.framesMissingVisible, 3);
});

test('a jump that never settles does not mask later travel misses', async () => {
  const { result } = await run(stressRoute, 9, 100, t => t > 6000);
  assert.equal(result.jumpRecoveryMs.count, 0);
  assert.equal(result.incompleteJumps, 1);
  assert.equal(result.framesMissingJump, 20);
  assert.equal(result.framesMissingTravel, 10);
  assert.deepEqual(result.travelMisses, [{ elapsed: 8.1, x: -768, z: 82, height: 160, frames: 10 }]);
  assert.equal(result.stallsOver50ms, 90);
});

test('travel episodes stop at ready frames and keep a bounded history', async () => {
  const { result } = await run(normalRoute, 20, 25, t => t % 100 >= 50);
  assert.equal(result.travelMisses.length, 120);
  assert.ok(result.travelMisses.every(m => m.frames === 2));
  assert.equal(result.framesMissingTravel, 400);
});

test('a tab hidden and restored between callbacks invalidates the run', async () => {
  await assert.rejects(run(normalRoute, 1, 25, undefined, 500), /Lost visibility/);
});

test('opt-in tracing stops once on the first interval strictly over 50 ms', async () => {
  assert.deepEqual((await run(normalRoute, 1, 100)).stops, []);
  assert.deepEqual((await run(normalRoute, 1, 50, undefined, undefined, true)).stops, []);
  const { stops, result } = await run(normalRoute, 1, 100, undefined, undefined, true);
  assert.deepEqual(stops, [100]);
  assert.equal(result.stallsOver50ms, 10);
  performance.clearMarks('Knox3D first frame over 50 ms');
});

test('stationary control never moves and host samples include stalls beyond the detailed log', async () => {
  const { moves, result } = await run(normalRoute, 15, 100, undefined, undefined, false, true);
  assert.deepEqual(moves, []);
  assert.equal(result.peakTrackedBytes, 5);
  assert.equal(result.stalls.length, 120);
  const intervals = hostIntervals([
    { time: 100, idle: 0, total: 0, compressed: 4 },
    { time: 2100, idle: 3, total: 4, compressed: 10, gpuPercent: 35 },
    { time: 15100, idle: 3, total: 4, compressed: NaN, gpuPercent: null },
  ], 100, result.slowFrames);
  assert.deepEqual(intervals.map(i => i.stallsOver50ms), [20, 130]);
  assert.deepEqual(intervals.map(i => i.cpuPercent), [25, null]);
  assert.deepEqual(intervals.map(i => i.compressedBytes), [6, null]);
});
