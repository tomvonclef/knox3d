import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAllowance, buildSlots, loadPair, rangePool } from '../experiments/block-streaming/stream-limits.js';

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

test('a final download failure cancels and drains its paired upload even without a frame', async () => {
  const controller = new AbortController();
  const failure = new DOMException('network timeout', 'TimeoutError');
  let drained = false;
  const upload = async signal => {
    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
    await new Promise(resolve => setImmediate(resolve));
    drained = true;
    signal.throwIfAborted();
  };
  await assert.rejects(loadPair(controller.signal, async () => { throw failure; }, upload), e => e === failure);
  assert.equal(controller.signal.aborted, false);
  assert.equal(drained, true);
});

test('parent cancellation reaches both operations without starting another part', async () => {
  const parent = new AbortController(), seen = [];
  const observe = async signal => {
    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
    seen.push(signal.reason);
    signal.throwIfAborted();
  };
  const settled = loadPair(parent.signal, observe, observe);
  parent.abort();
  await assert.rejects(settled, { name: 'AbortError' });
  assert.deepEqual(seen, [parent.signal.reason, parent.signal.reason]);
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
