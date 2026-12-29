// Jackson and North Central. The local origin is the fitted roof axis.
// +z looks into the courtyard, +x toward Central. See references/old-city.md.
import { Geo } from './common.js';
import { lit, face } from './crossover.js';

const turn = .73,
  c = Math.cos(turn),
  s = Math.sin(turn);
export const courtPoint = (x, z) => [189.7 + c * (x + .67) + s * (z + .94), -869.5 - s * (x + .67) + c * (z + .94)];
const polar = (a, r) => [r * Math.sin(a), r * Math.cos(a)];
const pi = Math.PI,
  pane = pi / 12,
  wall = 3.27,
  landing = 23.98,
  yard = 23.55;
const trees = [
  [-3.95, 8.06],
  [1.91, 7.12]
];
export const courtTrees = trees.map(([x, z]) => [...courtPoint(x, z), 32.25, 2.56, yard + 2.88]);
const metal = g => g.set('#312c2a', .53, .35, -.035);
const masonry = g => g.set('#703c32', .94, 0, -.031, 16);
const path = g => g.set('#896958', .94, 0, -.046, 31);
const wood = g => g.set('#854d2c', .68, 0, -.052);
const point = ([x, z], y) => [x, y, z];

// The metal skirt continues past the glazing. Two separate slopes and
// a seam at the change of finish make the lower dark ring visible.
function canopy(g) {
  const radius = 5.18,
    edge = 26.55;
  g.set('#413b37', .84, .12).lathe(
    [
      [radius, edge - .094],
      [radius, edge],
      [3.51, 27.39]
    ],
    64
  );
  g.set('#928f84', .46, .57).lathe(
    [
      [3.51, 27.39],
      [.57, 28.87]
    ],
    64
  );
  metal(g).cyl(0, 29.01, 0, .594, .33, 24, .93);
  g.set('#7b7971', .5, .48).cyl(0, 29.19, 0, .59, .06, 24);
  g.set('#776052', .73, .27, -.101).lathe(
    [
      [3.19, 26.456],
      [radius, 26.456]
    ],
    64
  );
  for (let i = 0; i < 48; i++) {
    const a = (i * pi) / 24;
    metal(g).bar(point(polar(a, .56), 28.89), point(polar(a, 3.52), 27.4), .023, 4, 1, true);
    g.set('#322e2b').bar(point(polar(a, 3.22), 26.433), point(polar(a, 5.12), 26.433), .032, 4, 1, true);
  }
  g.set('#d7a159', .7, 0, -.17).lathe(
    [
      [5.17, 26.47],
      [5.17, 26.493]
    ],
    64
  );
}

function entrance(g) {
  // Rectangular door leaves share the same chords as the fixed lights.
  const width = 2 * wall * Math.tan(pane / 2);
  for (let i = -8; i < 16; i++) {
    const door = [-3, -2, 2, 3, 6, 7].includes(i);
    g.push(0, landing, 0, 0, i * pane).push(0, 0, wall);
    if (i < -5 || i > 9) {
      masonry(g).quad([-width / 2, -.64, 0], [width / 2, -.64, 0], [width / 2, 2.51, 0], [-width / 2, 2.51, 0]);
    } else {
      const half = width / 2,
        frame = door ? .097 : .035;
      const bottom = door ? .235 : .058,
        top = door ? 1.96 : 2.058;
      g.set(i % 3 ? '#243138' : '#302d31', .14, .43, -.105);
      g.quad([-half, 0, 0], [half, 0, 0], [half, 2.51, 0], [-half, 2.51, 0]);
      metal(g).box(-half, 1.245, .025, .047, 2.49, .073);
      g.box(0, 2.096, .02, width, .068, .071);
      g.box(0, 2.45, .024, width, .065, .073);
      if (door) wood(g);
      else g.set('#a19d8f', .44, .45);
      for (const k of [-1, 1]) g.box(k * (half - frame / 2 - .016), (top + bottom) / 2, .042, frame, top - bottom, .072);
      g.box(0, bottom / 2, .043, width - .035, bottom, .087);
      if (door) {
        g.box(0, 2.012, .042, width - .035, .104, .08);
        const x = (i % 2 === 0 ? 1 : -1) * (half - .103);
        metal(g).box(x, 1.016, .136, .03, .36, .034);
        for (const y of [.872, 1.16]) g.box(x, y, .094, .031, .03, .101);
      }
    }
    g.pop().pop();
  }
  // Recessed service door and connection back to the host wall.
  masonry(g).box(-1.54, 24.89, -3.48, 5.8, 3.58, 3.04);
  metal(g).box(-3.78, 24.72, -1.92, 1.18, 2.39, .14);
  wood(g).box(-3.78, 24.7, -1.843, 1.04, 2.28, .046);
  g.set('#ffce81', .5, 0, -.52).box(-3.78, 26.04, -1.72, .36, .085, .21);
  // Narrow purple and red tubes behind the center light.
  g.set('#211934').box(0, 25.45, wall + .018, .39, .88, .018);
  g.set('#884eff', .4, 0, -.9);
  for (const k of [-1, 1])
    g.box(k * .163, 25.45, wall + .037, .022, .81, .024).box(0, 25.45 + k * .405, wall + .037, .348, .022, .024);
  g.set('#ff326d', .51, 0, -.73);
  const letters = [
    [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1]
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, 0],
      [-1, 0]
    ],
    [
      [1, 1],
      [-1, 1],
      [-1, 0],
      [.6, 0],
      [-1, 0],
      [-1, -1],
      [1, -1]
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1]
    ]
  ];
  letters.forEach((path, i) => {
    const at = ([x, y]) => [x * .058, 25.72 - i * .18 + y * .067, wall + .042];
    for (let j = 1; j < path.length; j++) {
      if (i === 2 && j === 4) continue; // lift the pen after the middle stroke
      g.bar(at(path[j - 1]), at(path[j]), .012, 5, 1, true);
    }
  });
}

