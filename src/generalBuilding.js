// General Building, 625 Market Street. Local x follows Market north,
// z points out into the street. The parking lot is on the right.
// The brick tower steps back twice above the low service wing.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { hole, rect } from './market.js';
import { hydrant, marketGlobe } from './fixtures.js';
import { paintSign } from './signs.js';

const X = 191.111, Z = -35.514, A = 1.98955, Q = Math.PI / 2;
const W = 19.8, D = 20.19, N = 9.96, top = 84.765;
const bays = [2.513, 5.957, 8.614, 11.293, 13.945, 17.397];
const cream = '#d8cdba', light = '#e0d6c6', buff = '#b5a48c', joint = '#978776';
const iron = '#282726', bronze = '#493328', glass = '#35444c';
const stone = (g, c = cream) => g.set(c, .861, .011, 0, 15);
const brick = (g, c = '#a98c75') => g.set(c, .912, 0, 0, 16);

function panel(g, x, y, w, h, z) {
  const a = x - w / 2, b = x + w / 2, l = y - h / 2, r = y + h / 2;
  g.quad([a, l, z], [b, l, z], [b, r, z], [a, r, z]);
}

// A single outward face per elevation. Only the windows and doors
// turn inward. A closed extrusion would double the faces at the corners.
function wallFace(g, shape, depth) {
  const f = new T.ShapeGeometry(shape);
  g.add(f.toNonIndexed());
  for (const hole of shape.holes) {
    const points = hole.getPoints();
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      g.quad([a.x, a.y, 0], [b.x, b.y, 0], [b.x, b.y, -depth], [a.x, a.y, -depth]);
    }
  }
}

function arc(g, x, y, r, s, z, n, a = 0, b = Math.PI) {
  const p = (r, i) => {
    const t = a + (b - a) * i / n;
    return [x + r * Math.cos(t), y + r * Math.sin(t), z];
  };
  for (let i = 0; i < n; i++) g.quad(p(r, i), p(s, i), p(s, i + 1), p(r, i + 1));
}

function sash(g, r, wall, x, y, front) {
  const w = 1.413, h = 1.913;
  wall.holes.push(hole(x, y, w, h));
  panel(g.set(iron), x, y + h / 2, w + .036, h + .033, -.216);
  // The two lower courses facing Market are visible in both views.
  // Keep the tower random sequence independent of the measured panes.
  const tier = front && (y === 42.038 || y === 45.34);
  const tint = front ? y > 47 ? '#80a4cc' : '#70818b' : '#677887';
  const color = shade(tint, .785 + .513 * r()), lit = r() < .16, blind = r() < .185;
  if (tier) {
    const i = bays.indexOf(x);
    const panes = y < 45 ? ['#6987a1', '#394458', '#36404b', '#625950', '#8c8a7c', '#878374']
      : ['#6785a1', '#48617a', '#474a4c', '#5e6061', '#958a78', '#969081'];
    panel(g.set(panes[i], .144, .424), x, y + h / 2, w - .115, h - .106, -.198);
    const slats = y < 45 ? [0, 31, 12, 35, 0, 0] : [0, 3, 3, 4, 4, 5];
    for (let j = 0; j < slats[i]; j++) {
      panel(g.set(shade(panes[i], 1.42), .54, .09), x, y + h - .091 - j * .05, w - .14, .013, -.185);
    }
  } else {
    panel(g.set(color, .129, .477, lit ? -.128 : 0), x, y + h / 2, w - .115, h - .106, -.198);
    if (blind) panel(g.set('#928b80', .738), x, y + h - .209, w - .126, .284, -.183);
  }
  // Projecting white sill with a short return into the reveal.
  panel(stone(g, light), x, y - .019, 1.536, .094, .116);
  g.quad([x - .768, y + .028, .116], [x + .768, y + .028, .116],
    [x + .768, y + .028, -.237], [x - .768, y + .028, -.237]);
}

function quoins(g, x, dir) {
  for (let i = 0; i < 72; i++) {
    const w = i % 2 ? .548 : .843, y = 45.405 + i * .531;
    panel(stone(g, joint), x + dir * w / 2, y, w + .023, .53, .028);
    panel(stone(g, i % 2 ? cream : '#d5c9b8'), x + dir * w / 2, y + .016, w, .493, .044);
  }
}

// Twelve tiers above the two floors of rusticated masonry. The side
// facing Church has three stacks of windows, the parking side two.
function tower(g, r, width, columns, front = false) {
  const wall = rect(0, 45.082, width, 84.69);
  for (let row = 0; row < 12; row++) {
    const sill = 45.34 + 3.19 * row;
    for (const x of columns) sash(g, r, wall, x, sill, front);
    if (!front && columns.length === 2) {
      panel(stone(g), 5.64, sill + 1.684, .465, .296, .009);
      panel(g.set('#65584e'), 5.64, sill + 1.684, .363, .207, .018);
    }
  }
  brick(g);
  wallFace(g, wall, .391);
  quoins(g, 0, 1);
  quoins(g, width, -1);
  if (!front) {
    stone(g).box(width / 2, 82.744, -.042, width - .036, .195, .349)
      .box(width / 2, 84.637, -.114, width + .037, .196, .39);
  }
}

