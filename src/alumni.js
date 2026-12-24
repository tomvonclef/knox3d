// Alumni Memorial Building. The five arched entrances face Middle Drive.
// The long axis runs slightly south of east. All elevations use the map datum.
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';

const X = -544.2, Z = 704.568, A = -.058, C = Math.cos(A), S = Math.sin(A);
const point = (x, z) => [X + x * C + z * S, Z - x * S + z * C];
const ground = (W, x, z) => W.groundAt(...point(x, z));
const sides = [-1, 1], Q = Math.PI / 2;
const M = .413, FRONT = .746, SILL = 27.863, TOP = 39.341, GAP = 3.81;
const TOWER = 15.244, NOSE = -1.087, CROWN = 44.108;
const SPAN = 25.643, WING = 44.315, END = 37.593;
const stone = (G, c = '#ebdcbe') => G.set(c, .88, 0, 0, 15);
const brick = (G, c = '#945848') => G.set(c, .91, 0, 0, 26);
const metal = G => G.set('#333237', .57, .57);
function pane(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}
function wall(G, l, r, bottom, top) {
  pane(brick(G), (l + r) / 2, (bottom + top) / 2, r - l, top - bottom, 0);
}
function slab(G, l, r, n, s, lo, hi) {
  G.box((l + r) / 2, (lo + hi) / 2, (n + s) / 2, r - l, hi - lo, s - n);
}
function band(G, width, y, h = .131, z = 0) {
  stone(G).box(0, y, z, width + .031, h, .249);
}
function stroke(G, x, y, u, v, z, width, depth) {
  G.box((x + u) / 2, (y + v) / 2, z, Math.hypot(x - u, y - v) + .004, width, depth, 0, 0, Math.atan2(v - y, u - x));
}

// Diamond leadwork clipped to each light. Use flat strips since these
// repeat in all five groups above the doors and around the two towers.
function lead(G, x, y, w, h) {
  G.set('#aaa99e', .41, .58);
  for (const d of sides) for (let t = -.5 * (h + w * 1.81) + .106; t < .5 * (h + w * 1.81) - .03; t += .306) {
    const l = Math.max(-.5 * w, (-.5 * h - t) / 1.81);
    const r = Math.min(.5 * w, (.5 * h - t) / 1.81);
    const p = (k, a) => [x + d * k, y + 1.81 * k + t + a, .086 + .003 * d];
    G.quad(p(l, -.011), p(r, -.011), p(r, .011), p(l, .011));
  }
}
function lancet(G, x, y, w) {
  const r = w * .42;
  for (const d of sides) {
    stone(G).bar([x, y + r * 1.255, .092], [x + r * d * .664, y + r * .496, .092], .052, 4);
    stone(G).tor(x + d * r * .634, y + r * .188, .093, r * .391, .039, 4, 6, 0, 0, -d * .596, Math.PI);
    G.set('#aa997c').cyl(x + d * r * .692, y + r * 1.381, .096, .072, .044, 6, 1, Q);
  }
}
function windows(G, x, y, n, h, ornate = false, spacing = .721) {
  const width = n * spacing, w = spacing - .138;
  pane(stone(G), x, y, width + .212, h + .247, .017);
  stone(G, '#bda887').box(x, y - h * .5 - .063, .046, width + .244, .154, .141);
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * spacing;
    const glass = shade(y > 32 ? '#64738a' : '#38434e', .42 + .93 * G.r());
    pane(G.set('#28282d'), u, y, w + .038, h + .023, .038);
    pane(G.set(glass, .18, .27), u, y, w, h, .059);
    if (ornate) {
      lead(G, u, y, w, h);
      lancet(G, u, y + h / 2 - .428, w);
    } else {
      pane(metal(G), u, y, .023, h, .072);
      pane(G, u, y + h * .18, w, .036, .081);
    }
  }
}

