// Daylight Building at Union and Walnut, April 2025. u runs east along
// Union and v south along Walnut. The mapped south edge is the awning,
// with the actual shopfront two metres further back under it.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { paintSign } from './signs.js';

const X = 10.3, Z = -176.3, A = .43, C = Math.cos(A), S = Math.sin(A), Q = Math.PI / 2;
const west = -47.96, east = .68, north = -30.13, south = -2.14;
const world = (u, y, v) => [X + u * C + v * S, y, Z - u * S + v * C];
const brick = g => g.set('#956343', .915, 0, 0, 16);
const stone = g => g.set('#b2aa9e', .87, 0, 0, 15);
const metal = g => g.set('#27252a', .53, .4);
const wood = g => g.set('#603527', .51, .14);
const ground = (W, u, v) => W.groundAt(X + u * C + v * S, Z - u * S + v * C);
const face = (g, x, y, z, w, h) => {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  g.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z]);
};

// Sashes sit behind the returns. The rear wall, exposed another storey
// by the falling grade, has two ranks of shaded windows below them.
function walls(g) {
  const random = rng(703);
  const fill = (l, r, b, t) => brick(g).box((l + r) / 2, (b + t) / 2, -.214, r - l, t - b, .428);
  function windows(l, r, b, t, openings, rear = false) {
    let edge = l;
    for (const [x, w, n, vent] of openings) {
      const left = x - w / 2, right = x + w / 2;
      fill(edge, left, b, t);
      edge = right;
      const h = t - b;
      const shut = rear || random() < .26;
      const shade = shut ? (random() < .5 ? '#7c8485' : '#737979')
        : ['#454949', '#444645', '#515458', '#504d45'][Math.floor(random() * 4)];
      const glow = !shut && random() < .13 ? -.146 : 0;
      const cut = shut ? b + h * (.68 + random() * .31) : b + h * (.42 + random() * .34);
      face(g.set(shade, .27, .33, glow), x, (cut + b) / 2, -.129, w, cut - b);
      face(g.set(shut ? '#494c50' : '#353338', .26, .29, glow), x, (t + cut) / 2, -.129, w, t - cut);
      stone(g).box(x, b + .011, -.033, w + .128, .103, .245);
      metal(g).box(x, t + .002, -.047, w + .12, .078, .197);
      if (!rear) {
        g.set('#65452f', .9, 0, 0, 16).box(x, t + .156, .015, w + .19, .238, .049);
        g.set('#554b46').box(x, b + .124, -.061, w, .049, .097);
      }
      g.set(rear ? '#514d4c' : '#817970', .64, .27);
      for (let j = 0; j <= n; j++) {
        const u = left + .031 + j / n * (w - .062);
        if (j === 0 || j === n) g.box(u, (b + t) / 2, -.094, .064, h, .083);
        else g.box(u, (b + t) / 2, -.092, .058, h, .053);
      }
      const bars = rear ? 2 : 4;
      for (let j = 1; j < bars; j++) face(g, x, b + j * h / bars, -.064, w, j === 2 ? .061 : .035);
      if (vent) {
        face(metal(g), x, b + .93, -.052, w - .092, .77);
        for (let k = 0; k < 6; k++) g.set('#999797').box(x, b + .61 + .12 * k, -.012, w - .114, .04, .101);
      }
    }
    fill(edge, r, b, t);
  }
  function upper(l, r, openings, top, base = 41.21) {
    fill(l, r, base, 42.36);
    windows(l, r, 42.36, 44.61, openings);
    fill(l, r, 44.61, top);
    g.set('#8e7a67').box((l + r) / 2, top, -.193, r - l + .036, .087, .503);
  }

  g.push(0, 0, south);
  const front = Array.from({ length: 17 }, (_, k) => [-.937 - k * 2.798, 1.97, 2]).reverse();
  front[0] = [-45.74, 3.26, 3];
  front[1] = [-42.63, 1.96, 2];
  upper(west, east, front, 46.634);
  g.set('#6a4431', .91, 0, 0, 16).box(-23.64, 44.775, .012, 48.5, .212, .053);
  g.pop();

  g.push(east, 0, 0, 0, Q);
  upper(-south, -north, [[5.58, 3.43, 4], [9.96, 1.87, 2], [13.64, 3.47, 3],
    [18.11, 3.31, 3], [21.88, 1.58, 2], [26.25, 3.22, 3]], 46.616);
  g.set('#674334', .92, 0, 0, 16).box(16.135, 42.137, .013, 27.91, .219, .069);
  fill(-south, -north, 33.2, 37.6);
  // Walnut plinth, photo A. Projected joints at 7.83, 8.81 and 9.78 m.
  // The sill stays level. More courses emerge as the sidewalk descends.
  const width = (-north + south) / 29;
  g.set('#655e55', .97).box(16.135, 36.315, .029, 27.99, 1.81, .076);
  for (let row = 0; row < 6; row++) {
    // First exposed block in each course, allowing overlap below grade.
    for (let i = [0, 5, 12, 17, 21, 25][row]; i < 29; i++) {
      const d = -south + (i + .5) * width;
      face(stone(g), d, 37.07 - .3 * row, .083, width - .015, .285);
    }
  }
  stone(g).box(16.135, 37.44, .046, 27.99, .36, .141)
    .box(16.135, 37.241, .072, 27.99, .057, .165);
  // Round opening below the second shop and the twin red hose connection
  // below the last. The partly obscured pipe depth is approximate.
  g.set('#332e28').cyl(10.30, 37.055, .09, .077, .017, 12, 1, Q);
  g.set('#74282a', .52, .37).cyl(27.6, 36.31, .205, .071, .285, 12, 1, Q)
    .cyl(27.6, 36.31, .336, .078, .348, 12, 1, 0, 0, Q);
  for (const d of [27.43, 27.77]) {
    g.cyl(d, 36.31, .359, .106, .135, 10, 1, Q);
    g.cyl(d, 36.31, .433, .089, .037, 8, 1, Q);
    g.box(d, 36.31, .464, .044, .044, .04);
  }
  // The last two windows on Walnut are above a sloping foundation.
  const breaks = [2.14, 6.61, 11.15, 15.73, 20.45, 24.92, 30.13];
  for (let k = 0; k < breaks.length - 1; k++) {
    const l = breaks[k], r = breaks[k + 1];
    const x = (l + r) / 2, w = r - l - .762;
    fill(l, l + .381, 37.6, 41.21);
    fill(r - .381, r, 37.6, 41.21);
    face(g.set(k < 2 ? '#333338' : '#384044', .185, .42, -.042), x, 38.57, -.123, w, 1.984);
    face(g.set(k % 2 ? '#252a2a' : '#212c34', .22, .41), x, 40.4, -.123, w, 1.7);
    for (let j = 0; j < 3; j++) {
      const d = x + (j - 1) * w / 3;
      face(g.set(j % 2 ? '#515154' : '#5d5c5d', .29, .284), d, 38.19, -.115, w / 3 - .049, .347);
      face(g.set('#282626', .254, .29), d, 38.111, -.103, w / 3, .073);
    }
    wood(g).box(x, 39.61, -.048, w, .168, .169);
    g.set('#43382e', .38, .4).box(x, 39.74, -.039, w, .047, .177);
    for (let i = 0; i <= 4; i++) face(metal(g), x + (w - .075) * (i / 4 - .5), 40.487, -.054, .047, 1.442);
    for (let i = 0; i <= 2; i++) face(metal(g), x + (w - .073) * (i / 2 - .5), 38.578, -.062, .047, 1.928);
    if (!k) {
      for (let j = 0; j < 8; j++) {
        const a = j * Q * .5;
        g.set('#e4d4b0', .47, 0, -.298).sph(3.21 + .421 * Math.cos(a), 40.225 + .421 * Math.sin(a), -.032, .108, 6, 4);
      }
    }
    if (k) stone(g).box(l, 37.885, .051, .53, 1.071, .191);
    g.set('#918e8b', .55, .44).box(x, 37.666, .041, w + .126, .076, .245);
  }
  g.pop();

  g.push(west, 0, 0, 0, -Q);
  fill(north, south, 32.28, 42.36);
  windows(north, south, 42.36, 44.61, [[-28.19, .74, 1], [-25.44, .89, 1],
    [-21.953, 1.91, 2], [-15.32, 1.914, 2], [-10.31, 1.969, 2], [-5.24, 2.72, 3]]);
  // The cap steps up toward the awning. The chimney stands on this wall.
  for (const [l, r, cap] of [[north, -25.46, 45.60], [-25.46, -20.6, 45.78],
    [-20.6, -16.7, 45.965], [-16.7, -10, 46.179], [-10, -5.72, 46.454], [-5.72, south, 46.804]]) {
    fill(l, r, 44.61, cap);
    g.set('#987d6b').box((l + r) / 2, cap, -.194, r - l, .093, .503);
  }
  g.pop();

  g.push(0, 0, north, 0, Math.PI);
  upper(-east, -west, Array.from({ length: 17 }, (_, k) => [1.025 + k * 2.805, 1.968, 2]), 45.142, 41.399);
  fill(-east, -west, 31.141, 37.391);
  const openings = [];
  for (let k = 0; k < 9; k++) {
    const x = .932 + k * 5.28;
    openings.push([x, 1.49, 1], [x + 1.84, 1.11, 1], [x + 3.291, 1.23, 1, k === 1]);
  }
  windows(-east, -west, 37.391, 39.223, openings, true);
  fill(-east, -west, 39.223, 39.44);
  windows(-east, -west, 39.44, 41.399, openings, true);
  g.set('#7a7877', .53, .38).box(23.583, 45.094, .262, 47.29, .223, .677);
  for (const x of [5.17, 16.24, 33.02]) {
    g.set('#918f8b', .51, .39).cyl(x, 39.38, .149, .081, 11.31, 6);
    for (let k = 0; k < 4; k++) metal(g).box(x, 35.676 + k * 2.495, .127, .174, .034, .261);
  }
  g.pop();
}

