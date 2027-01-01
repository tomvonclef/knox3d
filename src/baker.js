// Howard H. Baker Jr. U.S. Courthouse. The two similar corner pavilions
// are 168.4 m apart along Main. The open arch is under civic.js's clock.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { hydrant } from './fixtures.js';
import { paintSign } from './signs.js';

const X = 252.5, Z = 82.5, A = .4215, C = Math.cos(A), S = Math.sin(A);
const point = (u, y, v) => [X + C * u + S * v, y, Z - S * u + C * v];
function grade(W, u, v) {
  const [x, , z] = point(u, 0, v);
  return W.groundAt(x, z);
}
const PI = Math.PI, Q = PI / 2;
const BRICK = '#803929', STONE = '#cec2af', WHITE = '#e0dad0', SILL = '#bfb3a4';
const TILE = '#51575f', LEAD = '#505d63', IRON = '#252426', GOLD = '#aa884f', MEMBRANE = '#c2beb2';
const WEST = -88.33, EAST = 80.08, HALF = 12.13, CENTER = 57.14, FRONT = CENTER + HALF;
const ROTUNDA = [21.68, 31.24], RADIUS = 6.46;
const NORTH = -10.08, SOUTH = 12.51, GATE = 62.69, ARCH = 2.82, SPRING = 36.02;
const brick = (G, color = BRICK) => G.set(color, .91, 0, 0, 16);
const stone = (G, color = STONE) => G.set(color, .84, 0, 0, 15);
const box = (G, l, r, n, s, y, h) => G.box((l + r) / 2, (y + h) / 2, (n + s) / 2, r - l, h - y, s - n);
function panel(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}

// Thin muntins and keystones lie on the individual sashes. Keep the
// extruded ranges for the cornices, arch stones, piers and window groups.
function sash(G, x, y, w = 1.44, h = 2.32, z = 0, pairs = false) {
  const color = shade('#2e3d49', .68 + G.r() * .66);
  panel(G.set(WHITE), x, y, w + .11, h + .1, z + .026);
  panel(G.set(color, .19, .32), x, y, w, h, z + .049);
  G.set('#c2c4bf');
  const n = pairs ? 6 : 4;
  for (let k = 1; k < n; k++) panel(G, x + w * (k / n - .5), y, pairs && k === 3 ? .09 : .041, h, z + .065);
  for (let k = 1; k < 6; k++) panel(G, x, y + h * (k / 6 - .5), w, k === 3 ? .067 : .037, z + .067);
  panel(G.set(SILL), x, y - h / 2 - .066, w + .19, .106, z + .073);
}
function key(G, x, y, z = 0) {
  stone(G).quad([x - .083, y, z + .038], [x + .083, y, z + .038],
    [x + .143, y + .35, z + .038], [x - .143, y + .35, z + .038]);
}
function fanlight(G, x, y, r, z) {
  const p = (i, h, d) => [x + h * Math.cos(i * PI / 10), y + h * Math.sin(i * PI / 10), d];
  for (let i = 0; i < 10; i++) {
    G.set('#26343f', .2, .34).tri([x, y, z], p(i, r, z), p(i + 1, r, z));
    stone(G).quad(p(i, r, z), p(i, r + .11, z), p(i + 1, r + .11, z), p(i + 1, r, z));
  }
  for (let i = 2; i < 10; i += 2) {
    G.quad([x - .022, y, z + .01], [x + .022, y, z + .01], p(i - .06, r, z + .01), p(i + .06, r, z + .01));
  }
}
function palladian(G, y, w, z = .12) {
  const ht = y + 1.36;
  stone(G).box(0, y, z, w, 2.96, .15).box(0, y - 1.47, z + .044, w + .23, .19, .18);
  for (const d of [-1, 1]) {
    sash(G, d * (w / 2 - .91), y, 1.23, 2.45, z + .08);
    key(G, d * (w / 2 - .91), ht + .1, z + .09);
  }
  const r = w / 2 - 1.92;
  sash(G, 0, y, r * 2, 2.69, z + .08, true);
  fanlight(G, 0, ht, r, z + .107);
  key(G, 0, ht + r + .11, z + .043);
}
function gable(G, hw, y, h, depth) {
  brick(G).tri([-hw, y, .11], [hw, y, .11], [0, y + h, .11]);
  for (const d of [-1, 1]) {
    const x = d * hw, tilt = -d * Math.atan2(h, hw), l = Math.hypot(hw, h);
    const a = [x, y, .11], b = [0, y + h, .11], c = [0, y + h, -depth], e = [x, y, -depth];
    G.set(TILE, .65, .21);
    if (d < 0) G.quad(a, b, c, e); else G.quad(b, a, e, c);
    stone(G).box(x / 2, y + h / 2, .26, l + .12, .61, .49, 0, 0, tilt)
      .box(x / 2, y + h / 2 + .32, .31, l + .22, .19, .65, 0, 0, tilt);
  }
}
function hip(G, l, r, n, s, y, h, inset, ends = true, surface = MEMBRANE) {
  const d = ends ? inset : 0;
  const a = [l, y, n], b = [r, y, n], c = [r, y, s], e = [l, y, s];
  const i = [l + d, h, n + inset], j = [r - d, h, n + inset];
  const k = [r - d, h, s - inset], m = [l + d, h, s - inset];
  G.set(TILE, .69, .08).quad(b, a, i, j).quad(e, c, k, m).quad(a, e, m, i).quad(c, b, j, k);
  G.set(surface, .9).quad(i, m, k, j);
}

// Both high corners have a small raised lantern and finial, distinct
// from the much wider ribbed dome over the courtyard entrance.
function lantern(G) {
  G.set(LEAD, .57, .27).cyl(0, 52.08, 0, 2.66, .87, 8, .84)
    .cyl(0, 54.52, 0, 2.07, 4.15, 8).cyl(0, 56.79, 0, 2.73, .64, 8, .96);
  for (let i = 0; i < 8; i++) {
    G.push(0, 0, 0, 0, (i + .5) * Q / 2);
    panel(G.set('#252a2c'), 0, 54.54, 1.21, 3.55, 1.94);
    G.set(LEAD, .55, .3).box(.79, 54.42, 1.9, .16, 4, .2);
    G.pop();
  }
  const shape = [[1.93, 57.08], [1.87, 58.19], [1.41, 59.47], [.91, 60.14], [.17, 60.75]];
  G.set('#72838d', .56, .28).lathe(shape, 20);
  for (let i = 0; i < 8; i++) {
    const a = i * Q / 2;
    shape.reduce((p, q) => {
      const at = ([r, y]) => [r * Math.cos(a), y, r * Math.sin(a)];
      G.set(LEAD, .6, .17).bar(at(p), at(q), .048, 3, 1, true);
      return q;
    });
  }
  G.set(SILL, .47, .52).cyl(0, 61.82, 0, .053, 2.56, 6, .5);
}
function pavilionFace(G) {
  stone(G).box(0, 36.8, 0, 2 * HALF, .26, .49)
    .box(0, 37, 0, 2 * HALF + .2, .13, .57)
    .box(0, 47.67, .04, 5.8, .19, .19);
  for (const d of [-1, 1]) {
    stone(G).box(d * 8.1, 48.23, .028, 8.43, .91, .66)
      .box(d * 8.21, 48.73, .06, 8.85, .27, .95);
  }
  for (const d of [-1, 1]) {
    for (const x of [3.84, 5.43, 9.26, 11.53]) {
      brick(G).box(d * x, 42.43, .091, .79, 10.79, .23);
      stone(G).box(d * x, 37.58, .097, .97, 1.06, .28);
    }
    for (const y of [34.62, 38.71, 42.34, 46.11]) {
      sash(G, d * 7.39, y, 2.13, 2.3, 0, true);
      key(G, d * 7.39, y + 1.18);
    }
  }
  stone(G).box(0, 42.4, .045, 6.03, 10.98, .13);
  for (const y of [34.62, 38.71, 42.34]) {
    for (const x of [-2.1, 0, 2.1]) sash(G, x, y, x ? 1.47 : 1.83, 2.32, .118, x === 0);
  }
  for (const y of [40.53, 44.18]) for (const x of [-2.04, 0, 2.04]) {
    panel(G.set(SILL), x, y, 1.74, .73, .145);
    panel(G.set(WHITE), x, y, 1.65, .62, .157);
  }
  brick(G).box(0, 48.08, .026, 8.4, 1.21, .12);
  gable(G, 4.85, 48.52, 2.85, 3.35);
  palladian(G, 46.11, 6.09);
}
function pavilion(G, x, d) {
  G.push(x, 0, CENTER);
  box(brick(G), -HALF, HALF, -HALF, HALF, 29.6, 48.63);
  hip(G, -12.55, 12.55, -12.55, 12.55, 48.78, 51.74, 2.99);
  for (const [u, v, a] of [[0, HALF, 0], [d * HALF, 0, d * Q]]) {
    G.push(u, 0, v, 0, a);
    pavilionFace(G);
    G.pop();
  }
  lantern(G);
  G.pop();
}

