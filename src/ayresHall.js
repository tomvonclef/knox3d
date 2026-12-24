// Ayres Hall, University of Tennessee. Metres along the long axis of
// the two wings and across The Hill. The tower is offset to the north
// of the ridge line. Its openings are clear through in both directions.
import { campusGlobe } from './campusLamps.js';
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';

const A = .443, C = Math.cos(A), S = Math.sin(A), Q = Math.PI / 2;
const X = -511.5 - .22 * C, Z = 561 + .22 * S;
const point = (u, v) => [X + u * C + v * S, Z - u * S + v * C];
const grade = (W, u, v) => W.groundAt(...point(u, v));
const sides = [-1, 1], N = -8.54, D = 14.24, CENTER = 10.08, SHAFT = 6.36, AXIS = -1.91;
const BRICK = '#926353', STONE = '#f2e8d6', BASE = '#c9c4b9', METAL = '#343435', COPPER = '#558582';
const brick = (G, c = BRICK) => G.set(c, .89, 0, 0, 27);
const paver = (G, c) => G.set(c, .89, 0, 0, 16);
const stone = (G, c = STONE) => G.set(c, .84, 0, 0, 15);
const iron = G => G.set(METAL, .59, .48);
function pane(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}
function cover(G, l, r, n, s, y, h = y) {
  G.quad([l, y, n], [l, h, s], [r, h, s], [r, y, n]);
}
function wall(G, l, r, lo, hi) {
  pane(brick(G), (l + r) / 2, (lo + hi) / 2, r - l, hi - lo, 0);
}
// Divide each opening into individual stone lights, a transom and
// narrow metal sash bars. The three gallery floors have different grids.
function sash(G, x, y, count, width, h, divisions = 2) {
  const w = width / count;
  pane(stone(G), x, y, width + .367, h + .312, .026);
  for (const s of sides) pane(G, x + s * (width / 2 + .221), y + .172, .102, .423, .027);
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * w;
    const glass = shade(y > 53 ? '#819297' : '#526062', .49 + 1.01 * G.r());
    pane(G.set(glass, .18, .26), u, y, w - .164, h - .076, .048);
    G.set('#f6efde', .57, .17);
    for (const d of sides) pane(G, u + d * (w - .164) / 6, y, .022, h, .058);
    const bars = h > 2.42 ? 7 : 6;
    for (let j = 1; j < bars; j++) pane(G, u, y + (j / bars - .5) * h, w - .12, .024, .066);
  }
  stone(G, '#dcd2be');
  for (let j = 1; j < divisions; j++) {
    const b = divisions === 2 ? .5 * h - .773 : (.5 - j / 3) * h;
    G.box(x, y + b, .081, width + .242, .166, .153);
  }
  G.box(x, y - h / 2 - .074, .078, width + .417, .159, .157);
}
function checker(G, x, y, nx, ny, a, z) {
  stone(G);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if ((i + j) % 2 === 0) {
    pane(G, x + (i - (nx - 1) / 2) * a, y + (j - (ny - 1) / 2) * a, a, a, z);
  }
}
function shield(G, x, y, z, r) {
  stone(G, '#ac9e87').box(x, y, z, r * 1.5, r * 1.41, .12);
  stone(G).box(x, y + r * .127, z + .095, r * 1.1, r * .98, .161)
    .tri([x - r * .55, y - r * .352, z + .18], [x, y - r * .725, z + .18], [x + r * .55, y - r * .352, z + .18])
    .box(x, y + r * .619, z + .097, r * 1.238, .081, .201);
}

