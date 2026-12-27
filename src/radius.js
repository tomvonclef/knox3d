// Radius at 507 Gay. Look west across the pool. +x points north, +z
// towards the east parapet and y=0 is the deck. The two user-supplied
// views establish the arrangement. Furniture and trim sizes are estimates.
import profiles from './roofSections.json' with { type: 'json' };

const steel = '#b5b8b3',
  black = '#302f31',
  oak = '#815239',
  stone = '#dad4c4',
  ivory = '#efe6d6',
  cloth = '#bdbbb4',
  glass = '#3b505d',
  lamp = '#ffd399';
const front = 68.64,
  centre = -90.2;
const pool = [
  [73.81, -86.24],
  [73.81, -91.69],
  [75.45, -91.69],
  [75.45, -93.69],
  [78.4, -96.14],
  [81.08, -93.32],
  [81.08, -89.17],
  [77.89, -86.24],
];

function basin(g) {
  const water = ([u, v]) => [centre - v, 0.35, u - front];
  g.set('#256678', 0.35, 0.16, -0.093, 5);
  for (let i = 0; i < pool.length; i++) {
    const a = water(pool[i]),
      b = water(pool[(i + 1) % pool.length]);
    g.tri([0.35, 0.35, 8.45], b, a);
  }
  // Carry one profile around the waterline. Miter the corners, including
  // the inward step by the rail. Overlapping box tops cast black patches
  // in Cycles where two pieces of coping occupy the same plane.
  const normals = pool.map((p, i) => {
    const [x, , z] = water(p),
      [X, , Z] = water(pool[(i + 1) % pool.length]),
      length = Math.hypot(X - x, Z - z);
    return [(z - Z) / length, (X - x) / length];
  });
  const joints = pool.map((p, i) => {
    const [x, , z] = water(p),
      [a, b] = normals[(i + pool.length - 1) % pool.length],
      [c, d] = normals[i],
      scale = 1 + a * c + b * d;
    return (offset, height) => [x + ((a + c) * offset) / scale, height, z + ((b + d) * offset) / scale];
  });
  const strip = (profile) => {
    for (const [i, start] of joints.entries()) {
      const end = joints[(i + 1) % joints.length];
      for (let j = 1; j < profile.length; j++) {
        const a = profile[j - 1],
          b = profile[j];
        g.quad(start(...a), start(...b), end(...b), end(...a));
      }
    }
  };
  g.set('#785442', 0.9, 0, 0, 16);
  strip([
    [0.175, 0.3425],
    [0.175, 0],
    [-0.175, 0],
    [-0.175, 0.4125],
  ]);
  g.set(stone);
  strip([
    [-0.175, 0.4125],
    [-0.255, 0.4125],
    [-0.255, 0.4995],
    [0.255, 0.4995],
    [0.255, 0.4125],
    [0.2015, 0.4125],
  ]);
  g.set('#79a8ac');
  strip([
    [0.2015, 0.4125],
    [0.2015, 0.3425],
    [0.175, 0.3425],
  ]);
  for (const x of [1.37, 3.4]) {
    // Return the stainless rails into the water on the pool side.
    const rail = [
      [x, 0, 4.73],
      [x, 0.72, 4.73],
      [x, 1.25, 5.26],
      [x, 1.25, 5.94],
      [x, 1.18, 6.07],
      [x, 0.36, 7.19],
    ];
    g.set('#b7bebf', 0.19, 0.89);
    for (let j = 1; j < rail.length; j++) g.bar(rail[j - 1], rail[j], 0.029, 8);
    g.bar([x, 0.5, 5.35], [x, 1.25, 5.35], 0.027, 8);
  }
  // Two exposed treads climb to the coping at the re-entrant corner.
  for (let i = 0; i < 2; i++) {
    const h = (i + 1) * 0.166,
      d = 1.29 - i * 0.52;
    g.set('#623f32').box(2.45, h / 2, 6.62 - d / 2, 1.54, h, d);
    g.set('#b7b6ab').box(2.45, h, 6.61 - d / 2, 1.57, 0.034, d);
  }
  g.set(steel, 0.21, 0.73)
    .bar([0.45, 0.49, 5.18], [0.45, 0.59, 5.18], 0.024, 6)
    .bar([0.45, 0.59, 5.18], [1.09, 0.59, 5.18], 0.024, 6)
    .bar([1.09, 0.59, 5.18], [1.09, 0.49, 5.18], 0.024, 6);
  // Ladder in the far corner.
  for (const z of [6.22, 6.84])
    g.set(steel, 0.22, 0.76)
      .bar([-4.17, 0.5, z], [-4.17, 0.69, z], 0.024, 6)
      .bar([-4.17, 0.69, z], [-3.58, 0.69, z], 0.024, 6)
      .bar([-3.58, 0.69, z], [-3.58, 0.35, z], 0.024, 6);
}

