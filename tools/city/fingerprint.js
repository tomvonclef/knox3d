// Browser side. Hash the actual export selection before charting, drawing or compressing.
// Exclude random Three.js IDs and offsets into city-wide buffers.
import { ShaderLib } from 'three';

async function digest(data) {
  const bytes = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

// A material's own shader code, which paints it and places its lamps
function codeOf(material) {
  const { vertexShader, fragmentShader } = ShaderLib.physical, shader = { vertexShader, fragmentShader, uniforms: {}, defines: {} };
  material.onBeforeCompile?.(shader);
  return digest(new TextEncoder().encode(shader.vertexShader + shader.fragmentShader));
}

export async function fingerprint({ byMat, pics, canopies, water, trees }) {
  const inputs = [];
  for (const { kind, own, mat, a, size, frames, frame } of byMat.values()) {
    // Color.toJSON rounds to 8-bit sRGB. Baking uses the original linear components.
    inputs.push([kind, own, mat.side, mat.vertexColors, mat.userData.bakeTop, mat.userData.paint, mat.userData.facade, frames.map(({ matrix }) => matrix.elements), await digest(new Int32Array(frame)),
      mat.color?.toArray(), mat.emissive?.toArray(), mat.emissiveIntensity, mat.opacity, mat.alphaTest,
      mat.roughness, mat.metalness, mat.defines, await codeOf(mat)]);
    for (const [name, values] of a) inputs.push([name, size.get(name), await digest(new Float64Array(values))]);
  }
  for (const meshes of [pics, canopies, water]) {
    inputs.push(meshes.length);
    for (const { name, geometry, matrixWorld, material, userData } of meshes) {
      inputs.push([name, matrixWorld.elements, userData.screenFrame, userData.water,
        material.side, material.alphaTest, material.userData.night, geometry.drawRange]);
      if (material.userData.bakeNight) inputs.push(await codeOf(material)); // the export runs it over the picture
      if (userData.glassPanels) inputs.push(['glassPanels', material.opacity]);
      if (geometry.index) inputs.push(await digest(geometry.index.array));
      for (const [key, attr] of Object.entries(geometry.attributes))
        inputs.push([key, attr.itemSize, attr.normalized, await digest(attr.array)]);
      if (meshes === pics) {
        const { image, flipY } = material.map, { width, height } = image;
        const ctx = new OffscreenCanvas(width, height).getContext('2d');
        ctx.drawImage(image, 0, 0);
        inputs.push([width, height, flipY, await digest(ctx.getImageData(0, 0, width, height).data)]);
      }
    }
  }
  for (const { m, ids } of trees) {
    inputs.push([m.geometry.userData.kind, ids.length]);
    for (const attr of [m.instanceMatrix, m.instanceColor]) {
      if (!attr) continue;
      const n = attr.itemSize, selected = new Float32Array(ids.length * n);
      ids.forEach((id, i) => selected.set(attr.array.subarray(id * n, id * n + n), i * n));
      inputs.push(await digest(selected));
    }
  }
  return digest(new TextEncoder().encode(JSON.stringify(inputs)));
}
