import assert from 'node:assert/strict';
import test from 'node:test';
import { byteToLinear, linearToByte, linearToSrgb, srgbToLinear } from '../tools/color.js';

test('sRGB and linear conversions clamp endpoints and invert across both curve segments', () => {
  assert.equal(linearToSrgb(-0.5), 0);
  assert.equal(linearToSrgb(0), 0);
  assert.equal(linearToSrgb(1), 1);
  assert.equal(linearToSrgb(2), 1);

  assert.equal(srgbToLinear(-0.5), 0);
  assert.equal(srgbToLinear(0), 0);
  assert.equal(srgbToLinear(1), 1);
  assert.equal(srgbToLinear(2), 1);

  for (const v of [0.001, 0.0031308, 0.02, 0.18, 0.5, 0.9]) {
    assert.ok(Math.abs(srgbToLinear(linearToSrgb(v)) - v) < 1e-6, String(v));
  }
  for (const byte of [0, 5, 10, 64, 128, 200, 255]) {
    assert.ok(Math.abs(linearToByte(byteToLinear(byte)) - byte) < 1e-5, String(byte));
  }
});
