import assert from 'node:assert/strict';
import test from 'node:test';
import { roadShapes } from '../src/roadTable.js';

test('roadShapes rejects mismatched byte lengths', () => {
  const sizes = { corners: 3, decks: 1, stands: 0, paint: 0 };
  assert.throws(() => roadShapes(new ArrayBuffer(16), sizes), /Unexpected size/);
  assert.throws(() => roadShapes(new Uint8Array(16), sizes), /Unexpected size/);
});