// Separate raised metal capitals. Split the inscription around the
// middle lantern, leaving the brickwork visible between the letters.
const letters = {
  A: ['00 24 40', '11 31'], L: ['04 00 40'], U: ['04 01 10 30 41 44'],
  M: ['00 04 21 44 40'], N: ['00 04 40 44'], I: ['20 24', '10 30', '14 34'],
  E: ['44 04 00 40', '02 32'], O: ['01 03 14 34 43 41 30 10 01'],
  R: ['00 04 34 43 32 02', '22 40']
};
function inscription(G, text, x) {
  G.set('#55585d', .47, .57);
  for (let i = 0; i < text.length; i++) {
    const u = x + (i - (text.length - 1) / 2) * .423;
    for (const path of letters[text[i]]) {
      const p = path.split(' ').map(a => [u + (Number(a[0]) - 2) * .063, 32.559 + Number(a[1]) * .082]);
      for (let j = 1; j < p.length; j++) stroke(G, ...p[j - 1], ...p[j], .073, .024, .053);
    }
  }
}
function lamp(G, u) {
  G.push(u, 31.216, 0);
  metal(G).box(0, .88, .097, .081, 1.751, .132)
    .box(0, 1.382, .081, .364, .445, .122)
    .bar([0, .645, .123], [0, .965, .881], .039)
    .bar([0, .904, .123], [0, .966, .894], .039)
    .bar([0, 1.484, .095], [0, 2.156, 1.212], .049)
    .bar([0, 1.751, .194], [0, 1.956, .761], .027);
  // Small sculpted animal above each bracket. The silhouette and
  // curls follow the photograph. The body is only 30 cm across.
  G.sph(0, 1.995, .219, .119, 6, 4, 1.669, .152)
    .sph(0, 2.228, .261, .113, 7, 4).sph(0, 2.211, .376, .071, 5, 3);
  for (const d of sides) {
    G.bar([.063 * d, 2.089, .254], [.096 * d, 2.022, .497], .038)
      .bar([.081 * d, 2.089, .16], [.335 * d, 2.107, .018], .017, 4)
      .box(.326 * d, 2.107, .033, .061, .065, .042);
  }
  G.tor(0, .715, .367, .176, .02, 3, 7, 0, Q);
  // Warm glass behind a pointed canopy and three tiers of paired
  // scrolls. Align each pair with a flat of the hexagon.
  G.set('#967944', .55, .31, -.314).cyl(0, 1.377, .799, .23, .682, 6);
  metal(G).cyl(0, .995, .799, .272, .083, 6)
    .cyl(0, 1.725, .799, .252, .044, 6)
    .cyl(0, 1.964, .799, .035, .097, 5);
  G.set('#b2a078', .63, .41).cyl(0, 1.83, .799, .237, .201, 6, .077);
  for (let j = 0; j < 6; j++) {
    G.push(0, 0, .799, 0, j * Math.PI / 3);
    metal(G).cyl(0, 1.393, .23, .016, .802, 4);
    G.push(0, 0, 0, 0, Math.PI / 6);
    for (const h of [1.131, 1.353, 1.575]) {
      for (const d of sides) {
        G.tor(d * .061, h, .218, .057, .013, 3, 8, 0, 0, d > 0 ? -Q : 0, 3 * Q);
        stroke(G, d * .061, h - .057, 0, h - .096, .218, .02, .024);
      }
      G.box(0, h + .01, .219, .058, .058, .033, 0, 0, Q / 2);
    }
    G.pop();
    G.pop();
  }
  G.pop();
}
// The five groups over the portals have recessed trefoil heads. Trace
// the three lobes over the lead, leaving the lead visible through them.
function portalWindows(G, x) {
  const y = 36.064, sill = 35.375, bar = 36.423;
  pane(stone(G), x, y, 2.135, 1.817, .014);
  const bevel = (w, h, z) => [[x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z]];
  const inner = bevel(.907, .751, .042), outer = bevel(1.034, .881, .182);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    stone(G).quad(inner[i], inner[k], outer[k], outer[i]);
  }
  for (const d of sides) {
    stone(G).box(x + d * 1.052, y, .098, .054, 1.817, .176)
      .box(x + d * .296, y, .088, .073, 1.512, .128)
      .box(x, y + d * .893, .098, 2.119, .047, .176);
  }
  for (const offset of [-.592, 0, .592]) {
    const u = x + offset, h = 1.438;
    pane(metal(G), u, sill + h / 2, .478, h, .05);
    pane(G.set(shade('#50647d', .42 + .93 * G.r()), .18, .27), u, sill + h / 2, .438, h, .064);
    lead(G, u, sill + h / 2, .438, h);
    metal(G).box(u, bar, .113, .483, .037, .042);
    for (const d of sides) G.box(u + d * .228, bar - .513, .104, .019, 1.058, .031);
    // The inner silhouette and the shallow outer arch share a spring.
    const profile = (t, mid) => {
      const a = Math.abs(t);
      const r = mid ? .108 : .065;
      const rise = Math.sqrt(Math.max(0, r * r - (mid ? a : a - .173) ** 2));
      return [u + t, bar + .101 + (mid ? .078 : .014) + rise, .135];
    };
    const half = [-.238, -.22, -.194, -.173, -.15, -.125, -.108].map(t => profile(t, false));
    for (const t of [-.108, -.093, -.065, -.031]) half.push(profile(t, true));
    const head = [...half, profile(0, true), ...half.reverse().map(([p, q, z]) => [2 * u - p, q, z])];
    for (let i = 1; i < head.length; i++) {
      const a = head[i - 1], b = head[i];
      const top = p => [p[0], sill + h + .005, .132];
      if (a[0] !== b[0]) stone(G).quad(a, b, top(b), top(a));
      stone(G, '#aa987a').quad(a, b, [b[0], b[1], .063], [a[0], a[1], .063]);
    }
    stone(G).tor(u, bar + .088, .147, .282, .015, 4, 14, 0, 0, 0, Math.PI);
  }
}

