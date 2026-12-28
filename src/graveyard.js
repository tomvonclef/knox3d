// First Presbyterian Graveyard, the lawn between the church, Clinch Avenue
// and State Street. Two photographs of 2010 place the stones in SEEN and the
// monuments, usually to within a meter. The rest are estimates.
// See references/gay-street.md for the cameras and what is a guess.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { paintSign } from './signs.js';

// The church's frame: u runs in from State Street, v away from Clinch Avenue.
const O = [382, -168.2], U = [.9092, -.4163], TURN = Math.atan2(-U[1], U[0]);
export const place = (u, v) => [O[0] + u * U[0] - v * U[1], O[1] + u * U[1] + v * U[0]];

const STONE = ['#67635a', '#78736a', '#807a6c', '#56544d', '#8a8577'], MARBLE = '#a3a198';
const BRICK = '#80503f', LEDGER = '#565149', GRANITE = '#8a8379', BRONZE = '#232b2b', IRON = '#17181a';

// Upright slabs in the photographs: u, v and height in meters
const SEEN = [
  [.7, -22.1, .35], [.6, -21.3, .53], [2.5, -13.6, .4], [2.2, -12.4, .38], [2.3, -11.3, .32],
  [2.5, -9.8, .34], [3.2, -11.5, 1.22], [2.7, -8.2, .61], [4.4, -16, .25], [4.8, -19, .25],
  [5.2, -13.6, 1.15], [5.1, -11.4, .81], [5.7, -18.2, 1.08], [5.6, -16.4, .47], [5.9, -12.2, .76],
  [7.3, -16.9, .76], [7.4, -15.6, .68], [7, -13.1, .83], [7, -12.1, .25], [8, -19.4, .62],
  [7.8, -19.2, .82], [7.6, -18.9, .66], [7.7, -18.3, .48], [7.5, -17.8, .75], [8.1, -17.4, .32],
  [7.5, -16.9, .77], [8.3, -11.4, .74], [8.1, -9.3, .62], [9.1, -19.3, .3], [9, -18.6, .5],
  [8.8, -15.5, .5], [10.2, -16.2, .47], [10.1, -15.1, .28], [11.3, -23.5, .63], [11.1, -22.3, .67],
  [10.8, -21.7, .48], [11, -20.9, .36], [10.5, -18.8, .72], [10.5, -18.4, .79], [11.2, -17.3, .87],
  [11.3, -15.4, .36], [11.5, -15.3, .35], [11.6, -25.1, .53], [11.7, -25.1, .25], [11.7, -22.8, .27],
  [12, -21.6, .34], [12.4, -20.2, .66], [12.2, -19.4, .54], [12.4, -12.9, .46], [12.8, -25, .29],
  [12.8, -23.4, .51], [12.7, -22.1, .42], [13.1, -16.7, .58], [12.9, -13.8, 1.04], [14, -22.6, .8],
  [13.9, -22.1, .73], [14.3, -16.2, .58], [15.5, -21.6, .25], [14.7, -17.6, .25], [15.4, -17.1, .65],
  [15.3, -16.3, 1.01], [15.2, -15.8, .48], [15.4, -14.2, .52], [16.3, -30.9, .79], [15.8, -24.3, .25],
  [16.4, -23.2, .62], [15.6, -22.4, .26], [16.5, -22.3, .6], [15.8, -21.2, .28], [16.2, -19.2, .6],
  [16, -19, .61], [17.4, -18.8, .3], [18.3, -20.1, .46], [18.4, -9.2, .38], [19.4, -16.1, .28],
  [19.3, -12.8, .6], [19.2, -12.2, .49], [19.2, -11.7, .5], [19.3, -9.9, .46], [19.2, -9.1, .62],
  [19.5, -20.6, .8], [19.7, -13.6, .64], [19.6, -12.9, .59], [19.6, -10.3, .45], [23.7, -28.3, .55]
];

