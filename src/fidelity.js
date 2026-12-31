// Fidelity Building, 502 South Gay at Union Avenue. Local u follows Gay
// south; negative v follows Union downhill toward State Street.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up } from './church.js';
import { unionCabinets, unionSigns } from './unionSignals.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const left = 1.335, right = 25.84, front = -.978, rear = -50.077;
const clay = '#956448', tan = '#ae9175', cream = '#c8bba1', pale = '#ded2ba', bronze = '#534132';
const brick = (g, c = clay) => g.set(c, .927, 0, 0, 16);
const stone = (g, c = cream) => g.set(c, .9, 0, 0, 15);
const top = 56.862, ledge = 40.775, middle = (left + right) / 2;

// Thin joints and trim on a wall need only the exposed surface.
function strip(g, x0, x1, y0, y1, z) {
  g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
}

function bay(g, r, wall, x, y, w, h, arched, onGay) {
  wall.holes.push(hole(x, y, w, h, arched ? 2 : 0));
  const s = y + h - (arched ? w / 2 : 0);
  const frame = onGay ? '#c1b79e' : '#908477';
  // The top two stories on Gay reflect much more sky, especially on
  // the north end. A few half-drawn shades remain visible behind them.
  if (onGay && !arched) {
    const sky = y > 49 && x < 18, tint = sky ? '#91a7ae' : '#526368';
    g.set(frame, .47, .25).box(x, (y + s) / 2, -.179, w, h, .058);
    for (let j = 0; j < 2; j++) {
      const b = y + j * h / 2;
      strip(g.set(shade(tint, .78 + r() * .49), .13, .38, r() < .127 ? -.18 : 0),
        x - w / 2 + .062, x + w / 2 - .062, b + .047, b + h / 2 - .047, -.138);
    }
    if (r() < .32) strip(g.set('#ada696'), x - w / 2 + .074, x + w / 2 - .074, s - h * .22, s - .06, -.125);
  } else {
    glazed(g, r, x, (y + s) / 2, w, s - y, onGay && arched ? 4 : 1, arched ? 3 : 2, {
      z: -.148, frame, blind: arched ? 0 : .081, on: .157
    });
  }
  stone(g, tan).box(x, y - .037, -.042, w + .154, .098, .264);
  if (!arched) {
    strip(stone(g, '#b59375'), x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .089, .011);
    return;
  }
  // The fanlight is independent of the sash below. The voussoirs alternate
  // very slightly in shade, with incised joints radiating from the spring.
  const R = w / 2, out = R + (onGay ? .238 : .162);
  g.set('#384246', .172, .41, -.043).box(x, s + R / 2, -.196, w, R, .098);
  for (const t of [-1, 1]) {
    stone(g).box(x + t * (R + .069), (y + s) / 2, -.018, .136, s - y, .162)
      .box(x + t * (R + .072), s - .013, .012, .23, .099, .221);
    const end = x + t * R * .711, y1 = s + R * .696;
    g.set(frame, .55, .2).quad([x - .018, s, -.112], [x + .018, s, -.112], [end + .018, y1, -.112], [end - .018, y1, -.112]);
  }
  const point = (i, radius, z) => [x + radius * Math.cos(i * Math.PI / 12), s + radius * Math.sin(i * Math.PI / 12), z];
  for (let i = 0; i < 12; i++) {
    stone(g, shade(cream, i % 2 ? .96 : 1.035));
    g.quad(point(i, R, .043), point(i, out, .043), point(i + 1, out, .043), point(i + 1, R, .043));
    g.quad(point(i, R, -.108), point(i, R, .043), point(i + 1, R, .043), point(i + 1, R, -.108));
    g.set(frame).quad(point(i, R, -.093), point(i, R - .057, -.093), point(i + 1, R - .057, -.093), point(i + 1, R, -.093));
  }
  stone(g, pale).box(x, s + out - .024, .041, .146, .179, .126);
}

