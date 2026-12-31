// East side of the 400 block of Gay, from Woodruff's to the corner
// of Union. In the Fidelity survey frame u follows Gay south and v
// points across it. The sidewalk rises a little toward the north.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { unionCabinets, unionSigns } from './unionSignals.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const X = 215.3, Z = -282.8, yaw = -1.153;
const A = -9.571, B = -18.713, C = -27.444, D = -44.027;
const K = -.838, H = -.676, G = -.864;
const dark = '#252321', clay = '#674031', white = '#e4ded2', gray = '#b8ad9a';
const brick = (g, tint = clay) => g.set(tint, .913, 0, 0, 16);
const stone = (g, tint = white) => g.set(tint, .86, 0, 0, 15);
const at = (u, v) => [X + u * Math.cos(yaw) + v * Math.sin(yaw), Z - u * Math.sin(yaw) + v * Math.cos(yaw)];
function panel(g, x, y, w, h, z) {
  const a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2;
  g.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z]);
}

// The top-floor window heads on Union and Gay have quite different
// curvature. The upper light continues past the straight transom.
function opening(g, r, wall, x, y, w, h, nx, color, head = 0, light = false) {
  wall.holes.push(hole(x, y, w, h, head));
  const spring = y + h - (head === 2 ? w / 2 : head ? w * .16 : 0);
  glazed(g, r, x, (spring + y) / 2, w, spring - y, nx, 2, {
    z: -.214, frame: color, blind: .143, cloth: light ? '#bbb9aa' : '#727065', on: .172
  });
  if (head) {
    panel(g.set('#3f5155', .171, .396), x, (spring + y + h) / 2, w, y + h - spring, -.202);
    if (nx > 1) panel(g.set(color), x, (spring + y + h) / 2, .067, y + h - spring, -.165);
  }
  stone(g, light ? '#d9cfbc' : '#77604a').box(x, y - .057, -.031, w + .141, .112, .327);
}

function archivolt(g, x, spring, radius, width) {
  const p = (j, r, z) => [x + r * Math.cos(j * Math.PI / 14), spring + r * Math.sin(j * Math.PI / 14), z];
  for (let i = 0; i < 14; i++) {
    stone(g, i % 2 ? '#dfd5c2' : white).quad(p(i, radius, .084), p(i, radius + width, .084),
      p(i + 1, radius + width, .084), p(i + 1, radius, .084));
    g.quad(p(i, radius, -.087), p(i, radius, .084), p(i + 1, radius, .084), p(i + 1, radius, -.087));
    stone(g, '#a39887').quad(p(i, radius + width, .084), p(i, radius + width, -.024),
      p(i + 1, radius + width, -.024), p(i + 1, radius + width, .084));
  }
}

function ironShop(g, x, w, base, high, n, door) {
  const y = (base + high) / 2, h = high - base;
  const d = w / n;
  g.set(dark, .55, .296).box(x, y, -.341, w, h, .177);
  for (let j = 0; j < n; j++) {
    const u = x + (j + .5) * d - w / 2;
    const bottom = door && j === (n >> 1) ? base + .116 : base + .49;
    const litHeight = high - .64 - bottom, mid = bottom + litHeight / 2;
    panel(g.set(j % 2 ? '#344144' : '#3e4443', .126, .388), u, mid, d - .097, litHeight, -.238);
    panel(g.set('#535453', .177, .388), u - d * .333, mid, .127, litHeight - .018, -.228);
    if (j !== (n >> 1)) {
      panel(g.set('#282927'), u, bottom + .301, d - .081, .044, -.214);
      panel(g.set('#655d54'), u + d * .164, bottom + .387, d * .25, .118, -.201);
      if (j % 2) {
        panel(g.set('#b58348', .393, .11, -.346), u, high - 1.006, .082, .124, -.212);
        panel(g.set('#b68448', .427, .117, -.299), u - .216, high - 1.211, .052, .071, -.211);
      }
    }
    panel(g.set('#293134', .151, .428), u, high - .347, d - .092, .457, -.234);
    for (let i = -1; i <= 1; i++) {
      panel(g.set('#9a7440', .58, 0, -.394), u + i * d / 4, high - .381, .037, .117, -.218);
    }
    if (door && j === (n >> 1)) g.set('#9f8154', .347, .491).box(u + d * .284, base + 1.169, -.137, .031, .594, .182);
  }
  g.set('#292725', .64, .285).box(x, base + .067, -.074, w + .046, .163, .476)
    .box(x, high - .617, -.073, w + .042, .112, .478)
    .box(x, high, -.055, w + .071, .141, .545);
}

