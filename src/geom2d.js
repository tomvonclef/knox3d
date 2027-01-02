// Pure 2D geometry helpers, shared by the model, map data and tools without Three.js.

// Even-odd ray cast against a flat ring of decimeter [x0, z0, x1, z1, ...] pairs.
export function pointInDecimeterRing(ring, x, z) {
  const X = x * 10, Z = z * 10;
  let inside = false;
  for (let i = 0, n = ring.length, j = n - 2; i < n; j = i, i += 2) {
    const az = ring[i + 1], bz = ring[j + 1];
    if ((az > Z) !== (bz > Z) && X < (ring[j] - ring[i]) * (Z - az) / (bz - az) + ring[i]) inside = !inside;
  }
  return inside;
}

// Even-odd ray cast against a polygon of [x, z] pairs.
export function pointInPolygon(points, x, z) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[i], [bx, bz] = points[j];
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}
