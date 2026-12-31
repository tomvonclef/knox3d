// Every WebGPU device can sample one of these. Phones and Apple silicon use ASTC at two bits per pixel. Other desktops use BC1 at four.
// gpu is for sheets of colors. gpuLinear is for the -surface sheets, which hold measures.
export const formats = [
  { id: 'astc', gpu: 'astc-8x8-unorm-srgb', gpuLinear: 'astc-8x8-unorm', feature: 'texture-compression-astc', block: 8, bytes: 16 },
  { id: 'bc1', gpu: 'bc1-rgba-unorm-srgb', gpuLinear: 'bc1-rgba-unorm', feature: 'texture-compression-bc', block: 4, bytes: 8 },
];

export const sheetName = (albedo, format) => `${albedo}.${format.id}.gz.bin`;
// The roughness and metalness of a part in plain colors, a WebP laid out like the one that albedo names
export const swatchSurface = albedo => albedo.replace(/\.webp$/, '-surface.webp');
// Where a sheet has brick, and of which kinds: see brick.js. The same file for every device, a byte for each spot, top row first
export const brickMap = albedo => `${albedo}-brick.gz.bin`;

// The files that a block's row of the manifest names: those that every game needs, the full-size textures, and the sheets that say how
// rough and how metallic a surface is, and the maps of brick. A game can leave out the last three.
export function filesOf({ parts = [] } = {}) {
  const sheets = stem => formats.map(format => sheetName(stem, format));
  return {
    base: parts.flatMap(({ file, albedo, sheet, night }) => [file, ...(sheet ? sheets(albedo) : [albedo]), ...(night ? sheets(`${albedo}-night`) : [])]),
    full: parts.flatMap(({ albedo, full }) => (full ? sheets(`${albedo}-full`) : [])),
    surface: parts.flatMap(({ albedo, sheet, surface }) => (!surface ? [] : sheet ? sheets(`${albedo}-surface`) : [swatchSurface(albedo)])),
    brick: parts.flatMap(({ albedo, brick }) => (brick ? [brickMap(albedo)] : [])),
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
