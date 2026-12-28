// The Medical Arts Building at 603 Main Street West, ten Gothic Revival
// stories of 1931, and its low wing along Locust Street. Walls, roofs and
// parapets are measured on the 2016 survey. The fronts follow three
// photographs of 2025 and four of 2010 and 2011.
// See references/main-street.md for what is measured and what is a guess.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { paintSign } from './signs.js';

// u runs out from Locust Street's wall, v from the tower's north wall toward Main Street
const O = [67, 207.3], U = [.9092, -.4163];
export const place = (u, v) => [O[0] + u * U[0] - v * U[1], O[1] + u * U[1] + v * U[0]];
const EAST = .12, SOUTH = 32.75, NORTH = .6, WEST = -21.8, INNER = -13, STEP = 18, WING = -29.1;

const STONE = '#a0978a', PALE = '#a8a296', CARVED = '#9b9180', MARBLE = '#6d5f66', GREEN = '#2f504e';
const FRAME = '#c9c4b5', GLASS = ['#29313d', '#323c49', '#3b4551', '#242b33'], SHOP = '#1a2526', PRISM = '#7d8b86', PAINTED = '#b8b4a5', BRASS = '#7b6238', ROOF = '#b7b5ad';

// Heights in meters above the river. FLOORS are the heads of the eight rows of windows over the band.
const BAND = [39.96, 41.2], FLOORS = Array.from({ length: 8 }, (_, i) => 42.95 + 3 * i), TALL = 1.67;
const CREST = 68.05, SHOULDER = 65.9, ROOFTOP = 66.35, MEZZANINE = [38.19, 39.75], SILL = 33.2, SHOPTOP = 37.02;

// Each front: its ends as read from the street, its bays, the plain wall at each end, how far the entrance stands below the
// one on Main Street, and its shops as [first bay, last bay, width]. Bays count from the left.
export const FRONTS = [
  { a: [WEST, SOUTH], b: [EAST, SOUTH], bays: 6, margin: .7, tower: true, door: 3, drop: 0,
    shops: [[0, 1, 5.7], [4, 5, 5.7]], blank: [[2, 1], [3, 0]] },
  { a: [EAST, SOUTH], b: [EAST, NORTH], bays: 10, margin: .35, tower: true, door: 5, drop: .9,
    shops: [[0, 0, 2.2], [1, 2, 5.1], [3, 3, 1.75], [6, 7, 5.3], [8, 9, 5.3]], blank: [] },
  { a: [EAST, NORTH], b: [EAST, WING], bays: 10, margin: 0, tower: false, arch: 7,
    shops: [[0, 1, 5.2], [2, 3, 5.2], [4, 5, 5.2], [8, 9, 5]], blank: [] }
];
const PAIR = .64, WINDOW = .92, HALF = PAIR + WINDOW / 2;

const stone = (g, k = 1) => g.set(shade(STONE, k), .88);
const pale = (g, k = 1) => g.set(shade(PALE, k), .86);
const carved = (g, k = 1) => g.set(shade(CARVED, k), .86, 0, 0, 0);
const box = (g, x0, x1, y0, y1, z0, z1) => g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);

// The pointed opening of the entrances: a low arch from two curves a side
function pointed(x, y, w, spring, crown, n = 7) {
  const p = [[x - w / 2, y], [x + w / 2, y]];
  for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
    const t = s > 0 ? i / n : 1 - i / n, a = t * Math.PI / 2;
    if (s < 0 && !i) continue;
    p.push([x + s * w / 2 * Math.cos(a) ** .82, spring + (crown - spring) * (.82 * Math.sin(a) + .18 * t)]);
  }
  return p;
}
const path = points => new T.Path(points.map(p => new T.Vector2(...p)));
const shape = points => new T.Shape(points.map(p => new T.Vector2(...p)));

// A tapering finial
const spike = (g, x, y, z, w, h) => g.cyl(x, y + h / 2, z, w * .7, h, 4, .05, 0, Math.PI / 4);
// A little carved stop under a shaft
const stop = (g, x, y, z, w) => g.box(x, y, z, w * 1.5, .1, w * 1.4).box(x, y - .12, z, w * 1.15, .14, w).box(x, y - .24, z - .02, w * .6, .1, w * .6);