function cornices(g) {
  // Limestone course above the second floor and deep dentils below it.
  stone(g, buff).box(W / 2, 44.638, -.06, W + .19, .218, .335);
  for (let i = 0; i < 109; i++) {
    stone(g, light).box((i + .5) * W / 109, 44.799, .092, .111, .179, .226);
  }
  stone(g).box(W / 2, 44.936, -.012, W + .326, .107, .5)
    .box(W / 2, 45.062, -.063, W + .536, .158, .782);
  stone(g, light).box(W / 2, 80.037, -.082, W + .32, .246, .548);
  stone(g, buff).box(W / 2, 79.832, -.019, W + .154, .172, .349);
  for (let i = 0; i < 48; i++) {
    const x = (i + .5) * W / 48;
    panel(stone(g), x, 79.834, .272, .176, .166);
  }
  // Small round arches continue around the front two corners.
  const row = (start, end, n) => {
    const step = (end - start) / n;
    stone(g).box((end + start) / 2, 83.003, -.025, end - start, .302, .443);
    panel(stone(g, '#938679'), (start + end) / 2, 83.707, end - start, 1.178, .111);
    for (let i = 0; i < n; i++) {
      const x = start + (i + .5) * step;
      arc(stone(g, light), x, 83.539, step * .329, step * .49, .274, 6);
      panel(stone(g), x - step / 2, 83.355, .227, .538, .261);
      panel(stone(g, light), x - step / 2, 83.581, .288, .112, .292);
    }
    stone(g).box((end + start) / 2, 84.084, -.019, end - start, .279, .74)
      .box((end + start) / 2, 84.399, -.043, end - start, .312, .971);
    stone(g, light).box((end + start) / 2, 84.671, .063, end - start, .187, 1.263);
  };
  row(-.334, W + .334, 28);
  for (const d of [-1, 1]) {
    g.push(d < 0 ? 0 : W, -.025, 0, 0, d * Q);
    row(d < 0 ? -2.242 : .074, d < 0 ? -.074 : 2.242, 3);
    g.pop();
  }
}

// Carved cable seen in the three arch reveals. Follow each groove
// over the curved front of the shaft, then around the fanlight.
// The two jambs have the same handedness when viewed from Market.
function cable(g, x, d) {
  const turn = !d, length = turn ? Math.PI * 1.272 : 3.017;
  const count = turn ? 21 : 14, rise = length / count;
  const point = (u, t, r) => {
    const a = t * 1.38, across = r * Math.sin(a), z = .045 + r * Math.cos(a);
    const h = u - rise * t * .49;
    if (!turn) return [x + across, 35.109 + h, z];
    const theta = h / 1.272;
    return [x + (1.272 + across) * Math.cos(theta), spring + (1.272 + across) * Math.sin(theta), z];
  };
  if (turn) stone(g, buff).tor(x, spring, .045, 1.272, .082, 8, 48, 0, 0, 0, Math.PI);
  else stone(g, buff).cyl(x, 36.554, .045, .082, 3.758, 10);
  for (let i = 0; i < count; i++) {
    const u = i * rise;
    for (let j = -3; j < 3; j++) {
      const t = j / 3, v = (j + 1) / 3;
      const face = (l, a, h, b, tint) => stone(g, tint).quad(
        point(u + l * rise, t, a), point(u + l * rise, v, a),
        point(u + h * rise, v, b), point(u + h * rise, t, b));
      face(0, .085, .43, .108, '#c4b49f');
      face(.43, .108, .93, .085, light);
    }
  }
}

// Eight blind arches over the doorway. The two end bays have
// hanging shields and the middle bay has an uninterrupted row.
function frieze(g, x, central) {
  for (let i = 0; i < 8; i++) {
    const u = x + (i - 3.5) * .257;
    panel(stone(g, '#a18f78'), u, 37.942, .203, .129, .117);
    arc(stone(g, '#a18f78'), u, 37.985, .001, .101, .12, 8);
    arc(stone(g), u, 37.985, .098, .124, .153, 8);
    panel(stone(g), u - .129, 37.926, .059, .127, .151);
    panel(stone(g, light), u - .129, 37.866, .098, .04, .161);
  }
  for (let i = -10; i <= 10; i++) panel(stone(g), x + i * .094, 37.784, .071, .069, .166);
  if (!central) {
    panel(stone(g, light), x, 37.981, .304, .318, .183);
    arc(stone(g, light), x, 37.826, .001, .152, .183, 10, Math.PI, Math.PI * 2);
    stone(g).box(x, 38.131, .145, .354, .047, .107);
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 29; i++) {
      panel(stone(g, i % 2 ? buff : cream), x + d * (.933 + (i % 2) * .028), 35.242 + i * .086, .069, .081, .127);
    }
    arc(stone(g, light), x + d * .588, 37.387, .112, .184, .114, 8,
      d < 0 ? Q : 0, d < 0 ? Math.PI : Q);
    stone(g, light).cyl(x + d * .747, 37.398, .092, .042, .107, 8, 1.48);
  }
}