function cornice(g, x0, x1, scallops) {
  const x = (x0 + x1) / 2, w = x1 - x0;
  brick(g).box(x, 55.72, -.073, w, .605, .274);
  if (scallops) {
    // A blind arcade in dark relief below the bracketed eave.
    const n = Math.round(w / .591), step = w / n;
    for (let j = 0; j < n; j++) {
      const u = x0 + (j + .5) * step;
      const p = i => [u + step * .419 * Math.cos(Math.PI * i / 6), 55.534 + .266 * Math.sin(Math.PI * i / 6), .066];
      brick(g, '#684937');
      for (let i = 0; i < 6; i++) g.tri([u, 55.492, .066], p(i), p(i + 1));
    }
  }
  stone(g, tan).box(x, 55.985, .032, w + .12, .123, .363);
  brick(g, '#714931').box(x, 56.263, .111, w + .173, .438, .398);
  stone(g, pale);
  // These brackets are sandwiched between two bands. Their ends and
  // three exposed sides run into the bands above and below.
  const n = Math.round(w / .338);
  for (let j = 0; j < n; j++) {
    const u = x0 + (j + .5) * w / n;
    strip(g, u - .078, u + .078, 56.043, 56.429, .416);
    for (const s of [-1, 1]) {
      const a = u + s * .078;
      g.quad([a, 56.043, .301], [a, 56.043, .416], [a, 56.429, .416], [a, 56.429, .301]);
    }
  }
  g.box(x, 56.522, .172, w + .419, .188, .679)
    .box(x, top - .136, .213, w + .816, .272, .838);
  stone(g, '#aca18e').box(x, top - .021, .203, w + .936, .044, .923);
}

function belt(g, x0, x1) {
  const x = (x1 + x0) / 2, w = x1 - x0;
  stone(g, '#9e8d78').box(x, 40.433, -.003, w, .209, .166);
  stone(g, '#80715e').box(x, 40.619, .048, w + .084, .189, .241);
  stone(g, tan);
  const n = Math.round(w / .183);
  for (let j = 0; j < n; j++) {
    const u = x0 + (j + .5) * w / n;
    strip(g, u - .045, u + .045, 40.53, 40.656, .176);
  }
  stone(g, '#9b8a76').box(x, ledge, .087, w + .22, .135, .423);
}

function frontage(g, r) {
  const wall = rect(left, 40.725, right, top - .114);
  const rows = [[40.952, 3.309], [45.894, 2.586], [50.313, 2.666]];
  for (const offset of [-7.648, 0, 7.648]) {
    const mid = middle + offset;
    for (const y of [45.803, 50.201, 54.762]) {
      brick(g, '#794b32').box(mid, y, -.003, 6.791, .124, .144);
      stone(g, tan).box(mid, y + .062, .043, 6.833, .057, .139);
    }
    for (const dx of [-2.215, 0, 2.215]) {
      const x = mid + dx;
      for (const [y, h] of rows) {
        const arch = y < 45;
        bay(g, r, wall, x, y, arch ? 1.473 : 1.426, h, arch, true);
      }
      stone(g).box(x, 53.964, .013, .304, .323, .104);
      g.set('#a5947e').box(x, 53.96, .061, .133, .132, .063, 0, 0, Math.PI / 4);
    }
  }
  brick(g);
  solid(g, wall, -.39, .39);
  for (const dx of [-11.864, -3.824, 3.824, 11.864]) {
    brick(g).box(middle + dx, 48.124, -.037, .671, 14.636, .187);
  }
  belt(g, left, right);
  cornice(g, left, right, true);
}