// The jambs finish at the stone opening. Dark metal liners reduce
// the clear width to about 1.7 m in the frontal Middle Drive view.
function doors(G, single, spring) {
  const frame = () => G.set(single ? '#182134' : '#352f31', .52, .51);
  const glass = shade('#4e5b61', .881 + .451 * G.r());
  const arc = (i, r, z) => [r * Math.cos(i * Math.PI / 20), spring + r * Math.sin(i * Math.PI / 20), z];
  for (let i = 0; i < 20; i++) {
    G.set(glass, .18, .32).tri([0, spring, -.813], arc(i, .874, -.813), arc(i + 1, .874, -.813));
    frame().quad(arc(i, .866, -.763), arc(i + 1, .866, -.763), arc(i + 1, 1.119, -.763), arc(i, 1.119, -.763));
    G.quad(arc(i, .866, -.763), arc(i + 1, .866, -.763), arc(i + 1, .866, -.818), arc(i, .866, -.818));
  }
  pane(G.set(glass, .18, .32), 0, (spring + SILL) / 2, 1.76, spring - SILL, -.813);
  const height = spring - SILL;
  for (const d of sides) {
    frame().box(.986 * d, SILL + height / 2, -.779, .243, height, .088);
    const u = single ? .48 : .43;
    const h = height + Math.sqrt(.866 ** 2 - u ** 2) - .008;
    pane(G.set('#938e7f', .43, .58), d * u, SILL + h / 2, .019, h, -.802);
  }
  for (let j = 0; j < 4; j++) {
    const y = 28.354 + j * .46;
    const w = 2 * Math.sqrt(.866 ** 2 - Math.max(0, y - spring) ** 2);
    pane(G.set('#938e7f', .43, .58), 0, y, w, .018, -.799);
  }
  frame().box(0, SILL + .097, -.766, 1.76, .182, .115);
  if (single) {
    // One leaf, a transom and two sidelights. The fine divisions in
    // the glass pass behind the circular automatic door decal.
    G.box(0, 29.938, -.739, 1.638, .197, .101);
    for (const d of sides) G.box(d * .536, 28.942, -.742, .212, 2.125, .113);
    pane(G.set('#928d82', .46, .51), 0, 29.123, .013, 2.489, -.795);
    G.set('#e6d59c', .68).cyl(0, 29.219, -.767, .093, .015, 18, 1, Q);
    metal(G).box(0, 29.219, -.755, .151, .021, .009)
      .box(.579, 28.951, -.644, .038, 1.892, .04)
      .box(1.49, 28.88, .063, .162, .173, .065);
    G.set('#a99e8f', .47, .59).cyl(1.49, 28.88, .107, .063, .028, 12, 1, Q);
  } else {
    for (const d of sides) {
      frame().box(.054 * d, 29.122, -.766, .097, 2.508, .13);
      metal(G).box(.078 * d, 28.971, -.657, .028, 2.054, .044);
      for (const y of [28.121, 29.83]) G.box(.078 * d, y, -.69, .03, .034, .081);
    }
  }
}

