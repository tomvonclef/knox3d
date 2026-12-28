// Work on finished triangles, after model builders have used their original
// offsets. Test for zero area without a tolerance so thin trim survives.
import { BufferAttribute } from 'three';

function collapsed(p, i) {
  const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2];
  const x = p[i + 6] - p[i], y = p[i + 7] - p[i + 1], z = p[i + 8] - p[i + 2];
  return b * z === c * y && c * x === a * z && a * y === b * x;
}

// Street tiles have overlapping camera and shadow draws. Keep both in the
// same order and translate every boundary, including removable roof units.
export function trimStreetTile(g, visibleOnly, shared) {
  const p = g.attributes.position.array;
  let offsets;
  for (let i = 0; i < p.length; i += 9) {
    const skip = collapsed(p, i);
    if (skip && !offsets) offsets = new Uint32Array(p.length / 9 + 1);
    if (offsets) offsets[i / 9 + 1] = offsets[i / 9] + (skip ? 3 : 0);
  }
  const at = i => offsets ? i - offsets[i / 3] : i;
  if (offsets) {
    for (const unit of g.userData.roofUnits ?? []) {
      for (const [start, count] of [['start', 'count'], ['shadowStart', 'shadowCount']]) {
        unit[count] = at(unit[start] + unit[count]) - at(unit[start]);
        unit[start] = at(unit[start]);
      }
    }
    for (const [name, attr] of Object.entries(g.attributes)) {
      const a = attr.array, step = attr.itemSize * 3;
      const out = new a.constructor(at(attr.count) * attr.itemSize);
      let start = 0;
      for (let i = 0; i < attr.count / 3; i++) {
        if (offsets[i] === offsets[i + 1]) continue;
        out.set(a.subarray(start * step, i * step), at(start * 3) * attr.itemSize);
        start = i + 1;
      }
      out.set(a.subarray(start * step), at(start * 3) * attr.itemSize);
      g.setAttribute(name, new BufferAttribute(out, attr.itemSize, attr.normalized));
    }
  }
  const end = at(visibleOnly + shared), start = at(visibleOnly);
  return { end, start, shadowCount: at(p.length / 3) - start };
}

// Use the full bit pattern of every attribute. A matching position alone
// would erase sharp edges, material seams and building identifiers.
function vertexTable(attributes, count) {
  const fields = attributes.map(({ array, itemSize }) => ({
    bits: new Uint32Array(array.buffer, array.byteOffset, array.length), size: itemSize,
  }));
  // Each slot stores an index plus one. Zero means empty. A collision
  // advances to the next slot after checking the actual attribute values.
  const slots = new Uint32Array(2 ** Math.ceil(Math.log2(count * 1.5)));
  const mask = slots.length - 1, source = new Uint32Array(count);
  let used = 0;
  function same(a, b) {
    for (const { bits, size } of fields)
      for (let j = 0; j < size; j++) if (bits[a * size + j] !== bits[b * size + j]) return false;
    return true;
  }
  function vertex(i) {
    let hash = 1;
    for (const { bits, size } of fields)
      for (let j = 0; j < size; j++) hash = Math.imul(hash ^ bits[i * size + j], 16777619);
    let slot = (hash ^ (hash >>> 16)) & mask;
    while (slots[slot]) {
      const id = slots[slot] - 1;
      if (same(i, source[id])) return id;
      slot = (slot + 1) & mask;
    }
    source[used] = i;
    slots[slot] = used + 1;
    return used++;
  }
  return { vertex, source, get count() { return used; } };
}

// Keep the first occurrence of each ordered triple. Never merge across
// removable equipment boundaries, even if a unit touches a permanent face.
export function packTriangles(g) {
  const attrs = Object.values(g.attributes), { position } = g.attributes;
  if (g.index || g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity ||
      !position?.count || position.itemSize !== 3 || position.count % 3 || Object.keys(g.morphAttributes).length ||
      attrs.some(a => !a.isBufferAttribute || a.isInstancedBufferAttribute || a.count !== position.count ||
        !(a.array instanceof Float32Array))) return;
  const n = position.count, verts = vertexTable(attrs, n), indices = new Uint32Array(n);
  // Face slots also use one-based offsets. Slots from a prior section
  // count as empty so roof equipment never shares ownership with a wall.
  const faces = new Uint32Array(2 ** Math.ceil(Math.log2(n))), mask = faces.length - 1;
  let end = 0, boundary = 0;
  const offsets = new Map();
  for (const { start, count } of g.userData.roofUnits ?? []) {
    offsets.set(start, 0);
    offsets.set(start + count, 0);
  }
  for (let i = 0; i < n; i += 3) {
    if (offsets.has(i)) {
      boundary = end;
      offsets.set(i, end);
    }
    // Building shadow callbacks capture a fixed prefix in city.js.
    // Share vertices there without changing any triangle offsets.
    if (g.attributes.aW) {
      for (let j = i; j < i + 3; j++) indices[end++] = verts.vertex(j);
      continue;
    }
    if (collapsed(position.array, 3 * i)) continue;
    const a = verts.vertex(i), b = verts.vertex(i + 1), c = verts.vertex(i + 2);
    let slot = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mask;
    while (faces[slot] > boundary) {
      const j = faces[slot] - 1;
      if (indices[j] === a && indices[j + 1] === b && indices[j + 2] === c) break;
      slot = (slot + 1) & mask;
    }
    if (faces[slot] > boundary) continue;
    faces[slot] = end + 1;
    indices[end++] = a;
    indices[end++] = b;
    indices[end++] = c;
  }
  const width = attrs.reduce((sum, a) => sum + a.itemSize * 4, 0);
  const Index = verts.count >= 65535 ? Uint32Array : Uint16Array;
  if (end === n && (n - verts.count) * width <= end * Index.BYTES_PER_ELEMENT) return;
  offsets.set(n, end);
  if (g.userData.roofUnits) g.userData.roofUnits = g.userData.roofUnits.map(({ start, count }) =>
    ({ start: offsets.get(start), count: offsets.get(start + count) - offsets.get(start) }));
  for (const [name, attr] of Object.entries(g.attributes)) {
    const size = attr.itemSize, out = new Float32Array(verts.count * size);
    for (let i = 0; i < verts.count; i++) {
      const from = verts.source[i] * size;
      for (let j = 0; j < size; j++) out[i * size + j] = attr.array[from + j];
    }
    g.setAttribute(name, new BufferAttribute(out, size, attr.normalized));
  }
  g.setIndex(new BufferAttribute(new Index(indices.subarray(0, end)), 1));
}

export function packScene(root) {
  const seen = new Set();
  root.traverse(m => {
    if (!m.isMesh || !m.material.isMeshStandardMaterial || seen.has(m.geometry)) return;
    const g = m.geometry, a = g.attributes;
    if (m.material.transparent || !(a.aM || a.aW || a.aD)) return;
    seen.add(g);
    packTriangles(g);
  });
}
