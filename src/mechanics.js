// Mechanics' Bank and Trust, 612 South Gay. Same frame as the Arcade,
// with u increasing south along the street. The stone face, upper recess,
// cornices and roof levels are measured independently of the lot outline.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, face } from './crossover.js';
import { glazed } from './courtblock.js';
import { rect, hole, solid } from './market.js';
import { ring, teeth, poly, up } from './church.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const X = 289.075, Z = -115.435, yaw = -1.13898, U = -18.39;
const a = 4.677, ashlar = '#c5bcae', cap = '#d9d0bf', dark = '#343335';
const stone = (g, c = ashlar) => g.set(c, .87, 0, 0, 15);
const brick = (g, c) => g.set(c, .94, 0, 0, 16);

// The building extends beyond the recorded footprint on the alley side.
// Close that strip and the short infill at the Burwell end.
export function mechanicsWalk() {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const at = (u, v) => [X + (u + U) * c + v * s, Z - (u + U) * s + v * c];
  const p = [[-6, -.66], [-a, -.66], [-a, -.1], [a, -.1], [a, -21.9],
    [5.07, -21.9], [5.07, -42.92], [3.4, -42.92]];
  return [[], p.slice(1).map((q, i) => [...at(...p[i]), ...at(...q), 32, 24])];
}

function opening(g, r, wall, x, bottom, w, h, z, rows, frame) {
  wall.holes.push(hole(x, bottom, w, h));
  glazed(g, r, x, bottom + h / 2, w, h, 1, rows, { z, frame, blind: .045, on: .135 });
  stone(g, cap).box(x, bottom - .022, z + .084, w + .081, .065, .234);
}

function balustrade(g, y) {
  stone(g).box(0, y, -.542, 3.214, .128, .771);
  for (const s of [-1, 1]) {
    g.box(s * 1.399, y + .285, -.363, .464, .549, .352);
    stone(g, cap).box(s * 1.399, y + .543, -.363, .518, .082, .415);
    for (let j = 0; j < 5; j++) {
      const x = s * (.189 + .213 * j);
      g.lathe([[.055, .055], [.078, .135], [.044, .283], [.062, .409]], 7, x, y, -.357);
    }
  }
  g.box(0, y + .449, -.356, 2.484, .092, .253)
    .box(0, y + .521, -.351, 2.465, .057, .297);
  stone(g, '#baad9b').cyl(0, y + .299, -.225, .162, .112, 9, .83, Math.PI / 2);
  stone(g, cap).box(0, y + .426, -.195, .313, .108, .128);
}

function upper(g, r) {
  const wall = rect(-a, 41.862, a, 57.438);
  wall.holes.push(hole(0, 42.041, 3.253, 13.786));
  const back = rect(-1.65, 41.937, 1.65, 55.997);
  for (const s of [-1, 1]) {
    for (const [y, top, n] of [[42.354, 44.53, 2], [46.151, 48.26, 2], [49.6, 51.78, 3], [53, 55.134, 3]]) {
      const x = 3.188 * s;
      opening(g, r, wall, x, y, 1.226, top - y, -.602, n, '#676568');
      stone(g, cap).box(x, top + .069, -.42, 1.468, .153, .114);
    }
    const x = .726 * s;
    for (const [y, top] of [[42.84, 44.47], [46.06, 48.17], [49.73, 51.54], [52.82, 54.84]]) {
      opening(g, r, back, x, y, 1.04, top - y, -1.269, 2, dark);
    }
    stone(g).box(s * 1.75, 48.946, -.428, .277, 13.799, .147)
      .box(s * 1.474, 48.953, -.901, .27, 13.707, .479);
    // Carved tablets between the two lower stories.
    stone(g, '#b5a898').box(x, 45.299, -1.109, .91, .612, .078);
    stone(g, ashlar).box(x, 45.299, -1.08, .812, .517, .059);
    for (const k of [-1, 1]) {
      g.box(x + k * .419, 45.299, -1.045, .06, .32, .067);
      g.box(x, 45.299 + k * .27, -1.04, .663, .054, .065);
    }
  }
  stone(g);
  solid(g, wall, -1.105, .68);
  solid(g, back, -1.395, .29);
  g.box(0, 48.988, -1.002, .387, 12.563, .246);
  balustrade(g, 42.032);
  balustrade(g, 48.781);
  stone(g, '#ac9d88').box(0, 48.582, -.541, 3.219, .266, .652);
  stone(g, cap);
  teeth(g, -1.58, 1.58, 48.601, -.194, .158, .102, .196, .122);
  // Keystone and the long corbel below the head of the recess.
  solid(g, poly([[-.23, 55.646], [.23, 55.646], [.364, 56.263], [-.364, 56.263]]), -.651, .533);
  g.box(0, 55.354, -.523, .382, .684, .552).box(0, 55.033, -.579, .301, .119, .562);
  for (const s of [-1, 1]) teeth(g, 1.132 * s - .749, 1.132 * s + .749, 55.982, -.347, .443, .253, .24, .285);
}