// Unit 500 has an open return into Union and a pair of display windows
// behind the corner pier. On the right a separate bay houses the market.
function shops(g, r) {
  const wall = rect(left, 33.517, right, 40.725);
  for (const [x, w, head] of [[5.671, 6.313, 39.101], [middle, 2.403, 39.509], [21.327, 6.079, 39.114]]) {
    wall.holes.push(hole(x, 35.057, w, head - 35.057));
  }
  for (const s of [-1, 1]) {
    const x = middle + s * 3.133;
    wall.holes.push(hole(x, 35.763, .954, 2.459));
    glazed(g, r, x, 36.992, .954, 2.459, 1, 1, { z: -.209, frame: bronze, blind: 0 });
    stone(g, '#91816b').box(x, 35.719, -.004, 1.104, .119, .218);
    g.set('#6c5541', .612, .36).box(middle + s * 2.106, 36.212, .034, 1.018, .511, .122);
    stone(g, tan).cyl(x, 39.222, .041, .434, .105, 16, 1, Math.PI / 2);
    stone(g, cream).cyl(x, 39.222, .101, .357, .061, 16, 1, Math.PI / 2);
  }
  stone(g);
  solid(g, wall, -.434, .434);
  // Isolated joints in the stone facing clear each of the five openings.
  const piers = [[left, 2.515], [8.828, 9.973], [10.933, 12.31], [14.862, 16.242], [17.2, 18.276], [24.372, right]];
  for (let j = 0; j < 9; j++) {
    const y = 35.618 + j * .546;
    const parts = j < 7 ? piers : [[left, 12.337], [14.841, right]];
    for (const [l, h] of parts) {
      strip(g.set('#857563'), l, h, y - .011, y + .011, .008);
      if (j % 2 && h - l > 1.1) {
        const n = Math.floor((h - l) / 1.067) + 1;
        for (let i = 1; i < n; i++) {
          const x = l + i * (h - l) / n;
          strip(g, x - .008, x + .008, y + .011, y + .535, .008);
        }
      }
    }
  }
  g.set('#755a45', .89).box(5.663, 36.938, -4.151, 6.43, 4.461, .308);
  stone(g, tan).box(5.665, 39.134, -2.241, 6.423, .114, 3.898)
    .box(5.659, 34.897, -2.251, 6.485, .361, 4.134);
  // The two angled display cases stand to either side of the passage.
  for (const s of [-1, 1]) {
    g.push(5.655 + s * 2.192, 0, -2.193, 0, -s * .58);
    stone(g, tan).box(0, 35.26, -.093, 2.482, .439, .476);
    g.set('#283140', .137, .421).box(0, 37.193, -.117, 2.443, 3.484, .187);
    strip(g.set(s < 0 ? '#282843' : '#822425', .145, .302), -1.139, 1.139, 35.535, 38.236, -.013);
    strip(g.set('#1f1b1b'), -1.205, 1.205, 38.596, 38.912, -.011);
    strip(g.set('#867467'), -.63, .63, 35.717, 35.739, .003);
    for (const dx of [-1.19, 0, 1.19]) g.set(bronze).box(dx, 37.189, 0, .051, 3.422, .094);
    for (const y of [35.501, 38.643]) g.box(0, y, .038, 2.45, .067, .129);
    g.set('#ffe7bb', .48, 0, -.64).cyl(0, 39.065, .45, .079, .049, 8);
    g.pop();
  }
  for (const s of [-1, 1]) {
    strip(g.set('#786355'), 5.662 + s * 1.502 - .968, 5.662 + s * 1.502 + .968, 36.108, 37.427, -3.987);
    for (const t of [-1, 0, 1]) {
      const x = 5.662 + s * 1.502 + t * .573;
      strip(g.set('#3e3429'), x - .219, x + .219, 36.297, 37.353, -3.977);
    }
  }
  g.set('#30251d').box(8.883, 37.035, -2.165, .199, 4.112, 3.93);
  g.set('#211d1b').box(5.412, 37.026, -3.971, 2.314, 4.087, .141);
  // Recessed bronze doors in a dark polished stone surround and a carved lintel.
  stone(g, '#48433a').box(middle, 37.318, -.624, 2.492, 4.584, .247);
  g.set('#ae9a78', .453, .553).box(middle, 36.475, -.375, 1.781, 2.876, .22);
  glazed(g, r, middle, 36.659, 1.68, 2.376, 2, 1, { z: -.226, frame: bronze, blind: 0 });
  g.set(bronze, .391, .494).box(middle, 36.249, -.173, 1.685, .044, .056)
    .box(middle, 38.261, -.385, 1.693, .672, .214);
  for (const s of [-1, 1]) {
    g.set('#bdae88', .373, .56).box(middle + s * .39, 35.973, -.162, .557, .043, .059);
    // Brochures and posters inside the small display windows.
    for (let j = -1; j < 2; j++) {
      const x = middle + s * 3.133 + j * .251;
      strip(g.set(j === 0 ? '#958269' : '#d1c2a7'), x - .105, x + .105, 35.943, 36.274 + (s + 1) * (j + 1) * .114, -.182);
    }
  }
  stone(g, pale).box(middle, 39.585, .024, 2.892, .13, .184)
    .box(middle, 40.011, .031, 2.974, .572, .173);
  for (const s of [-1, 1]) {
    g.box(middle + s * 1.297, 37.362, .041, .176, 4.577, .194);
    stone(g, tan).cyl(middle + s * .719, 40.021, .12, .197, .103, 10, 1, Math.PI / 2);
    stone(g, pale);
  }
  g.cyl(middle, 40.016, .12, .286, .208, 12, 1, Math.PI / 2);
  const x = 21.327;
  g.set('#2f2c26').box(x, 37.138, -1.131, 6.157, 4.172, .278);
  glazed(g, r, x, 36.429, 4.792, 2.584, 4, 1, { z: -.909, frame: '#211e19', blind: 0 });
  g.set('#24231d').box(x, 35.256, -.806, 4.788, .251, .179)
    .box(x, 36.027, -.827, 4.739, .104, .147)
    .box(x, 37.953, -.824, 4.984, .58, .177);
  for (const s of [-1, 1]) {
    g.set('#958671').box(x + s * .108, 36.317, -.742, .034, .478, .106);
    const u = x + s * 1.747;
    strip(g.set('#dbd5c5'), u - .411, u + .411, 36.478, 37.568, -.856);
    strip(g.set('#405629'), u - .343, u + .343, 37.133, 37.46, -.842);
    for (const j of [-1, 0, 1]) {
      strip(g.set(j ? '#b68e41' : '#892623'), u - .089 + j * .234, u + .089 + j * .234, 36.618, 37.022, -.842);
    }
    strip(g.set('#a5aaa1'), u - .456, u + .456, 35.594, 35.888, -.856);
  }
  stone(g, tan).box(x, 39.14, -.593, 6.19, .154, 1.248);
  for (const s of [-1, 1]) {
    g.set('#536527').box(x + s * 2.713, 36.627, -.621, .719, 2.958, .789);
    g.set('#362e21').box(x + s * 2.711, 38.59, -.68, .69, 1.016, .771);
  }
  g.set('#302d2a').box(x, 38.591, -.73, 4.912, .922, .357);
}