const right = z => 6.85 - .49 * z;
const rails = [
  [
    [-1.97, 10.8],
    [right(10.8), 10.8]
  ],
  [
    [-1.97, 10.8],
    [-1.97, 8.99]
  ],
  [
    [-1.97, 8.99],
    [-4.93, 8.99]
  ],
  [
    [right(10.8), 10.8],
    [right(1.35), 1.35]
  ],
  [
    [right(-1.15), -1.15],
    [right(-5.65), -5.65]
  ]
];
const tableSites = [
  [-5.36, 4.94],
  [-5.36, 6.68],
  [2.86, 5.16]
];
const arc = a => polar(a, 4.51);

function court(g) {
  // Exposed treads only. Each riser reaches the next tread or the yard.
  const strip = (a, b, p, q, h) => g.quad(point(a, h), point(b, h), point(q, h), point(p, h));
  const riser = (a, b, lo, hi) => masonry(g).quad(point(a, lo), point(b, lo), point(b, hi), point(a, hi));
  const slab = (a, b, p, q, h) => {
    path(g);
    strip(a, b, p, q, h);
    riser(p, q, 22.7, h);
  };
  const end = 10.82;
  // The high side landing continues around to the stair on Central.
  slab([-6.61, -5.8], [right(-5.8), -5.8], [-6.92, 1.35], [right(1.35), 1.35], landing);
  riser([right(-5.8), -5.8], [right(1.35), 1.35], 22.7, landing);
  slab([-6.92, 1.35], [right(1.35), 1.35], [-7.26, 9.9], [right(9.9), 9.9], yard);
  riser([right(1.35), 1.35], [right(9.9), 9.9], 22.7, yard);
  slab([-1.97, 9.9], [right(9.9), 9.9], [-1.97, end], [right(end), end], yard);
  riser([right(9.9), 9.9], [right(end), end], 22.7, yard);
  riser([-1.97, 9.9], [-1.97, end], 22.7, yard);
  for (let i = 0; i < 3; i++) {
    const z = 9.9 + i * .31,
      h = yard - .121 * (i + 1);
    slab([-7.26, z], [-1.97, z], [-7.26, z + .31], [-1.97, z + .31], h);
    riser([-7.26, z], [-7.26, z + .31], 22.7, h);
    const a = .34 * i,
      b = a + .34;
    const side = d => [
      [right(-1.15) + d, -1.15 + .49 * d],
      [right(1.35) + d, 1.35 + .49 * d]
    ];
    const [l, r] = side(a),
      [p, q] = side(b);
    slab(l, r, p, q, landing - .14 * (i + 1));
    riser(l, p, 22.7, landing - .14 * (i + 1));
    riser(r, q, 22.7, landing - .14 * (i + 1));
  }
  // The curved brick steps fan out onto the lower terrace.
  for (let j = 0; j < 3; j++) {
    const radius = 4.51 - j * .32,
      a = Math.acos(1.35 / radius),
      h = yard + ((j + 1) * (landing - yard)) / 3;
    for (let i = 0; i < 32; i++) {
      const start = a * (i / 16 - 1),
        finish = a * ((i + 1) / 16 - 1);
      const p = polar(start, radius),
        q = polar(finish, radius);
      const back = j === 2 ? 3.16 : radius - .32,
        b = Math.acos(1.35 / back);
      path(g);
      strip(p, q, polar(b * (i / 16 - 1), back), polar(b * ((i + 1) / 16 - 1), back), h);
      riser(p, q, h - (landing - yard) / 3, h);
    }
  }
}

