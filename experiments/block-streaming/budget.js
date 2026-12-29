import { mipChain } from '../../src/blockTextures.js';

export const MiB = 1024 * 1024;

// Reserve the complete page arena and all uploaded albedo levels. MeshLoD
// expands three 16-byte draw records per triangle. Allow twice the source
// triangles for a hierarchy, plus headroom for selection and per-part state.
export function blockBytes(tile, format) {
  let bytes = 0;
  for (const part of tile.parts) {
    const texture = part.sheet ? mipChain(...part.sheet, format).bytes : part.textureBytes;
    const draw = part.triangles * 48 * (part.exact ? 1 : 2);
    bytes += part.total + texture + draw + Math.ceil(part.total / 8) + 8192;
  }
  if (!Number.isSafeInteger(bytes) || bytes <= 0) throw new Error('Invalid GPU cost for ' + tile.id);
  return bytes;
}