// A recessed basement door, louver and hooded fixtures on the
// descending sidewalk. Keep the sill just above the local walk surface.
function serviceOpenings(g, wall) {
  wall.holes.push(hole(-30.011, 32.509, 1.381, 2.097));
  stone(g, '#645746').box(-30.011, 33.535, -.476, 1.471, 2.242, .208);
  g.set('#807d75', .651, .285).box(-30.001, 33.502, -.34, 1.114, 1.989, .092);
  stone(g, '#978a77').box(-30.013, 32.522, -.064, 1.492, .098, .724)
    .box(-30.016, 34.601, .047, 1.713, .121, .484);

  wall.holes.push(hole(-27.637, 33.694, 1.639, .874));
  g.set('#262726', .671, .319).box(-27.637, 34.123, -.173, 1.761, .943, .152);
  g.set('#a49f93', .602, .382);
  for (let i = 0; i < 8; i++) {
    g.box(-27.637, 33.739 + i * .112, -.017, 1.642, .031, .146, .447);
  }
  for (const x of [-28.479, -26.795]) g.box(x, 34.133, -.014, .054, .898, .113);

  for (const x of [-29.783, -27.406, -25.029, -22.652, -20.275]) {
    strip(g.set('#625646'), x - .48, x + .48, 35.189, 35.526, .008);
    strip(brick(g, '#8d725b'), x - .473, x + .473, 35.19, 35.487, .016);
  }
  for (const [x, y] of [[-17.483, 35.57], [-16.71, 34.041]]) {
    strip(g.set('#524b41'), x - .291, x + .291, y - .137, y + .137, .01);
    for (const j of [-1, 0, 1]) strip(g.set('#827562'), x + j * .181 - .017, x + j * .181 + .017, y - .141, y + .141, .02);
  }
  for (const [x, y] of [[-15.379, 34.34], [-13.816, 34.364], [-22.574, 35.451], [-35.559, 35.477]]) {
    g.set('#423e35', .645, .284).sph(x, y, .027, .208, 8, 5, 1.286);
    g.set('#968d7a', .575, .281).dome(x, y + .03, .047, .231, 8, 4, 1.248);
    g.set('#b7ab97', .578, .283).cyl(x, y + .019, .046, .256, .036, 10);
  }
}