// True masonry openings. The rings at either end of the passage line up
// with the long curved soffit, with no floor-height wall across the path.
function arch(G, r, spring, top, front, rear, n, trim) {
  const p = (i, z, rad = r) => [Math.cos(PI * i / n) * rad, spring + Math.sin(PI * i / n) * rad, z];
  for (let i = 0; i < n; i++) {
    const a = p(i + 1, front), b = p(i, front), c = p(i, rear), d = p(i + 1, rear);
    brick(G).quad(a, b, [b[0], top, front], [a[0], top, front])
      .quad(c, d, [d[0], top, rear], [c[0], top, rear]);
    G.set('#493733', .94).quad(b, a, d, c);
    if (trim) for (const [z, dir] of [[front + .052, 1], [rear - .052, -1]]) {
      const ring = [p(i, z), p(i, z, r + trim), p(i + 1, z, r + trim), p(i + 1, z)];
      stone(G, i % 3 ? STONE : SILL).quad(...(dir < 0 ? ring.reverse() : ring));
    }
  }
}
function portal(G) {
  const front = 14, rear = -10.94, half = 9.86;
  for (const d of [-1, 1]) box(brick(G), Math.min(d * half, d * ARCH), Math.max(d * half, d * ARCH), rear, front, 30, 49.67);
  box(brick(G), -ARCH, ARCH, rear, front, 40.22, 49.67);
  arch(G, ARCH, SPRING, 40.22, front, rear, 20, .42);
  for (const x of [-ARCH, ARCH]) {
    const d = Math.sign(x);
    for (const z of [-6.2, 1.37, 8.84]) {
      G.push(x, 0, z, 0, -d * Q);
      stone(G, '#83786c').box(0, 34.54, 0, 3.91, 4.29, .21);
      for (const s of [-1, 1]) {
        panel(G.set('#252325'), s * .84, 34.38, 1.57, 3.4, .146);
        panel(G.set('#25323a', .2, .22), s * .84, 34.84, 1.37, 2.21, .169);
      }
      G.pop();
    }
  }
  for (const z of [front, rear]) {
    const d = Math.sign(z);
    G.push(0, 0, z, 0, d > 0 ? 0 : PI);
    for (const s of [-1, 1]) {
      stone(G).box(s * (ARCH + .21), 34, .032, .44, 4.1, .17);
      for (const x of [4.17, 9.13]) {
        brick(G).box(s * x, 42.64, .061, 1.13, 11.45, .26);
        stone(G).box(s * x, 48.25, .081, 1.36, .34, .45);
      }
      for (const y of [34.75, 38.79, 42.37, 46.14]) {
        stone(G).box(s * 6.66, y, .038, 3.3, 2.71, .14);
        for (const t of [-1, 1]) {
          const x = s * 6.66 + t * .755;
          sash(G, x, y, 1.24, 2.31, .12);
          key(G, x, y + 1.32, .106);
        }
      }
      stone(G).box(s * 6.97, 48.96, .082, 6.5, .94, .77)
        .box(s * 6.97, 49.64, .13, 6.82, .32, 1.04)
        .box(s * 6.9, 49.97, -.25, 6.26, .17, .49)
        .box(s * 6.9, 50.96, -.25, 6.31, .23, .56);
      for (let j = 0; j < 15; j++) stone(G).box(s * (5.42 + j * .207), 50.44, -.25, .089, .86, .1);
      for (const x of [4.69, 9.32]) stone(G).box(s * x, 50.31, -.25, 1.52, 1.23, .42);
    }
    stone(G).box(0, 39.36, .155, .62, .95, .37).box(0, 42.37, .031, 5.92, 2.67, .16);
    for (const x of [-2.12, 0, 2.12]) {
      sash(G, x, 42.37, x ? 1.37 : 2.41, 2.34, .115, !x);
      key(G, x, 43.67, .1);
    }
    gable(G, 5.24, 49.53, 2.42, 9.9);
    palladian(G, 46.37, 5.98);
    G.pop();
  }
  for (const d of [-1, 1]) {
    stone(G).box(d * half, 49.24, 1.53, .35, .92, front - rear);
    G.set(LEAD).box(d * 2.53, 50.79, 1.53, 5.87, .15, 7.6, 0, 0, -d * .43);
  }
}
function dormer(G, x, y) {
  G.push(x, y, 0);
  G.set(TILE).box(0, .56, -.96, 1.75, 1.18, 1.82);
  stone(G).tri([-.96, 1.07, .035], [.96, 1.07, .035], [0, 1.62, .035]);
  for (const d of [-1, 1]) G.set(LEAD, .53, .22).box(d * .53, 1.34, -.87, 1.26, .1, 1.97, 0, 0, -.5 * d);
  panel(G.set('#344049', .21, .31), 0, .56, 1.52, .91, .045);
  for (const t of [-.82, -.41, 0, .41, .82]) panel(G.set(WHITE), t, .56, .06, .97, .062);
  for (const t of [.08, .63, 1.03]) panel(G, 0, t, 1.68, .058, .065);
  G.pop();
}

