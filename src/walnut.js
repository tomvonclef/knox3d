// The Walnut Building, facing Walnut and West Church. Local X runs east
// along Church, Z south along Walnut. A column carries the corner where
// the two outside flights of steps meet.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const A = .43, X = 113.6, Z = 11.6, C = Math.cos(A), S = Math.sin(A), Q = Math.PI / 2;
const world = (u, h, v) => [X + C * u + S * v, h, Z - S * u + C * v];
const brick = g => g.set('#773333', .93, 0, 0, 16);
const iron = g => g.set('#23282a', .47, .41);
const zinc = g => g.set('#959ba0', .53, .37);
const grey = '#96918b', dark = '#45454b';
const w = -.065, n = 1.128, e = 16.544, s = 23.237, rear = 28.99;
const first = 38.254, rise = 3.195, top = first + 8 * rise;
const level = 34.726;

// Ledges measured at the same nine heights on both street faces. The
// recessed panes continue around a narrow metal corner post. The south
// end of the second ribbon has an open bay under the projecting slab.
function office(g, W) {
  const random = rng(473), edge = -1.043, front = .151;
  function ribbon(x, length, count, y, balcony) {
    const dx = length / count;
    for (let k = 0; k < count; k++) {
      const u = x + dx * k;
      if (balcony && k >= count - 2) {
        g.set('#3f342d').box(u + dx / 2, y + .82, -1.41, dx, 1.69, .16);
        if (k === count - 2) g.set('#765447').box(u, y + .81, -.72, .069, 1.67, 1.39);
        continue;
      }
      // The reflection of the projecting slab covers more of each
      // upper pane. The first ribbon faces the shops across the street.
      const low = y < 40, j = (random() * 4) | 0;
      const tint = low ? ['#645d55', '#6c7479', '#554e4d', '#746658'][j]
        : ['#738ea6', '#788faf', '#7995b5', '#8096af'][j];
      const line = y + (low ? 1.25 : 1.27 - .035 * (y - 42));
      const glow = random() < .09 ? -.091 : 0;
      g.set(tint, .22, .38, glow)
        .quad([u, y, -.018], [u + dx, y, -.018], [u + dx, line, -.018], [u, line, -.018]);
      g.set(low ? '#393233' : '#424c5b', .213, .39, glow)
        .quad([u, line, -.018], [u + dx, line, -.018], [u + dx, y + 1.635, -.018], [u, y + 1.635, -.018]);
      iron(g).box(u, y + .811, .002, .042, 1.641, .078);
      if (k % 4 === 0) {
        g.set('#7f8182', .39, .46).box(u, y + .806, .023, .078, 1.612, .067);
      }
    }
    iron(g).box(x + length / 2, y, .011, length, .045, .06);
  }
  for (let i = 0; i <= 8; i++) {
    const y = first + rise * i;
    const end = i ? s : rear + .056;
    g.set('#b3afa5', .79, 0, 0, 15).box((e + edge) / 2, y - .086, (front + end) / 2, e - edge, .149, end - front);
    g.set('#b6b7bb', .63, .12).box((edge + e) / 2, y - .009, front - .006, e - edge + .039, .042, .041)
      .box(edge, y - .009, (front + end) / 2, .045, .042, end - front);
    if (i === 8) break;
    const glass = y + (i ? 1.573 : 1.438);
    brick(g).box((e + w) / 2, (glass + y) / 2, (n + s) / 2, e - w, glass - y, s - n);
    g.push(w, 0, n, 0, -Q);
    ribbon(0, s - n, 16, glass, i === 1);
    g.pop().push(w, 0, n, 0, Math.PI);
    ribbon(-15.48, 15.48, 11, glass, false);
    g.pop();
    zinc(g).box(w, glass + .788, n, .147, 1.608, .143);
    brick(g).box(e - .591, glass + .793, n + .104, 1.182, 1.656, .207);
    // The alley side is inferred from the roof and the two visible faces.
    g.push(e, 0, s, 0, Q);
    ribbon(0, s - n - 1.12, 15, glass, false);
    g.pop();
    brick(g).box(e - .111, glass + .801, n + .636, .221, 1.661, .898);
  }
  g.set('#8a8580', .9, 0, 0, 15).box(8.24, 64.057, 12.19, 16.48, .538, 22.14)
    .set(roofColor(W, 732), .9, 0, 0, 15).box(8.24, 64.336, 12.19, 16.48, .02, 22.14);
  for (const x of [.061, 16.42]) brick(g).box(x, 64.43, 12.212, .196, 1.19, 22.135);
  brick(g).box(8.244, 64.425, 1.207, 16.14, 1.205, .179);
}