function capital(g, x, z) {
  stone(g, cap).box(x, 40.454, z, .689, .119, .465)
    .box(x, 40.294, z, .432, .209, .419);
  for (const s of [-1, 1]) {
    g.cyl(x + s * .231, 40.346, z + .187, .101, .152, 9, 1, Math.PI / 2);
    stone(g, '#a59784').cyl(x + s * .231, 40.346, z + .263, .061, .019, 8, 1, Math.PI / 2);
    stone(g, cap).cyl(x + s * .231, 40.346, z + .279, .031, .029, 7, 1, Math.PI / 2);
  }
}

function lantern(g, x) {
  const iron = '#302e2a';
  g.set(iron, .5, .41).box(x, 37.143, -.166, .152, .284, .283)
    .cyl(x, 36.935, -.016, .034, .213, 7, 2.5)
    .cyl(x, 37.351, -.016, .158, .126, 8, .24)
    .cyl(x, 37.443, -.016, .037, .102, 7, .63);
  g.set('#c6b293', .3, .17, -.74).cyl(x, 37.16, -.016, .09, .275, 8, 1.52);
  for (let j = 0; j < 4; j++) {
    g.push(x, 37.16, -.016, 0, j * Math.PI / 2);
    g.set(iron, .6, .25).box(0, 0, .116, .023, .293, .019, .168);
    g.pop();
  }
}

function entrance(g, r) {
  // Slender sidelights and a three-pane transom below an independent arch.
  glazed(g, r, 0, 36.257, .915, 2.22, 1, 2, { z: -.536, frame: '#99866d', blind: 0 });
  g.set(cap).box(0, 35.23, -.488, .936, .311, .102).box(0, 37.416, -.501, .947, .131, .087);
  glazed(g, r, 0, 37.672, .945, .402, 1, 1, { z: -.569, frame: cap, blind: 0 });
  for (const s of [-1, 1]) {
    glazed(g, r, s * .634, 36.503, .319, 2.731, 1, 1, { z: -.562, frame: cap, blind: 0 });
    g.set(cap).box(s * .448, 36.476, -.476, .106, 2.792, .128)
      .box(s * .814, 36.481, -.45, .078, 2.791, .234)
      .box(s * .642, 37.413, -.481, .337, .064, .112);
  }
  g.set('#99794a', .35, .56).box(.332, 36.157, -.382, .036, .399, .125);
  stone(g).box(0, 34.817, -.243, 1.804, .491, .82);
  g.set('#413d39', .12, .38, -.073).box(0, 38.922, -.586, 1.866, 2.086, .125);
  g.set('#695b4d', .59, .39);
  ring(g, 0, 39.017, .892, .842, -.551, .117);
  for (const s of [-1, 1]) g.box(s * .863, 38.49, -.473, .059, 1.057, .086);
  for (let i = -4; i <= 4; i++) {
    const x = i * .182, h = Math.sqrt(.84 ** 2 - x * x);
    g.box(x, 38.522 + h / 2, -.501, .018, .99 + h, .028);
  }
  g.box(0, 39.017, -.482, 1.714, .028, .029);
  for (let j = 0; j < 9; j++) {
    const side = (k, rad) => {
      const theta = Math.PI * (j + k) / 9;
      return [Math.cos(theta) * rad, 39.017 + Math.sin(theta) * rad];
    };
    stone(g, j === 4 ? cap : ashlar);
    solid(g, poly([side(.02, .902), side(.02, 1.298), side(.98, 1.298), side(.98, .902)]), -.364, j === 4 ? .389 : .157);
  }
  stone(g, cap).box(0, 40.296, -.089, .477, .15, .339)
    .box(0, 37.926, -.307, 1.98, .164, .336).box(0, 38.082, -.281, 2.128, .117, .482);
  teeth(g, -.991, .991, 37.987, -.119, .139, .086, .099, .15);
  solid(g, poly([[-.961, 38.132], [.961, 38.132], [0, 38.277]]), -.341, .241);
  g.box(0, 38.177, -.124, .376, .223, .113).box(0, 37.869, -.087, .294, .201, .172);
}

