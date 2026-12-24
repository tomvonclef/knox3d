// Match the frame in bake.js, including on slopes where the projected
// chart axis differs from a tangent reconstructed from a single triangle.
import { Vector3 } from 'three';
import { weld } from './glb.js';

const east = [1, 0, 0], up = [0, 1, 0];

// Thin trim at Southern Station can have zero source normals. Recover the
// face direction before welding so adjacent faces retain their own frames.
function repairNormals(soup) {
  const { position, normal } = soup;
  let fixed;
  for (let i = 0; i < normal.length; i += 3) {
    if (normal[i] || normal[i + 1] || normal[i + 2]) continue;
    fixed ??= normal.slice();
    const base = i - i % 9;
    const a = new Vector3().fromArray(position, base);
    const b = new Vector3().fromArray(position, base + 3);
    const c = new Vector3().fromArray(position, base + 6);
    const face = b.sub(a).cross(c.sub(a));
    // A fully collapsed face has no direction and covers no pixels.
    if (!face.lengthSq()) face.set(0, 1, 0);
    face.normalize().toArray(fixed, i);
  }
  return fixed ? { ...soup, normal: fixed } : soup;
}

// One chart U axis per triangle. The ground has a single eastward axis.
// A null entry is a colour swatch, shared between unrelated surfaces.
export function weldBaked(soup, axes) {
  if (axes && axes.length * 9 !== soup.position.length) throw Error('Expected one bake axis per triangle');
  // Triangles in the same chart share the same axis array. Store just a
  // small group number in each weld key, then compute one frame per vertex.
  const ids = new Map();
  const groups = axes?.map(axis => {
    if (!ids.has(axis)) ids.set(axis, ids.size);
    return ids.get(axis);
  });
  const g = weld(repairNormals(soup), groups);
  const tangent = new Float32Array(g.normal.length / 3 * 4);
  const n = new Vector3(), t = new Vector3();
  for (let i = 0; i < g.index.length; i++) {
    const vertex = g.index[i], j = vertex * 4;
    if (tangent[j + 3]) continue;
    n.fromArray(g.normal, 3 * vertex).normalize();
    const axis = axes ? axes[Math.floor(i / 3)] : east;
    if (axis) {
      t.fromArray(axis);
      t.addScaledVector(n, -t.dot(n));
    }
    // Use the swatch frame also for thin trim seen edge-on in its chart.
    if (!axis || t.lengthSq() < 1e-12) t.fromArray(Math.abs(n.y) < .9 ? up : east).cross(n);
    t.normalize().toArray(tangent, j);
    // The image and its V coordinates both flip at export. The green
    // channel still encodes dot(normal, cross(bN,bT)) in the bake shader.
    tangent[j + 3] = 1;
  }
  return { ...g, tangent };
}
