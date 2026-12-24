// St. John's Episcopal Cathedral. The crossing is at (0, 0) in this
// frame, with Walnut Street on the left and Cumberland along the front.
import * as T from 'three';
import { Geo, mix, propMat } from './common.js';
import { paintSign } from './signs.js';

const X = 156.4, Z = 72.3, A = .424, C = Math.cos(A), S = Math.sin(A);
const at = (u, v) => [X + C * u + S * v, Z - S * u + C * v];
const point = (u, h, v) => [X + C * u + S * v, h, Z - S * u + C * v];
const Q = Math.PI / 2, sides = [-1, 1];
const iron = '#252831', gray = '#85858a', pale = '#b5b7bc', glass = '#292932';
const stone = G => G.set('#8e939a', .91, 0, 0, 13);
const tile = G => G.set('#884d46', .85, 0, 0, 21);
const trim = G => G.set(pale, .84);
const rail = G => G.set('#94979a', .47, .54);
const front = 18.75, west = -11.19;
const towers = [-8.63, 8.24], vTower = 16.27, radius = 2.36;

// The jambs continue around the arch in three projecting orders.
function arch(G, x, y, w, height, tint = glass, pad = .135, depth = .1) {
  const r = w / 2, spring = y + height - .69 * w;
  function contour(d, z) {
    const out = [[x - r - d, y, z], [x + r + d, y, z]];
    for (let j = -6; j <= 6; j++) {
      const s = 1 - Math.abs(j) / 6;
      out.push([x - Math.sign(j) * (r + d) * (1 - s * s), spring + (.69 * w + d) * s * (1.36 - .36 * s), z]);
    }
    return out;
  }
  const edge = contour(0, .033);
  G.set(tint, .46, .14, -.046);
  for (let i = 1; i + 1 < edge.length; i++) G.tri(edge[0], edge[i], edge[i + 1]);
  let last = edge;
  for (const [d, z, color] of [[.39, .73, '#767374'], [.58, .62, '#85817d'], [1, 1, pale], [1, 0, '#88817b']]) {
    const next = contour(pad * d, depth * z);
    G.set(color);
    for (let i = 1; i < next.length; i++) G.quad(last[i - 1], last[i], next[i], next[i - 1]);
    last = next;
  }
  trim(G).box(x, y, .073, w + 2 * pad, .115, .177);
}

function doorway(G, y, h, w) {
  arch(G, 0, y, w, h, '#282429', .45, .31);
  const top = y + 2.27, a = w / 2 - .27;
  G.set('#590e0f', .52).box(0, (top + y) / 2, .057, a * 2, top - y, .068);
  G.set('#481a17').box(0, (top + y) / 2, .09, .039, top - y, .04);
  for (const d of sides) {
    G.set(iron).box(.103 * d, y + .97, .13, .056, .35, .068);
    trim(G);
    for (const r of [a + .095, a + .335]) {
      G.cyl(d * r, (top + y) / 2, .217, .117, top - y, 8);
      for (const k of [top - .08, y + .111]) G.cyl(d * r, k, .215, .155, .18, 8);
    }
    G.tor(d * .337, top + .51, .115, .302, .073, 4, 14, 0);
  }
  trim(G).tor(0, top + .998, .115, .205, .072, 4, 12, 0)
    .box(0, top, .16, w + .25, .17, .26);
}

function grouped(G, x, y) {
  arch(G, x, y, 2.04, 3.17, '#736f6b', .184, .19);
  G.push(x, 0, .037);
  for (const k of [-1, 0, 1]) arch(G, .713 * k, y + .12, k ? .39 : .614, k ? 1.81 : 2.74, '#343239', .055, .09);
  G.pop();
}