// Dressed blocks a finger proud of the wall, so that its darker face shows as
// thin joints. free: the stretches of a course to fill, from its height.
function courses(g, r, paint, y0, y1, high, long, free) {
  const n = Math.round((y1 - y0) / high), h = (y1 - y0) / n, z = .014, j = .007;
  for (let i = 0; i < n; i++) for (const [a, b] of free(y0 + i * h, y0 + (i + 1) * h)) {
    const m = Math.max(1, Math.round((b - a) / long)), w = (b - a) / m, shift = m > 1 && i % 2 ? w / 2 : 0;
    for (let k = 0; k <= m; k++) {
      const p = Math.max(a, a + k * w - shift), q = Math.min(b, a + (k + 1) * w - shift);
      if (q - p < .06) continue;
      paint(g, .95 + r() * .12);
      g.quad([p + j, y0 + i * h + j, z], [q - j, y0 + i * h + j, z], [q - j, y0 + (i + 1) * h - j, z], [p + j, y0 + (i + 1) * h - j, z]);
    }
  }
}

// A sash window set back z from the wall: thin bars over one sheet of glass
function sash(g, r, x, y, w, h, nx, ny, { z = -.24, blind = .14, frame = FRAME, lit = .22, glass } = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2, on = r() < lit ? -.2 : 0;
  const flat = (a, b, c, d, Z) => g.quad([a, c, Z], [b, c, Z], [b, d, Z], [a, d, Z]);
  g.set(on ? '#544a3c' : glass || GLASS[Math.floor(r() * GLASS.length)], .1 + r() * .08, .45, on); flat(x0, x1, y0, y1, z);
  if (r() < blind) { g.set('#8f8b80', .9, 0, on * .4); flat(x0, x1, y1 - h * (.2 + r() * .4), y1, z + .02); }
  g.set(frame, .6);
  for (const [a, b, c, d] of [[x0, x0 + .05, y0, y1], [x1 - .05, x1, y0, y1], [x0, x1, y0, y0 + .06], [x0, x1, y1 - .05, y1]]) flat(a, b, c, d, z + .05);
  for (let i = 1; i < nx; i++) flat(x0 + w * i / nx - .014, x0 + w * i / nx + .014, y0, y1, z + .04);
  for (let j = 1; j < ny; j++) { const Y = y0 + h * j / ny, t = j * 2 === ny ? .028 : .014; flat(x0, x1, Y - t, Y + t, z + .045); }
}

function shop(g, r, x, w, sill, door) {
  const n = w > 3 ? 3 : 1, top = SHOPTOP, transom = 36.44, light = 35.81, z = -.22;
  g.set(MARBLE, .55, 0, 0, 15); box(g, x - w / 2, x + w / 2, 29.5, sill - .02, -.3, .045);
  g.set(SHOP, .5, .25);
  box(g, x - w / 2, x + w / 2, transom, top, z - .06, .05);
  box(g, x - w / 2, x + w / 2, top - .06, top + .05, z, .12);
  for (let i = 0; i <= n; i++) {
    const X = x - w / 2 + .06 + (w - .12) * i / n;
    box(g, X - .06, X + .06, sill, top, z - .06, .06);
    spike(g, X, top + .02, .02, .13, .42);
  }
  box(g, x - w / 2, x + w / 2, light - .05, light + .05, z - .04, .03);
  box(g, x - w / 2, x + w / 2, sill - .02, sill + .08, z - .04, .04);
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + .12 + (w - .12) * i / n, b = x - w / 2 + (w - .12) * (i + 1) / n, c = (a + b) / 2;
    // ribbed prism glass over the panes
    g.set(PRISM, .35, .1);
    box(g, a, b, light + .05, transom, z - .06, z - .02);
    g.set(shade(PRISM, .72), .4, .1);
    for (let k = 1; k < (b - a) / .15; k++) box(g, a + k * .15 - .012, a + k * .15 + .012, light + .06, transom, z - .02, z);
    sash(g, r, c, (sill + light) / 2, b - a, light - sill - .1, 1, 1, { z, frame: SHOP, blind: 0, lit: .4 });
    if (door && i === 1) {
      g.set('#b7b9b4', .4, .5);
      for (const X of [c - .5, c + .5]) box(g, X - .04, X + .04, sill, sill + 2.1, z + .01, z + .06);
      box(g, c - .54, c + .54, sill + 2.06, sill + 2.14, z + .01, z + .06);
      box(g, c + .3, c + .34, sill + .9, sill + 1.2, z + .06, z + .1);
    }
  }
}

