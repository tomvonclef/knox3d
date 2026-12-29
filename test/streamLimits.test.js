import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAllowance, buildSlots, rangePool } from '../experiments/block-streaming/stream-limits.js';

test('only admitted visible demand boosts the healthy frame build allowance', () => {
  const counts = { limited: false, missingVisible: 0, deferredVisible: 0 };
  assert.equal(buildAllowance(counts), 2);
  counts.missingVisible = 5;
  counts.deferredVisible = 4;
  assert.equal(buildAllowance(counts), 8);
  counts.limited = true;
  assert.equal(buildAllowance(counts), 1);
  counts.limited = false;
  counts.deferredVisible = 5;
  assert.equal(buildAllowance(counts), 2);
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