// The north and south wings both use the same stringcourse. Above it,
// one wing has a fourth row with roundels and the other a low slate roof.
function elevation(G, a, b, bays, kind, arcade = false) {
  const high = kind === 'high', tall = high ? 48.11 : kind === 'court' ? 46.02 : 44.34;
  face(G, a, b, L => {
    const w = L / bays;
    stone(G).box(L / 2, 36.79, .04, L, .26, .43)
      .box(L / 2, 36.99, .048, L, .102, .51)
      .box(L / 2, tall - .31, .048, L, .45, .55)
      .box(L / 2, tall - .058, .084, L, .18, .78);
    if (high) stone(G).box(L / 2, 44.26, .03, L, .27, .47);
    if (arcade) panel(G.set(WHITE), L / 2, 35, L, .18, .018);
    for (let i = 0; i < bays; i++) {
      const x = (i + .5) * w;
      if (arcade) {
        sash(G, x, 34.23, 1.79, 1.58);
        fanlight(G, x, 35.02, .89, .056);
      } else {
        sash(G, x, 34.7, 1.59, 2.23);
        key(G, x, 35.84);
      }
      for (const y of [38.74, 42.38]) {
        sash(G, x, y, 1.38, 2.31);
        key(G, x, y + 1.16);
      }
      if (high) {
        sash(G, x, 46.04, 1.54, 2.38);
        if (i > 0) {
          G.set(STONE).cyl(i * w, 46.15, .055, .344, .075, 10, 1, Q);
          panel(G.set(SILL), i * w, 46.15, .35, .35, .104);
        }
        if (i % 2 === 0) dormer(G, x, 48.14);
      }
      if (i && (i % 3 === 0 || kind === 'court')) {
        brick(G).box(i * w, (36.96 + tall) / 2, .032, .62, tall - 37.42, .16);
        stone(G).box(i * w, 37.56, .043, .73, 1.08, .194);
      }
    }
  });
}
function northWing(G) {
  for (const [l, r, n, m] of [[-57.43, -9.86, 14, 18], [9.86, 43.18, 10, 5]]) {
    box(brick(G), l, r, NORTH, SOUTH, 29.5, 48.08);
    hip(G, l, r, NORTH - .39, SOUTH + .41, 48.09, 50.83, 2.99, false);
    elevation(G, [r, NORTH], [l, NORTH], n, 'high');
    elevation(G, [l === 9.86 ? l : -69.95, SOUTH], [r === -9.86 ? r : 27.35, SOUTH], m, 'high', true);
  }
  box(brick(G), 43.18, 74.85, 7.62, SOUTH, 29.8, 48.08);
  G.set(TILE).quad([43.18, 48.1, SOUTH + .4], [74.85, 48.1, SOUTH + .4],
    [74.85, 50.83, SOUTH - 2.58], [43.18, 50.83, SOUTH - 2.58]);
  box(G.set(MEMBRANE), 43.18, 74.85, 7.62, SOUTH - 2.58, 48.07, 50.83);
  box(brick(G), -63.37, -57.43, -12.47, SOUTH, 29.8, 48.14);
  hip(G, -63.37, -57.43, -12.47, SOUTH + .38, 48.14, 50.77, 2.12);
  elevation(G, [-57.43, -12.47], [-63.37, -12.47], 2, 'high');
}

// The low roof facing Main has a line of small dormers in front of an
// open iron railing. Keep the narrow upper roof distinct from the slate.
function lowRoof(G, a, b, bays) {
  face(G, a, b, L => {
    const w = L / bays;
    for (let i = 0; i < bays; i++) {
      G.push((i + .5) * w, 44.36, .16, 0, 0, 0, .66);
      dormer(G, 0, 0);
      G.pop();
    }
    G.set(IRON, .53, .31);
    for (const y of [46.13, 46.77]) G.box(L / 2, y, -1.66, L, .054, .061);
    for (let j = 0; j <= bays * 2; j++) {
      G.box(j * w / 2, 46.4, -1.66, .056, .97, .058);
      if (j < bays * 2) G.bar([j * w / 2, 46.13, -1.66], [(j + 1) * w / 2, 46.77, -1.66], .018, 3, 1, true);
    }
  });
}

function southWing(G, d, end) {
  const out = end - d * HALF, inner = d > 0 ? 15.39 : -14.87;
  const from = d > 0 ? 30.72 : -30.18, join = inner + d * 6.98;
  const between = (a, b) => [Math.min(a, b), Math.max(a, b)];
  function part(a, b, n, s, high, bays, blind) {
    const [l, r] = between(a, b);
    box(brick(G), l, r, n, s, 29.6, 44.31);
    if (high) {
      box(brick(G), l, r, n, s, 44.3, 47.2);
      box(stone(G), l - .16, r + .16, n - .16, s + .16, 46.87, 47.33);
      box(G.set(MEMBRANE), l + .26, r - .26, n + .26, s - .26, 47.3, 47.37);
    } else hip(G, l, r, n - .34, s + .39, 44.34, 45.99, 1.86, false);
    elevation(G, [l, s], [r, s], bays, 'low');
    if (!high) lowRoof(G, [l, s], [r, s], Math.round(bays * .67));
    if (!blind) elevation(G, [r, n], [l, n], bays, 'low', true);
  }
  const n = 49.34;
  part(inner, join, n, 64.06, true, 2, false);
  part(from, out, n, 68.24, false, d > 0 ? 11 : 14, d > 0);
  const [l, r] = between(join, from);
  box(brick(G), l, r, n, 64.28, 29.62, 45.97);
  if (d < 0) elevation(G, [r, n], [l, n], 2, 'low', true);
  // Chamfered bays return toward the entrance forecourt.
  const edge = [[join, 64.05], [from, 67.4]];
  if (d < 0) edge.reverse();
  face(G, ...edge, L => {
    brick(G).box(L / 2, 37.17, -1.8, L, 14.32, 3.6);
    stone(G).box(L / 2, 36.92, 0, L, .22, .47).box(L / 2, 44.2, 0, L, .36, .82);
    for (const y of [34.6, 38.72, 42.36]) sash(G, L / 2, y, 2.55, 2.3, 0, true);
    G.set(TILE).quad([0, 44.32, .37], [L, 44.32, .37], [L, 46, -1.6], [0, 46, -1.6]);
    G.set(MEMBRANE).box(L / 2, 45.89, -2.87, L, .19, 2.63);
  });
  const a = [inner, n], b = [inner, 64.06];
  elevation(G, ...(d > 0 ? [a, b] : [b, a]), 4, 'low', true);
  face(G, ...(d > 0 ? [a, b] : [b, a]), L => {
    for (let i = 0; i < 4; i++) {
      const x = (i + .5) * L / 4;
      fanlight(G, x, 44.94, .87, .04);
    }
  });
}