function entrance(g) {
  // Panel joints, the multi-light wall and double doors.
  g.set('#696b6e').box(-0.12, 2.2, 0.033, 8.34, 4.4, 0.089);
  for (let i = -8; i <= 7; i++) g.set('#545559').box(i * 0.51, 2.2, 0.084, 0.014, 4.4, 0.015);
  g.set(glass, 0.24, 0.36, -0.082).box(-0.85, 2.06, 0.1, 4.25, 4.12, 0.07);
  for (let i = 0; i <= 5; i++) g.set(steel).box(-2.98 + i * 0.85, 2.06, 0.16, 0.052, 4.19, 0.09);
  for (const y of [0.07, 1.05, 2.1, 3.11, 4.12]) {
    const short = y === 1.05;
    g.box(short ? 0 : -0.85, y, 0.16, short ? 2.55 : 4.31, 0.054, 0.092);
  }
  for (const x of [-2.23, -2.04]) g.set(steel, 0.3, 0.58).box(x, 1.08, 0.25, 0.034, 0.61, 0.065);
  // A deeper fascia projects above the glazed wall at the deck.
  const [u0, u1, v0, v1, h] = profiles.embassy.header;
  const top = h - profiles.embassy.deck,
    bottom = 4.19;
  g.set('#666976').box(
    centre - (v0 + v1) / 2,
    (top + bottom) / 2,
    (u0 + u1) / 2 - front,
    v1 - v0,
    top - bottom,
    u1 - u0
  );
  g.set('#c1bdb4').box(-0.16, bottom, 0.24, 8.95, 0.047, 0.62);
  g.set(steel).box(-2.13, 2.08, 0.18, 1.74, 0.089, 0.14).box(-2.13, 0.075, 0.21, 1.74, 0.15, 0.14);
  for (const x of [-2.6, -1.7, -0.8, 0.1, 0.99])
    g.set(lamp, 0.5, 0, -0.42).cyl(x, bottom - 0.03, 0.38, 0.072, 0.02, 8);
  // Cladding turns the corner from the service door to the sliding doors.
  const wall = (x, w, y, h) => {
    g.set('#482f28').box(x, y, 1.02, w, h, 1.78);
    const n = Math.ceil(h / 0.152);
    for (let j = 0; j < n; j++)
      g.set(j % 3 === 0 ? '#714831' : oak).box(
        x,
        y - h / 2 + ((j + 0.5) * h) / n,
        1.924,
        w,
        h / n - 0.012,
        0.055
      );
  };
  wall(-7.91, 2.32, 1.113, 2.226);
  wall(-4.94, 0.45, 1.113, 2.226);
  wall(-3.42, 0.59, 1.113, 2.226);
  wall(-6.1, 5.98, 2.606, 0.76);
  g.set(oak).box(-3.14, 1.46, 1, 0.075, 2.91, 1.87);
  for (let i = 0; i < 19; i++) g.set('#5d3d2c').box(-3.094, 0.15 + i * 0.15, 1, 0.018, 0.011, 1.88);
  g.set(black).box(-5.97, 1.13, 0.18, 1.55, 2.3, 0.07).box(-7.66, 1.08, 1.998, 0.94, 2.16, 0.043);
  g.set(steel).box(-7.66, 1.1, 2.044, 0.87, 0.072, 0.07).box(-6.08, 3.02, 1.01, 6.12, 0.092, 2);
  g.set('#513427').box(-4.21, 1.1, 1.79, 1.06, 2.22, 0.091);
  for (let i = 0; i < 8; i++) g.set('#956449').box(-4.657 + i * 0.124, 1.11, 1.86, 0.119, 2.22, 0.052);
  g.set(steel, 0.28, 0.6).sph(-3.9, 0.92, 1.94, 0.056, 8, 5);
  for (const x of [-4.74, -3.7]) g.box(x, 1.11, 1.92, 0.035, 2.28, 0.036);
  g.box(-4.22, 2.25, 1.92, 1.06, 0.035, 0.036);
  // Wall-mounted shower.
  g.bar([-4.21, 2.12, 1.92], [-4.21, 2.21, 2.18], 0.028, 6).cyl(-4.21, 2.17, 2.2, 0.096, 0.062, 10, 0.45);
  // The south screen is set back from the pool. The timber alcove
  // remains open to the deck on the north side.
  g.set('#66686a').box(-9.31, 1.43, 6.12, 0.24, 2.86, 8.67);
  for (const z of [3.45, 6.26, 9.07]) {
    g.set('#cdc5b6').box(-9.15, 1.39, z, 0.15, 2.73, 2.8);
    g.set('#34434a', 0.26, 0.31).box(-9.04, 1.5, z, 0.11, 1.26, 2.28);
  }
}