// Arched tracery above the five panes looking onto Cumberland.
function rose(G) {
  G.push(-.12, 0, front);
  arch(G, 0, 36.36, 6.24, 6.88, '#555466', .52, .37);
  trim(G).box(0, 38.67, .17, 6.38, .16, .22);
  for (let i = -2.5; i <= 2.5; i++) {
    G.cyl(i * 1.19, 37.48, .182, .107, 2.27, 7).cyl(i * 1.19, 38.56, .182, .123, .16, 7);
  }
  G.box(0, 37.47, .059, 6.07, .05, .04);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    G.push(0, 40.38, .12, 0, 0, a);
    const pt = j => [.6 * Math.sin(j * Math.PI / 8), 1.273 + .96 * Math.cos(j * Math.PI / 8), 0];
    G.set(i % 2 ? '#726968' : '#565c70', .32, .29, -.13);
    for (let j = 0; j < 16; j++) G.tri([0, 1.273, 0], pt(j), pt(j + 1));
    trim(G);
    for (let j = 0; j < 16; j++) G.bar(pt(j), pt(j + 1), .073, 5, 1, true);
    G.pop();
  }
  trim(G).tor(0, 40.38, .196, .55, .105, 5, 18, 0);
  for (const d of sides) {
    G.tor(2.49 * d, 39.22, .138, .471, .086, 5, 15, 0);
    G.tor(1.85 * d, 39.03, .139, .208, .071, 5, 12, 0);
  }
  arch(G, 0, 44.95, .42, 1.14, '#7e7572');
  G.pop();
}

function finial(G, x, h, v, s) {
  G.set('#774333', .52, .31).cyl(x, h + s * .25, v, .065 * s, .86 * s, 7)
    .box(x, h + s * .424, v, .465 * s, .125 * s, .132 * s)
    .box(x, h + s * .426, v, .132 * s, .123 * s, .466 * s);
}

function cap(G, x, z, r, eave, apex) {
  tile(G);
  const p = j => [x + (j % 4 < 2 ? -r : r), eave, z + (j % 4 === 0 || j % 4 === 3 ? -r : r)];
  for (let j = 0; j < 4; j++) G.tri(p(j), p(j + 1), [x, apex, z]);
  finial(G, x, apex, z, 1);
}

function hall(G, x, z, w, d, eave, crest, angle = 0) {
  G.push(x, 0, z, 0, angle);
  stone(G).box(0, (29 + eave) / 2, 0, w, eave - 29, d);
  const r = w / 2, l = d / 2;
  for (const t of sides) {
    stone(G).tri([-r, eave, l * t], [r, eave, l * t], [0, crest, l * t]);
    tile(G).quad([r * t, eave, l], [r * t, eave, -l], [0, crest, -l], [0, crest, l]);
    G.set('#745747').box(r * t, eave, 0, .16, .128, d);
    for (const k of sides) trim(G).bar([r * t, eave, l * k], [0, crest, l * k], .141);
  }
  G.set('#7c4c41').bar([0, crest, -l], [0, crest, l], .103, 7);
  G.pop();
}

function cornice(G, size, y, n) {
  const r = size / 2;
  for (let j = 0; j < 4; j++) {
    G.push(0, 0, 0, 0, j * Q).push(0, 0, r);
    for (let k = 1; k < n; k++) {
      const x = (k / n - .5) * (size - .65);
      stone(G).box(x, y + .61, -.236, .674, .73, .493);
      trim(G).box(x, y + .99, -.235, .724, .097, .552);
    }
    for (let k = 0; k < n * 3; k++) {
      const x = ((k + .5) / (3 * n) - .5) * (size - .26);
      trim(G).box(x, y - .225, .075, .211, .296, .223);
    }
    G.pop().pop();
  }
  for (const t of sides) for (const k of sides) {
    stone(G).box((r - .29) * t, y + .61, (r - .29) * k, .59, .73, .59);
    trim(G).box((r - .29) * t, y + .989, (r - .29) * k, .665, .094, .665);
  }
  trim(G).box(0, y, 0, size + .33, .175, size + .33);
  stone(G).box(0, y + .18, 0, size, .247, size);
  G.set('#797671').box(0, y - .415, 0, size + .129, .078, size + .129);
}