function groundFloor(g, r) {
  const wall = rect(-a, 32, a, 41.862);
  wall.holes.push(hole(0, 35.047, 1.778, 4.859, 2));
  for (const s of [-1, 1]) {
    const x = 3.176 * s;
    opening(g, r, wall, x, 36.2, 1.085, 3.404, -.468, 4, '#978f84');
    stone(g, cap).box(x, 37.88, -.377, 1.131, .098, .178)
      .box(x, 39.742, -.286, 1.554, .247, .221);
    // Stepped plinth follows the two sides of the door.
    stone(g).box(s * 2.815, 34.65, -.253, 3.724, 1.816, .34)
      .box(s * 2.818, 35.866, -.234, 3.731, .524, .252);
    for (const y of [35.47, 35.613, 36.125]) stone(g, cap).box(s * 2.823, y, -.189, 3.781, .086, .442);
    for (const q of [1.915, 4.242]) {
      const w = q > 3 ? .829 : 1.209;
      g.set('#80746b').box(q * s, 38.164, -.277, w - .009, 3.922, .102);
      for (let i = 0; i < 13; i++) {
        stone(g, i % 2 ? '#c1b7a9' : ashlar).box(q * s, 36.31 + .309 * i, -.257, w, .283, .164);
      }
      capital(g, q * s, -.198);
    }
    const u = 1.696 * s;
    stone(g, cap).box(u, 36.177, -.044, .658, .147, .603)
      .box(u, 35.791, -.092, .637, .641, .515)
      .lathe([[.277, 36.244], [.277, 36.307], [.225, 36.374], [.229, 36.436],
        [.2, 36.51], [.183, 40.087], [.247, 40.137], [.247, 40.234]], 16, u, 0, -.041);
    capital(g, u, -.018);
    lantern(g, s * 2.27);
    stone(g).box(s * 2.345, 36.445, -.089, .496, .395, .212);
  }
  stone(g);
  solid(g, wall, -.728, .432);
  entrance(g, r);
  stone(g, cap).box(0, 40.598, -.247, 9.43, .192, .512)
    .box(0, 40.769, -.266, 9.392, .129, .43);
  stone(g).box(0, 41.076, -.311, 9.379, .516, .331);
  stone(g, cap).box(0, 41.401, -.244, 9.447, .152, .463);
  teeth(g, -4.762, 4.762, 41.671, -.15, .496, .192, .32, .423);
  stone(g, '#ac9f8e').box(0, 41.828, -.167, 9.637, .112, .556);
  stone(g, cap).box(0, 41.936, -.166, 9.863, .133, .716);
}