function portal(G, x) {
  const spring = 29.529, r = 1.661;
  G.push(x);
  wall(G, -GAP / 2, GAP / 2, SILL + 3.41, 37.022);
  // The semicircular reveals step inward across five concentric
  // stone moldings to the glazed doors behind the wall.
  const arch = (i, rad, z) => [rad * Math.cos(i * Math.PI / 16), spring + rad * Math.sin(i * Math.PI / 16), z];
  const sections = [[1.105, -.812], [1.138, -.546], [1.186, -.529], [1.269, -.323], [1.332, -.304],
    [1.393, -.175], [1.447, -.149], [1.512, -.061], [1.562, -.038], [1.585, .063], [r, .039]];
  for (let j = 1; j < sections.length; j++) {
    const a = sections[j - 1], b = sections[j];
    stone(G, j % 2 ? '#e8d4b0' : '#b8a688');
    for (let i = 0; i < 16; i++) {
      const p = arch(i, ...b), q = arch(i + 1, ...b);
      G.quad(arch(i, ...a), arch(i + 1, ...a), q, p);
      if (j + 1 === sections.length) {
        const top = SILL + 3.41;
        brick(G).quad(p, q, [q[0], top, 0], [p[0], top, 0]);
        stone(G, '#b8a688');
      }
    }
  }
  for (const d of sides) {
    const x = d * (r + GAP / 2) / 2;
    pane(brick(G), x, (spring + SILL + 3.41) * .5, GAP / 2 - r, SILL + 3.41 - spring, 0);
    // The sides splay from the door to the face of the pier. Carry
    // the three bed joints across the change of plane.
    const levels = [SILL, 28.266, 28.627, 29.087, spring];
    const courses = [[1.105, -.812], [1.591, .039], [GAP / 2, .039]];
    for (let j = 1; j < courses.length; j++) {
      const [a, z] = courses[j - 1], [b, v] = courses[j];
      const strip = (lo, hi) => G.quad([d * a, lo, z], [d * b, lo, v], [d * b, hi, v], [d * a, hi, z]);
      for (let k = 1; k < levels.length; k++) {
        const lo = levels[k - 1], hi = levels[k];
        stone(G, k % 2 ? '#e1d2b7' : '#e6d7bc');
        strip(lo, hi - .009);
        G.set('#988874');
        strip(hi - .009, hi);
      }
    }
    // Close the shelf between the curved mouldings and straight jamb.
    const shelf = sections.map(([u, z]) => [d * u, spring, z]);
    for (let k = 1; k < shelf.length; k++) {
      const foot = ([u, y, z]) => [d * (1.105 + .486 * (z + .812) / .851), y, z];
      const a = shelf[k - 1], b = shelf[k];
      if (k === 1) stone(G).tri(a, b, foot(b));
      else stone(G).quad(a, b, foot(b), foot(a));
    }
    stone(G).box(d * 1.673, spring - .078, .091, .197, .166, .141)
      .box(d * 1.749, 28.251, .081, .312, .766, .096)
      .box(d * 1.728, 28.645, .123, .354, .061, .183)
      .box(d * 1.749, 28.713, .09, .312, .063, .144);
    G.tor(d * 1.677, spring - .082, .172, .069, .024, 4, 9, 0);
    G.sph(d * 1.677, spring - .082, .177, .032, 5, 4);
  }
  doors(G, x === -2 * GAP, spring);
  slab(stone(G), -1.131, 1.131, -.874, .117, SILL - .112, SILL + .003);
  G.pop();
  lamp(G, x);
  portalWindows(G, x);
}
export function alumniEntrance(G) {
  const w = 2 * (TOWER - 3.171);
  G.push(M, 0, FRONT, 0, Math.PI);
  for (let j = -2; j <= 2; j++) portal(G, j * GAP);
  for (const d of sides) {
    wall(G, d * 2.5 * GAP, d * w / 2, 21.4, 37.022);
    windows(G, d * 10.611, 29.614, 1, 1.764, true, .826);
    stone(G).box(d * 10.793, 28.679, .03, 2.516, .154, .165);
    metal(G).cyl(d * (w / 2 - .107), 32.749, .091, .064, 9.985, 5);
  }
  wall(G, -w / 2, w / 2, 37.022, TOP);
  band(G, w, 37.064);
  band(G, w, TOP, .142);
  for (let i = -2; i <= 2; i++) {
    const x = i * GAP;
    stone(G).box(x, TOP - .292, .023, .333, .583, .113);
    pane(metal(G), x, TOP - .218, .177, .507, .096);
  }
  inscription(G, 'ALUMNI', -1.902);
  inscription(G, 'MEMORIAL', 1.97);
  G.pop();
}

