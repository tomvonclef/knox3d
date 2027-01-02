// Two attached rows on the north side of Highland Avenue. Each has a
// 1:3 gable with a step down toward the street. See references/roof-layouts/campus.md.
const west = { ridge: -28, left: -33.36, right: -22.49, high: 55.05, low: 53.82, wall: 51.66 };
const east = { ridge: -9.35, left: -15.85, right: -4.93, high: 55.82, low: 54.58, wall: 52.18 };
const start = -7.96, step = 12.9, end = 29.87, thickness = .12;
const angle = Math.atan2(.357, .934), c = Math.cos(angle), s = Math.sin(angle);
const local = (x, z) => [c * (x + 985.2) - s * (z - 104), s * (x + 985.2) + c * (z - 104)];
const height = (roof, u, v) => (v < step ? roof.high : roof.low) - Math.abs(u - roof.ridge) / 3;

function roofOf(part) {
  if (part[4] === 358 && part[0][0][0] === -9969 && part[0][0][1] === 1401) return west;
  if (part[4] === 301 && part[0][0][0] === -9883 && part[0][0][1] === 1368) return east;
}

export function highlandLevels(W) {
  for (const part of W.city.parts) {
    const roof = roofOf(part);
    if (!roof) continue;
    for (let x = -1021; x <= -977; x += 2) for (let z = 95; z <= 145; z += 2) {
      const [u, v] = local(x, z);
      if (u < roof.left || u > roof.right || v < start || v > end) continue;
      W.surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2] = height(roof, u, v);
    }
  }
}

export function highlandRoof(part, g) {
  const roof = roofOf(part);
  if (!roof) return;
  const { left, ridge, right, wall } = roof;
  g.push(-985.2, 0, 104, 0, angle);
  // Continue the existing GIS walls to the soffits. Split each face
  // where it crosses the ridge or passes the vertical step.
  const ring = part[0][0];
  const corner = i => local(ring[i] / 10, ring[i + 1] / 10);
  g.set(part[3][1], .9, 0, 0, 15);
  for (let i = 0; i < ring.length; i += 2) {
    const [x, z] = corner(i), [a, b] = corner((i + 2) % ring.length);
    const point = t => [x + (a - x) * t, z + (b - z) * t];
    const cuts = [0, 1, (ridge - x) / (a - x), (step - z) / (b - z)]
      .filter(t => t >= 0 && t <= 1).sort((l, r) => l - r);
    for (let j = 1; j < cuts.length; j++) {
      const [u, v] = point(cuts[j - 1]), [p, q] = point(cuts[j]);
      const top = t => height(roof, t, (v + q) / 2) - thickness;
      g.quad([u, wall, v], [u, top(u), v], [p, top(p), q], [p, wall, q]);
    }
  }

  const under = ([x, y, z]) => [x, y - thickness, z];
  for (const [a, b] of [[left, ridge], [ridge, right]]) {
    for (const [lo, hi] of [[start, step], [step, end]]) {
      const at = (u, v) => [u, height(roof, u, (lo + hi) / 2), v];
      const corners = [at(a, lo), at(a, hi), at(b, hi), at(b, lo)];
      g.set('#96999a', .88).quad(...corners);
      g.set('#635f5a', .88).quad(...corners.map(under).reverse());
      for (let i = 0; i < 4; i++) {
        const A = corners[i], B = corners[(i + 1) % 4];
        if (A[0] === ridge && B[0] === ridge || A[2] === step && B[2] === step) continue;
        g.quad(A, under(A), under(B), B);
      }
    }
    const edge = (u, v) => [u, height(roof, u, v), step];
    g.set('#aba59c', .85).quad(edge(a, end), edge(b, end), edge(b, start), edge(a, start));
  }
  g.pop();
  return { lid: 1, bare: 1, y1: wall };
}