function rooftop(g) {
  // The membrane drains toward the shallow north gutter. Returns pick
  // out three higher cabinets at the Walnut end and the western chimney.
  g.set('#b4b1ae', .94, 0, 0, 5).box(-23.64, 45.637, -16.121, 48.235, .513, 27.806, -.039);
  brick(g).box(-47.387, 49.179, -17.953, 1.119, 9.318, 1.603);
  stone(g).box(-47.387, 53.862, -17.953, 1.199, .128, 1.679);
  g.set('#372c25').box(-47.387, 53.923, -17.953, .847, .039, 1.276);
  for (const [x, z, w, d, top] of [[-6.49, -7.51, 1.65, 1.51, 47.514], [-9.93, -11.02, 1.52, 1.682, 47.32],
    [-5.17, -13.27, .835, 1.262, 47.21], [-19.87, -16.15, 1.13, 1.28, 46.689],
    [-26.5, -16.25, 1.08, 1.09, 46.62], [-39.08, -17.102, .863, .963, 46.52]]) {
    g.roofUnit(() => {
      g.set('#959390', .58, .31).box(x, top - .652, z, w, 1.29, d).box(x, top, z, w + .094, .073, d + .097);
      metal(g).cyl(x, top + .044, z, Math.min(w, d) * .39, .056, 10);
    });
  }
}