// The four clock faces and pointed openings repeat on all elevations.
// Hours and hands follow the afternoon reference, fixed for GLB too.
function dial(G) {
  const y = 77.47;
  stone(G, '#c4bba8').cyl(0, y, .081, 1.889, .258, 28, 1, Q);
  stone(G).cyl(0, y, .241, 1.632, .111, 28, 1, Q);
  iron(G).tor(0, y, .312, 1.58, .049, 4, 28, 0).tor(0, y, .317, 1.264, .026, 3, 28, 0);
  for (let j = 0; j < 12; j++) {
    const a = j * Q / 3;
    G.box(Math.sin(a) * 1.421, y + Math.cos(a) * 1.421, .328, .061, .245, .049, 0, 0, -a);
  }
  for (const [a, l, w, z] of [[2.269, 1.05, .153, .382], [2.094, 1.47, .088, .441]]) {
    G.box(Math.sin(a) * l * .386, y + Math.cos(a) * l * .386, z, w, l * 1.221, .069, 0, 0, -a);
  }
  G.cyl(0, y, .448, .181, .162, 9, 1, Q);
}
function lancet(G, x) {
  // A narrow throat just behind the splayed stone surround, with
  // two tracery lights and a transom high in the arch.
  for (const s of sides) {
    const l = x + .461 * s, r = x + .853 * s;
    stone(G, '#d9cebb').quad([r, 63.04, .026], [r, 72.22, .026], [l, 71.86, -.56], [l, 63.04, -.56]);
    G.set('#242120').quad([l, 63.04, -.56], [l, 71.86, -.56], [l, 71.86, -1.224], [l, 63.04, -1.224]);
    stone(G).box(x + 1.005 * s, 68.131, -.388, .322, 10.283, .891);
    G.bar([x, 71.44, -.511], [x + s * .429, 71.9, -.511], .057);
    for (let j = 0; j < 6; j++) {
      const edge = (t, a, z, h) => [x + s * a * (1 - t * t), h + a * (1.37 * t - .23 * t * t), z];
      const t = j / 6, b = (j + 1) / 6;
      const p = edge(t, .85, .025, 72.22), q = edge(b, .85, .025, 72.22);
      const r0 = edge(t, .461, -.56, 71.86), r1 = edge(b, .461, -.56, 71.86);
      stone(G, j % 2 ? '#baab91' : '#c8baa1').quad(p, q, r1, r0);
      stone(G).quad(p, q, [q[0], 73.24, .025], [p[0], 73.24, .025]);
      const a0 = edge(t, .461, -1.224, 71.86), b0 = edge(b, .461, -1.224, 71.86);
      G.set('#282524').quad(r0, r1, b0, a0)
        .quad(a0, b0, [b0[0], 73.187, -1.224], [a0[0], 73.187, -1.224]);
    }
  }
  stone(G).box(x, 69.94, -.509, .953, .178, .214)
    .box(x, 70.76, -.51, .108, 1.646, .151);
  for (const s of sides) {
    stone(G).tor(x + .236 * s, 71.311, -.507, .191, .039, 4, 7, 0, 0, 0, Math.PI)
      .tor(x + .2 * s, 69.651, -.524, .189, .046, 4, 7, 0, 0, 0, Math.PI);
  }
}
function towerFace(G) {
  for (const d of sides) {
    const x = d * 4.28;
    brick(G).box(x, 71.14, -.602, 4.16, 17.77, 1.204);
    stone(G).box(x, 80.083, -.616, 4.23, .158, 1.268);
    brick(G, '#895d4e').box(d * 4.84, 71.04, .089, 3.27, 17.93, .186);
    for (const y of [74.37, 77.01, 80.074]) stone(G, y === 74.37 ? BASE : STONE)
      .box(4.84 * d, y, .127, 3.322, y === 74.37 ? .414 : .171, .17);
    stone(G).box(d * 4.68, 72.96, .187, .607, 3.075, .143)
      .box(d * 4.68, 78.541, .188, .825, 2.822, .144);
    for (const y of [72.72, 75.41]) stone(G).box(d * 6.308, y, .197, .365, .216, .091);
    pane(stone(G, '#9f937c'), d * 4.68, 72.98, .144, 2.77, .262);
    pane(G, d * 4.68, 78.611, .194, 2.456, .265);
    stone(G).box(d * 2.2, 68.219, -.285, .454, 10.078, .611);
    lancet(G, d * 1.045);
    for (let i = 0; i < 4; i++) pane(stone(G), d * 2.472, 64.152 + 2.416 * i, .155, .666, .033);
    stone(G).box(d * 2.575, 77.4, -.027, .688, 4.138, .253);
    shield(G, d * 2.568, 77.57, .131, .401);
    for (let j = 0; j < 3; j++) pane(brick(G), d * 2.576, 78.392 + j * .326, .354, .171, .13);
  }
  stone(G).box(0, 67.878, -.373, .441, 10.764, .907);
  brick(G).box(0, 76.284, -.583, 4.4, 6.098, 1.166)
    .box(0, 79.54, -.541, 3.956, .511, 1.18);
  checker(G, 0, 74.072, 9, 3, .537, .021);
  stone(G).box(0, 79.842, -.534, 4.03, .169, 1.255)
    .box(0, 75.31, .081, 5.92, .196, .298);
  for (const x of [-2.651, 0, 2.651]) shield(G, x, 75.169, .24, .382);
  // The drip beneath each clock has a dark soffit and short stone
  // brackets, visibly distinct from the pale band above the checkerwork.
  stone(G, '#948d7e').box(0, 75.228, .236, 5.933, .074, .176);
  for (const x of [-1.76, -.802, .802, 1.76]) {
    stone(G, BASE).box(x, 75.134, .222, .192, .216, .198);
  }
  shield(G, 0, 79.939, .093, .442);
  dial(G);
}
function tower(G) {
  G.push(0, 0, AXIS);
  for (let i = 0; i < 4; i++) {
    G.push(0, 0, 0, 0, i * Q).push(0, 0, SHAFT);
    towerFace(G);
    // Only the lower openings show daylight from the opposite side
    // at lawn level. Line the *inside* of the four massive piers and
    // mullions in shadow, keeping the openings transparent from above.
    G.set('#1a191a', .96);
    for (const d of sides) {
      const l = d * 1.506, r = d * 5.16;
      pane(G, (l + r) / 2, 68.094, Math.abs(r - l), 10.212, -1.224);
      pane(G, d * 1.045, 69.936, .928, .223, -1.218);
      pane(G, d * 1.045, 70.916, .131, 1.746, -1.219);
    }
    pane(G, 0, 68.094, 1.168, 10.212, -1.224);
    G.pop().pop();
  }
  // Separate the open chamber from the closed clock housing.
  cover(G.set('#171619', .98), -5.54, 5.54, -5.54, 5.54, 73.185);
  cover(G.set('#524b45', .93), -5.54, 5.54, -5.54, 5.54, 63.056);
  cover(G.set('#8e877e'), -5.31, 5.31, -5.31, 5.31, 79.135, 78.819);
  G.set('#696962', .52, .43).cyl(.142, 79.995, -.516, .053, 2.19, 5);
  G.pop();
}