// The carved entrance: a porch behind a pointed arch, between shafts with pinnacles
function entrance(g, r, x, y0, drop) {
  const d = v => v - drop, crown = d(36.76), spring = d(35.4), W = 2.17;
  carved(g);
  for (const s of [-1, 1]) {
    for (const [o, w, top, z] of [[1.27, .2, 38.0, .3], [1.98, .18, 37.15, .2]]) {
      const X = x + s * o;
      box(g, X - w / 2, X + w / 2, y0 - .2, d(top), -.05, z);
      box(g, X - w / 2 - .05, X + w / 2 + .05, d(top), d(top) + .08, -.05, z + .05);
      spike(g, X, d(top) + .08, z - .1, w * 1.1, .55);
      box(g, X - .1, X + .1, d(top) + .42, d(top) + .47, z - .2, z);
    }
    // the web that sweeps up from the outer shaft to the inner
    const a = x + s * 1.89, b = x + s * 1.37, web = [[a, d(36.7)]];
    for (let i = 0; i <= 6; i++) web.push([a + (b - a) * Math.sin(i / 6 * Math.PI / 2), d(37.75) - .75 * Math.cos(i / 6 * Math.PI / 2)]);
    web.push([b, d(36.7)]);
    solid(g, shape(web), 0, .13);
    // moulded brackets on the jambs
    box(g, x + s * 1.65 - .28, x + s * 1.65 + .28, d(34.95), d(35.1), 0, .16);
    box(g, x + s * 1.65 - .2, x + s * 1.65 + .2, d(34.7), d(34.95), 0, .1);
  }
  // the panel over the arch with its label, then two bands that follow the arch
  const lintel = shape([[x - 1.17, spring], [x + 1.17, spring], [x + 1.17, d(38)], [x - 1.17, d(38)]]);
  lintel.holes.push(path(pointed(x, spring + .001, W, spring + .05, crown)));
  solid(g, lintel, 0, .1);
  box(g, x - 1.25, x + 1.25, d(38), d(38.13), 0, .24);
  for (let i = -2; i <= 2; i++) box(g, x + i * .5 - .05, x + i * .5 + .05, d(38.13), d(38.25), 0, .16);
  for (const [k, R, z] of [[0, .06, .16], [.3, .05, .13]]) {
    g.hose(pointed(x, spring, W + .1 + k * 1.1, spring, crown + .06 + k, 6).slice(1).map(([X, Y]) => [X, Y, z]), R, 26, 5);
  }
  // the drops along the arch
  for (let i = 1; i < 8; i++) {
    const t = i / 8 * Math.PI, X = x + Math.cos(t) * W * .47, q = pointed(x, spring, W, spring, crown, 16).slice(1);
    const Y = q.reduce((m, p) => Math.abs(p[0] - X) < Math.abs(m[0] - X) ? p : m)[1];
    box(g, X - .045, X + .045, Y - .24, Y + .02, -.1, .08);
  }
  // the porch: side walls, vault, tiled floor, and bronze doors under a traceried light
  const back = -1.35;
  stone(g, .8);
  box(g, x - W / 2 - .1, x - W / 2, y0, crown, back, -.02); box(g, x + W / 2, x + W / 2 + .1, y0, crown, back, -.02);
  box(g, x - W / 2, x + W / 2, crown, crown + .1, back, -.02);
  g.set('#8d6a58', .8); box(g, x - W / 2, x + W / 2, y0 - .2, y0 + .06, back, .05);
  g.set('#1b2223', .3, .3); box(g, x - W / 2, x + W / 2, y0, crown, back - .1, back);
  g.set(BRASS, .45, .55);
  const head = y0 + 2.35;
  for (const X of [-.84, 0, .84]) box(g, x + X - .07, x + X + .07, y0, head, back, back + .09);
  for (const Y of [y0 + .03, y0 + .55, head - .08]) box(g, x - .84, x + .84, Y, Y + .13, back, back + .08);
  for (const X of [-.55, 0, .55]) box(g, x + X - .035, x + X + .035, head, crown - .1, back, back + .07);
  box(g, x - W / 2, x + W / 2, head, head + .12, back, back + .1);
  g.set('#e8c98a', .5, 0, -.8).box(x, crown - .75, -.75, .2, .32, .2);
  g.set(BRASS, .45, .5).bar([x, crown, -.75], [x, crown - .55, -.75], .012, 4);
}