const edges = [-47.96, -43.71, -38.73, -32.94, -26.27, -20.97, -15.62, -10.16, -5.11, .68];
const posts = [-47.654, -45.1, -38.73, -32.94, -26.27, -20.97, -15.62, -10.16, -5.11, .363];
const rails = [[-4.717, 1.217, -.174, 1.217, 24], [-4.762, -1.528, -4.762, 1.217, 18],
  [-.124, -.625, -.124, 1.217, 12]];

// Ground-floor walnut frames and large transoms. A and B see under
// the projecting roof from opposite ends. Give the displays some depth,
// with the darker partitions and the cabinets behind the front sashes.
function shops(g, W) {
  const random = rng(441);
  const lamps = () => g.set('#f4ba78', .43, 0, -.47);
  const pole = (x, y, z) => {
    metal(g).cyl(x, (y + 41.54) / 2, z, .092, 41.79 - y, 9, .845);
    g.cyl(x, y + .218, z, .129, .528, 9, .949);
    for (const h of [y + .103, y + .491, 41.224, 41.437]) g.cyl(x, h, z, .157, .077, 9);
    g.cyl(x, 41.349, z, .115, .169, 9, 1.363);
  };
  for (const x of edges) {
    const end = x === west || x === east;
    const u = x + (x === west ? .306 : x === east ? -.317 : 0);
    brick(g).box(u, 38.652, south - .267, end ? .632 : .416, 5.128, .539);
    stone(g).box(u, 37.146, south - .218, end ? .661 : .469, 2.492, .724);
    wood(g).box(u, 41.063, south + .04, end ? .676 : .498, .142, .178);
  }
  for (const u of posts) pole(u, ground(W, u, 1.133), 1.133);
  for (let k = 0; k < edges.length - 1; k++) {
    const left = edges[k] + (k ? .201 : .615);
    const right = edges[k + 1] - (k === edges.length - 2 ? .621 : .201);
    const x = (left + right) / 2, w = right - left;
    const y = ground(W, x, south), door = k === 0 || k === 2 || k === 4 || k === 6 || k === 8;
    const book = k === 4 || k === 5;
    const top = 39.722;
    g.push(x, 0, south);
    g.set('#332826', .7).box(0, (y + 41.25) / 2, -1.804, w + .05, 41.67 - y, .113);
    g.set('#503a2b', .7).box(-w / 2, (y + 41.25) / 2, -1.04, .153, 41.49 - y, 1.487);
    g.set('#655443', .68).box(0, y + .01, -1.061, w, .112, 1.509);
    // Sunlight on the far side of the square windows. The awning hides
    // most of the sky, leaving strips of pale brick above the rails.
    face(g.set(k % 2 ? '#514333' : '#5b4a34', .32, .38, -.071), 0, y + 1.433, -1.712, w, 2.889);
    for (let j = 0; j < 3; j++) {
      const u = w * ((j + .5) / 3 - .5);
      const h = y + 1.64 + random() * .379;
      face(g.set('#372c27', .33, .38, -.044), u, y + .806, -1.603, w / 3 - .03, 1.613);
      face(g.set('#b59365', .233, .39, -.14), u, h, -1.56, w / 3 - .069, .338);
      if (book) {
        const l = u - w / 6;
        wood(g).box(u, y + .69, -.846, w / 3, 1.419, .227);
        for (let m = 0; m < 3; m++) {
          g.set('#b48c65').box(u, y + .398 + m * .346, -.696, w / 3, .053, .204);
          for (let i = 0; i < 9; i++) {
            const h = .166 + random() * .148;
            const c = ['#dba456', '#a7502f', '#d8c3a5', '#315363', '#605063', '#4b3933'][Math.floor(random() * 6)];
            face(g.set(c, .68, .07, -.084), l + w * (i + .5) / 27, y + .42 + m * .346 + h / 2, -.622, w / 27 - .011, h);
          }
        }
      }
    }
    // Wood stiles, window seats and the door with a narrow brass pull.
    const dx = w / 3;
    for (let j = 0; j < 3; j++) {
      const u = (j - 1) * dx;
      if (door && j === (k === 8 ? 0 : 1)) {
        face(g.set('#342c28', .27, .27), u, (top + y) / 2, -.256, dx, top - y);
        face(g.set('#665040', .187, .45, -.046), u, y + 1.366, -.249, dx - .215, 1.625);
        wood(g).box(u, y + .294, -.18, dx, .499, .161);
        g.set('#be9767', .35, .49).box(u + dx * .375, y + 1.194, -.071, .043, .416, .094);
      } else {
        stone(g).box(u, y + .063, -.214, dx, .719, .537);
        wood(g).box(u, y + .467, -.132, dx, .084, .244);
      }
    }
    for (let i = 0; i <= 3; i++) {
      wood(g).box(-w / 2 + dx * i, (y + top) / 2, -.108, i === 0 || i === 3 ? .144 : .071, top - y + .03, .167);
    }
    metal(g).box(0, top + .004, -.004, w, .161, .13);
    wood(g).box(0, top, .029, w, .128, .112);
    g.set('#90573b', .64, .29).box(0, top + .078, .046, w, .036, .119);
    face(g.set(k % 3 === 0 ? '#645447' : '#493e34', .231, .415, -.074), 0, 40.519, -.117, w, 1.481);
    for (let i = 0; i < 8; i++) {
      const x = w * ((i + .5) / 8 - .5);
      const h = .199 + random() * .19;
      face(g.set(i % 3 ? '#987044' : '#c09967', .269, .326, -.161), x, 40.372, -.108, w / 8 - .015, h);
    }
    for (let i = 0; i <= 8; i++) metal(g).box((i / 8 - .5) * w, 40.512, -.065, .043, 1.426, .083);
    for (const h of [40.091, 40.397, 40.72]) face(metal(g), 0, h, -.012, w, .037);
    for (const u of [-w * .279, w * .279]) {
      metal(g).cyl(u, 40.406, -.471, .012, 1.71, 4);
      lamps().sph(u, 39.531, -.471, .121, 6, 4);
    }
    g.pop();
  }

  // The canopy edge is continuous across the block. A line of small
  // incandescent lights sits behind the repeating projecting blocks.
  g.set('#382c23').box(-23.61, 41.258, -3.121, 48.18, .114, 1.89);
  metal(g).box(-23.72, 41.644, -.362, 48.119, .38, 3.537);
  g.set('#47403a', .44, .31).box(-23.713, 41.821, -.358, 48.209, .112, 3.686);
  const ribs = (start, length, n, z) => {
    g.set('#715639', .54, .27).box(start + length / 2, 41.532, z, length, .256, .159);
    g.set('#9a7854', .65, .16).box(start + length / 2, 41.456, z + .078, length, .071, .045);
    for (let i = 0; i <= n; i++) {
      const x = start + length * i / n, large = i % 9 === 0;
      const h = large ? .498 : .358;
      g.set('#b5976e', .59, .2).box(x, 41.647 - h / 2, z + .076, large ? .163 : .096, h, .114);
      if (i < n && i % 2 === 0) {
        metal(g).box(x, 41.236, z - .418, .068, .501, .065);
        lamps().sph(x, 40.968, z - .418, .068, 5, 3, 1.231);
      }
    }
  };
  ribs(-47.713, 47.891, 81, 1.395);
  for (const side of [-1, 1]) {
    g.push(side === 1 ? .269 : -47.711, 0, -.354, 0, side * Q);
    ribs(-1.672, 3.344, 5, 0);
    g.pop();
  }
  for (const x of [-39.24, -23.81, -19.38]) {
    const v = x === -39.24 ? -.7 : x === -23.81 ? -.5 : -.29;
    metal(g).box(x, 41.337, v, .067, .356, .097);
    if (x === -23.81) g.box(x, 40.72, v, .145, .927, .893);
    else g.cyl(x, 40.71, v, x === -39.24 ? .466 : .428, .131, 20, 1, 0, 0, Q);
  }
  g.set('#6a858c', .52, .16).box(.348, 39.184, -2.063, .61, 1.596, .106)
    .box(.738, 39.184, -6.603, .114, 1.596, .536);
}