function service(g) {
  // Recessed tower and lift head above the roof membrane.
  brick(g).box(8.107, 50.123, (s + rear) / 2, 16.482, 33.61, rear - s);
  g.set('#787574', .94).box(8.09, 66.957, 26.1, 16.442, .081, 5.691);
  for (const x of [-.103, 16.266]) {
    brick(g).box(x, 67.132, 26.109, .183, .502, 5.81);
    g.set(grey).box(x, 67.392, 26.109, .203, .061, 5.87);
  }
  for (const z of [23.271, 28.94]) brick(g).box(8.084, 67.094, z, 16.356, .396, .168);
  brick(g).box(8.239, 67.836, 26.165, 6.231, 1.766, 5.878);
  g.set('#9a9184').box(8.239, 68.79, 26.165, 6.393, .144, 5.99);
  for (let i = 0; i < 8; i++) {
    const y = 40.512 + i * rise;
    g.set('#443932').box(-.143, y, 25.54, .034, .69, .38);
    brick(g).box(-.211, y - .39, 25.54, .15, .086, .44);
  }
  // Thin structures at the high cluster of returns on the service roof.
  for (const [x, z] of [[10.52, 23.69], [12.13, 24.56]]) {
    zinc(g).cyl(x, 71.3, z, .062, 8.39, 7);
    g.set('#bebeb8').box(x, 74.91, z, .32, 1.092, .169);
  }
  g.set('#7f807e', .73, .21);
  for (const [x, z, a, b] of [[4.31, 9.64, 1.67, 5.32], [8.02, 13.23, 2.52, 3.1],
    [8.14, 6.24, 5.61, 1.18], [13.62, 19.05, 1.71, 6.74]]) {
    g.box(x, 64.806, z, a, .967, b).box(x, 65.331, z, a + .085, .103, b + .085);
  }
}

function lobby(g) {
  const height = first - .16 - level;
  const shop = (a, b, count, door) => {
    const dx = (b - a) / count;
    for (let i = 0; i < count; i++) {
      const l = a + dx * i, m = l + dx / 2;
      const warm = door === 9 || i < 5;
      const tint = (warm ? ['#786857', '#564841', '#63554d'] : ['#38424d', '#4e5761', '#494344'])[i % 3];
      g.set(i === door ? '#353944' : tint, .225, .4, warm ? -.085 : -.02)
        .box(m, level + 1.258, -.07, dx, 2.516, .107);
      const cut = level + 2.516, end = level + height;
      g.set(warm ? '#544238' : '#2b3039', .29, .33, -.058)
        .quad([l, cut, -.0165], [l + dx, cut, -.0165], [l + dx, end, -.0165], [l, end, -.0165]);
      if (warm && i % 2 === 0) {
        g.set('#eed4a2', .51, 0, .47).box(m, first - .398, -.009, dx * .68, .047, .019);
      }
      iron(g).box(l, level + height / 2, .035, .063, height, .097)
        .box(m, level + 2.516, .039, dx, .063, .088);
      if (i === door) {
        zinc(g).box(m - dx / 2 + .16, level + 1.161, .14, .041, .57, .082);
        iron(g).box(m, level + .141, .049, dx, .282, .093);
      } else g.set('#a12463', .59, 0, .18).box(m, level + .954, .009, dx, .055, .036);
    }
  };
  g.push(1.57, 0, 2.52, 0, -Q);
  shop(0, 20.84, 13, 2);
  g.pop().push(1.57, 0, 2.52, 0, Math.PI);
  shop(-14.95, 0, 10, 9);
  g.pop();
  brick(g).box(16.03, 35.935, 12.844, 1.057, 4.32, 23.462);
  g.set('#b0aba1').box(.226, 38.052, 11.83, 1.967, .088, 21.91);
  g.set('#c1c9d2', .71, .05);
  for (const [x, z] of [[0, 1.176], [4.964, 1.176], [10.73, 1.176],
    [0, 6.331], [0, 11.738], [0, 17.218], [0, 22.291]]) {
    const foot = x === 0 && (z === 1.176 || z > 14.1) ? 33.73 : level;
    g.box(x, (first + foot - .122) / 2, z, .548, first - foot - .122, .579);
  }
  // Projecting round signs hang from the columns on both streets.
  for (const [x, z, a] of signs) {
    g.push(x, 0, z, 0, a);
    zinc(g).box(0, 37.908, 0, 1.062, .052, .062);
    for (const d of [-1, 1]) g.box(.234 * d, 37.823, 0, .027, .171, .024);
    g.set('#752048', .63).cyl(0, 37.322, 0, .463, .108, 24, 1, Q);
    g.pop();
  }
}