// A walk round the envelope, splitting the stepped plan at each
// change of height. Keep these same segments for the walk blockers.
function edge(G, walls, d, p, q, cap, detail, base = 14.7) {
  const map = ([x, z]) => [M + d * x, z];
  const a = map(d < 0 ? p : q), b = map(d < 0 ? q : p);
  if (walls) walls.push([...a, ...b, base, cap]);
  face(G, a, b, w => {
    G.push(w / 2);
    wall(G, -w / 2, w / 2, base, cap);
    band(G, w, cap);
    if (detail) detail(w);
    G.pop();
  });
}
function roofStrip(G, x0, x1, v0, v1, end, h, h1 = h) {
  G.quad([x0, h, v0], [x0, h1, end], [x1, h1, end], [x1, h, v1]);
}
function tower(G, walls, d) {
  const c = M + d * TOWER, cut = .464, w = 3.171, b = 1.594;
  const points = [[-w, FRONT], [-w, cut], [-b, NOSE], [b, NOSE], [w, cut], [w, 5.572], [w, 10.609], [-w, 10.609], [-w, FRONT]];
  const y = z => 43.501 - z * .031;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1], q = points[i];
    edge(G, i > 5 ? null : walls, d, [p[0] + TOWER, p[1]], [q[0] + TOWER, q[1]], CROWN, width => {
      if (i > 5) return;
      band(G, width, 28.894, .13);
      band(G, width, 37.063, .117);
      band(G, width, 39.419, .278);
      pane(brick(G, '#a66147'), 0, 41.816, width, 4.504, .009);
      if (i === 3 || i === 4) {
        windows(G, 0, 38.003, 1, .634, false, .414);
        if (i === 4) windows(G, 0, 41.674, 1, .676, false, .443);
        else {
          pane(stone(G), 0, 41.789, 1.305, 3.212, .033);
          lancet(G, 0, 42.828, 1.018);
        }
        pane(stone(G), 0, 32.843, 1.132, 5.796, .014);
        for (const [a, h] of [[30.948, 1.727], [33.757, 2.558]]) windows(G, 0, a, 1, h, true, .836);
        for (const s of sides) {
          stone(G).tor(s * .169, 32.227, .079, .119, .031, 4, 8, 0)
            .tor(s * .169, 35.346, .071, .125, .039, 4, 9, 0);
        }
        pane(metal(G), 0, 33.495, .708, .059, .139);
      }
      if (i === 5) {
        windows(G, -d * .936, 35.958, 3, 1.523, true);
        windows(G, -d * .936, 32.244, 1, 1.296, true);
      }
    }, i > 5 ? 38.314 : 16.37);
    const a = [c + d * p[0], y(p[1]), p[1]], b = [c + d * q[0], y(q[1]), q[1]];
    G.set('#8d8b83', .9).tri([c, y(4.174), 4.174], a, b);
  }
  G.set('#a8a8a4', .85, .132).box(c, 43.789, 2.136, 2.012, .561, 1.722)
    .box(c + d * 1.149, 43.775, 7.896, 1.486, 1.076, 1.543);
  G.set('#babab4').box(c + d * 1.149, 44.373, 7.896, 1.577, .147, 1.632);
}
function auditorium(G, walls, d) {
  edge(G, walls, d, [TOWER + 3.171, 5.572], [22.866, 7.398], TOP, w => {
    for (const [y, h] of [[25.836, 1.331], [29.732, 1.716], [34.197, 1.62]]) {
      windows(G, 0, y, 3, h, true);
    }
    for (const y of [28.439, 37.063]) band(G, w, y, .226);
  });
  edge(G, walls, d, [22.866, 7.398], [SPAN, 7.521], TOP, w => {
    for (const y of [28.439, 37.063]) band(G, w, y, .226);
    metal(G).cyl(-d * .958, 31.42, .148, .093, 14.71, 6).box(-d * .958, 38.749, .126, .581, .423, .397);
  });
  edge(G, null, d, [SPAN, 7.521], [SPAN, END], TOP, null, 36.32);
  const x = u => M + u * d;
  const h = v => 38.548 + .06136 * v;
  const front = (u, v, r, s) => {
    const a = [x(u), h(v), v], b = [x(r), h(s), s];
    G.set('#a8a59f', .81, .243).quad(a, b, [x(r), 39.956, 22.948], [x(u), 39.956, 22.948]);
    metal(G).bar(a, b, .086, 4, 1, true);
  };
  front(0, FRONT, TOWER, FRONT);
  front(TOWER, FRONT, TOWER + 3.171, 5.572);
  front(TOWER + 3.171, 5.572, 22.866, 7.398);
  front(22.866, 7.398, SPAN, 7.521);
  roofStrip(G.set('#a3a19b', .83, .172), M, x(SPAN), 22.948, 22.948, END, 39.956, 39.087);
  const a = x(SPAN);
  brick(G, '#945349').tri([a, TOP, (TOP - 38.548) / .06136], [a, 39.956, 22.948],
    [a, TOP, END - (END - 22.948) * (TOP - 39.087) / .869]);
  for (let j = 0; j < 30; j++) {
    const u = (j + .51) * SPAN / 30;
    const z = u < TOWER ? FRONT : u < 18.415 ? FRONT + 4.826 * (u - TOWER) / 3.171 :
      u < 22.866 ? 5.572 + 1.826 * (u - 18.415) / 4.451 : 7.528;
    metal(G).bar([x(u), h(z), z], [x(u), 39.975, 22.948], .032, 4, 1, true)
      .bar([x(u), 39.973, 22.948], [x(u), 39.103, END], .032, 4, 1, true);
  }
}
function bays(G, w, count, levels) {
  for (let i = 0; i < count; i++) {
    const x = w * ((i + .5) / count - .5);
    for (const y of levels) windows(G, x, y, w / count > 3.5 ? 3 : 2, y < 24 ? 1.427 : 1.742);
  }
}
// The two long street walls have dark brick diamonds between the
// limestone bands. In the lower court only the basement vents open.
function wingFace(G, d, w) {
  band(G, w, 28.433, .135);
  band(G, w, 34.528, .271);
  const l = -w / 2 + .421, r = -l, bottom = 28.831, top = 34.13;
  const pitch = (r - l) / 16, rise = (top - bottom) / 3;
  for (const s of sides) {
    G.set('#543a35', .94, 0, 0, 16);
    for (let i = -2; i < 16; i++) {
      const point = (j, a) => [s * (l + pitch * (i + j) + a), bottom + j * rise, .012 + s * .002];
      const a = Math.max(0, -i), b = Math.min(3, 16 - i);
      G.quad(point(a, -.047), point(a, .047), point(b, .047), point(b, -.047));
    }
  }
  for (let i = -1; i <= 1; i++) {
    const x = w * (.226 * i - .051 * d);
    stone(G).box(x, 36.911, .085, .325, .491, .182);
    pane(metal(G), x, 36.997, .141, .309, .183);
  }
  metal(G).cyl(d * (w * .5 - 2.027), 31.274, .132, .083, 11.601, 6);
  for (let i = 0; i < 5; i++) {
    const x = d * (w / 2 - 3.927 - 3.019 * i);
    pane(brick(G), x, 26.616, 1.836, 2.156, .008);
    pane(metal(G), x, 26.617, 1.618, 1.905, .021);
    for (let j = 0; j < 14; j++) pane(G.set('#555553', .53, .316), x, 25.711 + .137 * j, 1.578, .054, .042);
  }
}
function wing(G, walls, d) {
  const front = d < 0 ? 7.317 : 7.703, x = p => M + d * p, cap = 37.118;
  edge(G, walls, d, [SPAN, 7.521], [WING, front], cap, w => wingFace(G, d, w));
  const flank = (a, b) => edge(G, walls, d, [WING, a], [WING, b], cap,
    width => bays(G, width, Math.max(1, Math.floor(width / 4.387)), [23.566, 27.618, 31.464, 34.628]));
  const end = d < 0 ? END : 34.35;
  if (d < 0) {
    flank(front, 16.907);
    const p = [[WING, 16.907], [48.1, 16.907], [50.493, 19.42], [50.493, 22.973], [48.141, 25.576], [WING, 25.576]];
    for (let i = 1; i < p.length; i++) {
      edge(G, walls, d, p[i - 1], p[i], 36.039, w => {
        if (i === 3) bays(G, w, 1, [25.109, 29.681, 33.037]);
      });
      const pt = a => [x(a[0]), 35.113, a[1]];
      G.set('#8a8681').tri(pt(p[i - 1]), pt(p[i]), [x(WING), 35.113, 21.24]);
    }
    edge(G, null, d, [WING, 16.907], [WING, 25.576], cap, null, 34.971);
    flank(25.576, end);
  } else flank(front, end);
  // The modeled stadium overhang intersects the last few square metres
  // of the service wing. Leave a short diagonal clearance under the stand.
  const back = d < 0 ? WING : 40.872;
  if (back < WING) edge(G, walls, d, [WING, end], [back, END], cap);
  edge(G, walls, d, [back, END], [SPAN, END], cap,
    w => bays(G, w, 4, [20.447, 24.266, 28.146, 32.016, 34.942]));
  const h = u => 36.556 - .024 * (u - SPAN), z = u => 7.521 + (front - 7.521) * (u - SPAN) / (WING - SPAN);
  const p = (u, v) => [x(u), h(u), v];
  G.set('#a29d94', .84).quad(p(SPAN, 7.521), p(back, z(back)), p(back, END), p(SPAN, END));
  if (back < WING) G.quad(p(back, z(back)), p(WING, front), p(WING, end), p(back, END));
  for (let i = 0; i < 3; i++) {
    const u = 29.58 + i * 5.342, v = i % 2 ? 27.36 : 12.124;
    G.set('#a3a399', .69, .21).box(x(u), h(u) + .211, v, 1.361, .527, 1.21);
  }
}
function backstage(G, walls, d) {
  const p = [[SPAN, END], [SPAN, 41.201], [18.94, 41.201], [18.94, 42.845], [11.51, 42.845], [9.498, 44.601], [0, 44.601]];
  const x = u => M + d * u, h = z => 33.712 - (z - END) * .058;
  for (let i = 1; i < p.length; i++) {
    const [u, v] = p[i - 1], [r, s] = p[i];
    edge(G, walls, d, p[i - 1], p[i], 34.557, w => {
      if (w > 4) bays(G, w, 2, [20.47, 24.43, 28.47, 31.507]);
    });
    if (u !== r) G.set('#a39d93', .92).quad([x(u), h(END), END], [x(u), h(v), v],
      [x(r), h(s), s], [x(r), h(END), END]);
  }
  edge(G, null, d, [SPAN, END], [0, END], 39.701, width => {
    for (const s of sides) metal(G).cyl(s * width * .25, 36.588, .154, .083, 5.903, 6);
  }, 33.41);
  for (const u of [5.43, 18.971]) {
    G.set('#9a9793').box(x(u), 33.774, 39.937, u < 7 ? 1.548 : 3.021, .625, 1.721);
  }
}