const spring = 38.556, arch = 1.196;

// Each outer ring consists of eleven wedge-shaped blocks. The fanlight
// sits behind a narrow cable moulding, between the spiral jambs.
function fanlight(g, x) {
  arc(stone(g, joint), x, spring, 1.344, 2.264, .017, 22);
  const da = Math.PI / 11;
  for (let i = 0; i < 11; i++) {
    arc(stone(g, i % 3 ? cream : '#c8bba7'), x, spring, 1.373, 2.213, .059, 2, i * da + .009, (i + 1) * da - .009);
  }
  cable(g, x, 0);
  const p = (a, r, z) => [x + r * Math.cos(a), spring + r * Math.sin(a), z];
  const metal = () => g.set(iron, .505, .27);
  panel(g.set(x < 8 ? '#7593a8' : x > 12 ? '#6d685c' : glass, .152, .415), x, spring - .167, 2.414, .334, -.297);
  for (let i = 0; i < 14; i++) {
    g.tri([x, spring, -.297], p(i * Math.PI / 14, 1.219, -.297),
      p((i + 1) * Math.PI / 14, 1.219, -.297));
  }
  for (const [r, w] of [[.384, .027], [.739, .085], [1.139, .056]]) {
    arc(metal(), x, spring, r, r + w, -.231, 24);
  }
  for (let i = 1; i <= 4; i++) {
    const a = i * Math.PI / 5;
    metal().quad(p(a - .036, .391, -.226), p(a - .014, 1.179, -.226),
      p(a + .014, 1.179, -.226), p(a + .036, .391, -.226));
  }
  for (let j = -2; j <= 2; j++) {
    panel(metal(), x + j * .389, spring - .168, j % 2 ? .032 : .046, .264, -.228);
  }
  panel(metal(), x, spring, 2.413, .069, -.217);
}

function jambs(g, x, central) {
  stone(g, buff).box(x, 37.976, -.135, 2.419, .55, .488);
  stone(g, light).box(x, 38.237, -.126, 2.457, .107, .583)
    .box(x, 37.69, -.113, 1.937, .129, .531);
  frieze(g, x, central);
  for (const d of [-1, 1]) {
    const u = x + 1.278 * d;
    cable(g, u, d);
    for (const y of [35.174, 38.064]) stone(g, light).cyl(u, y, .045, .122, .056, 10);
    stone(g, buff).box(u, 34.951, -.031, .223, .509, .297)
      .box(u, 38.248, .039, .265, .194, .315);
    stone(g).box(x + d * .995, 36.278, -.193, .423, 3.146, .546);
    stone(g, light).box(x + d * .857, 36.342, .059, .089, 2.903, .13);
    panel(stone(g, joint), x + d * 1.003, 36.391, .025, 2.725, .092);
  }
}

function entrance(g, wall, x, index) {
  const central = index === 1, sill = central ? 35.558 : 34.67;
  wall.holes.push(hole(x, sill, 2 * arch, spring + arch - sill, 2));
  fanlight(g, x);
  jambs(g, x, central);
  const z = central ? -.308 : index === 2 ? -.571 : -.386;
  const frame = () => g.set('#211f21', .47, .274);
  panel(frame(), x, 36.169, 1.714, 3.155, z);
  if (central) {
    // The middle opening is a single display window. A pendant is
    // visible left of centre, above the low rail across the glass.
    panel(g.set('#302d2d', .157, .304), x, 36.607, 1.48, 1.96, z + .054);
    for (const y of [36.047, 37.131]) panel(frame(), x, y, 1.503, .041, z + .073);
    for (const d of [-1, 1]) {
      panel(frame(), x + d * .45, 35.83, .032, .431, z + .074);
      panel(frame(), x + d * .45, 37.348, .032, .411, z + .074);
      const u = x - .336 + d * .079;
      for (const y of [36.489, 36.717]) {
        panel(g.set('#ffda9e', .415, .091, .847), u, y, .063, .083, z + .075);
      }
      frame().bar([u + d * .083, 36.846, z + .098], [u + d * .019, 36.423, z + .098], .012);
    }
    stone(g, buff).box(x, 35.155, .008, 1.59, .821, .13);
    return;
  }
  panel(g.set(index ? '#968772' : '#373738', .297, .343), x, 37.327, 1.482, .432, z + .026);
  for (let j = -4; j <= 4; j++) {
    const u = x + j * .161;
    panel(frame(), u, 37.327, .018, .463, z + .041);
    panel(frame(), u, 37.327, .035, .052, z + .046);
  }
  if (!index) {
    // South entrance has one leaf with two much narrower sidelights.
    for (const d of [-1, 1]) {
      panel(g.set('#374047', .143, .382), x + d * .621, 36.081, .157, 1.357, z + .026);
      panel(frame(), x + d * .501, 35.904, .043, 2.154, z + .034);
    }
    panel(g.set('#283437', .129, .394), x, 36.081, .643, 1.357, z + .025);
    frame().box(x - .404, 35.895, z + .081, .033, .365, .112);
  } else {
    // Recessed north vestibule, with a dark return on the right.
    panel(g.set('#151314', .43), x, 35.908, 1.55, 2.21, z + .026);
    for (const d of [-1, 1]) {
      const u = x - .408 + d * .121;
      panel(g.set('#504b41', .154, .479), u, 36.226, .203, 1.463, z + .037);
      frame().box(x - .408 + d * .094, 35.951, z + .106, .023, .226, .04);
      for (const y of [35.842, 36.061]) frame().box(x - .408 + d * .071, y, z + .082, .061, .026, .085);
      stone(g, '#c5baaa').box(x + d * 1.178, 34.706, .543, .607, .243, 1.177);
    }
  }
  stone(g, '#a9a192').box(x, 34.668, index ? .154 : -.101, 1.813, .195, index ? 1.619 : 1.011);
}