function patio(g, W) {
  const fence = (x, z, xx, zz, n) => {
    const a = ground(W, x, z), b = ground(W, xx, zz);
    for (const h of [.171, .875]) metal(g).bar([x, a + h, z], [xx, b + h, zz], .021);
    for (let i = 0; i <= n; i++) {
      const f = i / n, u = x + (xx - x) * f, v = z + (zz - z) * f;
      const h = a + (b - a) * f, post = i % 6 === 0;
      g.box(u, h + .46, v, post ? .063 : .022, post ? .949 : .722, .034);
    }
  };
  for (const r of rails) fence(...r);
  const chair = (x, z, turn) => {
    g.push(x, ground(W, x, z), z, 0, turn);
    metal(g).box(0, .457, 0, .392, .038, .383).box(0, .796, .165, .387, .157, .034);
    for (const s of [-1, 1]) g.box(s * .173, .405, .16, .026, .884, .03).box(s * .173, .225, -.164, .03, .463, .03);
    g.pop();
  };
  for (const [x, z] of [[-3.61, .281], [-1.338, .274], [-7.25, .249]]) {
    const h = ground(W, x, z);
    g.set('#4c3930', .68).box(x, h + .786, z, .817, .06, .679);
    metal(g).cyl(x, h + .391, z, .041, .78, 6).cyl(x, h + .041, z, .243, .088, 8);
    chair(x + .624, z, Q);
    chair(x - .624, z, -Q);
  }
  for (const x of [-3.922, -1.692]) {
    const y = ground(W, x, 1.19) + .958;
    g.set('#6d4733').box(x, y, 1.19, .79, .182, .22);
    for (let k = -1; k <= 1; k++) {
      g.set('#46572e').sph(x + k * .231, y + .124, 1.19, .128, 6, 3, .737);
      g.set(k ? '#c85334' : '#efe0ca').sph(x + k * .239, y + .223, 1.173, .057, 5, 3);
    }
  }
}