// The west court ends in a bowed, roofed colonnade. A narrower clerestory
// wraps behind the northern return, above the courtyard-facing rooms.
function westCourt(G) {
  box(brick(G), -75.64, -63.37, -14.34, 8.31, 29.6, 44.36);
  box(G.set(MEMBRANE), -75.76, -63.37, -14.46, 8.41, 44.31, 44.53);
  elevation(G, [-63.37, -14.34], [-75.64, -14.34], 4, 'low');
  elevation(G, [-75.64, -14.34], [-75.64, 8.31], 6, 'low');
  box(brick(G), -74.45, -70.16, 8.31, 28.23, 29.8, 45.9);
  box(brick(G), -70.16, -63.37, 8.31, SOUTH, 29.81, 48.06);
  hip(G, -70.16, -63.37, 8.16, SOUTH + .4, 48.06, 50.81, 1.81, false);
  box(brick(G), -89.26, -70.16, 28.23, 45.01, 29.6, 45.86);
  box(G.set(MEMBRANE), -89.32, -70.16, 28.13, 44.99, 45.86, 45.96);
  elevation(G, [-89.26, 28.23], [-89.26, 45.01], 5, 'low');
  elevation(G, [-74.45, 28.23], [-89.26, 28.23], 4, 'low');
  box(brick(G), -76.2, -70.16, 45.01, 49.34, 29.63, 45.97);
  elevation(G, [-70.16, 49.34], [-70.16, SOUTH], 11, 'low', true);
  const arc = i => [-80.56 + Math.cos(.917 - i * .1834) * 16.93, 31.07 + Math.sin(.917 - i * .1834) * 16.93];
  for (let i = 0; i < 10; i++) {
    const a = arc(i), b = arc(i + 1);
    stone(G).cyl(a[0], 34.46, a[1], .21, 4.31, 8).box(a[0], 36.52, a[1], .62, .26, .62);
    const at = (p, y) => [p[0], y, p[1]];
    stone(G).quad(at(a, 36.55), at(b, 36.55), at(b, 37.24), at(a, 37.24));
    G.set(SILL).tri([-72.5, 37.24, 31.07], at(a, 37.24), at(b, 37.24));
  }
}
// The upper white membrane wraps around an open well. The lower
// roof along Gay has a separate, raised rectangular platform.
export function eastCourtRoofs(G) {
  const white = '#d6d4ca', edge = '#9e988a';
  const slab = (l, r, n, s) => {
    box(brick(G), l, r, n, s, 44.61, 47.72);
    box(G.set(white, .9), l, r, n, s, 47.72, 47.81);
  };
  slab(28.62, 59.38, SOUTH, 49.34);
  slab(59.38, 68.28, SOUTH, 24.94);
  slab(59.38, 68.28, 34.07, 49.34);
  slab(68.28, 71.23, SOUTH, 49.34);
  box(G.set('#827c71', .95), 59.38, 68.28, 24.94, 34.07, 44.6, 44.64);
  // Turn the membrane up along the perimeter and around the well.
  for (const u of [59.38, 68.28]) G.set(edge).box(u, 48.14, 29.5, .15, .7, 9.27);
  for (const v of [24.94, 34.07]) G.set(edge).box(63.83, 48.14, v, 8.83, .7, .15);
  G.set(edge).box(71.23, 47.94, 30.92, .18, .28, 36.82);
  const head = (l, r, n, s, h) => {
    box(G.set('#b8b0a0'), l, r, n, s, 47.8, h - .12);
    box(G.set('#dedbd0'), l - .08, r + .08, n - .08, s + .08, h - .12, h);
  };
  head(61.74, 68.69, 14.95, 18.35, 49.13);
  head(60.87, 65.1, 34.15, 36.99, 49.07);
  head(63.1, 65.36, 42.38, 43.36, 48.9);
  // The units have separate collars above the deeper bases.
  for (const u of [62.48, 65.14]) for (const v of [28.53, 31.66]) {
    G.roofUnit(() => {
      G.set('#777269').box(u, 45.16, v, 2.09, 1.12, 2.36);
      G.set('#c8c4bb').box(u, 47.24, v, 2.32, 3.08, 2.67);
      G.set('#e4e1d7').cyl(u, 48.91, v, 1.05, .32, 16);
      G.set('#55524c', .64).cyl(u, 49.08, v, .84, .07, 16);
      G.set('#aaa599').cyl(u, 49.16, v, .24, .12, 8);
    });
  }
  box(G.set('#aba69a'), 77.49, 85.25, 31, 37.8, 45.91, 47.42);
  box(G.set('#8d887d'), 72.87, 74.62, 37.89, 44.87, 45.91, 48.59);
  box(G.set('#8d887d'), 74.62, 81.66, 37.89, 38.97, 45.91, 48.59);
  // The northern housing is clear in October 2025. The scan predates
  // it, so show a low casing with two smaller vents on either side.
  G.roofUnit(() => {
    G.set('#635f57').box(80.78, 46.02, 10.55, 6.38, .26, 3.92);
    G.set('#dcd9d1').box(80.78, 46.72, 10.55, 5.65, 1.19, 3.32);
    G.set('#b0ada6').box(80.78, 47.33, 10.55, 3.36, .08, 1.56);
  });
  for (const u of [76.39, 85.06]) {
    G.roofUnit(() => {
      G.set('#888983').box(u, 46.36, 10.53, 1.38, .93, 3.27);
      G.set('#575954').box(u, 46.87, 10.53, 1.09, .13, 2.73);
    });
  }
  for (const [u, n, h, w] of [[80.17, 33.52, 48.9, 2.2], [83.44, 34.13, 49.33, 1.85]]) {
    G.roofUnit(() => {
      box(G.set('#bcb6ab'), u - w / 2, u + w / 2, n, 37.64, 47.41, h);
      G.set('#dad8d0').box(u, h, (n + 37.64) / 2, w + .12, .09, 37.75 - n);
    });
  }
}

function eastWing(G) {
  box(brick(G), 27.35, 67.95, SOUTH, 49.34, 29.54, 44.62);
  box(brick(G), 27.35, 28.62, SOUTH, 49.34, 44.62, 45.95);
  eastCourtRoofs(G);
  G.set(TILE).quad([26.91, 46, SOUTH], [26.91, 46, 49.34],
    [28.71, 47.99, 49.34], [28.71, 47.99, SOUTH]);
  elevation(G, [27.35, SOUTH], [27.35, 24.45], 4, 'court', true);
  elevation(G, [27.35, 38.21], [27.35, 49.34], 4, 'court', true);
  box(brick(G), 22.37, 27.35, 49.05, 49.34, 29.54, 44.03);
  elevation(G, [27.35, 49.05], [22.37, 49.05], 1, 'low', true);
  box(brick(G), 67.95, EAST + HALF, 8.06, CENTER - HALF, 29.86, 44.29);
  hip(G, 69.08, EAST + HALF + .43, 7.74, CENTER - HALF, 44.32, 45.94, 1.87, true, '#d5d4d0');
  elevation(G, [EAST + HALF, CENTER - HALF], [EAST + HALF, 8.06], 11, 'low');
  elevation(G, [EAST + HALF, 8.06], [74.85, 8.06], 5, 'low');
  lowRoof(G, [EAST + HALF, CENTER - HALF], [EAST + HALF, 8.06], 7);
  const x0 = 28.58;
  G.set(IRON, .58, .36);
  for (const h of [48.14, 48.79]) G.box(x0, h, 30.92, .057, .058, 36.77);
  for (let i = 0; i <= 18; i++) G.box(x0, 48.12, SOUTH + i * 2.042, .065, 1.57, .063);
  {
    const x = -27, z = 59, h = 45.97;
    G.set('#807971', .7).box(x, h + .16, z, 7.94, .39, 6.34);
    for (const s of [-1, 1]) for (const d of [-1, 1]) {
      const u = x + s * 1.79, v = z + d * 1.42;
      G.roofUnit(() => {
        G.set('#aaa89f').box(u, h + .92, v, 2.79, 1.19, 2.22);
        G.set('#444547', .71, .15).cyl(u, h + 1.54, v, .87, .07, 8);
      });
    }
  }
}

