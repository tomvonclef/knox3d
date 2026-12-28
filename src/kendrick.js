// Kendrick Place: two rows of seven brick rowhouses back to back across a
// narrow court, on Union Avenue at Locust Street. Walls, bays, roofs and
// parapets are measured on the 2016 survey and the October 2025 aerial. The
// openings, stone, cornice, balconies and court follow three photographs.
// See references/locust-and-walnut.md for what is seen and what is a guess.
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { poly, teeth } from './church.js';

const RED = '#ae6751', ROUGH = '#80503f', STONE = '#b7b3a8', TRIM = '#bfb9aa', IRON = '#17181a';
const COPPER = '#7f988a', CAP = '#a9a69b', FOIL = ['#2f4a26', '#3d5a2d'];
const CANT = 1.2, CORNICE = .62, GATE = .16;

// u runs west from the east wall on Locust, v north toward Union
export const place = (u, v) => [-87.7 - .91008 * u - .41443 * v, -145.2 + .41443 * u - .91008 * v];

// Each house: its two party walls, the ends of its bay, the middle and width
// of its door, the tops of its cornice and parapet, and its roof behind the
// front and at the court.
const house = ([p, q, a, b, door, wide, cornice, top, front, back, roof]) =>
  ({ p, q, a, b, door, wide, cornice, top, front, back, roof });
export const ROWS = [
  {
    side: 1, court: -1.5, wall: 8.8, bow: 10, floor: 6.86, belt: .3,
    sills: [6, 2.9], heads: [4.18, .98], deck: 3.6,
    houses: [
      [0, 7.1, 0, 5.1, 6.1, 1.42, 39.8, 40.45, 40.03, 39.02, '#56524d'],
      [7.1, 14.2, 7.1, 12.5, 13.35, 1.3, 39.42, 40.05, 39.55, 38.53, '#56524d'],
      [14.2, 22, 14.2, 19.3, 20.6, 1.42, 39.12, 39.75, 39.33, 38.19, '#c9c8c2'],
      [22, 29.1, 23.2, 28.9, 22.6, 1, 38.54, 39.06, 38.55, 37.8, '#50524f'],
      [29.1, 36.3, 30.4, 36.2, 29.75, 1, 38.1, 38.66, 38.09, 37.15, '#c9c8c2'],
      [36.3, 43.2, 37.9, 43.1, 37.1, 1.25, 37.9, 38.42, 37.94, 36.85, '#aaa9a3'],
      [43.2, 48.2, 44.3, 48.2, 43.75, .95, 37.6, 38.12, 37.57, 36.8, '#c9c8c2']
    ].map(house)
  },
  {
    side: -1, court: -4.1, wall: -13.9, bow: -15.2, floor: 5.96, belt: .36,
    sills: [5.2, 2.2], heads: [3.36, .42], deck: 2.92,
    houses: [
      [0, 7.1, 0, 5.1, 6.1, 1.42, 41.98, 42.9, 42.34, 41.53, '#6d716f'],
      [7.1, 13.9, 7.1, 11.8, 12.85, 1.42, 41.67, 42.52, 42.03, 41.2, '#555a5c'],
      [13.9, 20.8, 13.9, 18.7, 19.75, 1.42, 41.36, 42.2, 41.85, 40.98, '#4e5356'],
      [20.8, 27.7, 20.8, 25.7, 26.7, 1.42, 41.13, 41.95, 41.5, 40.72, '#8f8f8a'],
      [27.7, 34.1, 27.7, 32.6, 33.35, 1.25, 40.88, 41.75, 41.33, 40.45, '#4e5356'],
      [34.1, 41, 34.1, 39.2, 40.1, 1.42, 40.62, 41.46, 41.06, 40.12, '#b9b4a6'],
      [41, 48.2, 41, 46, 47.1, 1.42, 40.2, 41.1, 40.71, 39.71, '#c9c8c2']
    ].map(house)
  }
];
const DOORS = [['#8d1620', '#191b1d', '#1f2a26', '#33211a', '#191b1d', '#26303a', '#4a1c1c'],
  ['#1f2a26', '#33211a', '#191b1d', '#26303a', '#4a1c1c', '#191b1d', '#2b2f2c']];

const brick = (g, k = 1, c = RED) => g.set(shade(c, k), .9, 0, 0, 16);
const stone = (g, k = 1) => g.set(shade(STONE, k), .85, 0, 0, 15);
const trim = (g, k = 1) => g.set(shade(TRIM, k), .62, 0, 0, 5);
const iron = g => g.set(IRON, .5, .3);
const roofAt = (row, h, v) => h.back + (h.front - h.back) * (v - row.court) / (row.wall - row.court);
export const courtAt = (W, u, v) => Math.max(33.28 - .0425 * u, W.groundAt(...place(u, v)) + .04);

// The front of one house in plan, as you would read it from the street.
const plan = (row, h) => {
  const { wall: r, bow: b } = row, p = [];
  if (h.a > h.p) p.push([h.p, r]);
  p.push([h.a, r], [h.a + CANT, b], [h.b - CANT, b], [h.b, r]);
  if (h.b < h.q) p.push([h.q, r]);
  return row.side > 0 ? p : p.reverse();
};

