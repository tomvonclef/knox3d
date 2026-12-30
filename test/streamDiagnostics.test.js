import assert from 'node:assert/strict';
import test from 'node:test';
import { createDiagnostics } from '../experiments/block-streaming/diagnostics.js';

test('only slow foreground intervals capture previous render, arrivals and GPU changes', () => {
  let samples = 0;
  const log = createDiagnostics(null, () => ({ pending: ++samples }));
  // Whole milliseconds keep the first interval exactly on the stall threshold.
  const now = Math.floor(performance.now());
  log.frame(now - 100, 0, 0);
  log.loaded(10, 'a1');
  assert.equal(log.frame(now - 67, 300, 5, 640), 33);
  log.rendered(22);
  log.loaded(41, 'b2');
  log.frame(now, 500, 4, 128);
  log.longTask({ startTime: now - 170, duration: 50 });
  log.longTask({ startTime: now - 64, duration: 51 });
  log.reset();
  log.frame(now + 60000, 100, 1);
  assert.equal(samples, 1);
  const { events, total } = log.diagnostics();
  assert.equal(total, 1);
  const [event] = events;
  assert.equal(event.ms, 67);
  assert.equal(event.renderMs, 22);
  assert.equal(event.pending, 1);
  assert.equal(event.queueDrainMs, null);
  assert.equal(event.bufferDeltaBytes, 200);
  assert.equal(event.textureDelta, -1);
  assert.equal(event.textureDeltaBytes, -512);
  assert.deepEqual(event.loads, [{ id: 'b2', ms: 41 }]);
  assert.deepEqual(event.longTasks, [{ startTime: now - 64, duration: 51 }]);
});

test('queue probes stay asynchronous, throttled and safe on device loss', async () => {
  let finish, calls = 0;
  const log = createDiagnostics({ onSubmittedWorkDone() {
    if (++calls === 1) return new Promise(resolve => { finish = resolve; });
    return Promise.reject(new Error('lost'));
  } });
  log.frame(0);
  log.frame(17);
  assert.equal(calls, 0);
  log.frame(60);
  log.frame(500);
  assert.equal(calls, 1);
  finish();
  await Promise.resolve();
  log.frame(600);
  log.frame(650);
  await Promise.resolve();
  assert.equal(calls, 2);
  const { events } = log.diagnostics();
  assert.ok(Number.isFinite(events[0].queueDrainMs));
  assert.ok(events.slice(1).every(event => event.queueDrainMs === null));
});

test('reports keep the latest 120 events and total with unavailable counters', () => {
  const log = createDiagnostics();
  for (let i = 0; i <= 125; i++) log.frame(i * 40, null, null);
  const { events, total } = JSON.parse(JSON.stringify(log.diagnostics()));
  assert.equal(total, 125);
  assert.equal(events.length, 120);
  assert.equal(events[0].now, 240);
  assert.equal(events.at(-1).now, 5000);
  assert.equal(events[0].bufferDeltaBytes, null);
  assert.equal(events[0].textureDelta, null);
});