function lantern(g, x) {
  const metal = () => g.set('#252227', .513, .374);
  g.push(x, 37.327, .356);
  metal().box(0, 0, -.214, .093, .353, .367)
    .cyl(0, -.375, 0, .223, .081, 8)
    .cyl(0, .371, 0, .225, .053, 8)
    .cyl(0, .449, 0, .217, .109, 8, .679)
    .cyl(0, .527, 0, .148, .048, 8, .312)
    .cyl(0, .656, 0, .031, .229, 6, .125)
    .cyl(0, -.579, 0, .023, .394, 6, .643);
  for (const y of [.571, .641, .705]) metal().cyl(0, y, 0, .032, .033, 6, .616);
  g.set('#ead4b4', .379, .169, -.866).cyl(0, 0, 0, .204, .685, 8);
  for (let i = 0; i < 8; i++) {
    g.push(0, 0, 0, 0, i * Math.PI / 4);
    metal().bar([0, -.372, .212], [0, .464, .237], .013, 4, .67, true)
      .bar([0, -.404, .218], [0, -.543, .077], .014, 4, 1, true)
      .bar([0, -.543, .077], [0, -.635, 0], .013, 4, .79, true);
    g.pop();
    g.push(0, 0, 0, 0, (i + .5) * Math.PI / 4);
    panel(metal(), 0, 0, .014, .724, .203);
    for (let j = 0; j < 5; j++) {
      const y = j * .133 - .303;
      for (const d of [-1, 1]) {
        const p = (u, h) => [u * d, y + h, .207];
        const strip = (a, b, c, e) => metal().quad(p(a, b), p(c, e), p(c, e + .014 * d), p(a, b + .014 * d));
        strip(0, 0, .061, .049);
        strip(.061, .049, .051, .078);
        panel(metal(), d * .042, y + .079, .024, .023, .207);
      }
    }
    g.pop();
  }
  g.pop();
}

function outerWindow(g, wall, x) {
  wall.holes.push(hole(x, 35.512, 1.664, 3.059));
  panel(g.set(iron), x, 37.052, 1.771, 3.223, -.313);
  panel(g.set(glass, .172, .461), x, 36.584, 1.522, 2.043, -.275);
  panel(g.set('#62574c', .596), x, 37.736, 1.562, .212, -.284);
  panel(g.set('#817a67', .422, .219), x, 38.161, 1.555, .587, -.278);
  const line = (d, i) => {
    const a = Math.max(-.763, i - .19), b = Math.min(.763, i + .19);
    const z = d > 0 ? -.237 : -.248;
    const row = q => 38.156 + d * (q - i) * 1.554;
    g.set(iron).quad([x + a, row(a), z], [x + b, row(b), z],
      [x + b, row(b) + .023, z], [x + a, row(a) + .023, z]);
  };
  for (const d of [-1, 1]) {
    for (let i = -5; i <= 5; i++) line(d, i * .168);
    panel(g.set(iron), x + d * .346, 36.61, .043, 2.073, -.261);
  }
  for (const y of [36.012, 37.213]) panel(g.set(iron), x, y, 1.595, .064, -.254);
  g.set(iron).box(x, 35.512, -.053, 1.809, .068, .507);
}

