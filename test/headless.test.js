import assert from 'node:assert/strict';
import test from 'node:test';
import { withoutBrowser } from '../tools/headless.js';
import { withoutBrowser as levelWithoutBrowser } from '../tools/level.js';

test('withoutBrowser provides canvas stubs and restores globals for sync and async success', async () => {
  assert.equal(levelWithoutBrowser, withoutBrowser);
  const hadDoc = 'document' in globalThis;
  const hadCanvas = 'OffscreenCanvas' in globalThis;
  const hadPath = 'Path2D' in globalThis;

  const syncVal = withoutBrowser(() => {
    const el = globalThis.document.createElement('canvas');
    const ctx = el.getContext('2d');
    ctx.fillStyle = '#fff';
    assert.equal(ctx.fillStyle, '#fff');
    assert.equal(ctx.getImageData(0, 0, 2, 2).data.length, 16);
    assert.equal(ctx.measureText('hi').width, 100);
    assert.ok(new globalThis.OffscreenCanvas(4, 4).getContext('2d'));
    assert.doesNotThrow(() => new globalThis.Path2D().moveTo(0, 0));
    return 42;
  });
  assert.equal(syncVal, 42);
  assert.equal('document' in globalThis, hadDoc);
  assert.equal('OffscreenCanvas' in globalThis, hadCanvas);
  assert.equal('Path2D' in globalThis, hadPath);

  const asyncVal = await withoutBrowser(async () => {
    assert.ok(globalThis.document);
    await Promise.resolve();
    return 'ok';
  });
  assert.equal(asyncVal, 'ok');
  assert.equal('document' in globalThis, hadDoc);
});

test('withoutBrowser restores pre-existing globals even when sync or async callbacks throw', async t => {
  const sentinelDoc = { sentinel: 'doc' };
  const sentinelCanvas = class SentinelCanvas {};
  const sentinelPath = class SentinelPath {};
  const prev = {
    document: Object.getOwnPropertyDescriptor(globalThis, 'document'),
    OffscreenCanvas: Object.getOwnPropertyDescriptor(globalThis, 'OffscreenCanvas'),
    Path2D: Object.getOwnPropertyDescriptor(globalThis, 'Path2D'),
  };
  t.after(() => {
    for (const [k, d] of Object.entries(prev)) {
      if (d === undefined) delete globalThis[k];
      else Object.defineProperty(globalThis, k, d);
    }
  });

  globalThis.document = sentinelDoc;
  globalThis.OffscreenCanvas = sentinelCanvas;
  globalThis.Path2D = sentinelPath;

  assert.throws(() => withoutBrowser(() => { throw new Error('sync boom'); }), /sync boom/);
  assert.equal(globalThis.document, sentinelDoc);
  assert.equal(globalThis.OffscreenCanvas, sentinelCanvas);
  assert.equal(globalThis.Path2D, sentinelPath);

  await assert.rejects(() => withoutBrowser(async () => {
    await Promise.resolve();
    throw new Error('async boom');
  }), /async boom/);
  assert.equal(globalThis.document, sentinelDoc);
  assert.equal(globalThis.OffscreenCanvas, sentinelCanvas);
  assert.equal(globalThis.Path2D, sentinelPath);
});