// Entrance rotunda at the east side of the pedestrian court. Twenty
// tall glazed bays with slim round columns between them.
function rotunda(G) {
  const [x, z] = ROTUNDA;
  G.push(x, 0, z);
  brick(G).cyl(0, 33.44, 0, RADIUS, 6.16, 20);
  stone(G).cyl(0, 36.59, 0, 6.87, .32, 40).cyl(0, 36.86, 0, 6.66, .25, 40)
    .cyl(0, 45.06, 0, RADIUS, 2.4, 40).cyl(0, 46.33, 0, 6.81, .55, 40)
    .cyl(0, 46.74, 0, 7.07, .26, 40).cyl(0, 45.64, 0, 6.54, .14, 40);
  G.set('#273038', .27, .24).cyl(0, 40.38, 0, 6.02, 7.31, 20);
  stone(G).cyl(0, 45.53, 0, 6.51, .23, 40)
    .cyl(0, 44.4, 0, 6.53, .14, 40);
  for (let i = -7; i <= 7; i++) {
    const a = i * PI / 10 - Q;
    G.push(0, 0, 0, 0, a);
    if (Math.abs(i) <= 2) {
      stone(G).box(0, 34.47, 6.395, 1.56, 3.72, .26);
      sash(G, 0, 34.18, 1.36, 2.49, 6.539);
      panel(G.set(WHITE), 0, 34.18, .082, 2.52, 6.62);
    }
    panel(G.set(i % 2 ? '#2c3945' : '#314351', .12, .42), 0, 40.52, 1.85, 7.11, 6.087);
    for (let j = 1; j < 9; j++) panel(G.set(WHITE), 0, 37 + .78 * j, 1.83, .043, 6.112);
    for (const k of [-.89, 0, .89]) panel(G.set(WHITE), k, 40.51, .046, 7.11, 6.114);
    G.pop();
    G.push(0, 0, 0, 0, a + PI / 20);
    stone(G).box(0, 37.38, 6.27, .73, .82, .63)
      .cyl(0, 40.82, 6.29, .215, 6.32, 10, .94).cyl(0, 43.92, 6.29, .292, .18, 10);
    brick(G).box(0, 34.43, 6.29, .53, 4.11, .47);
    G.pop();
  }
  for (let i = -10; i <= 10; i++) {
    G.push(0, 0, 0, 0, i * .108 - Q);
    stone(G, SILL).box(0, 45.91, 6.48, .25, .25, .17);
    G.pop();
  }
  const rib = [[5.95, 46.79], [5.65, 47.85], [5.23, 48.72], [4.42, 49.65],
    [3.25, 50.43], [1.91, 50.91], [.69, 51.15]];
  G.set('#3e5058', .6, .31).lathe(rib, 48);
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16;
    const at = ([r, h]) => [r * Math.sin(a), h, r * Math.cos(a)];
    for (let j = 1; j < rib.length; j++) G.set('#2b383c').bar(at(rib[j - 1]), at(rib[j]), .038, 3, 1, true);
  }
  G.set(LEAD, .71, .28).cyl(0, 51.22, 0, .89, .31, 16, .87)
    .cyl(0, 51.52, 0, .73, .41, 16, .23);
  G.pop();
}

const PIER = 5.02, OPEN = 2.13;
const bollard = (k, south) => [south ? .33 + k * 1.43 : .09 + Math.sign(k) * (.61 + Math.abs(k) * 1.58), south ? 64.1 : -20.03];
function gate(G) {
  G.push(.33, 0, GATE);
  for (const d of [-1, 1]) {
    const x = PIER * d;
    brick(G).box(x, 34.72, 0, 1.35, 5.42, 1.35);
    stone(G).box(x, 32.48, 0, 1.48, .94, 1.48)
      .box(x, 37.48, 0, 1.71, .23, 1.71).box(x, 37.63, 0, 1.86, .12, 1.86)
      .cyl(x, 37.93, 0, .35, .55, 8, .32).sph(x, 38.55, 0, .46, 12, 8)
      .cyl(x, 38.58, 0, .61, .137, 4);
    G.set(IRON, .57, .45).box(x, 36.66, 1.02, .097, .097, .87)
      .cyl(x, 36.08, 1.38, .173, .45, 4, 1.57).cyl(x, 36.4, 1.38, .34, .22, 4, .1);
    G.set('#d8cfb3', .44, 0, -.56).cyl(x, 36.09, 1.38, .189, .38, 4, 1.46);
    for (let j = 0; j < 3; j++) {
      const b = d * (7.18 + j * 3.04);
      G.push(b, 0, 0);
      arch(G, 1.07, 34.98, 36.71, .23, -.23, 8, 0);
      for (const s of [-1, 1]) brick(G).box(s * 1.296, 34.13, 0, .452, 5.16, .46);
      stone(G).box(0, 36.76, 0, 3.05, .21, .64).box(0, 32.63, 0, 3.04, .84, .58);
      G.set(IRON, .54, .35).box(0, 34.09, 0, 2.2, .052, .069);
      for (let k = -6; k <= 6; k++) G.box(k * .153, 33.71, 0, .026, 1.34, .036);
      G.pop();
    }
    brick(G).box(d * 14.95, 34.13, 0, .74, 5.16, .46);
    // Both gate leaves stand open into the courtyard.
    for (const [a, b] of [[[d * 4.36, 0], [d * OPEN, 0]], [[d * OPEN, 0], [d * OPEN, -2.09]]]) {
      face(G, a, b, L => {
        G.set(IRON, .6, .55);
        for (const t of [0, L]) G.box(t, 34.34, 0, .074, 3.97, .087);
        for (const h of [32.42, 33.11, 35.88, 36.32]) G.box(L / 2, h, 0, L, .058, .069);
        for (let k = 1; k < 15; k++) G.box(k * L / 15, 34.35, 0, .026, 4, .041);
      });
    }
  }
  G.pop();
  for (const south of [true, false]) for (let i = -3; i <= 3; i++) {
    if (!south && !i) continue;
    const [x, z] = bollard(i, south);
    G.push(x, 0, z);
    G.set(IRON, .51, .45).lathe([[.18, 32.12], [.17, 32.39], [.082, 32.47],
      [.063, 33.14], [.12, 33.25], [.11, 33.34], [.02, 33.4]], 8);
    G.pop();
  }
}


// A pendant in the island north of the arch, a long outreach on Main
// and the two lanterns on the gate piers facing Main.
const PENDANT = [.09, -18.42], ROAD = [-72.24, 73.41], MAST = [-102.71, 74.49];
export const BAKER_LAMPS = [
  point(.7, 37.36, -17.42), point(ROAD[0], 42.36, ROAD[1] + 2.71),
  ...[-1, 1].map(d => point(.33 + d * PIER, 36.09, GATE + 1.38)),
];

