// Six attached houses uphill from Hedge Avenue. The 2016 laser survey
// resolves the five steps also visible in 2025 NAIP. See references/roof-layouts/campus.md.
const angle = 69.6 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
const cuts = [0, 6.81, 12.82, 18.97, 25.08, 31.16, 37.24];
const ridges = [37.05, 37.65, 38.27, 38.85, 39.46, 40.30];
const crown = 4.78, fascia = .16;
const point = (u, v, y) => [-918.8 + c * u + s * v, y, -95.7 + s * u - c * v];
const height = (i, v) => ridges[i] - .495 * Math.abs(v - crown);
export const hedgeRow = part => part[4] === 211 && part[0][0][0] === -9188 && part[0][0][1] === -957;

// Use the same breaks and pitch for the two-meter surface samples.
export function hedgeLevels(W) {
  if (!W.city.parts.some(hedgeRow)) return;
  for (let x = -919; x <= -897; x += 2) for (let z = -99; z <= -59; z += 2) {
    const u = (x + 918.8) * c + (z + 95.7) * s;
    const v = (x + 918.8) * s - (z + 95.7) * c;
    if (u < 0 || u >= cuts.at(-1) || v < -.15 || v > 9.3) continue;
    const i = cuts.findIndex(t => t > u) - 1;
    W.surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2] = height(i, v);
  }
}

// Emit into the existing facade tile. Each exposed step has a single
// weather face. There are no internal party walls or shared roof faces.
export function drawHedgeRow(quad, walls, base, style, wall, roof, trim) {
  const along = side => n => side * (c * n[0] + s * n[2]) < 0;
  const across = side => n => side * (s * n[0] - c * n[2]) < 0;
  const soffit = trim.map(v => v * .7);
  // Projected facade culling depends on the exterior winding.
  const span = (a, b, top, reverse) => {
    if (reverse) [a, b] = [b, a];
    walls.push([a[0], a[2], b[0], b[2], base + .15, top - .15]);
  };
  for (let i = 0; i < ridges.length; i++) {
    const a = cuts[i], b = cuts[i + 1], floor = ridges[i] - 7.3;
    for (const sign of [-1, 1]) {
      const v = sign < 0 ? 0 : 8.65, edge = sign < 0 ? -.15 : 9.3;
      const top = (u, v, h = 0) => point(u, v, height(i, v) - h);
      const eave = height(i, v) - fascia;
      const skin = (p, w) => [w, p[1] - floor, b - a, eave - floor];
      const topA = top(a, edge), topB = top(b, edge);
      quad(topA, topB, top(b, crown), top(a, crown), roof, 21, [1, 0, 1, 1], n => n[1] < 0);
      quad(topA, topB, top(b, edge, fascia), top(a, edge, fascia), trim, 23, undefined, across(sign));
      quad(top(a, edge, fascia), top(b, edge, fascia), top(b, v, fascia), top(a, v, fascia),
        soffit, 23, undefined, n => n[1] > 0);
      const A = point(a, v, base), B = point(b, v, base);
      quad(A, B, top(b, v, fascia), top(a, v, fascia), wall, style,
        p => skin(p, Math.hypot(p[0] - A[0], p[2] - A[2])), across(sign));
      span(point(a + .15, v, base), point(b - .15, v, base), eave, sign < 0);

      // The gable ends and exposed risers close the roof down to the
      // lower roof, or to the foundation at the ends of the row.
      for (const end of i === ridges.length - 1 ? [-1, 1] : [-1]) {
        const u = end < 0 ? a : b, outside = !i || end > 0;
        const low = w => point(u, w, outside ? base : height(i - 1, w));
        const bottom = w => top(u, w, fascia);
        quad(low(v), low(crown), bottom(crown), bottom(v), wall, outside ? style : 23,
          p => [s * (p[0] + 918.8) - c * (p[2] + 95.7), p[1] - floor, 8.65, eave - floor], along(end));
        quad(top(u, edge), top(u, crown), bottom(crown), bottom(edge), trim, 23, undefined, along(end));
        if (outside) {
          if (sign < 0) span(low(.15), low(8.5), eave, end > 0);
        } else {
          // Return the lower fascia around the end of its projection.
          const under = w => point(u, w, height(i - 1, w) - fascia);
          quad(low(edge), low(v), under(v), under(edge), trim, 23, undefined, along(1));
        }
      }
    }
  }
}
