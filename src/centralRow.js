// 119–135 S Central, from the five green arches to the metal cornice.
// The plate from December 2010 shows the upper lights and transoms.
// Recent occupants, paint below the parked cars and interior furnishings
// are less certain. Keep seasonal displays and obsolete shop names out.
import { Geo, rng } from './common.js';
import { face, lit } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up, ring, teeth } from './church.js';

const yaw = .67 - Math.PI / 2 - Math.atan(.421), s = Math.sin(yaw), c = Math.cos(yaw);
const world = (u, v) => [207.4 + c * u + s * v, -855.6 - s * u + c * v];
const red = '#8e4634', rust = '#763629', green = '#828547', black = '#282828';
const cream = '#d3c7ad', pale = '#d4d0c6', sage = '#637368', gold = '#ac9259';
const iron = (g, col = black) => g.set(col, .52, .27);
const brick = (g, col = red) => g.set(col, .89, 0, 0, 16);
const stone = (g, col = cream) => g.set(col, .85, 0, 0, 15);

// The front and the actual depth of each roof are measured separately.
// Widths along S Central differ from the lot widths at the back.
const shop = [
  [80.173, 92.513, 6.119, 31.362, 30.331, 110, 2, 1],
  [92.513, 106.394, 6.033, 30.904, 29.799, 115, 3, 1],
  [106.394, 116.628, 6.537, 26.158, 25.162, 106, 0, 3],
  [120.895, 129.199, 6.478, 30.374, 29.524, 109, 1, 0],
  [129.199, 136.217, 6.133, 30.398, 28.833, 114, 3, 2],
  [136.217, 144.249, 6.048, 30.417, 29.721, 105, 0, 3]
];
const umbrellas = [[107.854, 30.72, '#75a78b'], [107.844, 33.263, '#936c85'], [108.015, 35.689, '#d6b85c'],
  [118.196, 24.598, '#41849b'], [118.6, 27.149, '#bb4f46'], [118.698, 30.188, '#cdb755']];

function light(g, r, wall, x, w, y, h, frame, nx = 1, ny = 2, arch = 0) {
  wall.holes.push(hole(x, y, w, h, arch));
  glazed(g, r, x, y + h / 2, w, h, nx, ny, { frame, z: -.128, on: .143, blind: .062 });
}

function display(g, r, wall, a, b, grade, head, frame, entry, panes, transom = 3) {
  const w = b - a - .183, x = (a + b) / 2;
  const sill = grade + (entry ? .02 : .571), split = head - (transom > 5 ? 1.256 : .829);
  light(g, r, wall, x, w, sill, split - sill, frame, panes, 1);
  light(g, r, wall, x, w, split + .094, head - split - .094, frame, transom, transom > 5 ? 3 : 1);
  iron(g, frame).box(x, split + .043, .025, w + .164, .122, .196);
  for (const k of [-1, 1]) g.box(x + k * (w / 2 + .048), (grade + head) / 2, .029, .12, head - grade, .196);
  if (entry) {
    g.box(x, grade + .249, -.071, w, .463, .121);
    iron(g, '#946f49').box(x + w * .316, grade + 1.143, -.023, .048, .466, .16);
  } else g.box(x, sill - .061, .088, w + .196, .125, .239);
}

function arches(g, r, w) {
  const wall = rect(0, 19.638, w, 31.495);
  for (let i = 0; i < 5; i++) {
    const x = (i + .5) * w / 5;
    light(g, r, wall, x, 1.577, 26.697, 3.281, '#888d52', 2, 2, 2);
    brick(g, rust); ring(g, x, 29.1895, 1.047, .801, -.061, .211);
    stone(g).box(x, 30.046, .093, .239, .521, .219);
    g.box(x, 26.654, .076, 1.768, .14, .282);
    iron(g, green).box(x, 28.771, -.054, 1.596, .112, .162);
  }
  for (let i = 0; i <= 5; i++) {
    const x = .193 + (w - .386) * i / 5;
    stone(g).box(x, 28.774, .076, .448, .261, .268);
  }
  for (let i = 0; i < 3; i++) {
    const a = .29 + (w - .58) * i / 3, b = a + (w - .58) / 3;
    display(g, r, wall, a, b, 21.389, 25.738, green, i === 1, 2, 8);
    for (const y of [22.434, 23.776, 25.182, 25.935]) stone(g).box(a, y, .11, .253, .214, .169);
  }
  brick(g, '#87432d'); solid(g, wall, -.252, .252);
  iron(g, green).box(w / 2, 26.013, .071, w, .442, .28);
  g.box(w / 2, 26.289, .159, w + .086, .103, .455);
  brick(g, rust).box(w / 2, 30.597, .067, w, .226, .226);
  teeth(g, .107, w - .107, 30.965, .088, .244, .123, .49, .213);
  iron(g, '#999958').box(w / 2, 31.382, .128, w, .305, .455);
  iron(g, '#beb585').box(w / 2, 31.541, .217, w + .178, .081, .621);
  for (const x of [.128, w - .128]) iron(g, green).box(x, 31.447, .207, .258, .457, .622);
}

