// Jackson and North Central. The local origin is the fitted roof axis.
// +z looks into the courtyard, +x toward Central. See references/old-city.md.
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, rng, propMat } from './common.js';
import { face } from './crossover.js';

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
  [-3.254, 9.395],
  [2.47, 6.27]
];
const metal = g => g.set('#312c2a', .53, .35, -.035);
const masonry = g => g.set('#703c32', .94, 0, -.031, 16);
const path = g => g.set('#817969', .96, 0, -.008, 36);
const wood = g => g.set('#654330', .69, 0, -.034);
const point = ([x, z], y) => [x, y, z];

// The metal skirt continues past the glazing. Two separate slopes and
// a seam at the change of finish make the lower dark ring visible.
function canopy(g) {
  const radius = 5.18,
    edge = 26.55;
  g.set('#393838', .86, .08).lathe(
    [
      [radius, edge - .094],
      [radius, edge],
      [3.51, 27.39]
    ],
    64
  );
  g.set('#cccecc', .47, .26).lathe(
    [
      [3.51, 27.39],
      [.57, 28.87]
    ],
    64
  );
  metal(g).cyl(0, 29.01, 0, .594, .33, 24, .93);
  g.set('#7b7971', .5, .48).cyl(0, 29.19, 0, .59, .06, 24);
  g.set('#665f56', .73, .27, -.024).lathe(
    [
      [3.19, 26.456],
      [radius, 26.456]
    ],
    64
  );
  for (let i = 0; i < 48; i++) {
    const a = (i * pi) / 24;
    g.set('#4e4b45').bar(point(polar(a, .56), 28.89), point(polar(a, 3.52), 27.4), .023, 4, 1, true);
    g.set('#594737', .56, .35, -.033).bar(point(polar(a, 3.22), 26.433), point(polar(a, 5.12), 26.433), .021, 4, 1, true);
  }
  for (let i = 0; i < 144; i++) {
    if (i % 3 === 0) continue;
    const a = (i * pi) / 72;
    g.set('#9e9086', .61, .31, -.026).bar(point(polar(a, 3.32), 26.432), point(polar(a, 5.14), 26.432), .011, 4, 1, true);
  }
  g.set('#f7c581', .7, 0, -.48).lathe(
    [
      [5.193, 26.467],
      [5.193, 26.493]
    ],
    64
  );
}

function entrance(g) {
  // Rectangular door leaves share the same chords as the fixed lights.
  const rand = rng(8405);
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
      const near = Math.abs(i) < 2;
      g.set(near ? '#272036' : '#202d2f', .14, .43, near ? -.236 : -.105);
      g.quad([-half, 0, 0], [half, 0, 0], [half, 2.51, 0], [-half, 2.51, 0]);
      // Highlights broken by reflected brick bays, pin lights and interior silhouettes.
      for (let j = 0; j < 36; j++) {
        const x = (rand() - .5) * width * .716,
          y = .22 + rand() * 1.72,
          w = .018 + rand() * .085,
          h = rand() * .307;
        g.set(['#362d32', '#58605e', '#46374a', '#3d4057'][j % 4], .24, .32, -.076);
        g.quad(
          [x, y, .005 + j * .00028],
          [x + w, y + .018, .005 + j * .00028],
          [x + w + .008, y + h + .018, .005 + j * .00028],
          [x + .008, y + h, .005 + j * .00028]
        );
      }
      for (let j = 0; j < 9; j++) {
        const x = (rand() - .5) * width * .81,
          y = .25 + rand() * 1.757;
        g.set(j % 2 ? '#b6af96' : '#9c9275', .4, .14, -.449).sph(x, y, .013, .009 + rand() * .011, 5, 3);
      }
      // Recessed reveals, backing shelves, catches and small decals.
      if (!door) {
        for (const y of [.17, .39]) g.set('#515353', .31, .42, -.042).box(0, y, .012, width - .17, .024, .023);
        const k = i % 2 ? -1 : 1;
        g.set('#bcae82', .45, .29, -.05).cyl(k * .191, 1.342, .018, .052, .016, 12, 1, pi / 2);
        for (let j = 0; j < (i + 6) % 4; j++)
          g.set('#736e6a', .6, .1, -.081).box(-k * .18, .664 + j * .197, .014, .118, .107, .021, 0, 0, k * .16);
      }
      // Divided reflections, small door notices and the upper glass fanlights.
      if (door) {
        const k = i % 2 === 0 ? 1 : -1;
        for (let j = 0; j < 4; j++) {
          const y = 1.41 - j * .218;
          g.set(j === 1 ? '#b2aa95' : '#5e5e68', .64, 0, -.105).box(k * .164, y, .027, .145, .149, .012, 0, 0, j * .057);
          for (let m = 0; m < 3; m++) g.set('#282634').box(k * .164, y + .042 - .035 * m, .036, .118, .008, .007);
        }
      }
      g.set(i % 3 ? '#474140' : '#63594e', .29, .37, -.042).box(0, 2.27, .004, width - .094, .267, .024);
      for (const k of [-1, 1]) g.set('#98988c', .46, .22, -.094).box(k * (half - .046), 1.047, .079, .011, 2.04, .012);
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
  g.set('#ffce81', .5, 0, -.92).box(-3.78, 26.04, -1.72, .36, .085, .21);
  // A second door and canopy return fill the service bay to the left
  // of the pavilion. The visible boards are recessed behind the jambs.
  masonry(g).box(-5.36,24.91,-2.07,1.96,3.5,.22);
  wood(g).box(-5.016,24.925,-1.939,1.048,1.894,.051);
  for (let j=0;j<8;j++)
    g.set(j%3?'#6c4326':'#795032',.73,0,-.051).box(-5.471+j*.13,24.928,-1.904,.126,1.89,.03);
  for (const k of [-1,1]) metal(g).box(-5.015+.578*k,24.956,-1.881,.082,1.991,.117);
  metal(g).box(-5.015,25.962,-1.88,1.247,.068,.143);
  g.box(-5.016,25.365,-1.871,.171,.397,.048);
  g.set('#cfb276',.52,.33).box(-4.64,24.86,-1.846,.028,.244,.041);
  g.set('#fff1c1',.52,0,-1.98).box(-5.026,26.13,-1.574,.427,.117,.18);
  metal(g).box(-5.026,26.248,-1.574,.478,.123,.217);
  for (let i=0;i<5;i++) metal(g).box(-5.345,26.49,-1.62+i*.453,2.36,.112,.048);
  // Continuous drip trim and illuminated cable under the open eave.
  for (let j = 0; j < 34; j++) {
    const a = j * .163 - 2.6;
    const at = t => [4.9 * Math.sin(t), 26.391 - .097 * Math.sin(((t - a) * Math.PI) / .163), 4.9 * Math.cos(t)];
    metal(g)
      .bar(at(a), at(a + .0815), .009, 4, 1, true)
      .bar(at(a + .0815), at(a + .163), .009, 4, 1, true);
    g.set('#ffcd88', .6, 0, -1.05).sph(...at(a + .0815), .022, 6, 4);
  }
  g.push(-.263, .175, 0);
  // Narrow purple and red tubes behind the center light.
  g.set('#130f21').box(0, 25.45, wall + .018, .39, .88, .018);
  g.set('#4e3cfe', .4, 0, -1.7);
  for (const k of [-1, 1])
    g.box(k * .163, 25.45, wall + .037, .022, .81, .024).box(0, 25.45 + k * .405, wall + .037, .348, .022, .024);
  g.set('#ff1841', .51, 0, -.94);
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
  g.pop();
}

