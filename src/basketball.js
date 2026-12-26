// Women's Basketball Hall of Fame. The 2016 returns give two round ends of different
// sizes, a shallow well down the middle of the roof and a sphere over the north drum.
import { Geo } from './common.js';

const stone = ['#c7b8a5', .86, 0, 0, 15], glass = ['#193438', .16, .63], frame = ['#d2d3bd', .45, .3],
  copper = ['#91b5ac', .52, .18, 0, 5], seam = ['#73948b', .55, .15];
const tau = 2 * Math.PI;

// The rim is wider than the ball. Its steel net tapers down outside the glass stair.
function basket(G) {
  const R = 4.28, y = 42.01, n = 20;
  G.push(846.31, 0, -70.01);
  G.set('#887669', .95, 0, 0, 15).cyl(0, 24.9, 0, 4.4, 5.9, 40)
    .set(...stone).cyl(0, 27.86, 0, 4.34, .18, 40)
    .set(...glass).cyl(0, 32.48, 0, 3.86, 9.12, n)
    .set(...stone).cyl(0, 38.02, 0, 3.91, 2, n)
    .cyl(0, 39.12, 0, 4.02, .21, n);
  const point = (i, h, r) => [Math.cos(tau * i / n) * r, h, Math.sin(tau * i / n) * r];
  G.set(...frame);
  for (let i = 0; i < n; i++) {
    G.bar(point(i, 27.9, 3.87), point(i, 39.13, 3.93), .056)
      .bar(point(i, 27.82, 4.28), point(i, 39.8, 5.75), .054)
      .bar(point(i, 39.8, 5.75), point(i, 39.8, 6.38), .06)
      .bar(point(i, 39.74, 5.7), point(i, 38.58, 3.89), .046);
    for (let j = 0; j < 10; j++) {
      const net = (k, t) => point(k, 27.9 + t * 1.17, 4.29 + t * .144);
      G.bar(net(i, j), net(i + 1, j + 1), .017, 3, 1, true).bar(net(i + 1, j), net(i, j + 1), .017, 3, 1, true);
    }
  }
  for (let i = 1; i < 9; i++) G.cyl(0, 27.9 + i * 1.015, 0, 3.89, .056, n, 1, 0, 0, 0, true);
  G.tor(0, 39.42, 0, 5.68, .08, 6, 60).tor(0, 39.78, 0, 6.37, .125, 8, 64);
  // Two great circles and the two curved ribs, kept just proud of the leather.
  G.set('#b56438', .81, 0, 0, 5).sph(0, y, 0, R, 64, 36).set('#241e1a', .77)
    .tor(0, y, 0, R, .115, 6, 64).tor(0, y, 0, R, .102, 6, 64, 0, .89);
  for (const s of [-1, 1]) {
    const rib = (t, offset) => {
      const a = .39 + .42 * Math.sin(t) ** 2 + offset, u = Math.cos(t) * Math.cos(a), v = s * Math.sin(a);
      return [(R + .028) * (.63 * u + .777 * v), y + (R + .028) * Math.sin(t) * Math.cos(a), (R + .028) * (.63 * v - .777 * u)];
    };
    for (let i = 0; i < 64; i++) {
      const a = i * tau / 64, b = (i + 1) * tau / 64;
      G.quad(rib(a, -.024), rib(a, .024), rib(b, .024), rib(b, -.024));
    }
  }
  // The west-facing wordmark on the ball, following the leather in both axes.
  const ink = (a, b) => {
    const h = 1.12 + b, r = Math.sqrt((R + .048) ** 2 - h * h), t = -1.89 + (a + .32 * b - 2.14) / r;
    return [r * Math.sin(t), y + h, r * Math.cos(t)];
  };
  const stroke = (...points) => {
    for (let i = 2; i < points.length; i += 2)
      G.bar(ink(points[i - 2], points[i - 1]), ink(points[i], points[i + 1]), .087, 5);
  };
  stroke(0, 0, 0, 1, .54, 1, .63, .84, .54, .59, .15, .53, .59, .51, .67, .27, .52, 0, 0, 0);
  for (const x of [.88, 1.64]) {
    stroke(x + .5, .62, x + .16, .62, x, .5, x, .13, x + .1, 0, x + .48, .1);
    stroke(x + .5, 0, x + .5, x > 1 ? 1 : .66);
  }
  stroke(2.95, .1, 2.56, 0, 2.42, .1, 2.4, .45, 2.53, .62, 2.86, .62, 2.95, .4, 2.45, .28);
  stroke(3.19, 0, 3.19, .64, 3.2, .48, 3.52, .64, 3.71, .55, 3.71, 0);
  G.pop();
}

