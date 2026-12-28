// Road ribbons and bridge decks are tessellated independently. Trim the
// ribbons to each deck triangle and paint directly into its texture chart.
// No displaced geometry, no paint leaking onto a lower road at a crossing.
// Ribbons carry a bridge bit. Bars have a negative kind, a quarter higher on
// a bridge (see bar() in src/land.js).
export const onDeck = flag => flag < 0 ? Math.round(-flag * 4) % 4 === 3 : (Math.round(flag) & 256) !== 0;

// Each point carries barycentric weights on both triangles. The first
// three interpolate road markings, the last three the deck's atlas UV.
export function clipTriangle(road, deck) {
  const x = deck[0], z = deck[2], a = deck[3] - x, b = deck[5] - z;
  const c = deck[6] - x, d = deck[8] - z, det = a * d - b * c;
  if (Math.abs(det) < 1e-8) return [];
  let poly = [0, 1, 2].map(i => {
    const X = road[3 * i] - x, Z = road[3 * i + 2] - z;
    const u = (X * d - Z * c) / det, v = (a * Z - b * X) / det;
    return [+(i === 0), +(i === 1), +(i === 2), 1 - u - v, u, v];
  });
  for (let i = 3; i < 6 && poly.length; i++) {
    let p = poly.at(-1);
    const clipped = [];
    for (const q of poly) {
      if (p[i] * q[i] < 0) {
        const t = p[i] / (p[i] - q[i]);
        clipped.push(p.map((k, j) => k + t * (q[j] - k)));
      }
      if (q[i] >= 0) clipped.push(q);
      p = q;
    }
    poly = clipped;
  }
  return poly.length < 3 ? [] : poly;
}

export function overlap(road, deck) {
  const poly = clipTriangle(road, deck);
  // The viewer lifts paint and decks a few centimeters. Compare heights
  // within the overlap itself, so steep approaches still paint correctly.
  const out = [];
  for (let i = 2; i < poly.length; i++) {
    const p = poly[0], q = poly[i - 1], r = poly[i];
    if (Math.abs((q[4] - p[4]) * (r[5] - p[5]) - (q[5] - p[5]) * (r[4] - p[4])) < 1e-9) continue;
    const gap = w => (w[0] * road[1] + w[1] * road[4] + w[2] * road[7]) -
      (w[3] * deck[1] + w[4] * deck[4] + w[5] * deck[7]);
    if (Math.abs(gap(p) + gap(q) + gap(r)) < 3 * .5) out.push(p, q, r);
  }
  return out;
}

const bounds = p => [Math.min(p[0], p[3], p[6]), Math.min(p[2], p[5], p[8]),
  Math.max(p[0], p[3], p[6]), Math.max(p[2], p[5], p[8])];

export function deckPainter(paint) {
  const ribbons = [];
  for (const src of paint) {
    const flags = src.a.get('aA'), pos = src.a.get('position');
    for (let i = 0; i < src.n; i++) {
      if (!onDeck(flags[12 * i + 3])) continue;
      const tri = pos.slice(9 * i, 9 * i + 9);
      ribbons.push({ src, i, tri, box: bounds(tri) });
    }
  }
  return (deck, uv, axis, face, batches) => {
    const [x, z, X, Z] = bounds(deck);
    for (const { src, i, tri, box } of ribbons) {
      if (box[0] >= X || box[1] >= Z || box[2] <= x || box[3] <= z) continue;
      const points = overlap(tri, deck);
      if (!points.length) continue;
      if (!batches.has(src)) batches.set(src, {
        ...src, a: new Map([...src.a.keys()].map(k => [k, []])), n: 0, uv: [], tangent: [], face: []
      });
      const batch = batches.get(src);
      for (const w of points) {
        for (const [key, values] of src.a) {
          const dst = batch.a.get(key), stride = src.size.get(key), first = i * 3 * stride;
          for (let k = first; k < first + stride; k++)
            dst.push(w[0] * values[k] + w[1] * values[k + stride] + w[2] * values[k + 2 * stride]);
        }
        for (let j = 0; j < 2; j++) batch.uv.push(w[3] * uv[j] + w[4] * uv[j + 2] + w[5] * uv[j + 4]);
        batch.tangent.push(...axis);
        batch.face.push(...face);
      }
      batch.n += points.length / 3;
    }
  };
}
