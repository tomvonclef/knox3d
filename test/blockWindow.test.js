import assert from 'node:assert/strict';
import test from 'node:test';
import blocks from '../tools/blocks.json' with { type: 'json' };
import { blockWindow, downtown, footprint, maySeePart, nearby, SIZE } from '../experiments/block-streaming/window.js';

const settle = () => new Promise(resolve => setImmediate(resolve));
const grid = downtown(blocks, false);
const repeating = downtown(blocks, true);

test('zoom and resize include the eastern blocks before travelling east', () => {
  const wanted = (height, aspect) => nearby(grid, -206, 82, footprint(height, aspect))
    .filter(t => t.needed).map(t => t.id);
  assert.ok(!wanted(160, 1).includes('c3'));
  for (const [height, aspect] of [[240, 16 / 9], [160, 2.4]]) {
    const ids = wanted(height, aspect);
    assert.ok(ids.includes('c3') && ids.includes('c4'));
    assert.ok(footprint(height, aspect).across <= SIZE + 1e-8);
  }
});

test('stopping aborts downloads and releases late results without starting queued work', async () => {
  const signals = [];
  const world = blockWindow(grid, async (tile, signal) => {
    signals.push(signal);
    return { dispose() {} };
  });
  world.move(-128, 0);
  world.stop();
  await settle();
  assert.equal(signals.length, 2);
  assert.ok(signals.every(s => s.aborted));
  assert.equal(world.stats.released, 2);
  assert.equal(world.active.size, 0);
});

test('stopping releases all resident copies and reservations exactly once', async () => {
  const tiles = downtown(blocks.map(block => ({ ...block, gpuBytes: 10, copyBytes: 2 })), true);
  let freed = 0;
  const world = blockWindow(tiles, async () => ({ dispose() { freed++; } }), 100);
  world.move(-512, -640, footprint(160, 1));
  await settle();
  const resident = world.active.size;
  assert.ok(resident >= 4 && world.stats.reservedBytes > 0);
  world.stop();
  world.stop();
  assert.equal(freed, resident);
  assert.equal(world.active.size, 0);
  assert.equal(world.stats.reservedBytes, 0);
  assert.equal(world.missingVisible, 0);
});

test('uses only local addresses, including negative and distant repeats', () => {
  assert.equal(grid(-1, 0), undefined);
  assert.equal(repeating(-1, -1).id, 'a1');
  assert.equal(repeating(4, 4).id, 'd4');
  assert.equal(nearby(grid, -384, -512).length, 4);
  for (const shift of [-1024000000, 0, 1024000000]) {
    let probes = 0;
    const tiles = nearby((i, j) => { probes++; return repeating(i, j); }, shift - 128, shift);
    assert.equal(probes, 9);
    assert.equal(tiles.length, 9);
    assert.equal(tiles[0].id, 'b3');
    assert.equal(tiles[0].dx, shift);
    assert.equal(tiles[0].dz, shift);
    assert.equal(tiles[0].distance, 0);
    assert.equal(new Set(tiles.map(t => t.key)).size, 9);
  }
});

test('both sides of every repeat boundary use identical survey coordinates', () => {
  // Adding zero normalizes -0 at the reflection axis for strict comparison.
  const source = (tile, x, z) => [(x - tile.dx) * tile.sx + 0, (z - tile.dz) * tile.sz + 0];
  for (const start of [-33554432, 0, 33554432]) {
    for (let i = start - 5; i < start + 5; i++) for (let j = -5; j < 5; j++) {
      const tile = repeating(i, j), east = repeating(i + 1, j), south = repeating(i, j + 1);
      const { x, z, box } = tile;
      assert.deepEqual(source(tile, x + SIZE / 2, z + SIZE / 2), [box[0] + SIZE / 2, box[1] + SIZE / 2]);
      for (let d = 0; d <= SIZE; d += 4) {
        assert.deepEqual(source(tile, x + SIZE, z + d), source(east, x + SIZE, z + d));
        assert.deepEqual(source(tile, x + d, z + SIZE), source(south, x + d, z + SIZE));
      }
    }
  }
});

test('part selection keeps tall, low and overhanging geometry in every reflection', () => {
  for (const i of [-1, 0, 33554436]) for (const j of [-1, 0, 4]) {
    const tile = repeating(i, j), x = tile.x + 80, z = tile.z + 220;
    const view = footprint(160, 16 / 9);
    function sees(dx, y, dz) {
      const point = [(x - tile.dx + dx) * tile.sx, y, (z - tile.dz + dz) * tile.sz];
      return maySeePart({ boundsMin: point, boundsMax: point }, tile, view, x, z);
    }
    assert.ok(sees(0, 0, 0));
    assert.ok(sees(0, 175, 100));
    assert.ok(sees(0, -40, -220));
    assert.ok(sees(view.across + 25, -50, -180));
    assert.ok(!sees(0, 0, 200));
    assert.ok(!sees(0, 0, -300));
    assert.ok(!sees(view.across + 50, 0, 0));
  }
});

test('holds a loaded block across the preload threshold, releases it beyond the outer band', async () => {
  const only = (i, j) => i === 1 && j === 2 ? grid(i, j) : undefined;
  let releases = 0;
  const world = blockWindow(only, async () => ({ dispose() { releases++; } }));
  for (const [x, count] of [[200, 0], [190, 1], [201, 1], [249, 0], [200, 0], [0, 1]]) {
    world.move(x, 0);
    await settle();
    assert.equal(world.active.size, count);
  }
  assert.equal(releases, 1);
  assert.equal(world.stats.loaded, 2);
});

test('rapid travel cancels old work, limits concurrency and retires late decodes even on a return', async () => {
  const jobs = [], disposed = [];
  const world = blockWindow(repeating, (tile, signal) => new Promise(resolve => {
    jobs.push({ tile, signal, finish: () => resolve({ dispose: () => disposed.push(tile.key) }) });
  }));
  world.move(-128, 0);
  world.move(-127, 0);
  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].tile.id, 'b3');
  world.move(10000, 5000);
  world.move(-128, 0);
  assert.ok(jobs.every(job => job.signal.aborted));
  assert.equal(jobs.length, 2);
  for (const job of jobs) job.finish();
  await settle();
  assert.equal(disposed.length, 2);
  assert.equal(world.active.size, 0);
  assert.equal(jobs.length, 4);
  for (let i = 2; i < jobs.length; i++) {
    jobs[i].finish();
    await settle();
    assert.ok(world.pending.size <= 2);
  }
  assert.equal(world.active.size, 9);
  assert.equal(world.pending.size, 0);
  assert.equal(world.stats.released, 2);
});

test('failure is isolated, retry is explicit and bookkeeping stays bounded on long trips', async () => {
  let attempts = 0;
  const live = new Set();
  const world = blockWindow(repeating, async ({ key }) => {
    if (attempts++ === 0) throw new Error('offline');
    assert.ok(!live.has(key));
    live.add(key);
    return { dispose: () => live.delete(key) };
  });
  world.move(-128, 0);
  await settle();
  assert.equal(world.failed.size, 1);
  assert.equal(world.active.size, 8);
  world.retry();
  await settle();
  assert.equal(world.active.size, 9);
  for (let i = -200; i < 200; i++) {
    world.move(i * SIZE, 0);
    await settle();
    assert.equal(world.failed.size, 0);
    assert.ok(live.size <= 9);
    assert.equal(live.size, world.stats.loaded - world.stats.released);
  }
});
