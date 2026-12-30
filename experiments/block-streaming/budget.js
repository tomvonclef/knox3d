import { mipChain } from '../../src/blockTextures.js';

export const MiB = 1024 * 1024;

// Reserve the complete page arena and all uploaded albedo levels. MeshLoD
// expands three 16-byte draw records per triangle. Allow twice the source
// triangles for a hierarchy, plus headroom for selection and per-part state.
export function blockCost(tile, format, plants = 0) {
  let shared = 0, copyBytes = plants;
  for (const part of tile.parts) {
    const texture = part.sheet ? mipChain(...part.sheet, format).bytes : part.textureBytes;
    const draw = part.triangles * 48 * (part.exact ? 1 : 2);
    shared += part.total + texture;
    copyBytes += draw + Math.ceil(part.total / 8) + 8192;
  }
  const gpuBytes = shared + copyBytes;
  if (!Number.isSafeInteger(gpuBytes) || gpuBytes <= 0) throw new Error('Invalid GPU cost for ' + tile.id);
  return { gpuBytes, copyBytes };
}