function crossing(G) {
  G.push(-.08, 0, -.06);
  stone(G).box(0, 45.53, 0, 13.72, 11.27, 13.72);
  cornice(G, 13.84, 51.21, 9);
  cap(G, -.12, .06, 6.19, 51.65, 57.61);
  for (let j = 0; j < 4; j++) {
    G.push(0, 0, 0, 0, j * Q).push(0, 0, 6.86);
    trim(G).box(0, 49, .089, 13.83, .164, .269);
    for (let k = -2; k <= 2; k++) {
      const x = k * 2.57;
      arch(G, x, 46.69, 1.04, 1.66, '#252639', .128, .124);
      arch(G, x, 49.26, .899, 1.13, '#22222a', .18, .154);
      for (let i = 0; i < 4; i++) G.set('#676268').box(x, 49.4 + i * .207, .11, .882 - i * .055, .052, .093);
    }
    G.pop().pop();
  }
  G.pop();
}

function belfries(G) {
  for (const x of towers) {
    const t = Math.sign(x);
    G.push(x, 0, vTower);
    stone(G).box(0, 37.226, 0, 2 * radius, 12.55, 2 * radius);
    cornice(G, radius * 2, 43.51, 3);
    cap(G, 0, 0, 2.08, 43.86, 46.61);
    G.push(0, 0, radius);
    G.set('#484653').cyl(0, 40.37, .07, .46, .08, 20, 1, Q);
    trim(G).tor(0, 40.37, .103, .51, .119, 6, 20, 0);
    G.pop().push(t * radius, 0, 0, 0, t * Q);
    doorway(G, 35.29, 4.19, 2.02);
    for (const k of [-1, 0, 1]) arch(G, k * .593, 41.28, .313, .858, '#444448', .071);
    G.set(iron).box(0, 40.02, .206, .095, .27, .64)
      .box(0, 40.13, .478, .328, .59, .29).cyl(0, 40.47, .476, .257, .207, 6, .19);
    G.set('#f3d4b3', .41, 0, -.91).box(0, 40.13, .481, .331, .341, .318);
    G.pop().pop();
  }
}

function church(G) {
  hall(G, -.12, 3.72, 17.32, 30.06, 38.58, 47.32);
  hall(G, -.055, -.05, 16.18, 22.27, 39.51, 47.34, Q);
  crossing(G);
  belfries(G);
  rose(G);
  trim(G).tor(-.12, 47.86, front, .314, .107, 5, 15, 0)
    .box(-.12, 47.69, front, .096, .946, .15).box(-.12, 47.86, front, .51, .112, .16);
  for (const d of sides) {
    G.push(-.055 + d * 11.135, 0, -.05, 0, d * Q);
    for (const k of sides) grouped(G, 4.48 * k, 36.24);
    stone(G).box(0, 38.06, .17, 4.22, 6.46, .38);
    trim(G).box(0, 41.33, .16, 4.53, .198, .55);
    G.push(0, 0, .367);
    doorway(G, 35.22, 4.68, 2.42);
    G.pop();
    for (const k of sides) {
      trim(G).box(4.75 * k, 35.41, .116, 5.33, .18, .384);
      stone(G).box(7.22 * k, 37.39, .246, 1.18, 5.97, .603);
      trim(G).box(7.22 * k, 40.39, .282, 1.35, .176, .671);
    }
    G.pop();
    G.push(-.12 + d * 8.66, 0, 10.92, 0, d * Q);
    for (const k of [-1, 0, 1]) arch(G, k * 2.03, 36.27, .893, 1.43);
    G.pop();
  }
  for (const h of [35.16, 35.86]) trim(G).box(-.12, h, front, 17.5, .138, .25);
}