export const curtainPosts = [4.05, 8.4, 12.8].map((z) => front + z);
function cabana(g) {
  // The white canopy has an open front, gathered curtains and two
  // raised panels on top. The old closed volume hid the seating.
  const [u0, u1, v0, v1] = profiles.embassy.cabana;
  const x = centre - (v0 + v1) / 2,
    z = (u0 + u1) / 2 - front;
  g.set(stone).box(x, 3.01, z, v1 - v0, 0.35, u1 - u0);
  for (const at of [6.19, 10.6]) {
    g.set('#676a6c').box(x, 3.22, at, 2.16, 0.25, 3.22);
    g.set('#969591').box(x, 3.41, at, 1.72, 0.14, 2.15);
  }
  for (const u of curtainPosts) {
    const at = u - front;
    for (const edge of [7.85, 11.48]) {
      g.set(steel).box(edge, 1.5, at, 0.11, 3, 0.11);
      for (let i = -2; i <= 2; i++)
        g.set(i % 2 ? cloth : ivory, 0.94, 0, -0.033).cyl(
          edge + 0.044 * (i % 2),
          1.46,
          at + 0.091 * i,
          0.079,
          2.8,
          7,
          1.22
        );
      g.set(lamp, 0.5, 0, -0.7).cyl(edge - 0.11, 2.794, at, 0.078, 0.063, 8);
    }
  }
  g.set(ivory).box(7.64, 2.79, z, 0.096, 0.092, 9.21).box(x, 3.19, z, 4.18, 0.065, 9.21);
  g.set('#88817a').box(11.51, 1.52, z, 0.1, 2.85, 8.7);
  for (const at of [6.22, 10.59]) {
    g.set('#535863').box(10.85, 0.27, at, 1.02, 0.48, 3.56);
    g.set(cloth).box(10.89, 0.58, at, 0.91, 0.16, 3.55).box(11.26, 0.91, at, 0.24, 0.73, 3.55);
    for (const s of [-1, 1]) {
      g.set('#4f515c').box(9.79, 0.27, at + s * 1.39, 1.22, 0.48, 0.79);
      g.set(cloth).box(9.79, 0.58, at + s * 1.39, 1.22, 0.16, 0.8);
      g.set(s < 0 ? '#36364a' : '#9b4e32').box(10.93, 0.87, at + s * 0.81, 0.23, 0.54, 0.54, 0, 0.21, -0.22);
    }
    g.set(black).cyl(9.39, 0.28, at, 0.073, 0.55, 8).cyl(9.39, 0.55, at, 0.39, 0.056, 14);
  }
}

