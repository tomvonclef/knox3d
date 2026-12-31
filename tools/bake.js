// Runs in the browser beside the built city. Most of the city's look is drawn by shader code, which no other program can read, so this
// lays every surface out flat on a texture sheet, runs the same shaders over the sheet, and writes one tile as an ordinary glTF file:
// base color, occlusion-roughness-metalness, normal and night-light textures, in meters, y up.
import * as T from 'three';
import { Glb, weld } from './glb.js';
import { weldBaked } from './tangents.js';
import { addParked } from './parked.js';
import { deckPainter, onDeck } from './deckPaint.js';
import { drape, fill, outlines, simplify, soften } from './roadMarks.js';
import { addWater } from './water.js';
import { addCanopies } from './canopies.js';
import { groupParts, within } from './parts.js';
import { frameOf, hasFrames, readOwnFrames, useOwnFrames } from './ownFrame.js';
import { pixelsPerMeter } from './density.js';
import { packRoads } from '../src/roadTable.js';
import { FLOODLIGHT } from '../src/groundPlugin.js';
import { OWN_PAINT } from '../src/ownPaint.js';
import { FACADE, facadeRow, fits, fitWall, markPiece, PATTERN, patternRow, rowList, SPOT, TINTED } from '../src/surfaceRows.js';

const GLOW = 4; // night-light textures hold a quarter of the real brightness; the material's emissive strength puts it back
// The viewer's camera pales lamplight, which would look orange elsewhere. That goes for the light itself: warm brick or paint that it
// falls on keeps its color.
const PALE = `float bM=max(bE.r,max(bE.g,bE.b)); if(bM>0.){ vec3 bC=max(diffuseColor.rgb,vec3(1e-3)); float bW=max(bC.g,bC.b); bC=bC.r>=bW?max(bC/bC.r,vec3(.05)):vec3(1.); vec3 bL=bE/bC; bL/=max(bL.r,max(bL.g,bL.b));
 if(bL.r==1.&&bL.g<.74&&bL.b<bL.g){ bE=mix(bL,vec3(1.,.9,.5),.85)*bC; bE*=bM/max(bE.r,max(bE.g,bE.b)); } }`;
const COL = 'vec3 bkS(vec3 c){ c=clamp(c,0.,1.); return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); }\n';
const jpg = async (px, w, h, q) => { const c = new OffscreenCanvas(w, h), d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) d.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < d.length; i += 4) d[i] = 255; c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); return new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: q })).arrayBuffer()); };

// A map of numbers up to 65535 as a picture, its bottom row last, like the sheets: red is the low byte and green the high one
const numberPng = async ({ data, width, height }) => {
  const c = new OffscreenCanvas(width, height), d = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const o = (y * width + x) * 4, v = data[(height - 1 - y) * width + x]; d[o] = v & 255; d[o + 1] = v >> 8; d[o + 3] = 255; }
  c.getContext('2d').putImageData(new ImageData(d, width, height), 0, 0);
  return new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
};
const base64 = numbers => { const bytes = new Uint8Array(numbers.buffer); let text = ''; for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(text); };

