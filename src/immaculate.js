// Immaculate Conception, Summit Hill. Local -v is the entrance.
// See references/summit-hill.md for the survey and exterior photographs.
import { face } from './crossover.js';
import { Geo } from './common.js';
import sections from './roofSections.json' with { type: 'json' };
import { section } from './roofSections.js';

const { frame, sections: roofs, tower, apse } = sections.immaculate;
const brick = '#784b3c',
  trim = '#c4b9a7',
  slate = '#515354',
  zinc = '#858789';
const glass = '#292d30',
  dark = '#352d29',
  metal = '#494342';
const masonry = (g) => g.set(brick, 0.91, 0, 0, 16);
const stone = (g) => g.set(trim, 0.89, 0, 0, 15);

// Local +z faces the viewer. Each half of the arch runs from a jamb
// to the pointed crown. Leave a reveal between the glass and the trim.
function lancet(g, x, bottom, spring, w, rise, depth, colour = glass, band = 0.09, striped = false) {
  const r = w / 2;
  g.set(colour, 0.45, 0.14).box(x, (bottom + spring) / 2, depth, w, spring - bottom, 0.06);
  stone(g).box(x, bottom, depth + 0.05, w + band * 3, 0.12, 0.2);
  for (const side of [-1, 1]) {
    const curve = (t, d) => [x + side * r * (1 - t * t), spring + rise * t * (1.3 - 0.3 * t), d];
    g.set(striped ? dark : trim).box(
      x + side * (r + band * 0.5),
      (bottom + spring) / 2,
      depth + 0.055,
      band,
      spring - bottom,
      0.14
    );
    for (let i = 0; i < 6; i++) {
      const a = i / 6,
        b = (i + 1) / 6;
      const p = curve(a, depth + 0.03),
        q = curve(b, depth + 0.03);
      g.set(colour, 0.45, 0.14);
      if (side > 0) g.tri([x, spring, depth + 0.03], p, q);
      else g.tri([x, spring, depth + 0.03], q, p);
      g.set(striped && i % 2 === 0 ? brick : trim).bar(curve(a, depth + 0.1), curve(b, depth + 0.1), band, 6);
    }
  }
}

// Both narrow side portals step out to the same line as the central one.
const entries = [
  [tower[0], tower[1] - tower[2], true],
  [tower[0] - 5.46, roofs.nave[1], false],
  [tower[0] + 5.46, roofs.nave[1], false],
];
const landing = (principal) => (principal ? 1.64 : 2.48);
const opening = (principal) => (principal ? 1.72 : 1.6);
const sill = 48.46,
  drop = 0.156,
  run = 0.29,
  steps = 6;
// The top tread is centred 8 cm beyond the rail. End the landing at its
// back edge. An overlap here also extends the walker's level surface
// past the first riser once the game adds its 35 cm end allowance.
const landingEnd = (reach) => reach + 0.08 - (run + 0.02) / 2;

export function immaculateWalk() {
  const decks = [],
    walls = [];
  const [x, z, angle] = frame,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const plan = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  for (const [u, v, principal] of entries) {
    const w = opening(principal),
      reach = landing(principal);
    const at = (d, y) => {
      const [a, b] = plan(u, v - d);
      return [a, y, b];
    };
    const start = reach + 0.08;
    decks.push([...at(0, sill), ...at(landingEnd(reach), sill), w + 1.12]);
    decks.push([...at(start, sill), ...at(start + steps * run, sill - steps * drop), w + 1.12]);
    for (const side of [-1, 1]) {
      const a = u + side * (w / 2 + 0.43);
      walls.push([...plan(a, v - reach), ...plan(a, v - reach - 1.68), 47.36, 2.0]);
    }
    walls.push([
      ...plan(u - w * 0.5 - 0.16, v - 0.25),
      ...plan(u + w * 0.5 + 0.16, v - 0.25),
      sill - 0.1,
      3.1,
    ]);
  }
  return [decks, walls];
}