// The arch near the end of the wing, closed by a carved panel over a door
function blindArch(g, r, x, w, y0) {
  const crown = 36.9, spring = 35.2;
  carved(g, .97); solid(g, shape(pointed(x, spring - 1.35, w, spring, crown)), -.3, .06);
  carved(g); g.hose(pointed(x, y0 - .1, w + .1, spring, crown + .06, 7).slice(1).map(([X, Y]) => [X, Y, .03]), .09, 30, 5);
  for (const X of [-.5, 0, .5]) box(g, x + X * w * .5 - .04, x + X * w * .5 + .04, spring - 1.2, spring + .9, -.24, -.16);
  box(g, x - w * .3, x + w * .3, spring - .6, spring - .1, -.24, -.12);
  sash(g, r, x, (y0 + spring - 1.35) / 2, w - .1, spring - 1.35 - y0, 3, 2, { z: -.2, blind: 0 });
}

// Interlaced lancets between two rails, on the band and the parapets
function tracery(g, x0, x1, y0, y1, z, n) {
  const w = (x1 - x0) / n, h = y1 - y0;
  for (let i = 0; i <= n; i++) if (i % 1 === 0) g.box(x0 + i * w, y0 + h * .3, z, .035, h * .6, .06);
  for (let i = 0; i < n; i++) for (const s of [0, 1]) {
    let last = null;
    for (let k = 0; k <= 3; k++) {
      const t = k / 3, p = [x0 + (i + (s ? 1 - t * .5 : t * .5)) * w, y0 + h * (.58 + .38 * Math.sin(t * Math.PI / 2)), z];
      if (last) g.bar(last, p, .026, 4, 1, true);
      last = p;
    }
  }
}