export async function bakeTile({ name, box, density = 24, sheet = 4096, ground = 4096, cars = false, marks = false, live = false, origin, inspect }) {
  const R = window.V.r, U = window.U, [x0, z0, x1, z1] = box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, inBox = (x, z) => x >= x0 && x < x1 && z >= z0 && z < z1, rep = { name, box, skipped: {} }, skip = (k, n) => { rep.skipped[k] = (rep.skipped[k] || 0) + n; };
  const dark = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); dark.needsUpdate = true; const keepU = { lamp: U.uLamp.value, night: U.uNight.value, cut: U.uCut.value }; U.uLamp.value = dark; U.uNight.value = 1; U.uCut.value = 0; // street lamps are left to whoever lights the scene
  const matOf = new Map();
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; uniform vec2 px; varying vec2 u; void main(){ vec4 c=texture2D(t,u); if(c.a<.5){ vec4 s=vec4(0.); for(int i=-1;i<2;i++) for(int j=-1;j<2;j++){ vec4 q=texture2D(t,u+vec2(i,j)*px); if(q.a>=.5) s+=vec4(q.rgb,1.); } if(s.a>0.) c=vec4(s.rgb/s.a,1.); } gl_FragColor=c; }', depthTest: false, depthWrite: false })); quad.frustumCulled = false; const qs = new T.Scene(); qs.add(quad);
  try {
  // ---- 1. collect the triangles that stand on this tile, by material
  const W0 = window.W, { parts: P0, bySeed } = groupParts(W0.city), cells = new Map(); for (const q of P0) for (let i = Math.floor(q.a[0] / 16); i <= Math.floor(q.a[2] / 16); i++) for (let j = Math.floor(q.a[1] / 16); j <= Math.floor(q.a[3] / 16); j++) { const k = i * 4096 + j; cells.has(k) ? cells.get(k).push(q) : cells.set(k, [q]); }
  const homeOf = (x, y, z, seed) => { if (seed !== undefined) { const G = bySeed.get(seed); if (!G) return null; let b = null, bd = 1e9; for (const g of G) for (const q of g.parts) { const d = Math.hypot(Math.max(q.a[0] - x, 0, x - q.a[2]), Math.max(q.a[1] - z, 0, z - q.a[3])); if (d < bd) { bd = d; b = g; } } return b; } if (y < W0.groundAt(x, z) + 2.6) return null; for (const q of cells.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || []) if (y > q.p[1] / 10 + 1 && within(q.ring, x, z)) return q.home; return null; };
  const mine = (x, y, z, seed) => { const h = homeOf(x, y, z, seed); return h ? inBox(...h.at) : inBox(x, z); };
  for (const t of window.city.trees) { t.hi.visible = true; t.lo.visible = false; if (t.bare) t.bare.hi.visible = t.bare.lo.visible = false; } // the full trees everywhere, not the simple far forms the viewer shows
  const byMat = new Map(), trees = [], v = new T.Vector3(), M4 = new T.Matrix4(), N3 = new T.Matrix3(); window.V.scene.updateMatrixWorld(true);
  const whole = m => {
    const b = new T.Box3().setFromObject(m);
    if (Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 260) return null;
    return m.userData.exportAnchor ?? [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2];
  }, pics = [];
  const kindOf = g => { const a = g.attributes; return a.aW ? 'building' : a.aA && a.aB ? 'paint' : a.aLeaf ? 'tree' : a.aD && !a.aM ? 'deck' : Object.keys(a).every(k => k === 'position' || k === 'normal') ? 'ground' : 'prop'; };
  const water = [], canopies = [];
  window.V.scene.traverse(m => {
    if (!m.isMesh || !m.visible) return; const g = m.geometry, mat = m.material, P = g.attributes.position, kind = kindOf(g), n = Math.min(g.index ? g.index.count : P.count, g.drawRange.start + g.drawRange.count); // past the drawn range lie the boxes that only cast shadows
    if (m.userData.water) { water.push(m); return; }
    if (m.userData.crossoverCanopies || m.userData.glassPanels) {
      const owner = whole(m.parent) ?? whole(m);
      if (owner && inBox(...owner)) canopies.push(m);
      return;
    }
    if (kind === 'tree') { if (!m.isInstancedMesh || m.parent.isInstancedMesh || !m.visible) return; const ids = []; for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array; if (inBox(e[i * 16 + 12], e[i * 16 + 14])) ids.push(i); } if (ids.length) trees.push({ m, ids }); return; }
    if (mat.map?.image && g.attributes.uv && !m.isInstancedMesh) {
      // A projecting sign can reach the next block. Keep both faces with
      // the named building or sign assembly that owns them, e.g. the Farragut.
      const owner = m.parent?.name && (m.parent.isMesh || m.parent.isGroup) ? whole(m.parent) : null;
      v.setFromMatrixPosition(m.matrixWorld);
      if (owner ? inBox(...owner) : inBox(v.x, v.z)) pics.push(m);
      return;
    }
    const at = m.isInstancedMesh ? Array.from({ length: m.count }, (_, i) => { m.getMatrixAt(i, M4); return new T.Matrix4().multiplyMatrices(m.matrixWorld, M4); }) : [m.matrixWorld]; const hits = [];
    at.forEach((W, k) => { if (m.isInstancedMesh) { if (!inBox(W.elements[12], W.elements[14])) return; hits.push([W, k, null]); return; } const one = m.name && kind === 'prop' ? whole(m) : null /* a set piece kept in one block */, t = [], sd = kind === 'building' ? g.attributes.aS : null, reach = kind === 'building' || kind === 'prop' ? 130 : 0;
      // Each bridge triangle belongs to the block containing its center.
      // A wide deck can need markings whose centers fall in the next block.
      const margin = kind === 'paint' ? 32 : reach; for (let i = 0; i < n; i += 3) { let X = 0, Y = 0, Z = 0; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(P, g.index ? g.index.getX(i + j) : i + j).applyMatrix4(W); X += v.x / 3; Y += v.y / 3; Z += v.z / 3; } if (X < x0 - margin || X > x1 + margin || Z < z0 - margin || Z > z1 + margin) continue;
      if (kind === 'paint' && onDeck(g.attributes.aA.getW(g.index ? g.index.getX(i) : i))) { t.push(i); continue; }
      if (one ? inBox(...one) : reach ? mine(X, Y, Z, sd ? Math.round(sd.getY(g.index ? g.index.getX(i) : i)) : undefined) : inBox(X, Z)) t.push(i); } if (t.length) hits.push([W, k, t]); }); if (!hits.length) return;
    const tris = hits.reduce((s, h) => s + (h[2] ? h[2].length : n / 3), 0); if (!mat.isMeshStandardMaterial) return skip('effects drawn only in the browser', tris); if (mat.transparent && kind !== 'paint') return skip('other transparent effects', tris);
    const collect = (hits, own) => {
    const bk = mat.uuid + own; if (!byMat.has(bk)) byMat.set(bk, { mat, kind, own, size: new Map(), a: new Map(), frame: [], n: 0 }); const S = byMat.get(bk), all = Object.entries(g.attributes).filter(([k]) => k !== 'uv1' && k !== 'tangent'); for (const [k, A] of all) if (!S.a.has(k)) { S.a.set(k, []); S.size.set(k, A.itemSize); } if (m.instanceColor && !S.a.has('color')) { S.a.set('color', []); S.size.set('color', 3); }
    for (const [W, k, list] of hits) { N3.getNormalMatrix(W); const ct = list ? list.length : n / 3, frame = frameOf(S, W); for (let q = 0; q < ct; q++) { S.frame.push(frame); const i = list ? list[q] : q * 3; for (let j = 0; j < 3; j++) { const id = g.index ? g.index.getX(i + j) : i + j; for (const [an, A] of all) { const o = S.a.get(an); if (an === 'position') { v.fromBufferAttribute(A, id).applyMatrix4(W); o.push(v.x, v.y, v.z); } else if (an === 'normal') { v.fromBufferAttribute(A, id).applyMatrix3(N3).normalize(); o.push(v.x, v.y, v.z); } else for (let c = 0; c < A.itemSize; c++) o.push(A.getComponent(id, c) * (an === 'color' && m.instanceColor ? m.instanceColor.array[k * 3 + c] : 1)); } if (m.instanceColor && !g.attributes.color) S.a.get('color').push(...m.instanceColor.array.slice(k * 3, k * 3 + 3)); } S.n++; } }
    };
    const own = kind === 'prop' ? m.name : '', units = g.userData.roofUnits;
    if (!units) return collect(hits, own);
    // Rooftop equipment goes into a mesh of its own, so that a game can leave it out and put its own there.
    const isUnit = i => units.some(({ start, count }) => i >= start && i < start + count);
    const split = wanted => hits.map(([W, k, list]) => [W, k, list.filter(i => isUnit(i) === wanted)]).filter(([, , list]) => list.length);
    for (const [part, name] of [[split(false), own], [split(true), 'roof_units']]) if (part.length) collect(part, name);
  });
  if (inspect) return await inspect({ byMat, pics, canopies, water, trees });
  // ---- 2. the city's own materials, made to draw on a sheet
  const cam = new T.Camera(), flat = new T.Scene(); flat.fog = window.V.scene.fog; flat.matrixWorldAutoUpdate = false; let kid = 0;
  const bakeMat = (m, blend, MARKS = 0, framed = false) => { const b = m.clone(); b.defines = { ...(m.defines || {}), ...(MARKS && { MARKS }) }; const id = 'bake' + kid++; b.customProgramCacheKey = () => id; b.depthTest = b.depthWrite = false; b.polygonOffset = false; b.transparent = false; if (blend) { b.blending = T.CustomBlending; b.blendSrc = T.SrcAlphaFactor; b.blendDst = T.OneMinusSrcAlphaFactor; b.blendSrcAlpha = T.OneFactor; b.blendDstAlpha = T.OneFactor; if (MARKS === 1) { b.blendEquation = T.MaxEquation; b.side = T.DoubleSide; } } else b.blending = T.NoBlending; if (m.isInst) b.vertexColors = true;
    b.onBeforeCompile = (s, r) => { m.onBeforeCompile.call(m, s, r); const V0 = 'varying vec3 bkT,bkN,bkE;\n'; s.vertexShader = 'attribute vec2 aBU; attribute vec3 aBT,aBF;\n' + V0 + s.vertexShader; const i = s.vertexShader.lastIndexOf('}'); s.vertexShader = s.vertexShader.slice(0, i) + `vec3 bkP=(modelMatrix*vec4(position,1.)).xyz; bkT=aBT; bkN=normalMatrix*normal; bkE=bkP+aBF*30.-vec3(0.,4.,0.);
#ifdef USE_FOG
 vHz=bkP-bkE;
#endif
 gl_Position=vec4(aBU*2.-1.,0.,1.); }`; if (framed) s.vertexShader = readOwnFrames(s.vertexShader);
      s.fragmentShader = 'layout(location=1) out highp vec4 bk1; layout(location=2) out highp vec4 bk2; layout(location=3) out highp vec4 bk3;\n' + V0 + COL + s.fragmentShader.replace(/\bcameraPosition\b/g, 'bkE').replace('#include <lights_physical_fragment>', `{ vec3 bN=normalize(bkN), bT=normalize(bkT-bN*dot(bkT,bN)), bB=cross(bN,bT); float bA=${blend ? 'diffuseColor.a' : '1.'};
 gl_FragColor=vec4(bkS(diffuseColor.rgb+totalEmissiveRadiance*(1.-uNight)),bA); bk1=vec4(1.,clamp(roughnessFactor,0.,1.),clamp(metalnessFactor,0.,1.),bA); bk2=vec4(vec3(dot(normal,bT),dot(normal,bB),dot(normal,bN))*.5+.5,bA); vec3 bE=totalEmissiveRadiance; ${m.userData.bakeTop ? `bE*=${FLOODLIGHT};` : PALE} bk3=vec4(bkS(bE/${GLOW}.),bA); return; }\n#include <lights_physical_fragment>`); }; return b; };
  const mk = (S, tris, uvs, tans, face, extra, MARKS = 0) => { const g = new T.BufferGeometry(); for (const [k, src] of S.a) { const s = S.size.get(k), o = new Float32Array((tris.length + extra.length * 2) * 3 * s); let w = 0; for (const t of tris) for (let i = t * 3 * s; i < (t + 1) * 3 * s; i++) o[w++] = src[i]; for (const e of extra) for (const q of [0, 1, 2, 0, 2, 3]) { if (k === 'position') for (let c = 0; c < 3; c++) o[w++] = e.p[c] + (e.ax[c] * [-1, 1, 1, -1][q] + e.ay[c] * [-1, -1, 1, 1][q]) * .15; else if (k === 'normal') for (let c = 0; c < 3; c++) o[w++] = e.n[c]; else for (let c = 0; c < s; c++) o[w++] = k === e.cn && c < 3 ? e.c[c] : src[e.t * 3 * s + c]; } g.setAttribute(k, new T.BufferAttribute(o, s)); }
    useOwnFrames(g, S, [...tris, ...extra.flatMap(e => [e.t, e.t])]); const framed = hasFrames(S);
    g.setAttribute('aBU', new T.BufferAttribute(uvs, 2)); g.setAttribute('aBT', new T.BufferAttribute(tans, 3)); g.setAttribute('aBF', new T.BufferAttribute(face, 3)); const mats = matOf.get(S.mat) ?? {}; matOf.set(S.mat, mats); const b = mats[MARKS + (framed ? ' own' : '')] ??= bakeMat(S.mat, S.kind === 'paint', MARKS, framed); if (S.a.has('color') && !S.mat.vertexColors) b.vertexColors = true; const m = new T.Mesh(g, b); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = S.kind === 'paint' ? 1 : 0; return m; };
  // Two directions along a flat piece that faces n
  const across = n => { const face = new T.Vector3(...n), x = new T.Vector3(...(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0])).cross(face).normalize(); return [x.toArray(), face.cross(x).toArray()]; };
  // How brightly spots on a material shine at night, 0 to 255 as on the sheets. spots: like the pieces that share a patch of color
  const shineAt = (S, spots) => {
    const side = 256, out = new Uint8Array(spots.length), px = new Uint8Array(side * side * 4), target = new T.WebGLRenderTarget(side, side, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, count: 4 });
    try {
      for (let from = 0; from < spots.length; from += side * side) {
        const some = spots.slice(from, from + side * side), uvs = new Float32Array(some.length * 12), tangents = new Float32Array(some.length * 18), faces = new Float32Array(some.length * 18);
        some.forEach((e, i) => {
          [e.ax, e.ay] = across(e.n);
          [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([x, y], j) => { uvs.set([(i % side + x) / side, (Math.floor(i / side) + y) / side], i * 12 + j * 2); tangents.set(e.ax, i * 18 + j * 3); faces.set(e.n, i * 18 + j * 3); });
        });
        const m = mk(S, [], uvs, tangents, faces, some);
        try { flat.add(m); R.setRenderTarget(target); R.setClearColor(0, 0); R.clear(); R.render(flat, cam); R.readRenderTargetPixels(target, 0, 0, side, side, px, undefined, 3); } finally { flat.remove(m); m.geometry.dispose(); }
        some.forEach((_, i) => { out[from + i] = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); });
      }
    } finally { R.setRenderTarget(null); target.dispose(); }
    return out;
  };
  // ---- 3. cut surfaces into flat pieces and give each a place on a sheet
  const charts = [], swatches = new Map(), soups = [...byMat.values()].filter(S => S.kind !== 'paint'), paint = [...byMat.values()].filter(S => S.kind === 'paint'), e1 = new T.Vector3(), e2 = new T.Vector3(), nn = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const G0 = 4, GL = x1 - x0 + G0 * 2, groundUV = (x, z) => [(x - x0 + G0) / GL, 1 - (z - z0 + G0) / GL];
  // What the shaders here are given to paint each triangle of a soup: see surfaceRows.js. Pieces are cut so that it is the same all over one
  const surfaceOf = S => {
    const { facade, paint, ownPaint, scaled } = S.mat.userData, mine = OWN_PAINT.indexOf(ownPaint) + 1, only = paint || mine > 0, near = list => list.map(v => Math.round(v * 500)).join();
    if (S.kind === 'building') {
      const W = S.a.get('aW'), A = S.a.get('aS');
      return !facade ? null : (t, color, dif) => {
        const o = t * 12, style = A.slice(o, o + 4), [length, height] = W.slice(o + 2, o + 4), same = [0, 1, 2].every(j => [0, 1, 2, 3].every(k => Math.abs(A[o + j * 4 + k] - style[k]) < .01) && Math.abs(W[o + j * 4 + 2] - length) < .01 && Math.abs(W[o + j * 4 + 3] - height) < .01);
        return !same || dif > .01 ? { key: 'mixed' } : { key: [style, length, height, near(color)].join('|'), along: [0, 1, 2].map(j => W.slice(o + j * 4, o + j * 4 + 2)), row: (perPixel, fit) => facadeRow({ perPixel, color, style, length, height, fit }) };
      };
    }
    const M = S.a.get('aM'), street = S.a.has('aC');
    if (S.kind !== 'prop' || !M) return null;
    const inverses = S.frames.map(({ back }) => back), finer = (m, k) => (k ? new T.Matrix4().makeScale(...k).multiply(m) : m).elements;
    return (t, color, dif, pattern, patch) => { // patch: a small piece, whose picture is a patch of one color anyway
      const o = t * 12, m = M.slice(o, o + 4), same = [0, 1, 2].every(j => m.every((v, k) => Math.abs(M[o + j * 4 + k] - v) < .004)), kind = only && (dif < .01 || patch) && same ? PATTERN : TINTED;
      if (!pattern) return { key: 'plain' };
      return { key: [kind, near(m), S.frame[t], kind === PATTERN ? near(color) : ''].join('|'),
        row: perPixel => patternRow({ kind, perPixel, pattern, color: street ? color.map(v => v * v) : color, roughness: m[0], metalness: m[1], glow: m[2] * (street ? 8 : 1), own: kind === PATTERN ? mine : 0, inverse: finer(inverses[S.frame[t]], scaled?.[pattern]) }) };
    };
  };
  for (const S of soups) { const P = S.a.get('position'), C = S.a.get('aC') || S.a.get('color'), M = S.a.get('aM'), cs = S.a.get('aC') ? S.size.get('aC') : 3, W = S.a.get('aS'), pk = S.a.get('aC') ? 20 : 1; S.chart = new Int32Array(S.n); if (S.kind === 'ground') continue;
    // A single-valued surface such as Neyland's seating can be laid out
    // from above. Keep its full shader even without a vertex color or aM.
    if (S.mat.userData.bakeTop) {
      S.chart.fill(charts.length);
      charts.push({ S, n3: up, pat: S.own, ts: Array.from(S.chart.keys()) });
      continue;
    }
    const look = t => { const o = t * 9, A = [P[o], P[o + 1], P[o + 2]], B = [P[o + 3], P[o + 4], P[o + 5]], D = [P[o + 6], P[o + 7], P[o + 8]]; e1.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); e2.set(D[0] - A[0], D[1] - A[1], D[2] - A[2]); nn.crossVectors(e1, e2); const ar = nn.length(); if (ar < 1e-9) return null; nn.divideScalar(ar);
      const plain = M && Math.round(M[t * 12 + 3] * pk) === 0, av = C && [0, 1, 2].map(q => (C[t * 3 * cs + q] + C[(t * 3 + 1) * cs + q] + C[(t * 3 + 2) * cs + q]) / 3), dif = C ? Math.max(...[0, 1, 2].flatMap(c => [0, 1, 2].map(q => Math.abs(C[(t * 3 + c) * cs + q] - av[q])))) : 0, big = Math.max(e1.length(), e2.length(), e1.distanceTo(e2)), kd = W ? W[t * 12] * 4096 + W[t * 12 + 1] : 0, pat = M ? Math.round(M[t * 12 + 3] * pk) : -1;
      // plain colors and small bits share one patch of color; only surfaces with a pattern worth seeing get a picture of their own
      const small = S.kind === 'prop' && (dif < .1 || big < 1) && (!M || plain || big < ({ 16: .45, 23: .45, 26: .45, 27: .45, 28: .45, 13: .5 }[pat] ?? 1.3)), wide = ar / big, thin = wide < 1.6 / density; return { A, B, D, av, big, wide, kd, pat, dif, small, thin }; };
    const patch = (t, { A, B, D, av }, w = [1 / 3, 1 / 3, 1 / 3]) => ({ S, t, c: av || [.5, .5, .5], cs, cn: S.a.get('aC') ? 'aC' : 'color', p: [0, 1, 2].map(k => A[k] * w[0] + B[k] * w[1] + D[k] * w[2]), n: nn.toArray() });
    // Lamps light some of those pieces and not others. Only pieces that shine alike at night share a patch, and a large one that a
    // lamp lights unevenly gets a picture after all.
    const shine = new Uint8Array(S.n), uneven = new Set();
    if (S.kind === 'prop') {
      const bits = []; for (let t = 0; t < S.n; t++) { const q = look(t); if (q?.small || q?.thin) bits.push(patch(t, q)); }
      shineAt(S, bits).forEach((q, i) => { shine[bits[i].t] = q; });
      const wide = []; for (const { t } of bits) { const q = look(t); if (q.big > .5) for (let j = 0; j < 3; j++) wide.push(patch(t, q, [0, 1, 2].map(k => (k === j ? .9 : .05)))); }
      const ends = shineAt(S, wide); for (let i = 0; i < wide.length; i += 3) { const { t } = wide[i], L = [shine[t], ends[i], ends[i + 1], ends[i + 2]]; if (Math.max(...L) - Math.min(...L) > (look(t).big > 2 ? 6 : 10)) uneven.add(t); }
    }
    // A strip a few texels wide picks up its neighbors' colors from afar. So the slivers of a surface that is nearly flat, such as a
    // sidewalk that follows the ground, share one picture.
    const describe = live ? surfaceOf(S) : null; let cur = null, last = []; for (let t = 0; t < S.n; t++) { const q = look(t); if (!q) { S.chart[t] = -1; continue; } const { A, B, D, av, kd, pat, dif, thin } = q, shared = !uneven.has(t), small = q.small && shared;
      const key = p => p.map(q => Math.round(q * 200)).join(), K = [A, B, D].map(key), sliver = q.wide < 6 / density, on = (c, p) => Math.abs(c.n3.x * (p[0] - c.o[0]) + c.n3.y * (p[1] - c.o[1]) + c.n3.z * (p[2] - c.o[2])) < (sliver ? .15 : .02);
      const known = describe ? describe(t, av, dif, pat, small || thin && shared) : null, own = small ? null : known;
      cur = small && !thin ? null : last.find(c => c.kd === kd && c.pat === pat && (thin || !own || c.own?.key === own.key && (!own.along || fits(c.own.fit, [A, B, D], own.along))) && (thin || c.n3.dot(nn) > (sliver ? .99 : .9995)) && on(c, A) && on(c, B) && on(c, D) && K.some(k => c.vs.has(k)));
      if (cur) { cur.ts.push(t); K.forEach(k => cur.vs.add(k)); S.chart[t] = cur.id; continue; }
      if (small || thin && shared) { const k = [S.mat.id, C ? av.map(q => Math.round(q * 63)).join() : '', S.kind === 'building' ? 'b' + t : M ? M.slice(t * 12, t * 12 + 4).map(q => Math.round(q * 40)).join() : '', Math.round(shine[t] / 8), known?.row ? known.key : ''].join('|'); let s = swatches.get(k); if (!s) { s = { ...patch(t, q), sw: true, w: 8, h: 8, own: known, pat }; if (known?.along) known.fit = fitWall([A, B, D], known.along); swatches.set(k, s); charts.push(s); s.id = charts.length - 1; } S.chart[t] = s.id; continue; }
      if (own?.along) own.fit = fitWall([A, B, D], own.along); cur = { S, kd, pat, own, n3: nn.clone(), o: A, vs: new Set(K), ts: [t] }; charts.push(cur); cur.id = charts.length - 1; last.unshift(cur); if (last.length > 8) last.pop(); S.chart[t] = cur.id; } }
  const PAD = 3, ax = new T.Vector3(), ay = new T.Vector3();
  for (const c of charts) { if (c.sw) continue; const S = c.S, P = S.a.get('position'), n = c.n3; if (Math.abs(n.y) < .75) { ay.copy(up).addScaledVector(n, -n.y).normalize(); ax.crossVectors(ay, n); } else { let L = 0; for (const t of c.ts) for (let j = 0; j < 3; j++) { const a = (t * 3 + j) * 3, b = (t * 3 + (j + 1) % 3) * 3, d = Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); if (d > L) { L = d; ax.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]).divideScalar(d); } } ax.addScaledVector(n, -ax.dot(n)).normalize(); ay.crossVectors(n, ax); }
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9; for (const t of c.ts) for (let j = 0; j < 3; j++) { const a = (t * 3 + j) * 3, u = P[a] * ax.x + P[a + 1] * ax.y + P[a + 2] * ax.z, w = P[a] * ay.x + P[a + 1] * ay.y + P[a + 2] * ay.z; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, w); v1 = Math.max(v1, w); }
    const st = c.S.kind === 'building' ? Math.floor(c.kd / 4096) : -1;
    const W = S.a.get('aS'), slot = c.ts[0] * 12;
    const side = W ? Math.round(W[slot + 2]) : 0;
    let d = pixelsPerMeter(S.kind, density, st >= 0 ? { style: st, side, glass: Math.round(W[slot + 3]) >> 11 & 3 } : {});
    const big = Math.max(u1 - u0, v1 - v0); if (big * d > sheet - 16) d = (sheet - 16) / big; Object.assign(c, { ax: ax.toArray(), ay: ay.toArray(), u0, v0, d, w: Math.max(2, Math.ceil((u1 - u0) * d)) + PAD * 2, h: Math.max(2, Math.ceil((v1 - v0) * d)) + PAD * 2 }); }
  const lum = c => c.sw ? c.c[0] * .3 + c.c[1] * .59 + c.c[2] * .11 : 0, order = [...charts].sort((a, b) => b.h - a.h || lum(a) - lum(b)); let pg = 0, X = 0, Y = 0, sh = 0; for (const c of order) { if (X + c.w > sheet) { X = 0; Y += sh; sh = 0; } if (Y + c.h > sheet) { pg++; X = Y = sh = 0; } c.pg = pg; c.x = X; c.y = Y; X += c.w; sh = Math.max(sh, c.h); } const pages = pg + 1, lastH = Y + sh;
  { const by = {}; for (const c of charts) { const k = c.sw ? 'swatch' : c.S.kind + (c.S.a.has('aC') ? ' aC' : c.S.a.has('aM') ? ' aM' + c.S.mat.id : '') + ' p' + (c.S.kind === 'building' ? Math.floor(c.kd / 4096) + 'k' + Math.round(c.S.a.get('aS')[c.ts[0] * 12 + 2]) : c.pat); const o = by[k] ||= [0, 0, 0]; o[0]++; o[1] += c.w * c.h; o[2] += c.ts?.length || 1; } rep.space = Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, 24).map(([k, o]) => `${k}: ${o[0]} pieces, ${(o[1] / 1e6).toFixed(2)} Mpx, ${o[2]} tris`); }
  rep.charts = charts.length - swatches.size; rep.swatches = swatches.size; rep.sheets = pages; const pageH = p => p < pages - 1 ? sheet : Math.min(sheet, 2 ** Math.ceil(Math.log2(Math.max(lastH, 64))));
  // ---- 4. run the city's own materials over the sheets
  const run = async (meshes, w, h, base) => {
    const o = { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }, A = new T.WebGLRenderTarget(w, h, { ...o, count: 4 }), D = [0, 1].map(() => new T.WebGLRenderTarget(w, h, o)), out = [];
    try {
      for (const m of meshes) flat.add(m);
      quad.material.uniforms.px.value.set(1 / w, 1 / h); const read = async p => { let from = A.textures[p], k = 0; for (let i = 0; i < 3; i++) { quad.material.uniforms.t.value = from; R.setRenderTarget(D[k]); R.render(qs, cam); from = D[k].texture; k ^= 1; } const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(D[k ^ 1], 0, 0, w, h, px); let max = 0; const [r, g, b] = base[p].map(q => q * 255); for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 128) { px[i] = r; px[i + 1] = g; px[i + 2] = b; } else { const m = Math.max(px[i], px[i + 1], px[i + 2]); if (m > max) max = m; } } out[p] = p === 3 && max < 6 ? null : await jpg(px, w, h, p === 0 ? .9 : p === 2 ? .88 : .84); };
      const draw = night => { U.uNight.value = night; R.setRenderTarget(A); R.setClearColor(0, 0); R.clear(); R.render(flat, cam); }; draw(0); for (const p of [0, 1, 2]) await read(p);
      draw(1); await read(3);
      return out;
    } finally {
      R.setRenderTarget(null); A.dispose(); D.forEach(d => d.dispose()); for (const m of meshes) { flat.remove(m); m.geometry.dispose(); }
    }
  };
  const base = [[.4, .4, .4], [1, .9, 0], [.5, .5, 1], [0, 0, 0]], glb = new Glb({ copyright: 'Modelling: CC0 1.0, except the real murals, paintings, sculptures, logos and signs shown, which belong to their artists and owners. Map data: (c) OpenStreetMap contributors, ODbL 1.0. Elevation and imagery: USGS and USDA, public domain' });
  const addMat = (nm, [c, o, n, e], x = {}) => { const m = { name: nm, pbrMetallicRoughness: { baseColorTexture: { index: glb.texture(c, 'image/jpeg', nm + '_color') }, metallicRoughnessTexture: { index: glb.texture(o, 'image/jpeg', nm + '_orm') } }, normalTexture: { index: glb.texture(n, 'image/jpeg', nm + '_normal') }, ...x }; if (e) { m.emissiveTexture = { index: glb.texture(e, 'image/jpeg', nm + '_night') }; m.emissiveFactor = [0, 0, 0]; m.extras = { nightEmissiveFactor: [1, 1, 1], nightEmissiveStrength: GLOW }; } return glb.material(m); };
  const root = glb.node({ name, translation: [cx, 0, cz], extras: { units: 'metres', up: '+Y', east: '+X', south: '+Z', ...origin } }), rel = P => P.map((q, i) => i % 3 === 0 ? q - cx : i % 3 === 2 ? q - cz : q); let total = 0;
  // For roadTable.js, which leaves a bridge's lines to the shader: those on the ground are shapes of their own
  const cornersOf = (S, t, keys) => [0, 1, 2].map(j => { const c = t * 3 + j, P = S.a.get('position'), four = keys.flatMap(k => Array.from(S.a.get(k).slice(c * 4, c * 4 + 4))); if (S.mat.userData.bakeTop) { const seat = S.a.get('aS'), at = S.a.get('uv'); four.push(...(seat ? seat.slice(c * 4, c * 4 + 4) : [at[c * 2], -at[c * 2 + 1], 0, 0])); } return [P[c * 3], P[c * 3 + 2], P[c * 3 + 1], +(S.kind === 'deck' || (S.mat.userData.bakeTop ? !S.a.has('aS') : onDeck(S.a.get('aA')[c * 4 + 3]))), ...four, ...Array(12 - four.length).fill(0)]; });
  // Lines and crossings as shapes of their own, in plain worn colors
  const addMarks = async (painted, ground) => {
    const side = 64, scale = 32, n = side * scale + 1, shapes = [[], []]; // tiles in meters, samples to a meter and to a side
    const colors = [[.56, .55, .52], [.5, .29, .055]];
    const target = new T.WebGLRenderTarget(n, n, { depthBuffer: false, count: 4 }), px = new Uint8Array(n * n * 4), samples = new Uint8Array(n * n);
    try {
      for (let X = x0; X < x1; X += side) for (let Z = z0; Z < z1; Z += side) {
        // The first and last samples lie on the tile's edges, so that neighbors share them.
        const uv = q => (q * scale + .5) / n, meshes = [];
        try {
          for (const [S, tris] of painted) {
            const P = S.a.get('position'), u = [];
            const near = tris.filter(t => { const at = k => [0, 3, 6].map(j => P[t * 9 + j + k]), a = at(0), b = at(2); return Math.max(...a) > X - 1 && Math.min(...a) < X + side + 1 && Math.max(...b) > Z - 1 && Math.min(...b) < Z + side + 1; });
            if (!near.length) continue;
            for (const t of near) for (let j = 0; j < 9; j += 3) u.push(uv(P[t * 9 + j] - X), uv(P[t * 9 + j + 2] - Z));
            const each = (...v) => new Float32Array(near.flatMap(() => [...v, ...v, ...v]));
            meshes.push(mk(S, near, new Float32Array(u), each(1, 0, 0), each(0, 1, 0), [], 1));
          }
          if (!meshes.length) continue;
          for (const m of meshes) flat.add(m);
          R.setRenderTarget(target); R.setClearColor(0, 0); R.clear(); R.render(flat, cam); R.readRenderTargetPixels(target, 0, 0, n, n, px);
        } finally {
          for (const m of meshes) { flat.remove(m); m.geometry.dispose(); }
        }
        for (const kind of [0, 1]) {
          for (let i = 0; i < samples.length; i++) samples[i] = 255 * (px[i * 4 + kind] / 255) ** 2.2;
          const loops = outlines(soften(samples, n, n), n, n, 90).map(loop => simplify(loop, .6));
          for (const t of fill(loops.filter(loop => loop.length > 2), 20)) shapes[kind].push(t.map(([x, z]) => [X + x / scale, Z + z / scale]));
        }
      }
    } finally {
      R.setRenderTarget(null); target.dispose();
    }
    const prims = shapes.map(marks => drape(marks, ground, .02, .014)).flatMap((P, kind) => P.length ? [{ position: new Float32Array(rel(P)), normal: Float32Array.from(P, (_, i) => +(i % 3 === 1)), index: Uint32Array.from({ length: P.length / 3 }, (_, i) => i), material: glb.material({ name: name + (kind ? '_marks_yellow' : '_marks_white'), pbrMetallicRoughness: { baseColorFactor: [...colors[kind], 1], metallicFactor: 0, roughnessFactor: .8 } }) }] : []);
    if (prims.length) glb.node({ name: 'road_marks', mesh: glb.mesh('road_marks', prims) }, root);
    return prims.reduce((sum, p) => sum + p.index.length / 3, 0);
  };
  { // the ground is one sheet seen from above, with the road markings painted on
    const L = [], painted = []; const gs = soups.filter(S => S.kind === 'ground'); const pos = [], nor = [], uv = []; for (const S of [...gs, ...paint]) { const P = S.a.get('position'), tris = [], u = [], ta = [], fa = []; for (let t = 0; t < S.n; t++) { const k = t * 9; if (S.kind === 'paint' && onDeck(S.a.get('aA')[t * 12 + 3])) {
        // Also coat the ground at the ends where the road meets the bank.
        const x = (P[k] + P[k + 3] + P[k + 6]) / 3, z = (P[k + 2] + P[k + 5] + P[k + 8]) / 3;
        if (!inBox(x, z) || P[k + 1] > W0.groundAt(P[k], P[k + 2]) + .25) continue;
      } tris.push(t); for (let j = 0; j < 3; j++) { u.push(...groundUV(P[k + j * 3], P[k + j * 3 + 2])); ta.push(1, 0, 0); fa.push(0, 1, 0); } } L.push(mk(S, tris, new Float32Array(u), new Float32Array(ta), new Float32Array(fa), [], marks && S.kind === 'paint' ? 2 : 0)); if (marks && S.kind === 'paint') painted.push([S, tris]); if (S.kind === 'ground') { for (const q of P) pos.push(q); for (const q of S.a.get('normal')) nor.push(q); for (let i = 0; i < u.length; i += 2) uv.push(u[i], 1 - u[i + 1]); } }
    const laid = new Map(painted.map(([S, tris]) => [S, new Set(tris)])), decks = live ? soups.filter(S => S.kind === 'deck').flatMap(S => Array.from({ length: S.n }, (_, t) => cornersOf(S, t, ['aD']))) : [], stands = live ? soups.filter(S => S.mat.userData.bakeTop).flatMap(S => Array.from({ length: S.n }, (_, t) => cornersOf(S, t, []))) : [];
    if (pos.length) { const im = await run(L, ground, ground, base), m = addMat(name + '_ground', im), w = weldBaked({ position: rel(pos), normal: nor, uv }); if (live) { const { data, ...sizes } = packRoads({ decks, stands, paint: paint.flatMap(S => Array.from({ length: S.n }, (_, t) => t).filter(t => laid.get(S)?.has(t) || onDeck(S.a.get('aA')[t * 12 + 3])).map(t => cornersOf(S, t, ['aA', 'aB', 'aC']))) }), pixels = [ground / Math.max(box[2] - box[0], box[3] - box[1]), pixelsPerMeter('deck', density), charts.find(c => c.S.mat.userData.bakeTop)?.d ?? 0]; rep.roads = sizes; glb.j.materials[m].extras = { ...glb.j.materials[m].extras, roads: { ...sizes, pixels, data: base64(data) } }; } glb.node({ name: 'ground', mesh: glb.mesh('ground', [{ ...w, material: m }]) }, root); total += w.index.length / 3; }
    else for (const m of L) m.geometry.dispose();
    if (painted.length) total += rep.markTriangles = await addMarks(painted, pos);
    rep.waterTriangles = await addWater(glb, root, water, box, pos);
    total += rep.waterTriangles;
  }
  for (const m of canopies) total += await addCanopies(glb, root, m, cx, cz);
  const uvOf = (c, S, t) => { const P = S.a.get('position'), H = pageH(c.pg); if (c.sw) return [c.x + 3.4, c.y + 3.4, c.x + 4.6, c.y + 3.4, c.x + 4, c.y + 4.6].map((q, i) => q / (i % 2 ? H : sheet)); const o = []; for (let j = 0; j < 3; j++) { const a = (t * 3 + j) * 3, u = P[a] * c.ax[0] + P[a + 1] * c.ax[1] + P[a + 2] * c.ax[2], w = P[a] * c.ay[0] + P[a + 1] * c.ay[1] + P[a + 2] * c.ay[2]; o.push((c.x + PAD + (u - c.u0) * c.d) / sheet, (c.y + PAD + (w - c.v0) * c.d) / H); } return o; };
  const paintDeck = deckPainter(paint);
  rep.deckPaintTriangles = 0;
  const parts = new Map(), pageMat = [];
  for (let p = 0; p < pages; p++) { const L = [], overlays = new Map(); for (const S of soups) { if (S.kind === 'ground') continue; const tris = [], ex = charts.filter(c => c.sw && c.S === S && c.pg === p), u = [], ta = [], fa = [], N = S.a.get('normal'), P = S.a.get('position'); for (let t = 0; t < S.n; t++) { const c = charts[S.chart[t]]; if (!c || c.pg !== p) continue; const q = uvOf(c, S, t); if (!c.sw) { tris.push(t); u.push(...q); const f = c.n3.toArray();
            if (S.kind === 'deck') paintDeck(P.slice(t * 9, t * 9 + 9), q, c.ax, f, overlays);
            for (let j = 0; j < 3; j++) { ta.push(...c.ax); fa.push(...f); } }
          const nm = S.own ? S.own : S.kind === 'building' ? 'building_' + (homeOf((P[t * 9] + P[t * 9 + 3] + P[t * 9 + 6]) / 3, 0, (P[t * 9 + 2] + P[t * 9 + 5] + P[t * 9 + 8]) / 3, Math.round(S.a.get('aS')[t * 12 + 1]))?.id ?? 'other') : S.kind === 'deck' ? 'bridge_decks' : S.a.has('aC') ? 'street_furniture_and_rooftops' : S.a.has('aM') ? 'architectural_details' : 'glazing_and_lights', key = nm + '|' + p + '|' + S.mat.side; if (!parts.has(key)) parts.set(key, { nm, p, side: S.mat.side, position: [], normal: [], uv: [], axes: [] }); const o = parts.get(key); o.axes.push(c.sw ? null : c.ax); for (let i = t * 9; i < t * 9 + 9; i++) { o.position.push(P[i]); o.normal.push(N[i]); } for (let j = 0; j < 6; j += 2) o.uv.push(q[j], 1 - q[j + 1]); }
      for (const e of ex) { [e.ax, e.ay] = across(e.n); const H = pageH(p); for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { u.push((e.x + i * e.w) / sheet, (e.y + j * e.h) / H); ta.push(...e.ax); fa.push(...e.n); } } if (tris.length + ex.length) L.push(mk(S, tris, new Float32Array(u), new Float32Array(ta), new Float32Array(fa), ex)); }
    for (const layer of overlays.values()) {
      rep.deckPaintTriangles += layer.n;
      L.push(mk(layer, Array.from({ length: layer.n }, (_, i) => i), new Float32Array(layer.uv),
        new Float32Array(layer.tangent), new Float32Array(layer.face), []));
    }
    const im = await run(L, sheet, pageH(p), base), list = rowList(), map = live && { width: sheet / SPOT, height: pageH(p) / SPOT, data: new Uint16Array(sheet * pageH(p) / SPOT ** 2) };
    if (live) for (const c of charts) {
      if (c.pg !== p || !c.own?.row || c.own.along && !c.own.fit) { if (!c.sw && c.pg === p) (rep.pictures ||= {})[c.S.kind + ' ' + (c.own?.key.slice(0, 5) ?? '')] = ((rep.pictures ||= {})[c.S.kind + ' ' + (c.own?.key.slice(0, 5) ?? '')] || 0) + 1; continue; }
      markPiece(map, c, PAD, list.number(c.own.row(c.sw ? 1 : 1 / c.d, c.own.fit)));
    }
    const extras = list.rows.length ? { surfaceRows: base64(list.numbers) } : null; if (extras) { glb.texture(await numberPng(map), 'image/png', `${name}_sheet${p}_surfaces`); rep.surfaceRows = (rep.surfaceRows || 0) + list.rows.length; }
    pageMat[p] = [addMat(`${name}_sheet${p}`, im)]; if (extras) Object.assign(glb.j.materials[pageMat[p][0]].extras ||= {}, extras); const m1 = JSON.parse(JSON.stringify(glb.j.materials[pageMat[p][0]])); m1.name += '_two_sided'; m1.doubleSided = true; pageMat[p][1] = glb.material(m1); }
  const groups = new Map(); for (const o of parts.values()) { if (!groups.has(o.nm)) groups.set(o.nm, []); groups.get(o.nm).push(o); } for (const [nm, L] of groups) { const pr = L.map(o => { const w = weldBaked({ position: rel(o.position), normal: o.normal, uv: o.uv }, o.axes); total += w.index.length / 3; return { ...w, material: pageMat[o.p][o.side === T.DoubleSide ? 1 : 0] }; }); const id = nm.startsWith('building_') ? nm.slice(9) : null, home = id && P0.find(q => q.home.id === id)?.home; glb.node({ name: nm, mesh: glb.mesh(nm, pr), ...(home ? { extras: { building: id, ...(home.name ? { name: home.name } : {}) } } : {}) }, root); }
  // What falls on or shines from a picture after dark, where one strength for all of it won't do: its own shader, run over the picture
  const nightPicture = async m => {
    const { image, flipY } = m.material.map, G = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, { position, normal, uv } = G.attributes, n = position.count, S = { mat: m.material, n: n / 3, a: new Map(), size: new Map(), frame: Array(n / 3).fill(0) };
    frameOf(S, m.matrixWorld); N3.getNormalMatrix(m.matrixWorld);
    const list = (A, place) => Array.from({ length: n }, (_, i) => place(v.fromBufferAttribute(A, i)).toArray()).flat(), uvs = Float32Array.from({ length: n * 2 }, (_, i) => (i % 2 && !flipY ? 1 - uv.array[i] : uv.array[i]));
    for (const [k, size, values] of [['position', 3, list(position, q => q.applyMatrix4(m.matrixWorld))], ['normal', 3, list(normal, q => q.applyMatrix3(N3).normalize())], ['uv', 2, uv.array]]) { S.a.set(k, values); S.size.set(k, size); }
    return (await run([mk(S, [...S.frame.keys()], uvs, new Float32Array(n * 3).fill(1), Float32Array.from(S.a.get('normal')), [])], image.width, image.height, base))[3];
  };
  const equal = (a, b) => a === b || a?.length === b?.length && a.every((value, i) => value === b[i]);
  if (pics.length) { const sg = glb.node({ name: 'signs' }, root), made = []; for (const m of pics) { const im = m.material.map.image, G = m.geometry, n = G.index ? G.index.count : G.attributes.position.count, o = { position: [], normal: [], uv: [] }; N3.getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < n; i++) { const q = G.index ? G.index.getX(i) : i; v.fromBufferAttribute(G.attributes.position, q).applyMatrix4(m.matrixWorld); o.position.push(v.x, v.y, v.z); v.fromBufferAttribute(G.attributes.normal, q).applyMatrix3(N3).normalize(); o.normal.push(v.x, v.y, v.z); o.uv.push(G.attributes.uv.getX(q), m.material.map.flipY ? 1 - G.attributes.uv.getY(q) : G.attributes.uv.getY(q)); }
      const own = !!m.material.userData.bakeNight, lit = own ? await nightPicture(m) : null; let look = made.find(q => q.im === im && q.own === own && equal(q.lit, lit)); if (!look) { const c = new OffscreenCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); const t = { index: glb.texture(new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()), 'image/png', 'sign_' + made.length) }; const dark = own && !lit; look = { im, own, lit, material: glb.material({ name: 'sign_' + made.length, doubleSided: m.material.side === T.DoubleSide,
        ...(m.material.alphaTest > 0 ? { alphaMode: 'MASK', alphaCutoff: m.material.alphaTest } : {}),
        pbrMetallicRoughness: { baseColorTexture: t, metallicFactor: 0, roughnessFactor: .7 }, emissiveTexture: lit ? { index: glb.texture(lit, 'image/jpeg', `sign_${made.length}_night`) } : t, emissiveFactor: [0, 0, 0], extras: { nightEmissiveFactor: [1, 1, 1], nightEmissiveStrength: lit ? GLOW : dark ? 0 : m.material.userData.night ?? 0 } }) }; made.push(look); }
      const w = weld({ position: rel(o.position), normal: o.normal, uv: o.uv }); total += w.index.length / 3; glb.node({ name: m.name || 'sign_' + sg + '_' + glb.j.nodes.length, mesh: glb.mesh(m.name || 'sign', [{ ...w, material: look.material }]) }, sg); } }
  // ---- 5. trees: one shape per kind and leaf color, placed as many times as there are trees
  if (trees.length) { const map = trees[0].m.material.map, c = new OffscreenCanvas(map.image.width, map.image.height), g2 = c.getContext('2d'); g2.drawImage(map.image, 0, 0); const leaf = glb.texture(new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()), 'image/png', 'leaves'), flip = map.flipY; const NAMES = ['oak', 'maple', 'elm', 'pine', 'shrub'], shapes = new Map(), mats = new Map(), tr = glb.node({ name: 'trees' }, root), col = new T.Color(), hs = {}, pos = new T.Vector3(), rot = new T.Quaternion(), scl = new T.Vector3(); let k = 0, placed = 0;
    const bark = glb.material({ name: 'bark', pbrMetallicRoughness: { baseColorFactor: [.13, .11, .088, 1], metallicFactor: 0, roughnessFactor: .95 } });
    for (const { m, ids } of trees) { const G = m.geometry; if (!shapes.has(G)) { const A = G.attributes, n = G.index ? G.index.count : A.position.count, s = [0, 1].map(() => ({ position: [], normal: [], uv: [], color: [] })); for (let i = 0; i < n; i += 3) { const id = j => G.index ? G.index.getX(i + j) : i + j, L = A.aLeaf.getX(id(0)) > .05 ? 1 : 0, o = s[L]; for (let j = 0; j < 3; j++) { const q = id(j), y = A.position.getY(q); o.position.push(A.position.getX(q), y, A.position.getZ(q)); o.normal.push(A.normal.getX(q), A.normal.getY(q), A.normal.getZ(q)); o.uv.push(A.uv.getX(q), flip ? 1 - A.uv.getY(q) : A.uv.getY(q)); const f = Math.min(1, Math.max(0, (y - .3) / .65)), h = A.aLeaf.getX(q) * (.62 + .48 * f * f * (3 - 2 * f)) / 1.35, a = A.aLeaf.getY(q); o.color.push(...[[.72, 1.22], [1.02, 1.06], [.8, .72]].map(([p, r]) => Math.min(1, (p + (r - p) * a) * h))); } }
        const kind = NAMES[Math.min(4, [...G.userData?.kind !== undefined ? [G.userData.kind] : [shapes.size]][0])]; const w0 = weld({ ...s[0], uv: null, color: null }), w1 = weld(s[1]); shapes.set(G, { kind: kind || 'tree', trunk: w0, leaf: w1, by: new Map(), acc: null }); } const sh2 = shapes.get(G);
      for (const i of ids) { m.getMatrixAt(i, M4); M4.decompose(pos, rot, scl); col.fromArray(m.instanceColor.array, i * 3); col.getHSL(hs, T.LinearSRGBColorSpace); const key = [Math.round(hs.h * 14), Math.round(hs.l * 14)].join(); if (!mats.has(key)) mats.set(key, glb.material({ name: 'leaves_' + key.replace(',', '_'), alphaMode: 'MASK', alphaCutoff: .38, doubleSided: true, pbrMetallicRoughness: { baseColorTexture: { index: leaf }, baseColorFactor: [col.r, col.g, col.b].map(q => Math.min(1, q * 1.75 * 1.35)).concat(1), metallicFactor: 0, roughnessFactor: .95 } })); const mt = mats.get(key); if (!sh2.by.has(mt)) { if (!sh2.acc) { const m0 = glb.mesh('', [{ ...sh2.trunk, material: bark }, { ...sh2.leaf, material: mt }].filter(p => p.index.length)); sh2.acc = glb.j.meshes[m0].primitives; glb.j.meshes.length = m0; } const me = glb.j.meshes.push({ name: `${sh2.kind}_${mt}`, primitives: sh2.acc.map(p => ({ ...p, material: p.material === bark ? bark : mt })) }) - 1; sh2.by.set(mt, me); }
        glb.node({ name: `${sh2.kind}_${k++}`, mesh: sh2.by.get(mt), translation: [pos.x - cx, pos.y, pos.z - cz].map(q => +q.toFixed(3)), rotation: rot.toArray().map(q => +q.toFixed(5)), scale: scl.toArray().map(q => +q.toFixed(3)) }, tr); placed += (sh2.trunk.index.length + sh2.leaf.index.length) / 3; } }
    rep.trees = k; rep.treeTriangles = placed; }
  if (cars) Object.assign(rep, addParked(glb, root, W0, window.city.cars.spots, box));
  rep.triangles = total; rep.nodes = glb.j.nodes.length; rep.materials = glb.j.materials.length; const blob = glb.done(); rep.bytes = blob.size; return { blob, rep };
  } finally {
    U.uLamp.value = keepU.lamp; U.uNight.value = keepU.night; U.uCut.value = keepU.cut; R.setClearColor(0, 1);
    dark.dispose(); quad.geometry.dispose(); quad.material.dispose();
    for (const mats of matOf.values()) for (const m of Object.values(mats)) m.dispose();
  }
}
