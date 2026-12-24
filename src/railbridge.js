// Railway bridges. The river crossing follows the aerial photo: a single track on lattice deck spans, pointed stone piers about 47 m apart, one tall through-truss over the old channel.
import { Geo, rng, clamp } from './common.js';
// Stations from the south end. LiDAR sees lower chords at 8.9, 8.65 and 9.85 m above the river.
const RIVER = { piers: [28, 75, 122, 169.5, 217.4, 265.3, 314.5, 337, 366], through: [217.4, 265.3] };
const STEEL = '#4a443d', RUST = '#5d4334', STONE = '#9a917f', DIM = '#857c6b';
export function railBridges(W, add) {
  const R = rng(71);
  for (const B of W.extra.railbridges || []) {
    const P = []; let L = 0; for (const [x, z, y] of B) { const p = P.at(-1); if (p) L += Math.hypot(x / 10 - p[0], z / 10 - p[2]); P.push([x / 10, y / 10, z / 10, L]); }
    if (L < 8) continue;
    const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1][3] < s) i++; const a = P[i], b = P[i + 1], l = b[3] - a[3], t = (s - a[3]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
    const V = (s, o, y) => { const p = at(s); return [p[0] - p[4] * o, p[1] + y, p[2] + p[3] * o]; }, turn = s => { const p = at(s); return Math.atan2(-p[4], p[3]); }, gnd = s => { const p = at(s); return W.groundAt(p[0], p[2]); };
    const river = L > 300, G = new Geo(), piers = river ? RIVER.piers : [], ends = [0, ...piers, L], deep = clamp(L * .055, 1.1, 2.2), steel = () => G.set(R() < .3 ? RUST : STEEL, .82, .35, 0, 5);
    // track: sleepers, two rails, guard timbers, a walkway with a rope rail
    for (let s = .4; s < L; s += .74) { const p = at(s); G.push(p[0], p[1], p[2], 0, turn(s), 0).set(['#3b3029', '#463a30', '#332a24', '#54473a'][R() * 4 | 0], .95, 0, 0, 3).box(0, -.2, (R() - .5) * .14, .26, .22, 3.1).pop(); }
    const n = Math.max(2, Math.ceil(L / 12)); for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n; G.set('#8d8a84', .34, .85); for (const o of [-.75, .75]) G.bar(V(a, o, -.02), V(b, o, -.02), .06, 4, 1, true); G.set('#3f352c', .95, 0, 0, 3); for (const o of [-1.35, 1.35]) G.bar(V(a, o, -.04), V(b, o, -.04), .1, 4, 1, true); if (L > 40) { G.set('#6b665d', .8, .4).quad(V(a, 1.6, -.22), V(b, 1.6, -.22), V(b, 2.5, -.22), V(a, 2.5, -.22)); for (const h of [.35, .85]) G.bar(V(a, 2.5, h), V(b, 2.5, h), .025, 4, 1, true); for (let s = a; s < b; s += 4) G.bar(V(s, 2.5, -.25), V(s, 2.5, .88), .035); } }
    const spans = ends.slice(0, -1).map((s, k) => {
      const a = s + (k ? .5 : 0), b = ends[k + 1] - (k + 2 < ends.length ? .5 : 0), l = b - a;
      const thru = river && s === RIVER.through[0], lattice = river && l > 34 && !thru;
      const depth = lattice ? (s === RIVER.through[1] ? 6.65 : s === 75 ? 7.85 : 7.65) : thru ? 1.22 : .32 + (river ? clamp(l * .06, 1.4, 2.4) : deep);
      return { a, b, l, thru, lattice, depth };
    });
    for (const { a, b, l, thru, lattice, depth } of spans) {
      if (l < 2) continue;
      if (lattice || thru) {
        if (lattice) for (const o of [-1.15, 1.15]) G.set(STEEL, .82, .35, 0, 5).bar(V(a, o, -.43), V(b, o, -.43), .17);
        // Six panels between piers on both the through truss and the deck trusses.
        const m = 6, w = thru ? 2.7 : 2.5, y0 = -depth, y1 = thru ? 7.27 : -.47;
        const top = i => thru && (i === 0 || i === m) ? y0 : y1;
        for (const o of [-w, w]) for (let i = 0; i < m; i++) { const s = a + l * i / m, e = a + l * (i + 1) / m; steel().bar(V(s, o, y0), V(e, o, y0), .2); steel().bar(V(s, o, top(i)), V(e, o, top(i + 1)), .24); if (!thru || i) steel().bar(V(s, o, y0), V(s, o, y1), .12); if (!thru && i === m - 1) steel().bar(V(e, o, y0), V(e, o, y1), .12); if (!thru || (i && i < m - 1)) steel().bar(i % 2 ? V(s, o, y1) : V(s, o, y0), i % 2 ? V(e, o, y0) : V(e, o, y1), .13); }
        for (let i = thru ? 1 : 0; i <= (thru ? m - 1 : m); i++) { const s = a + l * i / m; steel().bar(V(s, -w, y1), V(s, w, y1), .13).bar(V(s, -w, y0), V(s, w, y0), .15); if (i < m - (thru ? 1 : 0)) { const e = a + l * (i + 1) / m; steel().bar(V(s, -w, y1), V(e, w, y1), .07).bar(V(s, w, y0), V(e, -w, y0), .07); } if (thru) steel().bar(V(s, -w, y1 - 1.1), V(s, w, y1 - 1.1), .09); } }
      if (!lattice) { const h = depth - .32, q = Math.max(1, Math.ceil(l / 9)); for (const o of [-1.15, 1.15]) for (let i = 0; i < q; i++) { const s = a + l * (i + .5) / q, p = at(s); G.push(p[0], p[1], p[2], 0, turn(s), 0); steel().box(0, -.32 - h / 2, o, l / q + .02, h, .05).box(0, -.34, o, l / q + .02, .07, .42).box(0, -.32 - h, o, l / q + .02, .07, .42); for (let j = 0; j < 4; j++) G.box((j - 1.5) * l / q / 4, -.32 - h / 2, o + Math.sign(o) * .1, .06, h, .16); G.pop(); } }
    }
    // piers: battered ashlar with a cutwater on the upstream side, a coping, and a wet dark foot
    for (const [k, s] of piers.entries()) {
      const p = at(s), wet = s > 40 && s < 300, g = wet ? -3 : gnd(s) - 1;
      // The shorter span bears on a raised seat, especially conspicuous at the through truss.
      const left = spans[k].depth, right = spans[k + 1].depth;
      const top = p[1] - Math.max(left, right) - .1, h = top - g;
      if (h < 2) continue;
      const big = s === RIVER.through[0], w = big ? 4.5 : 3.3, z0 = big ? -4.5 : -4, z1 = big ? 6.2 : 5.7;
      // Positive local z points upstream on this south-to-north crossing.
      const lay = (y0, y1, f0, f1, c, cap = false) => {
        const ring = (y, f) => [[-w / 2, z0], [w / 2, z0], [w / 2, z1 - 2], [0, z1], [-w / 2, z1 - 2]].map(([x, z]) => [x * f, y, z * f]);
        const A = ring(y0, f0), Z = ring(y1, f1); G.set(c, .95, 0, 0, 13);
        for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; G.quad(A[i], Z[i], Z[j], A[j]); }
        if (cap) G.quad(Z[0], Z[4], Z[2], Z[1]).tri(Z[4], Z[3], Z[2]).quad(A[0], A[1], A[2], A[4]).tri(A[2], A[3], A[4]);
      };
      G.push(p[0], 0, p[2], 0, turn(s), 0);
      const base = big ? 2.8 : g, m = 5;
      if (big) {
        lay(g, 1.15, 1.74, 1.74, '#5a5446');
        lay(1.15, base, 1.74, 1.25, DIM);
      }
      for (let i = 0; i < m; i++) lay(base + (top - base - .45) * i / m, base + (top - base - .45) * (i + 1) / m, 1.25 - .25 * i / m, 1.25 - .25 * (i + 1) / m, wet && !big && i === 0 ? '#5a5446' : i % 2 ? STONE : DIM);
      lay(top - .45, top, 1.08, 1.08, '#aaa08d', true);
      const rise = Math.abs(right - left);
      if (rise > .1) {
        const side = Math.sign(left - right);
        G.set(DIM, .95, 0, 0, 15).box(side * .89, top + rise / 2, 0, 1.6, rise, 6.25);
        G.set(STEEL, .8, .35, 0, 5).box(side * .89, top + rise + .04, 0, 1.44, .14, 6.2);
      }
      G.pop();
    }
    // abutments
    for (const [s, d] of [[0, 1], [L, -1]]) { const p = at(clamp(s, .1, L - .1)), g = Math.min(gnd(clamp(s + d * 3, 0, L)), gnd(clamp(s, 0, L))) - 1.5, h = p[1] - .55 - g; if (h < .8) continue; G.push(p[0], 0, p[2], 0, turn(clamp(s, .1, L - .1)), 0).set(river ? DIM : '#a7a194', .95, 0, 0, river ? 13 : 15).box(-d * 1.2, g + h / 2, 0, 2.6, h, 6.4).box(-d * 1.2, p[1] - .25, 2.95, 2.8, .9, .5).box(-d * 1.2, p[1] - .25, -2.95, 2.8, .9, .5).pop(); }
    add(G, 0, 0, 0).name = 'rail_bridges';
  }
}
