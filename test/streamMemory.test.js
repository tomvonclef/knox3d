import assert from 'node:assert/strict';
import test from 'node:test';
import { textureSize, trackMemory } from '../experiments/block-streaming/gpu-memory.js';

const texture = { format: 'rgba8unorm', width: 8, height: 8, depthOrArrayLayers: 1, mipLevelCount: 4, sampleCount: 1 };

test('texture estimates round compressed levels separately and shrink only volume depth', () => {
  assert.equal(textureSize({ ...texture, format: 'astc-8x8-unorm-srgb' }), 64);
  assert.equal(textureSize({ ...texture, format: 'bc1-rgba-unorm' }), 56);
  assert.equal(textureSize({ ...texture, format: 'depth24plus', mipLevelCount: 1, sampleCount: 4 }), 1024);
  assert.equal(textureSize({ ...texture, depthOrArrayLayers: 4 }), 85 * 4 * 4);
  assert.equal(textureSize({ ...texture, depthOrArrayLayers: 4, dimension: '3d' }), (64 * 4 + 16 * 2 + 4 + 1) * 4);
});

test('only live allocations contribute, including resources waiting for their retirement callback', () => {
  const allocate = data => ({ ...data, destroy() {} });
  const engine = { _device: { createBuffer: allocate, createTexture: allocate } };
  const memory = trackMemory(engine);
  const draw = engine._device.createBuffer({ size: 256, label: 'mesh-lod-draw-vertices' });
  const plants = engine._device.createBuffer({ size: 64, label: 'thin-instance-colors' });
  const sheet = engine._device.createTexture(texture);
  const unknown = engine._device.createTexture({ ...texture, format: 'unknown' });
  assert.equal(memory.textures, 2);
  assert.equal(memory.textureBytes, null);
  assert.equal(memory.unknownTextures, 1);
  unknown.destroy();
  unknown.destroy();
  assert.equal(memory.textureBytes, 340);
  assert.equal(memory.bufferBytes, 320);
  assert.equal(memory.drawBufferBytes, 256);
  assert.equal(memory.thinInstanceBytes, 64);
  engine._retiring = new Set([[() => draw.destroy()]]);
  engine._retirements = [() => plants.destroy(), () => sheet.destroy()];
  assert.equal(memory.pendingRetirements, 3);
  for (const batch of [...engine._retiring, engine._retirements]) batch.splice(0).forEach(release => release());
  assert.equal(memory.pendingRetirements, 0);
  assert.equal(memory.bufferBytes, 0);
  assert.equal(memory.textureBytes, 0);
  assert.equal(memory.textures, 0);
  assert.equal(trackMemory({}).textureBytes, null);
});
