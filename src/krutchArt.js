// The sculptures in Krutch Park, as shown from September 2026: thirteen
// loaned for a year by Dogwood Arts and two that stay. The works belong to
// their artists. These are plain stand-ins with the size, color and general
// shape of each, without its detail. Replace them when the show changes.
import { footing } from './krutchBanks.js';

const RUST = '#5e3d2c', IRON = '#4d3528', DARK = '#24272a', STEEL = '#a9abab';
const rust = g => g.set(RUST, .9, .15), dark = g => g.set(DARK, .5, .4);
const bars = (g, points, w, seg = 4) => { for (let i = 1; i < points.length; i++) g.bar(points[i - 1], points[i], w, seg); };
// A flat band along a line of points, 2 cm thick so that its two sides
// do not shade each other
function band(g, points, [a, b, c]) {
  const side = s => points.map(([x, y, z]) => [x + a * s, y + b * s, z + c * s]), l = side(-1), r = side(1), W = Math.hypot(a, b, c);
  const off = points.map((_, i) => {
    const p = points[Math.max(0, i - 1)], q = points[Math.min(points.length - 1, i + 1)], [d, e, f] = q.map((n, k) => n - p[k]);
    const n = [b * f - c * e, c * d - a * f, a * e - b * d], L = Math.hypot(...n) || W;
    return n.map(k => k / L * .02);
  }), back = line => line.map((p, i) => p.map((n, k) => n - off[i][k])), m = back(l), n = back(r);
  for (let i = 1; i < points.length; i++) g.quad(l[i - 1], r[i - 1], r[i], l[i]).quad(m[i], n[i], n[i - 1], m[i - 1]);
}
// An open box frame between two points in the plane of the work
function frame(g, [a, b], [c, d], w, deep) {
  const L = Math.hypot(c - a, d - b), nx = -(d - b) / L * w / 2, ny = (c - a) / L * w / 2;
  for (const s of [-1, 1]) for (const z of [-deep / 2, deep / 2]) g.bar([a + nx * s, b + ny * s, z], [c + nx * s, d + ny * s, z], .05);
  for (const t of [.02, .35, .66, .98]) for (const z of [-deep / 2, deep / 2])
    g.bar([a + (c - a) * t + nx, b + (d - b) * t + ny, z], [a + (c - a) * t - nx, b + (d - b) * t - ny, z], .04);
  g.box(c - (c - a) / L * .25, d - (d - b) / L * .25, 0, .5, w + .06, deep + .06, 0, 0, Math.atan2(d - b, c - a));
}