// Local x points out of the wall, z runs along it. Each of the two glazed slots
// interrupts the hipped roof as well as the six courses of square panels.
function side(G, east) {
  G.push(east ? 860.12 : 837.78, 0, -41, 0, east ? 0 : Math.PI);
  const dir = east ? 1 : -1;
  for (const [a, b] of [[-61.2, -51.6], [-48.55, -33.4], [-30.25, -14.6]]) {
    const z = ((a + b) / 2 + 41) * dir, len = b - a;
    G.push(0, 0, z);
    G.set(...stone);
    if (!east && a === -48.55) {
      // Recessed service doors below the center bay.
      G.box(-3.4, 34.55, 0, 6.8, 9.1, len).box(-4.2, 26, 0, 5.2, 8, len)
        .box(-.8, 26, -3.25, 1.6, 8, len - 6.5)
        .set('#514e4c').box(-1.57, 26.94, 4.44, .12, 3.5, 2.78)
        .set(...frame).box(-1.47, 26.94, 4.44, .08, 3.5, .05);
    } else G.box(-3.4, 30.55, 0, 6.8, 17.1, len);
    G.set(...stone).box(.09, 38.94, 0, .35, .22, len).box(.08, 30.44, 0, .26, 1.03, len);
    const w = (len - 2.15) / 2;
    for (const s of [-1, 1]) {
      G.push(0, 0, s * (w + 1.05) * .5);
      const count = Math.round(w / 1.04);
      G.set('#816d62', .89).box(.05, 34.02, 0, .09, 6.16, w);
      G.set('#ac9287', .85, 0, 0, 5);
      for (let j = 0; j < count; j++) for (let k = 0; k < 6; k++) {
        const z0 = w * (j / count - .5) + .013, z1 = z0 + w / count - .026, h = 30.96 + k * 1.02;
        G.quad([.12, h, z0], [.12, h + .992, z0], [.12, h + .992, z1], [.12, h, z1]);
      }
      G.set('#624f45', .68, .14);
      for (let j = 1; j < count; j += 2) for (const h of [31.97, 34.01, 36.05])
        G.box(.142, h, w * (j / count - .5), .045, .115, .115);
      G.pop();
    }
    G.set(...stone).box(.12, 34.1, 0, .18, 6.36, 1.05);
    // Round louvered vents break the eaves above the center pier.
    if (len > 12) {
      G.cyl(-.07, 39.14, 0, 1.07, .84, 32, 1, 0, 0, Math.PI / 2)
        .set('#53514a').cyl(.37, 39.14, 0, .59, .11, 24, 1, 0, 0, Math.PI / 2);
      for (let j = -3; j <= 3; j++) G.set(...frame).box(.46, 39.14 + j * .145, 0, .1, .055, 2 * Math.sqrt(.56 ** 2 - (j * .145) ** 2));
    }
    const slope = (i, top) => [top ? -6.38 : .21, top ? 42.27 : 39.21, len * (i - .5)];
    G.set(...copper).quad(slope(0, true), slope(1, true), slope(1, false), slope(0, false));
    G.set(...seam);
    const ribs = Math.round(len / .43);
    for (let i = 0; i <= ribs; i++) G.bar(slope(i / ribs, false), slope(i / ribs, true), i === 0 || i === ribs ? .085 : .023, 4, 1, true);
    G.box(.1, 39.14, 0, .28, .16, len).box(-6.35, 40.36, 0, .15, 3.8, len);
    for (const s of [-1, 1]) {
      const z0 = s * len / 2;
      if (a === -61.2 && s === -dir) continue;
      G.set(...stone).tri([.18, 39.17, z0], [-6.38, 42.25, z0], [-6.38, 39.05, z0]);
    }
    G.pop();
  }
  for (const [a, b] of [[-51.6, -48.55], [-33.4, -30.25]]) {
    const z = ((a + b) / 2 + 41) * dir, w = b - a;
    G.set(...glass).box(-3.39, 30.34, z, 6.54, 13.74, w)
      .set(...stone).box(-3.35, 38.19, z, 6.5, 2, w).box(-.08, 30.45, z, .4, 1.04, w);
    G.set(...frame);
    for (let i = 0; i <= 3; i++) G.box(-.055, 31.59, z + (i / 3 - .5) * w, .16, 11.22, .07);
    for (let j = -4; j <= 6; j++) G.box(-.035, 31 + j * 1.02, z, .13, .065, w);
  }
  G.pop();
}