// The Kennedy turns the corner for only the first bay. The long side
// beyond it has a plainer brick treatment and arched window groups.
function kennedyBay(g, r, width, front) {
  const x = width / 2, w = width - (front ? 2.339 : 1.988);
  const wall = rect(.002, 32.881, width, 51.324);
  wall.holes.push(hole(x, 34.943, width - .873, 3.802));
  for (const y of [41.363, 46.251]) {
    const h = y < 44 ? 3.042 : 2.879;
    wall.holes.push(hole(x, y, w, h));
    const n = front ? 5 : 4, light = y > 45;
    panel(g.set(dark), x, y + h / 2, w + .14, h + .134, -.246);
    for (let i = 0; i < n; i++) {
      const c = x + w * ((i + .5) / n - .5), tint = light ? '#466166' : '#414949';
      const mid = light ? y + h / 2 : y + h - .62;
      const k = shade(tint, .776 + r() * .59);
      panel(g.set(k, .137, .479, r() < .19 ? -.184 : 0), c, (mid + y) / 2, w / n - .131, mid - y - .144, -.225);
      panel(g.set(shade(k, 1.14), .154, .42), c, (mid + y + h) / 2, w / n - .131, y + h - mid - .135, -.216);
      if (light && i > 0 && i < n - 1) {
        for (let j = 0; j < 6; j++) panel(g.set('#7e8478'), c, y + h - .196 - j * .067, w / n - .141, .033, -.193);
      }
    }
    stone(g, '#6e5845').box(x, y - .062, -.028, w + .159, .121, .393);
  }
  brick(g);
  solid(g, wall, -.393, .393);
  ironShop(g, x, width - .845, front ? 34.958 : 34.933, 38.623, front ? 5 : 4, front);
  g.set('#27221e').box(x, 39.597, .012, width, 1.907, .227);
  const n = front ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const u = (i + .5) * width / n;
    panel(g.set('#3b3931', .313, .173), u, 39.623, width / n - .17, 1.36, .135);
    for (let j = 0; j < 9; j++) {
      const t = width / n - .139;
      panel(g.set('#312f2a'), u - t * .411 + j * t * .1028, 39.623, .021, 1.36, .144);
      panel(g, u, 38.996 + j * .156, t, .021, .149);
    }
  }
  for (const y of [38.633, 40.5, 50.01]) {
    g.set('#3b3028', .651, .179).box(x, y, .056, width + .066, .171, .369);
  }
  g.set('#4a2724').box(x, 40.713, .078, width + .154, .159, .346)
    .box(x, 50.187, .129, width + .156, .312, .439);
  g.set('#302622').box(x, 50.342, .197, width + .282, .119, .618);
  brick(g, '#714631').box(x, 50.944, -.041, width + .026, .914, .281);
  g.set('#644d3b').box(x, 51.382, -.006, width + .116, .114, .396);
  for (let i = 0; i < (front ? 7 : 5); i++) {
    const u = (i + .5) * width / (front ? 7 : 5);
    g.set('#51402c', .616, .26).bar([u, 40.728, .187], [u, 41.031, .489], .023, 4, 1, true)
      .bar([u, 41.031, .489], [u, 40.722, .823], .023, 4, 1, true)
      .cyl(u, 40.657, .824, .174, .151, 7, .363, -.329);
    g.set('#dfc192', .455, 0, -.665).cyl(u, 40.596, .846, .128, .052, 7, 1, -.329);
  }
  if (front) {
    g.set('#29221c', .56, .284).box(x, 39.601, .379, 3.632, .764, .219);
    for (const s of [-1, 1]) g.box(x + s * 1.281, 40.254, .301, .091, .562, .174);
  }
}