// The Union Avenue arches are in a separate five-bay panel with projecting
// stone jambs. The bottom row stays level over the falling pavement.
function north(g, r) {
  g.push(left, 0, 0, 0, -Math.PI / 2);
  const x1 = front - .196;
  for (const [low, high, sill, h] of [[40.733, 45.46, 41.136, 2.478], [45.46, 49.712, 45.89, 2.591],
    [49.712, 56.662, 50.323, 2.599]]) {
    const wall = rect(rear, low, x1, high);
    for (const x of [-40.526, -38.082, -35.638, -33.194, -15.432, -12.771, -10.11]) {
      bay(g, r, wall, x, sill, 1.107, h, false, false);
    }
    for (let j = 0; j < 5; j++) bay(g, r, wall, -29.783 + j * 2.377, sill - .104, 1.271, h + .694, true, false);
    brick(g, '#906047');
    solid(g, wall, -.384, .384);
  }
  for (const x of [-43.991, -31.496, -18.627, -8.713]) {
    brick(g).box(x, 47.983, -.032, .681, 14.697, .276);
  }
  for (const y of [45.531, 49.864, 54.692]) {
    stone(g, '#b59576').box(-25.036, y, .055, 12.804, .194, .297);
    brick(g, '#76442e').box(-37.781, y, .013, 12.417, .152, .138)
      .box(-13.734, y, .017, 10.091, .154, .129);
  }
  brick(g, '#925d43').box(-25.001, 54.904, -.007, 12.941, .254, .26);
  const wall = rect(rear, 29.02, -9.502, 40.733);
  for (const x of [-40.49, -38.006, -35.522, -33.038, -17.12, -15.314]) {
    bay(g, r, wall, x, 36.212, 1.019, 2.702, false, false);
  }
  for (let j = 0; j < 5; j++) bay(g, r, wall, -29.783 + j * 2.377, 35.694, 1.077, 3.596, false, false);
  for (const x of [-47.938, -42.902, -40.419, -37.936, -35.453]) {
    bay(g, r, wall, x, x < -45 ? 31.43 : 32.472, 1.366, x < -45 ? 2.448 : 1.498, false, false);
  }
  serviceOpenings(g, wall);
  brick(g, '#a17a62');
  solid(g, wall, -.354, .354);
  stone(g, '#af9581').box(-30.079, 34.792, -.008, 39.994, .233, .241);
  for (let i = 0; i <= 5; i++) {
    brick(g, '#ae8f79').box(-30.973 + i * 2.377, 37.627, -.015, .639, 5.568, .28);
  }
  const corner = rect(-9.502, 33.037, x1, 40.733);
  corner.holes.push(hole(-2.707, 34.986, 1.684, 4.027));
  stone(g);
  solid(g, corner, -.364, .364);
  for (let i = 0; i < 9; i++) {
    strip(g.set('#8e7f6a'), -9.487, -3.559, 35.606 + i * .547, 35.625 + i * .547, .008);
  }
  stone(g, tan).box(-2.712, 34.732, -.548, 1.694, .553, 1.231);
  g.set('#372e29').box(-3.591, 37.011, -.773, .164, 4.176, 1.689);
  belt(g, -9.502, x1);
  stone(g, '#b08d74').box(-29.818, 40.719, .011, 40.629, .293, .391);
  cornice(g, rear, x1, false);
  g.pop();
}