const signs = [[0, .362, Q], [-.799, 11.738, 0]];
function lettering(mesh) {
  const add = (name, x, y, z, width, h, a, ink) => {
    const board = new T.Mesh(new T.PlaneGeometry(width, h), ink);
    board.name = name;
    board.position.set(x, y, z);
    board.rotation.y = a;
    board.receiveShadow = true;
    mesh.add(board);
  };
  const title = paintSign(1500, 125, 'transparent', p => {
    p.font = 'bold 103px Georgia, serif';
    for (let i = 5; i >= 0; i--) {
      p.fillStyle = i ? '#3e3028' : '#f1dba8';
      [...'WALNUT  BUILDING'].forEach((letter, j) => p.fillText(letter, 75 + j * 90 + i, 62 + i, 78));
    }
  }, 'totalEmissiveRadiance+=diffuseColor.rgb*(.23+.14*uNight);', .37);
  title.alphaTest = .37;
  add('walnut_building_church', 3.329, 39.209, n - .016, 5.22, .54, Math.PI, title);
  add('walnut_building_walnut', w - .019, 39.209, 4.49, 5.24, .54, -Q, title);
  // Painted lettering and the small red light behind the upper pane.
  const shop = paintSign(684, 428, 'transparent', p => {
    p.fillStyle = '#b12c73'; p.font = 'italic 204px Georgia, serif';
    p.fillText("Yassin's", 342, 119, 658);
    p.fillStyle = '#edd9a7'; p.font = 'bold 72px sans-serif';
    p.fillText('FALAFEL', 452, 286, 310); p.fillText('HOUSE', 452, 359, 247);
  }, 'totalEmissiveRadiance+=diffuseColor.rgb*.29;', .29);
  shop.alphaTest = .37;
  add('yassins_window', 14.008, 36.253, 2.524, 2.538, 1.594, Math.PI, shop);
  const open = paintSign(280, 105, 'transparent', p => {
    p.font = 'italic bold 92px sans-serif'; p.fillStyle = '#f94d45'; p.fillText('OPEN', 140, 52, 264);
  }, 'totalEmissiveRadiance+=diffuseColor.rgb*1.04;', 1.04);
  open.alphaTest = .34;
  add('yassins_open', 9.41, 37.397, 2.521, .69, .263, Math.PI, open);
  const cafe = paintSign(356, 356, 'transparent', p => {
    p.fillStyle = '#812061';
    p.beginPath(); p.arc(178, 178, 177, 0, 2 * Math.PI); p.fill();
    p.fillStyle = '#fae8d8'; p.font = 'italic bold 80px Georgia, serif'; p.fillText("Yassin's", 178, 154, 322);
    p.fillStyle = '#e9ab54'; p.font = 'bold 32px sans-serif';
    p.fillText('FALAFEL', 178, 221, 206); p.fillText('HOUSE', 178, 256, 161);
  }, .16);
  cafe.alphaTest = .31;
  for (const [x, z, a] of signs) for (const d of [-1, 1]) {
    add('yassins_falafel_house', x + .059 * d * Math.sin(a), 37.322, z + .059 * d * Math.cos(a),
      .913, .913, a + (d < 0 ? Math.PI : 0), cafe);
  }
}