function lights(G, W) {
  G.push(PENDANT[0], 0, PENDANT[1]);
  stone(G).box(0, 32.42, 0, 3.66, .35, 2.41);
  G.set('#40352a', .95).box(0, 32.58, 0, 3.43, .16, 2.21);
  for (const d of [-1, 1]) for (let j = -2; j <= 2; j++) {
    const x = j * .687, z = d * .53;
    G.set(shade(j ? '#324524' : '#738035', .73 + .52 * G.r()), .95)
      .sph(x, 32.9, z, .49, 7, 4, .86, 0, G.r());
  }
  G.set(IRON, .56, .4).cyl(0, 35.19, 0, .087, 5.35, 8, .71)
    .cyl(0, 33.16, 0, .16, .96, 8, .72)
    .bar([0, 37.77, 0], [.26, 38, .41], .036, 6)
    .bar([.26, 38, .41], [.61, 37.7, 1], .036, 6)
    .cyl(.61, 37.57, 1, .17, .15, 10, .64);
  G.set('#dcdac3', .4, .06, -.73).sph(.61, 37.39, 1, .129, 8, 5);
  G.pop();
  G.push(ROAD[0], 0, ROAD[1]);
  const y = grade(W, ...ROAD);
  G.set(IRON, .58, .38).cyl(0, (42 + y) / 2, 0, .12, 42 - y, 8, .63)
    .cyl(0, y + .13, 0, .18, .36, 8, .76)
    .bar([0, 41.91, 0], [0, 42.42, 2.57], .084, 6, .76)
    .box(0, 42.45, 2.68, .32, .13, .72);
  G.set('#ebe7d7', .45, .16, -.8).box(0, 42.36, 2.71, .3, .062, .6);
  G.pop();
}

// In the oblique Walnut Street view both street names are legible,
// and each arm carries two heads, a no-turn symbol and a one-way sign.
const arms = [
  [0, -8.04, -4.95, -6.04, -4.51, -7.45],
  [-Q, 8.72, 4.21, 6.55, 3.11, 7.94],
];
function signal(G, W) {
  const y = grade(W, ...MAST);
  G.push(MAST[0], 0, MAST[1]);
  G.set(IRON, .53, .37).cyl(0, (38.62 + y) / 2, 0, .156, 38.7 - y, 10, .72)
    .cyl(0, y + .38, 0, .245, .85, 10, .9).cyl(0, 38.73, 0, .171, .141, 10);
  for (const [turn, end, inner, name, one, no] of arms) {
    G.push(0, 0, 0, 0, turn);
    G.set(IRON, .56, .43).bar([0, 38.48, 0], [end, 38.85, 0], .109, 8, .57)
      .box(0, 34.57, .21, .41, .43, .23);
    for (const x of [inner, end * .987]) {
      const h = 37.77 + .37 * x / end;
      G.set(IRON, .53, .4).box(x, h, 0, .39, 1.07, .24).cyl(x, h + .59, 0, .039, .19, 6);
      for (let j = 0; j < 3; j++) {
        const on = j === (turn ? 2 : 0), t = h + .34 - j * .34;
        G.set(IRON, .54, .35).cyl(x, t, .18, .163, .125, 9, 1, Q, 0, 0, true);
        G.set(on ? turn ? '#26dc9d' : '#ec2e24' : ['#4d1713', '#513022', '#112d26'][j], .37, 0, on ? 2.7 : 0).lens()
          .cyl(x, t, .156, .142, .033, 9, 1, Q);
      }
    }
    G.set('#245f54').box(name, 38.79, .081, 2.06, .55, .09);
    G.set(WHITE).box(one, 38.63, .088, .46, .7, .08).box(no, 38.84, .094, .73, .73, .086);
    G.pop();
  }
  G.pop();
}

function streetSigns(mesh) {
  for (const [turn, , , name, one, no] of arms) {
    const d = turn ? -1 : 1, text = turn ? 'Walnut' : 'Main';
    function add(id, mat, x, y, w, h) {
      const plate = new T.Mesh(new T.PlaneGeometry(w, h), mat);
      plate.position.set(MAST[0] + (turn ? -.153 : x), y, MAST[1] + (turn ? x : .153));
      plate.rotation.y = turn;
      plate.name = 'baker_' + text.toLowerCase() + '_' + id;
      mesh.add(plate);
    }
    function arrow(p, x, y) {
      p.beginPath();
      for (const [u, v] of [[-42, -9], [9, -9], [9, -23], [44, 0], [9, 23], [9, 9], [-42, 9]]) {
        p.lineTo(x + u * d, y + v);
      }
      p.closePath(); p.fill();
    }
    const blade = paintSign(768, 208, '#196751', p => {
      p.fillStyle = '#f2f2e6'; p.font = 'bold 125px sans-serif';
      p.fillText(text, turn ? 335 : 208, 118, turn ? 435 : 374);
      p.font = 'bold 57px sans-serif';
      p.fillText('ST   SW', turn ? 647 : 564, 56);
      p.fillText(turn ? '800' : '400', turn ? 667 : 533, 142);
      arrow(p, turn ? 63 : 675, turn ? 103 : 139);
    }, .035);
    add('street', blade, name, 38.79, 2.05, .54);
    const way = paintSign(128, 192, '#f1ede1', p => {
      p.fillStyle = '#171919'; p.font = 'bold 47px sans-serif';
      p.fillText('ONE', 64, 42, 109); p.fillText('WAY', 64, 94, 109);
      arrow(p, 64, 149);
    }, 0);
    add('one_way', way, one, 38.63, .45, .69);
    const prohibition = paintSign(178, 178, '#eeeae4', p => {
      p.save(); p.translate(89, 89); p.scale(-d, 1);
      p.fillStyle = '#171919'; p.fillRect(-23, -31, 17, 68); p.fillRect(-23, -31, 46, 17);
      p.beginPath(); p.moveTo(22, -46); p.lineTo(50, -23); p.lineTo(22, 2); p.fill();
      p.restore(); p.strokeStyle = '#bc221e'; p.lineWidth = 13;
      p.beginPath(); p.arc(89, 89, 71, 0, 2 * PI); p.moveTo(38, 38); p.lineTo(140, 140); p.stroke();
    }, 0);
    add('no_turn', prohibition, no, 38.84, .72, .72);
  }
}

// From Walnut at Main. Hedges turn the corner, with a break beside
// the freestanding entrance board. The hydrant stands by the curb.
const hedges = [
  [-103.14, 45.16, -103.14, 51.18, .84],
  [-102.04, 53.45, -102.04, 59.09, .88],
  [-103.03, 60.27, -103.03, 67.81, .97],
  [-101.95, 68.16, -101.95, 70.81, .94],
  [-101.55, 70.86, -97.86, 70.86, .89],
  [-96.69, 71.19, -93.62, 71.19, .67],
  [-90.95, 70.47, -83.46, 70.47, .65],
  // Main gate. Two short runs on either side of the bollards.
  [-7.71, 63.95, -4.88, 63.95, .93], [5.55, 63.95, 8.41, 63.95, .89],
  [-12.76, 64.03, -10.45, 64.03, .93], [11.24, 64.03, 13.36, 64.03, .96],
  // Pairs of beds either side of the rotunda, clear of the doors.
  [9.97, 24.71, 15.67, 24.71, 1.05], [9.71, 37.65, 15.78, 37.65, 1.09]
];
const HYDRANT = [-99.15, 76.92], CROSSING = [-64.45, 76.57];
function landscaping(G, W) {
  for (const [a, b, c, d, h] of hedges) {
    const n = Math.ceil(Math.hypot(c - a, d - b) / .78);
    for (let i = 0; i <= n; i++) {
      const x = a + (c - a) * i / n, z = b + (d - b) * i / n;
      const y = grade(W, x, z), r = .55 + G.r() * .083;
      G.set(shade('#243925', .7 + G.r() * .66), .97)
        .sph(x, y + h * .47, z, r, 7, 4, h * .6 / r, 0, G.r());
      G.set(shade('#3b502b', .76 + G.r() * .63), .97)
        .sph(x - G.r() * .23, y + h * .75, z + G.r() * .22, .31, 5, 3, .85);
    }
  }
  hydrant(G, HYDRANT[0], grade(W, ...HYDRANT), HYDRANT[1]);

  // Fluorescent pedestrian warning facing traffic from Walnut.
  G.push(CROSSING[0], grade(W, ...CROSSING), CROSSING[1], 0, -Q);
  G.set('#718146', .68, .32).box(0, 1.23, 0, .055, 2.5, .051);
  G.set('#abb3a7', .65, .22).box(0, 2.34, .027, .788, .788, .04, 0, 0, PI / 4);
  G.set('#bdd632').box(0, 2.34, .05, .776, .776, .012, 0, 0, PI / 4);
  G.set('#20231c').cyl(-.043, 2.574, .064, .058, .012, 8, 1, Q);
  for (const [x, y, u, v, w] of [[-.058, .164, .028, -.026, .05],
    [-.05, .15, -.18, .034, .024], [-.18, .034, -.19, -.069, .023],
    [-.033, .145, .095, .038, .025], [.095, .038, .21, .069, .023],
    [.031, -.01, .176, -.24, .036], [.023, -.026, -.101, -.16, .037],
    [-.101, -.16, -.112, -.283, .034]]) {
    G.bar([x, 2.34 + y, .066], [u, 2.34 + v, .066], w, 5);
  }
  G.pop();
}