// Carry a profile of [out, up] along a line of wall corners, mitred at each.
export function sweep(g, points, profile, caps = true) {
  const P = points.map(p => place(...p));
  const N = P.slice(1).map((q, i) => {
    const dx = q[0] - P[i][0], dz = q[1] - P[i][1], l = Math.hypot(dx, dz);
    return [-dz / l, dx / l];
  });
  const at = (i, [o, y]) => {
    const a = N[Math.max(i - 1, 0)], b = N[Math.min(i, N.length - 1)];
    const k = o / (1 + a[0] * b[0] + a[1] * b[1]);
    return [P[i][0] + (a[0] + b[0]) * k, y, P[i][1] + (a[1] + b[1]) * k];
  };
  for (let i = 0; i < N.length; i++) for (let j = 1; j < profile.length; j++) {
    g.quad(at(i, profile[j - 1]), at(i + 1, profile[j - 1]), at(i + 1, profile[j]), at(i, profile[j]));
  }
  if (caps) for (const i of [0, N.length]) for (let j = 2; j < profile.length; j++) {
    const t = [at(i, profile[0]), at(i, profile[j - 1]), at(i, profile[j])];
    g.tri(...i ? t : t.reverse());
  }
}

function cornice(g, points, top) {
  const y = top - CORNICE;
  trim(g);
  sweep(g, points, [[0, y], [.05, y], [.06, y + .07], [.09, y + .09], [.09, y + .24], [.13, y + .27],
    [.36, y + .29], [.36, y + .41], [.4, y + .43], [.47, y + .58], [.47, y + .62], [0, y + .66]]);
  for (let i = 1; i < points.length; i++) face(g, place(...points[i - 1]), place(...points[i]), l => {
    if (l > .5) teeth(g, .05, l - .05, y + .185, .125, .16, .085, .095, .075);
  });
}

// Bricks on end fan over each opening, in three shades.
function fan(g, r, x, y, w) {
  const rise = w * .16, R = (w * w / 4 + rise * rise) / (2 * rise), t = Math.asin(w / 2 / R) * 1.12;
  const n = Math.round(w / .085), c = y - R;
  for (let i = 0; i < n; i++) {
    const a = -t + 2 * t * i / n + .006 / R, b = -t + 2 * t * (i + 1) / n - .006 / R;
    const p = (q, s) => [x + Math.sin(q) * s, c + Math.cos(q) * s, .012];
    g.set(shade('#a27560', .74 + r() * .28), .92).quad(p(a, R + .005), p(b, R + .005), p(b, R + .37), p(a, R + .37));
  }
}

function guard(g, x, y, w, h) {
  iron(g);
  for (const k of [.16, .8]) g.box(x, y + h * k, .075, w, .025, .02);
  const n = Math.max(4, Math.round(w / .125));
  for (let i = 0; i <= n; i++) {
    const X = x + (i / n - .5) * (w - .05);
    g.bar([X, y + .03, .075], [X, y + h, .075], .009, 3, 1, true);
    g.bar([X, y + h, .075], [X, y + h + .07, .075], .017, 3, .1, true);
  }
}

// Louvered shutters closed behind the glass: two leaves to each sash.
function shutters(g, r, x, y, w, h) {
  const tone = .9 + r() * .14, open = r() < .3;
  for (const k of [0, 1]) for (const s of [-1, 1]) {
    if (open && k) continue;
    const X = x + s * w / 4, y0 = y + .05 + k * h / 2, tall = h / 2 - .1, z = -.134;
    const leaf = (e, c, d) => g.set(shade(c, tone), .5, 0, 0, 0).quad([X - w / 4 + e, y0 + e, z + d], [X + w / 4 - e, y0 + e, z + d], [X + w / 4 - e, y0 + tall - e, z + d], [X - w / 4 + e, y0 + tall - e, z + d]);
    leaf(.004, '#b9bbb4', 0);
    const n = 9, a = y0 + .05, b = y0 + tall - .05;
    g.set(shade('#85898a', tone), .6);
    for (let i = 0; i < n; i++) { const Y = a + (b - a) * (i + .5) / n; g.quad([X - w / 4 + .045, Y - .011, z + .003], [X + w / 4 - .045, Y - .011, z + .003], [X + w / 4 - .045, Y + .008, z + .003], [X - w / 4 + .045, Y + .008, z + .003]); }
  }
}

// A sash under a segmental arch, in a pale frame with a stone sill.
function sash(g, r, wall, x, y, w, h, { frame = TRIM, bars = 0, sill = true, dark = 0 } = {}) {
  const rise = w * .16, head = h - rise - .05;
  wall.holes.push(hole(x, y, w, h, 1));
  const slats = !dark && r() < .62;
  glazed(g, r, x, y + head / 2, w - .12, head, 1, 2,
    { z: -.155, frame, blind: slats ? 0 : dark ? .25 : .7, cloth: '#c9c6ba', on: slats ? 0 : .2 });
  if (slats) shutters(g, r, x, y, w - .2, head);
  g.set(frame, .6).box(x, y + h - rise / 2, -.13, w, rise + .12, .07);
  for (const s of [-1, 1]) g.box(x + s * (w / 2 - .03), y + h / 2, -.12, .07, h, .1);
  fan(g, r, x, y + h, w);
  if (sill) stone(g, 1.08).box(x, y - .06, .03, w + .24, .12, .2);
  if (bars) guard(g, x, y, w - .06, h * bars);
}

