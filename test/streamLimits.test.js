import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAllowance, buildSlots, inTurn, loadAll, nextTask, rangePool } from '../experiments/block-streaming/stream-limits.js';

test('only admitted visible demand boosts the healthy frame build allowance', () => {
  const counts = { limited: false, missingVisible: 0, deferredVisible: 0 };
  assert.equal(buildAllowance(counts), 5);
  counts.missingVisible = 5;
  counts.deferredVisible = 4;
  assert.equal(buildAllowance(counts), 8);
  counts.limited = true;
  assert.equal(buildAllowance(counts), 1);
  counts.limited = false;
  counts.deferredVisible = 5;
  assert.equal(buildAllowance(counts), 5);
});

test('a redundant batch slot goes directly to a waiting placement', async () => {
  const builds = buildSlots(), { signal } = new AbortController();
  builds.frame(1);
  builds.take(signal);
  const waiting = builds.take(signal);
  builds.refund();
  await waiting;
  const next = builds.take(signal);
  assert.ok(next instanceof Promise);
  builds.frame(1);
  await next;
});

test('a final download failure cancels and drains a waiting upload even without a frame', async () => {
  const controller = new AbortController();
  const failure = new DOMException('network timeout', 'TimeoutError');
  let drained = false;
  const upload = async signal => {
    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
    await new Promise(resolve => setImmediate(resolve));
    drained = true;
    signal.throwIfAborted();
  };
  await assert.rejects(loadAll(controller.signal, 2, [async () => { throw failure; }, upload]), e => e === failure);
  assert.equal(controller.signal.aborted, false);
  assert.equal(drained, true);
});

test('parent cancellation reaches every running job without starting another', async () => {
  const parent = new AbortController(), seen = [];
  const observe = async signal => {
    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
    seen.push(signal.reason);
    signal.throwIfAborted();
  };
  const settled = loadAll(parent.signal, 2, [observe, observe, async () => { seen.push('started'); }]);
  parent.abort();
  await assert.rejects(settled, { name: 'AbortError' });
  assert.deepEqual(seen, [parent.signal.reason, parent.signal.reason]);
});

test('jobs start in order, stay within the limit and stop after a failure', async () => {
  const { signal } = new AbortController(), started = [], finish = [];
  const job = i => () => new Promise((resolve, reject) => { started.push(i); finish[i] = { resolve, reject }; });
  const turn = () => new Promise(resolve => setImmediate(resolve));
  const settled = loadAll(signal, 2, [0, 1, 2, 3, 4].map(job));
  assert.deepEqual(started, [0, 1]);
  finish[1].resolve();
  await turn();
  assert.deepEqual(started, [0, 1, 2]);
  const failure = new Error('corrupt page');
  finish[0].reject(failure);
  await turn();
  // Hold the result until the last running job has stopped using its part.
  const early = await Promise.race([settled.then(() => 'settled', () => 'settled'), turn().then(() => 'draining')]);
  assert.equal(early, 'draining');
  finish[2].resolve();
  await assert.rejects(settled, e => e === failure);
  assert.deepEqual(started, [0, 1, 2]);
  await loadAll(signal, 8, []);
});