const right = z => 6.85 - .49 * z;
const rails = [
  [
    [-1.895, 10.8],
    [right(10.8), 10.8]
  ],
  [
    [-1.895, 10.8],
    [-2.88, 10.365]
  ],
  [
    [-2.88, 10.365],
    [-4.71, 10.365]
  ],
  [
    [right(10.8), 10.8],
    [right(-1.18), -1.18]
  ],
  [
    [right(-3.1), -3.1],
    [right(-5.65), -5.65]
  ]
];
const tableSites = [
  [-5.36, 4.94],
  [-5.36, 6.68],
  [2.86, 5.16]
];
const arc = a => polar(a, 4.51);

// Use the street grade at the front of the pad. The ground rises
// toward the terrace and would break through a level course.
const pad = z => 23.282 + (10.82 - z) * .053;
function court(g) {
  // Exposed treads only. Each riser reaches the next tread or the yard.
  const strip = (a, b, p, q, h) => g.quad(point(a, h), point(b, h), point(q, h), point(p, h));
  const riser = (a, b, lo, hi) =>
    (a[1] >= 9.89 && b[1] >= 9.89 ? g.set('#9b9584', .94, 0, 0, 15) : masonry(g)).quad(
      point(a, lo),
      point(b, lo),
      point(b, hi),
      point(a, hi)
    );
  const slab = (a, b, p, q, h) => {
    path(g);
    strip(a, b, p, q, h);
    riser(p, q, 22.7, h);
  };
  const end = 10.82;
  // Soldier border, exposed bedding and worn mortar along the Jackson face.
  const rand = rng(421);
  for (let j = 0; j < 33; j++) {
    const x = -1.953 + (j + .5) * .105;
    g.set(['#855043', '#996154', '#885c4b', '#754738'][j % 4], .96).box(x, pad(10.72) + .022, 10.73, .101, .027, .199, .066);
  }
  // Exposed edge of the bed, mortar under the soldier course and
  // mineral streaks on the three cast risers.
  g.set('#93897a',.97,0,0,15).box(-.222,23.124,10.817,3.511,.309,.059);
  for (let i=0;i<3;i++) {
    const h=yard-.121*i;
    g.set('#746b5f',.96,0,0,15).box(-4.612,h-.05,9.91+i*.31,5.272,.106,.044);
    if (i === 0) for (let j=0;j<49;j++) {
      const x=-7.254+(j+.5)*.1076;
      g.set(['#996551','#834f42','#784e43','#684139'][j%4],.92)
        .box(x,h+.007,9.824+i*.31,.097,.032,.201);
    }
  }
  // Samples of the sidewalk at the foot of the riser. A flat strip
  // floats on the Central end and disappears at the opposite end.
  const levels = [23.153,23.157,23.162,23.166,23.159,23.128,23.089,23.05,23.01];
  for (let j=0;j<1460;j++) {
    const x=-6+rand()*7.42, z=10.858+rand()**3*.386, k=Math.floor(x+6);
    const grade=levels[k]+(x+6-k)*(levels[k+1]-levels[k]);
    const y=grade-(z-10.85)*(x<-2?.08:.063)+.018+rand()*.009;
    const a=rand()*2*pi, r=.009+rand()*.017, dx=r*Math.cos(a), dz=r*Math.sin(a);
    g.set(['#925b27','#593714','#723b17','#B3824a'][j%4],.94);
    g.quad([x-dx,y,z-dz],[x-dz*.55,y+.006,z+dx*.55],[x+dx,y+.003,z+dz],[x+dz*.52,y,z-dx*.52]);
  }
  // The high side landing continues around to the stair on Central.
  slab([-6.61, -5.8], [right(-5.8), -5.8], [-6.92, 1.35], [right(1.35), 1.35], landing);
  for (const [a, b] of [
    [-5.8, -3.1],
    [-1.18, 1.35]
  ])
    riser([right(a), a], [right(b), b], 22.7, landing);
  riser([right(-3.1), -3.1], [right(-1.18), -1.18], landing - .14, landing);
  slab([-6.92, 1.35], [right(1.35), 1.35], [-7.18, 8], [right(8), 8], yard);
  slab([-7.18, 8], [-.842, 8], [-7.26, 9.9], [-1.97, 9.9], yard);
  const apron = (a, b, c, d) => {
    const top = v => point(v, pad(v[1]));
    g.set('#454039',.96).quad(top(a), top(b), top(d), top(c));
    for (const [u, v] of [
      [a, c],
      [b, d]
    ])
      masonry(g).quad(point(u, 22.7), point(v, 22.7), top(v), top(u));
  };
  apron([-.842, 8], [right(8), 8], [-1.97, 9.9], [right(9.9), 9.9]);
  riser([-.842, 8], [-1.97, 9.9], pad(9.9), yard);
  riser([right(1.35), 1.35], [right(8), 8], 22.7, yard);
  apron([-1.97, 9.9], [right(9.9), 9.9], [-1.97, end], [right(end), end]);
  riser([-1.97, end], [right(end), end], 22.7, pad(end));
  // A 2:1 herringbone bond. Each 4-cell diagonal contains one
  // horizontal and one vertical brick. Cut the outside row to the curb.
  const tint = rng(928),
    grout = .0043;
  function paving(i, j, w, h) {
    const vertex = (u, v) => {
      const a = i * .103 + u,
        b = j * .103 + v;
      return [(a - b) * Math.SQRT1_2, 9.41 + (a + b) * Math.SQRT1_2];
    };
    let polygon = [vertex(grout, grout), vertex(grout, h - grout), vertex(w - grout, h - grout), vertex(w - grout, grout)];
    for (const inside of [
      ([x, z]) => z - 8.01,
      ([x, z]) => end - z - .01,
      ([x, z]) => right(z) - x - .01,
      ([x]) => x + 1.96,
      ([x, z]) => x + 1.96 - (9.9 - z) * .594
    ]) {
      const next = [];
      for (let k = 0; k < polygon.length; k++) {
        const a = polygon[k],
          b = polygon[(k + 1) % polygon.length],
          p = inside(a),
          q = inside(b);
        if (p >= 0) next.push(a);
        if (p * q < 0) next.push(a.map((v, m) => v + ((b[m] - v) * p) / (p - q)));
      }
      if (next.length < 3) return;
      polygon = next;
    }
    const top = polygon.map(([x, z]) => [x, pad(z) + .019, z]);
    g.set(['#895c51', '#725249', '#9c6f5c', '#925746', '#60453d'][Math.floor(tint() * 5)], .943);
    for (let k = 2; k < top.length; k++) g.tri(top[0], top[k - 1], top[k]);
  }
  for (let i = -35; i <= 35; i++)
    for (let j = -35; j <= 35; j++) {
      const phase = (i + j + 72) % 4;
      if (phase === 0) paving(i, j, .206, .103);
      if (phase === 2) paving(i, j, .103, .206);
    }
  for (let i = 0; i < 3; i++) {
    const z = 9.9 + i * .31,
      h = yard - .121 * (i + 1);
    slab([-7.26, z], [-1.97, z], [-7.26, z + .31], [-1.97, z + .31], h);
    riser([-7.26, z], [-7.26, z + .31], 22.7, h);
    // A dark line of bedding runs below each tread facing Central.
    const a = .34 * i,
      b = a + .34;
    const side = d => [
      [right(-3.1) + d, -3.1 + .49 * d],
      [right(-1.18) + d, -1.18 + .49 * d]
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
      g.set('#4c4039',.83).quad(
        point(polar(start,radius+.009),h-.028),point(polar(finish,radius+.009),h-.028),
        point(polar(finish,radius+.009),h+.001),point(polar(start,radius+.009),h+.001));
      const mid = h - .066;
      g.set('#aa9183', .97).quad(
        point(polar(start, radius + .006), mid),
        point(polar(finish, radius + .006), mid),
        point(polar(finish, radius + .006), mid + .008),
        point(polar(start, radius + .006), mid + .008)
      );
      for (let k = 0; k < 4; k++) {
        const u = start + (k * (finish - start)) / 4;
        g.set('#81736a', .96).bar(point(polar(u, radius + .007), h - .137), point(polar(u, radius + .007), h), .005, 4, 1, true);
      }
    }
  }
}

