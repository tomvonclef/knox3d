// Finds places where two faces of different color lie in one plane and can
// be seen, which flicker as the camera moves. Returns [area, x, y, z] in the
// mesh's own frame, largest first. A face hidden behind another one within
// the same mesh does not count.
import * as T from 'three';
export function overlaps(mesh, { gap = .004, least = .02, reach = 40 } = {}) {
  const p = mesh.geometry.attributes.position, col = mesh.geometry.attributes.color, faces = [], planes = new Map();
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => new T.Vector3().fromBufferAttribute(p, i + k)), n = b.clone().sub(a).cross(c.clone().sub(a)), area = n.length() / 2;
    if (area < .004) continue; n.normalize(); if ([n.x, n.y, n.z].find(v => Math.abs(v) > .02) < 0) n.negate();
    const f = { i: faces.length, p: [a, b, c], n, area, c: [col.getX(i), col.getY(i), col.getZ(i)] }, key = [n.x, n.y, n.z].map(v => Math.round(v * 200)).join(), o = Math.floor(n.dot(a) / gap); faces.push(f);
    for (const q of [o, o + 1]) { const k = key + '|' + q; if (!planes.has(k)) planes.set(k, []); planes.get(k).push(f); }
  }
  // Clip one triangle by the other in their shared plane.
  const shared = (A, B) => {
    const u = A.p[1].clone().sub(A.p[0]).normalize(), v = A.n.clone().cross(u), flat = f => f.p.map(q => { const w = q.clone().sub(A.p[0]); return [w.dot(u), w.dot(v)]; }), C = flat(B); let S = flat(A);
    const turn = (C[1][0] - C[0][0]) * (C[2][1] - C[0][1]) - (C[2][0] - C[0][0]) * (C[1][1] - C[0][1]) > 0 ? 1 : -1;
    for (let i = 0; i < 3 && S.length; i++) {
      const [x, y] = C[i], [X, Y] = C[(i + 1) % 3], f = q => turn * ((X - x) * (q[1] - y) - (Y - y) * (q[0] - x)), out = [];
      S.forEach((s, j) => { const e = S[(j + 1) % S.length], a = f(s), b = f(e); if (a >= 0) out.push(s); if (a * b < 0) { const t = a / (a - b); out.push([s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]); } }); S = out;
    }
    let area = 0; for (let j = 1; j + 1 < S.length; j++) area += (S[j][0] - S[0][0]) * (S[j + 1][1] - S[0][1]) - (S[j + 1][0] - S[0][0]) * (S[j][1] - S[0][1]);
    if (!S.length) return [0]; const m = S.reduce((s, q) => [s[0] + q[0] / S.length, s[1] + q[1] / S.length], [0, 0]); return [Math.abs(area) / 2, A.p[0].clone().addScaledVector(u, m[0]).addScaledVector(v, m[1])];
  };
  const seen = new Set(), found = [], ray = new T.Raycaster(); mesh.updateMatrixWorld(); ray.far = reach;
  for (const list of planes.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const A = list[i], B = list[j]; if (Math.hypot(...A.c.map((v, k) => v - B.c[k])) < .02) continue;
    const id = A.i * faces.length + B.i; if (seen.has(id)) continue; seen.add(id);
    const [area, at] = shared(A, B); if (area < least) continue;
    const open = [1, -1].some(e => { const n = A.n.clone().multiplyScalar(e).transformDirection(mesh.matrixWorld); ray.set(at.clone().applyMatrix4(mesh.matrixWorld).addScaledVector(n, gap * 1.2), n); return !ray.intersectObject(mesh, false).length; });
    if (open) found.push([+area.toFixed(3), ...at.toArray().map(v => +v.toFixed(2))]);
  }
  return found.sort((a, b) => b[0] - a[0]);
}