const northSill = 44.74, southSill = 44.87;
function lantern(G, x, y, z) {
  iron(G).box(x, y + .381, z, .143, .201, .166)
    .cyl(x, y + .315, z, .139, .13, 6, .63).cyl(x, y - .306, z, .143, .067, 6);
  G.set('#ffdc95', .43, .12, -.88).cyl(x, y, z, .108, .569, 6);
  for (const side of sides) iron(G).box(x + side * .078, y, z + .069, .021, .583, .027);
}
function doorway(G, y, w, n, entrance = false) {
  pane(stone(G), 0, y + 1.33, w + .22, 2.794, .018);
  for (let j = 0; j < n; j++) {
    const x = w * ((j + .5) / n - .5), b = w / n - .135;
    pane(G.set(entrance ? '#728286' : '#303435', .19, .42), x, y + 1.21, b, 1.918, .031);
    pane(G, x, y + 2.474, b, .392, .032);
    for (let k = 1; k < 5; k++) pane(stone(G), x, y + .25 + .385 * k, b, .022, .047);
    pane(G, x, y + 1.214, .019, 1.928, .053);
    if (entrance) for (const d of sides) pane(stone(G), x + (b / 2 - .047) * d, y + 1.21, .108, 2.735, .055);
    iron(G).box(x + (j % 2 ? -1 : 1) * (b / 2 + .021), y + 1.133, .084, .047, .272, .057);
  }
}
function portal(G, north) {
  // The south vestibule has an extra tier of transoms below the
  // fanlight. Its arch and the base of the oriel are higher.
  const sill = north ? northSill : southSill, lift = north ? 0 : 1.418;
  // The door is set behind the masonry. The pointed vault narrows
  // towards the threshold, with a patterned tile floor underneath.
  G.push(0, 0, -.739);
  pane(stone(G, BASE), 0, 47.579 + lift / 2, 4.52, 5.84 + lift, -.005);
  doorway(G, sill, 3.445, 4, true);
  if (!north) for (let j = -3; j <= 3; j++) {
    pane(G.set('#363431', .22, .32), j * .463, sill + 3.434, .372, .926, .028);
    pane(stone(G), j * .463, sill + 3.429, .028, .935, .042);
  }
  for (let j = -3; j <= 3; j++) {
    const h = 1.275 - j * j * .077;
    pane(G.set('#373637', .26, .39), j * .469, sill + lift + 2.848 + h / 2, .395, h, .023);
    pane(stone(G), j * .469, sill + lift + 2.844 + h / 2, .023, h, .047);
  }
  G.pop();
  stone(G, BASE).box(0, sill - .114, .545, 4.604, .227, 2.612);
  const tile = .189;
  for (let j = 0; j < 13; j++) for (let i = 0; i < 12; i++) {
    const x = (i - 6) * tile, z = -.731 + j * tile;
    cover(G.set((i + j) % 2 ? '#383839' : '#dedbd3'), x, x + tile, z, z + tile, sill + .006);
  }
  const arch = (i, r, h, z) => {
    const t = i * Q / 10, f = Math.sin(t);
    return [r * f, 47.27 + lift + h * Math.cos(t) * (1 - Math.abs(f) * .226), z];
  };
  const sections = [[1.766, 1.625, -.747], [1.786, 1.655, 1.307], [1.868, 1.754, 1.474],
    [1.966, 1.872, 1.55], [2.036, 1.876, 1.692], [2.101, 1.951, 1.774], [2.166, 2.114, 1.801]];
  for (let k = 1; k < sections.length; k++) {
    const a = sections[k - 1], b = sections[k];
    for (let i = -10; i < 10; i++) {
      const p = arch(i, ...b), q = arch(i + 1, ...b);
      stone(G, (i + k) % 2 ? '#bcae95' : '#cdbfa7').quad(arch(i, ...a), arch(i + 1, ...a), q, p);
      if (k === 1) {
        // Ribs along the vault and four transverse bands at the springs.
        const rib = (t, z) => arch(t, 1.749, 1.624, z);
        stone(G, BASE).quad(rib(i, -.732), rib(i + .158, -.732), rib(i + .158, 1.312), rib(i, 1.312));
        for (const z of [-.56, -.063, .434, .931]) {
          const band = (t, r) => arch(t, 1.734, 1.61, r);
          stone(G, '#cdc8bb').quad(band(i, z), band(i + 1, z), band(i + 1, z + .052), band(i, z + .052));
        }
      }
      if (k !== sections.length - 1) continue;
      stone(G).quad(p, q, [q[0], 50.392 + lift, q[2]], [p[0], 50.392 + lift, p[2]]);
      const [x, y, z] = arch(i + .5, 1.948, 1.832, 1.584);
      G.set('#978973').box(x, y, z, .111, .143, .112, 0, 0, .785);
    }
    for (const d of sides) {
      const p = arch(d * 10, ...a), q = arch(d * 10, ...b);
      stone(G, k % 2 ? '#b8ac99' : '#cfc0aa').quad(p, q, [q[0], sill, q[2]], [p[0], sill, p[2]]);
    }
  }
  stone(G).box(0, 50.402 + lift, .837, 4.421, .142, 2.054);
  shield(G, 0, 49.98 + lift, 1.89, .542);
  for (let i = -4; i <= 4; i++) if (i) stone(G, BASE).box(i * .494, 50.275 + lift, 1.882, .168, .21, .179);
  for (const d of sides) {
    lantern(G, 1.532 * d, sill + 2.174 + lift / 2, .398);
    iron(G).bar([d * 1.804, sill + 2.576 + lift / 2, .398], [d * 1.502, sill + 2.576 + lift / 2, .398], .024);
    if (north) G.set(d < 0 ? '#4d6059' : '#6c5b43', .71, .331).box(d * 1.762, 46.018, .387, .084, 1.257, .907);
    const x = d * 2.952;
    if (!north) lantern(G, x, 47.345, 1.962);
    brick(G).box(x, 47.443 + lift / 2, .859, 1.533, 5.961 + lift, 1.81);
    stone(G).box(x, 45.261, 1.008, 1.606, 1.184, 1.739)
      .box(x, 45.912, 1.137, 1.65, .128, 1.716)
      .box(x, 46.834 + lift, .959, 1.584, .187, 1.72)
      .box(x, 49.224 + lift, .925, 1.595, 2.798, 1.785);
    for (const k of sides) {
      stone(G).box(x + k * .595, 48.207 + lift / 2, 1.814, .309, 4.747 + lift, .239)
        .box(x + k * .358, 49.336 + lift, 1.852, .153, 2.705, .293)
        .bar([x, 51.069 + lift, 1.914], [x + k * .758, 50.521 + lift, 1.914], .129);
    }
    shield(G, x, 50.444 + lift, 1.953, .324);
  }
}
function oriel(G, n, north) {
  wall(G, -n / 2, n / 2, 50.424, 63.086);
  for (const y of north ? [51.035, 54.732, 58.858] : [54.732, 58.858]) {
    const upper = y > 57;
    sash(G, 0, y, n > 2 ? 4 : 1, n - .177, upper ? 2.871 : 2.716, upper ? 3 : 2);
  }
  stone(G).box(0, 60.61, .113, n + .139, .193, .255)
    .box(0, 63.076, .069, n + .142, .192, .289);
  for (const d of sides) G.box(d * (n / 2 - .037), 56.738, .064, .189, 12.55, .183);
  for (const s of sides) {
    const x = s * (n / 2 - .093);
    stone(G).box(x, 56.837, .046, .341, 12.415, .185);
    for (let j = 0; j < 8; j++) pane(G, x - .187 * s, 52.131 + j * 1.431, .162, .519, .031);
  }
  if (n < 2) return;
  G.box(0, 61.841, .052, 1.722, 2.341, .192).cyl(0, 61.81, .207, .749, .167, 20, 1, Q)
    .tor(0, 61.818, .317, .651, .059, 4, 20, 0);
  shield(G, 0, 61.808, .321, .456);
  for (let k = -2; k <= 2; k++) stone(G, BASE).box(k * 1.013, 60.523, .225, .189, .272, .163);
}
// The two front stacks share one continuous stone frame. The ground
// and first floor have separate surrounds. Small quoins key into the brick.
function stoneStack(G, x) {
  pane(stone(G), x, 56.937, 2.251, 7.296, .012);
  for (const d of sides) {
    for (const y of [53.663, 54.775, 55.81, 57.185, 58.645, 59.824]) {
      pane(G, x + d * 1.159, y, .228, .47, .017);
    }
    G.box(x + d * 1.044, 56.931, .041, .275, 7.195, .138);
    G.box(x + d * .793, 61.88, .053, .146, 2.293, .139);
  }
  stone(G, BASE).box(x, 62.773, .043, 1.633, .634, .114);
  for (const j of [-1, 0, 1]) {
    G.cyl(x + .483 * j, 62.747, .122, .153, .095, 7, 1, Q);
  }
  G.set('#695f52', .66, .22).box(x, 60.525, .148, 2.557, .154, .347);
  for (const j of [-1, 0, 1]) stone(G, BASE).box(x + j * 1.085, 60.48, .278, .184, .228, .143);
}
function entry(G, north) {
  for (const s of sides) {
    const x = 6.673 * s, mid = (CENTER + 2.135) / 2;
    wall(G, s * 2.134, s * CENTER, 40, 63.133);
    pane(stone(G, BASE), mid * s, 42.647, CENTER - 2.132, 5.316, .018);
    stoneStack(G, x);
    for (const y of [55.688, 58.278]) pane(stone(G), s * (CENTER - .177), y, .354, .411, .025);
    for (const y of [45.39, 49.56, 60.581]) {
      stone(G).box(s * mid, y, .028, CENTER - 2.116, y > 60 ? .328 : .152, .124);
    }
    sash(G, x, 46.927, north ? 2 : 4, north ? 1.962 : 2.379, 2.54);
    sash(G, x, 51.158, 1, 1.008, 2.277);
    sash(G, x, 54.771, 1, 1.074, 2.554);
    sash(G, x, 58.947, 2, 1.981, 2.961, 3);
    shield(G, x, 56.775, .058, .601);
    checker(G, x, 61.872, 3, 3, .517, .027);
    stone(G).box(x, 60.676, .082, 2.561, .207, .316);
    for (const d of sides) {
      shield(G, x + .93 * d, 60.617, .283, .227);
    }
    const a = [s * 2.246, 1.293], b = [s * 3.359, 0];
    face(G, s > 0 ? a : b, s > 0 ? b : a, l => { G.push(l / 2); oriel(G, l, north); G.pop(); });
    stone(G).tri([0, 62.961, -.123], [s * 3.389, 62.961, -.123], [s * 2.31, 62.961, 1.325]);
  }
  G.push(0, 0, 1.293);
  oriel(G, 4.492, north);
  G.pop();
  cover(stone(G, BASE), -2.31, 2.31, -.169, 1.318, 62.962);
  stone(G).box(0, 63.085, -.104, CENTER * 2 + .088, .177, .317);
  portal(G, north);
}