function furniture(g) {
  const posts = new Set();
  for (const [a, b] of rails)
    face(g, a, b, L => {
      const n = Math.ceil(L / 1.84),
        base = a[1] < 0 ? landing : yard;
      for (let i = 0; i <= n; i++) {
        if (i === 0 || i === n) {
          const key = (i === 0 ? a : b).join(',');
          if (posts.has(key)) continue;
          posts.add(key);
        }
        metal(g).box((i * L) / n, base + .36, 0, .049, 1.93, .049);
      }
      g.set('#bcbab0', .48, .47);
      for (let i = 0; i < 5; i++) g.box(L / 2, base + .37 + i * .206, 0, L, .023, .027);
    });
  for (const z of [-1.15, 1.35]) {
    g.push(right(z), 0, z, 0, -Math.atan(.49));
    metal(g).box(1.09, 23.99, 0, .046, 1.49, .046);
    g.set('#afaca4', .4, .5).bar([-.43, 24.96, 0], [1.1, 24.68, 0], .028, 7);
    g.tor(1.1, 24.4, 0, .28, .026, 5, 20, 0, 0, -pi / 2, pi);
    g.pop();
  }
  for (const [x, z] of trees) {
    // Pruned lower forks below the summer crown.
    g.set('#47382e', .94);
    g.bar([x, yard, z], [x - .09, 25.31, z + .1], .219, 9, .76, true);
    for (const [u, v] of [
      [-.84, -.37],
      [.62, -.48],
      [.38, .77]
    ]) {
      const joint = [x + u * .71, 26.76, z + v * .63];
      g.bar([x - .09, 25.23, z + .1], joint, .134, 7, .74, true);
      for (const k of [-1, 1]) g.bar(joint, [x + u * 1.55 + k * v * .65, 28.7, z + v * 1.32 - k * u * .6], .083, 6, .38, true);
    }
    g.set('#44392c', 1, 0, 0, 36).cyl(x, yard + .014, z, .81, .039, 18);
    g.set('#5d662f');
    for (let j = 0; j < 18; j++) {
      const [u, v] = polar((j * pi) / 9, .56);
      g.tri(
        [x + u - .12, yard + .031, z + v],
        [x + u + .11, yard + .031, z + v],
        [x + u * 1.28, yard + .22 + .1 * (j % 3), z + v * 1.21]
      );
    }
  }
  for (const [x, z] of tableSites) {
    metal(g)
      .cyl(x, yard + .37, z, .058, .74, 8)
      .cyl(x, yard + .038, z, .27, .075, 10);
    wood(g).box(x, yard + .78, z, .83, .078, .78);
    for (const side of [-1, 1]) {
      const seat = x + side * .68;
      g.box(seat, yard + .44, z, .46, .06, .5);
      for (const k of [-1, 1])
        g.box(seat + side * .2, yard + .49, z + k * .2, .053, .97, .055).box(
          seat - side * .19,
          yard + .22,
          z + k * .2,
          .052,
          .44,
          .053
        );
      for (let j = 0; j < 4; j++) g.box(seat + side * .2, yard + .62 + j * .1, z, .041, .076, .41);
    }
  }
  for (const [x, z] of trees) {
    const at = t => [x * (1 - t), 27.38 - .81 * t - .54 * Math.sin(pi * t), z + (5 - z) * t];
    for (let i = 0; i < 10; i++) {
      metal(g).bar(at(i / 10), at((i + 1) / 10), .012, 4, 1, true);
      if (i % 2 === 1) g.set('#ffce80', .5, 0, -1.4).sph(...at(i / 10), .051, 6, 4, 1.3);
    }
  }
}

export function jacksonCourt(add) {
  const g = new Geo();
  court(g);
  furniture(g);
  entrance(g);
  canopy(g);
  const [x, z] = courtPoint(0, 0),
    mesh = add(g, x, 0, z, turn);
  mesh.name = 'jackson_round_court';
  mesh.material = lit();
}

export function jacksonCourtWalk() {
  const p = (x, z, y) => point(courtPoint(x, z), y);
  const decks = [];
  const walk = (a, b, w) => decks.push([...p(...a), ...p(...b), w]);
  walk([-4.615, 10.83, 23.14], [-4.615, 9.9, yard], 5.29);
  walk([-1.97, 10.36, yard], [right(10.36), 10.36, yard], .92);
  // Subdivide the taper so the path follows the rail along Central.
  for (let i = 0; i < 9; i++) {
    const z = 9.9 - (i + .5) * .95;
    walk([-6.87 - .04 * z, z, yard], [right(z), z, yard], .95);
  }
  walk([right(.1) + 1.02, .6, 23.56], [right(.1), .1, landing], 2.78);
  for (let i = 0; i < 7; i++) {
    const z = .85 - i;
    walk([-6.86 - .04 * z, z, landing], [right(z), z, landing], 1);
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * .23;
    walk([...arc(a), yard], [...polar(a, 3.87), landing], 1.05);
    walk([...polar(a, 3.87), landing], [...polar(a, 3.27), landing], .91);
  }
  const fence = (a, b, h = 2.1) => [...courtPoint(...a), ...courtPoint(...b), 22.8, h];
  const walls = rails.map(([a, b]) => fence(a, b));
  for (const z of [-1.15, 1.35]) walls.push(fence([right(z), z], [right(z) + 1.02, z + .5], 2.2));
  for (const [x, z] of [...trees, ...tableSites]) walls.push(fence([x - .71, z], [x + .71, z]));
  const corner = i => polar((i - .5) * pane, wall / Math.cos(pane / 2));
  for (let i = 0; i < 24; i++) walls.push(fence(corner(i), corner(i + 1), 3.7));
  walls.push(fence([-4.44, -5], [-4.44, -1.96]), fence([-4.44, -1.96], [0, -1.96]));
  return [decks, walls];
}