// In the paired shop the masonry changes across the middle, while
// both sides share the same high sill and black continuous shopfront.
function pair(g, r, w) {
  for (let k = 0; k < 2; k++) {
    const a = w * k / 2, b = a + w / 2, wall = rect(a, 19.744, b, 31.169);
    for (let i = 0; i < 3; i++) {
      const x = a + w * (i + .5) / 6;
      light(g, r, wall, x, 1.047, 26.723, 2.214, '#4a3e34', 1, 2, 1);
      brick(g, k ? '#713125' : '#79422d').box(x, 28.938, .04, 1.17, .143, .144);
      brick(g, '#48261e').box(x, 30.172, .019, .209, .341, .072);
      const q = a + .194 + i * (b - a - .388) / 3;
      display(g, r, wall, q, q + (b - a - .388) / 3, 21.271, 24.709, black, i === 1, 1);
    }
    brick(g, k ? '#8e4033' : '#86523c'); solid(g, wall, -.269, .269);
  }
  iron(g).box(w / 2, 25.399, .079, w, 1.223, .267);
  iron(g, '#433935').box(w / 2, 26.092, .262, w, .127, .676);
  iron(g).box(w / 2, 26.328, .388, w, .363, .45);
  for (let i = 0; i < 8; i++) {
    const x = (i + .5) * w / 8;
    iron(g, '#3d3831').bar([x, 25.94, .081], [x, 25.77, .652], .035, 5);
    g.cyl(x, 25.712, .662, .126, .147, 8, .375);
    g.set('#d6bc91', .28, .094, -.32).cyl(x, 25.636, .666, .097, .027, 8);
  }
  brick(g, '#793726').box(w / 2, 29.762, .035, w, .109, .153);
  teeth(g, .092, w - .092, 30.909, .061, .303, .169, .316, .179);
  iron(g, '#70675a').box(w / 2, 31.188, .043, w, .098, .334);
}

function low(g, r, w) {
  const wall = rect(0, 19.638, w, 26.51);
  for (let k = 0; k < 2; k++) {
    const a = .216 + (w - .432) * k / 2, b = a + (w - .432) / 2, frame = k ? pale : black;
    display(g, r, wall, a, a + 1.447, 21.287, 25.025, frame, true, 1, 2);
    display(g, r, wall, a + 1.447, b, 21.287, 25.025, frame, false, 2, 3);
  }
  brick(g, '#954d3b'); solid(g, wall, -.281, .281);
  // The brick screen continues across the recessed entrance from
  // Central. Keep a through opening into the side yard.
  const gap = shop[3][0] - shop[2][1];
  g.box(-gap / 2, 25.765, -.169, gap, 1.493, .423);
  g.box(-gap + .146, 22.325, -.281, .293, 5.68, .572);
  g.box(.075, 22.324, -.296, .242, 5.632, .673);
  g.box((w - gap) / 2, 25.266, .052, w + gap, .259, .239);
  g.box(2.578, 26.606, -.048, 5.15, .902, .287);
  for (const [a, b, h] of [[-gap, 0, 26.596], [0, 5.114, 27.108], [5.114, w, 26.588]]) {
    const x = (a + b) / 2;
    brick(g, '#833f35').box(x, 25.807, .019, b - a - .419, .804, .081);
    stone(g, '#9a8870').box(x, h, -.041, b - a + .081, .139, .496);
  }
}

