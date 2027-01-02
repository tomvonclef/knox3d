// The map draws a curve as a few straight pieces. Lane lines that follow them
// have a kink at each corner, so the paint rounds these off.

// p: points as [x, z]. Each corner becomes a curve that stays within half a
// meter of it and uses less than half of the piece on either side. Ends stay,
// and so does a corner for which sharp(x, z) is true. Returns [points,
// stations]. Stations are still measured along the map's own pieces, because
// markings are placed by them.
const CUT = .5, LEAST = .04, MOST = 1.3;
export function rounded(p, sharp = () => false) {
  const out = [p[0]], s = [0];
  let along = 0;
  for (let i = 1; i < p.length; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    along += l;
    if (c && !sharp(...b)) {
      const m = Math.hypot(c[0] - b[0], c[1] - b[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [(c[0] - b[0]) / m, (c[1] - b[1]) / m];
      const turn = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = Math.min(.48 * l, .48 * m, 2 * CUT / Math.sin(turn / 2));
      if (turn > LEAST && turn < MOST && t > .4) {
        const n = Math.min(8, Math.ceil(turn / .07) + 1);
        for (let k = 0; k <= n; k++) {
          const f = k / n, g = t * (1 - f) ** 2, h = t * f * f;
          out.push([b[0] - u[0] * g + v[0] * h, b[1] - u[1] * g + v[1] * h]); s.push(along - t + 2 * t * f);
        }
        continue;
      }
    }
    out.push(b); s.push(along);
  }
  return [out, s];
}

// Where one way carries on from another, and no third one meets them, gives
// each the other's direction as r.onward: [at its start, at its end].
export function joinEnds(roads) {
  const ends = new Map();
  for (const r of roads) for (const e of [0, 1]) { const k = (e ? r.p.at(-1) : r.p[0]).join(); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([r, e]); }
  // The way out of the meeting point.
  const out = ([r, e]) => { const [a, b] = e ? [r.p.at(-1), r.p.at(-2)] : r.p, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (const meet of ends.values()) {
    if (meet.length !== 2 || meet[0][0] === meet[1][0]) continue;
    const [u, v] = meet.map(out); if (u[0] * v[0] + u[1] * v[1] > -Math.cos(.7)) continue;
    for (const [[r, e], w] of [[meet[0], v], [meet[1], u]]) (r.onward ??= [])[e] = e ? w : [-w[0], -w[1]];
  }
}