const SIDE = 46.588, END = 34.646, PEAK = (SIDE + END) / 2;
const GN = -16.954, GS = 14.558, WN = -4.555, WS = 10.743;
const sideDoor = 36.257;
function wingWall(G, l, top) {
  pane(stone(G, BASE), l / 2, 42.342, l, 6.297, 0);
  wall(G, 0, l, 45.49, top);
  stone(G, '#d3cabb').box(l / 2, 45.439, .042, l, .162, .193);
}
function windows(G, x, count, basement = false, door = false) {
  const w = count * 1.177;
  if (basement) sash(G, x, 43.56, count, w, 2.172);
  if (!door) sash(G, x, 46.975, count, w, 2.587);
  sash(G, x, 50.983, count, w, 2.531);
  sash(G, x, 54.124, count, w + .298, 2.174);
}
function gable(G, north, side) {
  const w = SIDE - END, mid = w / 2;
  wingWall(G, w, 56.436);
  brick(G).tri([0, 56.436, 0], [w, 56.436, 0], [mid, 61.552, 0]);
  for (const d of sides) {
    const x = mid + d * mid;
    const inner = !north && d === -side;
    // The inner end of the south gable steps into the high parapet.
    // Survey returns at 35.5 and 36.5 m put the caps at 58.87 and 58.4.
    const stop = inner ? 2.095 : 0;
    const foot = x - d * stop, h = 56.436 + (61.552 - 56.436) * stop / mid;
    stone(G, '#b5b2ab').bar([foot, h + .014, 0], [mid, 61.575, 0], .214, 4);
    if (!inner) {
      stone(G).box(x - d * .149, 56.314, .039, .324, .659, .199);
      continue;
    }
    brick(G).tri([x, 56.436, 0], [foot, h, 0], [x, h, 0])
      .box(x - d * .483, (58.707 + h) / 2, -.177, .966, 58.707 - h, .354);
    stone(G, '#b5b2ab').box(x - d * .488, 58.78, -.153, .976, .184, .45)
      .box(x - d * 1.537, 58.314, -.158, 1.141, .198, .451);
    // Pale block and short projecting spout at the change of level.
    const outlet = x - d * 1.554;
    stone(G).box(outlet, 57.375, .037, .892, 1.791, .145);
    stone(G, '#a79e8b').box(outlet, 57.681, .202, .392, .577, .262)
      .box(outlet, 57.361, .383, .214, .426, .436, -.415);
    pane(iron(G), outlet, 57.84, .241, .138, .337);
  }
  stone(G).box(mid, 56.451, .053, w, .188, .126)
    .box(mid, 58.391, .035, 1.474, 3.811, .137)
    .box(mid, 59.644, .091, 4.427, .169, .082)
    .box(mid, 60.316, .105, 2.695, .161, .079)
    .cyl(mid, 61.573, .021, .269, .39, 6);
  shield(G, mid, 58.664, .189, 1.056);
  // Drip over the shield and the two carved vertical borders.
  stone(G, '#a39c8d').box(mid, 59.452, .254, 1.693, .18, .296);
  for (const d of sides) stone(G, BASE).box(mid + d * .647, 58.694, .173, .119, 1.392, .304);
  if (north) {
    windows(G, mid, 5, true);
  } else {
    windows(G, mid + side * 1.972, 3, true);
    const x = mid + side * (sideDoor - PEAK);
    windows(G, x, 2, false, true);
    G.push(x, 0, .035);
    doorway(G, 45.378, 1.959, 2);
    stone(G).tor(0, 47.572, .129, 1.166, .188, 4, 16, 0, 0, 0, Math.PI);
    for (const d of sides) {
      stone(G).box(d * 1.101, 46.632, .055, .26, 2.476, .219);
      lantern(G, d * 1.472, 47.772, .142);
    }
    for (let k = -2; k <= 2; k++) pane(G.set('#41423e', .17, .31), k * .302, 48.083, .236, .771 - .081 * k * k, .094);
    G.pop();
  }
}
function outside(G, side) {
  const l = GS - GN;
  wingWall(G, l, 56.365);
  for (let i = -2; i <= 2; i++) {
    const x = l / 2 + 5.806 * i, door = i === -1;
    windows(G, x, !i ? 6 : Math.abs(i) === 1 ? 2 : 3, !door);
    if (door) {
      G.push(x, 0, .021);
      const h = side < 0 ? 42.185 : 41.935;
      doorway(G, h, 1.989, 2);
      for (const d of sides) lantern(G, d * 1.407, h + 2.227, .142);
      G.pop();
    }
  }
  for (const j of [.96, 10.94, l - 6.523]) G.set(COPPER, .53, .34).cyl(j, 49.123, .114, .066, 14.171, 6);
  G.set(COPPER, .55, .39).box(l / 2, 56.332, .144, l + .25, .191, .334);
}
function gallery(G, l) {
  wingWall(G, l, 55.682);
  const n = Math.round(l / 4.089);
  for (let k = 0; k < n; k++) windows(G, l * (k + .5) / n, 2);
  G.set(COPPER, .51, .42).box(l / 2, 55.493, .348, l + .052, .202, .356);
  for (const x of [.306, l - .306]) G.cyl(x, 50.092, .118, .072, 10.752, 7);
}
function shoulder(G, l, north, side) {
  const high = north ? 57.72 : 58.872;
  wingWall(G, l, high - .046);
  if (!north) {
    windows(G, l / 2, 4);
    for (let j = 1; j < 6; j++) pane(stone(G), l / 2 + side * (-l / 2 + j * l / 6), 58.219, .44, .87, .026);
    G.box(l / 2, 57.79, .037, l, .173, .118);
  } else if (l > 2.98) windows(G, l / 2, 2);
  stone(G).box(l / 2, high - .087, -.157, l, .184, .458);
}
function wing(G, side) {
  // Intersect the two pitched roofs. Continue the ridge into each
  // cross gable, leaving the three outer pitches visible beyond it.
  const x = a => side * a, pier = 27.662, nb = 30.743;
  const segment = (a, b, draw) => {
    const ends = [a, b].map(([u, v]) => [x(u), v]);
    if (side < 0) ends.reverse();
    face(G, ...ends, draw);
  };
  segment([SIDE, GN], [END, GN], () => gable(G, true, side));
  segment([SIDE, GS], [SIDE, GN], () => outside(G, side));
  segment([END, GS], [SIDE, GS], () => gable(G, false, side));
  segment([END, GN], [END, -5.66], l => {
    wingWall(G, l, 56.414);
    windows(G, l * .346, 3, true); windows(G, l * .763, 2, true);
    G.set(COPPER, .51, .42).box(l / 2, 56.344, .131, l, .159, .317);
  });
  segment([END, -5.66], [nb, -5.66], l => shoulder(G, l, true, side));
  segment([nb, -5.66], [nb, WN], l => shoulder(G, l, true, side));
  segment([nb, WN], [CENTER, WN], l => gallery(G, l));
  segment([CENTER, WS], [pier, WS], l => gallery(G, l));
  segment([pier, WS], [pier, GS], l => shoulder(G, l, true, side));
  segment([pier, GS], [END, GS], l => shoulder(G, l, false, side));
  const tile = G.set('#9e6250', .81, 0, 0, 16);
  for (const edge of [END - .114, SIDE + .114]) {
    tile.quad([x(edge), 56.387, GN], [x(edge), 56.387, GS], [x(PEAK), 61.389, GS], [x(PEAK), 61.389, GN]);
  }
  for (const [v, y, z, h] of [[-4.961, 55.524, .912, 60.222], [11.167, 55.545, 5.924, 60.182]]) {
    cover(G, x(CENTER), x(PEAK), v, z, y, h);
    for (let i = 1; i < 19; i++) {
      const a = i / 19;
      G.set('#8e4638', .79).box(x((CENTER + PEAK) / 2), y + (h - y) * a, v + (z - v) * a,
        PEAK - CENTER - .011, .044, .065);
    }
    G.set('#9e6250', .81, 0, 0, 16);
  }
  cover(G.set('#948f85'), x(CENTER), x(PEAK), .912, 5.924, 60.222, 60.182);
  cover(G, x(pier), x(END), 9.307, GS, 57.673);
  cover(G, x(nb), x(END), -5.66, -2.551, 57.615);
  // Infill the short vertical transitions between pitches.
  for (const [u, v, y, z, h] of [[END, 9.307, 57.673, GS, 56.386], [END, -5.66, 57.615, -2.551, 56.384],
    [pier, 7.216, 58.872, GS, 57.67]]) {
    brick(G).quad([x(u), y, v], [x(u), y, z], [x(u), h, z], [x(u), h, v]);
  }
  stone(G).box(x((pier + END) / 2), 58.781, 9.05, END - pier, .182, .478);
  brick(G).box(x((pier + END) / 2), 58.153, 9.137, END - pier, 1.119, .328);
  G.set('#898880').box(x(PEAK), 61.404, (GN + GS) / 2, .306, .172, GS - GN);
  for (const u of [12.41, 16.727, 25.58, 31.145]) {
    G.set('#bbb8af', .59, .32).box(x(u), 60.421, 2.132, u < 13 ? 2.782 : 1.774, .507, 1.42);
    G.set('#696762', .58, .26).box(x(u), 60.695, 2.132, 1.164, .061, .923);
  }
}
function center(G) {
  for (const d of sides) {
    G.push(0, 0, d < 0 ? N : D, 0, d < 0 ? Math.PI : 0);
    entry(G, d < 0);
    G.pop();
    G.push(d * CENTER, 0, D * .5 + N * .5, 0, d * Q);
    const wide = D - N;
    wall(G, -wide / 2, wide / 2, 40, 63.128);
    for (const s of sides) {
      for (const y of [55.688, 58.278]) pane(stone(G), s * (wide / 2 - .177), y, .354, .411, .025);
    }
    const x = (wide / 2 - 3.14) * d;
    stoneStack(G, x);
    sash(G, x, 54.733, 1, 1.052, 2.48);
    sash(G, x, 58.958, 2, 1.988, 2.941, 3);
    shield(G, x, 56.792, .07, .594);
    checker(G, x, 61.872, 3, 3, .517, .028);
    stone(G).box(0, 60.582, .046, wide, .327, .159)
      .box(0, 63.085, -.085, wide, .177, .291);
    G.pop();
  }
  cover(G.set('#97938a'), -CENTER, CENTER, N, D, 62.792, 62.117);
  tower(G);
}