function portal(g, principal) {
  const w = opening(principal);
  const rise = principal ? 1.86 : 1.57;
  lancet(g, 0, 48.4, 51.15, w, rise, 0.11, '#47443a', principal ? 0.23 : 0.19, !principal);
  // Transom and the paired leaves below it.
  for (const s of [-1, 1]) {
    g.set('#472b22').box(s * w * 0.246, 49.76, 0.17, w * 0.47, 2.64, 0.055);
    for (const y of [49, 50.23]) g.set('#331f19').box(s * w * 0.246, y, 0.205, w * 0.32, 1, 0.04);
    g.set('#ad9263', 0.4, 0.56).box(s * 0.09, 49.63, 0.25, 0.043, 0.34, 0.06);
    g.set('#9a8c74').bar([0, 51.18, 0.18], [s * 0.5, 51.83, 0.18], 0.024);
    if (principal) {
      stone(g)
        .box(s * 1.15, 50, 0.31, 0.34, 3.1, 0.51)
        .cyl(s * 0.99, 49.94, 0.59, 0.122, 2.89, 10)
        .box(s * 1.1, 51.38, 0.31, 0.54, 0.31, 0.69);
      g.set(trim).bar([s * 1.32, 51.45, 0.45], [0, 54.04, 0.45], 0.18, 4);
      g.tri([s * 1.26, 51.45, 0.25], [0, 54, 0.25], [0, 53.1, 0.25]);
    }
  }
  g.set(metal).box(0, 51.11, 0.19, w, 0.13, 0.12);
  g.set('#b5ac94').tor(0, 51.8, 0.18, 0.4, 0.028, 4, 16, 0);
  if (principal) stone(g).box(0, 54.26, 0.45, 0.09, 0.72, 0.1).box(0, 54.39, 0.45, 0.42, 0.08, 0.1);
  // The bottom course beds into the sloping forecourt.
  const reach = landing(principal);
  for (let i = 0; i < steps; i++) {
    const top = sill - i * drop;
    stone(g).box(0, (top + 47.12) / 2, 0.08 + reach + i * run, w + 1.12, top - 47.12, run + 0.02);
  }
  const depth = landingEnd(reach);
  stone(g).box(0, 47.78, depth / 2, w + 1.14, 1.36, depth);
  for (const s of [-1, 1]) {
    const x = s * (w * 0.5 + 0.43);
    g.set(metal, 0.45, 0.48).bar([x, 49.36, reach], [x, 48.45, reach + 1.68], 0.034, 6);
    for (const t of [0, 0.48, 1])
      g.bar([x, 48.43 - t * 0.91, reach + 1.68 * t], [x, 49.36 - t * 0.91, reach + 1.68 * t], 0.035, 6);
  }
}

function pinnacle(g, x, y, z) {
  stone(g).box(x, y, z, 0.93, 0.21, 0.93);
  for (let k = 0; k < 6; k++) {
    const a = 0.89 - 0.127 * k;
    g.box(x, y + 0.23 + k * 0.37, z, a, 0.34, a);
    g.box(x, y + 0.405 + k * 0.37, z, a + 0.08, 0.058, a + 0.08);
  }
  g.cyl(x, y + 2.38, z, 0.105, 0.34, 6, 0.12);
}

function clock(g) {
  // Project the gabled case through the sloping octagon behind the dial.
  section(
    g,
    [
      'v',
      -1.36,
      0.005,
      [
        [-1.48, 72.68],
        [0, 74.26],
        [1.48, 72.68],
      ],
    ],
    70.82,
    trim,
    slate,
    zinc
  );
  stone(g).cyl(0, 72.28, 0.03, 1.23, 0.28, 32, 1, Math.PI / 2);
  g.set('#e3ddcd').cyl(0, 72.28, 0.197, 1, 0.08, 32, 1, Math.PI / 2);
  g.set(metal).tor(0, 72.28, 0.24, 1.04, 0.055, 5, 32, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.box(0.84 * Math.sin(a), 72.28 + 0.84 * Math.cos(a), 0.252, 0.065, 0.19, 0.04, 0, 0, -a);
  }
  g.bar([0, 72.28, 0.29], [0.42, 72.86, 0.29], 0.041, 6).bar(
    [0, 72.28, 0.29],
    [-0.51, 72.44, 0.29],
    0.068,
    6
  );
  for (const s of [-1, 1]) {
    stone(g)
      .bar([s * 1.48, 72.68, 0.2], [0, 74.26, 0.2], 0.135)
      .bar([s * 1.48, 72.68, 0.2], [s * 1.48, 70.98, 0.2], 0.11);
  }
}