// Poses A and C see the pole at the Union corner from opposite sides.
// Both flat arms point out over Walnut.
const poles = [[3.38, -2.71, 46.271], [3.555, -39.08, 43.118]];
export const DAYLIGHT_LAMPS = poles.map(([u, v, y]) => world(u + 2.48, y - .072, v));

function street(g, W) {
  for (const [u, v, y] of poles) {
    const h = ground(W, u, v);
    metal(g).cyl(u, (y + h) / 2, v, .084, y - h + .122, 8, .731)
      .box(u + 1.21, y, v, 2.546, .096, .108)
      .box(u + 2.48, y - .005, v, .541, .105, .225)
      .cyl(u, h + .086, v, .18, .328, 8).cyl(u, h + .638, v, .116, 1.24, 9);
    g.set('#e1ce9c', .41, .08, -.89).box(u + 2.48, y - .072, v, .429, .041, .184);
  }
  const [x, z] = poles[0], [xx, zz] = poles[1];
  g.set('#919089', .64, .35)
    .box(x - .67, 40.543, z, 1.347, .293, .058)
    .box(x, 40.237, z + .618, .053, .274, 1.252)
    .box(x - .381, 39.673, z, .776, .062, .061)
    .cyl(x - .717, 39.712, z - .067, .431, .058, 8, 1, Q, Math.PI / 8)
    .box(x - .717, 39.217, z - .057, .529, .161, .057)
    .box(xx, 37.112, zz - .136, .418, .601, .052);
  // The planter and waste bin stand at the corner. The western
  // photograph also resolves the hydrant next to a blue collection box.
  const v = -.97, u = 3.469, h = ground(W, u, v);
  g.set('#777774', .94, 0, 0, 5).lathe([[.393, -.087], [.551, .067], [.589, .418],
    [.544, .581], [.441, .585], [.434, .486]], 12, u, h, v);
  g.set('#554338').cyl(u, h + .503, v, .46, .06, 11);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 8) * .361, x = u + r * Math.cos(a), z = v + r * Math.sin(a);
    g.set(i % 2 ? '#656b45' : '#687d57').sph(x, h + .624 - .191 * r, z, .19, 5, 3, 1.21);
    g.set(i % 3 ? '#e8d9c6' : '#a6494e').sph(x, h + .833 - .3 * r, z, .053, 5, 3);
  }
  const y = ground(W, 1.831, -9.689);
  metal(g).box(1.831, y + .391, -9.689, .594, .823, .602)
    .box(1.831, y + .938, -9.689, .657, .131, .63);
  g.set('#111111').box(1.831, y + .833, -9.689, .507, .126, .515);
  const post = ground(W, -41.42, 1.499);
  g.push(-41.42, post, 1.499);
  g.set('#203855', .61, .25).box(0, .624, 0, .701, .731, .617).cyl(0, .967, 0, .306, .699, 10, 1, 0, 0, Q);
  for (const a of [-.288, .288]) for (const b of [-.24, .24]) g.box(a, .126, b, .084, .367, .068);
  g.set('#111b24').box(0, .959, .303, .475, .089, .065);
  g.set('#b4b8b9').box(0, .763, .304, .241, .115, .036);
  g.pop().push(-44.958, ground(W, -44.958, 2.243), 2.243);
  g.set('#eab526', .46, .24).cyl(0, .36, 0, .101, .784, 8).cyl(0, .531, 0, .134, .168, 8)
    .cyl(0, .565, 0, .067, .381, 7, 1, 0, 0, Q).cyl(0, .115, 0, .15, .089, 8);
  g.set('#3679ab', .4, .31).dome(0, .726, 0, .133, 8, 3);
  g.pop();
}