// Rock-faced courses. Each stone swells from its joint; gaps are [x0, x1, y0].
function courses(g, r, l, lo, hi, gaps = []) {
  g.set(shade(STONE, .5), .97).box(l / 2, (lo + hi) / 2, -.07, l, hi - lo, .1);
  let k = 0;
  for (let top = hi; top > lo + .02; top -= .25) {
    const low = Math.max(top - .25, lo), holes = gaps.filter(q => low > q[2] - .02).sort((a, b) => a[0] - b[0]);
    let x = 0;
    for (const [end, next] of [...holes.map(q => [q[0], q[1]]), [l, l]]) {
      const n = Math.max(1, Math.round((end - x) / .72)), shift = k & 1 ? .22 : -.1;
      const cut = i => i <= 0 ? x : i >= n ? end : x + (end - x) * (i + shift) / n;
      if (end - x > .06) for (let i = 0; i < n; i++) {
        const a = cut(i) + .006, b = cut(i + 1) - .006, c = low + .006, d = top - .006, z = .045 + r() * .04;
        const e = Math.min(.05, (b - a) / 4), f = Math.min(.05, (d - c) / 4);
        const A = [[a, c, -.02], [b, c, -.02], [b, d, -.02], [a, d, -.02]];
        const B = [[a + e, c + f, z], [b - e, c + f, z * .8], [b - e, d - f, z], [a + e, d - f, z * 1.1]];
        stone(g, .84 + r() * .26);
        g.quad(...B);
        for (let j = 0; j < 4; j++) g.quad(A[j], A[(j + 1) % 4], B[(j + 1) % 4], B[j]);
      }
      x = next;
    }
    k++;
  }
}

function cellar(g, r, x, y, w, h) {
  glazed(g, r, x, y + h / 2, w, h, 2, 1, { z: .0, frame: '#8d8b82', blind: .4, on: .1 });
  guard(g, x, y, w, h * .93);
}

function handrail(g, a, b, posts = 1) {
  iron(g).bar(a, b, .02, 5, 1, true);
  for (let i = 0; i <= posts; i++) {
    const p = a.map((v, j) => v + (b[j] - v) * i / posts);
    g.bar([p[0], p[1] - .86, p[2]], p, .014, 4, 1, true);
  }
}

// Crossed scrolls between two rails, along x or along z.
function scrolls(g, a, b, y, h) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / .26));
  const p = (t, k) => [a[0] + (b[0] - a[0]) * t, y + h * k, a[1] + (b[1] - a[1]) * t];
  iron(g);
  for (const k of [.06, .82, 1]) g.bar(p(0, k), p(1, k), k === 1 ? .02 : .011, 4, 1, true);
  for (let i = 0; i <= n; i++) g.bar(p(i / n, 0), p(i / n, 1), .009, 3, 1, true);
  for (let i = 0; i < n; i++) for (const s of [0, 1]) {
    let last = p((i + s) / n, .06);
    for (let j = 1; j <= 5; j++) {
      const t = j / 5, q = p((i + (s ? 1 - t : t) + Math.sin(t * Math.PI * 2) * (s ? .16 : -.16)) / n, .06 + .76 * t);
      g.bar(last, q, .007, 3, 1, true); last = q;
    }
  }
}

function balcony(g, x, y, w, d = .92) {
  trim(g).box(x, y - .06, d / 2, w, .12, d).box(x, y - .02, d / 2 + .02, w + .05, .04, d + .04);
  iron(g).box(x, y - .14, d / 2, w - .1, .05, d - .08);
  const h = .95, e = w / 2 - .05;
  scrolls(g, [x - e, d - .05], [x + e, d - .05], y, h);
  for (const s of [-1, 1]) {
    scrolls(g, [x + s * e, .04], [x + s * e, d - .05], y, h);
    const X = x + s * w * .36, pts = Array.from({ length: 6 }, (_, i) => {
      const a = i / 5 * Math.PI / 2;
      return [X, y - .82 + .66 * Math.sin(a), .05 + .66 * (1 - Math.cos(a))];
    });
    iron(g);
    for (let i = 1; i < 6; i++) g.bar(pts[i - 1], pts[i], .02, 4, 1, true);
    g.bar([X, y - .85, .04], [X, y - .16, .04], .018, 4, 1, true);
  }
}

function lantern(g, x, y, z = .3) {
  iron(g).bar([x, y + .3, .02], [x, y + .3, z], .013, 4, 1, true).cyl(x, y + .2, z, .1, .12, 6, .2).cyl(x, y - .17, z, .035, .05, 6);
  g.set('#d9c79c', .3, 0, -.45).cyl(x, y, z, .06, .29, 6, 1.4);
}

