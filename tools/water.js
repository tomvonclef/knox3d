// A still water surface for glTF. Use the viewer's pond triangles (including
// any islands), and intersect the river level with the block's actual ground.
import { Vector3 } from 'three';
import { rng } from '../src/common.js';
import { weld } from './glb.js';

const PERIOD = 12; // metres per normal map, anchored at the map origin

// Cut one convex polygon against an axis-aligned plane. Reuse vertices
// exactly on the edge, including on a shared edge between two blocks.
function clip(points, axis, limit, side) {
  const out = [];
  let a = points.at(-1);
  for (const b of points) {
    const da = (a[axis] - limit) * side, db = (b[axis] - limit) * side;
    if (da * db < 0) {
      const p = a.clone().lerp(b, da / (da - db));
      p[axis] = limit;
      out.push(p);
    }
    if (db >= 0) out.push(b);
    a = b;
  }
  return out;
}

export function waterGeometry(mesh, [west, north, east, south], terrain) {
  const cx = (west + east) / 2, cz = (north + south) / 2;
  const position = [], normal = [], uv = [];
  function surface(poly, level) {
    for (let i = 2; i < poly.length; i++) {
      const a = poly[0], b = poly[i - 1], c = poly[i];
      const area = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
      if (Math.abs(area) < 1e-8) continue;
      for (const p of area > 0 ? [a, b, c] : [a, c, b]) {
        position.push(p.x - cx, level ?? p.y, p.z - cz);
        normal.push(0, 1, 0);
        uv.push(p.x / PERIOD, p.z / PERIOD);
      }
    }
  }

  const level = mesh.matrixWorld.elements[13];
  if (mesh.userData.water === 'river') {
    // Follow the same triangles as the ground even for custom blocks
    // whose edges fall between grid lines.
    for (let i = 0; i < terrain.length; i += 9) {
      if (Math.min(terrain[i + 1], terrain[i + 4], terrain[i + 7]) >= level) continue;
      const tri = [i, i + 3, i + 6].map(j => new Vector3().fromArray(terrain, j));
      // The centimeter grid decodes to floats. A vertex at the waterline
      // can otherwise leave a sliver that collapses when vertices weld.
      for (const p of tri) if (Math.abs(p.y - level) < 1e-5) p.y = level;
      if (tri.some(p => p.y < level)) surface(clip(tri, 'y', level, -1), level);
    }
  } else {
    // A long lake triangle can cover several blocks, even when its
    // center and all three vertices lie outside the requested block.
    // A stream keeps the height of each vertex as it runs downhill.
    const g = mesh.geometry, p = g.attributes.position;
    const at = i => new Vector3().fromBufferAttribute(p, g.index ? g.index.getX(i) : i).applyMatrix4(mesh.matrixWorld);
    for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
      let poly = clip([at(i), at(i + 1), at(i + 2)], 'x', west, 1);
      poly = clip(poly, 'x', east, -1);
      poly = clip(poly, 'z', north, 1);
      surface(clip(poly, 'z', south, -1));
    }
  }
  if (!position.length) return null;
  const geometry = weld({ position, normal, uv });
  // U runs east, V south. With an upward normal the bitangent is -N×T.
  const tangent = new Float32Array(geometry.position.length / 3 * 4);
  for (let i = 0; i < tangent.length; i += 4) tangent.set([1, 0, 0, -1], i);
  return { ...geometry, tangent };
}

// Superpose waves with whole numbers of cycles across the texture, so both
// slopes repeat without a seam. Let the importing scene supply reflections.
async function ripples() {
  const n = 256, canvas = new OffscreenCanvas(n, n), ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(n, n), rand = rng(1982);
  const waves = Array.from({ length: 48 }, (_, i) => {
    const angle = rand() * Math.PI, k = 4 * 20 ** (i / 48);
    return [Math.round(k * Math.cos(angle) * .65), Math.round(k * Math.sin(angle)), rand() * Math.PI * 2, .024 / k];
  });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let x = 0, z = 0;
    for (const [u, v, phase, amp] of waves) {
      const slope = amp * Math.cos((u * i + v * j) * 2 * Math.PI / n + phase);
      x += u * slope;
      z += v * slope;
    }
    const scale = 127.5 / Math.hypot(x, z, 1);
    pixels.data.set([127.5 + x * scale, 127.5 + z * scale, 127.5 + scale, 255], (j * n + i) * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}

export async function addWater(glb, root, meshes, box, terrain) {
  const colors = { lake: [.018, .095, .087], pond: [.046, .078, .061], river: [.05, .052, .026] };
  const materials = new Map();
  let texture, triangles = 0;
  for (const [i, mesh] of meshes.entries()) {
    const geometry = waterGeometry(mesh, box, terrain);
    if (!geometry) continue;
    const kind = mesh.userData.water, name = kind === 'pond' ? 'pond_' + i : kind;
    texture ??= glb.texture(await ripples(), 'image/png', 'water_normal', true);
    if (!materials.has(kind)) materials.set(kind, glb.material({
      name: kind + '_water',
      pbrMetallicRoughness: { baseColorFactor: [...colors[kind], 1], metallicFactor: 0, roughnessFactor: .19 },
      normalTexture: { index: texture, scale: kind === 'river' ? 1 : .7 }
    }));
    glb.node({ name, mesh: glb.mesh(name, [{ ...geometry, material: materials.get(kind) }]) }, root);
    triangles += geometry.index.length / 3;
  }
  return triangles;
}