// The north flights flare out towards the cross path. Their upper and
// lower ends are visible on the 2025 orthophoto. Rounded bends beneath
// foliage are approximate, with the rises fitted to the local terrain.
const hillside = [
  [[15.94, -65.88], [13.37, -63.31], [11.71, -60.27], [10.22, -56.23], [9.17, -51.51],
    [8.35, -46.97], [7.51, -42.61], [6.49, -38.51], [6.18, -34.82]],
  [[-18.48, -72.05], [-15.73, -69.87], [-13.92, -66.91], [-12.19, -62.66], [-11.22, -57.94],
    [-10.28, -53.13], [-9.29, -48.44], [-8.42, -43.88], [-7.42, -39.47], [-6.77, -34.71]],
  [[18.55, -97.02], [17.29, -92.61], [17.13, -88.46], [18.47, -84.53], [20.91, -80.44],
    [22.65, -76.77], [22.44, -73.99], [20.93, -71.45], [19.032, -69.545]],
  [[-21.39, -111.77], [-21.215, -107.63], [-20.287, -103.87], [-18.603, -99.61], [-17.33, -95.221],
    [-16.91, -91.347], [-17.847, -87.265], [-19.373, -83.322], [-20.96, -79.684], [-20.913, -75.41]]
];
function mix(a, b, t) { return a + (b - a) * t; }
function flight(G, path, width, rails, deck, fence) {
  // Meet adjacent treads on the angle bisector at each bend. The same
  // vertices locate the railings, their collisions and the walking ramp.
  const heads = path.slice(1).map(([x, y, z], i) => Math.atan2(x - path[i][0], z - path[i][2]));
  const nodes = path.map(([x, y, z], i) => {
    const a = heads[Math.max(0, i - 1)], b = heads[Math.min(i, heads.length - 1)], m = (a + b) / 2;
    const k = 1 / Math.cos((b - a) / 2);
    return r => [x + Math.cos(m) * r * k, y, z - Math.sin(m) * r * k];
  });
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1], q = path[i];
    deck(p, q, width);
    const section = (r, t) => {
      const a = nodes[i - 1](r), b = nodes[i](r);
      return a.map((v, j) => mix(v, b[j], t));
    };
    if (G) {
      const n = Math.max(1, Math.ceil((q[1] - p[1]) / .17));
      const edge = (d, j, h) => {
        const [u, , v] = section(d * width / 2, j / n);
        return [u, h, v];
      };
      for (let j = 0; j < n; j++) {
        const y = mix(p[1], q[1], (j + 1) / n), h = mix(p[1], q[1], j / n);
        const a = edge(-1, j, y), b = edge(1, j, y), c = edge(1, j + 1, y), d = edge(-1, j + 1, y);
        stone(G, j % 2 ? '#b4ab9b' : '#bab1a2').quad(a, d, c, b)
          .quad(edge(-1, j, h), a, b, edge(1, j, h));
        stone(G, '#948a7b').quad(a, d, edge(-1, j + 1, h - .533), edge(-1, j, h - .533))
          .quad(b, c, edge(1, j + 1, h - .533), edge(1, j, h - .533));
      }
    }
    for (const r of rails) {
      const a = section(r, 0), b = section(r, 1);
      fence(a, b, 1.05);
      if (!G) continue;
      const top = ([x, y, z]) => [x, y + .92, z];
      iron(G).bar(top(a), top(b), .031);
      const count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 1.65);
      for (let j = i === 1 ? 0 : 1; j <= count; j++) {
        const m = section(r, j / count);
        G.bar(m, top(m), .028);
      }
    }
  }
}
function globe(G, x, z, h) {
  stone(G, BASE).box(x, h - .174, z, .793, 1.86, .797)
    .box(x, h + .761, z, .871, .145, .889)
    .box(x, h + 1.364, z, .534, 1.18, .54);
  iron(G).cyl(x, h + 1.969, z, .181, .106, 8);
  G.set('#dad7ca', .36, .07, -.947).sph(x, h + 2.297, z, .341, 10, 6);
  iron(G).tor(x, h + 2.297, z, .344, .023, 3, 12)
    .tor(x, h + 2.297, z, .344, .016, 3, 12, 0);
}
// The globes beside the main walk sit about 5.6 m above grade. The
// banner arms face one another at the first pair of posts. The outer
// posts at the gable ends follow the two side paths.
export function ayresBeds(row) {
  // Low borders around the base of the tower. Leave the stiles at the
  // side doors, both lamp bases and the stairs clear.
  for (const d of sides) {
    row(point, 3.29 * d, 16.51, 8.12 * d, 16.51, .79, .671);
    row(point, 6.25 * d, 17.49, 7.62 * d, 17.49, 1.26, .82);
    row(point, 11.44 * d, 16.28, 14.29 * d, 16.28, 1.13, .71);
    row(point, 11.62 * d, 17.56, 13.04 * d, 17.56, 2.94, 1.32);
  }
}

