import assert from 'node:assert/strict';
import test from 'node:test';
import { roadTexture } from '../src/groundPlugin.js';
import { CORNER, packRoads, roadShapes, tableBytes } from '../src/roadTable.js';

const corner = (x, z, y, mark = 0) => [x, z, y, mark, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

test('roadShapes and roadTexture accept ArrayBuffer, aligned views, and unaligned byteOffset views', () => {
  const tri = [corner(0, 0, 10), corner(4, 0, 10), corner(0, 4, 10)];
  const packed = packRoads({ decks: [tri], stands: [], paint: [tri] });
  const { data, ...sizes } = packed;
  const rawBytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);

  assert.equal(rawBytes.byteLength, tableBytes(sizes));
  const fromAb = roadShapes(data.buffer, sizes);
  const texAb = roadTexture(data.buffer, sizes);

  // Test both 4-byte aligned (offset 8) and unaligned (offset 5) views with sentinel padding
  for (const offset of [8, 5]) {
    const padded = new Uint8Array(offset + rawBytes.byteLength + 17).fill(0xaa);
    padded.set(rawBytes, offset);
    const view = padded.subarray(offset, offset + rawBytes.byteLength);
    const nodeBuf = Buffer.from(padded.buffer, offset, rawBytes.byteLength);

    for (const input of [view, nodeBuf]) {
      const shapes = roadShapes(input, sizes);
      assert.deepEqual(shapes.decks, fromAb.decks);
      assert.deepEqual(shapes.paint, fromAb.paint);
      assert.equal(shapes.stands, null);

      const tex = roadTexture(input, sizes);
      assert.equal(tex.format, texAb.format);
      assert.deepEqual(tex.size, texAb.size);
      assert.deepEqual(tex.data, texAb.data);
    }
  }
});

test('roadShapes falls back to upward [0, 1, 0] normal when accumulated normal length is zero', () => {
  // Craft a raw table containing a degenerate collinear triangle (packRoads skips degenerate ones,
  // so build the binary table directly to verify roadShapes never emits NaN normals).
  const sizes = { corners: 3, decks: 0, stands: 0, paint: 1 };
  const raw = new Uint32Array(sizes.corners * CORNER + 3);
  const floats = new Float32Array(raw.buffer);
  floats.set(corner(1, 2, 5), 0);
  floats.set(corner(2, 4, 5), CORNER);
  floats.set(corner(3, 6, 5), CORNER * 2);
  raw.set([0, 1, 2], sizes.corners * CORNER);

  const { paint } = roadShapes(raw.buffer, sizes);
  assert.ok(paint.normals.every(Number.isFinite));
  assert.deepEqual([...paint.normals], [0, 1, 0, 0, 1, 0, 0, 1, 0]);
});

test('roadShapes rejects mismatched byte lengths', () => {
  const sizes = { corners: 3, decks: 1, stands: 0, paint: 0 };
  assert.throws(() => roadShapes(new ArrayBuffer(16), sizes), /Unexpected size/);
  assert.throws(() => roadShapes(new Uint8Array(16), sizes), /Unexpected size/);
});