export function basketballHall(add) {
  const G = new Geo();
  // Low center roof and the chamfered north end under the ball.
  G.set('#858580', .85, 0, 0, 5).box(848.95, 30.44, -37.9, 10, 16.88, 46.64);
  for (const x of [845.97, 849.6, 852]) for (const z of [-55, -42, -27])
    G.set('#a29e96', .63, .22, 0, 5).box(x, 39.42, z, 1.5, 1.1, 2.2);
  side(G, false); side(G, true);
  // Both side ridges turn the corners and meet above the chamfered end.
  const end = [[837.57, -61.2], [841.9, -67.55], [853, -68.3], [860.33, -61.2]];
  const ridge = [[844.16, -61.2], [846.2, -63.24], [851.55, -63.24], [853.74, -61.2]];
  for (let i = 1; i < end.length; i++) {
    const [x, z] = end[i - 1], [u, v] = end[i], [a, b] = ridge[i - 1], [c, d] = ridge[i];
    G.set(...stone).quad([x, 22, z], [x, 39.21, z], [u, 39.21, v], [u, 22, v])
      .set(...copper).quad([x, 39.21, z], [a, 42.27, b], [c, 42.27, d], [u, 39.21, v])
      .set(...seam).quad([a, 38.86, b], [c, 38.86, d], [c, 42.27, d], [a, 42.27, b]);
    G.set('#858580').quad([a, 38.87, b], [a, 38.87, -61.17], [c, 38.87, -61.17], [c, 38.87, d]);
  }
  G.set(...stone).box(848.45, 29.62, -11.38, 20.3, 15.24, 6.62);
  rotunda(G);
  add(G, 0, 0, 0).name = 'basketball_hall';
  const hoop = new Geo();
  basket(hoop);
  add(hoop, 0, 0, 0).name = 'giant_basketball';
}

// Raised metal letters. Coordinates are pairs in a 4 by 6 grid, from the baseline.
const letters = {
  A: '002640 1333', B: '00063645443303 3342413000', C: '451606010040', E: '46060040 0333', F: '000646 0333',
  H: '0006 4046 0343', K: '0006 0346 1340', L: '060040', M: '0006234640', N: '00064046',
  O: '011030414536160501', P: '00063645443303', R: '00063645443303 2340', S: '46160504133342413000',
  T: '0646 2620', U: '060110304146', W: '0610233046', '’': '2614'
};
function inscription(G, words, width, height, y, z, arc = 0) {
  const pitch = width / words.length;
  G.set('#615b4f', .39, .42);
  for (let i = 0; i < words.length; i++) {
    if (words[i] === ' ') continue;
    const x = (i + .5 - words.length * .5) * pitch, a = arc ? arc + x / z : 0;
    G.push(arc ? z * Math.sin(a) : x, y, z * Math.cos(a), 0, a);
    for (const path of letters[words[i]].split(' ')) {
      const pt = j => [(+path[j] - 2) * pitch * .165, +path[j + 1] * height / 6, 0];
      for (let j = 2; j < path.length; j += 2) G.bar(pt(j - 2), pt(j), height * .078, 4, 1, true);
    }
    G.pop();
  }
}

const cx = 846.06, cz = 1.3, turn = -.157;
const rail = a => [14.11 * Math.sin(a), 14.11 * Math.cos(a)];
const local = (x, z) => [cx + x * Math.cos(turn) + z * Math.sin(turn), cz + z * Math.cos(turn) - x * Math.sin(turn)];
// The front walk is 2.4 m above the forecourt. Leave a break at the stairs.
const ledges = [[-1.26, -.146], [.146, .92]];
export function hallWalk() {
  const decks = [], fences = [];
  const deck = (a, h, b, k, w) => decks.push([a[0], h, a[1], b[0], k, b[1], w]);
  deck(local(0, 19.52), 28.55, local(0, 14.08), 30.96, 3.9);
  deck(local(0, 14.1), 30.96, local(0, 10.5), 30.96, 4.7);
  for (const x of [-2.02, 2.02]) fences.push([...local(x, 19.52), ...local(x, 14.08), 28.5, 3.4]);
  for (const [a, b] of ledges) for (let i = 0; i < 6; i++) {
    const pt = (j, r) => {
      const t = a + (b - a) * j / 6;
      return local(Math.sin(t) * r, Math.cos(t) * r);
    };
    deck(pt(i, 12.38), 30.96, pt(i + 1, 12.38), 30.96, 3.45);
    fences.push([...pt(i, 14.11), ...pt(i + 1, 14.11), 27.4, 4.6]);
  }
  return [decks, fences];
}

