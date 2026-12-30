import {
  acquireTexture, createPbrMaterial, createTexture2DFromExternalImage, releaseTexture, updateTextureRegion,
} from '@babylonjs/lite';
import { mipChain, sheetName } from '../../src/blockTextures.js';

// Submit the write during the engine's allowance. Finish any asynchronous
// validation in the loader without holding up the render loop.
async function writeTexture(pacing, bytes, signal, submit) {
  if (pacing?.schedule) {
    let result;
    await pacing.schedule(bytes, () => { result = submit(); }, signal);
    return result;
  }
  if (pacing) await pacing.upload(bytes, signal);
  signal.throwIfAborted();
  return submit();
}

async function swatches(engine, response, signal, pacing) {
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  try {
    // The palette has one cell per color. Mipmaps would blend adjacent cells.
    return await writeTexture(pacing, bitmap.width * bitmap.height * 4, signal, () =>
      createTexture2DFromExternalImage(engine, bitmap, { srgb: true, invertY: false, mipMaps: false }));
  } finally {
    bitmap.close();
  }
}

async function sheet(engine, response, signal, format, [width, height], pacing) {
  // Static hosts may serve the packed file without an HTTP encoding.
  const body = response.headers.get('content-encoding') === 'gzip' ? response :
    new Response(response.body.pipeThrough(new DecompressionStream('gzip'), { signal }));
  const data = new Uint8Array(await body.arrayBuffer());
  const { levels, bytes } = mipChain(width, height, format);
  if (data.byteLength !== bytes) throw new Error(`Unexpected texture size for ${response.url}`);
  // Wait before opening the device error scopes. Another load can run while we yield.
  return writeTexture(pacing, bytes, signal, () => uploadSheet(engine, width, height, format, levels, data));
}

async function uploadSheet(engine, width, height, format, levels, data) {
  // Lite can upload compressed regions but has no 2D factory for a raw mip chain.
  const device = engine._device;
  let texture, result;
  device.pushErrorScope('validation');
  device.pushErrorScope('out-of-memory');
  try {
    try {
      texture = device.createTexture({
        size: [width, height], format: format.gpu, mipLevelCount: levels.length,
        usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
      });
      const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 4 });
      result = { texture, view: texture.createView(), sampler, width, height };
      for (const [mipLevel, level] of levels.entries()) {
        updateTextureRegion(engine, result, data, { ...level, dataOffset: level.offset, mipLevel });
      }
    } finally {
      const errors = await Promise.all([device.popErrorScope(), device.popErrorScope()]);
      const failure = errors.find(Boolean);
      if (failure) throw new Error(failure.message);
    }
    acquireTexture(result);
    return result;
  } catch (error) {
    texture?.destroy();
    throw error;
  }
}

export async function loadPartMaterial(engine, part, baseURL, signal, format, pacing) {
  const file = part.sheet ? sheetName(part.albedo, format) + '?gzip' : part.albedo;
  const response = await fetch(new URL(file, baseURL), { signal: pacing?.deadline?.(signal) ?? signal });
  if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`);
  let texture = part.sheet ? await sheet(engine, response, signal, format, part.sheet, pacing) :
    await swatches(engine, response, signal, pacing);
  function dispose() {
    if (texture) releaseTexture(texture);
    texture = null;
  }
  try {
    signal.throwIfAborted();
    const material = createPbrMaterial({
      baseColorTexture: texture, roughnessFactor: part.water ? .16 : .89, metallicFactor: 0, doubleSided: !part.signs,
    });
    return { material, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