// The three later fronts share four high windows, but have very
// different casings, transoms and cornices.
function workshops(g, r, w, i) {
  const top = i === 0 ? 30.947 : 30.472, wall = rect(0, 19.705, w, top);
  const frame = [sage, gold, '#bd9b61'][i];
  for (let j = 0; j < 4; j++) {
    const x = w * (j + .5) / 4;
    const y = i ? 26.329 : 26.781, width = i ? 1.022 : 1.094;
    light(g, r, wall, x, width, y, 2.161, [pale, '#352f2c', '#565249'][i], 3, 3, i ? 0 : 1);
    if (i !== 1) {
      stone(g, i ? '#b5985e' : pale).box(x, y - .072, .044, width + .193, .126, .192);
      for (const k of [-1, 1]) g.box(x + k * (width / 2 + .054), y + 1.056, .008, .116, 2.198, .131);
      g.box(x, y + 2.171, .03, width + .19, .182, .168);
    }
  }
  if (i === 0) {
    display(g, r, wall, .19, 1.628, 21.321, 25.823, sage, true, 1, 2);
    display(g, r, wall, 1.628, 3.672, 21.321, 25.823, sage, false, 1, 1);
    display(g, r, wall, 5.468, w - .253, 21.321, 25.823, sage, false, 1, 1);
    light(g, r, wall, 4.57, 1.421, 21.374, 3.181, '#314f3b', 1, 2, 2);
    light(g, r, wall, 4.57, 1.469, 24.986, .821, sage, 1, 1);
    iron(g, '#834831'); ring(g, 4.57, 23.8445, .891, .729, -.067, .241);
    for (const x of [3.764, 5.376]) g.box(x, 22.577, .069, .142, 2.531, .221);
    g.box(4.57, 24.816, .104, 1.769, .142, .196);
    iron(g, '#31533e').box(4.57, 21.857, -.053, 1.411, 1.023, .123);
  } else {
    const edges = i === 1 ? [.243, 2.682, 4.317, w - .243] : [.198, 1.976, 4.79, w - .256];
    for (let j = 0; j < 3; j++) {
      const door = j === (i === 1 ? 1 : 0);
      display(g, r, wall, edges[j], edges[j + 1], 21.346, 25.473, frame,
        door, door ? 1 : 2, i === 1 ? (door ? 4 : 8) : (door ? 1 : 2));
    }
  }
  brick(g, i === 1 ? '#874332' : red); solid(g, wall, -.273, .273);
  iron(g, frame).box(w / 2, i ? 25.617 : 26.008, .066, w, .263, .261);
  iron(g, i ? '#7b643e' : '#445444').box(w / 2, i ? 25.796 : 26.175, .083, w, .087, .344);
  if (i === 2) {
    stone(g, '#b69964').box(w / 2, 28.616, .091, w, .284, .196);
    brick(g, '#833926'); teeth(g, .03, w - .03, 29.143, .077, .203, .124, .371, .212);
    iron(g, '#534f47').box(w / 2, 29.823, .095, w, .624, .318);
    teeth(g, .026, w - .026, 29.985, .294, .692, .114, .466, .717);
    iron(g, '#71675c').box(w / 2, 30.296, .263, w + .114, .191, .817);
  } else {
    brick(g, '#763628').box(w / 2, top - .593, .038, w, .148, .174);
    g.box(w / 2, top - .781, .026, w, .069, .176);
  }
  iron(g, '#686259').box(w / 2, top, -.03, w + .048, .087, .433);
}

const p = ([u, d], y) => [u, y, d];
function shell(g, north, south, left, right, high, low, color) {
  const a = p(north, high), b = p(south, high), c = p(right, low), d = p(left, low);
  brick(g, color);
  for (const [q, r] of [[d, c], [a, d], [c, b]]) {
    g.quad([q[0], 19.212, q[2]], [r[0], 19.212, r[2]], r, q);
  }
  g.set('#aba696', .907); up(g, a, b, c, d);
}