function kennedy(g, r) {
  const corner = 6.957, end = 45.097;
  g.push(B, 0, K);
  kennedyBay(g, r, A - B, true);
  g.pop();
  g.push(A, 0, K, 0, Math.PI / 2);
  kennedyBay(g, r, corner, false);
  const wall = rect(corner, 29.528, end, 51.172);
  const count = 5, d = (end - corner) / count;
  for (let j = 0; j < count; j++) {
    const c = corner + d * (j + .5);
    for (const offset of [-1, 0, 1]) {
      const x = c + offset * 2.093, w = 1.331;
      opening(g, r, wall, x, 45.579, w, 3.623, 2, '#342d27', 2);
      opening(g, r, wall, x, 40.963, w, 3.315, 2, '#342d27', 1);
      opening(g, r, wall, x, 36.026, w, 3.717, 2, '#342d27');
      // The descending sidewalk exposes an extra row at the rear.
      if (x > 20) opening(g, r, wall, x, x > 33 ? 32.369 : 33.397, w, x > 33 ? 2.482 : 1.531, 2, dark);
    }
  }
  brick(g, '#653d30');
  solid(g, wall, -.406, .406);
  for (let j = 0; j <= count; j++) {
    const u = corner + j * d;
    brick(g, '#724b36').box(u, 41.06, -.017, .61, 19.878, .335);
    for (let k = 0; k < 10; k++) {
      brick(g, '#7e513a').box(u, 40.821 + k * .946, .088, .853, .209, .311);
    }
  }
  for (const y of [35.787, 40.431, 45.327, 49.979, 51.183]) {
    brick(g, '#533427').box((corner + end) / 2, y, .026, end - corner, .174, .349);
  }
  for (let j = 0; j < 84; j++) {
    const x = corner + (j + .5) * (end - corner) / 84;
    panel(brick(g, '#452820'), x, 49.756, .151, .274, .052);
  }
  g.pop();
}