function furniture(g) {
  const posts = new Set();
  const railBase = z => (z < 0 ? landing : z > 10.5 ? 23.18 : yard);
  for (const [a, b] of rails)
    face(g, a, b, L => {
      const n = Math.ceil(L / 1.84),
        start = railBase(a[1]),
        end = railBase(b[1]);
      for (let i = 0; i <= n; i++) {
        if (i === 0 || i === n) {
          const key = (i === 0 ? a : b).join(',');
          if (posts.has(key)) continue;
          posts.add(key);
        }
        metal(g).box((i * L) / n, start + ((end - start) * i) / n + .27, 0, .036, 1.72, .049);
      }
      for (let j=0;j<n;j++) {
        const y=start+(end-start)*j/n;
        metal(g).box(L*j/n,y+.05,0,.095,.066,.095);
        g.cyl(L*j/n,y+1.14,0,.031,.048,8);
      }
      g.set('#d2d6d4', .35, .44, -.118);
      for (let i = 0; i < 5; i++) {
        const y = .222 + i * .212;
        const at = t => [L * t, start + (end - start) * t + y - .036 * Math.abs(Math.sin(t * pi * n)), 0];
        for (let j = 0; j < n * 4; j++) g.bar(at(j / (n * 4)), at((j + 1) / (n * 4)), .009, 6, 1, true);
      }
    });
  for (const z of [-3.1, -1.18]) {
    g.push(right(z), 0, z, 0, -Math.atan(.49));
    metal(g).box(1.09, 23.99, 0, .046, 1.49, .046);
    g.set('#afaca4', .4, .5).bar([-.43, 24.96, 0], [1.1, 24.68, 0], .028, 7);
    g.tor(1.1, 24.4, 0, .28, .026, 5, 20, 0, 0, -pi / 2, pi);
    g.pop();
  }
  for (const [x, z] of trees) {
    // Lower forks join the branching crown.
    g.set('#342e2c', .94, 0, 0, 3);
    g.bar([x, yard, z], [x - .09, 25.31, z + .1], .219, 9, .76, true);
    for (let j=0; j<17; j++) {
      const a=j*2*pi/17, dx=Math.cos(a), dz=Math.sin(a);
      g.set(j%2?'#4f4337':'#2b2928',.97).bar([x+dx*.37,yard+.04,z+dz*.37],
        [x+dx*.177,yard+.48,z+dz*.202],.061,5,.53,true);
    }
    g.set('#44392c', 1, 0, 0, 36).box(x, yard + .008, z, 1.34, .04, 1.018);
    for (const k of [-1, 1]) {
      masonry(g).box(x + k * .69, yard + .02, z, .093, .086, 1.191);
      g.box(x, yard + .02, z + k * .554, 1.28, .086, .092);
    }
    g.set('#5d662f');
    for (let j = 0; j < 18; j++) {
      const [u, v] = polar((j * pi) / 9, .56);
      g.tri(
        [x + u - .12, yard + .031, z + v],
        [x + u + .11, yard + .031, z + v],
        [x + u * 1.28, yard + .103 + .037 * (j % 3), z + v * 1.21]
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
    const at = t => [x * (1 - t), 27.06 - .62 * t - .47 * Math.sin(pi * t), z + (4.95 - z) * t];
    for (let i = 0; i < 10; i++) {
      metal(g).bar(at(i / 10), at((i + 1) / 10), .012, 4, 1, true);
      if (i % 2 === 1) g.set('#ffce80', .5, 0, -1.4).sph(...at(i / 10), .028, 6, 4, 1.3);
    }
  }
}

// Upper sash windows facing the patio. Build out from the existing
// blank party walls, keeping the glass behind the brick reveals.
function courtyardWalls(g) {
  const rand = rng(8376);
  const stone = () => g.set('#b5a690', .94, 0, -.027);
  const weather = (length, y0, top, col) => {
    g.set(col, .96, 0, -.036, 16).box(length / 2, (top + y0) / 2, .052, length, top - y0, .105);
    for (let j = 0; j < 842; j++) {
      const h = .074,
        y = y0 + .081 * Math.floor(((top - y0 - .081) * rand()) / .081);
      const x = .1 + rand() * (length - .39);
      g.set(['#473934', '#5f5046', '#413731', '#745247'][j % 4], .99, 0, -.016);
      g.quad([x, y, .115], [x + .19, y, .115], [x + .19, y + h, .115], [x, y + h, .115]);
    }
  };
  const sash = (x, y, w, h) => {
    for (const k of [-1, 1]) {
      g.set('#493a35').box(x + k * (w / 2 + .047), y, .186, .102, h + .137, .177);
      stone().box(x + k * (w / 2 - .032), y, .196, .053, h, .07);
      g.set(k < 0 ? '#77736b' : '#828e90', .2, .38, -.036).box(x, y + (k * h) / 4, .139, w, h / 2 - .017, .036);
    }
    stone()
      .box(x, y, .198, w, .068, .075)
      .box(x, y - h / 2, .216, w + .32, .097, .294);
    masonry(g).box(x, y + h / 2 + .06, .18, w + .22, .128, .193);
  };
  face(g, [-7.31, 10.83], [-6.325, -5.867], L => {
    weather(L, 23.26, 36.48, '#513c38');
    for (const x of [.12, 3.21, 11.37, L - .14]) {
      g.set('#533b34', .87, 0, -.041, 16).box(x, 29.88, .227, .27, 13.54, .289);
      stone().box(x, 36.65, .21, .43, .145, .47);
    }
    for (const x of [3.18, 11.34]) {
      masonry(g).box(x, 36.739, .04, 1.292, .466, .611);
      stone().box(x, 36.978, .04, 1.399, .082, .662);
    }
    for (const x of [4.95, 8.79, 13.13]) {
      sash(x, 34.43, 1.09, 1.63);
      if (x > 5) sash(x, 31.25, 1.08, 1.68);
    }
    for (const y of [32.74, 33.12, 35.89]) g.set('#443933', .87, 0, -.05, 16).box(L / 2, y, .178, L, .151, .154);
    // Tie anchors and a projecting course along the old painted wall.
    for (const y of [27.38,30.25,33.68]) for (const x of [1.72,6.34,11.77,15.52]) {
      metal(g).cyl(x,y,.125,.068,.045,8,1,pi/2);
      g.cyl(x,y,.155,.022,.04,6,1,pi/2);
    }
    g.set('#4a4138').box(2.34, 28.25, .274, .029, 7.81, .027);
    // Shallow roof over the side door.
    metal(g).box(14.65, 26.73, 1.41, 4.04, .139, 2.76).box(12.68, 26.62, 1.41, .084, .22, 2.77);
    for (let j=0; j<24; j++) {
      const x=12.74+j*.166;
      g.set('#4a4136',.87).box(x,26.637,1.43,.144,.035,2.747);
    }
    for (const x of [13.26, 15.47]) g.set('#ffdd8f', .6, 0, -.61).box(x, 26.63, 1.55, .49, .061, .14);
  });
  face(g, [-6.325, -5.867], [8.897, -5.932], L => {
    weather(L, 23.58, 33.91, '#624339');
    masonry(g).box(L / 2, 33.95, .106, L, .166, .38);
    sash(6.22, 31.58, 1.01, 1.87);
    g.set('#e1e2d8', .95, 0, -.042, 23).box(11.91, 30.51, .137, 4.24, 3.27, .046);
    metal(g).box(L - .26, 28.93, .243, .135, 10.21, .154);
    g.set('#263030', .3, .3, -.036).cyl(14.36,25.3,.173,.486,.101,32,1,pi/2);
    g.set('#bed98a',.35,.22,-.083).tor(14.36,25.3,.25,.404,.054,6,32,0);
    g.set('#82935e',.39,.2,-.09).cyl(14.36,25.17,.239,.225,.012,20,1,pi/2);
    stone().tor(14.36, 25.3, .241, .502, .071, 8, 40, 0);
    for (let j = 0; j < 4; j++) {
      const x = 12.33 + j * .47;
      metal(g).box(x, 24.32, .33, .059, .8, .06).box(x, 24.52, .32, .24, .27, .171);
      g.set('#989d90', .4, .3, -.09).cyl(x, 24.52, .443, .106, .047, 12, 1, pi / 2);
    }
  });
  // Upper trim on the cream-painted window arches above the shop.
  // The pink shop immediately north of the terrace.
  face(g, [8.9, -5.93], [16.35, -22.1], L => {
    const paint = () => g.set('#e383b6', .64, 0, -.038);
    paint().box(1.86, 27.63, .34, 2.81, .177, .48);
    for (const x of [1.21, 2.49]) {
      g.set('#232126', .17, .47).box(x, 25.42, .39, 1.22, 4.19, .16);
      paint().box(x, 23.963, .523, 1.173, .862, .133);
      for (const y of [24.49, 25.27, 25.97]) paint().box(x, y, .501, 1.21, .066, .12);
      for (const k of [-1, 1]) paint().box(x + k * .19, 27.027, .51, .044, .942, .118);
      for (const k of [-1, 1]) paint().box(x + .606 * k, 25.42, .557, .128, 4.22, .16);
      for (const y of [23.49, 26.54, 27.53]) paint().box(x, y, .55, 1.25, .114, .17);
      sash(x, 29.05, .98, 1.71);
      sash(x, 31.92, .98, 1.71);
      for (const y of [29.05, 31.92]) {
        for (const k of [-1, 1]) stone().box(x + k * .521, y, .493, .061, 1.774, .075);
        for (let j = -7; j <= 7; j++)
          masonry(g).box(x + j * .084, y + 1.029 - j * j * .002, .482, .079, .166, .113, 0, 0, -j * .029);
        g.set('#424243', .33, .29).box(x, y, .391, .985, 1.721, .056);
        for (const offset of [-.841, 0, .841]) stone().box(x, y + offset, .49, 1.041, .056, .083);
      }
    }
  });
}

// Fine winter branches are visible against both walls. Their placement
// and forks follow the two trunks in the December views.
function crown(g, x, z) {
  const r = rng(x < 0 ? 8379 : 8405);
  function limb(start, a, l, slope, rad, n) {
    const end = [start[0] + Math.cos(a) * l * 1.26, start[1] + slope * l, start[2] + Math.sin(a) * l * 1.24];
    g.set(n > 2 ? '#302b28' : '#272527', .94, 0, 0, 3).bar(start, end, rad, n > 3 ? 7 : 4, .63, true);
    if (n>1) {
      // Short side shoots interrupt the regular forks in silhouette.
      const p = start.map((v,i)=>v*.34+end[i]*.66);
      const q = [p[0]+l*.39*Math.sin(a),p[1]+l*.58,p[2]-l*.5*Math.cos(a)];
      g.bar(p,q,rad*.21,3,.48,true);
      g.bar(q,[q[0]+l*.18*Math.cos(a),q[1]+l*.37,q[2]+l*.13],rad*.101,3,.23,true);
    }
    if (!n) return;
    for (const k of [-1, 1])
      limb(
        end,
        a + k * (.16 + r() * .76),
        l * (.56 + r() * .29),
        Math.max(-.14, slope * .67 + r() * .76 - .16),
        rad * .59,
        n - 1
      );
  }
  for (let i = 0; i < 11; i++)
    limb(
      [x - .09, 25.04 + r() * .21, z + .1],
      (i * 2 * pi) / 11 + r() * .45,
      .59 + r() * .56,
      .67 + r() * 1.93,
      .054 + r() * .036,
      7
    );
}

function patioDetails(g) {
  const rand = rng(4401);
  // Narrow soldier courses, exposed mortar joints and herringbone work
  // on the lower pad. Leave the main walking path clear.
  for (let i = 0; i < 3; i++) {
    const z = 10.055 + i * .31,
      y = yard - .121 * (i + 1);
    for (let j = 0; j < 49; j++) {
      const x = -7.254 + (j + .5) * .1076;
      g.set(['#804c3c', '#995d45', '#714536', '#986452'][Math.floor(rand() * 4)], .96).box(x, y + .008, z, .102, .02, .297);
    }
  }
  for (const [x, z] of trees) {
    crown(g, x, z);
    for (let i = 0; i < 509; i++) {
      const a = rand() * pi * 2,
        r = .23 + rand() * .51,
        u = x + Math.sin(a) * r,
        v = z + Math.cos(a) * r;
      g.set(i % 3 ? '#737444' : '#ac9a55', .9);
      g.tri(
        [u - .023, yard + .031, v],
        [u + .023, yard + .031, v],
        [u + .19 * Math.sin(a), yard + .092 + rand() * .141, v + .19 * Math.cos(a)]
      );
    }
  }
  // Stackable chairs along both edges, nested at the same rake.
  for (const [x, z, k, n] of [
    [-6.46, 7.76, 1, 5],
    [-4.58, 5.91, 1, 4],
    [-4.67, 4.16, 1, 7],
    [3.57, 4.43, -1, 6]
  ]) {
    for (let i = 0; i < n; i++) {
      const u = x + k * i * .102,
        v = yard + i * .029;
      g.set('#805f46', .73, 0, -.061);
      g.box(u, v + .468, z, .483, .053, .52);
      for (let b=0;b<4;b++)
        g.box(u-k*(.21+.014*b),v+.654+b*.097,z,.041,.084,.483,0,0,k*.145);
      for (const j of [-1, 1]) {
        g.box(u, v + .63, z + j * .254, .455, .049, .049);
        for (const d of [-1, 1]) g.box(u + d * .202, v + .315, z + j * .235, .045, .643, .045, 0, 0, d * .059);
      }
    }
  }
  // Fluted street lamp just outside the Central guard rail.
  g.push(7.09, 23.14, 1.39);
  metal(g).lathe(
    [
      [.16, -.18],
      [.16, .11],
      [.111, .19],
      [.087, .83],
      [.052, .98],
      [.05, 4.49]
    ],
    14
  );
  const bend = t => [.17 * (1 - Math.cos(t)), 4.48 + .49 * Math.sin(t), -.44 * (1 - Math.cos(t))];
  for (let j = 0; j < 18; j++) g.bar(bend((j * pi) / 18), bend(((j + 1) * pi) / 18), .037, 6, 1, true);
  g.cyl(.34, 4.36, -.88, .077, .279, 9).cyl(.34, 4.19, -.88, .225, .138, 14, .37);
  g.set('#a39884', .3, .21, -.21).sph(.34, 3.99, -.88, .153, 10, 7, 1.21);
  for (const y of [3.91, 4.11]) metal(g).tor(.34, y, -.88, .182, .014, 5, 16);
  g.pop();
  // Tall fabric blade on the upper landing beside the shop.
  metal(g).bar([8.5, landing, -4.56], [8.37, 28.19, -4.56], .019, 6);
  for (let j = 0; j < 18; j++) {
    const flag = (t, k) => [
      8.48 - .11 * t + .081 * Math.sin(7 * t) + k * .18,
      24.28 + 3.93 * t,
      -4.56 + k * (.31 + .39 * Math.sin(2.5 * t))
    ];
    g.set('#f6f1ed', .9).quad(flag(j / 18, 0), flag(j / 18, 1), flag((j + 1) / 18, 1), flag((j + 1) / 18, 0));
  }
  // Curved motifs in the handrails on Central and at the Jackson corner.
  const curl = (u, y, z, a, r) => {
    const p = t => [u + r * Math.cos(t) * Math.cos(a), y + r * Math.sin(t), z + r * Math.cos(t) * Math.sin(a)];
    g.set('#d3cfc4', .35, .51, -.071);
    for (let j = 0; j < 26; j++) g.bar(p(-1.5 + j * .209), p(-1.5 + (j + 1) * .209), .018, 5, 1, true);
  };
  for (const z of [-3.1, -1.18]) {
    curl(right(z) + .62, 24.39, z + .32, Math.atan(.49), .48);
    curl(right(z) + .84, 24.95, z + .45, Math.atan(.49), .105);
  }
  // The outer Jackson post curls back over the rails into two loops.
  curl(1.12,24.327,10.836,0,.234);
  curl(1.13,24.589,10.844,0,.158);
  const silver = () => g.set('#cbcbca', .41, .34, -.026);
  const flute = t => [1.332 + .241 * Math.cos(t), 24.717 + .248 * Math.sin(t), 10.821];
  for (let i = 0; i < 18; i++) silver().bar(flute((i * pi) / 18), flute(((i + 1) * pi) / 18), .012, 6, 1, true);
  silver().bar(flute(pi), [1.091, 23.383, 10.82], .012, 6);
  for (const z of [1.87, 6.11, 8.61]) {
    curl(right(z), 24.187, z, -1.115, .345);
    curl(right(z), 24.719, z, -1.115, .125);
  }

  metal(g).box(-.33, 24.084, 10.842, .726, .14, .025);
  g.set('#e0d9c0').box(-.33, 24.084, 10.858, .704, .118, .014);
  // Door viewer, kick plate, small hardware and side wall sconce.
  metal(g).box(-3.78, 25.14, -1.802, .168, .49, .045).box(-3.44, 24.66, -1.789, .036, .212, .062);
  g.set('#b8ac97').box(-3.78, 23.992, -1.804, .995, .155, .021);
  g.set('#52504c').box(-4.21, 24.98, -1.76, .238, .417, .139);
  g.set('#f7df96', .6, 0, -.484).box(-4.21, 25.03, -1.673, .19, .241, .038);
}

export function jacksonCourt(add) {
  const g = new Geo();
  court(g);
  courtyardWalls(g);
  patioDetails(g);
  furniture(g);
  fixtures(g);
  entrance(g);
  canopy(g);
  const [x, z] = courtPoint(0, 0),
    mesh = add(g, x, 0, z, turn);
  mesh.name = 'jackson_round_court';
  mesh.material = patioMaterial();
  if (typeof document === 'undefined') return;
  function sign(label, width, height, x, y, z, angle, faded = false) {
    const mat = paintSign(
      1024,
      Math.round((1024 * height) / width),
      faded ? '#473833' : '#e0e0d7',
      p => {
        const h = Math.round((1024 * height) / width);
        p.fillStyle = faded ? '#e6d5b8' : '#191e20';
        p.font = 'bold ' + Math.floor(h * .76) + 'px ' + (faded ? 'serif' : 'sans-serif');
        p.fillText(label, 512, h * .54, 988);
        if (faded) {
          const rand = rng(542);
          p.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < 8000; i++) p.fillRect(rand() * 1024, rand() * h, rand() * 12, rand() * 7);
        }
      },
      .025
    );
    if (faded) mat.alphaTest = .5;
    const m = new T.Mesh(new T.PlaneGeometry(width, height), mat);
    m.position.set(x, y, z);
    m.rotation.y = angle;
    m.name = 'jackson_' + label;
    m.receiveShadow = true;
    mesh.add(m);
  }
  sign('DON’T JUMP THE FENCE', .69, .113, -.33, 24.084, 10.873, 0);
  shopDecor(mesh);
  const angle = Math.atan2(16.697, .985);
  for (const [label, u, y, w, h] of [
    ['BEST OUT', 13.42, 29.76, 3.46, .696],
    ['THE', 12.87, 29.024, 1.56, .638]
  ]) {
    sign(label, w, h, -7.31 + Math.cos(angle) * u + .158, y, 10.83 - Math.sin(angle) * u + .009, angle, true);
  }
}

export function jacksonCourtWalk() {
  const p = (x, z, y) => point(courtPoint(x, z), y);
  const decks = [];
  const walk = (a, b, w) => decks.push([...p(...a), ...p(...b), w]);
  walk([-4.615, 10.83, 23.14], [-4.615, 9.9, yard], 5.29);
  walk([-1.97, 10.36, pad(10.36) + .019], [right(10.36), 10.36, pad(10.36) + .019], .92);
  // Subdivide the taper so the path follows the rail along Central.
  for (let i = 0; i < 9; i++) {
    const z = 9.9 - (i + .5) * .95;
    const edge = i < 2 ? -1.97 + (9.9 - z) * .594 : right(z);
    walk([-6.87 - .04 * z, z, yard], [edge, z, yard], .95);
    if (i < 2) walk([edge, z, pad(z) + .019], [right(z), z, pad(z) + .019], .95);
  }
  walk([right(-2.14) + 1.02, -1.64, 23.56], [right(-2.14), -2.14, landing], 2.138);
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
  for (const z of [-3.1, -1.18]) walls.push(fence([right(z), z], [right(z) + 1.02, z + .5], 2.2));
  for (const [x, z] of [...trees, ...tableSites]) walls.push(fence([x - .71, z], [x + .71, z]));
  walls.push(fence([-5.84, 1.68], [-5.84, 4.96], 1.65));
  for (const x of [-3.81, 3.024]) walls.push(fence([x, 4.66], [x, 6.27], 1.56));
  const corner = i => polar((i - .5) * pane, wall / Math.cos(pane / 2));
  for (let i = 0; i < 24; i++) walls.push(fence(corner(i), corner(i + 1), 3.7));
  walls.push(fence([-6.34, -1.96], [-4.44, -1.96]));
  walls.push(fence([-4.44, -5], [-4.44, -1.96]), fence([-4.44, -1.96], [0, -1.96]));
  return [decks, walls];
}

// Keep the weathering in local coordinates so it stays on the same brick
// courses at every distance. The cone uses the measured section even at night.
function patioMaterial() {
  return propMat({
    side: T.DoubleSide,
    fade: true,
    color: `
  float y=vOb.y;
  float radius=length(vOb.xz);
  if(vM.w>15.5 && vM.w<16.5 && (vOb.x < -5.9 || vOb.z < -5.35)){
    vec2 uv=vec2(vOb.x-vOb.z,y);
    float stain=fbm(uv*vec2(.67,.28))*.67+vn(uv*3.2)*.21+vn(uv*13.)*.12;
    float band=smoothstep(31.6,33.1,y)*(1.-smoothstep(32.9,34.1,y));
    diffuseColor.rgb*=mix(.42,1.06,smoothstep(.32,.68,stain))*(1.-.29*band);
    float salt=smoothstep(.57,.78,stain)*(1.-smoothstep(24.,29.,y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.46,.39),salt*.29);
  }
  if(vM.w>15.5 && vM.w<16.5){
    float salt=vn(vec2(floor((vOb.x+vOb.z)*4.),floor(y*12.)));
    diffuseColor.rgb*=.71+.44*salt;
  }
  if(vM.w>2.5 && vM.w<3.5){
    vec2 grain=vec2(vOb.x+vOb.z,y);
    diffuseColor.rgb*=.46+1.03*vn(grain*vec2(53.,8.));
  }
  // Permanent shade below the skirt, under the side canopy and on the
  // low steps. Keep the open upper sheets lit from the sky.
  float inside=1.-smoothstep(4.7,6.1,radius);
  float shelter=(1.-smoothstep(-5.2,-3.3,vOb.x))*(1.-smoothstep(.5,3.2,vOb.z));
  if (y<26.46) diffuseColor.rgb*=1.-.68*max(inside,shelter)*(1.-uNight);
  if (y<24.1 && vOb.x>4.2 && abs(vOn.y)<.5) diffuseColor.rgb*=.49+.27*vn(vOb.zy*6.);
  if(y>26.49 && y<29.2 && radius<5.22)diffuseColor.rgb*=1.-.87*uNight;
  if(y<24.05 && vOn.y>.6){
    float wet=fbm(vOb.xz*.78);
    diffuseColor.rgb*=mix(.71,1.14,wet)*(1.-.64*uNight);
    gRo=mix(.45,.96,wet);
  }
 `,
    emis: `
  if(vM.z<0.)totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*8.);
  vec3 offset=vOb-vec3(-.223,25.55,3.3);
  float neon=exp(-1.9*length(offset*vec3(.81,.64,1.)));
  float violet=exp(-1.14*length(offset.xz*vec2(.82,.52)));
  vec3 door=vOb-vec3(-5.026,26.13,-1.574);
  vec3 port=vOb-vec3(7.96,25.3,-5.72);
  float lamp=exp(-length(door)*1.53)+exp(-length(port)*1.94);
  float soffit=smoothstep(26.23,26.43,y)*(1.-smoothstep(26.47,26.5,y));
  float pool=exp(-.81*length(vOb-vec3(-5.3,25.12,3.75)));
  float wallLight=exp(-.48*length((vOb-vec3(1.55,30.5,-5.56))*vec3(.81,1.,1.6)));
  totalEmissiveRadiance+=uNight*uNight*(
    diffuseColor.rgb*vec3(1.,.72,.36)*(wallLight*1.65+pool*2.65+lamp*2.45)
    +vec3(.092,.018,.58)*soffit*exp(-.95*abs(vOb.x))*smoothstep(3.,4.,vOb.z)
    +vec3(.32,.068,.37)*exp(-2.04*length(vOb-vec3(-.26,24.,4.27))));
  totalEmissiveRadiance+=uNight*uNight*(vec3(.081,.018,.77)*(neon*.39+violet*.099)+vec3(1.,.64,.28)*lamp*.137);
  if(vM.x<.27 && abs(vOn.y)<.1){
    vec2 pane=vec2(atan(vOb.x,vOb.z)*19.,vOb.y*1.12);
    float reflection=vn(pane*vec2(1.6,.82))*.53+vn(pane*vec2(7.,5.))*.47;
    totalEmissiveRadiance+=vec3(.6,.68,.69)*smoothstep(.49,.81,reflection)*(.079-.057*uNight);
  }
 `
  });
}

function fixtures(g) {
  // Chain along the service passage, tubular storage rack and wiring.
  for (const z of [1.68, 3.32, 4.96]) {
    metal(g).cyl(-5.84, yard + .41, z, .029, .861, 9);
    g.sph(-5.84, yard + .85, z, .047, 7, 4);
    if (z > 4) continue;
    for (let j = 0; j < 48; j++) {
      const t = j / 48;
      g.set('#777269', .46, .37, -.056).tor(
        -5.84,
        yard + .812 - .16 * Math.sin(t * pi),
        z + 1.64 * t,
        .021,
        .005,
        3,
        7,
        j % 2 ? pi / 2 : 0,
        pi / 2
      );
    }
  }
  for (const k of [-1, 1]) metal(g).box(-3.01 + k * .306, 24.61, -1.448, .029, 1.36, .034);
  for (let j = 0; j < 9; j++) g.box(-3.01, 24.06 + .138 * j, -1.444, .61, .021, .031);
  for (let j = 0; j < 4; j++) {
    const u = 6.05 + .47 * j;
    metal(g).bar([u, 24.472, -5.374], [u, 23.962, -5.374], .032, 6);
    g.bar([u, 23.962, -5.374], [u + .114, 23.962, -5.374], .034, 6);
    g.cyl(u + .114, 24.05, -5.374, .052, .19, 8);
  }
  // Pendant string from the masonry hook to the underside of the rim.
  // Each socket hangs vertically even where the cable rises steeply.
  for (const k of [-1,1]) {
    const at = t => [k*(6.11-5.79*t),27.93-1.58*t-.72*Math.sin(t*pi),4.09+.99*t];
    for (let j=0;j<36;j++) {
      metal(g).bar(at(j/36),at((j+1)/36),.009,4,1,true);
      if (j%4) continue;
      const [x,y,z]=at(j/36);
      metal(g).cyl(x,y-.039,z,.022,.079,6);
      g.set('#ffe5ad',.4,0,-2.08).sph(x,y-.092,z,.038,8,5,1.38);
    }
  }
  // Receiver above the curved entrance and the hanging chain at the tables.
  g.set('#9e988c',.64,0,-.086).box(-.996,26.244,3.247,.333,.246,.106);
  g.set('#484642',.69).tor(-.996,26.244,3.311,.081,.012,5,12,0);
  g.cyl(-.996,26.244,3.308,.047,.022,10,1,pi/2);
  // The second light run crosses the open seating, in front of the eave.
  for (const side of [-1, 1]) {
    const at = t => [side * (5.93 - 5.36 * t), 27.11 - .79 * t - .51 * Math.sin(t * pi), 1.34 + 3.45 * t];
    for (let i = 0; i < 27; i++) {
      metal(g).bar(at(i / 27), at((i + 1) / 27), .007, 4, 1, true);
      if (i % 3 === 0) g.set('#ffda95', .51, 0, -1.19).sph(...at(i / 27), .028, 6, 4, 1.19);
    }
  }
  // Low storage trolley with tubular sides and a pair of casters.
  for (const x of [-3.969,-3.184]) {
    for (let j=0;j<3;j++) {
      const y=24.593+j*.331;
      metal(g).bar([x,y,-1.39],[x,y,-.73],.019,6);
    }
    g.set('#817b68',.51,.4,-.07).bar([x,24.124,-.73],[x,25.238,-.73],.022,8);
    g.cyl(x,24.033,-.73,.081,.038,10,1,0,0,pi/2);
  }
  for (const y of [24.18,24.59,24.92,25.26]) metal(g).box(-3.577,y,-.733,.817,.032,.044);
  // The planter along the guard and the stacked chairs sit on the yard.
  for (const x of [-3.81, 3.024]) {
    for (let j = 0; j < 2; j++) {
      const z = 5.041 + j * .83;
      metal(g).box(x, 23.595, z, .586, .044, .416).box(x, 23.931, z, .077, .697, .075);
      for (const k of [-1,1]) g.box(x+k*.29,23.579,z,.071,.058,.682);
      g.set('#76604b', .76).box(x, 24.301, z, .73, .049, .796);
    }
  }
  const spiral = t => [7.09 + .067 * Math.cos(t * 56.55), 23.46 + t * 4.04, 1.39 + .067 * Math.sin(t * 56.55)];
  for (let i = 0; i < 144; i++) g.set('#d8d4c9', .72, .22, -.041).bar(spiral(i / 144), spiral((i + 1) / 144), .009, 4, 1, true);
  for (const h of [2.85, 3.04]) {
    g.set('#893738', .48).box(7.139, 23.14 + h, 1.473, .246, .153, .031, 0, -.535);
    g.set('#f0ede4').box(7.125, 23.14 + h, 1.495, .19, .029, .024, 0, -.535);
  }
}

// Two painted holiday windows and the tall feather flag photographed
// across Central. Only the legible words are set on the glass.
function shopDecor(mesh) {
  const glass = paintSign(
    512,
    768,
    '#20212a',
    p => {
      p.clearRect(0, 0, 512, 768);
      for (let j = 0; j < 8; j++) {
        p.save();
        p.translate(256, 382);
        p.rotate((Math.PI * j) / 4);
        p.fillStyle = '#b8495e';
        p.fillRect(-14, 122, 28, 261);
        for (let i = 0; i < 6; i++) {
          p.fillStyle = '#f6e3d8';
          p.fillRect(-14, 128 + i * 47, 28, 22);
        }
        p.restore();
      }
      p.fillStyle = '#fff8df';
      p.font = 'bold 69px serif';
      p.fillText('CANNOLI', 256, 238, 469);
      for (let i = 0; i < 20; i++) {
        p.fillStyle = i % 2 ? '#78a86a' : '#276044';
        p.beginPath();
        p.ellipse(257 + 181 * Math.sin(i * .314), 397 + 116 * Math.cos(i * .314), 39, 14, i * .314, 0, 7);
        p.fill();
      }
      p.fillStyle = '#d6586a';
      p.fillRect(178, 458, 155, 38);
    },
    .13
  );
  glass.alphaTest = .47;
  const angle = Math.atan2(16.17, 7.45);
  for (const x of [1.21, 2.49]) {
    const m = new T.Mesh(new T.PlaneGeometry(1.078, 1.987), glass);
    m.name = 'central_holiday_window';
    m.position.set(8.9 + x * Math.cos(angle) + .522 * Math.sin(angle), 25.47, -5.93 - x * Math.sin(angle) + .522 * Math.cos(angle));
    m.rotation.y = angle;
    mesh.add(m);
  }
  const ink = paintSign(
    192,
    1024,
    '#f8efe7',
    p => {
      p.clearRect(0, 0, 192, 1024);
      p.font = 'bold 139px sans-serif';
      for (const [i, c] of Array.from('GELATO').entries()) {
        p.fillStyle = '#358887';
        p.fillText(c, 98, 126 + i * 135);
        p.fillStyle = '#ce4772';
        p.fillText(c, 92, 122 + i * 135);
      }
      for (let i = 0; i < 4; i++) {
        p.fillStyle = ['#f1c96a', '#f49257', '#c08b40', '#994f29'][i];
        p.beginPath();
        p.arc(91, 863 + i * 29, 62 - i * 12, 0, 7);
        p.fill();
      }
    },
    .09
  );
  ink.alphaTest = .46;
  ink.side = T.DoubleSide;
  const geo = new T.PlaneGeometry(1, 1, 1, 18),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + .5,
      k = .5 - pos.getX(i);
    pos.setXYZ(
      i,
      8.504 - .11 * t + .081 * Math.sin(7 * t) + k * .18,
      24.28 + 3.93 * t,
      -4.56 + k * (.31 + .39 * Math.sin(2.5 * t))
    );
  }
  geo.computeVertexNormals();
  const blade = new T.Mesh(geo, ink);
  blade.name = 'central_gelato';
  mesh.add(blade);
}