function entrance(W, g) {
  const decks = [], fences = [];
  const ground = (x, z) => {
    const [a, , b] = world(x, 0, z);
    return W.groundAt(a, b);
  };
  const run = (x, h, z, x1, h1, z1, width) =>
    decks.push([...world(x, h, z), ...world(x1, h1, z1), width]);
  const deck = (x, x1, z, z1) => {
    if (z1 - z > x1 - x) run((x + x1) / 2, level, z, (x + x1) / 2, level, z1, x1 - x);
    else run(x, level, (z + z1) / 2, x1, level, (z + z1) / 2, z1 - z);
    if (g) g.set(dark, .79, 0, 0, 15)
      .box((x + x1) / 2, level - .65, (z + z1) / 2, x1 - x, 1.3, z1 - z);
  };
  deck(.309, 15.56, 1.461, 2.576);
  deck(-.345, .309, 5.73, 14.1);
  deck(.309, 1.582, 2.576, 23.25);
  const stair = (x, z, rotation, width) => {
    const dx = Math.sin(rotation), dz = Math.cos(rotation), length = 1.617;
    const bottom = ground(x + dx * length, z + dz * length);
    run(x, level, z, x + dx * length, bottom, z + dz * length, width);
    if (!g) return;
    g.push(x, 0, z, 0, rotation);
    for (let k = 0; k < 5; k++) {
      const y = level + (bottom - level) * k / 5;
      const a = k * length / 5, b = (k + 1) * length / 5, e = width / 2;
      const low = k === 4 ? bottom - .081 : y + (bottom - level) / 5;
      g.set(k % 2 ? '#615f61' : '#686666', .86, 0, 0, 15)
        .quad([-e, y, a], [-e, y, b], [e, y, b], [e, y, a])
        .quad([-e, low, b], [e, low, b], [e, y, b], [-e, y, b]);
      for (const x of [-e, e]) g.quad([x, y, a], [x, y, b], [x, 33.5, b], [x, 33.5, a]);
      g.set('#979698').box(0, y - .018, b, width, .037, .041);
    }
    g.pop();
  };
  stair(2.472, 1.461, Math.PI, 4.326);
  stair(.309, 3.596, -Q, 4.27);
  // A handrail follows the raised edge of the arcade. The transition
  // back to grade at the south end is obscured by road works in 2025.
  const rail = (x, z, y, x1, z1, y1, count) => {
    const [a, , b] = world(x, y, z), [c, , d] = world(x1, y1, z1);
    fences.push([a, b, c, d, Math.min(y, y1) - .1, Math.abs(y - y1) + 1.126]);
    if (!g) return;
    zinc(g).bar([x, y + .959, z], [x1, y1 + .959, z1], .033, 6);
    for (let k = 0; k <= count; k++) {
      const f = k / count, u = x + f * (x1 - x), v = z + f * (z1 - z), h = y + f * (y1 - y);
      g.bar([u, h - .024, v], [u, h + .959, v], .027, 6, 1, true);
    }
  };
  rail(4.565, 1.49, level, 4.565, -.121, ground(4.565, -.121), 1);
  rail(.343, 5.65, level, -1.28, 5.65, ground(-1.28, 5.65), 1);
  rail(-.283, 5.81, level, -.283, 14.1, level, 4);
  const low = ground(-.59, 23.24);
  run(-.594, level, 14.1, -.594, low, 23.24, 1.806);
  rail(-1.434, 14.13, level, -1.434, 23.24, low, 5);
  rail(.292, 14.13, level, .292, 23.24, level, 4);
  if (g) {
    g.set(dark, .8, 0, 0, 15)
      .quad([-1.497, level, 14.1], [-1.497, low, 23.24], [.309, low, 23.24], [.309, level, 14.1])
      .quad([-1.497, 33.28, 14.1], [-1.497, 33.28, 23.24], [-1.497, low, 23.24], [-1.497, level, 14.1])
      .box(-.921, level - .672, 14.106, 1.152, 1.341, .029);
    zinc(g).bar([-.283, level + .959, 14.1], [-1.434, level + .959, 14.13], .031, 6);
  }
  return [decks, fences];
}

const lamp = [-3.66, 42.99, 5.78];
export const WALNUT_LAMPS = [world(lamp[0], lamp[1] - .091, lamp[2])];
function street(W, g) {
  const p = [-1.591, 5.741], [a, , b] = world(p[0], 0, p[1]), h = W.groundAt(a, b);
  zinc(g).cyl(p[0], (42.52 + h) / 2, p[1], .08, 42.58 - h, 8, .74)
    .bar([p[0], 42.29, p[1]], [-2.84, 42.923, 5.77], .045, 7)
    .bar([-2.84, 42.923, 5.77], lamp, .046, 7)
    .box(...lamp, .68, .137, .294);
  g.set('#e2ca94', .39, 0, -.948).box(lamp[0], lamp[1] - .09, lamp[2], .471, .068, .191);
}

export function walnutWalk(W) {
  return entrance(W);
}

export function walnut(W, add) {
  const g = new Geo();
  office(g, W);
  service(g);
  lobby(g);
  entrance(W, g);
  street(W, g);
  const mesh = add(g, X, 0, Z, A);
  mesh.name = 'walnut_building';
  mesh.material = lit();
  lettering(mesh);
}