function front(g, r, W, f) {
  const A = place(...f.a), B = place(...f.b);
  face(g, A, B, (L, at) => {
    const n = f.bays, P = (L - 2 * f.margin) / n, edge = i => f.margin + i * P, mid = i => edge(i + .5);
    const ground = x => W.groundAt(...at(x, .6)), low = 29.5;
    const wall = rect(0, low, L, BAND[0]), gaps = [], open = [];
    const cut = (x, w, top) => { gaps.push([x - w / 2, x + w / 2]); open.push([x - w / 2, x + w / 2, low, top]); };

    for (let i = 0; i < n; i++) for (const s of [0, 1]) {
      if (f.blank.some(([b, e]) => b === i && e === s)) continue;
      const x = mid(i) + (s ? 1 : -1) * Math.min(.78, P * .235), w = Math.min(.86, P * .28), h = MEZZANINE[1] - MEZZANINE[0];
      wall.holes.push(hole(x, MEZZANINE[0], w, h, 0));
      open.push([x - w / 2, x + w / 2, MEZZANINE[0] - .1, MEZZANINE[1]]);
      sash(g, r, x, MEZZANINE[0] + h / 2, w, h, 1, 4, { z: -.2 });
      stone(g, 1.04); box(g, x - w / 2 - .12, x + w / 2 + .12, MEZZANINE[0] - .11, MEZZANINE[0], -.02, .07);
    }
    f.shops.forEach(([p, q, w], k) => {
      const x = (mid(p) + mid(q)) / 2, sill = Math.min(SILL, Math.min(ground(x - w / 2), ground(x + w / 2)) + .5);
      wall.holes.push(hole(x, sill, w, SHOPTOP - sill, 0)); cut(x, w, SHOPTOP);
      shop(g, r, x, w, sill, f.tower ? w > 5.2 : k !== 1);
    });
    if (f.door) {
      const x = f.tower && f.bays === 6 ? L / 2 : edge(f.door), y = ground(x) + .02;
      wall.holes.push(path(pointed(x, y, 2.17, 35.4 - f.drop, 36.76 - f.drop))); cut(x, 2.17, 36.76 - f.drop);
      entrance(g, r, x, y, f.drop);
    }
    if (f.arch) {
      const x = edge(f.arch), w = 2.3, y = ground(x);
      wall.holes.push(path(pointed(x, y, w, 35.2, 36.9))); cut(x, w, 36.9); blindArch(g, r, x, w, y);
    }
    stone(g, .8); solid(g, wall, -.5, .5);
    courses(g, r, stone, 31.5, BAND[0], .47, .95, (y0, y1) => {
      const busy = open.filter(o => o[2] < y1 - .02 && o[3] > y0 + .02).sort((p, q) => p[0] - q[0]), out = [];
      let x = 0;
      for (const o of busy) { if (o[0] - x > .1) out.push([x, o[0]]); x = Math.max(x, o[1]); }
      if (L - x > .1) out.push([x, L]);
      return out;
    });
    // the marble base between the openings
    gaps.sort((p, q) => p[0] - q[0]);
    let x0 = 0;
    for (const [a, b] of [...gaps, [L, L]]) {
      const steps = Math.max(1, Math.round((a - x0) / 1.6));
      g.set(MARBLE, .55, 0, 0, 15);
      if (a - x0 > .05) for (let i = 0; i < steps; i++) {
        const p = x0 + (a - x0) * i / steps, q = x0 + (a - x0) * (i + 1) / steps;
        box(g, p, q, low, Math.min(SILL - .04, ground((p + q) / 2) + .85), -.02, .045);
      }
      x0 = b;
    }
    // the carved band, with a finial and a stop at every half bay
    carved(g);
    box(g, -.0, L, BAND[0], BAND[0] + .13, -.3, .2); box(g, 0, L, BAND[1] - .13, BAND[1], -.3, .2);
    carved(g, .84); box(g, 0, L, BAND[0] + .1, BAND[1] - .1, -.3, .06);
    carved(g);
    for (let k = 0; k <= 2 * n; k++) {
      const x = Math.min(L - .1, Math.max(.1, edge(k / 2))), whole = k % 2 === 0 && k !== 2 * f.door;
      box(g, x - .085, x + .085, whole ? 37.75 : 39.6, BAND[1] + .16, .02, .27);
      spike(g, x, BAND[1] + .16, .15, .16, .4); stop(g, x, whole ? 37.72 : 39.56, .13, .17);
      if (k < 2 * n) tracery(g, edge(k / 2) + .1, edge((k + 1) / 2) - .1, BAND[0] + .14, BAND[1] - .13, .1, 3);
    }
    if (!f.tower) { stone(g, .9); box(g, 0, L, BAND[1] - .3, BAND[1] + .02, -.35, .05); return; }

    // the shaft: piers, and strips of windows and green panels set back between them
    const top = 65.15;
    for (let i = 0; i <= n; i++) {
      const p = i ? mid(i - 1) + HALF : 0, q = i < n ? mid(i) - HALF : L, foot = i === 0 || i === n ? 59.1 : 61.45;
      pale(g, .8); box(g, p, q, BAND[1] - .1, top, -.5, 0);
      courses(g, r, pale, BAND[1], foot, .335, .62, () => [[p, q]]);
      pale(g, 1.02); for (const x of [p, q]) if (x > .1 && x < L - .1) box(g, x - .05, x + .05, BAND[1], top, -.34, -.12);
    }
    for (let i = 0; i < n; i++) {
      const c = mid(i), end = i === 0 || i === n - 1;
      pale(g, .8); box(g, c - HALF, c + HALF, BAND[1] - .1, (end ? SHOULDER : CREST) - .12, -.5, -.36);
      pale(g, 1.03); box(g, c - .15, c + .15, BAND[1], end ? SHOULDER : CREST, -.4, -.03);
      box(g, c - .07, c + .07, BAND[1], end ? SHOULDER + .1 : CREST + .15, -.4, .04);
      for (const s of [-1, 1]) {
        const x = c + s * PAIR;
        FLOORS.forEach((head, k) => {
          sash(g, r, x, head - TALL / 2, WINDOW, TALL, 2, 4);
          pale(g, 1.03); box(g, x - WINDOW / 2, x + WINDOW / 2, head - TALL - .07, head - TALL, -.36, -.14);
          if (k === 7) return;
          g.set(shade(GREEN, .92 + r() * .16), .5, .2);
          box(g, x - WINDOW / 2, x + WINDOW / 2, head, head + 3 - TALL - .07, -.36, -.25);
          g.set(shade(GREEN, .78), .5, .2);
          box(g, x - WINDOW / 2 + .09, x + WINDOW / 2 - .09, head + .14, head + 3 - TALL - .2, -.26, -.235);
        });
        // over the top windows: a blind arch and a carved panel, lower at the two end bays
        const a = x - WINDOW / 2, b = x + WINDOW / 2, y0 = FLOORS[7];
        pale(g, .98); box(g, a, b, y0, end ? 64.6 : top, -.36, -.2);
        if (!end) { pale(g, .9); g.hose(Array.from({ length: 7 }, (_, j) => [x + Math.cos(j / 6 * Math.PI) * .4, y0 + .12 + Math.sin(j / 6 * Math.PI) * .72, -.19]), .04, 8, 4); }
        const lo = end ? 64.6 : top, hi = end ? SHOULDER : CREST;
        pale(g, .84); box(g, a, b, lo, hi - .1, -.42, -.2);
        pale(g, 1.02); box(g, a, b, lo - .06, lo + .1, -.42, -.06); box(g, a, b, hi - .16, hi, -.46, -.04);
        tracery(g, a + .03, b - .03, lo + .1, hi - .16, -.17, 4);
      }
    }
    // clustered shafts on the piers, tall between the end bays, with a sweep down to the corners
    for (let i = 0; i <= n; i++) {
      const p = i ? mid(i - 1) + HALF : 0, q = i < n ? mid(i) - HALF : L, x = (p + q) / 2, corner = i === 0 || i === n;
      const hi = corner ? SHOULDER + .15 : CREST + .4, foot = corner ? 59.1 : 61.45;
      pale(g, .97); box(g, p, q, top - .02, corner ? SHOULDER : CREST - .1, -.5, 0);
      pale(g, 1.04);
      for (const [o, w, z, dy] of [[-.27, .13, .1, -.16], [0, .2, .2, 0], [.27, .13, .1, -.16]]) {
        const X = x + o * Math.min(1, (q - p) / .8);
        box(g, X - w / 2, X + w / 2, foot, hi + dy, -.3, z); g.box(X, hi + dy + .03, (z - .3) / 2, w * .8, .08, z + .24);
      }
      carved(g); stop(g, x, foot - .02, .1, .3);
      if (i === 1 || i === n - 1) {
        const s = i === 1 ? -1 : 1, a = i === 1 ? p : q, b = mid(i === 1 ? 0 : n - 1) + s * .1, sweep = [[a, SHOULDER - .2]];
        for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI / 2; sweep.push([b + (a - b) * Math.sin(t) ** 1.15, SHOULDER + (CREST - .15 - SHOULDER) * (1 - Math.cos(t))]); }
        pale(g, 1.02); solid(g, shape(s < 0 ? sweep : [...sweep].reverse()), -.44, .4);
      }
    }
  });
}

