import assert from 'node:assert/strict';
import test from 'node:test';
import { sharedBlocks } from '../experiments/block-streaming/shared.js';
import { blockWindow, downtown } from '../experiments/block-streaming/window.js';

const tile = { id: 'a1', box: [-512, -640, -256, -384], gpuBytes: 13, copyBytes: 3 };
const settle = () => new Promise(resolve => setImmediate(resolve));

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
