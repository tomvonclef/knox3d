// Utility poles and overhead lines round Depot and Central. Feet and heights
// come from crossed sight lines in IMG_8360, 8362, 8365, 8368, 8408 and 8411
// (December 28, 2026). Lines that leave every photograph end at an
// estimated pole outside them.
import { CORNER_POLES, cornerPoint as A } from './depotPlan.js';

const S = 38.2 * Math.PI / 180, TIMBER = '#5f5a54', ARM = '#5b554e', STEEL = '#9a9d9c';
// name: [foot, height, top arms, options]. An arm is [below the top, length,
// 's' across Central or 't' along it, 2 for a pair of timbers].
export const UTILITY = {
  north: { at: CORNER_POLES[0][0], h: 10.9, arms: [[.55, 2.5, 's']], lamp: CORNER_POLES[0][2], bow: [7.4, 1.95, 2.35] },
  corner: { at: CORNER_POLES[1][0], h: 13.3, arms: [[1.1, 2.6, 's'], [2.3, 2.5, 't', 2]], lamp: CORNER_POLES[1][2], can: true },
  second: { at: A(-20.6, -13.2), h: 12.3, arms: [[.25, 2.6, 't'], [1.5, 2.3, 't', 2]] },
  mill: { at: A(-3.5, 1.2), h: 7.2, arms: [] },
  gate: { at: A(-15.1, 12.1), h: 13.3, arms: [[.45, 2.5, 's'], [1.7, 2, 's']], jumpers: true },
  bar: { at: A(-49, -30.4), h: 7.4, arms: [] },
  far: { at: A(-1, -70), h: 12, arms: [[.5, 2.4, 's']], steel: true, cans: true },
  last: { at: A(-1.2, -118), h: 11.5, arms: [[.5, 2.4, 's']] },
  // The service pole by the crossing is drawn with the signal.
  rail: { at: A(-15.7, 42), h: 14.7, arms: [], drawn: true },
  south: { at: A(-21, 97), h: 12, arms: [[.5, 2.4, 's']] }, east: { at: A(4, 98), h: 12, arms: [[.5, 2.4, 't']] }
};
// [from, to, lines]; a line is [offset at from, drop from its top, offset at
// to, drop from that top, sag, radius]. Offsets run across Central, or along
// it where the run is marked 't'.
const three = (d0, d1, sag = .5) => [[-1.15, d0, -1.1, d1, sag, .012], [0, d0 - (d0 > 1 ? .95 : 0), 0, d1 - .1, sag, .012], [1.15, d0, 1.1, d1, sag, .012]];
const RUNS = [
  ['corner', 'north', three(1, .42, .25)],
  // The low cables skip the near pole and cross the junction. IMG_8365 has
  // them 6.1, 6.7 and 8.5 m over the street at its left edge.
  ['corner', 'far', [[-.16, 4.7, -.1, 1.3, .9, .014], [-.16, 5.97, .1, 4.4, .9, .013], [-.16, 6.4, .1, 5.7, .9, .032]]],
  ['corner', 'second', [[-1.1, 2.1, -1.1, .1, .08, .012], [-.1, 2.1, -.1, .1, .08, .012], [1.1, 2.1, 1.1, .1, .08, .012], [.1, 4.8, .1, 3.9, .1, .014], [.1, 4.9, .1, 4, .12, .014], [.1, 5.95, .1, 5, .15, .034]], 't'],
  ['corner', 'gate', [...three(1, .3), [.16, 4.75, .15, 3.7, .5, .014], [.16, 4.95, .15, 3.8, .7, .013], [.16, 5.9, .15, 4.8, .6, .011], [.16, 6.2, .15, 5.5, .5, .011], [.16, 6.5, .15, 5.95, .6, .032]]],
  ['gate', 'rail', [...three(.3, .35, .3), [.15, 3.8, .15, 4.3, .1, .011], [.15, 3.7, .15, 3.6, 1.5, .016], [.15, 4.8, .15, 4.4, 1.15, .01], [.15, 5.5, .15, 5.6, .75, .011], [.15, 5.95, .15, 5.7, .8, .034]]],
  ['corner', 'bar', [[-.1, 4.7, 0, .15, .5, .012], [.05, 4.8, 0, .3, .6, .012], [.1, 5.95, 0, .8, .7, .026]]],
  ['north', 'far', three(.42, .3, .7)],
  ['far', 'last', [...three(.3, .3, .7), [.12, 3.3, .1, 3.1, .8, .014], [.12, 4.1, .1, 3.9, .9, .03], [.12, 4.4, .1, 4.3, 1, .012]]],
  ['rail', 'south', [...three(.15, .3, .7), [.1, 2, .1, 3, .8, .014], [.1, 4, .1, 4.4, .9, .03]]],
  ['rail', 'east', [[-1, .2, -1, .3, .7, .012], [0, .1, 0, .2, .7, .012], [1, .2, 1, .3, .7, .012]]]
];

