import assert from 'node:assert/strict';
import test from 'node:test';
import { sharedBlocks } from '../experiments/block-streaming/shared.js';
import { blockWindow, downtown } from '../experiments/block-streaming/window.js';

const tile = { id: 'a1', box: [-512, -640, -256, -384], gpuBytes: 13, copyBytes: 3 };
const east = { id: 'b1', box: [-256, -640, 0, -384], gpuBytes: 9, copyBytes: 2 };
const source = { instantiate: () => ({ dispose() {} }), dispose() {} };
const settle = () => new Promise(resolve => setImmediate(resolve));

for (const state of ['resident', 'pending']) {
  test(`evicting a ${state} batch admits a smaller replacement without another move`, async () => {
    const ready = Promise.withResolvers();
    const world = blockWindow(downtown([tile, east], true), sharedBlocks(() => ready.promise), 22);
    const view = { across: 32, ahead: 32 };
    world.move(-512, -640, view);
    if (state === 'resident') ready.resolve(source);
    await settle();
    assert.equal(world.stats.reservedBytes, state === 'resident' ? 22 : 16);
    // After B1 takes 9 bytes, A1 fits only at its single-copy cost of 13.
    world.move(-240, -385, view);
    if (state === 'pending') ready.resolve(source);
    await settle();
    assert.equal(world.missingVisible, 0);
    assert.equal(world.stats.deferred, 0);
    assert.equal(world.stats.reservedBytes, 22);
  });
}

test('a shared download leaves a slot for another source across a cancelled reflection', async () => {
  const slow = Promise.withResolvers();
  const calls = [];
  const load = sharedBlocks(({ id }, signal) => {
    calls.push({ id, signal });
    return id === 'a1' ? slow.promise : Promise.resolve(source);
  });
  const world = blockWindow(downtown([tile, east], true), load);
  const view = { across: 32, ahead: 32 };
  world.move(-512, -512, view);
  world.move(-240, -512, view);
  await settle();
  assert.deepEqual(calls.map(c => c.id), ['a1', 'b1']);
  assert.equal(calls[0].signal.aborted, false);
  assert.ok(world.active.has('1,0'));
  slow.resolve(source);
  await settle();
  assert.equal(world.missingVisible, 0);
  assert.equal(world.pending.size, 0);
});

test('two visible reflections leave room for only one more source', async () => {
  const south = { id: 'a2', box: [-512, -384, -256, -128] };
  const ready = Promise.withResolvers(), calls = [];
  const load = sharedBlocks(({ id }) => { calls.push(id); return ready.promise; });
  const world = blockWindow(downtown([tile, east, south], true), load);
  world.move(-425, -440, { across: 100, ahead: 64 });
  assert.deepEqual(calls, ['a1', 'a2']);
  ready.resolve(source);
  await settle();
  assert.deepEqual(calls, ['a1', 'a2', 'b1']);
  assert.equal(world.missingVisible, 0);
});

test('a cancelled reflection that never reached the renderer leaves no peak reservation', async () => {
  const ready = Promise.withResolvers();
  const world = blockWindow(downtown([tile, east], true), sharedBlocks(() => ready.promise), 22);
  const view = { across: 32, ahead: 32 };
  world.move(-512, -512, view);
  assert.equal(world.stats.reservedBytes, 16);
  world.move(-257, -385, view);
  const placed = [];
  ready.resolve({
    instantiate(copy) { placed.push(copy.key); return { dispose() {} }; },
    dispose() {},
  });
  await settle();
  assert.deepEqual(placed.sort(), ['0,0', '1,0']);
  assert.equal(world.missingVisible, 0);
  assert.equal(world.stats.reservedBytes, 22);
});

test('cancellation during instantiation retains the peak until the last copy leaves', async () => {
  const build = Promise.withResolvers();
  const load = sharedBlocks(async () => ({
    async instantiate() { await build.promise; return source.instantiate(); },
    dispose() {},
  }));
  const world = blockWindow(downtown([tile], true), load, 16);
  const view = { across: 32, ahead: 32 };
  world.move(-512, -512, view);
  await settle();
  world.move(-257, -385, view);
  build.resolve();
  await settle();
  assert.equal(world.active.size, 1);
  assert.equal(world.stats.reservedBytes, 16);
  world.move(0, 0, view);
  assert.equal(world.stats.reservedBytes, 0);
});

