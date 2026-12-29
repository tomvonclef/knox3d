import assert from 'node:assert/strict';
import test from 'node:test';
import { formats } from '../src/blockTextures.js';
import { blockCost } from '../experiments/block-streaming/budget.js';
import { cityIndex } from '../experiments/block-streaming/city.js';
import { blockWindow } from '../experiments/block-streaming/window.js';

const settle = () => new Promise(resolve => setImmediate(resolve));
const view = { across: 8, ahead: 8 };
const row = (...costs) => cityIndex(costs.map((gpuBytes, i) => ({
  id: String(i), box: [128 * i, 0, 128 * (i + 1), 128], gpuBytes,
})));
const load = async () => ({ dispose() {} });

test('block cost includes full arenas, draw records, palette and padded texture mips', () => {
  const tile = { parts: [
    { total: 65536, pinned: 65536, triangles: 4, exact: true, textureBytes: 256 },
    { total: 131072, pinned: 65536, triangles: 5, sheet: [8, 8] },
  ] };
  const base = 65536 + 131072 + 4 * 48 + 5 * 96 + 256 + 24576 + 2 * 8192;
  // ASTC uses a single block per level. BC1 needs four for the largest level.
  assert.equal(blockCost(tile, formats.find(f => f.id === 'astc')).gpuBytes, base + 4 * 16);
  assert.equal(blockCost(tile, formats.find(f => f.id === 'bc1')).gpuBytes, base + 7 * 8);
  const { copyBytes } = blockCost(tile, formats[0], 512);
  assert.equal(copyBytes, 4 * 48 + 5 * 96 + 24576 + 2 * 8192 + 512);
  assert.throws(() => blockCost({ id: 'bad', parts: [{}] }), /bad/);
});

test('visible blocks take priority over predictions and displace nearby preloads', async () => {
  const world = blockWindow(row(10, 10, 10), load, 20);
  world.move(64, 64, view, { dx: 256, dz: 0 });
  await settle();
  assert.deepEqual([...world.active.keys()], ['0', '1']);
  world.move(256, 64, view);
  await settle();
  assert.deepEqual([...world.active.keys()], ['1', '2']);
  assert.equal(world.stats.released, 1);
  assert.equal(world.stats.reservedBytes, 20);
  assert.equal(world.missingVisible, 0);
});

test('an aborted load holds its reservation until the late asset is disposed', async () => {
  const jobs = [];
  const world = blockWindow(row(10, 8), (tile, signal) =>
    new Promise(resolve => jobs.push({ signal, finish: () => resolve(load()) })), 10);
  world.move(64, 64, view);
  world.move(192, 64, view);
  assert.ok(jobs[0].signal.aborted);
  assert.equal(jobs.length, 1);
  assert.equal(world.stats.reservedBytes, 10);
  jobs[0].finish();
  await settle();
  assert.equal(world.stats.released, 1);
  assert.equal(world.stats.reservedBytes, 8);
  jobs[1].finish();
  await settle();
  assert.equal(world.stats.reservedBytes, 8);
  assert.ok(world.active.has('1'));
});

test('failed requests release their reservation and retry reserves exactly once', async () => {
  let attempts = 0;
  const world = blockWindow(row(7), async () => {
    if (!attempts++) throw new Error('offline');
    return load();
  }, 7);
  world.move(64, 64, view);
  await settle();
  assert.equal(world.stats.reservedBytes, 0);
  assert.ok(world.failed.has('0'));
  world.retry();
  world.retry();
  await settle();
  assert.equal(attempts, 2);
  assert.equal(world.stats.reservedBytes, 7);
  assert.equal(world.failed.size, 0);
});

test('an oversized visible tile is deferred without starving its smaller neighbour', async () => {
  const world = blockWindow(row(11, 9), load, 10);
  world.move(126, 64, view);
  await settle();
  assert.deepEqual([...world.active.keys()], ['1']);
  assert.equal(world.stats.reservedBytes, 9);
  assert.equal(world.stats.deferred, 1);
  assert.equal(world.missingVisible, 1);
  assert.equal(world.failed.size, 0);
});

test('an idle retention band holds a warm tile but never reserves a cold one', async () => {
  const world = blockWindow(row(9), load, 10);
  for (const [x, bytes] of [[-200, 0], [0, 9], [-200, 9], [-249, 0]]) {
    world.move(x, 64, view);
    await settle();
    assert.equal(world.stats.reservedBytes, bytes);
  }
  assert.equal(world.stats.loaded, 1);
});