const cable = (g, a, b, sag, r, n = 9) => { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) g.bar(p(i / n), p((i + 1) / n), r, 3, 1, true); };

export function depotWires(g, W) {
  const base = p => W.groundAt(...p.at), top = p => base(p) + p.h, side = k => k === 't' ? [Math.sin(S), Math.cos(S)] : [Math.cos(S), -Math.sin(S)];
  for (const p of Object.values(UTILITY)) {
    const [x, z] = p.at, y = base(p), h = p.h; if (p.drawn) continue;
    if (p.steel) g.set(STEEL, .5, .35).cyl(x, y + h / 2, z, .19, h, 14, .6).set('#2b2d2e', .7, .2).cyl(x, y + .5, z, .235, 1, 14, .95); else g.set(TIMBER, .95).cyl(x, y + h / 2, z, .175, h, 11, .7);
    for (const [d, L, k, twin] of p.arms) {
      const turn = k === 't' ? S - Math.PI / 2 : S; g.push(x, y + h - d, z, 0, turn);
      for (const e of twin ? [-1, 1] : [1]) g.set(ARM, .95, 0, 0, 3).box(0, 0, e * .16, L, .12, .1); g.set('#6d6a64', .5, .4); for (const e of [-1, 1]) g.bar([e * L * .3, -.04, .1], [0, -.62, .06], .012, 4);
      g.set('#7b7770', .4, .1); for (const u of [-L / 2 + .12, -.1, L / 2 - .12]) for (const v of [.1, .17, .24]) g.cyl(u, v, .1, .055, .035, 9); g.pop();
    }
    if (p.jumpers) { g.set('#1d1e20', .7); for (const e of [-1, 0, 1]) { const [a, b] = side('s'), q = e * 1.05; g.hose([[x + a * q, y + h - .3, z + b * q], [x + a * q + .5 * Math.sin(S), y + h - .75, z + b * q + .5 * Math.cos(S)], [x + a * q * .8, y + h - 1.6, z + b * q * .8]], .012, 8, 4); } }
    if (p.can) { const [a, b] = side('s'); g.set('#a3a6a3', .5, .35).cyl(x - a * .42, y + h - 5.4, z - b * .42, .3, .95, 16).cyl(x - a * .42, y + h - 4.85, z - b * .42, .06, .22, 8); }
    if (p.cans) { const [a, b] = side('s'); for (const e of [-.52, .52]) g.set('#a3a6a3', .5, .35).cyl(x + a * e, y + h - 3.1, z + b * e, .3, .95, 16).cyl(x + a * e, y + h - 2.55, z + b * e, .05, .2, 8); }
    // A steep double bracket with an old round lamp, as on the pole by the bar.
    if (p.bow) { const [at, reach, rise] = p.bow; g.push(x, y + at, z, 0, p.lamp); g.set('#8f9290', .45, .5).hose([[0, 0, 0], [reach * .3, rise * .5, 0], [reach * .68, rise * .86, 0], [reach, rise, 0]], .032, 8, 6).hose([[0, .5, 0], [reach * .35, rise * .66, 0], [reach * .68, rise * .88, 0]], .022, 6, 5).box(reach + .22, rise + .02, 0, .5, .16, .24, 0, 0, .12); g.set('#ffc27a', .4, 0, -34).sph(reach + .26, rise - .12, 0, .15, 12, 8, .8); g.pop(); }
    else if (p.lamp) { const drop = h > 12 ? 6.1 : 4.6; g.push(x, y + h - drop, z, 0, p.lamp); g.set('#8f9290', .45, .5).hose([[0, 0, 0], [.8, .35, 0], [1.9, .55, 0], [3, .5, 0]], .035, 8, 6); g.box(3.3, .43, 0, .75, .12, .26); g.set('#ffd9a0', .4, 0, -22).box(3.32, .35, 0, .52, .05, .22); g.pop(); }
  }
  g.set('#191a1c', .7, .1);
  for (const [from, to, lines, k] of RUNS) { const p = UTILITY[from], q = UTILITY[to], [a, b] = side(k); for (const [u, d, v, e, sag, r] of lines) cable(g, [p.at[0] + a * u, top(p) - d, p.at[1] + b * u], [q.at[0] + a * v, top(q) - e, q.at[1] + b * v], sag, r); }
  // A splice case hangs in the thick cable beside the corner pole.
  { const [x, z] = A(-17.4, -14), y = top(UTILITY.corner) - 5.85; g.set('#141516', .7).push(x, y, z, 0, S).box(0, -.14, 0, .62, .2, .2).bar([-1.5, 0, 0], [-.5, -.06, 0], .05, 5).pop(); }
  // Service lines from the crossing to a weatherhead on the mill's corner,
  // where a loop of slack hangs above the conduits.
  { const p = UTILITY.rail, y = top(p), [x, z] = A(-.35, 46.4); g.set('#191a1c', .7, .1); for (let i = 0; i < 5; i++) cable(g, [p.at[0], y - 4.7 - i * .14, p.at[1]], [x, 35.1 - i * .2, z], .55 + i * .08, i ? .014 : .024, 12);
    for (let i = 0; i < 6; i++) { const [a, b] = A(-.3 + i * .03, 46.3 + i * .05), [c, d] = A(-.25, 47.45); g.hose([[a, 35 - i * .16, b], [a + .15, 33.7 - i * .12, b + .2], [c, 33 - (i % 3) * .3, d - .2], [c, 33.5 - i * .08, d]], .013, 8, 4); } }
}
// Signals on a mast up North Central, green in IMG_8411. One sight line, so
// the distance is an estimate.
export function farSignals(g, W) {
  const [x, z] = A(1.2, -128), y = W.groundAt(x, z); g.set('#8f9290', .45, .5).cyl(x, y + 3.4, z, .12, 6.8, 10, .8); g.push(x, y + 6.5, z, 0, S + Math.PI); g.bar([0, 0, 0], [9.6, .25, 0], .06, 6);
  for (const u of [3.6, 6.2, 8.8]) for (const e of [-1]) { g.set('#1d1f1e', .7).box(u, -.35, e * .1, .34, 1.02, .24); [['#3a1512', 0], ['#3a2a10', 0], ['#38e0a8', -5]].forEach(([c, k], i) => g.set(c, .4, 0, k).cyl(u, -.02 - i * .32, e * .23, .115, .02, 14, 1, Math.PI / 2)); }
  g.pop();
}
// Far lamps on North Central, as they show in IMG_8411: [foot, height, arm].
export const FAR_LAMPS = [[A(.2, -92), 11, Math.PI / 2 + S + Math.PI / 2], [A(.2, -133), 11, Math.PI / 2 + S + Math.PI / 2], [A(-14, -85.5), 5.8, S]];
