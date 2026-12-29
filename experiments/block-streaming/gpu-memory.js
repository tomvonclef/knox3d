// Estimate texel storage, including the last partial compression blocks.
// No row alignment, driver allocations or implicit swap-chain images.
export function textureSize(texture) {
  let { width, height, depthOrArrayLayers: layers, format } = texture;
  let x = 1, y = 1, bytes;
  const astc = /^astc-(\d+)x(\d+)-/.exec(format);
  if (astc) {
    x = Number(astc[1]);
    y = Number(astc[2]);
    bytes = 16;
  } else if (/^bc[1-7]/.test(format)) {
    x = y = 4;
    bytes = /^bc[14]/.test(format) ? 8 : 16;
  } else if (/^(r8|stencil8)/.test(format)) bytes = 1;
  else if (/^(rg8|r16|depth16)/.test(format)) bytes = 2;
  else if (/^(rgba8|bgra8|rg16|r32|rgb10a2|rg11b10|rgb9e5|depth24|depth32float$)/.test(format)) bytes = 4;
  else if (/^(rgba16|rg32|depth32float-stencil8)/.test(format)) bytes = 8;
  else if (/^rgba32/.test(format)) bytes = 16;
  else return null;
  let size = 0;
  for (let level = 0; level < texture.mipLevelCount; level++) {
    size += Math.ceil(width / x) * Math.ceil(height / y) * layers * bytes;
    width = Math.max(1, width >> 1);
    height = Math.max(1, height >> 1);
    if (texture.dimension === '3d') layers = Math.max(1, layers >> 1);
  }
  return size * texture.sampleCount;
}

// Instrument only this device, without keeping references to retired objects.
function track(device, method, totals, describe) {
  const create = device?.[method];
  if (!create) return () => null;
  try {
    device[method] = function (desc) {
      const resource = create.call(this, desc);
      if (!totals) return resource;
      try {
        const { bytes, group } = describe(resource), destroy = resource.destroy;
        let live = true;
        function change(sign) {
          totals.count += sign;
          if (bytes === null) totals.unknown += sign;
          else totals.bytes += sign * bytes;
          if (group) totals[group] += sign * bytes;
        }
        resource.destroy = function () {
          destroy.call(this);
          if (live && totals) change(-1);
          live = false;
        };
        change(1);
      } catch {
        totals = null;
      }
      return resource;
    };
  } catch {
    return () => null;
  }
  return () => totals;
}

export function trackMemory(engine) {
  const buffers = track(engine._device, 'createBuffer', { count: 0, bytes: 0, draw: 0, plants: 0 }, buffer => ({
    bytes: buffer.size,
    group: buffer.label === 'mesh-lod-draw-vertices' ? 'draw' : buffer.label?.startsWith('thin-instance-') ? 'plants' : null,
  }));
  const textures = track(engine._device, 'createTexture', { count: 0, bytes: 0, unknown: 0 }, texture => ({ bytes: textureSize(texture) }));
  return {
    get bufferBytes() { return buffers()?.bytes ?? null; },
    get drawBufferBytes() { return buffers()?.draw ?? null; },
    get thinInstanceBytes() { return buffers()?.plants ?? null; },
    get textures() { return textures()?.count ?? null; },
    get textureBytes() { return textures()?.unknown ? null : textures()?.bytes ?? null; },
    get unknownTextures() { return textures()?.unknown ?? null; },
    // These callbacks may release multiple objects. Their bytes are still
    // included in the live totals until destroy(), so never add them twice.
    get pendingRetirements() {
      let count = engine._retirements?.length ?? 0;
      if (engine._retiring) for (const batch of engine._retiring) count += batch.length;
      return count;
    },
  };
}
