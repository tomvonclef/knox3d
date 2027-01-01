// Möller–Trumbore ray-triangle intersection against a flat triangle buffer (9 coordinates per triangle at offset k).
// Returns signed hit distance (+t for front face det > 0, -t for back face det < 0), or 0 on miss.
export function rayTriangle(verts, k, o, d, detEps = 1e-12, minT = 1e-4) {
  const ax = verts[k + 3] - verts[k], ay = verts[k + 4] - verts[k + 1], az = verts[k + 5] - verts[k + 2];
  const bx = verts[k + 6] - verts[k], by = verts[k + 7] - verts[k + 1], bz = verts[k + 8] - verts[k + 2];
  const px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx;
  const det = ax * px + ay * py + az * pz;
  if (Math.abs(det) < detEps) return 0;
  const tx = o[0] - verts[k], ty = o[1] - verts[k + 1], tz = o[2] - verts[k + 2];
  const u = (tx * px + ty * py + tz * pz) / det;
  if (u < 0 || u > 1) return 0;
  const qx = ty * az - tz * ay, qy = tz * ax - tx * az, qz = tx * ay - ty * ax;
  const w = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
  if (w < 0 || u + w > 1) return 0;
  const t = (bx * qx + by * qy + bz * qz) / det;
  return t > minT ? (det > 0 ? t : -t) : 0;
}