// Obelisks: u, v, height, width of the shaft at its foot
const OBELISKS = [[13.75, -19.6, 2.72, .3], [9.95, -19.5, 2.83, .3], [10.5, -21.95, 1.8, .3]];
// Round-topped stones on a plinth: u, v, height
const PLINTHS = [[13.9, -20.65, 1.19], [13.4, -19.1, .93], [13.3, -18.15, .77], [5.5, -14.45, 1.04]];
// The capped pedestal below the church windows
const PEDESTAL = [11.8, -8.1, 1.54];
// Tombs under a slab, their long side across the hill: u, v, length, width, height, brick
const TOMBS = [[16.4, -16.95, 1.9, .9, .52, 1], [1.25, -16.9, 1.95, .9, .5, 1], [11.2, -18.85, 1.8, .85, .27, 0],
  [18.9, -17.9, 1.8, .85, .25, 0], [8.1, -21.4, 1.8, .85, .3, 0]];
// William and Mary Blount's slabs and the third beside them. Their shape and
// the fence next to them are in a photograph, their place on the lawn is not.
const BLOUNT = [[15.4, -4.3], [15.5, -5.6], [15.3, -6.9]];
// James White's granite block with its bronze tablet, turned to the path. Its place is a guess.
const WHITE = { u: 5.9, v: -8.9, wide: .66, tall: .92, deep: .24 };
// The flagstones laid across the grass: u, v, size
const STEPS = [[4.1, -7.9, .56], [4, -8.6, .48], [4, -9.4, .5], [4.05, -10.2, .5], [4.1, -11, .45],
  [3.95, -11.95, .52], [3.9, -12.9, .42], [3.9, -13.7, .44], [3.85, -14.5, .36]];
// Trunks from the 2016 survey, which the estimated stones keep clear of
const TRUNKS = [[1.9, -21.6], [14.9, -28.7], [27.4, -37.4], [14.1, -15.9]];

const far = (list, u, v, r) => list.every(q => Math.hypot(q[0] - u, q[1] - v) > r);

// Rows for the parts that neither photograph shows, thinner than those that they do
function estimated() {
  const r = rng(1792), out = [];
  const taken = [...SEEN, ...OBELISKS, ...PLINTHS, ...TOMBS];
  for (let u = 1.6; u < 35.5; u += 2.35) {
    for (let v = -44.4; v < (u > 20 ? -20 : -24.5); v += 1.25) {
      const a = u + (r() - .5) * .5, b = v + (r() - .5) * .5, keep = r() < .44, h = .32 + r() * r() * .75;
      if (keep && far(taken, a, b, 1) && far(TRUNKS, a, b, 1.1)) out.push([a, b, h]);
    }
  }
  return out;
}
export const slabs = [...SEEN, ...estimated()];

// Outlines of the tops, from the photographs: scrolled shoulders round an
// arch, a plain curve, a point and clipped corners. w wide and h high.
const arc = (x, y, R, a, b, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = a + (b - a) * i / n;
  return [x + Math.cos(t) * R, y + Math.sin(t) * R];
});
const mirror = right => [...right, ...right.map(([x, y]) => [-x, y]).reverse().filter(([x]) => x < -.001)];
const TOPS = [
  (w, h) => mirror([[w / 2, 0], ...arc(w * .41, h - w * .3, w * .09, 0, Math.PI * .8, 3), ...arc(0, h - w * .27, w * .27, .1, Math.PI / 2, 5)]),
  (w, h) => mirror([[w / 2, 0], ...arc(0, h - w * .725, w * .725, Math.acos(.5 / .725), Math.PI / 2, 5)]),
  (w, h) => mirror([[w / 2, 0], [w / 2, h - w * .5], [w * .36, h - w * .22], [0, h]]),
  (w, h) => mirror([[w / 2, 0], [w / 2, h - w * .16], [w * .36, h]])
];

const stone = (g, c, k = 1) => g.set(shade(c, k), .94, 0, 0, 15);

function slab(g, r, W, u, v, h) {
  const small = h < .4, w = small ? .2 + r() * .12 : Math.min(.62, Math.max(.36, h * (.5 + r() * .16)));
  const pick = r(), top = small ? (pick < .6 ? 1 : 3) : pick < .5 ? 0 : pick < .76 ? 1 : pick < .9 ? 3 : 2;
  const colour = r() < .07 ? MARBLE : STONE[Math.floor(r() * STONE.length)], sunk = .22, lean = h > .9 ? .04 : .11;
  stone(g, colour, .86 + r() * .26);
  g.push(u, W.groundAt(...place(u, v)) - sunk, v, 0, Math.PI / 2 + (r() - .5) * .16, 0);
  g.plate(TOPS[top](w, h + sunk), .065 + r() * .035, .009, 0, 0, 0, (r() - .5) * lean, 0, (r() - .5) * lean * .6);
  g.pop();
}