function cleo(g, r) {
  const cx = (B + C) / 2, w = B - C;
  g.push(cx, 0, H);
  const wall = rect(-w / 2, 32.421, w / 2, 58.723);
  wall.holes.push(hole(0, 35.003, 7.255, 3.716));
  for (const x of [-1.981, 1.981]) {
    for (const [y, h] of [[41.634, 3.084], [45.547, 2.793], [49.264, 3.598], [53.492, 2.666]]) {
      const top = y > 53, arc = y > 49 && !top;
      const width = arc || top ? 2.893 : 2.397;
      opening(g, r, wall, x, y, width, h, 2, '#c3bdb0', arc ? 2 : 0, true);
      const a = y + h - (arc ? width / 2 : 0);
      stone(g, '#cfc8ba').box(x, (y + a) / 2, -.028, .197, a - y, .263);
      stone(g).box(x, a - .11, .028, .324, .214, .276);
      if (arc) {
        archivolt(g, x, a, width / 2, .213);
        archivolt(g, x, a, width / 2 + .317, .104);
      }
      if (top) {
        for (const off of [-.734, .734]) {
          stone(g, '#a8a296').box(x + off, y + h / 2, -.061, .084, h, .169);
        }
      }
    }
  }
  // Recessed little arches across the parapet.
  for (let j = -7; j <= 7; j++) {
    const x = j * .473;
    wall.holes.push(hole(x, 56.684, .293, .942, 2));
    panel(stone(g, '#a99f91'), x, 57.153, .347, 1.081, -.23);
  }
  brick(g, '#d8d3c9');
  solid(g, wall, -.479, .479);
  for (const x of [-3.882, 0, 3.882]) {
    const w = x ? .711 : .628;
    stone(g, '#d4cabb').box(x, 46.355, .003, w, 9.616, .194);
    for (let j = 0; j < 10; j++) {
      panel(stone(g, '#aca28f'), x, 41.959 + j * .412, w, .034, .111);
    }
    for (const y of [41.692, 50.633, 52.995]) {
      stone(g).box(x, y, .069, w + .123, .242, .258);
    }
    stone(g, '#b4a890').cyl(x, 53.123, .164, .244, .189, 10, 1, Math.PI / 2);
  }
  for (const s of [-1, 1]) {
    stone(g).box(s * (w / 2 - .399), 58.716, -.106, .821, .871, .632);
  }
  stone(g, '#e8e0cf').box(0, 58.762, -.087, w - .816, .151, .483)
    .box(0, 41.384, -.034, w, .262, .461)
    .box(0, 40.476, -.041, w + .067, .226, .611);
  stone(g, gray).box(0, 39.556, .063, 7.999, 1.324, .197);
  ironShop(g, 0, 7.267, 35.026, 38.702, 5, true);
  // Narrow striped awning. Both its pitch and front edge show in the scan.
  for (let i = 0; i < 22; i++) {
    const x = (i - 10.5) * .379;
    g.set(i % 2 ? '#d8d6cb' : '#afada7', .942).quad([x - .1895, 38.281, 2.587], [x + .1895, 38.281, 2.587],
      [x + .1895, 38.957, .016], [x - .1895, 38.957, .016]);
    panel(g, x, 38.184, .379, .214, 2.587);
    g.tri([x - .1895, 38.077, 2.587], [x, 37.977, 2.587], [x + .1895, 38.077, 2.587]);
  }
  g.pop();
}

function woodruff(g, r) {
  const cx = (C + D) / 2, w = C - D;
  g.push(cx, 0, G);
  const wall = rect(-w / 2, 32, w / 2, 58.479);
  wall.holes.push(hole(0, 35.088, w - 1.218, 3.466));
  for (const s of [-1, 1]) {
    const x = s * 4.033;
    const rows = [[41.598, 2.801], [45.394, 2.734], [48.933, 2.824], [52.663, 3.416]];
    for (const [y, h] of rows) {
      for (let i = 0; i < 4; i++) {
        const c = x + (i - 1.5) * 1.765, top = y > 52;
        opening(g, r, wall, c, y, 1.167, h, 1, '#bcb5a7', top ? 2 : 0, true);
        if (top) {
          archivolt(g, c, y + h - .5835, .584, .167);
          archivolt(g, c, y + h - .5835, .787, .078);
        }
      }
      for (let j = -1; j <= 1; j++) {
        const c = x + j * 1.765, t = y + h - (y > 52 ? .516 : 0);
        stone(g, gray).box(c, (t + y) / 2, .019, .316, t - y, .156);
        stone(g).box(c, t - .107, .061, .494, .221, .261);
      }
      stone(g).box(x, y - .096, .019, 7.229, .152, .254);
    }
    for (const y of [44.506, 48.271, 51.887]) {
      stone(g, '#cebfaa').box(x, y, .079, 7.34, .123, .336);
    }
  }
  brick(g, '#bba78e');
  solid(g, wall, -.401, .401);
  for (const x of [-7.931, 0, 7.931]) {
    brick(g, '#bca991').box(x, 49.818, -.009, .681, 16.882, .324);
    stone(g).box(x, 57.712, .083, .964, .368, .544);
  }
  stone(g).box(0, 56.822, .104, w, .137, .426)
    .box(0, 57.703, .113, w + .156, .187, .542)
    .box(0, 58.418, .105, w + .136, .228, .579);
  for (let j = 0; j < 27; j++) {
    const x = (j - 13) * .586;
    stone(g, '#d0c5af').box(x, 57.262, .183, .296, .681, .426, .489);
  }
  ironShop(g, 0, w - 1.141, 35.138, 38.502, 9, true);
  stone(g, '#c0b19c').box(0, 39.968, .026, w - .478, 2.984, .341);
  for (const y of [38.667, 39.297, 41.362]) stone(g, '#897b69').box(0, y, .169, w - .243, .072, .193);
  g.pop();
}