const draw = {
  sail(g) {
    const arc = Array.from({ length: 11 }, (_, i) => [Math.cos(i * Math.PI / 10) * .98, Math.sin(i * Math.PI / 10) * .74]);
    g.set('#24618f', .6, .2).plate(arc, .42, .02);
    const right = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-.42 + Math.sin(t * Math.PI) * .72 + t * .3, .3 + t * 3.05]; });
    g.set('#8fabcd', .6, .2).plate([...right, [-.2, 1.9], [-.36, 1.1]], .06, .01, 0, 0, .1);
    g.set('#1f2b34', .45, .3).sph(-.24, 2.4, .3, .43, 14, 9).set('#d9a63c', .6).cyl(-.08, 2.42, .7, .12, .05, 10, 1, Math.PI / 2);
  },
  horn(g) {
    g.set('#6b5547', .7, .4).hose([[0, -.1, 0], [-.55, .22, 0], [-.92, .72, 0], [-.84, 1.35, 0], [-.63, 1.95, 0], [-.42, 2.45, 0]], .09, 16, 8);
    // The post holds a beam along the side of the cone
    g.bar([.058, 2.024, 0], [-.72, 2.81, 0], .055, 6);
    g.set('#6d5135', .62, .4).cyl(.03, 2.68, 0, .15, 1.72, 18, 4.8, 0, 0, .46).set(STEEL, .3, .8).cyl(-.36, 3.46, 0, .69, .02, 18, 1, 0, 0, .46);
  },
  hammer(g) {
    rust(g); frame(g, [-1.5, .32], [1.55, 1.3], .72, .6); frame(g, [-.45, .75], [-1.05, 3.05], .62, .6);
    g.tor(-.55, .62, 0, .46, .09, 6, 16, 0).cyl(-1.08, 3.24, 0, .2, .56, 10, 1, Math.PI / 2);
    g.set('#c8c2b4', .9).bar([.15, .86, 0], [1.15, 1.172, 0], .1, 7).bar([-.55, 1.15, 0], [-.93, 2.55, 0], .08, 7);
  },
  wing(g) {
    g.set('#574a40', .55, .5).box(-1.35, 1.55, 0, .3, 1.35, .3, 0, 0, .12).bar([-1.35, .95, 0], [-2.05, .02, .5], .13)
      .bar([-1.3, 2.09, -.07], [.32, 1.85, -.61], .045, 6); // the ribs share a spine
    for (let i = 0; i < 8; i++) {
      const t = i / 7, x = -1.2 + t * 1.5, z = -.1 - t * .5;
      const end = [.3 + t * 1.5, [0, 0, .06, 0][i] ?? .06 + (i - 3) * .17, 1.15 - t * 1.5];
      band(g, [[x, 2.12 - t * .25, z], [x + (end[0] - x) * .4, 1.75 - t * .2, z + (end[2] - z) * .35], [x + (end[0] - x) * .75, .95, z + (end[2] - z) * .72], end], [.09, .05, .2 - t * .1]);
    }
  },
  boulders(g) {
    g.set('#b3b2a6', .35, .75).sph(0, .28, 0, .42, 6, 4, .75).sph(-.03, .92, 0, .32, 6, 4, 1.35, 0, .6, .25).sph(.04, 1.72, 0, .36, 6, 4, 1.6, 0, .3, -.3);
    g.set('#cfc99b', .55, .2).sph(-.04, 2.72, 0, .62, 8, 5, .8, .2, .4, .2);
  },
  flower(g) {
    g.set('#7c2f2c', .7, .1).box(0, .05, 0, 1, .1, 1).cyl(0, .68, 0, .12, 1.2, 10);
    g.set('#d98f74', .65);
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9, c = Math.cos(a), s = Math.sin(a), at = (r, y) => [c * r, y, s * r];
      band(g, [at(.1, 1.2), at(.48, 1.42), at(.64, 1.85), at(.52, 2.28), at(.28, 2.58)], [-s * .085, 0, c * .085]);
    }
    g.set(STEEL, .35, .8);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, c = Math.cos(a), s = Math.sin(a); bars(g, [[c * .2, .1, s * .2], [c * .24, .7, s * .24], [c * .72, 1.24, s * .72]], .018); }
  },
  walker(g) {
    const sign = s => [[-.68 * s, .02], [.68 * s, .02], [.68 * s, 2.1], [0, 2.1 + .85 * s], [-.68 * s, 2.1]];
    // The sign stands on a low black base
    g.set('#d3a51f', .6, .1).plate(sign(1), .05, .01, .3, .08, -.25); dark(g); g.box(.3, .055, -.25, .8, .11, .16);
    const line = sign(.86).map(([x, y]) => [x + .3, Math.max(y, .2) + .08]);
    for (const z of [-.29, -.21]) bars(g, [...line, line[0]].map(([x, y]) => [x, y, z]), .035);
    g.sph(-.66, 2.36, .2, .19, 12, 8).bar([-.62, 2.2, .2], [-.36, 1.3, .2], .1, 9).cyl(-.68, .03, .2, .22, .05, 12)
      .bar([-.36, 1.3, .2], [-.68, .62, .2], .1, 9).bar([-.68, .62, .2], [-.68, 0, .2], .1, 9).bar([-.36, 1.3, .2], [.32, .32, .2], .1, 9);
    bars(g, [[-.6, 2, .32], [-.8, 1.72, .32], [-.8, 1.2, .32]], .055); bars(g, [[-.6, 2, .08], [-.26, 1.88, .08], [-.05, 1.42, .08]], .055); g.box(.01, 1.4, .08, .3, .15, .15, 0, 0, .6);
  },
  ant(g) {
    g.set('#3a3431', .35, .7).cyl(0, .4, 0, .045, .8, 8).sph(.38, .92, 0, .34, 10, 7, .78).sph(-.05, .94, 0, .27, 10, 7, .85).sph(-.45, .92, 0, .3, 10, 7, .62);
    for (const s of [-1, 1]) {
      for (const x of [-.25, .1, .42]) bars(g, [[x, .95, s * .2], [x + (x - .1) * .3, 1.3, s * .5], [x + (x - .1) * 1.4, .42, s * .95], [x + (x - .1) * 2, .02, s * 1.15]], .016);
      g.bar([-.4, 1.05, s * .12], [-.55, 1.5, s * .2], .012);
    }
    g.set('#d8dccf', .2, .3).sph(-.62, .85, .24, .09, 8, 6).sph(-.62, .85, -.24, .09, 8, 6);
  },
  plume(g) {
    g.set('#48666b', .6, .3).box(0, .05, 0, .4, .1, .26); g.set('#83593e', .75, .2).plate([[0, .1], [.24, 1.02], [-.24, 1.02]], .05, .005);
    g.set('#b9a43f', .7, .25).plate([[-.02, .74], [.12, 1.1], [.09, 1.38], [.03, 1.5], [-.1, 1.36], [-.12, .98]], .02, .003, 0, 0, .045);
  },
  bodice(g) {
    dark(g); g.cyl(0, .03, 0, .42, .06, 18);
    for (const x of [-.17, .17]) for (const [a, b] of [[-.1, -.2], [-.1, .2], [.13, 0]]) g.bar([x, 1, 0], [x + a, .05, b], .025);
    const side = [[0, .86], [.2, .9], [.5, 1.16], [.38, 1.42], [.26, 1.66], [.36, 1.94], [.46, 2.22], [.26, 2.3], [0, 2.2]];
    rust(g).set('#7c5038', .9, .1).plate([...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])], .26, .02);
  },
  tower(g) {
    rust(g).cyl(0, .62, 0, .78, 1, 4, .5, 0, Math.PI / 4);
    for (const x of [-.48, .48]) for (const z of [-.48, .48]) g.box(x, .07, z, .1, .16, .1);
    bars(g, [[0, 1.1, 0], [.16, 1.62, 0], [.05, 2.2, .05], [-.05, 2.7, 0]], .11, 6);
    g.bar([-.05, 2.6, 0], [.5, 3.65, .1], .1).bar([-.05, 2.6, 0], [-.3, 3.3, -.1], .09).bar([-.45, 2.35, .1], [.2, 2.75, 0], .08).tor(-.1, 2.6, 0, .32, .03, 4, 14, .5);
  },
  figure(g) {
    rust(g).set('#74492f', .85, .1).lathe([[.12, 0], [.1, .5], [.14, 1.1], [.17, 1.45], [.1, 1.75], [.14, 2.02], [.05, 2.16], [.085, 2.3], [.02, 2.42]], 9);
    g.bar([-.07, 2.05, 0], [-.07, 3.3, 0], .045, 6).bar([.08, 2.05, 0], [.07, 3.35, 0], .055, 6);
  },
  bee(g) {
    g.set('#a9b0a4', .7, .1).dome(0, -.05, 0, .72, 16, 6, .85); g.set('#39322f', .35, .7).cyl(0, .75, 0, .035, .4, 7)
      .sph(-.08, 1.06, 0, .24, 10, 7).sph(.24, .86, 0, .2, 10, 7, 1.1, 0, 0, .9);
    g.set('#d5dbcf', .2, .3).sph(-.3, 1.2, 0, .13, 10, 7).set('#3f5f9d', .35, .4);
    for (const s of [-1, 1]) band(g, [[-.02, 1.2, s * .1], [.28, 1.12, s * .55], [.66, .92, s * 1.05]], [.15, .06, 0]);
    g.set('#4d443e', .7, .4);
    for (const s of [-1, 1]) for (const x of [-.15, .05, .22]) bars(g, [[x, .95, s * .15], [x + .02, .98, s * .45], [x + .03, .48, s * .52]], .012);
  },
  eye(g) {
    g.set(IRON, .7, .45).cyl(0, .02, 0, .42, .04, 16);
    g.hose([[-.25, .03, .05], [-.2, .9, 0], [-.12, 1.7, 0], [-.05, 2.4, 0], [.03, 2.88, 0], [.13, 2.8, 0], [.15, 2.3, 0], [.1, 1.6, 0], [.02, .9, 0], [-.05, .03, -.1]], .035, 26, 5)
      .hose([[.1, 1.6, 0], [.08, .9, .04], [.14, .4, .12], [.26, .03, .18]], .032, 8, 5);
  },
  wave(g) {
    // From the hook at the top, down the back, through the seat and over
    const q = [[.12, 1.74], [-.5, 1.78], [-1.02, 1.48], [-1.18, .94], [-1, .42], [-.6, .13], [-.1, .24], [.45, .54], [.98, .58], [1.46, .36], [1.78, .02]];
    const p = [];
    for (let i = 0; i + 1 < q.length; i++) for (let k = 0; k < 3; k++) {
      const [a, b, c, d] = [q[Math.max(0, i - 1)], q[i], q[i + 1], q[Math.min(q.length - 1, i + 2)]], t = k / 3;
      p.push([0, 1].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)));
    }
    p.push(q.at(-1));
    g.set('#86734f', .9); band(g, p.map(([x, y]) => [x, y, 0]), [0, 0, .56]);
    g.set('#574a34', .95);
    for (let i = 2; i < p.length - 1; i += 2) g.box(p[i][0], p[i][1], 0, .014, .05, 1.1, 0, 0, Math.atan2(p[i + 1][1] - p[i - 1][1], p[i + 1][0] - p[i - 1][0]));
    g.set(IRON, .8, .3);
    for (const z of [-.56, .56]) bars(g, p.map(([x, y]) => [x, y, z]), .036);
  }
};