function crown(g) {
  stone(g).box(0, 56.582, -.424, 9.493, .558, .349);
  stone(g, cap).box(0, 56.334, -.358, 9.436, .088, .421);
  teeth(g, -4.8, 4.8, 56.798, -.167, .241, .143, .154, .397);
  g.box(0, 56.922, -.202, 9.73, .147, .691)
    .box(0, 57.116, -.104, 9.944, .254, 1.051)
    .box(0, 57.265, -.114, 10.013, .104, 1.28);
  for (const s of [-1, 1]) {
    const x = 3.19 * s;
    stone(g).box(x, 57.666, -.554, 2.083, .652, .755);
    stone(g, cap).box(x, 58.049, -.547, 2.239, .145, .813)
      .box(x, 58.264, -.53, 2.101, .34, .797);
    for (const t of [-1, 1]) {
      const p = x + t * .979;
      g.box(p, 56.745, -.073, .327, .432, .728)
        .box(p, 56.959, -.03, .429, .169, .813)
        .box(p, 56.592, -.025, .383, .104, .547)
        .cyl(x + t * .313, 56.598, -.218, .187, .139, 8, 1, Math.PI / 2);
    }
    g.cyl(x, 56.54, -.178, .304, .167, 11, .782, Math.PI / 2);
  }
  g.set('#b5aea0', .42, .44).cyl(-3.684, 60.876, -.312, .033, 5.094, 7)
    .set('#998052', .37, .63).sph(-3.684, 63.445, -.312, .072, 7, 5);
}

// The alley is dark painted brick at the bottom, lighter painted masonry
// above, then red brick. The visible paired bays continue approximately at
// the back where the street photographs give out.
function sides(g, r) {
  stone(g, '#b4a998').box(-5.334, 35.118, -.856, 1.329, 7.514, .383);
  brick(g, '#7d5140').box(-4.528, 43.933, -21.812, .294, 25.016, 42.377);
  face(g, [a, -.701], [a, -22.044], w => {
    for (const [low, high, color, rows, first] of [
      [31, 41.558, '#6d655e', [36.032], [1.209, 4.147, 7.541, 11.142, 14.316, 16.816]],
      [41.558, 49.033, '#a7a29a', [42.216, 46.037], [5.003, 7.041, 9.24, 11.205, 13.622, 15.702, 17.383]],
      [49.033, 57.211, '#914f3a', [49.653, 53.03], [1.643, 3.584, 5.678, 7.706, 9.864, 11.839, 14.114, 16.266]]
    ]) {
      const wall = rect(0, low, w, high);
      for (const y of rows) for (const x of first) {
        const tall = low === 31;
        const width = tall && x > 5 ? 1.856 : 1.012, height = tall ? 2.285 : 1.862;
        wall.holes.push(hole(x, y, width, height));
        glazed(g, r, x, y + height / 2, width, height, tall && x > 5 ? 4 : 1, tall ? 3 : 2,
          { z: -.146, frame: tall ? '#857e73' : dark, blind: .08, on: .15 });
      }
      brick(g, color);
      solid(g, wall, -.311, .311);
      g.box(w / 2, high - .134, -.05, w, .189, .228);
    }
  });
  for (const [left, right, n] of [[[5.07, -21.91], [5.07, -42.92], 8], [[5.07, -42.92], [-4.677, -42.92], 4]]) {
    face(g, left, right, w => {
      brick(g, '#82503b').box(w / 2, 43.74, -.172, w, 25.48, .344);
      for (const y of [36.15, 39.632, 43.184, 47.11, 50.664, 54.071]) for (let j = n === 8 ? 1 : 0; j < n; j++) {
        glazed(g, r, (j + .5) * w / n, y, 1.034, 1.785, 1, 2, { z: .018, frame: '#403733', blind: .08, on: .157 });
      }
    });
  }
  brick(g, '#7c4938').box(5.03, 44.024, -22.027, 1.24, 26.232, 5.991);
  g.set('#99918a').box(5.033, 57.162, -22.033, 1.286, .087, 6.038);
}