// Four-sided, w wide at the foot and k times that at the top
const taper = (g, y0, y1, w, k) => g.cyl(0, (y0 + y1) / 2, 0, w / Math.SQRT2, y1 - y0, 4, k, 0, Math.PI / 4);

function obelisk(g, W, [u, v, h, w], i) {
  stone(g, ['#79756a', '#858175', '#767267'][i]);
  g.push(u, W.groundAt(...place(u, v)), v, 0, .04 * (i - 1), 0);
  const y = h * .13, die = h * .33;
  g.box(0, y / 2 - .15, 0, w * 2.35, y + .3, w * 2.35).box(0, y + .035, 0, w * 1.85, .07, w * 1.85);
  taper(g, y + .07, die, w * 1.5, .92);
  g.box(0, die + .03, 0, w * 1.65, .06, w * 1.65).box(0, die + .085, 0, w * 1.35, .05, w * 1.35);
  taper(g, die + .11, h - w * .42, w, .66);
  taper(g, h - w * .42, h, w * .66, .02);
  g.pop();
}

function plinth(g, W, [u, v, h], i) {
  g.push(u, W.groundAt(...place(u, v)), v, 0, .05 * (i % 3 - 1), 0);
  stone(g, STONE[(i + 1) % 5]).box(0, -.05, 0, .42, .42, .64).box(0, .2, 0, .32, .08, .54);
  g.push(0, .22, 0, 0, Math.PI / 2, 0).plate(TOPS[1](.4, h - .22), .2, .018).pop();
  g.pop();
}

function pedestal(g, W, [u, v, h]) {
  g.push(u, W.groundAt(...place(u, v)), v);
  stone(g, '#8b877b').box(0, 0, 0, .98, .44, .98).box(0, .27, 0, .82, .1, .82);
  taper(g, .32, h - .26, .68, .9);
  g.box(0, h - .21, 0, .74, .1, .74).box(0, h - .1, 0, .92, .12, .92);
  taper(g, h - .04, h, .84, .8);
  g.pop();
}

function tomb(g, W, [u, v, long, wide, h, brick], colour = LEDGER) {
  // level over ground that falls away along it
  const y = Math.max(...[-1, 1].map(e => W.groundAt(...place(u + e * long * .4, v)))) + h;
  if (brick) g.set(BRICK, .95, 0, 0, 16); else stone(g, '#706c62');
  g.box(u, y - .09 - (h + .35) / 2, v, long - .16, h + .35, wide - .16);
  stone(g, colour).box(u, y - .075, v, long - .06, .05, wide - .06).box(u, y - .03, v, long, .06, wide);
}

const RAIL = -2.95, FENCE = 22.4; // the ramp's railing below the church wall, and the fence by the hall
function railing(g, W, a, b, high, gap, post) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.4);
  const at = (s, up) => {
    const u = a[0] + (b[0] - a[0]) * s, v = a[1] + (b[1] - a[1]) * s;
    return [u, W.groundAt(...place(u, v)) + up, v];
  };
  g.set(IRON, .5, .4);
  for (let i = 0; i <= n; i++) g.bar(at(i / n, -.4), at(i / n, high + .06), post, 6);
  for (let i = 0; i < n; i++) for (const y of [.12, high]) g.bar(at(i / n, y), at((i + 1) / n, y), .018, 4);
  if (gap) for (let i = 1; i < l / gap; i++) g.bar(at(i * gap / l, .06), at(i * gap / l, high + .09), .008, 4, 1, true);
}