// Service elevations and the two party walls. The taller roofs fall
// almost in parallel. The Kennedy has its own low roof behind a long,
// level Union parapet.
export function gayUnionBack(g, r, W) {
  const north = [[D, C, G, -47.885, 57.827, 56.211, 254], [C, B, H, -47.93, 57.789, 56.187, 311]];
  for (const [u0, u1, v0, v1, top, low, seed] of [...north, [B, A, K, -45.935, 50.989, 49.177, 368]]) {
    const width = u1 - u0, height = low + .724;
    g.set(roofColor(W, seed), .885, 0, 0, 5).quad([u0, top, v0 - .041], [u1, top, v0 - .041],
      [u1, low, v1 + .073], [u0, low, v1 + .073]);
    brick(g, '#794d3d').box((u0 + u1) / 2, (height + 28.75) / 2, v1 + .064, width, height - 28.75, .312);
    stone(g, '#918576').box((u0 + u1) / 2, height, v1 + .071, width + .013, .117, .446);
    g.push((u0 + u1) / 2, 0, v1 - .097, 0, Math.PI);
    const n = Math.round(width / 2.665);
    for (let i = 0; i < n; i++) {
      const x = ((i + .5) / n - .5) * width;
      for (let y = 33.241; y < height - 1.88; y += 3.948) {
        glazed(g, r, x, y, 1.143, 2.116, 1, 2, { z: .012, frame: '#564336', on: .099, blind: .084 });
      }
    }
    g.pop();
  }
  for (const [x, front, rear, high, low] of [[D + .04, G, -47.954, 58.39, 56.744],
    [C, H, -47.941, 58.421, 56.981], [B - .087, H, -47.963, 58.586, 57.173]]) {
    const w = .133, h = x > -20 ? 29.24 : 51.244;
    brick(g, '#864933');
    for (const s of [-1, 1]) {
      g.quad([x + s * w, h, front], [x + s * w, h, rear], [x + s * w, low, rear], [x + s * w, high, front]);
    }
    g.set('#766254').quad([x - w, high, front], [x + w, high, front], [x + w, low, rear], [x - w, low, rear]);
    brick(g).quad([x - w, h, rear], [x + w, h, rear], [x + w, low, rear], [x - w, low, rear]);
  }
  // Woodruff's taller casing lies in line with the lower housings,
  // close to the north parapet. See the Fire Street survey in gay-street.md.
  for (const [x, z, w, d, low, top] of [
    [-41.25, -38.285, 4.05, 3.55, 56.32, 58.36],
    [-42.08, -28.074, 2.38, 2.15, 56.67, 59.46],
    [-41.41, -26.2, 3.66, 1.35, 56.71, 59.68],
    [-41.29, -22.9, 4.19, 4.98, 56.86, 60.91],
    [-41.5, -19.13, 3.56, 2.3, 56.96, 59.49],
    [-34.4, -18.82, 1.72, 1.76, 56.98, 58.77],
    [-20.708, -34.334, 2.944, 3.871, 56.374, 59.517], [-16.816, -8.722, 3.362, 7.352, 50.362, 53.986],
    [-13.487, -6.355, 4.476, 3.979, 50.468, 52.128], [-14.867, -37.522, 4.831, 7.161, 49.292, 52.594]]) {
    g.set('#8c8276', .741, .175).box(x, (top + low) / 2, z, w, top - low, d);
    g.set('#b0a79a', .608, .176).box(x, top, z, w + .103, .105, d + .111);
  }
  brick(g, '#794537').box(-36.728, 60.363, -19.403, 1.012, 6.511, 1.023);
}