// The east pole and lantern are visible as separate survey returns.
// The matching western mast is positioned from the northwest view.
const poles = [[-31.164, .186, 27.224, 36.531], [34.862, -.149, 28.401, 37.805]];
export const ALUMNI_LAMPS = poles.map(([x, , , h]) => {
  const [u, v] = point(x, -2.252);
  return [u, h, v];
});
function lamps(G) {
  for (const [x, z, base, h] of poles) {
    G.set('#202936', .61, .457)
      .box(x, base - .338, z, .493, .794, .573)
      .box(x, (base + h - .793) * .5, z, .149, h - base - .793, .151)
      .bar([x, h - .854, z], [x, h + .079, -2.252], .089, 4)
      .box(x, h + .117, -2.252, .389, .193, .531);
    G.set('#e5d9b0', .62, 0, -.623).box(x, h, -2.252, .338, .051, .462);
  }
  // In the east stair photograph the square plate sits just to the
  // right of its mast, facing traffic coming from the west.
  metal(G).box(34.752, 30.945, -.196, .463, .455, .044, 0, 1.17);
}
function closureSign(mesh) {
  // The two smallest lines below the weekday restriction are unresolved.
  const mat = paintSign(336, 330, '#e6e5dd', p => {
    p.strokeStyle = p.fillStyle = '#29292c';
    p.lineWidth = 5;
    p.strokeRect(6, 6, 324, 318);
    p.font = 'bold 48px sans-serif';
    for (const [i, line] of ['MIDDLE DR', 'CLOSED', 'AHEAD'].entries()) p.fillText(line, 168, 44 + i * 49, 295);
    p.font = 'bold 29px sans-serif';
    p.fillText('MONDAY–FRIDAY', 168, 195, 297);
    p.fillRect(87, 239, 162, 7);
    p.fillRect(66, 275, 204, 7);
  }, 0);
  const sign = new T.Mesh(new T.PlaneGeometry(.457, .449), mat);
  sign.name = 'alumni_middle_drive';
  sign.position.set(34.729, 30.945, -.205);
  sign.rotation.y = Math.PI + 1.17;
  mesh.add(sign);
}