// The front door, up its steps behind an iron gate, with the balcony over it.
function entrance(g, r, wall, W, at, x, l, w, floor, sill, head, deck, color, paired) {
  const h = 2.62, rise = w * .16, panel = h - rise - .2, leaves = w > 1.2 ? 2 : 1;
  wall.holes.push(hole(x, floor, w, h, 1));
  trim(g).box(x, floor + h - (rise + .16) / 2, -.12, w, rise + .2, .1);
  for (const s of [-1, 1]) g.box(x + s * (w / 2 - .035), floor + h / 2, -.12, .08, h, .12);
  const p = (w - .14) / leaves;
  for (let i = 0; i < leaves; i++) {
    const X = x - (w - .14) / 2 + (i + .5) * p;
    g.set(color, .42, .05).box(X, floor + panel / 2, -.18, p - .012, panel, .06);
    g.set('#c9cbc4', .35, .1, r() < .3 ? -.15 : 0).box(X, floor + panel * .59, -.145, p - .24, panel * .66, .012);
    g.set(shade(color, .8), .45).box(X, floor + .32, -.145, p - .24, .3, .012);
    iron(g);
    for (const k of [.03, .28, .33, .97]) g.box(X, floor + panel * k, -.055, p - .03, .035, .025);
    const n = Math.round(p / .13);
    for (let j = 0; j <= n; j++) g.bar([X + (j / n - .5) * (p - .05), floor + .05, -.055], [X + (j / n - .5) * (p - .05), floor + panel - .04, -.055], .009, 3, 1, true);
    g.set('#9b8551', .35, .7).sph(X + (leaves > 1 ? (i ? -1 : 1) : 1) * (p / 2 - .07), floor + .98, -.11, .03, 6, 5);
  }
  fan(g, r, x, floor + h, w);
  lantern(g, x, floor + h + .42);

  const dw = Math.min(.92, w - .06), dh = head - deck - .02;
  wall.holes.push(hole(x, deck + .02, dw, dh, 1));
  trim(g).box(x, deck + dh - .1, -.12, dw, .26, .08);
  for (const s of [-1, 1]) g.box(x + s * (dw / 2 - .05), deck + dh / 2, -.12, .11, dh, .1);
  glazed(g, r, x, deck + .02 + (dh - .2) / 2, dw - .16, dh - .22, 1, 1, { z: -.16, frame: '#cbc8bc', blind: .8, cloth: '#d8dcd9' });
  fan(g, r, x, head, dw);
  balcony(g, x, deck, Math.min(l + .1, w + 1.3));

  // Steps fall to the sidewalk. The rise at each house is the model's ground.
  const sw = Math.min(l, w + .5), land = .56, tread = .25;
  const ground = z => W.groundAt(...at(x, z));
  let n = 1;
  while (n < 9 && (floor - ground(land + (n - 1) * tread)) / n > .185) n++;
  const step = (floor - .02 - ground(land + (n - 1) * tread)) / n;
  for (let i = 0; i < n; i++) {
    const z0 = i ? land + (i - 1) * tread : -.02, z1 = land + i * tread, y = floor - .02 - i * step, lo = ground(z1) - .3;
    brick(g, .92).box(x, (y - .05 + lo) / 2, (z0 + z1) / 2, sw, y - .05 - lo, z1 - z0);
    stone(g, 1.02).box(x, y - .025, (z0 + z1) / 2 + .012, sw + .03, .05, z1 - z0 + .02);
  }
  const end = land + (n - 1) * tread;
  if (n > 2) for (const s of [-1, 1]) handrail(g, [x + s * (sw / 2 - .04), floor + .84, land - .06], [x + s * (sw / 2 - .04), floor + .84 - (n - 1) * step, end - .04]);
  if (sw > 1.7) for (const s of [-1, 1]) if (r() < .75) pot(g, r, x + s * (sw / 2 - .2), floor, .2, .17);
}

function leaves(g, r, x, y, z, R, n, tall = 1, bloom = 0) {
  for (let i = 0; i < n; i++) {
    const c = 1 - 1.75 * (i + .5) / n, s = Math.sqrt(1 - c * c), a = i * 2.39996, d = R * (.72 + r() * .34);
    const p = [x + Math.cos(a) * s * d, y + c * d * tall, z + Math.sin(a) * s * d], l = R * .32, t = r() * 6.28, q = r() * 2 - 1;
    const flower = bloom && r() < bloom;
    g.set(flower ? ['#a86a7c', '#c9b9bd', '#8f4560'][(r() * 3) | 0] : shade(FOIL[(r() * 2) | 0], .75 + r() * .6), .95);
    g.tri([p[0] + Math.cos(t) * l, p[1] + q * l * .6, p[2] + Math.sin(t) * l], [p[0] - Math.sin(t) * l, p[1] + l * .7, p[2] + Math.cos(t) * l], [p[0] - Math.cos(t) * l, p[1] - l * .5, p[2] - Math.sin(t) * l]);
  }
}
function pot(g, r, x, y, z, R, big = 0) {
  g.set('#8f5233', .9).cyl(x, y + R * .85, z, R * .72, R * 1.7, 9, 1.3).cyl(x, y + R * 1.62, z, R, R * .24, 9);
  leaves(g, r, x, y + R * (big ? 3 : 2.1), z, R * (big ? 2 : 1.25), big ? 110 : 42, big ? .9 : .7, .25);
}