const clk = [-23.41, 2.69], patios = [[-42.421, -38.034], [-36.748, -32.441]];
const grill = [-35.214, 1.053], hotel = [-19.406, .13];
function street(g, W) {
  const y = W.walkAt(...at(...clk));
  g.push(clk[0], y, clk[1], 0, Math.PI / 2);
  g.set('#26241f', .583, .358).lathe([[.233, -.173], [.233, .124], [.153, .181], [.128, .368],
    [.089, .426], [.079, 2.191], [.148, 2.317], [.122, 2.414]], 10);
  g.cyl(0, 2.846, 0, .534, .288, 18, 1, Math.PI / 2)
    .box(0, 3.438, 0, .659, .225, .203);
  for (const s of [-1, 1]) {
    g.cyl(s * .419, 3.207, 0, .058, .221, 7, 1, Math.PI / 2)
      .bar([0, 3.744, 0], [s * .102, 3.641, 0], .022, 5)
      .bar([s * .102, 3.641, 0], [0, 3.528, 0], .022, 5);
    g.set('#80765e', .54, .406).cyl(0, 2.846, .148 * s, .456, .042, 18, 1, Math.PI / 2);
    g.set('#26241f', .583, .358);
  }
  g.pop();
  for (const [a, b] of patios) {
    const u = (a + b) / 2, v = .461;
    const low = W.walkAt(...at(u, v)), w = b - a;
    g.push(u, low, v);
    g.set('#252923', .651, .186);
    for (const t of [.153, .863]) g.box(0, t, .939, w, .047, .036);
    for (let i = 0; i <= 21; i++) {
      const x = (i / 21 - .5) * w;
      g.box(x, .415, .939, .032, .932, .031);
    }
    for (const s of [-1, 1]) {
      g.box(s * w / 2, .864, -.117, .042, .052, 2.112);
      g.cyl(s * .998, .765, -.099, .462, .072, 10)
        .cyl(s * .998, .374, -.099, .084, .777, 7);
    }
    g.cyl(0, 1.268, 0, .039, 2.607, 7);
    g.set('#1f6546').cyl(0, 2.343, 0, 1.148, .352, 8, .081)
      .cyl(0, 2.109, 0, 1.15, .114, 8, 1, 0, 0, 0, true);
    g.pop();
  }
  // The Brewery blade and Cleo sign hang above the sidewalk. Both
  // building faces are west-facing and the brackets project over Gay.
  g.set('#123330', .56, .248).box(grill[0], 42.865, grill[1], .254, 2.134, .718)
    .box(grill[0], 41.537, grill[1], .269, .678, 2.114);
  g.set('#251c19', .529, .253).box(hotel[0], 39.762, hotel[1], .298, 1.665, .743)
    .cyl(hotel[0], 40.494, hotel[1], .371, .297, 14, 1, 0, 0, Math.PI / 2)
    .box(hotel[0], 38.957, hotel[1], .314, .296, 1.092);
  g.set('#a72b23', .35, .089, -.7).box(hotel[0], 38.951, hotel[1], .326, .186, .564);
  for (const [u, v, wall, y0, y1] of [[...grill, G, 41.539, 43.641], [...hotel, H, 39.159, 40.46]]) {
    for (const h of [y0, y1]) {
      g.set('#282823', .483, .454).box(u, h, (wall + v) / 2, .087, .079, v - wall + .184);
    }
  }
}