test('a source never has two uploads pending, and cancellation empties the line', async () => {
  let pending = 0;
  const sent = [], frames = [];
  // Like the engine, reject a second pending upload and settle on abort without a frame.
  const upload = inTurn((name, signal) => new Promise((resolve, reject) => {
    signal.throwIfAborted();
    assert.equal(++pending, 1);
    const abort = () => { pending--; reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
    frames.push(() => {
      signal.removeEventListener('abort', abort);
      pending--;
      sent.push(name);
      resolve();
    });
  }));
  const group = new AbortController();
  const [a, b, c] = ['a', 'b', 'c'].map(name => upload(name, group.signal));
  await new Promise(resolve => setImmediate(resolve));
  frames.shift()();
  await a;
  await new Promise(resolve => setImmediate(resolve));
  const reason = new Error('sibling failed');
  group.abort(reason);
  await assert.rejects(b, e => e === reason);
  await assert.rejects(c, e => e === reason);
  assert.deepEqual(sent, ['a']);
  const later = upload('d', new AbortController().signal);
  await new Promise(resolve => setImmediate(resolve));
  frames.at(-1)();
  await later;
  assert.deepEqual(sent, ['a', 'd']);
});

test('detail reads tell the browser to serve missing blocks first', async () => {
  const seen = [];
  const read = async (url, { priority }) => {
    seen.push(priority);
    return new Response('ok', { status: 206, headers: { 'content-length': '2' } });
  };
  await rangePool(1, read)('coarse', {});
  await rangePool(1, read, 'low')('detail', {});
  assert.deepEqual(seen, ['auto', 'low']);
});

test('downloads are handed over one per task, with or without a browser scheduler', async t => {
  const tasks = [], order = [], turn = () => new Promise(resolve => setImmediate(resolve));
  globalThis.scheduler = { postTask: (run, options) => new Promise(resolve => {
    // Background tasks can wait forever behind a game loop.
    assert.notEqual(options?.priority, 'background');
    tasks.push(() => resolve(run()));
  }) };
  t.after(() => { delete globalThis.scheduler; });
  const all = ['a', 'b', 'c'].map(name => nextTask().then(() => order.push(name)));
  for (let i = 0; i < 3; i++) {
    await turn();
    assert.equal(tasks.length, i + 1);
    assert.equal(order.length, i);
    tasks[i]();
  }
  await Promise.all(all);
  assert.deepEqual(order, ['a', 'b', 'c']);
  // Safari has no scheduler and slows chained timers. Hand over in a real task, not
  // a microtask, without setting a timer.
  delete globalThis.scheduler;
  const timer = t.mock.method(globalThis, 'setTimeout');
  let microtasks = 0, arrived = false;
  const handover = nextTask().then(() => { arrived = true; });
  while (microtasks < 50) { await null; microtasks++; }
  assert.equal(arrived, false);
  await handover;
  assert.equal(timer.mock.callCount(), 0);
});

test('batch slots span placements, and cancellation needs no new frame', async () => {
  const builds = buildSlots();
  const a = new AbortController(), b = new AbortController();
  const cancelled = builds.take(a.signal);
  const waiting = builds.take(b.signal);
  a.abort();
  await assert.rejects(cancelled, { name: 'AbortError' });
  builds.frame(2);
  await waiting;
  assert.equal(builds.take(b.signal), undefined);
  const next = builds.take(b.signal);
  assert.ok(next instanceof Promise);
  builds.frame(1);
  await next;
});

test('a cancelled request holds its slot through body settlement and skips aborted waiters', async () => {
  let finish;
  const starts = [];
  const read = rangePool(1, async url => {
    starts.push(url);
    const body = url === 'old' ? new ReadableStream({ start(controller) {
      finish = () => controller.error(new DOMException('cancelled', 'AbortError'));
    } }) : 'ok';
    return new Response(body, { status: 206, headers: { 'content-length': '2' } });
  });
  const a = new AbortController(), b = new AbortController();
  const old = read('old', { signal: a.signal });
  const waiting = read('waiting', { signal: b.signal });
  const next = read('next', {});
  a.abort();
  b.abort();
  await assert.rejects(waiting, { name: 'AbortError' });
  assert.deepEqual(starts, ['old']);
  finish();
  await assert.rejects(old, { name: 'AbortError' });
  assert.equal(await (await next).text(), 'ok');
  assert.deepEqual(starts, ['old', 'next']);
});

test('range errors and oversized responses return the slot', async () => {
  const read = rangePool(1, async url => {
    if (url === 'failed') throw new Error('offline');
    return new Response('ok', { status: 206, headers: { 'content-length': url === 'large' ? '4194305' : '2' } });
  });
  await assert.rejects(read('failed', {}), /offline/);
  await assert.rejects(read('large', {}), /bounded/);
  assert.equal(await (await read('valid', {})).text(), 'ok');
});

test('an HTTP error keeps its status and returns the slot', async () => {
  let cancelled = 0;
  const read = rangePool(1, async url => new Response(new ReadableStream({ cancel() { cancelled++; } }), { status: Number(url) }));
  for (const status of [404, 503]) assert.equal((await read(String(status), {})).status, status);
  assert.equal(cancelled, 2);
  // A server that ignores the range could send the whole file.
  await assert.rejects(read('200', {}), /bounded/);
});