// Main entrance, facing the raised crossing. The small blue plate
// stands just outside the first bollard. The other is inside the gate.
const gateBoards = [
  ['notice', -4.22, 33.14, 64.32, .352, .51, '#194784', '#e7e9ea', [
    ['NOTICE!', 66, 58], ['THIS AREA IS', 129, 34], ['MONITORED', 169, 34],
    ['BY CLOSED CIRCUIT', 209, 34], ['TELEVISION', 247, 34],
    ['GENERAL SERVICES', 309, 31], ['ADMINISTRATION', 346, 31],
    ['FEDERAL PROTECTIVE', 400, 31], ['SERVICE DIVISION', 441, 31]
  ]],
  ['bicyclists', -.02, 33.3, 57.6, .308, .47, '#dbdcdb', '#622428', [
    ['ATTENTION', 96, 56], ['BICYCLISTS', 166, 60],
    ['PLEASE DISMOUNT', 261, 34], ['AND WALK THRU', 307, 34], ['COURTYARD', 351, 34]
  ]]
];
function gateNotices(mesh) {
  for (const [id, x, y, z, w, h, back, ink, lines] of gateBoards) {
    const mat = paintSign(352, 510, back, p => {
      p.strokeStyle = p.fillStyle = ink; p.lineWidth = 6;
      p.beginPath(); p.roundRect(9, 9, 334, 492, 24); p.stroke();
      for (const [line, top, size] of lines) {
        p.font = 'bold ' + size + 'px sans-serif';
        p.fillText(line, 176, top, 306);
      }
    }, 0);
    const tag = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    tag.name = 'baker_gate_' + id;
    tag.position.set(x, y, z + .016);
    mesh.add(tag);
  }
}

const westSign = [-101.54, 72.47];
function signs(mesh, W) {
  const stone = paintSign(1792, 80, STONE, p => {
    p.font = '49px serif';
    const title = 'HOWARD H. BAKER JR. UNITED STATES COURTHOUSE';
    p.fillStyle = '#eee0ca'; p.fillText(title, 898, 44, 1750);
    p.fillStyle = '#756c63'; p.fillText(title, 896, 42, 1750);
  }, 0);
  const curved = new T.PlaneGeometry(12.48, .56, 32);
  const pos = curved.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / RADIUS, r = RADIUS + .027;
    pos.setXYZ(i, r * Math.sin(a), pos.getY(i), r * Math.cos(a));
  }
  curved.computeVertexNormals();
  const name = new T.Mesh(curved, stone);
  name.name = 'baker_court_frieze';
  name.position.set(ROTUNDA[0], 44.87, ROTUNDA[1]); name.rotation.y = -Q;
  mesh.add(name);
  const mat = paintSign(528, 360, IRON, p => {
    p.fillStyle = '#cba472'; p.font = '21px serif';
    p.fillText('HOWARD H. BAKER JR.', 264, 23, 483);
    p.fillText('UNITED STATES COURTHOUSE', 264, 51, 489);
    p.font = '91px serif'; p.fillText('WEST', 264, 151);
    p.font = '48px serif'; p.fillText('ENTRANCE', 264, 246);
  }, 0);
  const board = new T.Mesh(new T.PlaneGeometry(1.46, 1), mat);
  board.name = 'baker_west_entrance';
  board.position.set(westSign[0] - .067, grade(W, ...westSign) + .99, westSign[1] + .071);
  board.rotation.y = -.74;
  mesh.add(board);
}