function back(g, r, W) {
  // The tall south wall is largely blind. The annex beyond the tall
  // rear wall is an independent low roof in the survey.
  const len = front - rear;
  g.push(right, 0, front, 0, Math.PI / 2);
  const side = rect(.225, 28.936, len, 55.114);
  for (const x of [11.181, 13.856, 17.139, 19.916, 24.167, 26.811, 31.138, 33.922]) {
    bay(g, r, side, x, 50.219, 1.026, 2.443, false, false);
  }
  brick(g, '#875341');
  solid(g, side, -.377, .377);
  g.box(6.132, 55.719, -.21, 11.84, 1.295, .415);
  g.pop();
  g.push(middle, 0, rear, 0, Math.PI);
  brick(g, '#885440').box(0, 42.27, -.209, right - left, 26.901, .418);
  for (const y of [42.612, 47.151, 51.565]) for (let i = -4; i <= 4; i++) {
    glazed(g, r, 2.479 * i, y, 1.174, 2.066, 1, 2, { z: .019, frame: bronze, on: .136, blind: .11 });
  }
  g.pop();
  brick(g, '#84503e').box(13.427, 34.023, -53.666, 24.619, 10.82, 7.227);
  g.set('#838078', .86, 0, 0, 5).box(13.425, 39.43, -53.646, 24.648, .083, 7.249);
  for (const x of [1.367, 25.473]) {
    brick(g, '#80503d').box(x, 39.759, -53.605, .352, 1.119, 7.221);
  }
  const point = (u, v) => [u, 56.694 + .0413 * v, v];
  g.set(roofColor(W, 197), .877, 0, 0, 5);
  up(g, point(left, rear), point(right, rear), point(right, front), point(left, front));
  // Sectional parapet steps down to the south with the roof.
  for (const [x, v, w, d, y] of [[1.901, -25.491, .79, 48.619, 56.865], [13.45, -1.484, 24.482, .856, 56.853],
    [25.597, -7.297, .434, 12.359, 56.918], [25.565, -20.391, .514, 14.758, 56.233],
    [25.612, -34.81, .464, 14.28, 55.709], [25.638, -45.95, .391, 8.182, 55.352]]) {
    brick(g, '#85513c').box(x, y - .769, v, w, 1.546, d);
    stone(g, '#aea294').box(x, y + .011, v, w + .059, .101, d + .036);
  }
  for (const [x, v, w, d, y] of [[11.525, -6.291, 3.25, 2.953, 57.792],
    [13.545, -20.575, 2.367, 3.57, 57.431], [17.483, -18.986, 2.303, 5.743, 57.978],
    [17.716, -31.714, 2.261, 6.603, 57.061], [10.26, -48.561, 1.954, 1.972, 60.94]]) {
    const b = 56.47 + v * .0413, masonry = y > 59;
    const draw = () => {
      g.set(masonry ? '#77442e' : '#8b857b', .74, .185, 0, masonry ? 16 : 5)
        .box(x, (b + y) / 2, v, w, y - b, d);
      g.set('#b1a998', .616, .179).box(x, y, v, w + .101, .108, d + .087);
    };
    if (masonry) draw();
    else g.roofUnit(draw);
  }
  // Long bank of equipment along the rear edge.
  for (let j = 0; j < 5; j++) {
    const x = 13.321 + 1.711 * j;
    g.roofUnit(() => {
      g.set('#9c998c', .714, .182).box(x, 56.224, -48.781, 1.59, 3.308, 1.683);
      g.set('#504e49', .74, .37).cyl(x, 57.914, -48.781, .547, .106, 11);
    });
  }
}