function seats(g) {
  // Paired woven chairs by the entrance. Curved ribs leave daylight
  // between the base and arms. Use a separate padded back.
  for (const x of [-1.04, 0.23]) {
    g.push(x, 0, 2.25);
    g.set(black)
      .tor(0, 0.1, 0, 0.35, 0.023, 4, 24)
      .tor(0, 0.51, 0, 0.49, 0.023, 4, 24)
      .tor(0, 0.27, 0, 0.51, 0.015, 4, 24);
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI) / 14;
      const p = (d, y, angle = a) => [d * Math.sin(angle), y, d * Math.cos(angle)];
      g.bar(p(0.35, 0.1), p(0.51, 0.27), 0.012).bar(p(0.51, 0.27), p(0.49, 0.51), 0.012);
      if (i >= 4 && i <= 24) g.bar(p(0.49, 0.51), p(0.45, 0.72), 0.016);
      if (i >= 4 && i < 24) g.bar(p(0.45, 0.72), p(0.45, 0.72, a + Math.PI / 14), 0.017);
    }
    g.set(ivory).cyl(0, 0.46, 0, 0.433, 0.135, 16).box(0, 0.713, -0.32, 0.72, 0.42, 0.145, -0.13);
    g.pop();
  }
  // Two chaise longues along the north rail face the basin.
  for (const z of [5.03, 6.34]) {
    g.set(black).box(6.43, 0.192, z, 1.78, 0.31, 0.85);
    g.set('#e4e1d4').box(6.17, 0.4, z, 1.34, 0.13, 0.78).box(7.04, 0.74, z, 0.91, 0.14, 0.79, 0, 0, 0.97);
  }
  g.set(oak).box(3.21, 1.1, 1.91, 0.62, 0.093, 3.7);
  g.set('#573b2b').box(3.45, 0.54, 1.91, 0.12, 1.08, 3.7);
  for (let i = 0; i < 7; i++) g.set('#77553b').box(3.36, 0.08 + i * 0.148, 1.91, 0.065, 0.133, 3.7);
  for (let j = 0; j < 5; j++) {
    const z = 0.55 + j * 0.692;
    g.set(black, 0.45, 0.61).cyl(2.57, 0.385, z, 0.043, 0.77, 7).cyl(2.57, 0.06, z, 0.19, 0.07, 10);
    g.set('#8c4028').cyl(2.57, 0.784, z, 0.23, 0.1, 12);
  }
  for (const z of [0.31, 3.61]) g.set(black).box(3.24, 0.54, z, 0.09, 1.08, 0.09);
  // South conversation area with a long fire table and two round stools.
  g.set(oak).box(-8.53, 0.27, 5.84, 0.94, 0.46, 3.95);
  g.set(cloth).box(-8.52, 0.53, 5.84, 0.96, 0.15, 3.91).box(-8.91, 0.83, 5.84, 0.16, 0.64, 3.91);
  g.set('#953f2a').box(-8.56, 0.87, 4.47, 0.49, 0.55, 0.53, 0, 0.24, -0.19);
  g.set('#51473d').box(-7.25, 0.245, 5.84, 0.91, 0.49, 2.65);
  g.set('#ffae62', 0.6, 0, -0.64).box(-7.25, 0.51, 5.84, 0.21, 0.034, 2.06);
  for (const [x, z, c] of [
    [-6.26, 4.32, '#a54832'],
    [-6.08, 5.49, '#343654'],
  ]) {
    g.set(stone).cyl(x, 0.19, z, 0.29, 0.28, 12);
    g.set(c).cyl(x, 0.39, z, 0.46, 0.17, 16);
  }
}

function lights(g) {
  const a = [-9.06, 2.79, 9.96],
    b = [-4.69, 2.98, 2.05],
    point = (t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - 0.94 * t * (1 - t),
      a[2] + (b[2] - a[2]) * t,
    ];
  for (let i = 1; i <= 22; i++) {
    const p = point(i / 22);
    g.set(black)
      .bar(point((i - 1) / 22), p, 0.012)
      .cyl(p[0], p[1] - 0.04, p[2], 0.024, 0.086, 5);
    g.set(lamp, 0.5, 0, -0.9).sph(p[0], p[1] - 0.119, p[2], 0.044, 6, 4);
  }
  // Individual strokes above the service recess, with no photo texture.
  g.push(-10.35, 4.98, -1.016);
  g.set('#f7d599', 0.52, 0.22, -0.5);
  for (const r of [0.99, 1.08]) g.tor(0, 0, 0, r, 0.018, 4, 40, 0);
  const letters = [
    [
      [
        [0, 0],
        [0, 1],
        [0.68, 1],
        [0.68, 0.48],
        [0, 0.48],
        [0.68, 0],
      ],
    ],
    [
      [
        [0, 0],
        [0.34, 1],
        [0.68, 0],
      ],
      [
        [0.16, 0.44],
        [0.52, 0.44],
      ],
    ],
    [
      [
        [0, 0],
        [0, 1],
        [0.46, 1],
        [0.68, 0.8],
        [0.68, 0.2],
        [0.46, 0],
        [0, 0],
      ],
    ],
    [
      [
        [0.34, 0],
        [0.34, 1],
      ],
    ],
    [
      [
        [0, 1],
        [0, 0],
        [0.68, 0],
        [0.68, 1],
      ],
    ],
    [
      [
        [0.68, 1],
        [0, 1],
        [0, 0.5],
        [0.68, 0.5],
        [0.68, 0],
        [0, 0],
      ],
    ],
  ];
  for (const [i, strokes] of letters.entries()) {
    const p = ([x, y]) => [(i + x - 2.84) * 0.222, (y - 0.35) * 0.24, 0.02];
    for (const line of strokes)
      for (let j = 1; j < line.length; j++) g.bar(p(line[j - 1]), p(line[j]), 0.013);
  }
  g.pop();
}

export function radius(g) {
  g.push(front, profiles.embassy.deck, centre, 0, Math.PI / 2);
  basin(g);
  entrance(g);
  cabana(g);
  seats(g);
  lights(g);
  g.pop();
}