// The two walls away from the streets: painted brick with plain windows, and stone returns at the corners
const ROWS = [...FLOORS];
function rear(g, r, a, b, columns, { quoins = [], rows = ROWS, foot = 40.3, top = 66.9 } = {}) {
  face(g, place(...a), place(...b), L => {
    const s = rect(0, foot, L, top);
    for (const x of columns) for (const head of rows) {
      s.holes.push(hole(x, head - TALL, 1.02, TALL, 0));
      sash(g, r, x, head - TALL / 2, 1.02, TALL, 2, 4, { z: -.2 });
      g.set('#a8a498', .9); box(g, x - .58, x + .58, head - TALL - .09, head - TALL, -.2, .05);
    }
    g.set(PAINTED, .95, 0, 0, 16); solid(g, s, -.4, .4);
    pale(g, .95); box(g, 0, L, top - .05, top + .1, -.45, .06);
    for (const e of quoins) for (let i = 0, y = foot; y < top - .3; i++, y += .62) {
      const w = i % 2 ? 1.15 : .8;
      box(g, e ? L - w : 0, e ? L : w, y, Math.min(top, y + .6), -.02, .035);
    }
  });
}

export function building(g, W) {
  const r = rng(603);
  for (const f of FRONTS) front(g, r, W, f);
  rear(g, r, [EAST - .1, NORTH], [INNER, NORTH], [2.1, 4.35, 6.6, 8.85, 11.2], { quoins: [0] });
  rear(g, r, [INNER, NORTH], [INNER, STEP], [3, 7, 11, 15]);
  rear(g, r, [INNER, STEP], [WEST, STEP], [2.6, 6.2], { foot: 30, rows: [...ROWS, 39.6, 36.3] });
  rear(g, r, [WEST, STEP], [WEST, SOUTH], [2.1, 5.9, 7.1, 8.3, 9.5, 12.5], { quoins: [1], foot: 30, rows: [...ROWS, 39.6, 36.3] });
  // roofs, the penthouse and its tank room
  const flat = (u0, u1, v0, v1, y, c = ROOF) => { const q = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]].map(p => { const [x, z] = place(...p); return [x, y, z]; }); g.set(c, .92, 0, 0, 15).quad(...q); };
  flat(INNER + .3, EAST - .3, NORTH + .3, STEP + .1, ROOFTOP); flat(WEST + .3, EAST - .3, STEP + .1, SOUTH - .3, ROOFTOP);
  const room = (u0, u1, v0, v1, y0, y1, c) => {
    const [x, z] = place((u0 + u1) / 2, (v0 + v1) / 2);
    g.push(x, 0, z, 0, Math.atan2(-U[1], U[0])); g.set(c, .95, 0, 0, 16).box(0, (y0 + y1) / 2, 0, u1 - u0, y1 - y0, v1 - v0);
    g.set('#8d897e', .9, 0, 0, 15).box(0, y1 + .04, 0, u1 - u0 + .16, .1, v1 - v0 + .16); g.pop();
  };
  room(-15.4, -7.6, 19.2, 30, 66, 70.55, PAINTED); room(-14.6, -11.2, 21, 22.6, 70.5, 71.45, '#77756e');
  // the flagpole over the middle of the Main Street front
  const [x, z] = place(-10.84, SOUTH - .5);
  g.set('#8f918e', .5, .5).bar([x, 66.3, z], [x, 77.6, z], .05, 6, .6);
  return g;
}

