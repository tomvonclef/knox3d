// Finds faces of different colors that lie in one plane and look the same way,
// over all given meshes at once. Where a camera can see such a spot, the two
// take turns showing as it moves. Faces back to back are left out: there two
// solids touch, and nobody sees either. Returns { area, at, a, b } on the map, largest first, with the
// names of the two meshes.
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { buildLandmarks } from '../src/landmarks.js';

// ROOM is how much air a camera needs in front of a spot.
const TILE = 24, CELL = 3, REACH = 90, ROOM = 2.5;
// Directions a camera could look from, as [angle from the normal, turn].
const VIEWS = [[0, 0], ...[.6, 1.05, 1.35].flatMap(a => Array.from({ length: 8 }, (_, i) => [a, i * Math.PI / 4 + a]))];

// A sheet without vertex colors, such as a painted sign, differs from
// everything but itself. below(x, z) is the ground, under which nobody looks.
export function level(meshes, { gap = .0015, least = .02, tone = .08, below = () => -Infinity } = {}) {
  const size = m => Math.floor((m.geometry.index ?? m.geometry.attributes.position).count / 3), n = meshes.reduce((s, m) => s + size(m), 0), v = new T.Vector3();
  const X = new Float32Array(n * 9), L = new Float32Array(n * 3), N = new Float32Array(n * 3), owner = new Uint16Array(n), big = new Uint8Array(n); let f = 0;
  meshes.forEach((m, k) => {
    m.updateWorldMatrix(true, false); const g = m.geometry, p = g.attributes.position, c = g.attributes.color, at = i => g.index ? g.index.getX(i) : i;
    for (let i = 0; i < size(m); i++, f++) {
      for (let j = 0; j < 3; j++) v.fromBufferAttribute(p, at(i * 3 + j)).applyMatrix4(m.matrixWorld).toArray(X, f * 9 + j * 3);
      const e = at(i * 3); if (c) for (let j = 0; j < 3; j++) L[f * 3 + j] = Math.max(0, c.getComponent(e, j)) ** (1 / 2.2); else L[f * 3] = -1 - k; owner[f] = k;
    }
  });
  for (let i = 0; i < n; i++) {
    const o = i * 9, ax = X[o + 3] - X[o], ay = X[o + 4] - X[o + 1], az = X[o + 5] - X[o + 2], bx = X[o + 6] - X[o], by = X[o + 7] - X[o + 1], bz = X[o + 8] - X[o + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z); if (l < .004) continue;
    N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; big[i] = 1;
  }
  // Faces by tile of the map, direction and distance along it.
  const tiles = new Map(), span = (i, k) => { const o = i * 9 + k; return [Math.min(X[o], X[o + 3], X[o + 6]), Math.max(X[o], X[o + 3], X[o + 6])]; };
  for (let i = 0; i < n; i++) if (big[i]) { const [x0, x1] = span(i, 0), [z0, z1] = span(i, 2); for (let a = Math.floor(x0 / TILE); a <= Math.floor(x1 / TILE); a++) for (let b = Math.floor(z0 / TILE); b <= Math.floor(z1 / TILE); b++) { const k = a * 1e5 + b; let t = tiles.get(k); if (!t) tiles.set(k, t = []); t.push(i); } }
  const pairs = [], done = new Set();
  for (const [k, ids] of tiles) {
    // Measure from the middle of the tile. From the middle of the map, a hair of
    // difference in angle would already move a plane by meters.
    const planes = new Map(), ox = (Math.round(k / 1e5) + .5) * TILE, oz = (k - Math.round(k / 1e5) * 1e5 + .5) * TILE;
    for (const i of ids) {
      const a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2], d = a * (X[i * 9] - ox) + b * X[i * 9 + 1] + c * (X[i * 9 + 2] - oz), near = w => { const q = w * 150, r = Math.round(q), f = q - r; return Math.abs(f) > .47 ? [r, r + Math.sign(f)] : [r]; }, o = Math.floor(d / gap);
      for (const x of near(a)) for (const y of near(b)) for (const z of near(c)) for (const s of [o, o + 1]) { const k = ((x + 200) * 512 + y + 200) * 512 + z + 200 + (s + 1e6) * 2 ** 28; const l = planes.get(k); if (l) l.push(i); else planes.set(k, [i]); }
    }
    for (const l of planes.values()) {
      // Colors all within half the threshold of one are within it of each other.
      if (l.length < 2 || l.every(i => apart(l[0], i) <= tone / 2)) continue;
      const i0 = l[0] * 3, A = new T.Vector3(N[i0], N[i0 + 1], N[i0 + 2]), U = new T.Vector3(Math.abs(A.y) > .9 ? 1 : 0, Math.abs(A.y) > .9 ? 0 : 1, 0).cross(A).normalize(), V = A.clone().cross(U);
      const flat = l.map(i => { const q = []; for (let j = 0; j < 3; j++) { const o = i * 9 + j * 3; q.push([X[o] * U.x + X[o + 1] * U.y + X[o + 2] * U.z, X[o] * V.x + X[o + 1] * V.y + X[o + 2] * V.z]); } return { i, q, u0: Math.min(q[0][0], q[1][0], q[2][0]), u1: Math.max(q[0][0], q[1][0], q[2][0]), v0: Math.min(q[0][1], q[1][1], q[2][1]), v1: Math.max(q[0][1], q[1][1], q[2][1]) }; }).sort((a, b) => a.u0 - b.u0);
      let open = []; for (const f of flat) { open = open.filter(e => e.u1 > f.u0 + 1e-3); for (const e of open) if (e.v1 > f.v0 + 1e-3 && e.v0 < f.v1 - 1e-3 && differ(e.i, f.i)) { const id = Math.min(e.i, f.i) * n + Math.max(e.i, f.i); if (done.has(id)) continue; done.add(id); const [area, m] = shared(e.q, f.q); if (area < .002) continue; const h = A.x * X[f.i * 9] + A.y * X[f.i * 9 + 1] + A.z * X[f.i * 9 + 2], at = [0, 1, 2].map(k => m[0] * U.getComponent(k) + m[1] * V.getComponent(k) + h * A.getComponent(k)); if (Math.abs(off(e.i, at) - off(f.i, at)) < gap) pairs.push({ area, at, n: A, i: e.i, j: f.i }); } open.push(f); }
    }
  }
  // How far a point is in front of the plane of face i.
  function off(i, p) { return [0, 1, 2].reduce((s, k) => s + N[i * 3 + k] * (p[k] - X[i * 9 + k]), 0); }
  function apart(i, j) { const a = i * 3, b = j * 3; return Math.hypot(L[a] - L[b], L[a + 1] - L[b + 1], L[a + 2] - L[b + 2]); }
  function differ(i, j) { return apart(i, j) > tone; }
  // Small pieces of one spot count together.
  const spots = []; for (const p of pairs.sort((a, b) => b.area - a.area)) { const s = spots.find(s => s.a === owner[p.i] && s.b === owner[p.j] || s.b === owner[p.i] && s.a === owner[p.j] ? s.n.dot(p.n) > .999 && Math.hypot(...s.at.map((v, k) => v - p.at[k])) < 1.2 : false); if (s) { s.area += p.area; if (s.points.length < 6) s.points.push(p); } else spots.push({ area: p.area, at: p.at, n: p.n, a: owner[p.i], b: owner[p.j], points: [p] }); }
  const wide = spots.filter(s => s.area >= least);
  // Every triangle by the 3 m cells it touches, in one long list.
  const SIZE = 2 ** 22, slot = (a, b, c) => (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & SIZE - 1, count = new Uint32Array(SIZE + 1);
  const each = (i, f) => { const [a, b, c] = [0, 1, 2].map(k => span(i, k).map(w => Math.floor(w / CELL))); for (let x = a[0]; x <= a[1]; x++) for (let y = b[0]; y <= b[1]; y++) for (let z = c[0]; z <= c[1]; z++) f(slot(x, y, z)); };
  let cells; const fill = () => { for (let i = 0; i < n; i++) each(i, s => count[s + 1]++); for (let s = 0; s < SIZE; s++) count[s + 1] += count[s]; cells = new Uint32Array(count[SIZE]); const next = count.slice(); for (let i = 0; i < n; i++) each(i, s => { cells[next[s]++] = i; }); };
  // How far a sight line from o runs, negative when it ends on the back of a
  // face: then it started inside something solid.
  const tried = new Uint32Array(n); let turn = 0;
  function sight(o, d) {
    turn++; const c = o.map(w => Math.floor(w / CELL)), step = d.map(Math.sign), gone = d.map(w => Math.abs(CELL / (w || 1e-12))), next = o.map((w, k) => (step[k] > 0 ? (c[k] + 1) * CELL - w : w - c[k] * CELL) / (Math.abs(d[k]) || 1e-12)); let best = Infinity, back = false;
    for (let from = 0; from < REACH && from < best;) { const s = slot(...c); for (let e = count[s]; e < count[s + 1]; e++) { const i = cells[e]; if (tried[i] === turn) continue; tried[i] = turn; const h = hit(i, o, d); if (h && Math.abs(h) < best) { best = Math.abs(h); back = h < 0; } } const k = next[0] < next[1] ? next[0] < next[2] ? 0 : 2 : next[1] < next[2] ? 1 : 2; from = next[k]; next[k] += gone[k]; c[k] += step[k]; }
    return back ? -best : best;
  }
  function hit(i, o, d) {
    const k = i * 9, ax = X[k + 3] - X[k], ay = X[k + 4] - X[k + 1], az = X[k + 5] - X[k + 2], bx = X[k + 6] - X[k], by = X[k + 7] - X[k + 1], bz = X[k + 8] - X[k + 2], px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-9) return 0;
    const tx = o[0] - X[k], ty = o[1] - X[k + 1], tz = o[2] - X[k + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) return 0; const qx = ty * az - tz * ay, qy = tz * ax - tx * az, qz = tx * ay - ty * ax, w = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (w < 0 || u + w > 1) return 0; const t = (bx * qx + by * qy + bz * qz) / det; return t > 1e-4 ? det > 0 ? t : -t : 0;
  }
  const free = p => { const u = new T.Vector3(Math.abs(p.n.y) > .9 ? 1 : 0, Math.abs(p.n.y) > .9 ? 0 : 1, 0).cross(p.n).normalize(), w = p.n.clone().cross(u); let seen = 0, solid = 0; for (const [a, b] of VIEWS) { const d = p.n.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a) * Math.cos(b)).addScaledVector(w, Math.sin(a) * Math.sin(b)), o = p.at.map((v, k) => v + p.n.getComponent(k) * (gap + .001)); if (o[1] < below(o[0], o[2])) return false; const l = sight(o, [d.x, d.y, d.z]); if (l < 0) solid++; else if (l > ROOM && o[1] + d.y * 2 > below(o[0] + d.x * 2, o[2] + d.z * 2)) seen++; if (solid > 4) return false; } return seen > 1; };
  if (wide.length) fill();
  return wide.filter(s => s.points.some(free)).map(s => ({ area: +s.area.toFixed(3), at: s.at.map(v => +v.toFixed(2)), n: s.n.toArray().map(v => +v.toFixed(3)), a: meshes[s.a].name, b: meshes[s.b].name })).sort((a, b) => b.area - a.area);
}
// Flat clip of triangle A by B: [area, middle].
function shared(A, B) {
  let S = A; const turn = (B[1][0] - B[0][0]) * (B[2][1] - B[0][1]) - (B[2][0] - B[0][0]) * (B[1][1] - B[0][1]) > 0 ? 1 : -1;
  for (let i = 0; i < 3 && S.length; i++) { const [x, y] = B[i], [X, Y] = B[(i + 1) % 3], f = q => turn * ((X - x) * (q[1] - y) - (Y - y) * (q[0] - x)), out = []; S.forEach((s, j) => { const e = S[(j + 1) % S.length], a = f(s), b = f(e); if (a >= 0) out.push(s); if (a * b < 0) { const t = a / (a - b); out.push([s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]); } }); S = out; }
  if (S.length < 3) return [0]; let area = 0; for (let j = 1; j + 1 < S.length; j++) area += (S[j][0] - S[0][0]) * (S[j + 1][1] - S[0][1]) - (S[j + 1][0] - S[0][0]) * (S[j][1] - S[0][1]); return [Math.abs(area) / 2, [0, 1].map(k => S.reduce((s, q) => s + q[k], 0) / S.length)];
}