function railing(G, a, b, yellow, posts) {
  const p = (t, h) => a.map((x, i) => x + (b[i] - x) * t + (i === 1 ? h : 0));
  const n = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / (yellow ? 1.138 : .143)));
  for (let j = 0; j <= n; j++) {
    if (j === 0 || j === n) {
      const key = (j === 0 ? a : b).join(',');
      if (posts.has(key)) continue;
      posts.add(key);
    }
    metal(G).bar(p(j / n, -.121), p(j / n, 1.017), j % 8 ? .017 : .035, 4);
  }
  G.bar(p(0, 1.011), p(1, 1.011), .033, 6).bar(p(0, .143), p(1, .143), .028);
  if (yellow) {
    G.set('#eac334').bar(p(0, 1.03), p(.267, 1.03), .046, 6).bar(p(0, 1.03), p(0, .617), .046, 6);
  }
}
function walk(W, G) {
  const decks = [], fences = [], posts = new Set();
  const xyz = ([x, y, z]) => { const [u, v] = point(x, z); return [u, y, v]; };
  const deck = (a, b, width) => decks.push([...xyz(a), ...xyz(b), width]);
  const fence = ([x, y, z], [u, k, v], h) =>
    fences.push([...point(x, z), ...point(u, v), Math.min(y, k) - .113, Math.abs(y - k) + h + .136]);
  const rail = (a, b, stairs = false) => {
    fence(a, b, stairs ? 1.153 : 4.179);
    if (G) railing(G, a, b, stairs, posts);
  };
  // Top of each paving strip follows a measured longitudinal section.
  // A short apron ties it into the four-metre terrain on the street side.
  function walkStrip(path, front, back) {
    for (let i = 1; i < path.length; i++) {
      const [x, a] = path[i - 1], [u, b] = path[i], v = (front + back) * .5;
      deck([x, a, v], [u, b, v], back - front);
      if (G) {
        stone(G, i % 2 ? '#b2aca4' : '#bab3a7').quad([x, a, front], [x, a, back], [u, b, back], [u, b, front]);
        brick(G).quad([x, a, back], [x, 22.872, back], [u, 22.872, back], [u, b, back]);
      }

      const n = Math.ceil((u - x) / 2.56), l = front - .734;
      const p = j => {
        const t = x + (u - x) * j / n;
        return [t, a + (b - a) * j / n, ground(W, t, l) + .069];
      };
      for (let j = 0; j < n; j++) {
        const [m, h, c] = p(j), [o, k, d] = p(j + 1), mid = (m + o) * .5;
        deck([mid, (c + d) * .5, l], [mid, (h + k) * .5, front], o - m);
        if (G) stone(G, '#a9a39a').quad([m, c, l], [m, h, front], [o, k, front], [o, d, l]);
      }
    }
  }
  function landing(left, right, front, back, h) {
    const mid = (left + right) * .5;
    deck([mid, h, front], [mid, h, back], right - left);
    if (G) slab(stone(G), left, right, front, back, 22.814, h);
  }
  function steps(x, r, z, s, a, b, n, alongX = false) {
    const mid = (x + r) * .5, v = (z + s) * .5;
    if (alongX) deck([x, a, v], [r, b, v], s - z);
    else deck([mid, a, z], [mid, b, s], r - x);
    if (G) {
      for (let j = 0; j < n; j++) {
        const t = j / n, u = (j + 1) / n, y = a + (b - a) * (a < b ? u : t);
        stone(G, j % 2 ? '#b3a89c' : '#a89c8d');
        if (alongX) slab(G, x + (r - x) * t, x + (r - x) * u, z, s, 22.881, y);
        else slab(G, x, r, z + (s - z) * t, z + (s - z) * u, 22.881, y);
      }
    }
  }
  function bicycles(start, stop, z, h, y, count) {
    fence([start, h, z], [stop, y, z], .921);
    if (!G) return;
    for (let j = 0; j < count; j++) {
      const f = j / (count - 1), x = start + (stop - start) * f, base = h + (y - h) * f;
      metal(G).tor(x, base + .619, z, .215, .024, 4, 10, 0, 0, 0, Math.PI);
      for (const d of sides) G.cyl(x + d * .215, base + .295, z, .024, .655, 5);
    }
  }

  // Keep the recessed thresholds level. The sidewalk climbs to the east
  // while the two basement approaches drop away behind the railings.
  const front = -3.411, l = M - 12.073, r = M + 12.073;
  walkStrip([[l, SILL], [M - 2, SILL], [M + 9.525, SILL], [r, 27.994]], front, FRONT);
  if (G) {
    G.push(M, 0, FRONT, 0, Math.PI);
    wall(G, -12.073, 12.073, 15, SILL);
    G.pop();
  }
  for (let j = -2; j <= 2; j++) {
    const u = M + GAP * j;
    deck([u, SILL, FRONT], [u, SILL, FRONT + .813], 2.221);
  }
  // West steps descend straight from the bicycle hoops toward the wing.
  const w0 = -27.245, w1 = -24.814, wTop = 27.349, wBase = 24.994, run = -.232;
  walkStrip([[-35.38, 27.011], [-31.164, 27.159], [w0, wTop], [w1, wTop]], -2.661, run);
  walkStrip([[w1, wTop], [-23.297, 27.366], [-18.002, 27.615], [l, SILL]], front, .811);
  steps(w0, w1, run, 4.612, wTop, wBase, 14);
  landing(w0, w1, 4.612, 7.541, wBase);
  for (const x of [w0, w1]) rail([x, wTop, run], [x, wBase, 4.612], true);
  rail([w0, wTop, run], [-35.38, 27.011, run]);
  fence([w0, 23.264, run], [-35.38, 23.264, run], 4.38);
  rail([-23.297, 27.366, .746], [-18.019, 27.615, .746]);
  fence([w1, 23.264, .811], [-18.002, 23.264, .811], 4.479);
  fence([w1, wTop, run], [-23.297, wTop, .811], 3.738);
  if (G) {
    slab(brick(G), w1, -23.297, -.529, .791, 23.561, wTop - .064);
    slab(stone(G), w1 - .038, -23.267, -.577, .819, wTop - .064, wTop);
  }
  bicycles(-18.751, -22.906, -.327, 27.578, 27.382, 6);

  // A short first flight at the east turns ninety degrees at a square
  // landing. The second flight descends westwards to the lower court.
  const e0 = 29.019, e1 = 31.45, low = 23.596, eTop = 28.336, mid = 27.381, eBase = 24.675;
  const foot = 1.642, rear = 4.156, turn = -.729;
  walkStrip([[r, 27.994], [18.828, 28.118], [24.123, 28.258], [e0, eTop]], front, foot);
  walkStrip([[e0, eTop], [e1, eTop], [34.862, 28.401], [38.911, 28.532]], -2.648, turn);
  steps(e0, e1, turn, foot, eTop, mid, 6);
  landing(e0, e1, foot, rear, mid);
  steps(low, e0, foot, rear, eBase, mid, 16, true);
  landing(18.823, low, foot, 5.28, eBase);
  for (const x of [e0, e1]) rail([x, eTop, turn], [x, mid, foot], true);
  rail([e1, mid, foot], [e1, mid, rear]);
  rail([e1, mid, rear], [e0, mid, rear]);
  rail([low, eBase, rear], [e0, mid, rear], true);
  rail([18.847, 28.118, 1.542], [e0 - .046, eTop, 1.542]);
  fence([18.828, 23.264, foot], [e0, 23.264, foot], 5.131);
  rail([e1 + .054, eTop, turn], [38.911, 28.532, turn]);
  fence([e1, 23.264, turn], [38.911, 23.264, turn], 5.291);
  bicycles(22.139, 27.756, .142, 28.206, 28.32, 6);
  return [decks, fences];
}
export function alumniWalk(W) {
  return walk(W);
}
export function alumni(W, add) {
  const G = new Geo();
  G.r = rng(155024516);
  const walls = [];
  // The arched door pairs sit behind the piers, leaving five short
  // recesses. Follow the flared reveals back to the stone jambs.
  const trace = (x, z, u, v) => walls.push([M + x, FRONT + z, M + u, FRONT + v, 15, TOP]);
  let p = -12.073;
  for (let i = -2; i <= 2; i++) {
    const x = i * GAP;
    trace(p, 0, x - 1.591, 0);
    trace(x - 1.591, 0, x - 1.107, .813);
    trace(x - 1.107, .813, x + 1.107, .813);
    trace(x + 1.107, .813, x + 1.591, 0);
    p = x + 1.591;
  }
  trace(p, 0, 12.073, 0);
  alumniEntrance(G);
  for (const d of sides) {
    tower(G, walls, d);
    auditorium(G, walls, d);
    wing(G, walls, d);
    backstage(G, walls, d);
  }
  walk(W, G);
  lamps(G);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'alumni_memorial';
  mesh.material = lit();
  mesh.userData.solidWalls = walls;
  closureSign(mesh);
}