// Parish rooms around the court. The southern doorway and lancet
// positions are inferred. The ridges and the narrow arcade are surveyed.
function parish(G) {
  hall(G, -.43, -21.26, 11.42, 20.1, 47.23, 50.13, Q);
  hall(G, 13.24, -20.84, 10.22, 6.89, 47.09, 48.1, Q);
  stone(G).box(10.36, 44.17, -15.78, 1.1, 16.21, .962);
  trim(G).box(10.36, 52.26, -15.78, 1.29, .273, 1.16);
  hall(G, 0, -12.05, 10.46, 9.37, 42.12, 47.62);
  stone(G).box(-8.77, 37.15, -11.43, 4.63, 10.19, 7.56);
  cap(G, -8.77, -11.52, 2.27, 42.26, 44.99);
  trim(G).box(-8.77, 42.21, -11.43, 4.87, .249, 7.68);
  G.push(-10.49, 0, -21.15, 0, -Q);
  for (const y of [35.68, 39.46, 43.18]) {
    for (let k = -2; k <= 2; k++) arch(G, 1.92 * k, y, 1.01, 2.42);
  }
  G.pop();
  G.push(.07, 0, -27, 0, Math.PI);
  for (const y of [35.89, 39.71, 43.24]) for (let i = -4; i < 5; i++) arch(G, i * 2.16, y, .993, 2.17);
  G.pop();
  stone(G).box(24.66, 37.09, -18.08, 17.78, 13.76, 13.61)
    .box(12.56, 36.51, -11.13, 6.68, 11.01, 12.69);
  G.set('#ada59c', .89, 0, 0, 15).box(24.68, 43.99, -18.11, 18.04, .242, 13.85);
  for (let i = 0; i < 3; i++) G.set(gray).box(18.66 + 4.75 * i, 44.46, -17.9, 1.76, .88, 3.7);
  hall(G, 37.94, -2.97, 12.89, 33.49, 39.13, 45.35);
  for (const d of sides) {
    G.push(37.94 + 6.455 * d, 0, -2.97, 0, d * Q);
    for (let k = -5; k < 6; k++) arch(G, 2.72 * k, 35.48, 1.16, 2.63);
    G.pop();
  }
  G.push(37.94, 0, 13.78);
  grouped(G, 0, 37.2);
  for (const k of sides) arch(G, 3.46 * k, 35.36, 1.05, 2.43);
  G.pop();
  // Open passage below the cloister roof.
  for (let j = 0; j <= 6; j++) {
    const u = 14.94 + 2.87 * j;
    stone(G).box(u, 35.64, -8.41, .531, 7.45, .541);
    trim(G).box(u, 38.79, -8.41, .684, .268, .638);
  }
  tile(G).quad([14.88, 38.93, -8.04], [32.37, 38.93, -8.04],
    [32.37, 40.24, -11.47], [14.88, 40.24, -11.47]);
  trim(G).box(23.68, 38.87, -8.16, 17.51, .269, .31);
}

const hand = '#9c9d9b';
function approaches(W, G) {
  const decks = [], fences = [], ground = (u, v) => W.groundAt(...at(u, v));
  function run(u, v, y, x, z, h, width, n, railing = true) {
    const L = Math.hypot(x - u, z - v), r = width / 2;
    const p = (t, s, k) => [mix(u, x, t) - (z - v) * s / L, k, mix(v, z, t) + (x - u) * s / L];
    decks.push([...point(u, y, v), ...point(x, h, z), width]);
    if (G) {
      const count = n || 1;
      for (let j = 0; j < count; j++) {
        const a = j / count, b = (j + 1) / count, k = mix(y, h, a), top = mix(y, h, b);
        const low = n ? top : k;
        G.set(j % 2 ? '#aaa9a5' : '#a09e9a', .93, 0, 0, 15);
        G.quad(p(a, -r, low), p(a, r, low), p(b, r, top), p(b, -r, top));
        if (n) G.quad(p(a, -r, k), p(a, r, k), p(a, r, top), p(a, -r, top));
        for (const s of [-r, r]) G.quad(p(a, s, 32), p(b, s, 32), p(b, s, top), p(a, s, low));
      }
    }
    if (!railing) return;
    for (const s of [-r + .068, r - .068]) {
      const [a, , b] = p(0, s, y), [c, , d] = p(1, s, h);
      fences.push([...at(a, b), ...at(c, d), y - .11, h - y + 1.15]);
      if (!G) continue;
      G.set(hand, .47, .5);
      const posts = Math.ceil(L / 1.7);
      for (let i = 0; i <= posts; i++) {
        const t = (i + .03) / (posts + .06), k = mix(y, h, t);
        G.bar(p(t, s, k), p(t, s, k + .91), .029, 5);
      }
      for (const k of [.49, .91]) G.bar(p(0, s, y + k), p(1, s, h + k), .035, 6);
    }
  }
  for (const t of sides) {
    const a = t > 0 ? 11.435 : west - .363;
    if (t < 0) run(a - 1.82, -.05, ground(a - 1.82, -.05) + .028, a, -.05, 35.22, 2.88, 5);
    else {
      // The court falls across the doorway. Ease that cross slope to
      // a level landing before the first tread.
      const inner = a + 1.047, outer = inner + 2.29;
      for (let j = 0; j < 4; j++) {
        const v = -1.49 + j * .72, z = v + .72, m = (z + v) / 2;
        const low = ground(outer, v) + .05, high = ground(outer, z) + .05;
        decks.push([...point(outer, (low + high) / 2, m), ...point(inner, 35.074, m), z - v]);
        if (G) G.set('#a19e98', .88, 0, 0, 15).quad([inner, 35.074, v], [inner, 35.074, z],
          [outer, high, z], [outer, low, v]);
      }
      if (G) for (const v of [-1.49, 1.39]) stone(G).quad([inner, 35.074, v], [outer, ground(outer, v) + .05, v],
        [outer, 34.36, v], [inner, 34.36, v]);
      run(inner, -.05, 35.074, a, -.05, 35.22, 2.88, 2);
    }
    const x = t < 0 ? towers[0] - radius : towers[1] + radius, top = x + 1.59 * t;
    const n = t < 0 ? 5 : 7, foot = top + n * .348 * t;
    run(foot, vTower, ground(foot, vTower) + .026, top, vTower, 35.29, 2.91, n);
    run(top, vTower, 35.29, x - t * .03, vTower, 35.29, 2.91, 0, false);
    if (G) {
      stone(G).box(x + t * .777, 34.47, vTower + 1.467, 1.61, 1.58, .181);
      rail(G).bar([x, 36.2, vTower + 1.391], [top, 36.2, vTower + 1.391], .039, 6);
    }
    if (t < 0) run(x - .795, 7.95, ground(x - .795, 7.95) + .056, x - .795, vTower - 1.455, 35.29, 1.59, 0);
  }
  return [decks, fences];
}

