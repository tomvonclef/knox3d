import assert from 'node:assert/strict';
import test from 'node:test';
import blocks from '../tools/blocks.json' with { type: 'json' };
import { cityIndex } from '../experiments/block-streaming/city.js';
import { blockWindow, downtown, forecast, SIZE } from '../experiments/block-streaming/window.js';

const settle = () => new Promise(resolve => setImmediate(resolve));
const repeat = downtown(blocks, true);
const view = { across: 80, ahead: 80 };

test('predicts one second of motion up to one block and ignores pauses and jumps', () => {
  assert.deepEqual(forecast(-3, 4, 100), { dx: -30, dz: 40 });
  const lead = forecast(-12, 16, 10);
  assert.ok(Math.abs(Math.hypot(lead.dx, lead.dz) - SIZE) < 1e-9);
  assert.ok(lead.dx < 0 && lead.dz > 0);
  for (const args of [[0, 0, 15], [1, 2, 0], [1, 2, -1], [1, 2, 201], [50, 50, 16]]) {
    assert.equal(forecast(...args), undefined);
  }
});

test('a westbound prediction loads the reflected copy once and keeps it across the repeat seam', async () => {
  const copies = [];
  const stream = blockWindow(repeat, async tile => {
    if (tile.id === 'a3' && tile.sx === -1) copies.push(tile);
    return { dispose() {} };
  });
  stream.move(-240, 0, view);
  await settle();
  assert.equal(copies.length, 0);
  stream.move(-242, 0, view, forecast(-2, 0, 12));
  await settle();
  assert.equal(copies[0].dx, -1024);
  const prefetched = stream.active.get(copies[0].key);
  assert.ok(prefetched);
  stream.move(-513, 0, view);
  await settle();
  assert.equal(stream.active.get(repeat(-1, 2).key), prefetched);
  assert.equal(copies.length, 1);
  assert.equal(stream.missingVisible, 0);
});

test('turning around cancels an obsolete prediction and disposes a late decode', async () => {
  const jobs = [], released = [];
  const stream = blockWindow(repeat, async ({ key, priority }, signal) => {
    if (priority === 2) await new Promise(finish => jobs.push({ key, signal, finish }));
    return { dispose() { released.push(key); } };
  });
  stream.move(-240, 0, view, forecast(-16, 0, 100));
  await settle();
  assert.deepEqual(jobs.map(j => j.key), ['-1,2']);
  assert.equal(stream.missingVisible, 0);
  stream.move(-238, 0, view, forecast(2, 0, 10));
  assert.ok(jobs[0].signal.aborted);
  jobs[0].finish();
  await settle();
  assert.deepEqual(released, ['-1,2']);
  assert.deepEqual(jobs.map(j => j.key), ['-1,2', '2,2']);
  stream.move(2, 0, view);
  assert.equal(jobs[1].signal.aborted, false);
  jobs[1].finish();
  await settle();
  assert.equal(stream.missingVisible, 0);
  assert.equal(stream.pending.size, 0);
});

test('the irregular city loads nearby blocks first and admits at most three speculative blocks', async () => {
  const index = cityIndex([
    { id: 'large', box: [-384, -128, 0, 256] },
    { id: 'near', box: [0, 0, 128, 128] },
    { id: 'east', box: [128, 0, 256, 128] },
    { id: 'north', box: [128, -128, 256, 0] },
    { id: 'south', box: [128, 128, 256, 256] },
    { id: 'far', box: [256, 0, 384, 128] },
  ]);
  const loads = [];
  const stream = blockWindow(index, async ({ id }) => {
    loads.push(id);
    return { dispose() {} };
  });
  stream.move(-128, 64, view, forecast(10, 0, 10));
  await settle();
  assert.deepEqual(loads.slice(0, 3), ['large', 'near', 'east']);
  assert.equal(loads.length, 5);
  stream.move(-128, 64, view);
  await settle();
  assert.deepEqual([...stream.active.keys()].sort(), ['large', 'near']);
});

test('a diagonal predicts a brief corner crossing between two off-screen positions', async () => {
  const city = cityIndex([{ id: 'corner', box: [0, 0, 128, 128] }]);
  const stream = blockWindow(city, async () => ({ dispose() {} }));
  const wide = { across: 220, ahead: 220 };
  stream.move(-300, -128, wide, { dx: 180, dz: -180 });
  await settle();
  assert.equal(stream.active.size, 1);
  stream.move(-210, -218, wide);
  assert.equal(stream.missingVisible, 0);
  stream.move(-120, -308, wide);
  assert.equal(stream.active.size, 0);
});