// One house's front: stone, brick, windows, cornice and parapet.
function front(g, r, W, row, h, i) {
  const base = h.cornice - CORNICE, y = base - row.floor, points = plan(row, h), inside = row.side > 0 ? 1 : -1;
  const bay = points.filter(p => p[0] >= h.a - .001 && p[0] <= h.b + .001);
  points.slice(1).forEach((b, j) => {
    const a = points[j], m = (a[0] + b[0]) / 2, recess = a[1] === row.wall && b[1] === row.wall;
    face(g, place(...a), place(...b), (l, at) => {
      const wall = rect(0, y - row.belt, l, h.top), lo = Math.min(...[0, .5, 1].map(k => W.groundAt(...at(l * k, .15)))) - .35;
      const gaps = [];
      if (recess) {
        if (h.door > Math.min(a[0], b[0]) && h.door < Math.max(a[0], b[0])) {
          const x = (h.door - a[0]) * inside;
          entrance(g, r, wall, W, at, x, l, h.wide, y, 0, base - row.heads[1], base - row.deck, DOORS[row.side > 0 ? 0 : 1][i]);
          const vw = Math.min(1, l - .3), vy = base + .32;                   // the attic's louvered vent
          trim(g).box(x, vy, .02, vw, .46, .07);
          g.set('#6d6a62', .8).box(x, vy, .045, vw - .12, .34, .04);
          trim(g); for (let k = 0; k < 5; k++) g.box(x, vy - .14 + k * .07, .07, vw - .12, .018, .05, .5);
        }
      } else {
        const wide = m > h.a + CANT && m < h.b - CANT, w = wide ? .98 : .82;
        row.sills.forEach((s, k) => sash(g, r, wall, l / 2, base - s, w, s - row.heads[k], { bars: k ? 0 : .42 }));
        const ch = Math.min(.73, y - row.belt - .08 - W.groundAt(...at(l / 2, .2))), by = y - row.belt - .02 - ch;
        if (ch > .28) { gaps.push([l / 2 - w / 2, l / 2 + w / 2, by]); cellar(g, r, l / 2, by, w, ch); }
      }
      brick(g, .98 + r() * .05); solid(g, wall, -.25, .25);
      courses(g, r, l, lo, y - row.belt, gaps);
    });
  });
  stone(g, 1.06); sweep(g, points, [[0, y - row.belt], [.085, y - row.belt], [.085, y - .035], [.02, y]]);
  g.set(CAP, .85, 0, 0, 5); sweep(g, points, [[.04, h.top - .02], [.04, h.top + .06], [-.29, h.top + .06], [-.29, h.top - .02]]);
  const run = bay.slice();
  if (!i) {   // the cornice of the corner house turns along Locust and into the court
    const turn = [[0, row.court], [.35, row.court]];
    if (row.side > 0) run.unshift(...turn.reverse()); else run.push(...turn);
  }
  cornice(g, run, h.cornice);
}

// The end wall on Locust. Windows and belts are [meters from the south, …].
const LOCUST = [
  { windows: [[2.45, 1.04], [5.7, 1.04], [8.75, 1.04]], sills: [33.24, 36.28], heads: [35, 38.2], cellar: [],
    belts: [[0, 1.72, 33.45, 33.8], [1.72, 7, 32.92, 33.23], [7, 10.3, 32.02, 32.32]] },
  { windows: [[1.75, .84], [4.85, .84], [7.97, .84]], sills: [36.16, 39.16], heads: [38, 40.95], cellar: [[4.85, 1], [8.05, 1]],
    belts: [[0, 9.8, 35.04, 35.4]] }
];
function locust(g, r, W, row, q) {
  const h = row.houses[0], [a, b] = [Math.min(row.court, row.wall), Math.max(row.court, row.wall)];
  face(g, place(0, a), place(0, b), (l, at) => {
    // one sheet of brick, whose foot steps with the belts
    const wall = poly([...q.belts.flatMap(([x0, x1, y]) => [[x0, y], [x1, y]]), [l, h.top], [0, h.top]]);
    for (const [x0, x1, y0, y1] of q.belts) {
      for (const [x, w] of q.windows) if (x > x0 && x < x1) q.sills.forEach((s, k) =>
        sash(g, r, wall, x, s, w, q.heads[k] - s, { bars: k || s > 35 ? 0 : .5, sill: s - y1 > .05 }));
      stone(g, 1.06).box((x0 + x1) / 2, (y0 + y1) / 2, .03, x1 - x0, y1 - y0, .11);
      const gaps = [];
      for (const [x, w] of q.cellar) { gaps.push([x - w / 2, x + w / 2, y0 - .75]); cellar(g, r, x, y0 - .75, w, .73); }
      g.push(x0, 0, 0);
      courses(g, r, x1 - x0, Math.min(W.groundAt(...at(x0, .15)), W.groundAt(...at(x1, .15))) - .35, y0, gaps.map(p => [p[0] - x0, p[1] - x0, p[2]]));
      g.pop();
    }
    brick(g); solid(g, wall, -.25, .25);
  });
  g.set(CAP, .85, 0, 0, 5); sweep(g, [[0, a], [0, b]], [[.04, h.top - .02], [.04, h.top + .06], [-.29, h.top + .06], [-.29, h.top - .02]]);
}

function downpipe(g, x, y0, y1, z = .07) {
  g.set('#3b3531', .55, .2).box(x, (y0 + y1) / 2, z, .1, y1 - y0, .08);
  for (let y = y0 + .8; y < y1; y += 1.7) g.box(x, y, z - .01, .17, .05, .09);
}

// The rough wall behind one house, along the court.
function rear(g, r, W, row, h, i) {
  const base = h.cornice - CORNICE, N = row.side > 0, y0 = courtAt(W, (h.p + h.q) / 2, row.court), a = N ? h.q : h.p, b = N ? h.p : h.q;
  face(g, place(a, row.court), place(b, row.court), l => {
    const eave = h.back - .1, wall = rect(0, y0 - 1.4, l, eave), tone = .9 + r() * .18, frame = r() < .7 ? '#aaa697' : '#5b5a53';
    const at = f => N ? l * (1 - f) : l * f;       // from the house's east wall
    const opts = { frame, dark: 1 };
    const cols = N ? [.13, .29, .56, .83] : [.12, .32, .62, .84];
    for (const f of cols) sash(g, r, wall, at(f), base - row.sills[1], .84, row.sills[1] - row.heads[1], opts);
    if (!N) for (const f of cols) sash(g, r, wall, at(f), base - row.sills[0], .84, row.sills[0] - row.heads[0], opts);
    // Use one head height so rounding cannot leave slivers between aligned arches.
    const tall = N ? 2.3 : 1.95, head = y0 + tall, sill = y0 + .72;
    cols.forEach((f, k) => {
      if (k === 1) {
        const w = .98; wall.holes.push(hole(at(f), y0, w, tall, 1)); fan(g, r, at(f), head, w);
        g.set(DOORS[N ? 1 : 0][(i + 3) % 7], .5).box(at(f), y0 + tall / 2, -.17, w, tall, .07);
        g.set('#7d8683', .2, .3).box(at(f), y0 + tall * .62, -.13, w - .36, tall * .44, .012);
      } else sash(g, r, wall, at(f), sill, .84, head - sill, opts);
    });
    brick(g, tone, ROUGH); solid(g, wall, -.25, .25);
    // the roof's dark edge, its gutter, and a pipe at the party wall
    g.set('#2a2826', .6, .2).box(l / 2, h.back - .03, .08, l + .02, .2, .2).box(l / 2, h.back + .03, .19, l + .02, .1, .12);
    if (i) downpipe(g, at(0) + (N ? -.12 : .12), y0, h.back - .1);
    lantern(g, at(.46), y0 + 1.95, .17);
    if (!N && !i) for (const y of [35.4, 38.3]) balcony(g, at(.79), y, 1.7, .62);
  });
}