function roof(g, W) {
  const roofY = v => 56.95 + .0333 * v;
  const point = (u, v) => [u, roofY(v), v];
  g.set(roofColor(W, 196), .89, 0, 0, 5);
  for (const [f, b, edge] of [[-.97, -21.994, a], [-21.994, -42.78, 5.07]]) {
    up(g, point(-a, f), point(edge, f), point(edge, b), point(-a, b));
  }
  for (const s of [-1, 1]) {
    for (const [front, back, h, x] of [[-.908, -14.062, 57.829, a], [-14.062, -21.953, 57.273, a], [-21.953, -42.871, 56.484, s < 0 ? a : 5.07]]) {
      const u = s * (x - .136);
      brick(g, '#784836').box(u, h - .664, (front + back) / 2, .288, 1.328, front - back);
      g.set('#a19487').box(u, h, (front + back) / 2, .337, .072, front - back);
    }
  }
  // Low utility housings sit in separate clusters on both sides of the
  // roof. Keep the much taller rooms independent of these small returns.
  for (const [x, v, w, d, y] of [[-2.72, -13.324, 1.271, 2.62, 57.418],
    [-2.87, -23.564, 1.204, 1.635, 56.939], [3.09, -23.322, 1.039, 1.173, 57.173],
    [2.673, -20.926, 1.587, 2.052, 57.644], [-2.33, -41.279, .854, .866, 56.451]]) {
    const b = roofY(v) - .174;
    g.set('#898884', .66, .26).box(x, (b + y) / 2, v, w, y - b, d);
    g.set('#aaa99e', .613, .21).box(x, y, v, w + .091, .063, d + .104);
    g.set('#4f4d43').box(x, y - .279, v + d / 2, w * .71, .271, .044);
  }
  for (const [x, v, w, d, top] of [[-3.079, -4.204, 3.23, 5.613, 60.405], [-2.637, -18.82, 2.236, 5.304, 58.7]]) {
    stone(g, '#c4b9a6').box(x, (55.88 + top) / 2, v, w, top - 55.88, d);
    g.set('#9d958b').box(x, top, v, w + .183, .096, d + .152);
    g.set('#595757').box(x + w * .28, top - .725, v + d / 2, .716, 1.107, .069);
    g.set('#aaa69a');
    for (let j = 0; j < 8; j++) g.box(x + w * .28, top - .276 - .119 * j, v + d / 2 + .043, .725, .043, .051);
  }
}

function inscriptions(mesh) {
  function text(label, x, y, v, width, height, w, h, font, color) {
    const material = paintSign(w, h, ashlar, p => {
      p.font = font;
      p.fillStyle = color;
      p.fillText(label, w / 2, h / 2, w * .981);
    }, 0);
    const plaque = new T.Mesh(new T.PlaneGeometry(width, height), material);
    plaque.name = 'mechanics_' + label.split(' ')[0].toLowerCase();
    plaque.position.set(U + x, y, v);
    plaque.receiveShadow = true;
    mesh.add(plaque);
  }
  text('MECHANICS BANK AND TRUST COMPANY', 0, 41.082, -.141, 5.838, .354, 1392, 84, '63px serif', '#756a5c');
  for (const s of [-1, 1]) text('612', s * 2.345, 36.437, .021, .327, .175, 168, 90, '63px serif', '#403a36');
}

export function mechanics(W, add) {
  const g = new Geo(), r = rng(612);
  g.push(U, 0, 0);
  sides(g, rng(613));
  roof(g, W);
  groundFloor(g, r);
  upper(g, r);
  crown(g);
  g.pop();
  const mesh = add(g, X, 0, Z, yaw);
  mesh.name = 'mechanics_bank_and_trust';
  mesh.material = lit();
  inscriptions(mesh);
}