function belfry(g) {
  const [x, z, r, ledge, tip] = tower;
  g.push(x, 0, z);
  masonry(g).box(0, (ledge + 46) / 2, 0, 2 * r, ledge - 46, 2 * r);
  for (const [y, h, w] of [
    [48, 0.5, 0.09],
    [51.2, 0.17, 0.09],
    [54.92, 0.16, 0.07],
    [58.61, 0.25, 0.16],
    [64, 0.19, 0.07],
    [67.2, 0.15, 0.07],
    [69.94, 0.17, 0.12],
    [ledge - 0.2, 0.53, 0.29],
  ])
    stone(g).box(0, y, 0, 2 * (r + w), h, 2 * (r + w));
  for (let i = 0; i < 4; i++) {
    g.push(0, 0, 0, 0, (i * Math.PI) / 2).push(0, 0, r);
    for (const a of [-1, 0, 1]) {
      lancet(g, 1.02 * a, 64.14, 67.13, 0.72, 0.68, 0.088, glass, 0.13);
      for (let j = 0; j < 9; j++) g.set('#a7a39b').box(1.02 * a, 64.38 + j * 0.31, 0.22, 0.68, 0.075, 0.16);
    }
    for (let j = -5; j <= 5; j++) stone(g).box(j * 0.52, 70.19, 0.13, 0.23, 0.45, 0.26);
    clock(g);
    if (i === 2) {
      portal(g, true);
      for (const a of [-1, 0, 1]) lancet(g, 1.15 * a, 55.25, 57.1, 0.88, 0.69, 0.12, glass, 0.135);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        stone(g).box(1.02 * Math.sin(a), 60.86 + 1.02 * Math.cos(a), 0.084, 0.31, 0.45, 0.13, 0, 0, -a);
      }
      stone(g).box(0, 60.86, 0.1, 0.52, 0.55, 0.13);
      for (const s of [-1, 1]) {
        masonry(g).box(s * 2.45, 52.9, 0.17, 0.8, 11.61, 0.47);
        for (const y of [48, 51.2, 54.92, 58.61]) stone(g).box(s * 2.45, y, 0.19, 0.95, 0.24, 0.61);
      }
    }
    g.pop().pop();
  }
  // An octagon with seams and a cross. Align the flat facets with the clocks.
  g.push(0, 0, 0, 0, Math.PI / 8);
  g.set(slate, 0.67, 0.18, 0, 8).lathe(
    [
      [3.13, ledge],
      [2.39, 74.1],
      [0.085, tip],
    ],
    8
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      at = (d, y) => [d * Math.sin(a), y, d * Math.cos(a)];
    g.set(zinc).bar(at(3.13, ledge), at(2.39, 74.1), 0.05).bar(at(2.39, 74.1), at(0.085, tip), 0.046);
  }
  g.pop();
  g.set(metal)
    .box(0, tip + 0.37, 0, 0.108, 1.44, 0.11)
    .box(0, tip + 0.59, 0, 1.06, 0.12, 0.11);
  g.pop();
}

function nave(g) {
  const [, front, back, profile] = roofs.nave;
  const mid = tower[0];
  section(g, roofs.nave, 43.8, brick, slate, zinc);
  // Entrance wings, with the tower projecting in front of the nave.
  for (const side of [-1, 1]) {
    g.push(entries[side < 0 ? 1 : 2][0], 0, front, 0, Math.PI);
    portal(g, false);
    for (const offset of [-0.53, 0.53]) lancet(g, offset, 53.32, 55.48, 0.77, 0.59, 0.082, glass, 0.13, true);
    for (const y of [47.73, 51.13, 54.91]) stone(g).box(0, y, 0.036, 7.4, y < 48 ? 0.79 : 0.19, 0.102);
    g.pop();
    const x = mid + side * 7.68;
    masonry(g).box(x, 53, front - 0.2, 0.83, 11.7, 0.68);
    for (const y of [47.8, 51.13, 54.91]) stone(g).box(x, y, front - 0.26, 0.96, 0.28, 0.75);
    pinnacle(g, x, 58.78, front - 0.25);
    // The downhill elevation exposes the lower windows.
    const wall = side < 0 ? profile[0][0] : profile.at(-1)[0];
    g.push(wall, 0, 0, 0, (side * Math.PI) / 2);
    for (const [y, h] of [
      [48, 0.27],
      [54.91, 0.21],
      [56.22, 0.33],
    ])
      stone(g).box((-side * (front + back)) / 2, y, 0.028, back - front, h, 0.165);
    for (let i = 0; i < 7; i++) {
      const u = -side * (-10.46 + i * 3.7);
      lancet(g, u, 49.54, 53.76, 1.56, 1.24, 0.076, glass, 0.16, true);
      g.set(metal).box(u, 52.53, 0.14, 1.57, 0.072, 0.06);
      lancet(g, u, 45.79, 47.11, 1.06, 0.46, 0.065, dark, 0.09);
      for (let j = -2; j <= 2; j++) masonry(g).box(u + j * 0.6, 55.93, 0.072, 0.23, 0.39, 0.25);
    }
    for (let i = 0; i < 8; i++) {
      const u = -side * (-12.31 + i * 3.7);
      masonry(g).box(u, 50.03, 0.18, 0.49, 12.52, 0.55).box(u, 48.7, 0.4, 0.56, 9.7, 0.32);
      for (const y of [48, 53.5]) stone(g).box(u, y, 0.31, 0.64, 0.18, 0.68);
    }
    for (const u of [-15.4, -14.37]) lancet(g, -side * u, 51.57, 53.62, 0.66, 0.6, 0.072, glass, 0.13, true);
    g.pop();
    // Three low triangular vents on each slope.
    for (const v of [-8.6, -1.18, 6.22]) {
      const x = mid + side * 6.45;
      g.push(x, 0, v, 0, (side * Math.PI) / 2);
      const a = [-1, 59.12, 0.01],
        b = [1, 59.12, 0.01],
        c = [0, 60.23, 0.01],
        d = [0, 60.23, -1.26];
      g.set(metal).tri(a, b, c);
      g.set(zinc).tri(a, c, d).tri(c, b, d).bar(a, c, 0.058).bar(b, c, 0.058).bar(a, b, 0.058);
      g.pop();
    }
  }
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1],
      [b, k] = profile[i];
    stone(g).bar([a, h + 0.12, front], [b, k + 0.12, front], 0.156);
    stone(g).bar([a, h + 0.11, back], [b, k + 0.11, back], 0.124);
  }
}