export function stJohnsWalk(W) {
  return approaches(W, null);
}

const lights = [
  [[-17.04, 19.5], [-19.18, 43.46, 19.5]],
  [[5.74, 21.28], [5.93, 42.96, 23.44]]
];
export const ST_JOHNS_LAMPS = lights.map(([, [x, h, v]]) => point(x, h - .08, v));
const metal = '#85888a';
const blade = [-23.42, 40.05, 19.26, 2.31, .419];
const signs = [
  blade, [-28.32, 39.92, 18.6, .742, .76], [-27.48, 39.92, 18.7, .554, .751],
  [-20.18, 40.06, 19.56, .49, .614]
];

function street(G, W) {
  const ground = (x, v) => W.groundAt(...at(x, v));
  for (const [[u, v], [x, y, z]] of lights) {
    const h = ground(u, v), a = (u + x) / 2, b = (v + z) / 2, angle = Math.atan2(u - x, v - z);
    G.set(metal, .52, .47).cyl(u, (h + y - .63) / 2, v, .121, y - .63 - h + .2, 8, .64)
      .bar([u, y - .67, v], [a, y - .11, b], .056, 6)
      .bar([a, y - .11, b], [x, y, z], .05, 6)
      .box(x, y, z, .296, .136, .69, 0, angle);
    G.set('#f5e0ba', .41, 0, -.94).box(x, y - .08, z, .256, .08, .579, 0, angle);
  }
  // Horizontal mast from the opposite corner over Walnut Street.
  const u = -30.21, v = 18.05, h = ground(u, v);
  G.set(metal, .52, .48).cyl(u, (h + 40.45) / 2, v, .148, 40.6 - h, 8, .68)
    .bar([u, 39.94, v], [-17.82, 40.16, 19.54], .137, 8, .47);
  for (const [x, y, z, w, d] of signs) {
    G.set('#9fa09d').box(x, y, z, w, d, .06, 0, -.118);
    G.set(iron).box(x, y, z - .205, .081, .066, .414);
  }
  for (const x of [-26.12, -21.12]) {
    const z = v + (x - u) * .12, y = 39.94 + (x - u) * .018;
    G.set(iron).box(x, y - .61, z, .389, 1.081, .24);
    for (let i = 0; i < 3; i++) {
      G.set(iron).cyl(x, y - .249 - i * .34, z + .213, .154, .263, 9, 1, Q, 0, 0, true);
      G.set(i ? '#26262b' : '#ed231c', .42, .12, i ? 0 : .8)
        .cyl(x, y - .249 - i * .34, z + .129, .141, .063, 9, 1, Q);
    }
  }
  const pole = (x, z, top) => {
    const h = ground(x, z);
    G.set(metal, .47, .48).cyl(x, (top + h) / 2, z, .062, top - h + .13, 7);
  };
  pole(-12.62, 19.64, 37.43);
  G.set(iron).box(-12.62, 37.06, 19.64, .79, .439, .261).box(-12.62, 37.06, 19.64, .268, .438, .796);
  pole(7.8, 19.26, 37.28);
  G.set(gray).box(7.8, 36.86, 19.26, .806, .805, .05, 0, -.91);
  for (const v of [9.36, -6.54]) {
    pole(-14.39, v, 37.64);
    G.set('#426081').box(-14.39, 37.39, v, .377, .495, .044);
  }
}

