// Wayne G. Basler Boathouse. The ridge in 2570589NE runs along local z.
// The river is on the +x side, the railroad on the -x side.
import { Geo } from './common.js';

const WOOD = '#735142', METAL = '#3b474a', TRIM = '#c2c8c4', ROOF = '#337f7d', GLASS = '#2c5462';

export function boathouse(add) {
  const G = new Geo(), half = 5.72, end = 23.38;
  const timber = () => G.set(WOOD, .87, 0, 0, 17);
  const steel = () => G.set(METAL, .55, .54);
  const strip = (x, y, z, w, h) => G.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]);
  function windows(x, y, z, w, h, panes, cross = true) {
    G.set(GLASS, .16, .44);
    strip(x, y, z, w, h);
    G.set('#c4cfd0', .48, .39);
    for (let i = 0; i <= panes; i++) strip(x + w * (i / panes - .5), y, z + .025, .072, h);
    for (const f of cross ? [0, .5, 1] : [0, 1]) strip(x, y + h * f - .035, z + .036, w, .07);
  }
  function rail(y, z, span, depth, bays) {
    steel();
    for (let i = 0; i <= bays; i++) G.box(span * (i / bays - .5), y + .5, z, .084, 1.04, .084);
    for (const h of [.26, .52, .78, 1.04]) {
      const t = h === 1.04 ? .066 : .03;
      G.box(0, y + h, z, span, t, t);
      for (const side of [-1, 1]) G.box(side * span / 2, y + h, z - depth / 2, t, t, depth);
    }
  }

  // The slab is carried over the river on piles. The two large roll-up doors
  // open directly onto the end platforms at the level of the boat racks.
  G.set('#736e64', .94, 0, 0, 15).box(-3.44, 1.04, 0, 5.25, 4.9, 52.3);
  for (const z of [-24.9, -18.3, -12.2, -6.1, 0, 6.1, 12.2, 18.3, 24.9]) {
    G.cyl(4.98, 1.12, z, .48, 4.84, 10).box(2.19, 3.16, z, 7.84, .73, .82);
  }
  G.set('#8a8378', .87, 0, 0, 15).box(0, 3.63, 0, 12.22, .38, 52.36);
  timber().box(0, 9.53, 0, 2 * half, 11.44, 2 * end);
  for (const y of [7.96, 11.79, 15.12]) G.set(TRIM, .55, .26).box(0, y, 0, 11.66, .24, 46.92);

  // A 1:1 gable, with a much shallower metal roof over the long east balconies.
  for (const side of [-1, 1]) {
    G.push(0, 0, 0, 0, side > 0 ? 0 : Math.PI);
    timber().tri([-6.2, 15.19, end], [6.2, 15.19, end], [0, 21.39, end]);
    // Each gable has a round, nine-light window.
    G.set(GLASS, .15, .46).cyl(0, 17.65, end + .04, 1.28, .12, 28, 1, Math.PI / 2);
    G.set(TRIM, .44, .38).tor(0, 17.65, end + .12, 1.29, .065, 4, 28, 0);
    for (const d of [-.88, 0, .88]) {
      const len = 2 * Math.sqrt(1.28 ** 2 - d * d);
      strip(d, 17.65 - len / 2, end + .13, .05, len);
      strip(0, 17.65 + d - .025, end + .14, len, .05);
    }
    for (const x of [-4.5, 4.5]) {
      windows(x, 8.15, end + .025, 2.42, 2.32, 2);
      windows(x, 11.94, end + .025, 2.42, 3.03, 2);
      windows(x, 3.86, end + .025, 1.13, 2.65, 1);
      steel().box(Math.sign(x) * 3.23, 9.52, end + .065, .13, 11.37, .15);
    }
    rail(3.82, 26.06, 11.95, 2.64, 6);
    G.set('#cdcfc9', .65, .22).box(0, 5.26, end + .038, 4.67, 2.85, .1);
    G.set('#a3a8a2', .67, .29);
    for (let i = 1; i < 12; i++) strip(0, 3.82 + i * .24, end + .1, 4.64, .021);
    for (const y of [8.12, 11.95]) {
      windows(0, y, end + .03, 4.21, 2.5, 3);
      steel().box(0, y - .12, 24.33, 6.45, .23, 1.91);
      for (let i = -2; i <= 2; i++) G.box(i * 1.36, y - .28, 24.31, .11, .17, 1.95);
      rail(y, 25.25, 6.32, 1.87, 4);
    }
    G.set(METAL, .44, .36).box(0, 14.89, 24.4, 6.65, .12, 2.07);
    for (const x of [-3.12, 3.12]) G.box(x, 13.45, 25.26, .08, 3, .08);
    G.set(ROOF, .56, .21, 0, 5).box(3.15, 18.17, 0, 8.91, .18, 50.74, 0, 0, -Math.PI / 4);
    for (const z of [-25.37, 25.37]) G.set('#519997', .52, .24).box(3.15, 18.09, z, 8.92, .32, .13, 0, 0, -Math.PI / 4);
    G.set('#2a6867', .65, .17);
    for (let i = -39; i <= 39; i++) {
      const z = i * .64;
      G.quad([.08, 21.38, z - .022], [.08, 21.38, z + .022], [6.34, 15.12, z + .022], [6.34, 15.12, z - .022]);
    }
    G.pop();
  }
  G.set('#549c98', .57, .23).box(0, 21.43, 0, .24, .14, 50.87);

  // The river wall is glass on each storey. Recess it behind the outside
  // columns so that the walkways and the handrails read against the windows.
  G.push(0, 0, 0, 0, Math.PI / 2);
  for (const x of [-20.82, 20.82]) {
    windows(x, 4.73, 5.75, 4.91, 1.82, 4);
    windows(x, 8.15, 5.75, 4.91, 2.32, 4);
    windows(x, 11.94, 5.75, 4.91, 3.03, 4);
  }
  for (const [y, h] of [[3.85, 3.02], [8.13, 2.44], [11.98, 2.96]]) {
    windows(0, y, 5.78, 36.48, h, 30);
    steel().box(0, y - .16, 7.24, 36.68, .3, 3.06);
    rail(y, 8.58, 36.51, 2.86, 12);
  }
  for (let i = -3; i <= 3; i++) {
    G.set('#777a74', .9, 0, 0, 15).cyl(i * 6.08, 1.23, 7.68, .39, 4.92, 9);
    steel().box(i * 6.08, 9.22, 8.52, .19, 11.32, .2);
  }
  G.set(ROOF, .55, .22).box(0, 14.98, 7.42, 37.24, .15, 2.79, .14);
  G.pop();

  // Rail side. The training room projects over the entrance and the team sign.
  G.push(0, 0, 0, 0, -Math.PI / 2);
  for (const s of [-1, 1]) {
    windows(s * 20.88, 8.15, 5.75, 4.9, 2.32, 4);
    windows(s * 20.88, 11.94, 5.75, 4.9, 3.03, 4);
    windows(s * 15.28, 9.4, 5.75, 4.94, 1.18, 4, false);
    windows(s * 10.58, 13.4, 8.28, 2.35, 1.12, 2, false);
    steel().box(s * 12.1, 9.31, 5.86, .2, 11.18, .22);
    G.bar([s * 12.1, 8.9, 5.85], [s * 12.1, 11.79, 8.18], .14);
  }
  timber().box(0, 14.12, 6.88, 24.72, 4.69, 2.72);
  G.set('#a9a99e', .6, .29).box(0, 16.64, 6.82, 25.1, .49, 3.14);
  steel().box(0, 11.87, 6.97, 24.86, .32, 2.75);
  windows(0, 9.7, 5.75, 22.58, 1.09, 16, false);
  windows(1.2, 4.65, 5.75, 19.4, 1.24, 14, false);
  windows(-18.94, 3.85, 5.75, 6.17, 2.72, 4);
  G.set('#432e32', .85).box(-18.94, 6.88, 6.44, 6.89, .1, 1.71, .28);
  steel().box(-12.2, 5.5, 5.88, 7.26, 1.84, .15);
  // ROWING, facing the railroad. Draw the strokes on the board itself.
  const strokes = [
    [[0,0,0,1,.7,1,1,.84,1,.64,.7,.5,0,.5],[.5,.5,1,0]],
    [[0,.18,0,.82,.2,1,.8,1,1,.82,1,.18,.8,0,.2,0,0,.18]],
    [[0,1,.16,0,.5,.65,.84,0,1,1]], [[.5,0,.5,1]],
    [[0,0,0,1,1,0,1,1]], [[1,.78,.8,1,.2,1,0,.8,0,.2,.2,0,.8,0,1,.2,1,.49,.53,.49]]
  ];
  G.set('#e2cda1', .87);
  strokes.forEach((letter, i) => {
    for (const path of letter) for (let j = 2; j < path.length; j += 2) {
      const x = -15.37 + i * 1.11, p = k => [x + path[k] * .78, 4.83 + path[k + 1] * 1.34, 5.99];
      G.bar(p(j - 2), p(j), .083, 4, 1, true);
    }
  });
  G.pop();
  add(G, -156.096, 0, 811.075, -.57594).name = 'boathouse';
}