function chancel(g) {
  section(g, roofs.rear, 43.5, brick, '#7e7874', zinc);
  section(g, roofs.annex, 43.5, brick, '#7e7874', zinc);
  const [x, z, r, eave, crest] = apse;
  // Faceted upper apse behind the nave. Keep the lower rear rooms visible.
  const peak = [x, crest, z],
    p = (i, y) => [x + r * Math.cos((i * Math.PI) / 6), y, z + r * Math.sin((i * Math.PI) / 6)];
  for (let i = 0; i < 6; i++) {
    const a = p(i, eave),
      b = p(i + 1, eave);
    g.set('#754238').quad(p(i + 1, 52.8), p(i, 52.8), a, b);
    g.set('#69696b').tri(b, a, peak).bar(a, peak, 0.055).bar(a, b, 0.08);
    g.set(metal).bar(p(i, 53.45), a, 0.069);
    face(g, [b[0], b[2]], [a[0], a[2]], (L) => {
      for (let j = 0; j < 10; j++)
        g.set('#57342f').box((L * (j + 0.5)) / 10, 55.56, 0.04, L / 10 - 0.027, 3.81, 0.087);
    });
  }
  // Box out the little gable above the apse rather than leaving a
  // freestanding ridge and window in front of the curved wall.
  g.push(x, 0, z + r - 0.35);
  section(
    g,
    [
      'v',
      -1.96,
      0.39,
      [
        [-1.71, 57.25],
        [0, 58.92],
        [1.71, 57.25],
      ],
    ],
    53.86,
    '#583934',
    slate,
    zinc
  );
  lancet(g, 0, 54.32, 56.89, 2.31, 1.47, 0.45, glass, 0.14);
  for (const s of [-1, 1]) g.set(metal).bar([0, 58.92, 0.46], [s * 1.71, 57.25, 0.46], 0.12);
  g.pop();
  // The windows on the descending return face the cross street.
  function rearWindow(x) {
    for (const y of [46.79, 50.82]) {
      g.set(glass, 0.46, 0.15).box(x, y, 0.045, 1.03, 2.16, 0.1);
      stone(g)
        .box(x, y - 1.13, 0.064, 1.2, 0.11, 0.18)
        .box(x, y + 1.13, 0.064, 1.2, 0.11, 0.18);
      for (const s of [-1, 1]) g.box(x + s * 0.54, y, 0.075, 0.06, 2.22, 0.107);
      g.set(zinc).box(x, y + 0.05, 0.12, 1.01, 0.072, 0.043);
    }
  }
  const [, rearStart, rearEnd, profile] = roofs.rear;
  const a = profile[0][0],
    b = profile[1][0];
  g.push((a + b) / 2, 0, rearEnd);
  for (let i = -3; i <= 3; i++) {
    rearWindow(i * 3.03);
    if (i < 3) masonry(g).box(i * 3.03 + 1.52, 48.52, 0.088, 0.32, 8.69, 0.26);
  }
  g.pop();
  for (const [u, start, side] of [
    [a, rearStart, -1],
    [b, roofs.annex[1], 1],
  ]) {
    g.push(u, 0, (start + rearEnd) / 2, 0, (side * Math.PI) / 2);
    for (const x of side < 0 ? [0.25] : [-3.58, 0, 3.58]) rearWindow(x);
    g.pop();
  }
  for (const u of [-10.88, 7.76]) pinnacle(g, u, 56.43, 14.38);
}

export function immaculateGeometry() {
  const g = new Geo();
  nave(g);
  chancel(g);
  belfry(g);
  return g;
}

export function immaculate(add) {
  const [x, z, yaw] = frame;
  add(immaculateGeometry(), x, 0, z, yaw).name = 'immaculate_conception_church';
}