function lettering(mesh, W) {
  function sign(name, u, y, v, angle, w, h, material) {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), material);
    o.position.set(u, y, v);
    o.rotation.y = angle;
    o.name = name;
    o.receiveShadow = true;
    mesh.add(o);
  }
  const k = (A + B) / 2;
  sign('the_kennedy', k, 39.601, K + .498, 0, 3.581, .741, paintSign(672, 139, '#241e18', p => {
    p.fillStyle = p.strokeStyle = '#ffda8d';
    p.lineWidth = 3;
    p.strokeRect(106, 19, 460, 102);
    for (const x of [19, 586]) {
      for (let i = 0; i < 3; i++) p.strokeRect(x + i * 6, 14 + i * 6, 66 - 12 * i, 111 - 12 * i);
    }
    p.font = '55px serif';
    p.fillText('K E N N E D Y', 336, 70, 419);
    p.font = 'bold 24px serif';
    p.fillText('THE', 336, 18);
    p.fillText('EST. 2024', 336, 121);
  }, .73));
  const tailor = paintSign(322, 174, '#353a37', p => {
    p.clearRect(0, 0, 322, 174);
    p.fillStyle = '#baa577';
    p.font = 'bold 61px serif';
    p.fillText('SLOMSKI', 141, 51, 246);
    p.fillText('TAILOR', 185, 122, 223);
  }, 0);
  tailor.alphaTest = .29;
  sign('slomski_gay', k, 42.746, K - .192, 0, 1.617, .877, tailor);
  sign('slomski_union', A - .192, 42.746, K - 3.479, Math.PI / 2, 1.617, .877, tailor);
  sign('hope_brothers', (B + C) / 2, 39.681, H + .172, 0, 7.811, 1.026, paintSign(779, 102, '#bfb19c', p => {
    p.fillStyle = '#65564c';
    p.font = '49px sans-serif';
    p.fillText('H O P E   B R O T H E R S', 390, 50, 497);
  }, 0));
  sign('woodruffs', (C + D) / 2, 40.345, G + .213, 0, 15.429, 1.892, paintSign(1372, 168, '#c0b19c', p => {
    p.fillStyle = '#211e1a';
    p.font = 'bold 89px serif';
    p.fillText('WOODRUFF’S', 686, 79, 561);
    p.font = 'bold 41px sans-serif';
    p.fillText('424', 53, 135);
  }, 0));
  // Faded wall lettering above the low corner building. Small areas
  // of the underlying brick show through the two lines of paint.
  const ghost = paintSign(656, 462, '#6c4236', p => {
    const r = rng(1924);
    p.fillStyle = '#45434a';
    p.fillRect(0, 0, 656, 39);
    p.fillRect(0, 393, 656, 59);
    p.fillRect(598, 0, 58, 452);
    p.fillStyle = '#b4a89b';
    p.font = 'italic bold 159px serif';
    p.fillText('Kimball’s', 296, 154, 555);
    p.font = 'bold 113px sans-serif';
    p.fillText('JEWELERS', 307, 304, 554);
    for (let row = 0; row < 46; row++) {
      p.fillStyle = 'rgba(39,29,24,.21)';
      p.fillRect(0, row * 10, 656, 1);
      for (let x = (row % 2) * 13 - 26; x < 656; x += 26) {
        p.fillStyle = r() < .25 ? 'rgba(64,34,25,.23)' : 'rgba(116,65,56,.11)';
        p.fillRect(x, row * 10 + 1, 25, 9);
      }
    }
  }, 0);
  sign('kimballs_jewelers', B + .068, 56.173, -4.529, Math.PI / 2, 6.329, 4.457, ghost);

  const name = paintSign(130, 372, '#143330', p => {
    p.fillStyle = '#ddd9c8';
    for (const x of [6, 121]) p.fillRect(x, 0, 3, 372);
    p.font = 'bold 42px sans-serif';
    for (const [i, c] of [...'DOWNTOWN'].entries()) p.fillText(c, 65, 27 + i * 45);
  }, .56);
  const pub = paintSign(415, 124, '#143330', p => {
    p.fillStyle = '#eee9d7';
    p.font = '51px sans-serif';
    p.fillText('GRILL &', 207, 33);
    p.fillText('BREWERY', 207, 91);
    for (const y of [17, 103]) for (const x of [9, 359]) p.fillRect(x, y, 47, 3);
  }, .52);
  const cleo = paintSign(152, 358, '#231b19', p => {
    p.fillStyle = '#eee7dc';
    p.font = '19px sans-serif';
    p.fillText('HOTEL', 76, 17);
    p.font = '66px sans-serif';
    for (const [i, c] of [...'CLEO'].entries()) p.fillText(c, 76, 73 + i * 79);
  }, .67);
  const dial = paintSign(237, 237, '#ccc7b8', p => {
    p.clearRect(0, 0, 237, 237);
    p.translate(118.5, 118.5);
    p.fillStyle = '#cdcbbf';
    p.beginPath();
    p.arc(0, 0, 118, 0, 2 * Math.PI);
    p.fill();
    p.fillStyle = '#242521';
    p.font = 'bold 22px serif';
    for (let i = 1; i <= 12; i++) {
      const a = Math.PI * i / 6;
      p.fillText(i, 91 * Math.sin(a), -91 * Math.cos(a));
    }
    p.rotate(-1.83);
    p.fillRect(-3, -75, 6, 84);
    p.rotate(4.793);
    p.fillRect(-4, -48, 8, 54);
  }, 0);
  dial.alphaTest = .3;
  const plaque = paintSign(268, 75, '#26241f', p => {
    p.fillStyle = '#c5a971';
    p.font = 'italic 47px serif';
    p.fillText('Gay Street', 134, 37, 226);
  }, 0);
  const y = W.walkAt(...at(...clk));
  for (const s of [-1, 1]) {
    const phi = s * Math.PI / 2;
    sign('downtown_' + s, grill[0] + s * .139, 42.878, grill[1], phi, .712, 2.035, name);
    sign('grill_brewery_' + s, grill[0] + s * .149, 41.537, grill[1], phi, 2.109, .634, pub);
    sign('hotel_cleo_' + s, hotel[0] + s * .158, 39.884, hotel[1], phi, .735, 1.725, cleo);
    sign('clock_tablet_' + s, clk[0] + s * .114, y + 3.445, clk[1], phi, .639, .167, plaque);
    sign('clock_face_' + s, clk[0] + s * .18, y + 2.846, clk[1], phi, .85, .85, dial);
  }
}