// The steps end at the crosswalk. The clipped evergreen border turns
// along the outside of the western arm, short of the nearest globe.
export function westAyresBeds(row) {
  row(point, -47.29, 17.702, -40.07, 17.702, 1.494, .968);
  row(point, -47.49, 15.519, -47.49, 17.02, 1.262, .922);
  row(point, -42.41, 16.459, -39.019, 16.459, 1.92, .904);
  row(point, -34.12, 16.435, -30.369, 16.435, 1.239, .678);
}

const lawnPosts = [
  [-9.75, 35.73, 50.33, 1], [10.23, 35.55, 50.37, -1],
  [23.91, 41.69, 50.45, -1], [-27.8, 21.94, 50.26], [27.84, 21.94, 50.38],
  [-41.36, 19.92, 49.13], [41.36, 19.92, 49.53]
];
export const AYRES_LAMPS = lawnPosts.map(([u, v, h]) => {
  const [x, z] = point(u, v);
  return [x, h, z];
});

function lawn(G, W) {
  for (const [u, v, h, side] of lawnPosts) {
    G.push(u, 0, v);
    campusGlobe(G, grade(W, u, v), h);
    if (side) {
      for (const dh of [-.82, -2.5]) {
        G.set('#b3b3a1', .52, .41).box(side * .365, h + dh, 0, .726, .024, .024);
      }
      G.set('#de792c', .92).box(side * .385, h - 1.66, 0, .586, 1.656, .012);
    }
    G.pop();
  }
}