function tablet(g, x) {
  // Carved drops below the upper frieze on the two narrow piers.
  const levels = [[41.476, .526], [41.191, .388], [40.625, .649],
    [40.299, .368], [39.902, .213], [39.709, .044]];
  for (let i = 1; i < levels.length; i++) {
    const [a, p] = levels[i - 1], [b, q] = levels[i];
    for (const d of [-1, 1]) {
      stone(g, d > 0 ? light : buff).quad([x + d * p / 2, a, .045], [x, a, .219],
        [x, b, .214], [x + d * q / 2, b, .045]);
    }
  }
  const leaf = (u, h, w, r, z) => {
    const l = [u - w, h + .084, z], e = [u + w, h + .084, z];
    const a = [u, h + r, z], b = [u, h - r, z], c = [u, h, z + .091];
    stone(g, light).tri(l, b, c).tri(c, a, l);
    stone(g, '#988774').tri(c, b, e).tri(e, a, c);
  };
  for (let i = -2; i <= 2; i++) {
    const u = x + i * .34;
    arc(stone(g, buff), u, 41.344, .098, .159, .084, 6);
    leaf(u, 41.28, .122, .216, i ? .093 : .238);
  }
  leaf(x, 40.349, .132, .307, .237);
  for (const d of [-1, 1]) {
    leaf(x + d * .145, 40.569, .084, .227, .134);
    leaf(x + d * .289, 41.226, .055, .159, .132);
  }
}

export function generalEntrance(g, r) {
  const wall = rect(0, 33.89, W, 45.082);
  const entries = [5.961, 9.978, 13.977];
  for (const [i, x] of entries.entries()) entrance(g, wall, x, i);
  for (const x of [2.509, 17.389]) outerWindow(g, wall, x);
  const lights = [3.774, 7.951, 11.968, 16.105];
  for (const x of lights) lantern(g, x);
  for (const x of [7.951, 11.968]) tablet(g, x);
  for (const x of bays) sash(g, r, wall, x, 42.038, true);
  stone(g);
  wallFace(g, wall, .465);
  stone(g, buff).box(W / 2, 41.695, -.059, W + .231, .157, .478);
  stone(g, light).box(W / 2, 41.828, .023, W + .118, .097, .23);
  // Joints stop at the arches and the openings on the second story.
  for (let i = 0; i < 16; i++) {
    const y = 35.519 + .566 * i;
    let openings = [];
    if (y < 38.58) openings.push([1.674, 3.343], [16.55, 18.228]);
    if (y < 40.82) {
      const gap = y < spring ? 1.298 : Math.sqrt(2.26 ** 2 - (y - spring) ** 2);
      for (const x of entries) openings.push([x - gap, x + gap]);
    }
    if (y > 42) openings = bays.map(x => [x - .707, x + .707]);
    const clear = x => openings.every(([a, b]) => x <= a || b <= x);
    let l = 0;
    for (const [a, b] of [...openings.sort((a, b) => a[0] - b[0]), [W, W]]) {
      if (a > l) panel(stone(g, joint), (l + a) / 2, y, a - l, .036, .014);
      l = Math.max(l, b);
    }
    for (let x = i % 2 ? .863 : 1.684; x < W; x += 1.73) {
      if (clear(x) && (y > 40.7 || x < 3.72 || x > 16.18)) {
        panel(stone(g, joint), x, y - .283, .022, .531, .013);
      }
    }
  }
  for (const x of [11.968, 15.972]) {
    g.set('#b9955f', .448, .38).box(x, 36.108, .036, 1.017, .551, .102);
  }
}

// The lot elevation is blank at street level. The service wing rises
// above the limestone band at 45 m and has two small, high windows.
function parkingSide(g) {
  const wall = new T.Shape([[0, 33.9], [D, 33.9], [D, 48.567], [N, 48.567],
    [N, 43.146], [0, 43.146]].map(p => new T.Vector2(...p)));
  const skin = () => g.set('#c8bba5', .855, .012);
  for (const x of [14.97, 17.547]) {
    wall.holes.push(hole(x, 42.734, 2.044, .978));
    panel(g.set(iron), x, 43.211, 2.086, 1.022, -.244);
    panel(g.set('#536e82', .145, .44), x, 43.211, 1.915, .844, -.221);
  }
  // A lowered first section lets the brickwork above the parking lot
  // start one course below its sill band.
  skin();
  wallFace(g, wall, .417);
  for (const x of [3.353, 7.924, 12.601, 17.027]) {
    panel(g.set('#b4a893'), x, 38.981, .023, 8.104, .011);
  }
  panel(g.set('#ad9e86'), D / 2, 38.891, D, .027, .018);
  panel(g.set('#ad9e86'), N / 2, 43.13, N, .057, .019);
  panel(brick(g), N / 2, 44.114, N, 1.936, 0);
  stone(g, light).box(N / 2, 44.978, -.121, N + .036, .386, .382);
  panel(g.set('#776955'), 10.555, 43.503, .814, .816, .018);
  panel(g.set('#776955'), 10.555, 46.636, .814, .816, .018);
  for (const y of [43.503, 46.636]) {
    for (let j = -3; j <= 3; j++) panel(skin(), 10.555, y + j * .093, .764, .027, .027);
  }
  stone(g).box((N + D) / 2, 48.596, -.125, D - N + .09, .147, .427);
  for (const [x, y] of [[8.545, 37.959], [18.22, 40.987]]) {
    g.set('#4d4538', .546, .253).box(x, y + .113, .211, .084, .089, .514);
    g.set('#aaa699', .483, .255).box(x, y, .489, .243, .181, .398, .248);
  }
  panel(g.set('#887c69'), 11.287, 35.93, 1.003, 2.498, .014);
  panel(skin(), 11.287, 35.932, .914, 2.402, .029);
}

