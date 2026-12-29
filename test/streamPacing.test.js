import assert from 'node:assert/strict';
import test from 'node:test';
import { MiB } from '../experiments/block-streaming/budget.js';
import { cityIndex } from '../experiments/block-streaming/city.js';
import { createPacing } from '../experiments/block-streaming/pacing.js';
import { blockWindow, footprint, forecast } from '../experiments/block-streaming/window.js';

const city = cityIndex(['west', 'center', 'east'].map((id, i) => ({
  id, box: [128 * i, 0, 128 * i + 128, 128], gpuBytes: 1,
})));

test('slow frames limit texture writes in order, including oversized mip chains', async () => {
  const pacing = createPacing(), { signal } = new AbortController();
  await pacing.upload(3 * MiB, signal);
  await pacing.upload(3 * MiB, signal);
  assert.equal(pacing.stats.uploadBytes, 6 * MiB);
  pacing.frame(33, 1);
  await pacing.upload(MiB, signal);
  const large = pacing.upload(3 * MiB, signal), small = pacing.upload(1, signal);
  assert.equal(pacing.stats.queuedUploads, 2);
  assert.equal(pacing.stats.uploadBytes, MiB);
  pacing.frame(33, 1);
  await large;
  assert.equal(pacing.stats.uploadBytes, 3 * MiB);
  assert.equal(pacing.stats.queuedUploads, 1);
  pacing.frame(33, 1);
  await small;
  assert.equal(pacing.stats.queuedUploads, 0);
  assert.equal(pacing.stats.delayedUploads, 2);
});

test('cancellation releases a waiting texture even if animation stops', async () => {
  const pacing = createPacing(), controller = new AbortController();
  pacing.frame(16, 14);
  await pacing.upload(2 * MiB, controller.signal);
  const waiting = pacing.upload(1, controller.signal);
  controller.abort();
  assert.equal(pacing.stats.queuedUploads, 0);
  await assert.rejects(waiting, { name: 'AbortError' });
  await assert.rejects(pacing.upload(1, controller.signal), { name: 'AbortError' });
});

test('suspending animation releases waiting and future uploads without another frame', async () => {
  const pacing = createPacing(), { signal } = new AbortController();
  pacing.frame(35, 1);
  await pacing.upload(3 * MiB, signal);
  const waiting = [pacing.upload(3 * MiB, signal), pacing.upload(3 * MiB, signal)];
  pacing.resume();
  assert.equal(pacing.stats.queuedUploads, 0);
  assert.equal(pacing.stats.uploadBytes, 9 * MiB);
  assert.equal(pacing.maxLoads, 2);
  await Promise.all(waiting);
  await pacing.upload(3 * MiB, signal);
});

test('under pressure a new visible tile can pass a sole offscreen request', async () => {
  const pacing = createPacing(), jobs = [];
  const stream = blockWindow(city, () => new Promise(resolve => jobs.push(resolve)), Infinity, pacing);
  pacing.frame(35, 1);
  stream.move(64, 64, { across: 40, ahead: 40 });
  assert.deepEqual([...stream.pending.keys()], ['west']);
  stream.move(128, 64, { across: 40, ahead: 40 });
  assert.deepEqual([...stream.pending.keys()], ['west']); // Both visible.
  stream.move(240, 64, { across: 40, ahead: 40 });
  assert.deepEqual([...stream.pending.keys()], ['west', 'center']);
  stream.stop();
  for (const finish of jobs) finish({ dispose() {} });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stream.pending.size, 0);
});

test('recovery reopens a slot without camera motion and keeps the memory limit', async () => {
  const pacing = createPacing(), jobs = [];
  const stream = blockWindow(city, () => new Promise(resolve => jobs.push(resolve)), 2, pacing);
  pacing.frame(16, 13);
  stream.move(192, 64, { across: 40, ahead: 40 });
  assert.deepEqual([...stream.pending.keys()], ['center']);
  for (let i = 0; i < 7; i++) pacing.frame(16, 1);
  pacing.frame(35, 1);
  for (let i = 0; i < 7; i++) pacing.frame(16, 1);
  assert.equal(stream.pending.size, 1);
  pacing.frame(16, 1);
  assert.equal(stream.pending.size, 2);
  assert.equal(pacing.stats.uploadBudgetBytes, null);
  for (const finish of jobs) finish({ dispose() {} });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(jobs.length, 2);
  assert.equal(stream.stats.reservedBytes, 2);
  assert.equal(stream.missingVisible, 0);
});

test('a fast diagonal preloads both entering edges within the memory cap', async () => {
  const grid = cityIndex(Array.from({ length: 9 }, (_, i) => {
    const x = (i % 3 - 1) * 256, z = (Math.floor(i / 3) - 2) * 256 - 128;
    return { id: String(i), box: [x, z, x + 256, z + 256], gpuBytes: 1 };
  }));
  const view = footprint(160, 16 / 9);
  for (const budget of [8, 9]) {
    const stream = blockWindow(grid, async () => ({ dispose() {} }), budget, createPacing());
    stream.move(-100, -370, view, forecast(4, 2, 16));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(stream.stats.reservedBytes, budget);
    stream.move(32, -304, view);
    assert.equal(stream.missingVisible, 9 - budget);
  }
});

test('two imminent blocks can load together only while frames are healthy', async () => {
  const view = { across: 220, ahead: 100 };
  const grid = cityIndex([0, 1].map(i => ({ id: String(i), box: [0, i * 128, 128, i * 128 + 128] })));
  for (const dt of [16, 35]) {
    const pacing = createPacing();
    pacing.frame(dt, 1);
    const stream = blockWindow(grid, async () => ({ dispose() {} }), Infinity, pacing);
    stream.move(-250, 128, view, { dx: 200, dz: 0 });
    assert.equal(stream.pending.size, dt === 16 ? 2 : 1);
    stream.stop();
  }
});