function volunteerBanners(mesh) {
  const ink = paintSign(252, 720, '#ec832b', p => {
    p.translate(252, 0);
    p.rotate(Q);
    p.textAlign = 'left';
    p.fillStyle = p.strokeStyle = '#fff1d4';
    p.font = 'italic bold 41px sans-serif';
    p.fillText('IT TAKES A', 47, 69, 275);
    p.font = 'bold 98px sans-serif';
    p.lineWidth = 3;
    p.strokeText('VOLUNTEER', 43, 148, 625);
  }, 0);
  const cloth = new T.PlaneGeometry(.586, 1.656);
  for (const [i, [u, v, h, side]] of lawnPosts.entries()) {
    if (!side) continue;
    for (const d of sides) {
      const m = new T.Mesh(cloth, ink);
      m.name = 'volunteer_' + i + (d > 0 ? '_south' : '_north');
      m.position.set(u + side * .385, h - 1.66, v + d * .012);
      if (d < 0) m.rotation.y = Math.PI;
      m.receiveShadow = true;
      mesh.add(m);
    }
  }
}

const flag = [0, 32.59];
function flagstaff(G, h) {
  G.push(flag[0], 0, flag[1]);
  iron(G).cyl(0, (h + 57.32) / 2, 0, .105, 57.32 - h, 8, .51)
    .cyl(0, h + .149, 0, .266, .551, 8, .68).sph(0, 57.404, 0, .093, 8, 5);
  // Narrow folds in the hanging flag. The canton is beside the pole.
  const corner = (i, j) => [.113 + .113 * j + .182 * Math.sin(.91 * i) - .054 * i,
    57.19 - i * .284 - j * .056, .083 + Math.sin(j * .992 + i * .617) * (.052 + .016 * i)];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) {
    G.set(i < 4 && j < 7 ? '#273c61' : j % 2 ? '#e8e4dd' : '#983044', .89)
      .quad(corner(i, j), corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j));
  }
  G.pop();
}
function approaches(W, G) {
  const decks = [], fences = [];
  const xyz = ([x, y, z]) => { const [u, v] = point(x, z); return [u, y, v]; };
  const deck = (p, q, width) => decks.push([...xyz(p), ...xyz(q), width]);
  const fence = ([x, y, z], [u, h, v], tall) =>
    fences.push([...point(x, z), ...point(u, v), Math.min(y, h) - .12, tall + Math.abs(y - h) + .145]);
  for (const path of hillside) {
    const ramp = path.map(([x, z]) => [x, grade(W, x, z) + .152, z]);
    flight(G, ramp, 3.344, [-1.554, 0, 1.554], deck, fence);
  }
  const lower = [0, 43.971, -17.114], upper = [0, northSill, -14.71];
  flight(G, [lower, upper], 17.778, [-2.23, 2.23], deck, fence);
  deck(upper, [0, northSill, N], 17.77);
  if (G) {
    stone(G, '#b1a597').box(0, 44.493, (upper[2] + N) / 2, 18.575, .494, N - upper[2]);
    // Basket-weave panel flanked by the two stone strips on the landing.
    const b = .253, n = -14.265;
    cover(stone(G), -8 * b, 8 * b, n, n + b * 12, northSill + .009);
    for (let j = 0; j < 12; j++) for (let i = -8; i < 8; i++) {
      const x = b * i, z = n + j * b;
      paver(G, (j + i) % 2 ? '#945444' : '#9d5f4b');
      for (let k = 0; k < 3; k++) {
        const l = k * b / 3 + .007, r = l + b / 3 - .014;
        if ((i + j) % 2) cover(G, x + l, x + r, z + .009, z + b - .009, northSill + .017);
        else cover(G, x + .009, x + b - .009, z + l, z + r, northSill + .017);
      }
    }
    for (const i of [-4, -3, -2, 2, 3, 4]) for (let j = 0; j < 2; j++) {
      cover(paver(G, '#905a43'), i * 1.974 - .912, i * 1.974 + .912, -14.572 + j * 2.012, -12.737 + j * 2.012, northSill + .011);
    }
  }
  for (const d of sides) {
    const x = d * 9.115, z = -15.03;
    fence([x, lower[1], z], [x, northSill, N], 1.132);
    fence([x, lower[1], z], [15.75 * d, lower[1], z], 1.683);
    if (G) {
      globe(G, x, z, northSill);
      const mid = d * 12.467;
      stone(G, BASE).box(x, 44.764, -11.746, .481, 1.716, 6.581)
        .box(mid, 44.384, z, 6.612, 1.111, .442)
        .box(mid, 45.514, z, 6.651, .177, .452)
        .box(15.755 * d, 44.743, z, .723, 1.849, .628);
      for (let i = 1; i < 16; i++) {
        const u = x + d * i * .416;
        G.cyl(u, 45.179, z, .179, .499, 4, .58).box(u, 45.366, z, .234, .116, .242);
      }
    }
    const u = sideDoor * d, base = [u, grade(W, u, 19.347) + .043, 19.347], landing = [u, 45.378, 17.483];
    flight(G, [base, landing], 2.031, [-.95, .95], deck, fence);
    deck(landing, [u, 45.378, GS], 2.031);
    if (G) {
      stone(G, BASE).box(u, 45.085, (GS + landing[2]) / 2, 2.035, .586, landing[2] - GS)
        .box(u - 3.681 * d, 45.134, 17.276, 5.333, .614, .33);
    }
    fence([u - d, 44.792, 17.276], [u - 6.334 * d, 44.792, 17.276], .619);
  }
  const h = grade(W, ...flag);
  fence([flag[0] - .117, h, flag[1]], [flag[0] + .117, h, flag[1]], 12.78);
  if (G) flagstaff(G, h);
  return [decks, fences];
}