// A narrow shaft at the back of the light well projects above the main
// parapet. Only the outline and broad window spacing at the back are
// known, so keep the alley surfaces simple.
function back(g, r) {
  const side = 14.512, corner = 12.242, wing = 18.302, cut = 13.073;
  g.push(0, 0, -side, 0, -Q);
  tower(g, r, side, [2.133, 7.041, 11.952]);
  g.pop();
  g.push(0, 0, -D, 0, -Q);
  panel(brick(g), (D - side) / 2, 64.886, D - side, 39.608, 0);
  stone(g, buff).box((D - side) / 2, 84.682, -.113, D - side, .161, .376);
  panel(stone(g), D / 2, 39.431, D, 11.302, 0);
  for (let i = 0; i < 16; i++) panel(stone(g, joint), D / 2, 35.517 + i * .565, D, .021, .006);
  g.pop();

  g.push(W, 0, -D, 0, Math.PI);
  const wall = rect(0, 33.936, W, 48.601);
  for (const x of [1.755, 7.246, 11.653, 16.324]) {
    sash(g, r, wall, x, 42.043, false);
    panel(g.set(bronze), x, 35.652, 1.57, 2.736, .012);
  }
  brick(g, '#977862');
  wallFace(g, wall, .441);
  g.pop();
  g.push(corner, 0, -D, 0, Math.PI);
  panel(brick(g), corner / 2, 66.6, corner, 35.998, 0);
  stone(g).box(corner / 2, 84.639, -.078, corner + .084, .216, .402);
  for (let i = 0; i < 11; i++) {
    for (const x of [2.334, 6.814, 10.422]) {
      const y = 49.479 + i * 3.19;
      panel(g.set(iron), x, y, 1.398, 1.948, .007);
      panel(g.set(shade(glass, .78 + r() * .51), .154, .41, r() < .15 ? -.104 : 0), x, y, 1.286, 1.823, .016);
      panel(stone(g), x, y - .971, 1.452, .101, .023);
    }
  }
  g.pop();

  // Returns around the two steps of the L.
  const edge = (a, b, y) => g.quad([a[0], y, a[1]], [b[0], y, b[1]],
    [b[0], 84.553, b[1]], [a[0], 84.553, a[1]]);
  stone(g);
  edge([W, -N], [wing, -N], 45.082);
  edge([wing, -N], [wing, -cut], 47.945);
  brick(g);
  edge([wing, -cut], [corner, -cut], 47.945);
  edge([corner, -cut], [corner, -D], 47.945);
  stone(g, buff).box(wing - .058, 84.532, -(cut + N) / 2, .461, .186, cut - N + .059)
    .box((corner + wing) / 2, 84.521, -cut + .074, wing - corner + .046, .15, .414)
    .box(corner - .09, 84.55, -(D + cut) / 2, .436, .18, D - cut + .135);
  // The taller brick flue is visible above the low extension when
  // looking south from Clinch.
  brick(g, '#87644c').box(13.31, 66.98, -19.102, 1.836, 37.845, 2.131);
  for (const y of [82.889, 84.513, 85.872]) {
    stone(g).box(13.31, y, -19.102, 1.924, .138, 2.214);
  }
  const roof = (l, r, a, b, y) => {
    g.set('#958d81', .891, 0, 0, 5).quad([l, y, a], [r, y, a], [r, y, b], [l, y, b]);
  };
  roof(0, W, 0, -N, 84.429);
  roof(0, wing, -N, -cut, 84.429);
  roof(0, corner, -cut, -D, 84.429);
  roof(corner, W, -N, -D, 48.049);
  stone(g, '#b9ac94').box(17.271, 49.279, -18.963, 3.114, 2.542, 2.583);
  g.set('#a49b8d', .591, .371).box(17.271, 50.649, -18.963, 3.326, .212, 2.732);
}

