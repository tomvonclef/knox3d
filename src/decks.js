// The outline of every bridge deck: how wide it is at each point, narrowed where it runs into another deck so that the edges line up,
// and which parts of its edge lie on top of another deck, where a railing would cross the road.
const lerp = (a, b, t) => a + (b - a) * t;

export function deckShapes(list) {                       // list: [points as x, z, height in tenths of a metre, width in tenths, road class, name]
  const D = list.map(src => {
    const [d, w10, cl] = src, w = w10 / 20 + (cl < 5 ? 1.2 : .4), P = []; for (let i = 0; i < d.length; i += 3) P.push([d[i] / 10, d[i + 2] / 10, d[i + 1] / 10]);
    const side = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; });
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, , z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { src, P, w, side, lo: P.map(() => -w), hi: P.map(() => w), box: [x0 - w, x1 + w, z0 - w, z1 + w] };
  }).filter(d => d.P.length > 1);
  // is this point on another deck, at about the same height and at least `inset` in from its edge?
  const on = (x, y, z, self, inset = .3) => D.some(o => {
    if (o === self || x < o.box[0] || x > o.box[1] || z < o.box[2] || z > o.box[3]) return false;
    for (let i = 0; i + 1 < o.P.length; i++) {
      const a = o.P[i], b = o.P[i + 1], ux = b[0] - a[0], uz = b[2] - a[2], L2 = ux * ux + uz * uz || 1, t = ((x - a[0]) * ux + (z - a[2]) * uz) / L2; if (t < 0 || t > 1) continue;
      const v = ((x - a[0]) * -uz + (z - a[2]) * ux) / Math.sqrt(L2); if (v > lerp(o.lo[i], o.lo[i + 1], t) + inset && v < lerp(o.hi[i], o.hi[i + 1], t) - inset && Math.abs(lerp(a[1], b[1], t) - y) < 1.3) return true;
    }
    return false;
  });
  const ends = []; for (const d of D) for (const e of [0, d.P.length - 1]) {
    const q = d.P[e], [sx, sz] = d.side[e], out = e ? 1.2 : -1.2, fx = sz * out, fz = -sx * out; let lo = null, hi = null;
    for (let v = -d.w; v <= d.w + .01; v += .25) if (on(q[0] + sx * v + fx, q[1], q[2] + sz * v + fz, d, 0)) { lo ??= v; hi = v; }
    if (lo !== null && hi - lo > 2 && (lo > -d.w + .5 || hi < d.w - .5)) ends.push([d, e, lo, hi]);
  }
  for (const [d, e, lo, hi] of ends) {                   // ease back to full width over sixteen metres
    let run = 0; for (let i = e, n = e ? -1 : 1; d.P[i]; i += n) { if (i !== e) run += Math.hypot(d.P[i][0] - d.P[i - n][0], d.P[i][2] - d.P[i - n][2]); const t = Math.min(run / 16, 1), k = t * t * (3 - 2 * t); d.lo[i] = Math.max(d.lo[i], lerp(lo, -d.w, k)); d.hi[i] = Math.min(d.hi[i], lerp(hi, d.w, k)); if (t === 1) break; }
  }
  return { D, on };
}