// The hanging sign projects from the left of the great window.
function bracket(G) {
  G.push(-7.12, 38.19, 19.71, 0, -1.1);
  G.set(iron, .59, .47).box(-1.06, .46, 0, .107, 1.57, .307)
    .box(-.152, .8, 0, 1.93, .075, .094)
    .bar([-1.06, .08, 0], [-.58, .8, 0], .04)
    .tor(-.712, .973, 0, .171, .027, 4, 12, 0);
  for (const x of [-.36, .36]) G.cyl(x, .72, 0, .019, .193, 6);
  G.set(iron).box(0, 0, 0, 1.159, 1.313, .059);
  G.pop();
  G.set('#38322e').box(towers[0] - radius - .034, 36.58, 18.04, .068, .36, .57);
  G.set(gray).box(-17.04, 36.92, 19.637, .308, .56, .069);
}

function lettering(mesh) {
  const panel = (name, x, h, z, yaw, w, d, image) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), image);
    m.name = name;
    m.position.set(x, h, z);
    m.rotation.y = yaw;
    m.receiveShadow = true;
    mesh.add(m);
  };
  const black = '#22242c', white = '#eeeee6', red = '#ae2429';
  const cathedral = paintSign(419, 480, white, p => {
    p.fillStyle = black; p.font = 'bold 45px Georgia, serif';
    p.fillText("ST. JOHN’S", 210, 48, 370); p.fillText('CATHEDRAL', 210, 113, 375);
    p.fillText('Est. 1844', 210, 444);
    p.beginPath(); p.moveTo(124, 156); p.lineTo(296, 156);
    p.lineTo(296, 227); p.quadraticCurveTo(296, 302, 210, 391);
    p.quadraticCurveTo(124, 302, 124, 227); p.closePath();
    p.strokeStyle = black; p.lineWidth = 4; p.stroke();
    p.fillStyle = red; p.fillRect(201, 157, 18, 222); p.fillRect(124, 234, 171, 19);
    p.fillStyle = '#284684'; p.fillRect(125, 157, 76, 77);
    p.strokeStyle = white; p.beginPath(); p.moveTo(137, 169); p.lineTo(189, 222);
    p.moveTo(189, 169); p.lineTo(137, 222); p.stroke();
    p.fillStyle = white;
    for (let j = -2; j <= 2; j++) for (const d of sides) {
      const a = 163 + j * 12, b = 195 + j * d * 12;
      p.fillRect(a - 2, b - 6, 4, 12); p.fillRect(a - 6, b - 2, 12, 4);
    }
  }, 0);
  panel('st_johns_cathedral', -7.154, 38.19, 19.727, -1.1, 1.12, 1.279, cathedral);
  const plaque = paintSign(280, 176, '#332e2a', p => {
    p.fillStyle = '#dec6a0'; p.font = 'bold 41px Georgia, serif';
    ["St. John’s", 'Episcopal', 'Cathedral'].forEach((s, i) => p.fillText(s, 140, 36 + i * 52, 249));
  }, 0);
  panel('st_johns_plaque', towers[0] - radius - .075, 36.58, 18.04, -Q, .561, .352, plaque);
  const streetName = paintSign(940, 168, '#24655b', p => {
    p.strokeStyle = white; p.lineWidth = 6; p.strokeRect(4, 4, 932, 160);
    p.fillStyle = white; p.font = 'bold 107px sans-serif';
    p.fillText('← Cumberland', 364, 92, 664);
    p.font = 'bold 47px sans-serif'; p.fillText('AVE  SW', 814, 48); p.fillText('500', 815, 117);
  }, 0);
  const yieldSign = paintSign(302, 311, white, p => {
    p.fillStyle = '#eab138'; p.fillRect(0, 0, 302, 137);
    p.fillStyle = black; p.font = 'bold 34px sans-serif'; p.fillText('TURNING', 191, 39); p.fillText('VEHICLES', 191, 94);
    p.font = 'bold 87px sans-serif'; p.fillText('↰', 53, 69);
    p.lineWidth = 12; p.strokeStyle = red; p.beginPath(); p.moveTo(22, 174); p.lineTo(117, 174);
    p.lineTo(69, 257); p.closePath(); p.stroke();
    p.font = 'bold 29px sans-serif'; p.fillText('TO', 158, 216);
    p.beginPath(); p.arc(239, 166, 13, 0, Math.PI * 2); p.fill();
    p.strokeStyle = black; p.beginPath();
    p.moveTo(203, 218); p.lineTo(246, 186); p.lineTo(280, 214);
    p.moveTo(236, 195); p.lineTo(248, 230); p.lineTo(216, 278);
    p.moveTo(248, 230); p.lineTo(277, 279); p.stroke();
  }, 0);
  const stop = paintSign(244, 330, white, p => {
    p.fillStyle = black;
    ['LEFT TURN', 'ON RED', 'AFTER', 'STOP'].forEach((s, j) => {
      p.font = 'bold ' + [35, 49, 47, 76][j] + 'px sans-serif'; p.fillText(s, 122, 49 + j * 73, 216);
    });
  }, 0);
  const turn = paintSign(196, 246, white, p => {
    p.strokeStyle = black; p.lineWidth = 19; p.beginPath();
    p.moveTo(73, 173); p.lineTo(73, 98); p.lineTo(134, 98); p.stroke();
    p.fillStyle = black; p.beginPath(); p.moveTo(120, 72); p.lineTo(120, 124); p.lineTo(164, 98); p.fill();
    p.strokeStyle = red; p.lineWidth = 14; p.beginPath(); p.arc(98, 123, 87, 0, Math.PI * 2);
    p.moveTo(36, 61); p.lineTo(160, 185); p.stroke();
  }, 0);
  const names = ['cumberland_ave_sw', 'turning_vehicles_yield', 'left_turn_after_stop', 'no_right_turn'];
  signs.forEach(([x, h, z, w, d], i) => panel(names[i], x - .005, h, z + .037, -.118, w, d, [streetName, yieldSign, stop, turn][i]));
  const oneWay = paintSign(126, 222, white, p => {
    p.fillStyle = black; p.font = 'bold 41px sans-serif'; p.fillText('ONE', 63, 34); p.fillText('WAY', 63, 82);
    p.font = 'bold 108px sans-serif'; p.fillText('←', 63, 155);
  }, 0);
  panel('one_way', -17.04, 36.92, 19.682, 0, .295, .545, oneWay);
  const noEntry = paintSign(256, 256, white, p => {
    p.fillStyle = red; p.beginPath(); p.arc(128, 128, 123, 0, Math.PI * 2); p.fill();
    p.fillStyle = white; p.fillRect(25, 114, 206, 29);
    p.font = 'bold 34px sans-serif'; p.fillText('DO NOT', 128, 80); p.fillText('ENTER', 128, 178);
  }, 0);
  panel('do_not_enter', 7.772, 36.86, 19.282, -.91, .803, .803, noEntry);
}

export function stJohns(W, add) {
  const G = new Geo();
  church(G);
  parish(G);
  approaches(W, G);
  street(G, W);
  bracket(G);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'st_johns_episcopal_cathedral';
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    begin: 'if (aM.w == 13.) vOb *= vec3(2.9, 2.4, 2.9);',
    color: 'if (vM.w == 13.) diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb, .4);',
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
  lettering(mesh);
}