function rotunda(G) {
  G.push(cx, 0, cz, 0, turn);
  G.set(...stone).cyl(0, 26.4, 0, 11.5, 9.06, 64)
    .set('#214551', .16, .42).cyl(0, 33.95, 0, 10.54, 6.15, 64)
    .set(...stone).cyl(0, 37.87, 0, 11.49, 2.02, 64)
    .set('#aa8d7f', .86).cyl(0, 37.24, 0, 11.54, .78, 64, 1, 0, 0, 0, true)
    .set(...frame).lathe([[11.48, 38.7], [11.7, 39.18], [11.38, 39.22], [11.35, 38.86]], 64)
    .set(...copper).lathe([[10.85, 38.86], [10.85, 39.68], [5.32, 42.35], [5.24, 42.3], [5.24, 38.84]], 64);
  for (let i = 0; i < 80; i++) {
    G.push(0, 0, 0, 0, tau * i / 80);
    G.set(...seam).bar([0, 39.68, 10.85], [0, 42.35, 5.32], .022, 4, 1, true);
    G.set(...frame).box(0, 33.98, 10.55, .06, 5.99, .09);
    if (i % 8 === 4) G.set(...stone).cyl(0, 33.87, 11.11, .254, 6.05, 12, 1, 0, 0, 0, true)
      .cyl(0, 36.7, 11.11, .3, .29, 12, 1.32);
    G.pop();
  }
  for (let i = 1; i < 6; i++) G.set(...frame).cyl(0, 30.95 + i, 0, 10.58, .063, 64, 1, 0, 0, 0, true);
  G.set(...stone).box(0, 33.42, 10.57, 4.15, 5.04, .38)
    .set(...frame).box(0, 32.09, 10.8, 2.25, 2.4, .11);
  for (const x of [-.525, .525]) G.set(...glass).box(x, 32.16, 10.89, .974, 2.1, .1);
  G.set(...frame).box(0, 31.07, 10.96, 2.04, .16, .05);
  for (const x of [-.073, .073]) G.box(x, 31.95, 11, .036, .48, .04);
  for (const [i, text] of ['HONOR THE PAST', 'CELEBRATE THE PRESENT', 'PROMOTE THE FUTURE'].entries())
    inscription(G, text, text.length * .14, .181, 34.32 - .35 * i, 10.808);

  // Outer retaining wall, white guard and raised name on the southwest arc.
  const edge = (a, h) => { const [x, z] = rail(a); return [x, h, z]; };
  for (const [a, b] of ledges) for (let i = 0; i < 20; i++) {
    const l = a + (b - a) * i / 20, r = l + (b - a) / 20;
    G.set('#a58972', .83, 0, 0, 15).quad(edge(l, 25.4), edge(r, 25.4), edge(r, 30.57), edge(l, 30.57))
      .set(...stone).quad(edge(l, 30.57), edge(r, 30.57), edge(r, 30.96), edge(l, 30.96))
      .quad(edge(l, 30.96), edge(r, 30.96), [10.36 * Math.sin(r), 30.96, 10.36 * Math.cos(r)], [10.36 * Math.sin(l), 30.96, 10.36 * Math.cos(l)])
      .set(...frame).bar(edge(l, 31.99), edge(r, 31.99), .046);
    for (let j = 0; j < 4; j++) {
      const t = l + (r - l) * j / 4;
      G.bar(edge(t, 30.94), edge(t, 32), j ? .015 : .035, 4, 1, true);
    }
  }
  inscription(G, 'WOMEN’S BASKETBALL HALL OF FAME', 11.84, .395, 29.79, 14.16, -.714);
  G.set(...stone).box(0, 29.36, 12.37, 4.18, 3.2, 3.42)
    .box(0, 28.25, 20.07, 4.27, .68, 1.16);
  for (let i = 0; i < 16; i++) {
    const h = 30.96 - i * .15;
    G.set('#989289', .86).box(0, (h + 27.6) / 2, 14.25 + i * .34, 4.06, h - 27.6, .34);
  }
  for (const x of [-2.1, 0, 2.1]) {
    if (x) G.set(...stone).plate([[14.06, 27.4], [19.52, 27.4], [19.52, 28.94], [14.06, 31.36]], .35, .02, x, 0, 0, 0, -Math.PI / 2);
    G.set(...frame).bar([x, 31.88, 14.08], [x, 29.48, 19.52], .046, 6);
    for (let j = 0; j <= 4; j++) G.cyl(x, 31.35 - j * .6, 14.08 + j * 1.36, .038, 1.07, 6);
  }
  G.pop();
}