// Every solid mesh of the modeled landmarks, built without a browser, and the
// ground. What can be seen through can't flicker this way, and is left out.
export async function landmarkMeshes() {
  return withoutBrowser(async () => {
    const W = await loadWorld(read), { g } = buildLandmarks(W), meshes = [];
    g.traverse(m => { if (m.isMesh && !m.isInstancedMesh && ![m.material].flat().some(q => q.transparent || q.polygonOffset || !q.depthWrite)) meshes.push(m); });
    return { meshes, ground: (x, z) => W.groundAt(x, z) - .05 };
  });
}
// Runs f with stand-ins for the canvases that signs and textures are painted
// on. They stay blank, and only shapes come out right.
export async function withoutBrowser(f) {
  const blank = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) }), plain = { measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), getImageData: (x, y, w, h) => blank(w, h), createImageData: blank }, before = [globalThis.document, globalThis.Path2D, globalThis.OffscreenCanvas];
  const canvas = () => ({ width: 1, height: 1, getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : plain[k] ?? (() => {}), set: (o, k, v) => { o[k] = v; return true; } }) });
  globalThis.document = { createElement: canvas }; globalThis.OffscreenCanvas = class { constructor() { return canvas(); } };
  globalThis.Path2D = class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
  try { return await f(); } finally { for (const [k, v] of [['document', before[0]], ['Path2D', before[1]], ['OffscreenCanvas', before[2]]]) if (v === undefined) delete globalThis[k]; else globalThis[k] = v; }
}
// Spots by building, as in test/level.json: x, y, z in decimeters, one after
// the other. fresh() returns those that the file doesn't have, and trimmed()
// the file without the spots that are gone. It never takes in a new one.
export const pairOf = s => s.a === s.b ? s.a : [s.a, s.b].sort().join(' and ');
export const fresh = (spots, known) => spots.filter(s => { const l = known[pairOf(s)] ?? []; for (let i = 0; i < l.length; i += 3) if (Math.hypot(...s.at.map((v, k) => v - l[i + k] / 10)) < .7) return false; return true; });
export const trimmed = (spots, known) => { const next = {}, added = new Set(fresh(spots, known)); for (const s of spots) if (!added.has(s)) (next[pairOf(s)] ??= []).push(...s.at.map(v => Math.round(v * 10))); return next; };