function roofs(g, r, row) {
  const S = row.side, inner = row.court, at = (u, v, y) => { const [x, z] = place(u, v); return [x, y, z]; };
  row.houses.forEach((h, i) => {
    const y = v => roofAt(row, h, v) - .02;
    g.set(h.roof, .92, 0, 0, 15);
    const strip = (a, b, v0, v1, w0 = v0, w1 = v1) => {
      const q = [at(a, v0, y(v0)), at(b, w0, y(w0)), at(b, w1, y(w1)), at(a, v1, y(v1))];
      // Each sloping side of a bay tapers to a point at the wall.
      if (v0 === v1) q.pop();
      if (w0 === w1) q.splice(2, 1);
      if (S > 0) q.reverse();
      if (q.length === 3) g.tri(...q);
      else g.quad(...q);
    };
    strip(h.p, h.q, inner - S * .1, row.wall);
    strip(h.a, h.a + CANT, row.wall, row.wall, row.wall, row.bow);
    strip(h.a + CANT, h.b - CANT, row.wall, row.bow);
    strip(h.b - CANT, h.b, row.wall, row.bow, row.wall, row.wall);
    // The party wall on the uphill side stands above both roofs.
    if (!i) return;
    const up = row.houses[i - 1], u = h.p, t = .14, n = 6;
    for (let k = 0; k < n; k++) {
      const v0 = inner + S * .05 + (row.wall - S * .3 - inner) * k / n, v1 = inner + S * .05 + (row.wall - S * .3 - inner) * (k + 1) / n;
      const lo = roofAt(row, h, v0) - .3, hi = [v0, v1].map(v => roofAt(row, up, v) + .36);
      brick(g, .9, ROUGH);
      for (const s of [-1, 1]) g.quad(at(u + s * t, v0, lo), at(u + s * t, v1, lo), at(u + s * t, v1, hi[1]), at(u + s * t, v0, hi[0]));
      if (!k) g.quad(at(u - t, v0, lo), at(u + t, v0, lo), at(u + t, v0, hi[0]), at(u - t, v0, hi[0]));
      g.set(CAP, .85, 0, 0, 5).quad(at(u - t - .03, v0, hi[0]), at(u + t + .03, v0, hi[0]), at(u + t + .03, v1, hi[1]), at(u - t - .03, v1, hi[1]));
    }
  });
}

// Boxes that stand on the roofs in the survey: u, v, along, across, height.
const PLANT = [
  [[3.6, 5.3, 1.1, 1, 1.45], [1.7, 5, .8, .8, .85], [12.7, 2.4, 1.2, 1.1, 1.6], [20.9, 1.6, 1.3, 1.1, 1.1], [23.6, 4.6, .9, 1.4, 1.6],
    [28.4, 7, 1, .8, 1.15], [32.4, 2.6, 1.1, 1, .8], [40.4, 1.6, 1.4, 1, 1.3], [46.4, 1, 1.3, 1.5, 1.15]],
  [[5.7, -10.8, 1.2, 1, 1.6], [9.4, -9.6, 1.4, 1.3, 1.35], [18.4, -7.5, 1.1, 1.1, 1.05], [32.2, -7.8, 1.3, 1, 1.35], [37.6, -7.6, 1, 1.1, 1.35],
    [37.6, -9.6, 1, .9, 1.15], [42.6, -9.2, 1.3, .9, 1.2]]
];
const CHIMNEYS = [[[7.1, 6.6, 1.5, 1.7], [7.1, 0, 1, 1], [43.2, 5, .8, 1.9]], [[.25, -9.6, 1.2, 1.15], [27.7, -8, .9, 1.45]]];
function rooftop(g, r, row, k) {
  const turn = Math.atan2(-.41443, -.91008), home = u => row.houses.find(h => u < h.q + .01);
  const local = (u, v, f) => { const [x, z] = place(u, v); g.push(x, roofAt(row, home(u), v), z, 0, turn); f(); g.pop(); };
  for (const [u, v, a, b, h] of PLANT[k]) local(u, v, () => g.roofUnit(() => {
    g.set('#5f5d57', .9).box(0, .06, 0, a * .9, .16, b * .9);
    g.set(shade('#a9aaa4', .85 + r() * .2), .55, .25, 0, 17).box(0, h / 2 + .08, 0, a, h - .16, b);
    g.set('#33352f', .6).cyl(0, h + .01, 0, Math.min(a, b) * .36, .05, 14);
  }));
  for (const [u, v, b, h] of CHIMNEYS[k]) local(u, v, () => {
    brick(g, .8, ROUGH).box(0, h / 2 - .3, 0, .5, h + .6, b);
    g.set(CAP, .9, 0, 0, 5).box(0, h + .04, 0, .6, .08, b + .1);
    for (const s of [-.25, .25]) g.set('#7b4a35', .9).cyl(0, h + .2, s * b, .11, .26, 8, .85);
  });
}

