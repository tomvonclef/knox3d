// Runs in the browser beside the built city: compares a baked block with the city it was baked from, landmark by landmark. Each
// sample is a spot on a landmark's surface. The city's own shader colors it, on the mesh itself with its own matrix, and the block's
// textures should show the same there. Street lamps and reflections are left out of both, and traffic signals are as dim at night as
// an export wants them.
import * as T from 'three';
import { dimLenses } from './nightLight.js';

const SIDE = 64, GLOW_LIMIT = 4, DOT = 1 / 16; // samples along a side of the picture they are drawn in, and the brightest light and the finest dot, in meters, that a sheet holds
const place = ([x, y, z]) => [x, y, z].map(q => Math.round(q * 50)).join(); // 2 cm
const toScreen = c => { c = Math.min(1, Math.max(0, c)); return 255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055); };
const toLight = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const most = c => Math.max(...c), apart = (p, q) => most(p.map((v, k) => Math.abs(v - q[k])));

// The block's triangles by the place of their middle, with their corners' places in the textures
async function readBlock(blob) {
  const bytes = await blob.arrayBuffer(), size = new DataView(bytes).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size))), start = 28 + size;
  const array = i => { const a = J.accessors[i], w = J.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], C = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType], at = start + (w.byteOffset || 0) + (a.byteOffset || 0); return new C(bytes.slice(at, at + a.count * n * C.BYTES_PER_ELEMENT)); };
  const pictures = new Map(), picture = async t => {
    if (!t) return null;
    const i = J.textures[t.index].source; if (pictures.has(i)) return pictures.get(i);
    const w = J.bufferViews[J.images[i].bufferView], image = await createImageBitmap(new Blob([bytes.slice(start + (w.byteOffset || 0), start + (w.byteOffset || 0) + w.byteLength)], { type: J.images[i].mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const c = new OffscreenCanvas(image.width, image.height).getContext('2d'); c.drawImage(image, 0, 0); const p = { width: image.width, height: image.height, data: c.getImageData(0, 0, image.width, image.height).data }; pictures.set(i, p); return p;
  };
  const found = new Map(), root = J.nodes[J.scenes[0].nodes[0]].translation || [0, 0, 0];
  for (const node of J.nodes) for (const p of node.mesh === undefined || !node.name ? [] : J.meshes[node.mesh].primitives) {
    if (p.attributes.TEXCOORD_0 === undefined || p.material === undefined) continue;
    const m = J.materials[p.material], look = { day: await picture(m.pbrMetallicRoughness.baseColorTexture), night: await picture(m.emissiveTexture), strength: m.extras?.nightEmissiveStrength ?? 0, even: m.emissiveTexture ? null : m.extras?.nightEmissiveFactor }, P = array(p.attributes.POSITION), U = array(p.attributes.TEXCOORD_0), I = array(p.indices);
    if (!found.has(node.name)) found.set(node.name, new Map()); const list = found.get(node.name);
    for (let i = 0; i < I.length; i += 3) { const at = [0, 1, 2].map(k => (P[I[i] * 3 + k] + P[I[i + 1] * 3 + k] + P[I[i + 2] * 3 + k]) / 3 + root[k]), corners = [0, 1, 2].map(j => ({ p: [0, 1, 2].map(k => P[I[i + j] * 3 + k] + root[k]), uv: [U[I[i + j] * 2], U[I[i + j] * 2 + 1]] })), key = place(at); if (!list.has(key)) list.set(key, []); list.get(key).push({ corners, look }); }
  }
  return found;
}

const read = ({ width, height, data }, [u, v]) => { const x = Math.min(width - 1, Math.max(0, Math.floor(u * width))), y = Math.min(height - 1, Math.max(0, Math.floor(v * height))), i = 4 * (y * width + x); return [data[i], data[i + 1], data[i + 2]]; };

// The city's own colors at the samples: by day with what shines then, and what shines at night, both linear
function shade(R, U, mesh, matrix, samples, corner) {
  const g = mesh.geometry, G = new T.BufferGeometry(), v = new T.Vector3();
  for (const [name, A] of Object.entries(g.attributes)) {
    if (name === 'tangent') continue;
    const n = A.itemSize, out = new Float32Array(samples.length * 3 * n);
    samples.forEach(({ t, w, wide }, s) => { const c = [0, 1, 2].map(j => Array.from({ length: n }, (_, e) => A.getComponent(corner(t * 3 + j), e))); for (let j = 0; j < 3; j++) for (let e = 0; e < n; e++) out[(s * 3 + j) * n + e] = c[0][e] * w[0] + c[1][e] * w[1] + c[2][e] * w[2] + (c[j][e] - (c[0][e] + c[1][e] + c[2][e]) / 3) * wide; }); // a patch round the sample
    G.setAttribute(name, new T.BufferAttribute(out, n));
  }
  if (mesh.instanceColor && !G.attributes.color) G.setAttribute('color', new T.BufferAttribute(Float32Array.from({ length: samples.length * 9 }, (_, i) => mesh.instanceColor.array[i % 3]), 3));
  const spot = new Float32Array(samples.length * 6), away = new Float32Array(samples.length * 9);
  samples.forEach(({ n }, s) => [[-.3, -.2], [.3, -.2], [0, .4]].forEach(([x, y], j) => { spot.set([(s % SIDE + .5 + x) / SIDE, (Math.floor(s / SIDE) + .5 + y) / SIDE], (s * 3 + j) * 2); v.copy(n).toArray(away, (s * 3 + j) * 3); }));
  G.setAttribute('aSpot', new T.BufferAttribute(spot, 2)); G.setAttribute('aAway', new T.BufferAttribute(away, 3));
  const own = mesh.material, m = own.clone(), id = 'check' + shade.count++; m.customProgramCacheKey = () => id; Object.assign(m, { depthTest: false, depthWrite: false, transparent: false, blending: T.NoBlending, side: T.DoubleSide, polygonOffset: false, alphaTest: 0 }); if (G.attributes.color) m.vertexColors = true;
  m.onBeforeCompile = (s, r) => {
    own.onBeforeCompile.call(own, s, r); s.vertexShader = 'attribute vec2 aSpot; attribute vec3 aAway; varying vec3 vFrom;\n' + s.vertexShader; const end = s.vertexShader.lastIndexOf('}');
    s.vertexShader = s.vertexShader.slice(0, end) + 'vec3 stand=(modelMatrix*vec4(position,1.)).xyz; vFrom=stand+aAway*30.-vec3(0.,4.,0.);\n#ifdef USE_FOG\n vHz=stand-vFrom;\n#endif\n gl_Position=vec4(aSpot*2.-1.,0.,1.); }';
    s.fragmentShader = 'layout(location=1) out highp vec4 shine; varying vec3 vFrom;\n' + dimLenses(s.fragmentShader).replace(/\bcameraPosition\b/g, 'vFrom').replace('#include <lights_physical_fragment>', '{ gl_FragColor=vec4(diffuseColor.rgb+totalEmissiveRadiance*(1.-uNight),diffuseColor.a); shine=vec4(totalEmissiveRadiance,1.); return; }\n#include <lights_physical_fragment>');
  };
  const M = new T.Mesh(G, m), scene = new T.Scene(), camera = new T.Camera(); scene.fog = window.V.scene.fog; scene.matrixWorldAutoUpdate = false; M.frustumCulled = M.matrixAutoUpdate = false; M.matrixWorld.copy(matrix); scene.add(M);
  const target = new T.WebGLRenderTarget(SIDE, SIDE, { type: T.FloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, count: 2 }), out = []; let sun;
  for (const night of [0, 1]) { U.uNight.value = night; R.setRenderTarget(target); R.setClearColor(0, 0); R.clear(); R.render(scene, camera); const p = new Float32Array(SIDE * SIDE * 4); R.readRenderTargetPixels(target, 0, 0, SIDE, SIDE, p, undefined, night); out.push(p); if (!night) { const q = new Float32Array(SIDE * SIDE * 4); R.readRenderTargetPixels(target, 0, 0, SIDE, SIDE, q, undefined, 1); sun = q; } }
  R.setRenderTarget(null); target.dispose(); G.dispose(); m.dispose(); out.push(sun);
  return samples.map((_, s) => out.map(p => [p[s * 4], p[s * 4 + 1], p[s * 4 + 2], p[s * 4 + 3]]));
}
shade.count = 0;

// blob: what bakeTile returned for the block that these landmarks stand in. Gives a row for each: how far its colors are off by day,
// in levels of 255, the light it gives at night in the city and in the block, and how much of that the converter would leave out,
// because it shines from a triangle of one plain color.
export async function compareBlock(blob) {
  const R = window.V.r, U = window.U, block = await readBlock(blob), keep = { lamp: U.uLamp.value, night: U.uNight.value, cut: U.uCut.value }, dark = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), rows = []; dark.needsUpdate = true; U.uLamp.value = dark; U.uCut.value = 0;
  try {
    const meshes = []; window.V.scene.updateMatrixWorld(true); window.V.scene.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.name && block.has(m.name) && m.material.isMeshStandardMaterial) meshes.push(m); });
    for (const mesh of meshes) {
      const g = mesh.geometry, P = g.attributes.position, corner = i => (g.index ? g.index.getX(i) : i), count = Math.floor(Math.min(g.index ? g.index.count : P.count, g.drawRange.start + g.drawRange.count) / 3), known = block.get(mesh.name), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
      const triangles = []; let area = 0;
      for (let t = 0; t < count; t++) {
        a.fromBufferAttribute(P, corner(t * 3)).applyMatrix4(mesh.matrixWorld); b.fromBufferAttribute(P, corner(t * 3 + 1)).applyMatrix4(mesh.matrixWorld); c.fromBufferAttribute(P, corner(t * 3 + 2)).applyMatrix4(mesh.matrixWorld);
        const at = [a, b, c].map(q => q.toArray()), n = b.clone().sub(a).cross(c.clone().sub(a)), size = n.length() / 2; if (size < 1e-6) continue;
        // the block's copy: the same three corners
        const twin = known.get(place([0, 1, 2].map(k => (at[0][k] + at[1][k] + at[2][k]) / 3)))?.find(({ corners }) => at.every(p => corners.some(q => Math.hypot(...q.p.map((x, k) => x - p[k])) < .01))); if (!twin) continue;
        const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)); triangles.push({ t, size, wide: mesh.material.map ? .001 : Math.min(.3, DOT * .6 / long), n: n.normalize(), uv: at.map(p => twin.corners.reduce((m, q) => { const d = Math.hypot(...q.p.map((x, k) => x - p[k])); return d < m.d ? { d, uv: q.uv } : m; }, { d: 1 }).uv), look: twin.look }); area += size;
      }
      if (!triangles.length) continue;
      const samples = [], total = SIDE * SIDE; let sum = 0; triangles.sort((p, q) => q.size - p.size);
      for (const q of triangles) { sum += q.size / area * total; while (samples.length < Math.min(sum, total)) { const i = samples.length, r = Math.sqrt((i * .7548776662) % 1), k = (i * .5698402910) % 1; samples.push({ ...q, w: [1 - r, r * (1 - k), r * k] }); } }
      const seen = shade(R, U, mesh, mesh.matrixWorld, samples, corner), row = { name: mesh.name, at: new T.Box3().setFromObject(mesh).getCenter(new T.Vector3()).toArray().map(Math.round), area: Math.round(area), day: 0, sun: 0, city: 0, block: 0, off: 0, extra: 0, plain: 0, tint: 0, lit: 0 };
      const { alphaTest } = mesh.material, there = seen.filter(([day]) => !(day[3] < alphaTest)).length || 1;
      samples.forEach(({ uv, w, look }, i) => {
        if (seen[i][0][3] < alphaTest) return; // cut out
        const spot = [0, 1].map(k => uv[0][k] * w[0] + uv[1][k] * w[1] + uv[2][k] * w[2]), [day, shine, sun] = seen[i].map(q => q.slice(0, 3)), color = read(look.day, spot), glow = look.night && look.strength ? read(look.night, spot).map(q => toLight(q) * look.strength) : (look.even ?? [0, 0, 0]).map(q => q * look.strength), limited = shine.map(q => Math.min(GLOW_LIMIT, q));
        const wide = Math.max(...[0, 1].map(k => Math.max(...uv.map(q => q[k])) - Math.min(...uv.map(q => q[k]))).map((d, k) => d * (k ? look.day.height : look.day.width)));
        row.sun += most(sun) / there; row.day += Math.max(...color.map((q, k) => Math.abs(q - toScreen(day[k])))) / there;
        const x = most(limited), y = most(glow); row.city += x / there; row.block += y / there; row.off += apart(limited, glow) / there; row.extra += apart(limited.map((q, k) => Math.max(0, q - sun[k])), glow) / there; if (wide < 1.4) row.plain += x / there;
        if (x > .02) { const by = glow.map((q, k) => toScreen(q) - toScreen(limited[k])); row.lit++; row.tint += most(by) - Math.min(...by); }
      });
      // A picture that glows by day as well leaves that steady part out of the block, as whoever lights the scene lights it.
      if (mesh.material.map) row.off = Math.min(row.off, row.extra);
      row.tint /= row.lit || 1; row.lit /= there;
      row.leftOut = !!mesh.material.userData.wallArt && !mesh.material.userData.bakeNight; // faint light that only lifts a painting out of the dark
      rows.push(row);
    }
  } finally { U.uLamp.value = keep.lamp; U.uNight.value = keep.night; U.uCut.value = keep.cut; dark.dispose(); }
  return rows;
}

// The landmarks whose own light at night is missing from the block, in the wrong place, or of the wrong strength or color
export const faultsIn = rows => rows.filter(({ off, city, block, leftOut }) => !leftOut && off > .012 && off > .4 * Math.max(city, block));