test('extra loading slot serves visible blocks without expanding offscreen batches', async () => {
  const south = { id: 'a2', box: [-512, -384, -256, -128], gpuBytes: 6, copyBytes: 4 };
  const corner = { id: 'b2', box: [-256, -384, 0, -128], gpuBytes: 12, copyBytes: 6 };
  const slow = Promise.withResolvers();
  const load = sharedBlocks(async ({ id }) => id === 'a1' ? slow.promise : source);
  const world = blockWindow(downtown([tile, east, south, corner], true), load, 43);
  const view = { across: 32, ahead: 32 };
  world.move(-512, -512, view);
  await settle();
  world.move(-257, -385, view);
  slow.resolve(source);
  await settle();
  assert.equal(world.missingVisible, 0);
  assert.equal(world.stats.reservedBytes, 40);
});

test('four corners share a source but keep separate placements and a bounded draw reservation', async () => {
  const copies = new Set();
  let loads = 0, releases = 0;
  const load = sharedBlocks(async () => {
    loads++;
    return {
      instantiate({ key }) {
        copies.add(key);
        return { dispose: () => copies.delete(key) };
      },
      dispose() { assert.equal(copies.size, 0); releases++; },
    };
  });
  const world = blockWindow(downtown([tile], true), load, 22);
  const view = { across: 8, ahead: 8 };
  for (const [x, z, count, bytes] of [
    [-512, -640, 4, 22], [-257, -385, 1, 22], [-512, -640, 4, 22], [0, 0, 0, 0],
  ]) {
    world.move(x, z, view);
    await settle();
    assert.equal(copies.size, count);
    assert.equal(world.stats.reservedBytes, bytes);
    assert.equal(world.stats.retainedCopyBytes, count === 1 ? 9 : 0);
    assert.equal(world.missingVisible, 0);
    assert.equal(loads, 1);
  }
  assert.equal(releases, 1);

  const tight = blockWindow(downtown([tile], true), load, 21);
  tight.move(-512, -640, view);
  await settle();
  assert.equal(loads, 2);
  assert.equal(tight.stats.reservedBytes, 19);
  assert.equal(tight.stats.deferred, 1);
  assert.equal(tight.missingVisible, 1);
});

test('cancelling one waiter keeps the other download alive, even when the first started it', async () => {
  const { promise, resolve } = Promise.withResolvers();
  let request, releases = 0;
  const load = sharedBlocks((_, signal) => {
    assert.equal(request, undefined);
    request = signal;
    return promise;
  });
  const a = new AbortController(), b = new AbortController();
  const first = load(tile, a.signal), second = load(tile, b.signal);
  a.abort();
  assert.equal(request.aborted, false);
  resolve({ instantiate: () => ({ dispose() { releases++; } }), dispose() { releases++; } });
  await assert.rejects(first, { name: 'AbortError' });
  const copy = await second;
  assert.equal(releases, 0);
  copy.dispose();
  copy.dispose();
  assert.equal(releases, 2);
});

test('abandoned decodes cannot delete a replacement, even on late success', async () => {
  const jobs = [];
  const load = sharedBlocks((_, signal) => {
    const job = { ...Promise.withResolvers(), signal };
    jobs.push(job);
    return job.promise;
  });
  const a = new AbortController(), b = new AbortController();
  const first = load(tile, a.signal);
  a.abort();
  assert.ok(jobs[0].signal.aborted);
  const second = load(tile, b.signal);
  let disposed = 0;
  jobs[0].resolve({ dispose() { disposed++; } });
  await assert.rejects(first, { name: 'AbortError' });
  assert.equal(disposed, 1);
  const third = load(tile, b.signal);
  assert.equal(jobs.length, 2);
  jobs[1].reject(new Error('offline'));
  await Promise.all([second, third].map(job => assert.rejects(job, /offline/)));
  const retry = load(tile, b.signal);
  assert.equal(jobs.length, 3);
  jobs[2].resolve({ instantiate() { throw new Error('build failed'); }, dispose() { disposed++; } });
  await assert.rejects(retry, /build failed/);
  assert.equal(disposed, 2);
});