// The fourth house of the south row has a room on its roof and a terrace.
function penthouse(g, r, row) {
  const [u0, u1, v0, v1, y1] = [20.95, 27.55, -10.85, -5.9, 43.8], h = row.houses[3];
  const corners = [[u1, v0], [u0, v0], [u0, v1], [u1, v1]];
  corners.forEach((a, i) => face(g, place(...a), place(...corners[(i + 1) % 4]), l => {
    const y0 = roofAt(row, h, a[1]) - .4, wall = rect(0, y0, l, y1 - .12), f = roofAt(row, h, i === 2 ? v1 : v0);
    if (!(i & 1)) for (const [k, w] of [[.2, 1.6], [.52, 1.8], [.83, 1.5]]) {
      wall.holes.push(hole(l * k, f + .12, w, 2.05, 0));
      glazed(g, r, l * k, f + 1.145, w, 2.05, 2, 1, { z: -.12, frame: '#4a4d4c', blind: .3 });
    }
    g.set('#8b8c86', .85, 0, 0, 5); solid(g, wall, -.2, .2);
    g.set('#56585a', .7).box(l / 2, y1 - .04, .1, l + .4, .16, .4);
  }));
  const p = corners.map(q => { const [x, z] = place(...q); return [x, y1 - .02, z]; });
  g.set('#55585b', .9, 0, 0, 15).quad(...p);
  const line = (a, b) => {
    const A = place(...a), B = place(...b), n = 5, y = roofAt(row, h, a[1]);
    iron(g);
    for (const e of [.5, .78, 1.05]) g.bar([A[0], y + e, A[1]], [B[0], y + e, B[1]], .018, 4, 1, true);
    for (let i = 0; i <= n; i++) { const x = A[0] + (B[0] - A[0]) * i / n, z = A[1] + (B[1] - A[1]) * i / n; g.bar([x, y, z], [x, y + 1.05, z], .02, 4, 1, true); }
  };
  line([21.1, -4.5], [27.4, -4.5]);
}

function west(g, r, W, row) {
  const h = row.houses[6], [a, b] = [Math.min(row.court, row.wall), Math.max(row.court, row.wall)], base = h.cornice - CORNICE, top = h.top - .1;
  face(g, place(48.2, b), place(48.2, a), (l, at) => {
    const wall = rect(0, Math.min(...[0, .3, .6, 1].map(k => W.groundAt(...at(l * k, .2)))) - .4, l, top);
    row.sills.forEach((s, k) => { for (const f of [.24, .74]) sash(g, r, wall, l * f, base - s, .84, s - row.heads[k], { dark: 1 }); });
    brick(g, .95, ROUGH); solid(g, wall, -.25, .25);
  });
  g.set(CAP, .85, 0, 0, 5); sweep(g, [[48.2, b], [48.2, a]], [[.04, top - .02], [.04, top + .06], [-.29, top + .06], [-.29, top - .02]]);
}

