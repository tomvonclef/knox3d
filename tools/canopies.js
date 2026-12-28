// A texture sheet at street density cannot resolve a 45 mm hole pattern.
// Repeat one short stretch of the Henley screen, with a rolling line of
// hills between the two hole sizes. Mipmaps average out the holes at range.
import { Matrix3, Vector3 } from 'three';
import { weld } from './glb.js';

const cells = 128, pitch = .045, span = cells * pitch;

async function perforations() {
  const step = 8, size = cells * step;
  const canvas = new OffscreenCanvas(size, size), p = canvas.getContext('2d');
  p.fillStyle = '#fff';
  p.fillRect(0, 0, size, size);
  p.globalCompositeOperation = 'destination-out';
  p.globalAlpha = 254 / 255; // retain white RGB in the holes for texture filtering
  for (let j = 0; j < cells; j++) {
    const h = (.75 * cells - j - .5) * pitch;
    for (let i = 0; i <= cells; i++) {
      const x = i + (j % 2 ? 0 : .5), a = x / cells * 2 * Math.PI;
      const ridge = 1.64 + .39 * Math.sin(a) + .14 * Math.cos(3 * a);
      p.beginPath();
      p.arc(x * step, (j + .5) * step, step * Math.sqrt((h > ridge ? .24 : .05) / Math.PI), 0, 2 * Math.PI);
      p.fill();
    }
  }
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}

// Preserve the single named assembly and both sides of its thin sheets.
// Geometry colors and material properties are already in linear space.
export async function addCanopies(glb, root, mesh, cx, cz, makeMask = perforations) {
  const { attributes: a, index, drawRange } = mesh.geometry;
  const end = Math.min(index?.count ?? a.position.count, drawRange.start + drawRange.count);
  const panels = mesh.userData.glassPanels;
  const normalMatrix = new Matrix3().getNormalMatrix(mesh.matrixWorld);
  const parts = new Map(), v = new Vector3();
  let triangles = 0;
  for (let i = drawRange.start; i + 2 < end; i += 3) {
    const first = index ? index.getX(i) : i, screen = !panels && a.aM.getW(first) === 30;
    const roughness = a.aM.getX(first), metalness = a.aM.getY(first);
    const key = [screen, roughness, metalness].join();
    if (!parts.has(key)) {
      const pbr = { metallicFactor: metalness, roughnessFactor: roughness, baseColorFactor: [1, 1, 1, panels ? mesh.material.opacity : screen ? 1 : .82] };
      if (screen) pbr.baseColorTexture = { index: glb.texture(await makeMask(), 'image/png', 'henley_perforations', true) };
      const material = glb.material({
        name: panels ? mesh.name : screen ? 'henley_screen' : 'henley_glass_' + Math.round(roughness * 100),
        alphaMode: 'BLEND', doubleSided: true, pbrMetallicRoughness: pbr,
        emissiveFactor: [0, 0, 0],
        extras: panels ? undefined : { nightEmissiveFactor: screen ? [.14, .23, .18] : [.11, .22, .17], nightEmissiveStrength: 1 }
      });
      parts.set(key, { material, position: [], normal: [], color: [], uv: screen ? [] : null });
    }
    const part = parts.get(key);
    for (let j = i; j < i + 3; j++) {
      const id = index ? index.getX(j) : j;
      v.fromBufferAttribute(a.position, id);
      if (screen) {
        const [x, z, dx, dz] = mesh.userData.screenFrame;
        const s = (v.x - x) * dx + (v.z - z) * dz;
        const h = v.y - 29.05 - .0156 * Math.max(s, 0);
        part.uv.push(s / span, .75 - h / span);
      }
      v.applyMatrix4(mesh.matrixWorld);
      part.position.push(v.x - cx, v.y, v.z - cz);
      v.fromBufferAttribute(a.normal, id).applyNormalMatrix(normalMatrix);
      part.normal.push(v.x, v.y, v.z);
      part.color.push(a.color.getX(id), a.color.getY(id), a.color.getZ(id));
    }
    triangles++;
  }
  if (triangles) {
    const primitives = Array.from(parts.values(), p => ({ ...weld(p), material: p.material }));
    glb.node({ name: mesh.name, mesh: glb.mesh(mesh.name, primitives) }, root);
  }
  return triangles;
}