export function gayUnion(W, add) {
  const g = new Geo(), r = rng(424);
  kennedy(g, r);
  cleo(g, r);
  woodruff(g, r);
  gayUnionBack(g, r, W);
  street(g, W);
  const posts = unionCabinets(g, W, 'north');
  const mesh = add(g, X, 0, Z, yaw);
  mesh.name = 'gay_union_east';
  mesh.material = lit();
  lettering(mesh, W);
  unionSigns(mesh, posts, 'north');
}

export function gayUnionWalk(W) {
  const fences = [];
  const block = (x, z, u, v, h) => {
    const start = at(x, z), end = at(u, v);
    const y = Math.min(W.walkAt(...start), W.walkAt(...end)) - .188;
    fences.push([...start, ...end, y, h]);
  };
  // The Kennedy's surveyed south wall extends beyond the coarse mesh
  // used to seed the walking grid.
  block(-11.35, K, A, K, 12);
  block(A, K, A, -45.935, 16);
  block(A, -45.935, -11.35, -45.935, 12);
  block(clk[0], clk[1] - .167, clk[0], clk[1] + .167, 3.6);
  for (const [a, b] of patios) {
    block(a, G, a, 1.4, 1.444);
    block(a, 1.4, b, 1.4, 1.444);
    block(b, 1.4, b, G, 1.444);
  }
  return [[], fences];
}
