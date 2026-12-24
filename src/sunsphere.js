// The Sunsphere. Dimensions from the 2016 USGS flight, steelwork and glazing from photographs.
// 266 feet to the top, the ball 75 feet across. Classic Blue again since the 2023 repaint.
import { Geo, rng } from './common.js';
export const TOP = 81.1, BALL = 11.43;
export function sunsphereGeo() {
  const G = new Geo(), r = rng(1982), TAU = Math.PI * 2, C = TOP - BALL, phase = .108, R = 5.36, BLUE = '#0f4c81', DARK = '#0e3964';
  // The centre of the glass is (-253.15, 85.18, 101.62), slightly off the centre of the round court.
  G.push(.85, -.32, .62);
  const point = (a, y, d) => [Math.cos(a) * d, y, Math.sin(a) * d], at = (k, y, d = R) => point(phase + k * TAU / 6, y, d);
  const levels = [13.7]; for (let i = 0; i <= 13; i++) levels.push(16.9 + 3.2 * i);
  const neck = levels.at(-1), collar = C + BALL * Math.sin(-55 * TAU / 360);
  // Six upright posts, with a pair of braces meeting at the middle of each beam.
  // Each buttress curves out past the shaft to a separate footing. Heights and radii read at the beam ends.
  const flare = [[.65, 15.5], [3.1, 14.05], [6.9, 11.85], [10.25, 9.95], [13.7, 8.23], [16.9, 7.15], [20.1, 6.43], [23.3, 5.94], [26.5, 5.62], [29.7, R]];
  for (let k = 0; k < 6; k++) {
    const f = at(k, 0, flare[0][1]);
    G.push(f[0], 0, f[2], 0, -phase - k * TAU / 6).set('#aaa395', .92, 0, 0, 15).box(0, .05, 0, 1.8, 1.2, 1.6).set('#4b4f4d', .55, .6, 0, 5).box(0, .7, 0, 1.4, .1, 1.2);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.cyl(u * .55, .8, v * .45, .06, .2, 6);
    G.pop();
    G.set(BLUE, .5, .35, 0, 5).bar(at(k, .5), at(k, neck), .27);
    for (let i = 1; i < flare.length; i++) {
      const [y, d] = flare[i], tip = at(k, y, d);
      G.bar(at(k, ...flare[i - 1]), tip, .24);
      if (d > R) G.bar(at(k, y), tip, .14);
    }
    G.bar(at(k, 6.9), at(k + 1, 6.9), .19);
    for (let i = 0; i < levels.length; i++) {
      const y = levels[i], apex = at(k + .5, y, R * Math.cos(TAU / 12));
      G.set(BLUE, .5, .35, 0, 5).bar(at(k, y), at(k + 1, y), i === levels.length - 1 ? .54 : .21).bar(at(k, y), at(k, y, 4.25), .1);
      if (i > 0) G.set(DARK, .55, .35, 0, 5).bar(at(k, levels[i - 1]), apex, .091).bar(at(k + 1, levels[i - 1]), apex, .091);
    }
  }
  // A ribbed lift shaft with stair flights in the two recessed faces. The backing closes the gaps between ribs.
  for (let k = 0; k < 6; k++) {
    const open = k === 1 || k === 4, d = open ? 3.25 : 4.34;
    G.set(open ? '#141c23' : '#869199', .8, .1).quad(at(k + 1, .5, d), at(k, .5, d), at(k, neck, d), at(k + 1, neck, d));
    if (open) {
      G.quad(at(k, .5, d), at(k, .5, 4.34), at(k, neck, 4.34), at(k, neck, d))
        .quad(at(k + 1, .5, 4.34), at(k + 1, .5, d), at(k + 1, neck, d), at(k + 1, neck, 4.34));
      for (let i = 0; i < 36; i++) { const h = .9 + i * 1.6; G.set('#3d4a55', .6, .4, 0, 5).bar(at(k + i % 2, h, 4), at(k + 1 - i % 2, h + 1.6, 4), .09); }
    } else {
      const P = (i, y) => { const a = at(k, y, 4.4), b = at(k + 1, y, 4.4); return [a[0] + (b[0] - a[0]) * i / 10, y, a[2] + (b[2] - a[2]) * i / 10]; };
      // The slats cover only part of the bay on the southwest, leaving a dark strip of exposed steel.
      const start = k === 2 ? 5 : k === 5 ? 2 : 0;
      if (start) G.set('#232e36').quad(P(start, .5), P(0, .5), P(0, neck), P(start, neck));
      for (let i = start; i < 10; i++) G.set(i % 3 === 1 ? '#cfd3cd' : '#c7ccc6', .62, .1, 0, 5).quad(P(i + .87, .5), P(i, .5), P(i, neck), P(i + .87, neck));
    }
  }
  // The six-sided girder carries a circular lattice just under the first row of glass.
  G.set('#121c28', .8, .2).cyl(0, neck + .24, 0, 5.3, .34, 24);
  const rim = i => point(phase + i * TAU / 30, collar, 6.5);
  for (let i = 0; i < 30; i++) {
    const foot = at(i / 5, neck + .3, 5.65), tip = rim(i);
    G.set(BLUE, .5, .35, 0, 5).bar(foot, tip, .083).bar(foot, rim(i + 1), .071).bar(tip, rim(i + 1), .088);
  }
  // Thirty panes round a latitude. The photograph gives nearly 9 degrees between rows.
  // Every pane is flat and set a hair off true, which is what breaks up the reflections.
  G.set('#77695e', .48, .5).sph(0, C, 0, BALL - .17, 48, 32);
  // The environment map has no buildings or trees. Vary the underside more to suggest the darker park reflections.
  const n = 30, sky = ['#ccae69', '#caab66', '#d0b16c', '#c6a763', '#cdae68'], park = ['#c8a157', '#83622f', '#af8643', '#745635', '#9c7935'];
  for (let j = 0; j < 15; j++) {
    const p0 = (-55 + 9 * j) * TAU / 360, p1 = p0 + TAU / 40, mid = Math.abs((p0 + p1) / 2);
    for (let i = 0; i < n; i++) { const a0 = phase + i / n * TAU, a1 = phase + (i + 1) / n * TAU, da = .09 / (BALL * Math.cos(mid)), dp = .08 / BALL, e = Math.min(p1 - dp, Math.PI / 2 - .004), ca = (a0 + a1) / 2, cp = (p0 + p1) / 2, dir = (a, p) => [Math.cos(p) * Math.cos(a), Math.sin(p), Math.cos(p) * Math.sin(a)], n0 = dir(ca + (r() - .5) * .03, cp + (r() - .5) * .03), c0 = dir(ca, cp), D = (n0[0] * c0[0] + n0[1] * c0[1] + n0[2] * c0[2]) * BALL * Math.min(...[p0, p1].map(p => { const d = dir(a0, p); return d[0] * c0[0] + d[1] * c0[1] + d[2] * c0[2]; })),
        Q = (a, p) => { const d = dir(a, p), R = D / (d[0] * n0[0] + d[1] * n0[1] + d[2] * n0[2]); return [d[0] * R, C + d[1] * R, d[2] * R]; }; // the four corners lie in one plane, so no pane shows a fold
      G.set((j < 5 ? park : sky)[(r() * 5) | 0], .09 + r() * .07, 1); G.quad(Q(a1 - da, p0 + dp), Q(a0 + da, p0 + dp), Q(a0 + da, e), Q(a1 - da, e)); } }
  G.set('#6f7472', .5, .6).cyl(0, TOP - .13, 0, 1.98, .22, 30).cyl(.7, TOP + .3, .3, .035, .7, 5);
  G.pop(); return G;
}