export function stones(g, W) {
  const r = rng(1819);
  g.push(O[0], 0, O[1], 0, TURN);
  for (const [u, v, h] of slabs) slab(g, r, W, u, v, h);
  OBELISKS.forEach((q, i) => obelisk(g, W, q, i));
  PLINTHS.forEach((q, i) => plinth(g, W, q, i));
  pedestal(g, W, PEDESTAL);
  for (const q of TOMBS) tomb(g, W, q);
  for (const [u, v] of BLOUNT) tomb(g, W, [u, v, 1.95, .95, .2, 0], '#453f3a');
  stone(g, '#625f59');
  for (const [u, v, s] of STEPS) g.box(u, W.groundAt(...place(u, v)) - .02, v, s * 1.1, .07, s * .9, 0, (r() - .5) * .5, 0);
  const { u, v, wide, tall, deep } = WHITE, y = W.groundAt(...place(u, v));
  stone(g, GRANITE).box(u, y + tall / 2 - .1, v, deep, tall + .2, wide);
  g.set(BRONZE, .45, .6).box(u - deep / 2 - .008, y + tall * .56, v, .03, tall * .72, wide * .8);
  railing(g, W, [4.2, RAIL], [18.4, RAIL], 1.06, 0, .025);
  railing(g, W, [FENCE, -18.6], [FENCE, -8.2], 1, .13, .035);
  g.pop();
  return g;
}

// The first lines of the tablet, as photographed. The rest is too small to read.
function tablet(W) {
  const { u, v, wide, tall, deep } = WHITE;
  const material = paintSign(420, 524, '#1f2626', p => {
    p.strokeStyle = '#53685f'; p.lineWidth = 9; p.strokeRect(12, 12, 396, 500);
    p.fillStyle = '#8d958c'; p.font = '600 27px Georgia, serif';
    p.fillText('IN MEMORIAM', 210, 92, 300);
    p.font = '700 40px Georgia, serif'; p.fillText('JAMES WHITE', 210, 140, 320);
    p.font = '600 25px Georgia, serif'; p.fillText('FOUNDER OF KNOXVILLE', 210, 186, 330);
    p.globalAlpha = .45;
    for (let i = 0; i < 7; i++) { const w = [290, 320, 250, 300, 310, 230, 260][i]; p.fillRect(210 - w / 2, 214 + i * 21, w, 7); }
    p.beginPath(); p.arc(210, 394, 24, 0, 7); p.fill();
    for (let i = 0; i < 4; i++) { const w = [120, 190, 170, 230][i]; p.fillRect(210 - w / 2, 432 + i * 17, w, 6); }
  }, 0);
  const face = new T.Mesh(new T.PlaneGeometry(wide * .78, tall * .7), material);
  const [x, z] = place(u - deep / 2 - .026, v);
  face.position.set(x, W.groundAt(...place(u, v)) + tall * .56, z);
  face.rotation.y = TURN - Math.PI / 2;
  return face;
}

export function graveyard(W, add) {
  const mesh = add(stones(new Geo(), W), 0, 0, 0);
  mesh.name = 'first_presbyterian_graveyard';
  mesh.material = lit();
  mesh.add(tablet(W));
}

// What stops a walker: the monuments, the slabs over knee height and the two railings
export function graveyardWalk(W) {
  const out = [];
  const line = (a, b, h) => {
    const p = place(...a), q = place(...b), y = Math.min(W.groundAt(...p), W.groundAt(...q));
    out.push([...p, ...q, y, h + Math.abs(W.groundAt(...p) - W.groundAt(...q))]);
  };
  const block = (u, v, a, b, h) => {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [u + i * a / 2, v + j * b / 2]);
    c.forEach((p, i) => line(p, c[(i + 1) % 4], h));
  };
  for (const [u, v, h] of slabs) if (h > .5) line([u, v - .24], [u, v + .24], h);
  for (const [u, v, h, w] of OBELISKS) block(u, v, w * 2.35, w * 2.35, h);
  for (const [u, v, h] of PLINTHS) block(u, v, .42, .64, h);
  block(PEDESTAL[0], PEDESTAL[1], .98, .98, PEDESTAL[2]);
  for (const [u, v, l, w, h] of TOMBS) block(u, v, l, w, h);
  block(WHITE.u, WHITE.v, WHITE.deep, WHITE.wide, WHITE.tall);
  line([4.2, RAIL], [18.4, RAIL], 1.06);
  line([FENCE, -18.6], [FENCE, -8.2], 1);
  return out;
}