function rooftop(g) {
  // USGS returns separate three flat tops inside the taller ribbed
  // screen. The bank's lettering faces north across the car park.
  const steel = () => g.set('#3e4247', .668, .274);
  for (const [x, z, width, depth] of [[10.571, -3.415, 15.061, .161], [10.573, -10.586, 15.1, .146],
    [3.138, -10.222, .158, 13.661], [10.706, -13.823, .157, 6.661], [6.855, -17.02, 7.652, .153],
    [17.974, -6.973, .159, 7.18]]) {
    steel().box(x, 87.674, z, width, width > depth ? 6.65 : 6.679, depth);
  }
  for (const [x, z, w, d, y] of [[7.002, -7.067, 7.119, 6.667, 90.181],
    [14.285, -6.961, 6.908, 6.518, 88.592], [6.99, -13.835, 6.964, 5.782, 88.547]]) {
    steel().box(x, (84.213 + y) / 2, z, w, y - 84.213, d);
    g.set('#9c998f', .703, .154).box(x, y, z, w + .073, .107, d + .085);
  }
  g.push(18.057, 0, -6.973, 0, Q);
  for (let i = -14; i <= 14; i++) {
    g.set('#606165', .505, .363).box(i * .246, 87.674, .007, .063, 6.661, .082);
  }
  steel().box(0, 89.426, .084, 6.921, 1.761, .11);
  g.pop();
}

function siteHeight(W, u, v) {
  return W.groundAt(X + u * Math.cos(A) + v * Math.sin(A), Z - u * Math.sin(A) + v * Math.cos(A));
}

// The historical marker stands outside the History Center on the
// opposite sidewalk. Its post and plate are separate from the building.
function marker(W, add) {
  const g = new Geo(), x = 55.794, z = 15.851, y = siteHeight(W, x, z);
  const blue = '#16203a', brass = '#d2bc83';
  g.push(x, y + 1.083, z, 0, Q);
  g.set('#222426', .542, .27).cyl(0, -.345, 0, .042, 1.636, 8)
    .box(0, .418, 0, .329, .094, .089);
  g.set(blue).box(0, .741, 0, .985, .669, .071)
    .cyl(0, 1.071, 0, .173, .067, 18, 1, Q);
  arc(g.set(brass), 0, 1.071, .141, .15, .045, 16);
  g.pop();
  const mesh = add(g, X, 0, Z, A);
  mesh.name = 'roddie_edmonds_marker';
  mesh.material = lit();
  const title = paintSign(624, 441, blue, p => {
    p.strokeStyle = brass;
    p.lineWidth = 6;
    p.strokeRect(6, 6, 612, 429);
    p.fillStyle = brass;
    p.font = 'bold 31px serif';
    p.fillText('MASTER SGT. RODDIE EDMONDS', 312, 52, 578);
    p.font = 'bold 27px serif';
    p.fillText('(1919–1985)', 312, 91);
    // Short factual summary in place of the portrait and long inscription.
    p.font = '22px serif';
    const lines = [
      'Knoxville native Roddie Edmonds served in the',
      'U.S. Army during World War II. German forces',
      'captured him during the Battle of the Bulge.',
      'In January 1945 at Stalag IX-A, Edmonds refused',
      'to identify Jewish prisoners of war. He ordered',
      'all the American prisoners to stand together,',
      'protecting the Jewish soldiers in his command.'
    ];
    lines.forEach((line, i) => p.fillText(line, 312, 155 + 34 * i, 576));
  }, 0);
  place(mesh, 'edmonds_inscription', title, x + .039, y + 1.824, z, .957, .646, Q);
}

function place(mesh, name, material, x, y, z, w, h, yaw = 0) {
  const sign = new T.Mesh(new T.PlaneGeometry(w, h), material);
  sign.name = name;
  sign.position.set(x, y, z);
  sign.rotation.y = yaw;
  sign.receiveShadow = true;
  mesh.add(sign);
}

function lettering(mesh) {
  const pale = '#e2c892';
  const century = (p, color, x, y, scale) => {
    p.save();
    p.translate(x, y);
    p.scale(scale, scale);
    p.fillStyle = color;
    p.font = 'bold 113px serif';
    p.fillText('CENTURY', 0, 0, 589);
    p.font = 'bold 38px sans-serif';
    p.fillText('FIRST', -151, -62);
    p.fillText('BANK', 222, 55);
    p.restore();
  };
  const high = paintSign(864, 220, '#34363b', p => {
    p.fillStyle = '#56585a';
    for (let i = 0; i < 28; i++) p.fillRect(13 + i * 31, 0, 6, 220);
    century(p, '#f1eee6', 432, 117, 1.413);
  }, .635);
  place(mesh, 'first_century_roof', high, 18.207, 89.426, -6.973, 6.989, 1.79, Q);
  const bank = paintSign(512, 272, bronze, p => {
    century(p, pale, 256, 88, .72);
    p.fillStyle = pale;
    p.fillRect(166, 161, 180, 3);
    p.font = '39px serif';
    p.fillText('625 Market Street', 256, 213, 453);
  }, .017);
  place(mesh, 'first_century_plaque', bank, 11.968, 36.108, .097, .965, .504);
  const trotter = paintSign(512, 272, bronze, p => {
    p.fillStyle = pale;
    p.font = 'italic bold 148px sans-serif';
    p.fillText('trotter', 256, 109, 495);
    p.fillRect(27, 184, 458, 4);
    p.font = 'bold 29px sans-serif';
    p.fillText('I N C O R P O R A T E D', 256, 224, 466);
  }, .017);
  place(mesh, 'trotter_plaque', trotter, 15.972, 36.108, .097, .965, .504);
  const pane = paintSign(512, 176, '#934a40', p => {
    century(p, '#f5ecd6', 256, 67, .723);
    p.font = '22px sans-serif';
    p.fillText('www.firstcenturybank.com', 256, 144);
  }, .023);
  place(mesh, 'first_century_window', pane, 17.389, 36.194, -.216, 1.469, .509);
  const number = paintSign(224, 96, '#392e26', p => {
    p.fillStyle = '#eee7d8';
    p.font = 'bold 76px serif';
    p.fillText('625', 112, 49);
  }, .072);
  place(mesh, 'general_south_door', number, 5.961, 37.332, -.328, .439, .186);
  place(mesh, 'general_north_door', number, 13.977, 37.332, -.508, .439, .186);
}

