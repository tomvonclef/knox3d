import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { formats } from '../src/blockTextures.js';
import { inspectMlod, ktx2Blocks, mixedColors } from '../tools/city/check.mjs';

const slot = 65536;
const table = 704;

// Allocation metadata only. The stored pages are each one slot on disk.
function fixture(sizes, coarse = 1) {
  const pages = sizes.length;
  const bytes = new Uint8Array((pages + 1) * slot + 7).subarray(7);
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  const write = (offset, value) => view.setUint32(offset, value, true);
  bytes.set(new TextEncoder().encode('MESHLOD\0'));
  write(8, 1);
  write(16, 0x01020304);
  write(20, 256);
  write(28, 7);
  write(32, 256);
  write(40, 448);
  write(48, (coarse + 1) * slot);
  write(56, bytes.length);
  write(180, pages);
  write(184, coarse);
  for (const [id, start, stored, decoded, stride] of [
    [6, table, pages * 64, pages * 64, 64],
    [7, slot, pages * slot, sizes.reduce((a, b) => a + b, 0), 0],
  ]) {
    const entry = 256 + (id - 1) * 64;
    write(entry, id);
    write(entry + 8, start);
    write(entry + 16, stored);
    write(entry + 24, decoded);
    write(entry + 32, pages);
    write(entry + 36, stride);
  }
  sizes.forEach((size, i) => {
    const row = table + i * 64;
    write(row, (i + 1) * slot);
    write(row + 8, slot);
    write(row + 16, size);
    write(row + 48, i < coarse ? 3 : 0);
  });
  return bytes;
}

test('a .mlod file gives the memory of its pages, each rounded up to whole slots', () => {
  assert.deepEqual(inspectMlod(fixture([slot + 4, 8])), { pinned: 2 * slot, total: 3 * slot, pages: 2 });
});

test('MLOD rejects inconsistent metadata and truncated files', () => {
  const invalid = fixture([slot, slot]);
  invalid[table + 48] = 0;
  for (const bytes of [invalid, fixture([0]), fixture([slot]).subarray(0, -1), fixture([5 * slot])]) {
    assert.throws(() => inspectMlod(bytes), /Invalid MLOD/);
  }
});

test('inspectMlod verifies the triangle count when expected', () => {
  const bytes = fixture([slot]);
  new DataView(bytes.buffer, bytes.byteOffset).setBigUint64(152, 42n, true);
  assert.deepEqual(inspectMlod(bytes, 42), { pinned: slot, total: slot, pages: 1 });
  assert.throws(() => inspectMlod(bytes, 41), /Invalid MLOD triangle count/);
});

// A wall of 24 windows, each a thin pane of one color with three bars of another. windows.mlod is from the converter as it is.
// windows-smeared.mlod is from before street-detail.patch turned off meshoptimizer's sloppy simplifier.
test('the colors of a converted part stay apart at every level of detail', async () => {
  const read = name => new Uint8Array(gunzipSync(readFileSync(new URL(`mlod/${name}.mlod.gz`, import.meta.url))));
  const good = read('windows'), smeared = read('windows-smeared');
  for (const file of [good, smeared]) inspectMlod(file, 1152);
  assert.equal(await mixedColors(good), 0);
  assert.equal(await mixedColors(smeared), 138);
});

const [astc, bc1] = formats;

// Header and level index for a 16 x 8 ASTC sheet. The smallest level comes first.
function ktx2(change = () => {}) {
  const bytes = new Uint8Array(296);
  const view = new DataView(bytes.buffer);
  bytes.set([0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const [offset, value] of [
    [12, 172],
    [20, 16],
    [24, 8],
    [36, 1],
    [40, 5],
  ])
    view.setUint32(offset, value, true);
  for (let i = 0; i < 5; i++) {
    const start = i ? 200 + 16 * (4 - i) : 264,
      size = i ? 16 : 32;
    view.setUint32(80 + i * 24, start, true);
    view.setUint32(88 + i * 24, size, true);
    bytes.fill(i + 1, start, start + size);
  }
  change(view, bytes);
  return bytes;
}

test('store the largest mip level first, without the container', () => {
  const blocks = ktx2Blocks(ktx2(), astc, [16, 8]);
  assert.equal(blocks.length, 96);
  assert.deepEqual(
    [0, 31, 32, 48, 64, 80].map(i => blocks[i]),
    [1, 1, 2, 3, 4, 5],
  );
});

test('reject sheets that are truncated, linear, misaligned or missing mipmaps', () => {
  for (const [change, message] of [
    [
      (v, b) => {
        b[0] = 0;
      },
      /identifier/,
    ],
    [v => v.setUint32(40, 1, true), /mip levels/],
    [v => v.setUint32(44, 2, true), /format/],
    [v => v.setUint32(12, 171, true), /format/],
    [v => v.setUint32(88, 500, true), /level 0/],
    [v => v.setUint32(20, 15, true), /dimensions/],
  ])
    assert.throws(() => ktx2Blocks(ktx2(change), astc, [16, 8]), message);
  assert.throws(
    () =>
      ktx2Blocks(
        ktx2(v => v.setUint32(20, 12, true)),
        astc,
        [12, 8],
      ),
    /alignment/,
  );
  assert.throws(() => ktx2Blocks(ktx2(), bc1, [16, 8]), /format/);
});

test('sheets of measures must be linear, and sheets of colors must not', () => {
  const linear = ktx2(v => v.setUint32(12, 171, true));
  assert.equal(ktx2Blocks(linear, astc, [16, 8], true).length, 96);
  assert.throws(() => ktx2Blocks(linear, astc, [16, 8]), /format/);
  assert.throws(() => ktx2Blocks(ktx2(), astc, [16, 8], true), /format/);
});