const LAWN = -22.54, WALK = [[-16, 32.55], [-5, 32.59], [2, 32.74], [8.2, 32.89], [15.45, 32.88]];
const badge = [12.37, 31.22];
function grounds(G, W) {
  // Paving follows the two different slopes from Main and Cumberland.
  const tile = '#905c54';
  function path(a, b, n, s, gap = 2.1) {
    const nx = Math.ceil((b - a) / gap), nz = Math.ceil((s - n) / gap);
    const p = (i, j) => {
      const u = a + (b - a) * i / nx, v = n + (s - n) * j / nz;
      return [u, grade(W, u, v) + .047, v];
    };
    G.set(tile, .93, 0, 0, 24);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      G.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j));
    }
  }
  // At the Main sidewalk the paving narrows to meet the 5.94 m
  // crossing. Grade each row separately at the change of slope.
  path(-4.14, 4.8, 55, 69, 1.1);
  const ramp = [[69, 4.47], [69.6, 4.14], [70.17, 3.23], [70.74, 2.97],
    [71.86, 2.97], [73, 2.97], [74.22, 2.97], [75.43, 2.97], [76.72, 2.97]];
  const atRamp = (i, f, border = 0) => {
    const [v, w] = ramp[i], u = .33 + f * (w + border);
    return [u, grade(W, u, v) + .047 + border * .36, v];
  };
  for (let i = 1; i < ramp.length; i++) {
    G.set(tile, .93, 0, 0, 24);
    for (let j = -5; j < 5; j++) {
      const a = j / 5, b = (j + 1) / 5;
      G.quad(atRamp(i - 1, a), atRamp(i, a), atRamp(i, b), atRamp(i - 1, b));
    }
    for (const d of [-1, 1]) {
      const a = atRamp(i - 1, d, .23), b = atRamp(i, d, .23);
      stone(G).quad(atRamp(i - 1, d), atRamp(i, d), b, a)
        .quad(a, b, [b[0], b[1] - .21, b[2]], [a[0], a[1] - .21, a[2]]);
    }
  }
  path(-3.47, 4.13, 40, 55);
  path(-9.25, 15.78, 22, 40);
  path(-2.96, 2.96, 15.45, 22);
  for (let j = 1; j < WALK.length; j++) {
    const [n, lo] = WALK[j - 1], [s, hi] = WALK[j];
    G.set('#75473b', .93, 0, 0, 24).quad([-2.94, lo, n], [-2.94, hi, s], [2.94, hi, s], [2.94, lo, n]);
  }
  const at = (a, r, h) => {
    const u = .28 + r * Math.cos(a), v = 31.13 + r * Math.sin(a);
    return [u, grade(W, u, v) + h, v];
  };
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16, b = a + PI / 16;
    stone(G).tri(at(0, 0, .099), at(b, 5.04, .099), at(a, 5.04, .099));
    if (i % 4 === 0) {
      G.set('#794636').tri(at(a, 3.4, .123), at(a - .64, 1.04, .123), at(a + .64, 1.04, .123));
      G.tri(at(a + .4, 2.43, .128), at(a - .24, .91, .128), at(a + 1.04, .91, .128));
      G.tri(at(a, 4.87, .134), at(a - .056, 5.06, .134), at(a + .056, 5.06, .134));
    }
  }
  const center = at(0, 0, .133);
  G.set('#744638').cyl(center[0], center[1], center[2], .88, .014, 16);
  G.push(badge[0], grade(W, ...badge), badge[1]);
  G.set('#283434', .57, .52).cyl(0, .17, 0, .4, .31, 10, .89)
    .cyl(0, .98, 0, .207, 1.46, 12).cyl(0, 1.71, 0, .34, .21, 10);
  G.set('#203734', .59, .51).cyl(0, 2.27, 0, .68, .23, 16, 1, 0, 0, Q)
    .cyl(-.15, 2.27, 0, .55, .17, 16, 1, 0, 0, Q);
  G.set('#497665', .46, .42).tor(-.22, 2.27, 0, .52, .054, 4, 18, 0, Q);
  for (let j = 0; j < 12; j++) {
    const a = j * PI / 6;
    G.set('#2d5045').box(-.16, 2.27 + .64 * Math.sin(a), .64 * Math.cos(a), .094, .14, .13, -a);
  }
  G.pop();

  // Fenced lawn to the west. The middle two piers flank the opening.
  for (let i = 0; i <= 7; i++) {
    const z = 14.31 + i * 4.81, y = grade(W, LAWN, z), h = i === 3 || i === 4 ? 2.94 : 2.35;
    brick(G).box(LAWN, y + h / 2 - .1, z, .71, h + .2, .73);
    stone(G).box(LAWN, y + h + .09, z, .93, .19, .93).sph(LAWN, y + h + .47, z, .31, 8, 5);
    if (i === 7 || i === 3) continue;
    G.set(IRON, .57, .32);
    for (const b of [.16, 1.63]) G.box(LAWN, y + b, z + 2.4, .053, .05, 4.48);
    for (let j = 0; j < 23; j++) G.box(LAWN, y + .94, z + .53 + .17 * j, .026, 1.78, .028);
  }

  for (const [, x, y, z, w, h] of gateBoards) {
    const base = grade(W, x, z) - .08;
    G.set(IRON, .62, .29).cyl(x, (base + y) / 2, z - .031, .022, y - base, 7)
      .box(x, y, z, w, h, .024);
  }
  G.push(westSign[0], grade(W, ...westSign), westSign[1], 0, -.74);
  G.set(IRON, .54, .42).box(0, .98, 0, 1.61, 1.13, .14);
  for (const s of [-1, 1]) G.box(s * .805, .78, 0, .062, 1.98, .082)
    .bar([s * .805, 1.53, 0], [0, 1.66, 0], .024, 4);
  G.set(GOLD, .54, .31).cyl(0, 1.64, .014, .088, .07, 8, 1, Q);
  G.pop();
}

export function bakerWalk(W) {
  const decks = [], fences = [];
  const fence = (a, b, h = 4) => {
    const [x, , z] = point(a[0], 0, a[1]), [u, , v] = point(b[0], 0, b[1]);
    fences.push([x, z, u, v, grade(W, ...a) - .21, h + .21]);
  };
  for (let j = 1; j < WALK.length; j++) {
    const [n, lo] = WALK[j - 1], [s, hi] = WALK[j];
    decks.push([...point(0, lo, n), ...point(0, hi, s), 5.2]);
  }
  for (const d of [-1, 1]) {
    fence([d * 2.65, -10.93], [d * 2.65, 14]);
    fence([.33 + d * OPEN, GATE], [.33 + d * 15.45, GATE]);
    fence([.33 + d * OPEN, GATE], [.33 + d * OPEN, GATE - 2.09]);
    fence([.33 + d * PIER, GATE - .64], [.33 + d * PIER, GATE + .64]);
  }
  for (const south of [true, false]) for (let i = -3; i <= 3; i++) {
    if (!south && !i) continue;
    const [x, z] = bollard(i, south);
    fence([x - .097, z], [x + .097, z], 1.16);
  }
  for (const [x, z] of [MAST, ROAD]) fence([x - .16, z], [x + .16, z], 10.2);
  for (const d of [-1, 1]) {
    fence([-1.72, PENDANT[1] + d * 1.22], [1.92, PENDANT[1] + d * 1.22], .81);
    fence([.1 + d * 1.82, PENDANT[1] - 1.22], [.1 + d * 1.82, PENDANT[1] + 1.22], .81);
  }
  fence([LAWN, 12.54], [LAWN, 29.1], 2.56);
  fence([LAWN, 33.13], [LAWN, 49.32], 2.56);
  fence([badge[0], badge[1] - .27], [badge[0], badge[1] + .27], 3.2);
  for (const [a, b, c, d, h] of hedges) fence([a, b], [c, d], h);
  for (const [[x, z], h] of [[HYDRANT, .92], [CROSSING, 2.87]]) fence([x - .09, z], [x + .09, z], h);
  for (const [, x, , z] of gateBoards) fence([x - .052, z], [x + .052, z], 1.26);
  fence([westSign[0] - .57, westSign[1] - .55], [westSign[0] + .57, westSign[1] + .55], 1.64);
  return [decks, fences];
}

export function baker(W, add) {
  const G = new Geo();
  G.r = rng(990);
  for (const d of [-1, 1]) {
    const x = d < 0 ? WEST : EAST;
    pavilion(G, x, d);
    southWing(G, d, x);
  }
  portal(G);
  northWing(G);
  westCourt(G);
  eastWing(G);
  rotunda(G);
  gate(G);
  grounds(G, W);
  landscaping(G, W);
  signal(G, W);
  lights(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'howard_baker_courthouse'; mesh.material = lit();
  mesh.userData.solidWalls = [
    [EAST + HALF, 8.06, EAST + HALF, FRONT, 30, 44.31],
    [WEST - HALF, CENTER - HALF, WEST - HALF, FRONT, 30, 48.68],
    [WEST - HALF, FRONT, WEST + HALF, FRONT, 30, 48.68],
    [EAST - HALF, FRONT, EAST + HALF, FRONT, 30, 48.68],
    [WEST + HALF, 68.24, -30.18, 68.24, 30, 44.31],
    [30.72, 68.24, EAST - HALF, 68.24, 30, 44.31],
    [-57.43, NORTH, -9.86, NORTH, 30, 48.08],
    [9.86, NORTH, 43.18, NORTH, 30, 48.08],
  ];
  signs(mesh, W);
  gateNotices(mesh);
  streetSigns(mesh);
}
