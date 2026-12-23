// The Sunsphere, from photographs: a six-sided green steel frame round a clad shaft, flared at the foot, under a ball of gold glass.
// 266 feet to the top, the ball 75 feet across. The glass is laid in level rows of four-sided panes.
import { Geo, rng } from './common.js';
export const TOP = 81.1, BALL = 11.43;
export function sunsphereGeo() {
  const G = new Geo(), r = rng(1982), TAU = Math.PI * 2, C = TOP - BALL, NECK = C - 10.1, FOOT = 13, N = 13, GR = '#1d5a4c', GD = '#17493e';
  // ---- the frame: six posts, a ring at every level, one brace across each bay
  const rad = y => 6.5 + (y < FOOT ? 2.6 * ((FOOT - y) / FOOT) ** 2 : 0), at = (k, y, q = 0) => { const a = (k + .5) / 6 * TAU, R = rad(y) + q; return [Math.cos(a) * R, y, Math.sin(a) * R]; }, lev = [.5]; for (let i = 0; i <= N; i++) lev.push(4.6 + (NECK - 4.6) * i / N);
  for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * TAU, f = at(k, .5); G.push(f[0], 0, f[2], 0, -a).set('#aaa395', .92, 0, 0, 15).box(0, .45, 0, 2.2, .9, 1.9).set('#4b4f4d', .55, .6, 0, 5).box(0, .95, 0, 1.4, .1, 1.2); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.cyl(u * .55, 1.05, v * .45, .06, .2, 6); G.pop();
    for (let i = 0; i + 1 < lev.length; i++) { const y0 = lev[i], y1 = lev[i + 1]; G.set(GR, .5, .35, 0, 5).bar(at(k, y0), at(k, y1), .27, 4).bar(at(k, y1), at(k + 1, y1), .17, 4); G.set(GD, .55, .35, 0, 5); (i + k) % 2 ? G.bar(at(k, y0), at(k + 1, y1), .115, 4) : G.bar(at(k + 1, y0), at(k, y1), .115, 4); G.bar(at(k, y1), at(k, y1, -1.7), .1, 4); } }
  // ---- the shaft for the lifts and stairs, clad on four sides and open on two
  const S = (k, y, R = 4.75) => { const a = (k + .5) / 6 * TAU; return [Math.cos(a) * R, y, Math.sin(a) * R]; };
  for (let k = 0; k < 6; k++) { const open = k === 1 || k === 4; if (!open) { const m = 9, P = (i, y, d) => { const a = S(k, y, 4.75 + d), b = S(k + 1, y, 4.75 + d), t = i / m; return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]; };
      for (let i = 0; i < m; i++) { G.set(i % 3 === 1 ? '#cfd3cd' : '#c7ccc6', .62, .1, 0, 5); G.quad(P(i + .86, .5, 0), P(i, .5, 0), P(i, NECK, 0), P(i + .86, NECK, 0)); G.set('#9aa19b', .7, .1).quad(P(i + 1, .5, -.07), P(i + .86, .5, -.07), P(i + .86, NECK, -.07), P(i + 1, NECK, -.07)); } }
    else { G.set('#141c1a', .9).quad(S(k + 1, .5, 3.2), S(k, .5, 3.2), S(k, NECK, 3.2), S(k + 1, NECK, 3.2)); for (let y = 3; y < NECK; y += 2) G.set('#3d4a45', .6, .4, 0, 5).bar(S(k, y, 4), S(k + 1, y + (y / 2 % 2 ? 1 : -1) * .9, 4), .07, 4); } }
  // ---- the collar the ball sits in
  for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * TAU; G.set(GR, .5, .35, 0, 5).bar(at(k, NECK), at(k + 1, NECK), .34, 4).bar(at(k, NECK), [Math.cos(a) * 7.7, NECK + 2.1, Math.sin(a) * 7.7], .24, 4); } G.set('#12201d', .8, .2).cyl(0, NECK + .1, 0, 6.2, .3, 24);
  // ---- the glass. Every pane is flat and set a hair off true, which is what breaks up the reflections
  G.set('#3a2c14', .5, .6).sph(0, C, 0, BALL - .17, 48, 32); const ROWS = 18, tint = ['#cfb068', '#c6a459', '#d8bb78', '#bb9a50', '#ccac62'];
  for (let j = 1; j < ROWS; j++) { const p0 = -Math.PI / 2 + j / ROWS * Math.PI, p1 = p0 + Math.PI / ROWS, mid = Math.abs((p0 + p1) / 2), n = mid > 1.25 ? 12 : mid > .95 ? 24 : 36; if (p0 < -1.12) continue; // the lowest rows are inside the collar
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, da = .055 / (BALL * Math.cos(mid)), dp = .055 / BALL, e = Math.min(p1 - dp, Math.PI / 2 - .004), ca = (a0 + a1) / 2, cp = (p0 + p1) / 2, dir = (a, p) => [Math.cos(p) * Math.cos(a), Math.sin(p), Math.cos(p) * Math.sin(a)], n0 = dir(ca + (r() - .5) * .03, cp + (r() - .5) * .03), c0 = dir(ca, cp), D = (n0[0] * c0[0] + n0[1] * c0[1] + n0[2] * c0[2]) * BALL * Math.min(...[p0, p1].map(p => { const d = dir(a0, p); return d[0] * c0[0] + d[1] * c0[1] + d[2] * c0[2]; })),
        Q = (a, p) => { const d = dir(a, p), R = D / (d[0] * n0[0] + d[1] * n0[1] + d[2] * n0[2]); return [d[0] * R, C + d[1] * R, d[2] * R]; }; // the four corners lie in one plane, so no pane shows a fold
      G.set(tint[(r() * 5) | 0], .09 + r() * .07, 1); G.quad(Q(a1 - da, p0 + dp), Q(a0 + da, p0 + dp), Q(a0 + da, e), Q(a1 - da, e)); } }
  G.set('#6f7472', .5, .6).cyl(0, TOP + .05, 0, 1.3, .25, 16).cyl(0, TOP + 2.1, 0, .06, 4, 6).cyl(.7, TOP + 1, .3, .035, 2, 5); return G;
}