function inscriptions(mesh) {
  const text = (name, x, y, z, w, h, color, draw) => {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), paintSign(Math.round(w * 206), Math.round(h * 206), color, draw, 0));
    sign.position.set(x, y, front + z);
    sign.name = name;
    sign.receiveShadow = true;
    mesh.add(sign);
  };
  text('fidelity_500', 2.156, 36.918, .021, .529, .278, '#c8bba1', p => {
    p.fillStyle = '#34302c';
    p.font = 'bold 41px serif';
    p.fillText('500', 54, 29);
  });
  text('fidelity_502', middle, 38.253, -.266, 1.529, .539, '#51412d', p => {
    p.fillStyle = '#f2d9a3';
    p.font = 'bold 63px serif';
    p.fillText('502', 157, 56);
  });
  text('fidelity_tablet', middle - 2.106, 36.212, .099, .947, .441, '#62513e', p => {
    p.fillStyle = '#bca37d';
    p.font = '32px serif';
    p.fillText('FIDELITY', 98, 28);
    p.fillText('BUILDING', 98, 64);
  });
  for (const s of [-1, 1]) {
    const lines = s < 0 ? ['Fresh Produce', 'BREAKFAST SPECIALS', 'SALADS & SOUPS', 'COFFEE', 'GREAT PIZZA', ' ']
      : ['PROUDLY', 'LOCAL', '', 'NEIGHBORS', 'YOU CAN', 'COUNT ON'];
    text('market_menu_' + s, 21.327 + s * 2.713, 36.627, -.216, .696, 2.901, '#476222', p => {
      for (const [i, line] of lines.entries()) {
        p.fillStyle = i % 2 ? '#c9e794' : '#809e51';
        p.font = 'bold 51px sans-serif';
        p.fillText(line, 72, 71 + i * 89, 127);
      }
    });
  }
  text('market_door', 21.327, 37.951, -.727, 2.439, .533, '#24231d', p => {
    p.fillStyle = '#93a553';
    p.font = 'italic 66px serif';
    p.fillText('Welcome!', 251, 27);
    p.fillStyle = '#efeadd';
    p.font = 'bold 39px sans-serif';
    p.fillText('504 S GAY ST', 251, 82);
  });
  text('the_market', 21.327, 38.585, -.543, 4.862, .867, '#302d2a', p => {
    p.fillStyle = '#eeeae1';
    p.font = 'bold 130px sans-serif';
    p.fillText('THE MARKET', 501, 81, 921);
    p.fillRect(34, 149, 934, 13);
  });
}

export function fidelity(W, add) {
  const g = new Geo(), r = rng(502);
  g.push(0, 0, front);
  frontage(g, r);
  shops(g, r);
  g.pop();
  north(g, r);
  back(g, r, W);
  const posts = unionCabinets(g, W, 'east');
  const mesh = add(g, 215.3, 0, -282.8, -1.153);
  mesh.name = 'fidelity_building';
  mesh.material = lit();
  inscriptions(mesh);
  unionSigns(mesh, posts, 'east');
}
