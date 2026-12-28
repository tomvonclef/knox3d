import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mipChain } from '../../src/blockTextures.js';

// Checks a .mlod file from MegameshCLI v0.1.0 (include/mlod_format.h) and returns its GPU memory in bytes: of the
// coarse pages that are always loaded (pinned) and of everything (total).
// Lite checks the rest when it loads the file.
const slot = 64 * 1024;
const CORNER = 24; // bytes: place, normal, place in the texture, and four spare

function check(ok, field) {
  if (!ok) throw new Error('Invalid MLOD ' + field);
}

export function inspectMlod(bytes, triangles) {
  check(bytes instanceof Uint8Array && bytes.byteLength >= 256, 'header');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = offset => view.getUint32(offset, true);
  const u64 = offset => Number(view.getBigUint64(offset, true));
  check(String.fromCharCode(...bytes.subarray(0, 8)) === 'MESHLOD\0', 'magic');
  check(u32(8) === 1 && u32(16) === 0x01020304 && u32(20) === 256, 'format');
  check(u64(56) === bytes.byteLength, 'file size');
  if (triangles !== undefined) check(u64(152) === triangles, 'triangle count');

  // The converter writes seven 64-byte directory records in section ID order.
  const directory = u64(32);
  check(u32(28) === 7 && directory === 256 && u64(40) === 7 * 64 && directory + 7 * 64 <= bytes.byteLength, 'directory');
  const table = directory + 5 * 64;
  const data = table + 64;
  const pages = u32(180);
  const coarse = u32(184);
  check(coarse > 0 && coarse <= pages, 'page counts');
  const start = u64(table + 8);
  let offset = u64(data + 8);
  check(
    u32(table) === 6 &&
      u32(table + 32) === pages &&
      u32(table + 36) === 64 &&
      u64(table + 16) === pages * 64 &&
      start >= data + 64 &&
      start % 64 === 0 &&
      start + pages * 64 <= offset,
    'page table',
  );
  check(u32(data) === 7 && u32(data + 32) === pages && offset % slot === 0 && offset + u64(data + 16) === bytes.byteLength, 'data section');

  let pinned = 0, total = 0, decoded = 0;
  for (let i = 0; i < pages; i++) {
    const row = start + i * 64;
    const stored = u32(row + 8);
    const size = u32(row + 16);
    check(u64(row) === offset && stored > 0 && stored <= 4 * slot && stored % slot === 0 && offset + stored <= bytes.byteLength, 'page range');
    check(size > 0 && size <= 4 * slot && size % 4 === 0, 'decoded size');
    check(u32(row + 48) === (i < coarse ? 3 : 0), 'coarse page flags');
    offset += stored;
    decoded += size;
    // Each page needs contiguous slots. Rounding the sum can underallocate.
    total += Math.ceil(size / slot) * slot;
    if (i + 1 === coarse) {
      check(offset === u64(48), 'bootstrap size');
      pinned = total;
    }
  }
  check(offset === bytes.byteLength && decoded === u64(data + 24), 'page totals');

  return { pinned, total, pages };
}

// Counts the triangles, at every level of detail, that span two colors. In a part with plain colors, each triangle starts at one
// point of the palette, and the converter keeps the borders between colors. Any mixed triangle means the converter has stopped
// preserving shapes too, as when it tore holes in towers. Give it a file that inspectMlod() accepts.
export async function mixedColors(bytes) {
  await MeshoptDecoder.ready;
  const file = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), pages = file.getUint32(180, true);
  const table = Number(file.getBigUint64(256 + 5 * 64 + 8, true));
  let mixed = 0;
  for (let i = 0; i < pages; i++) {
    const start = Number(file.getBigUint64(table + i * 64, true)), page = new DataView(bytes.buffer, bytes.byteOffset + start, bytes.byteLength - start), u32 = offset => page.getUint32(offset, true);
    check(u32(0) === 0x47504c4d && u32(48) === CORNER && u32(52) === 2, 'page header'); // MLPG
    const unpack = (count, stride, at, size, mode) => {
      const out = new Uint8Array(count * stride);
      MeshoptDecoder.decodeGltfBuffer(out, count, stride, bytes.subarray(start + at, start + at + size), mode);
      return new DataView(out.buffer);
    };
    const corners = unpack(u32(16), CORNER, u32(24), u32(28), 'ATTRIBUTES'), indices = unpack(u32(20), 2, u32(36), u32(40), 'TRIANGLES');
    const color = k => corners.getUint32(indices.getUint16(k * 2, true) * CORNER + 16, true); // its place in the palette
    for (let k = 0; k < u32(20); k += 3) if (color(k) !== color(k + 1) || color(k) !== color(k + 2)) mixed++;
  }
  return mixed;
}

// Take the blocks out of a Khronos KTX2 file from the encoder. Check the
// format, so a sheet can't upload in the wrong color space or lack mipmaps.
const vulkan = { astc: [172], bc1: [132, 134] }, vulkanLinear = { astc: [171], bc1: [131, 133] };
export function ktx2Blocks(bytes, format, [width, height], linear = false) {
  const ok = (value, field) => {
    if (!value) throw new Error('Invalid KTX2 ' + field);
  };
  ok(bytes instanceof Uint8Array && bytes.byteLength >= 104, 'header');
  const id = [0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a];
  ok(
    id.every((b, i) => bytes[i] === b),
    'identifier',
  );
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = offset => view.getUint32(offset, true);
  ok((linear ? vulkanLinear : vulkan)[format.id].includes(u32(12)) && u32(44) === 0, 'format');
  ok(u32(20) === width && u32(24) === height, 'dimensions');
  // WebGPU requires whole blocks at the largest level.
  ok(width % format.block === 0 && height % format.block === 0, 'block alignment');
  ok(u32(28) === 0 && u32(32) === 0 && u32(36) === 1, 'texture type');
  const chain = mipChain(width, height, format);
  ok(u32(40) === chain.levels.length, 'mip levels');
  const out = new Uint8Array(chain.bytes);
  for (const [i, { offset, size }] of chain.levels.entries()) {
    const start = Number(view.getBigUint64(80 + i * 24, true));
    ok(Number(view.getBigUint64(88 + i * 24, true)) === size && start + size <= bytes.byteLength, 'level ' + i);
    out.set(bytes.subarray(start, start + size), offset);
  }
  return out;
}
