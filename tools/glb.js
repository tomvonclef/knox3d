// A small glTF 2.0 writer. Collects buffers, images, materials, meshes and nodes, and packs one .glb file.
export class Glb {
  constructor(asset = {}) { this.j = { asset: { version: '2.0', generator: 'knoxville-model', ...asset }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], images: [], textures: [], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }, { magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] }; this.parts = []; this.n = 0; this.ext = new Set(); }
  view(bytes, target) { const b = new Uint8Array(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength), v = { buffer: 0, byteOffset: this.n, byteLength: b.length }; if (target) v.target = target; this.parts.push(b); this.n += b.length; const p = -this.n & 3; if (p) { this.parts.push(new Uint8Array(p)); this.n += p; } return this.j.bufferViews.push(v) - 1; }
  accessor(arr, size, target = 34962, bounds = false) { const type = { 1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4' }[size], a = { bufferView: this.view(arr, target), componentType: arr instanceof Uint32Array ? 5125 : arr instanceof Uint16Array ? 5123 : 5126, count: arr.length / size, type };
    if (bounds) { a.min = Array(size).fill(Infinity); a.max = Array(size).fill(-Infinity); for (let i = 0; i < arr.length; i++) { const k = i % size; if (arr[i] < a.min[k]) a.min[k] = arr[i]; if (arr[i] > a.max[k]) a.max[k] = arr[i]; } } return this.j.accessors.push(a) - 1; }
  texture(bytes, mimeType, name, repeat = false) { const source = this.j.images.push({ bufferView: this.view(bytes), mimeType, name }) - 1; return this.j.textures.push({ source, sampler: repeat ? 1 : 0, name }) - 1; }
  material(m) { for (const k of Object.keys(m.extensions || {})) this.ext.add(k); return this.j.materials.push(m) - 1; }
  // prims: [{ position, normal, tangent?, uv, color, index, material }]
  mesh(name, prims) { return this.j.meshes.push({ name, primitives: prims.map(p => { const attributes = { POSITION: this.accessor(p.position, 3, 34962, true), NORMAL: this.accessor(p.normal, 3) }; if (p.tangent) attributes.TANGENT = this.accessor(p.tangent, 4); if (p.uv) attributes.TEXCOORD_0 = this.accessor(p.uv, 2); if (p.color) attributes.COLOR_0 = this.accessor(p.color, 3); return { attributes, indices: this.accessor(p.index, 1, 34963), material: p.material }; }) }) - 1; }
  node(o, parent) { const i = this.j.nodes.push(o) - 1; if (parent === undefined) this.j.scenes[0].nodes.push(i); else (this.j.nodes[parent].children ||= []).push(i); return i; }
  done() {
    const j = this.j; j.buffers = [{ byteLength: this.n }]; if (this.ext.size) j.extensionsUsed = [...this.ext]; for (const k of ['images', 'textures', 'materials', 'meshes']) if (!j[k].length) delete j[k];
    let t = new TextEncoder().encode(JSON.stringify(j)); const pad = -t.length & 3, head = new DataView(new ArrayBuffer(20)), bin = new DataView(new ArrayBuffer(8)); const J = new Uint8Array(t.length + pad).fill(32); J.set(t);
    head.setUint32(0, 0x46546c67, true); head.setUint32(4, 2, true); head.setUint32(8, 28 + J.length + this.n, true); head.setUint32(12, J.length, true); head.setUint32(16, 0x4e4f534a, true); bin.setUint32(0, this.n, true); bin.setUint32(4, 0x004e4942, true);
    return new Blob([head.buffer, J, bin.buffer, ...this.parts], { type: 'model/gltf-binary' });
  }
}
// Share vertices that match in every attribute. soup: { position, normal, uv, color? } with three vertices to a triangle.
// Optional groups keep coincident vertices on opposite sides of a chart seam separate.
export function weld(soup, groups) {
  const n = soup.position.length / 3, index = new Uint32Array(n), seen = new Map(), keep = [], { position: P, normal: N, uv: V, color: C } = soup;
  for (let i = 0; i < n; i++) { const a = i * 3, b = i * 2; let k = `${Math.round(P[a] * 1e3)},${Math.round(P[a + 1] * 1e3)},${Math.round(P[a + 2] * 1e3)},${Math.round(N[a] * 99)},${Math.round(N[a + 1] * 99)},${Math.round(N[a + 2] * 99)}`; if (V) k += `,${Math.round(V[b] * 1e5)},${Math.round(V[b + 1] * 1e5)}`; if (C) k += `,${Math.round(C[a] * 255)},${Math.round(C[a + 1] * 255)},${Math.round(C[a + 2] * 255)}`;
    if (groups) k += ',' + groups[Math.floor(i / 3)];
    let j = seen.get(k); if (j === undefined) { j = keep.length; seen.set(k, j); keep.push(i); } index[i] = j; }
  const take = (A, s) => { const o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let k = 0; k < s; k++) o[j * s + k] = A[i * s + k]; }); return o; };
  return { position: take(P, 3), normal: take(N, 3), uv: V && take(V, 2), color: C && take(C, 3), index: keep.length < 65535 ? Uint16Array.from(index) : index };
}