// [shape, u, v, turn, pad along, pad across, rise of the pad, half the room it takes, its height]
// A pad of no size leaves the work on the ground.
export const works = [
  ['sail', 31.6, 24.2, -Math.PI / 2, 2.2, 1.2, .06, .75, 3.3], ['horn', 82, 57.5, Math.PI / 2, 0, 0, 0, .3, 3.9],
  ['hammer', 22, 38.3, -1.15, 2.4, 1.5, .06, 1.1, 3.3], ['wing', 21.6, 46.4, 2.95, 1.7, 1.5, .05, 1.1, 2.2],
  ['boulders', 21.2, 60.4, Math.PI / 2, 1.5, 1.2, .06, .5, 3.2], ['flower', 22.3, 71.2, .2, 1.6, 1.4, .05, .55, 2.6],
  ['walker', 21.7, 27.8, -.2, 1.8, 1.4, .06, .7, 3], ['ant', 23, 86, 1.9, 1.7, 1.5, .05, .7, 1.3],
  ['plume', 32.2, 73.3, 1.2, 1.35, 1.35, .2, .4, 1.6], ['bodice', 29.6, 27.2, -.5, 0, 0, 0, .42, 2.3],
  ['tower', 56, 84.9, .3, 1.7, 1.7, .14, .7, 3.6], ['figure', 45.5, 80.3, .35, 1.3, 1.3, .06, .4, 3.4],
  ['bee', 27.4, 72.2, 2.6, 0, 0, 0, .7, 1.4], ['eye', 41.4, 94.2, .5, 1.2, 1.2, .06, .4, 2.9],
  ['wave', 32.6, 78.4, .785, 0, 0, 0, .9, 1.8]
];
// Two pads stand empty: by the horn, and near the monument.
const bare = [[80.4, 55.9, 1.4, 1.1, .1, .05], [32.5, 93.6, 1.8, 1.15, .1, .06]];
export const pads = [...works.filter(w => w[4]).map(([, u, v, turn, w, l, rise]) => [u, v, w, l, turn, rise]), ...bare];
export const padCorners = ([u, v, w, l, turn]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [
  u + (Math.cos(turn) * a * w + Math.sin(turn) * b * l) / 2, v + (Math.cos(turn) * b * l - Math.sin(turn) * a * w) / 2]);

export function krutchArt(W, g) {
  const tops = pads.map(([u, v, w, l, turn, rise]) => {
    // Level, clear of the ground everywhere and down into it at the lowest
    const ground = [];
    for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) {
      const a = i * w / 4, b = j * l / 4;
      ground.push(footing(W, u + Math.cos(turn) * a + Math.sin(turn) * b, v + Math.cos(turn) * b - Math.sin(turn) * a));
    }
    const top = Math.max(...ground) + rise, low = Math.min(...ground) - .1;
    g.set('#9f998c', .92, 0, 0, 15).box(u, (top + low) / 2, v, w, top - low, l, 0, turn);
    return top;
  });
  let pad = 0;
  for (const [name, u, v, turn, w] of works) {
    g.push(u, w ? tops[pad++] : footing(W, u, v), v, 0, turn); draw[name](g); g.pop();
  }
}