// Red and white parking plates strapped to the first globe. Both
// face traffic. The tiny hours and telephone number are not legible.
function parkingPlates(mesh, x, y, z) {
  const face = paintSign(198, 624, '#f8f6ed', p => {
    p.strokeStyle = '#982432';
    p.lineWidth = 5;
    p.strokeRect(5, 5, 188, 340);
    p.strokeRect(5, 366, 188, 252);
    p.fillStyle = '#222123';
    p.font = 'bold 119px sans-serif';
    p.fillText('P', 99, 93);
    p.lineWidth = 11;
    p.beginPath();
    p.arc(99, 87, 65, 0, Math.PI * 2);
    p.moveTo(55, 38);
    p.lineTo(143, 136);
    p.stroke();
    p.fillStyle = '#982432';
    p.font = 'bold 45px sans-serif';
    ['BACK', 'TO', 'CORNER'].forEach((s, i) => p.fillText(s, 99, 191 + i * 47, 165));
    p.font = 'bold 26px sans-serif';
    ['COMMERCIAL', 'LOADING', 'ZONE'].forEach((s, i) => p.fillText(s, 99, 401 + i * 49, 168));
    p.fillRect(39, 558, 103, 14);
    p.beginPath();
    p.moveTo(119, 542);
    p.lineTo(161, 565);
    p.lineTo(119, 588);
    p.fill();
  }, 0);
  place(mesh, 'market_loading_zone', face, x + .151 * Math.sin(A), y - 2.219,
    z + .151 * Math.cos(A), .362, 1.128, A);
}

// Single globes inside the rolled curb on both sides of Market.
export function generalLamps(world) {
  return [[193.04, -41.583], [187.039, -55.09], [184, -89], [178.707, -91.414], [174.183, -83.915]].map(([x, z]) =>
    [x, world.walkAt(x, z) + 5.2, z]);
}

export function generalBuilding(world, add) {
  const g = new Geo(), r = rng(625);
  generalEntrance(g, r);
  tower(g, r, W, bays, true);
  cornices(g);
  g.push(W, 0, 0, 0, Q);
  parkingSide(g);
  tower(g, r, N, [2.532, 7.479]);
  g.pop();
  back(g, r);
  rooftop(g);
  // Enclose the occupied volume behind the reveals. Each occluder
  // matches an opaque face, inset past the deepest door. The rear
  // follows only the full-height portion beside the light well.
  const walls = [
    [.76, -.76, W - .76, -.76, 34.42, 84.3],
    [.76, -.76, .76, -D + .76, 34.42, 84.3],
    [W - .76, -.76, W - .76, -N + .76, 34.42, 84.3],
    [.76, -D + .76, 11.5, -D + .76, 34.42, 84.3]
  ];
  for (const [x, z, u, v, lo, hi] of walls) {
    g.set('#261f1b').quad([x, lo, z], [u, lo, v], [u, hi, v], [x, hi, z]);
  }
  const mesh = add(g, X, 0, Z, A);
  mesh.userData.solidWalls = walls;
  mesh.name = 'general_building';
  mesh.material = lit();
  lettering(mesh);
  marker(world, add);
  const street = new Geo(), u = 37.66, v = 4.323;
  hydrant(street, u, siteHeight(world, u, v), v);
  const water = add(street, X, 0, Z, A);
  water.name = 'market_hydrant';
  water.material = lit();
  const posts = new Geo(), sites = generalLamps(world);
  for (const [x, y, z] of sites) {
    posts.push(x - X, y - 5.2, z - Z);
    marketGlobe(posts, 5.2);
    posts.pop();
  }
  const [x, y, z] = sites[0];
  posts.push(x - X, y - 2.219, z - Z, 0, A);
  posts.set('#999687', .518, .356).box(0, 0, .117, .36, 1.123, .049);
  posts.pop();
  const lamps = add(posts, X, 0, Z, 0);
  lamps.name = 'general_globes';
  lamps.material = lit();
  parkingPlates(lamps, x - X, y, z - Z);
}
