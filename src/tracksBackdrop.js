// What frames the view across the tracks from the mill (IMG_8369 and 8370,
// December 28, 2026): the painted brick wall far beyond the mural, the stack
// of old rails in front of it, and the grate, stone and sheet at one's feet.
// The wall is the west side of map part 372. The 2016 laser survey gives its
// line and height, and the bands of paint were flattened onto it. The size of
// the roof deck behind its railing is an estimate.
import { Geo, rng } from './common.js';
import { face, lamplitPaving, shade } from './crossover.js';
import { cornerPoint as A, slab } from './depotPlan.js';

const TURN = 38.2 * Math.PI / 180, IRON = '#2c2d2d';
function paintedWall(g) {
  const T0 = 77.2, X = t => t - T0, S = 45.02, r = rng(372); face(g, A(S, T0), A(S, 123), len => {
    g.set('#4d362f', .95, 0, 0, 40).box(len / 2, 30, 0, len, 16, .3); g.set('#3b2b27', .95, 0, 0, 40).box(len / 2, 36.3, .152, len, 3, .012); g.set('#7a756c', .85, 0, 0, 15).box(len / 2, 38.04, 0, len, .1, .5);
    // Whitewash that has worn off the edges of the bricks, over a plaster foot.
    g.set('#a89c8f', .93, 0, 0, 38).box(X(118.9) / 2, 27.65, .157, X(118.9), 5.5, .014); g.set('#96918a', .95, 0, 0, 15).box(X(118.9) / 2, 24.75, .18, X(118.9), .45, .08); g.set('#7d776a', .95, 0, 0, 15).box(X(119) / 2, 23.7, .22, X(119), 1.7, .14);
    for (let i = 0; i < 1500; i++) { const y = 25.1 + r() * 5.2, x = r() * X(118.7), row = Math.floor(y / .0725), w = .12 + r() * .5; g.set(shade(r() < .62 ? '#d3c8bb' : '#4a352e', .8 + r() * .3), .95).box(x, (row + .5) * .0725, .166 + i % 11 * .0017, w, r() < .5 ? .05 : .03, .006); }
    // Yellow and white blocks at the corner, a pale patch and a red tag.
    g.set('#bfa765', .93, 0, 0, 40).box(X(120.9), 26.65, .157, 2.1, 2.6, .014); g.set('#a9a7a1', .93, 0, 0, 40).box(X(120.6), 24.55, .157, 1.4, 1.25, .014); g.set('#857f79', .94, 0, 0, 40).box(X(116.5), 32.55, .157, 2.5, 3.7, .012); g.set('#a5402f', .8).box(X(116.75), 25.95, .172, .6, .75, .006);
    // Railing on the roof and the frame of a shelter.
    const iron = () => g.set(IRON, .6, .3); iron().box(X(109.5), 39.05, -.2, 18, .06, .06).box(X(109.5), 38.2, -.2, 18, .05, .05); for (let t = 100.6; t < 118.7; t += 1.5) g.box(X(t), 38.55, -.2, .06, 1, .06); for (let k = 1; k < 7; k++) g.box(X(109.5), 38.25 + k * .12, -.2, 18, .012, .012); for (const t of [100.5, 106.2, 111.9]) for (const z of [-.5, -4.3]) g.box(X(t), 39.4, z, .12, 2.8, .12); for (const z of [-.5, -4.3]) g.box(X(106.2), 40.75, z, 11.6, .16, .12); for (let t = 100.6; t < 112; t += 1.12) g.box(X(t), 40.85, -2.4, .08, .12, 4.4);
  });
}
// Old rails in a heap by the gravel lot.
function heap(g, W) {
  const r = rng(8369); for (let i = 0; i < 22; i++) { const s = 24 + r() * 9, t = 74.2 + r() * 2.1, L = 5 + r() * 4, a = (r() - .5) * .28, [x0, z0] = A(s - L, t - a * L), [x1, z1] = A(s + L * .4, t + a * L * .4), h = .12 + (i / 22) * .5; g.set(shade('#4c403a', .7 + r() * .6), .85, .3).bar([x0, W.groundAt(x0, z0) + h, z0], [x1, W.groundAt(x1, z1) + h + r() * .15, z1], .055, 4); }
}
function atOnesFeet(g, W) {
  const top = (x, z) => slab(W, x, z) ?? W.groundAt(x, z);
  // Steel frame and mesh over an opening at the end of the mill's walk.
  { const [x, z] = A(-.67, 48.74), y = top(x, z); g.push(x, y, z, 0, TURN); g.set('#4c4540', .7, .35).box(0, .004, 0, .86, .022, 1.08); g.set('#17171a', .9).box(0, .02, 0, .7, .014, .92); g.set('#38343a', .6, .4); for (let i = -13; i < 14; i++) for (const e of [-1, 1]) { const u = i * .066, a = Math.max(-.35, Math.min(.35, u - e * .23)), b = Math.max(-.35, Math.min(.35, u + e * .23)); if (Math.abs(b - a) > .02) g.bar([a, .032, e * (a - u) * 2], [b, .032, e * (b - u) * 2], .004, 3, 1, true); }
    g.set('#cfcdc6', .85); for (const [a, b, c, d] of [[-.32, .5, -.36, .47], [-.36, .47, -.32, .44], [-.28, .5, -.25, .44], [-.25, .44, -.22, .5], [-.19, .5, -.15, .5], [-.19, .5, -.19, .47], [-.15, .47, -.15, .44], [-.12, .5, -.09, .5], [-.12, .5, -.12, .44], [-.12, .44, -.09, .44], [-.06, .5, -.06, .44], [-.03, .5, 0, .47], [0, .47, -.03, .44], [-.03, .44, -.03, .5]]) g.box((a + c) / 2, .018, (b + d) / 2 + .03, Math.hypot(a - c, b - d) + .008, .004, .008, 0, Math.atan2(b - d, c - a)); g.pop(); }
  { const [x, z] = A(-.6, 50.9), y = top(x, z); g.push(x, y, z, 0, TURN + .5); g.set('#7b776c', .95, 0, 0, 15).box(0, .1, 0, .36, .24, .2, .06, .1, .05).box(.05, .19, .01, .22, .1, .15, .1, .3, .12); g.pop(); }
  // A bent sheet of white metal behind the barrier, and a length of channel.
  { const [x, z] = A(1.35, 52.15), y = top(x, z); g.push(x, y, z, 0, TURN - .55); g.set('#c2c6c6', .55, .2).box(0, .16, 0, 1.25, .012, .34, .2, 0, .02).box(0, .13, .2, 1.25, .012, .1, -.7); g.pop(); }
}
export function tracksBackdrop(W, add) { const g = new Geo(); paintedWall(g); heap(g, W); atOnesFeet(g, W); const m = add(g, 0, 0, 0); m.name = 'central_tracks_backdrop'; m.material = lamplitPaving(); return m; }