// What hides the city behind it: just inside the windows, under the parapet
export const solidWalls = [[[EAST, SOUTH], [EAST, NORTH]], [[WEST, SOUTH], [EAST, SOUTH]], [[INNER, NORTH], [EAST, NORTH]], [[WEST, STEP], [WEST, SOUTH]]]
  .map(([a, b]) => {
    const c = [-10.8, 20], inset = p => [p[0] + Math.sign(c[0] - p[0]) * .55, p[1] + Math.sign(c[1] - p[1]) * .55];
    return [...place(...inset(a)), ...place(...inset(b)), 41.4, 64.8];
  });

const label = drop => {
  const material = paintSign(488, 176, '#8f8675', p => {
    p.strokeStyle = '#746950'; p.lineWidth = 7; p.strokeRect(5, 5, 478, 166);
    p.font = '700 76px Georgia, serif';
    // raised letters: their shadow, then their face
    for (const [c, o] of [['#5f553f', 4], ['#b9ac91', 0]]) { p.fillStyle = c; p.fillText('MEDICAL', 244 + o, 52 + o, 420); p.fillText('ARTS·BLDG', 244 + o, 126 + o, 440); }
  }, 0);
  const mesh = new T.Mesh(new T.PlaneGeometry(1.22, .44), material);
  mesh.position.y = 37.72 - drop;
  return mesh;
};

export function medicalArts(W, add) {
  const mesh = add(building(new Geo(), W), 0, 0, 0);
  mesh.name = 'medical_arts_building'; mesh.material = lit();
  mesh.userData.solidWalls = solidWalls;
  const south = label(0), [x, z] = place((WEST + EAST) / 2, SOUTH + .112);
  south.position.x = x; south.position.z = z; south.rotation.y = Math.atan2(-U[1], U[0]);
  const f = FRONTS[1], P = (SOUTH - NORTH - 2 * f.margin) / f.bays, east = label(f.drop), [a, b] = place(EAST + .112, SOUTH - f.margin - f.door * P);
  east.position.x = a; east.position.z = b; east.rotation.y = Math.atan2(U[0], U[1]);
  mesh.add(south, east);
}