function roof(g, W, row) {
  const [a, b, z, top, rear, id, i, j] = row;
  const corner = (n, idx) => {
    const lot = W.city.parts[n][0][0];
    const x = lot[2 * idx] / 10 - 207.4, d = lot[2 * idx + 1] / 10 + 855.6;
    return [x * c - d * s, x * s + d * c];
  };
  const left = corner(id, i), right = corner(id, j);
  shell(g, [a, z], [b, z], left, right, top, rear, id === 115 ? '#8a5a40' : '#7c4535');
  if (id === 109) {
    const l = corner(108, 3), r = corner(108, 2);
    shell(g, left, right, l, r, 25.213, 24.806, '#814733');
  }
}

// Low service structures behind 123 and 125. The roofs repeat at the
// same positions and heights in the survey and recent aerial. Their
// surroundings are partly in shadow, so only resolve the larger units.
const sheds = [
  [[85.187, 30.408], [89.909, 28.537], [92.154, 33.474], [87.352, 35.27], 24.281],
  [[87.388, 35.263], [92.183, 33.503], [92.681, 35.023], [87.93, 36.85], 23.784],
  [[92.222, 28.435], [104.714, 28.562], [104.64, 31.296], [92.229, 31.285], 25.184],
  [[95.328, 31.417], [102.311, 31.487], [102.272, 34.727], [95.345, 34.669], 24.361]
];
function service(g) {
  for (const [a, b, c, d, y] of sheds) {
    shell(g, a, b, d, c, y, y - .047, '#8d7c6b');
    iron(g, '#847c6f').quad(p(b, 20.214), p(a, 20.214), p(a, y), p(b, y));
  }
  for (const [u, v, w, d, h] of [[90.528, 31.441, 1.263, 1.677, 25.258],
    [94.475, 29.983, 1.864, 1.61, 26.857], [98.988, 29.912, 2.175, 1.439, 26.814],
    [101.813, 30.213, 1.377, 1.256, 26.049], [104.424, 30.225, 1.167, 1.462, 26.118]]) {
    g.roofUnit(() => {
      iron(g, '#9d9587').box(u, h - .86, v, w, 1.707, d);
      iron(g, '#71695f').box(u, h, v, w + .076, .099, d + .079);
    });
  }
}

// Six colored shades either side of the light center canopy are visible
// in the 2025 aerial. The 2016 returns give the canopy height, not the
// current furniture. Keep the yard open between the two lines of tables.
function court(g, W) {
  for (const [u, v, col] of umbrellas) {
    const y = W.walkAt(...world(u, v));
    iron(g, '#604e43').cyl(u, y + 1.213, v, .036, 2.671, 6);
    g.cyl(u, y + .79, v, .581, .074, 10);
    g.cyl(u, y + .061, v, .241, .126, 8);
    g.set(col, .865).cyl(u, y + 2.378, v, 1.118, .398, 8, .131);
    g.cyl(u, y + 2.131, v, 1.118, .096, 8, 1, 0, 0, 0, true);
  }
  for (const u of [110.39, 115.998]) {
    for (const v of [29.124, 35.907]) {
      const y = W.walkAt(...world(u, v));
      iron(g, '#443931').box(u, (y + 24.176) / 2, v, .139, 24.397 - y, .14);
    }
  }
  g.set('#a99d84', .84).box(113.18, 24.193, 32.521, 6.086, .145, 7.233);
}

export function centralRow(W, add) {
  const g = new Geo(), r = rng(119);
  shop.forEach((row, i) => {
    const [a, b, d] = row;
    face(g, [b, d], [a, d], w => {
      if (!i) arches(g, r, w);
      else if (i === 1) pair(g, r, w);
      else if (i === 2) low(g, r, w);
      else workshops(g, r, w, i - 3);
    });
    roof(g, W, row);
  });
  service(g); court(g, W);
  const mesh = add(g, 207.4, 0, -855.6, yaw);
  mesh.name = 'south_central_west_row'; mesh.material = lit();
}

export function centralRowWalk() {
  const fences = shop.map(([a, b, d]) => [...world(a, d), ...world(b, d), 20.897, 4.138]);
  for (const [u, v] of umbrellas) fences.push([...world(u - .372, v), ...world(u + .372, v), 20.813, 1.437]);
  for (const [a, b, c, d] of sheds) {
    for (const [x, z] of [[a, b], [b, c], [c, d], [d, a]]) {
      fences.push([...world(...x), ...world(...z), 20.681, 2.918]);
    }
  }
  return [[], fences];
}