function lettering(mesh) {
  const add = (name, x, y, z, w, h, yaw, ink) => {
    const board = new T.Mesh(new T.PlaneGeometry(w, h), ink);
    board.name = name;
    board.position.set(x, y, z);
    board.rotation.y = yaw;
    board.receiveShadow = true;
    mesh.add(board);
  };
  const panel = paintSign(318, 986, '#80a7bd', p => {
    const line = (text, font, y) => {
      p.font = font;
      p.fillText(text, 159, y, 294);
    };
    p.fillStyle = '#f5f1d9';
    line('SHOP IN THE', 'bold 36px serif', 43);
    line('DAYLIGHT', 'bold 135px serif', 133);
    line('B U I L D I N G', 'bold 31px sans-serif', 215);
    p.fillStyle = '#172f44';
    line('Clothes', 'italic bold 75px serif', 331);
    line('B O O K S', 'bold 61px sans-serif', 471);
    line('Food', 'italic bold 75px serif', 595);
    line('PHOTOGRAPHY', 'bold 52px serif', 728);
    line('Shopping!', 'italic bold 74px serif', 855);
  }, .15);
  add('daylight_union', .348, 39.184, -2.005, .61, 1.596, 0, panel);
  add('daylight_walnut', .801, 39.184, -6.603, .536, 1.596, Q, panel);

  const books = paintSign(448, 468, '#2e221e', p => {
    p.fillStyle = '#fde795';
    p.font = 'bold 74px sans-serif';
    p.fillText('UNION', 220, 71, 348);
    p.font = 'bold 444px serif';
    p.fillText('U', 212, 292, 353);
    p.fillRect(54, 119, 133, 185);
    p.fillRect(226, 228, 198, 46);
    p.fillStyle = '#49352b';
    p.font = 'bold 47px sans-serif';
    p.fillText('AVE', 120, 157, 120);
    p.font = 'bold 31px sans-serif';
    p.fillText('B O O K S', 325, 252, 179);
  }, .88);
  const med = paintSign(488, 488, 'transparent', p => {
    p.fillStyle = '#359d9b';
    p.beginPath();
    p.arc(244, 244, 240, 0, 2 * Math.PI);
    p.fill();
    p.fillStyle = '#112130';
    p.font = 'bold 220px sans-serif';
    p.fillText('S', 244, 191);
    p.lineWidth = 23;
    p.strokeStyle = p.fillStyle;
    p.beginPath();
    p.arc(244, 246, 103, 0, Math.PI);
    p.stroke();
    const curve = (line, a, step, radius) => {
      p.font = 'bold 35px sans-serif';
      p.save();
      p.translate(244, 244);
      p.rotate(a);
      for (const letter of line) {
        p.fillText(letter, 0, radius);
        p.rotate(step);
      }
      p.restore();
    };
    curve('SMILEY AESTHETICS', -.991, .124, -207);
    curve('MED SPA', .394, -.131, 201);
  }, .1);
  med.alphaTest = .5;
  for (const s of [-1, 1]) {
    add('union_ave_books', -23.81 + s * .078, 40.72, -.5, .89, .919, s * Q, books);
    add('smiley_aesthetics', -39.24 + s * .071, 40.71, -.7, .921, .921, s * Q, med);
  }

  const plate = (name, kind, number) => paintSign(742, 153, '#106554', p => {
    p.strokeStyle = p.fillStyle = '#f1f4ea';
    p.lineWidth = 7;
    p.strokeRect(9, 9, 724, 135);
    p.font = '64px sans-serif';
    p.fillText(kind + '  SW', 526, 49, 249);
    p.font = 'bold 62px sans-serif';
    p.fillText(number, 521, 109);
    p.font = '109px sans-serif';
    p.fillText(name, 194, 87, 322);
  }, .22);
  const [x, z] = poles[0], [xx, zz] = poles[1];
  const union = plate('Union', 'AVE', '500');
  const walnut = plate('Walnut', 'ST', '400');
  for (const s of [-1, 1]) {
    add('union_avenue', x - .67, 40.543, z + s * .035, 1.347, .293, s === 1 ? 0 : Math.PI, union);
    add('walnut_street', x + s * .032, 40.237, z + .618, 1.252, .274, s * Q, walnut);
  }
  const stop = paintSign(434, 586, 'transparent', p => {
    p.fillStyle = '#af282c';
    p.strokeStyle = '#f8efdf';
    p.lineWidth = 12;
    p.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k + .5) * Math.PI / 4;
      p.lineTo(217 + 216 * Math.cos(a), 218 + 216 * Math.sin(a));
    }
    p.closePath();
    p.fill();
    p.stroke();
    p.fillRect(74, 447, 286, 86);
    p.strokeRect(74, 447, 286, 86);
    p.fillStyle = '#fffaf2';
    p.font = 'bold 144px sans-serif';
    p.fillText('STOP', 217, 229, 374);
    p.font = 'bold 59px sans-serif';
    p.fillText('ALL WAY', 217, 493, 268);
  }, .22);
  stop.alphaTest = .5;
  add('daylight_all_way', x - .717, 39.574, z - .103, .862, 1.164, Math.PI, stop);
  const parking = paintSign(312, 448, '#efefdc', p => {
    p.fillStyle = '#21202a';
    p.font = 'bold 176px sans-serif';
    p.fillText('P', 156, 157);
    p.strokeStyle = p.fillStyle = '#922534';
    p.lineWidth = 9;
    p.strokeRect(9, 9, 294, 430);
    p.beginPath();
    p.arc(156, 152, 111, 0, 2 * Math.PI);
    p.moveTo(77, 73);
    p.lineTo(235, 231);
    p.lineWidth = 19;
    p.stroke();
    p.font = 'bold 64px sans-serif';
    p.fillText('ANYTIME', 156, 327, 283);
    p.font = 'bold 39px sans-serif';
    p.fillText('TOW AWAY ZONE', 156, 397, 283);
  }, .15);
  add('daylight_no_parking', xx, 37.112, zz - .17, .418, .601, Math.PI, parking);
}

// The coarse grid misses the full patio and much of both side walls.
// Leave a continuous aisle between the shop windows and the posts.
export function daylightWalk(W) {
  const fences = [];
  const block = (u, v, r, t, height) => {
    const [x, , z] = world(u, 0, v), [xx, , zz] = world(r, 0, t);
    const a = W.walkAt(x, z), b = W.walkAt(xx, zz);
    fences.push([x, z, xx, zz, Math.min(a, b) - .126, height + Math.abs(a - b) + .126]);
  };
  for (const v of [north, south]) block(west, v, east, v, 10);
  for (const u of [west, east]) block(u, north, u, south, 11.9);
  for (const [u, v, r, t] of rails) block(u, v, r, t, .973);
  for (const x of posts) block(x - .087, 1.133, x + .087, 1.133, 4.38);
  for (const [u, v] of poles) block(u - .099, v, u + .099, v, 8.02);
  return [[], fences];
}

export function daylight(W, add) {
  const g = new Geo();
  walls(g);
  rooftop(g);
  shops(g, W);
  patio(g, W);
  street(g, W);
  const mesh = add(g, X, 0, Z, A);
  mesh.name = 'daylight_building';
  mesh.material = lit();
  lettering(mesh);
}
