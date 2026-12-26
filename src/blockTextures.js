// Every WebGPU device can sample one of these. Phones and Apple silicon use ASTC at two bits per pixel. Other desktops use BC1 at four.
export const formats = [
  { id: 'astc', gpu: 'astc-8x8-unorm-srgb', feature: 'texture-compression-astc', block: 8, bytes: 16 },
  { id: 'bc1', gpu: 'bc1-rgba-unorm-srgb', feature: 'texture-compression-bc', block: 4, bytes: 8 },
];

export const sheetName = (albedo, format) => `${albedo}.${format.id}.gz.bin`;

// The files that a block's row of the manifest names: those that every game needs, and the full-size textures.
export function filesOf({ parts = [] } = {}) {
  const sheets = stem => formats.map(format => sheetName(stem, format));
  return {
    base: parts.flatMap(({ file, albedo, sheet, night }) => [file, ...(sheet ? sheets(albedo) : [albedo]), ...(night ? sheets(`${albedo}-night`) : [])]),
    full: parts.flatMap(({ albedo, full }) => (full ? sheets(`${albedo}-full`) : [])),
  };
}

// A sheet file holds its complete mip chain, largest level first, and no header.
// Both the converter and the game work out the layout from its size.
export function mipChain(width, height, { block, bytes }) {
  const levels = [];
  let offset = 0;
  for (;; width = Math.max(1, width >> 1), height = Math.max(1, height >> 1)) {
    const columns = Math.ceil(width / block), rows = Math.ceil(height / block);
    const size = columns * rows * bytes;
    levels.push({ width: columns * block, height: rows * block, bytesPerRow: columns * bytes, offset, size });
    offset += size;
    if (width === 1 && height === 1) return { levels, bytes: offset };
  }
}