// Two bronze plaques tucked under the lamps inside the north entry.
// The eastern one depicts the hall. Across from it is the Board list.
// Only the headings are transcribed. Individual rows and seals are relief.
function plaqueMaterial(east) {
  return paintSign(640, 900, east ? '#678078' : '#726953', p => {
    const random = rng(east ? 1919 : 1921);
    for (let i = 0; i < 1486; i++) {
      p.fillStyle = i % 2 ? '#b6c7ae28' : '#273a3424';
      p.beginPath(); p.arc(random() * 640, random() * 900, 1 + 14 * random(), 0, Q * 4); p.fill();
    }
    p.font = 'bold 26px serif';
    for (const [color, a] of [['#30352e', 2], ['#c0b89b', -1]]) {
      p.fillStyle = p.strokeStyle = color;
      for (const [inset, w] of [[8, 6], [17, 2], [24, 3]]) {
        p.lineWidth = w; p.strokeRect(inset + a, inset + a, 640 - 2 * inset, 900 - 2 * inset);
      }
      function line(t, x, y, w) { p.fillText(t, x + a, y + a, w); }
      function seal(x, y, r) {
        for (const d of [1, .83, .58]) {
          p.beginPath(); p.arc(x + a, y + a, r * d, 0, 4 * Q); p.stroke();
        }
      }
      function entries(y, count, dy = 17) {
        for (let j = 0; j < count; j++) {
          p.fillRect(72 + a, y + j * dy + a, 138 + (j * 57) % 112, 4);
          p.fillRect(412 + a + (j % 3) * 23, y + j * dy + a, 161 - (j % 3) * 23, 4);
        }
      }
      if (east) {
        line('1919', 106, 133, 79); line('1921', 537, 133, 79);
        p.fillRect(239 + a, 171 + a, 162, 4);
        p.fillRect(239 + a, 124 + a, 162, 5);
        for (let i = 0; i < 8; i++) p.fillRect(248 + 20 * i + a, 128 + a, 6, 43);
        p.strokeRect(308 + a, 61 + a, 24, 62);
        line('PRESIDING OFFICERS AND MEMBERS OF THE', 320, 239, 479);
        line('EDUCATIONAL AND AGRICULTURAL COMMITTEES', 320, 267, 479);
        line('OF THE SIXTIETH GENERAL ASSEMBLY OF THE', 320, 295, 479);
        line('STATE OF TENNESSEE WHEN SENATE BILL', 320, 323, 479);
        line('NUMBER 728 PROVIDING FOR THIS BUILDING,', 320, 351, 479);
        line('WAS ENACTED', 158, 379, 159);
        line('HON. T. C. RYE, GOVERNOR', 320, 432, 352);
        line('SPEAKER OF SENATE', 320, 463, 271); entries(483, 1);
        line('SPEAKER OF HOUSE', 320, 518, 264); entries(539, 1);
        line('EDUCATIONAL COMMITTEE', 320, 572, 331); entries(598, 5);
        line('AGRICULTURAL COMMITTEE', 320, 702, 343); entries(727, 4);
        seal(320, 828, 39); seal(161, 827, 21); seal(476, 827, 21);
      } else {
        line('1919 — 1921', 320, 103, 215);
        line('BOARD OF', 320, 145, 229); line('TRUSTEES', 320, 181, 227);
        seal(131, 149, 47);
        line('EX-OFFICIO MEMBERS', 320, 282, 329); entries(309, 4); entries(408, 10);
        line('KNOXVILLE MEMBERS', 172, 603, 208); line('MEMPHIS MEMBERS', 482, 603, 186);
        entries(623, 2);
        line('OFFICERS OF BOARD', 320, 679, 291); entries(705, 3);
        line('BUILDING COMMITTEE', 320, 781, 288); entries(808, 3);
      }
    }
  }, 0);
}
function plaques(mesh) {
  for (const d of sides) {
    const plate = new T.Mesh(new T.PlaneGeometry(.862, 1.218), plaqueMaterial(d > 0));
    plate.name = d > 0 ? 'ayres_general_assembly' : 'ayres_board_of_trustees';
    plate.position.set(1.712 * d, 46.018, N - .387);
    plate.rotation.y = -d * Q;
    mesh.add(plate);
  }
}

export function ayresWalk(W) {
  return approaches(W);
}
export function ayresHall(W, add) {
  const G = new Geo();
  G.r = rng(1921);
  center(G);
  for (const side of sides) wing(G, side);
  approaches(W, G);
  lawn(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.material = lit();
  mesh.name = 'ayres_hall';
  volunteerBanners(mesh);
  const walls = [];
  for (const d of sides) {
    const p = [[0, N], [CENTER, N], [CENTER, WN], [30.743, WN], [30.743, -5.66], [END, -5.66],
      [END, GN], [SIDE, GN], [SIDE, GS], [27.662, GS], [27.662, WS], [CENTER, WS], [CENTER, D], [0, D]];
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1], [u, v] = p[i];
      walls.push([d * x, z, d * u, v, 39.2, i <= 2 || i > 11 ? 63.16 : 56.34]);
    }
  }
  mesh.userData.solidWalls = walls;
  plaques(mesh);
}