function court(g, r, W) {
  const [n, s] = ROWS.map(q => q.court), at = (u, v) => { const [x, z] = place(u, v); return [x, courtAt(W, u, v), z]; };
  g.set('#7a4a3b', .95, 0, 0, 23);
  for (let i = 0; i < 48; i++) for (let j = 0; j < 3; j++) {
    const a = i, b = Math.min(i + 1, 48.1), c = s + (n - s) * j / 3, d = s + (n - s) * (j + 1) / 3;
    g.quad(at(b, c), at(a, c), at(a, d), at(b, d));
  }
  // An iron gate closes the court at Locust, two leaves between two panels.
  const P = v => place(GATE, v), [ax, az] = P(s), [bx, bz] = P(n);
  face(g, [ax, az], [bx, bz], (l, to) => {
    const y = Math.max(W.groundAt(...to(0, .1)), W.groundAt(...to(l, .1))) + .03, c = l * .5, w = .52;
    iron(g);
    for (const e of [.12, 1.18]) g.box(l / 2, y + e, 0, l, .035, .025);
    const k = Math.round(l / .125);
    for (let i = 0; i <= k; i++) {
      const x = l * i / k, h = 1.42;
      g.bar([x, y - .15, 0], [x, y + h, 0], .01, 4, 1, true).bar([x, y + h, 0], [x, y + h + .11, 0], .021, 4, .05, true);
    }
    for (const q of [c - w, c, c + w]) g.box(q, y + .7, 0, .045, 1.52, .045);
    let last;
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, p = [c - Math.cos(a) * w, y + .62 + Math.sin(a) * .3, .015]; if (last) g.bar(last, p, .013, 4, 1, true); last = p; }
    g.box(c, y + .86, .02, .12, .16, .05);
  });
  // Behind it, pots in flower, two clipped conifers and more pots down the court
  const stand = (u, v, f) => { g.push(...at(u, v)); f(); g.pop(); };
  stand(.95, s + .5, () => pot(g, r, 0, 0, 0, .27, 1)); stand(1, n - .5, () => pot(g, r, 0, 0, 0, .27, 1));
  for (const u of [6.4, 7.5]) stand(u, s + .4, () => {
    g.set('#4a4038', .9).cyl(0, .2, 0, .2, .4, 10, 1.15).set('#24351f', 1).cyl(0, 1.25, 0, .27, 1.8, 9, .12);
    for (let k = 0; k < 6; k++) leaves(g, r, 0, .55 + k * .3, 0, .4 - k * .055, 40, .7);
  });
  for (let i = 0; i < 11; i++) stand(9 + i * 3.4 + r(), i & 1 ? s + .38 : n - .38, () => pot(g, r, 0, 0, 0, .16 + r() * .07, r() < .3));

  // The copper canopy on its column, over the corner house's back door
  const [u0, u1, edge, eave, peak] = [1, 2.45, n - .98, 35.1, 35.78], q = (u, v, y) => { const [x, z] = place(u, v); return [x, y, z]; };
  g.set(COPPER, .7, .15, 0, 5);
  const A = q(u0, n, eave), B = q(u0, edge, eave), C = q(u1, edge, eave), D = q(u1, n, eave), E = q(u0 + .4, n, peak), F = q(u1 - .4, n, peak);
  g.tri(A, B, E).quad(B, C, F, E).tri(C, D, F);
  g.set(shade(COPPER, .55), .7).quad(D, C, B, A);
  for (const [a, b] of [[A, B], [B, C], [C, D]]) g.bar(a, b, .032, 4);
  for (const [a, b] of [[B, E], [C, F]]) g.bar(a, b, .02, 4, 1, true);
  stand(u1 - .2, edge + .16, () => {
    const h = eave - at(u1 - .2, edge)[1];
    trim(g, .95).cyl(0, h / 2, 0, .085, h, 14, .88).cyl(0, h - .05, 0, .13, .08, 14).cyl(0, .06, 0, .13, .12, 14);
    brick(g, .9).box(0, .02, 0, .5, .14, .5, 0, Math.atan2(-.41443, -.91008));
  });

  // The corner downpipe leaves the court and runs down the Locust front.
  face(g, place(0, n), place(0, ROWS[0].wall), (l, to) => {
    const y = W.groundAt(...to(.25, .1));
    downpipe(g, .25, y + .02, 35.05); g.set(shade(COPPER, .9), .6, .2).box(.13, 35.08, .06, .36, .12, .16);
  });
  face(g, place(1, n), place(0, n), l => downpipe(g, l - .09, 35.05, ROWS[0].houses[0].back - .1));

  // The court stands above the yard to the west, behind a wall and rail.
  face(g, place(48.1, n), place(48.1, s), (l, to) => {
    const y = courtAt(W, 48, -2.8), lo = W.groundAt(...to(l / 2, .3)) - .4;
    brick(g, .95, ROUGH).box(l / 2, (lo + y + .05) / 2, -.1, l, y + .05 - lo, .3);
    g.set(CAP, .85, 0, 0, 5).box(l / 2, y + .09, -.1, l, .08, .36);
    handrail(g, [0, y + 1.05, -.1], [l, y + 1.05, -.1], 3);
    for (const e of [.45, .75]) g.bar([0, y + e, -.1], [l, y + e, -.1], .012, 4, 1, true);
  });
}

// The walls that stop someone on foot, now that they stand where the survey
// has them. nav.dat still has the mapped outlines, up to 1.5 m away.
export function kendrickWalk(W) {
  const walls = [], add = (a, b, y, h) => walls.push([...place(...a), ...place(...b), y, h]);
  for (const row of ROWS) {
    const line = row.houses.flatMap(h => { const p = plan(row, h); return row.side > 0 ? p : p.reverse(); });
    line.forEach((p, i) => { const q = line[i + 1]; if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) > .01) add(p, q, 28, 13); });
    for (const u of [0, 48.2]) add([u, row.court], [u, row.wall], 28, 13);
    add([0, row.court], [48.2, row.court], 28, 13);
  }
  const [n, s] = ROWS.map(q => q.court);
  add([GATE, s], [GATE, n], W.groundAt(...place(GATE, -2.8)) - .2, 1.7);
  add([48.1, s], [48.1, n], 28, 4.4);
  return [[], walls];
}

// Opaque spans for src/visibility.js: the front, court and end walls of each
// row, up to the lowest roof along the whole row and along its uphill half.
export const solidWalls = () => ROWS.flatMap(row => {
  const low = hs => Math.min(...hs.map(h => h.back)) - .25, { houses: hs, court: c, wall: w } = row, end = hs[6].q;
  const span = (a, b, top) => [...place(...a), ...place(...b), 28, top];
  return [...[w, c].flatMap(v => [span([0, v], [end, v], low(hs)), span([0, v], [hs[2].q, v], low(hs.slice(0, 3)))]),
    span([0, c], [0, w], low(hs.slice(0, 1))), span([end, c], [end, w], low(hs))];
});

export function kendrick(W, add) {
  const g = new Geo(), r = rng(600);
  ROWS.forEach((row, k) => {
    row.houses.forEach((h, i) => { front(g, r, W, row, h, i); rear(g, r, W, row, h, i); });
    locust(g, r, W, row, LOCUST[k]); west(g, r, W, row); roofs(g, r, row); rooftop(g, r, row, k);
  });
  penthouse(g, r, ROWS[1]); court(g, r, W);
  const mesh = add(g, 0, 0, 0);
  mesh.name = 'kendrick_place'; mesh.material = lit();
  mesh.userData.solidWalls = solidWalls();
}
