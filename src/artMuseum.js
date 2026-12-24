// Knoxville Museum of Art. Local u runs from World's Fair Park Drive down to
// the tracks, v south towards the Candy Factory. Elevations are map metres.
import * as T from 'three';
import { lit } from './crossover.js';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';

const X = -426.978, Z = 15.077, TURN = .417;
const at = (u, v) => [X + u * Math.cos(TURN) + v * Math.sin(TURN), Z - u * Math.sin(TURN) + v * Math.cos(TURN)];
const east = v => 16.57 - .081 * v; // the six windows face the railway, not quite parallel to the street
const plaza = u => 27.53 + (u + 15.8) * .016;
const sides = [-1, 1], stone = '#9c969b', metal = '#b8b9b6', roof = '#cfcdca';
const west = -15.81, corner = 17.05, inset = 5.2, railEnd = 61;
const bollards = [-4.5, -2.7, -.9, .9, 2.7, 4.5];

export function artMuseumWalk() {
  const decks = [], fences = [];
  const wall = (u, v, a, b, y, h) => fences.push([...at(u, v), ...at(a, b), y, h]);
  const walk = (u, v, a, b, y, h, w) => {
    const [x, z] = at(u, v), [x1, z1] = at(a, b);
    decks.push([x, y, z, x1, h, z1, w]);
  };
  walk(-28.92, 0, west, 0, plaza(-28.92), plaza(west), 37.8);
  walk(west, 0, -12.75, 0, plaza(west), plaza(-12.75), inset * 2);
  wall(west, -1.95, west, 1.95, 27.2, 3);
  for (const v of bollards) wall(-28.6, v - .2, -28.6, v + .2, 27.2, .68);
  // The terrace isn't an opening at ground level. Two roll-up doors
  // underneath it face the tracks, between the two retaining walls.
  wall(east(-corner), -corner, east(corner), corner, 16.5, 15.1);
  for (const s of sides) {
    wall(west, 1.95 * s, -12.75, 1.95 * s, 27.1, 3);
    wall(-28.92, 18.9 * s, 4.52, 18.9 * s, 22.8, 5.8);
    wall(-23.8, 5.35 * s, -18.2, 5.35 * s, 27.2, .88);
    const a = s * corner, b = s * railEnd;
    walk(east(a) - 2.25, a, east(b) - 2.25, b, 23.46, 23.46, 4.5);
    wall(east(a), a, east(b), b, 16, 8.4);
    wall(east(b), b, east(b) - 4.5, b, 16, 8.4);
  }
  return [decks, fences];
}

function panel(G, x, y, z, w, h) {
  const a = x - w / 2, b = x + w / 2, l = y - h / 2, t = y + h / 2;
  G.quad([a, l, z], [b, l, z], [b, t, z], [a, t, z]);
}

// Face a wall along the line between its outer corners. In its frame
// positive z is across the pavement and x runs to the viewer's right.
function wall(G, a, b, c, d) {
  G.push((a + c) / 2, 0, (b + d) / 2, 0, Math.atan2(b - d, c - a));
  return Math.hypot(c - a, d - b);
}

function marble(G, w, bottom, top, cols, rows) {
  const palette = ['#9d989e', '#a5a0a2', '#a99d97', '#a6a1a7', '#a3a1a2', '#9e999c', '#a0979b', '#a19a99'];
  const r = rng(347 * cols + top * 167), h = (top - bottom) / rows, d = w / cols;
  // Butt the faces against their grout. A recessed backing behind the
  // joints flickers as the camera crosses the park.
  for (let j = 0; j < rows; j++) {
    const y = bottom + j * h;
    G.set('#766e70');
    panel(G, 0, y + .026, 0, w, .052);
    for (let i = 0; i < cols; i++) {
      const x = i * d - w / 2;
      G.set('#766e70');
      panel(G, x + .027, y + (h + .052) / 2, 0, .054, h - .052);
      // The pink Tennessee marble slabs are half as tall as they are wide.
      for (const k of [.25, .75]) {
        G.set(palette[Math.floor(r() * palette.length)], .67, 0, 0, 5);
        panel(G, x + (d + .054) / 2, y + .052 + (h - .052) * k, 0, d - .054, (h - .052) / 2);
      }
    }
  }
}

function glass(G, x, w, lo, hi, cols, rows, front = false) {
  const h = hi - lo;
  G.set('#292c2b');
  panel(G, x, (lo + hi) / 2, .054, w, h);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    G.set(front ? ['#161f24', '#203043', '#314d65'][j] : ['#252728', '#332e2e', '#393432'][j], .17, .31, front ? -.074 : -.026);
    panel(G, x + ((i + .5) / cols - .5) * w, lo + (j + .5) * h / rows, .078, w / cols - .04, h / rows - .04);
  }
  G.set(metal, .36, .35);
  for (let i = 0; i <= cols; i++) G.box(x + (i / cols - .5) * w, (lo + hi) / 2, .11, .066, h, .12);
  for (let j = 0; j <= rows; j++) G.box(x, lo + j * h / rows, .123, w + .06, .074, .14);
}

function coping(G, w) {
  G.set('#c3bebe').box(0, 37.74, -.18, w, .94, .32);
  G.set(roof, .44, .24).box(0, 38.23, -.15, w + .07, .1, .43);
}

function westFront(G) {
  for (const s of sides) {
    const v = s * (corner + inset) / 2, w = corner - inset;
    G.push(west, 0, v, 0, -Math.PI / 2);
    G.set('#998e89');
    panel(G, 0, 25.19, 0, w, 4.48);
    marble(G, w, 27.43, 38.21, 8, 8);
    coping(G, w);
    G.set('#918d89', .36, .5).box(s * .12, 33.05, .09, 7.47, 5.59, .13);
    G.pop();
    const d = wall(G, s > 0 ? -12.75 : west, s * inset, s > 0 ? west : -12.75, s * inset);
    marble(G, d, 27.42, 38.21, 2, 8);
    coping(G, d);
    G.pop();
    G.set(metal, .34, .44).cyl(-14.56, 39.35, s * 17.16, .041, 8.8, 7, .66)
      .sph(-14.56, 43.75, s * 17.16, .061, 6, 4);
    for (const y of [35.87, 37.34]) G.box(-14.56, y, s * 17.1, .082, .12, .22);
  }
  // The wall continues behind the two skins of the marble wings.
  // Leave the returns exposed and close the joints from the inside.
  G.set('#827c77').box(-12.55, 32.8, 0, .26, 10.72, 33.92);
  G.push(-12.75, 0, 0, 0, -Math.PI / 2);
  marble(G, 10.4, 27.44, 38.21, 7, 8);
  coping(G, 10.4);
  glass(G, 0, 8.29, 30.23, 36.37, 4, 3, true);
  G.pop();

  // A projecting marble vestibule, square lanterns and two glass leaves
  // between fixed sidelights. The lintel carries the museum's name.
  G.push(west, 0, 0, 0, -Math.PI / 2);
  G.set(stone, .65, 0, 0, 5).box(0, 29.965, -1.53, 2.78, .53, 3.06);
  G.set('#222523', .17, .29, -.24).box(0, 28.585, -.24, 2.8, 2.23, .17);
  for (const s of sides) {
    G.set(stone, .57, 0, 0, 5).box(1.67 * s, 28.85, -1.54, .56, 2.76, 3.08);
    G.set('#756b66').box(1.67 * s, 28.88, -.005, .55, .022, .047);
    G.set('#746e65', .5, .42).box(1.67 * s, 29.8, .047, .34, .37, .092)
      .set('#e1d9be', .4, .1, -.52).box(1.67 * s, 29.8, .117, .234, .24, .086);
    G.set(metal, .32, .46).box(s * 1.02, 28.62, -.112, .034, 2.13, .04)
      .box(s * .51, 28.61, -.069, .86, .036, .046).box(s * .11, 28.76, -.07, .038, .31, .048);
  }
  G.set(metal, .31, .45).box(0, 28.61, -.109, .032, 2.21, .055).box(0, 27.65, -.09, 2.77, .22, .06);
  G.pop();
}

function galleries(G) {
  for (const s of sides) {
    const v = s * corner, a = east(v), w = wall(G, s > 0 ? west : a, v, s > 0 ? a : west, v);
    G.set('#a89c95', .77, 0, 0, 15);
    panel(G, 0, 19.39, 0, w, 7.74);
    marble(G, w, 23.26, 38.21, 23, 11);
    coping(G, w);
    glass(G, s * (8.34 - (a + west) / 2), 7.53, 23.49, 30.27, 4, 3);
    G.pop();
    // The long stepped stone enclosures of the side stairs drop 69 cm
    // per bay. The last returns in the survey are level at 26.25.
    for (let i = 0; i < 14; i++) {
      const start = i ? -14 + (i - 1) * 1.37 : west, end = i === 13 ? 4.59 : -14 + i * 1.37;
      const u = (start + end) / 2, y = 35.18 - i * .688;
      G.set(stone, .64, 0, 0, 5).box(u, (y + 22.96) / 2, s * 17.96, end - start - .004, y - 23.12, 1.9);
      G.set(roof).box(u, y - .04, s * 17.96, end - start - .006, .08, 1.96);
    }
    G.set('#4f4441').box(-15.84, 28.83, s * 18, .066, 2.69, 1.22).box(4.61, 24.78, s * 18, .1, 2.68, 1.22);
    G.set(stone).box(-15.91, 29, s * 18.68, .24, 3.06, .25);
  }
}

function rooftop(G) {
  // Parapet at 38.28, white membrane at 37.34. The gap on the park
  // side is a terrace a full storey down.
  G.set(roof, .84);
  for (const s of sides) {
    const a = s > 0 ? inset : -corner, b = s > 0 ? corner : -inset;
    G.quad([west, 37.34, b], [east(b), 37.34, b], [east(a), 37.34, a], [west, 37.34, a]);
    for (const v of [8.52, 14.06]) {
      // Two rows of low rooftop monitors along each gallery.
      G.set('#bfbeba').box(0, 37.64, s * v, 26, .59, 1.14);
      G.set(roof).box(0, 37.96, s * v, 26.06, .11, 1.21);
    }
  }
  G.set(roof).box(-2.275, 37.21, 0, 20.95, .26, 10.4);
  G.set('#c6c5c2').box(-1.72, 38.56, 0, 13.12, 2.48, 6.1);
  for (const s of sides) {
    G.set(roof).box(-1.72, 40, s * 3, 13.14, .54, .16).box(-1.72 + s * 6.49, 40.01, 0, .18, .54, 5.91);
    // Pair of dark rooftop plant cabinets behind the screen.
    const u = -1.72 + 2.44 * s;
    G.roofUnit(() => {
      G.set('#595a5b', .65, .2, 0, 5).box(u, 40.16, 0, 4.37, .78, 2.4);
      for (let j = 0; j < 4; j++) G.set('#373b3f').box(u, 40 + j * .14, 1.21, 4.06, .057, .07);
    });
  }
}

function parkSide(G) {
  // The backs of the two upper galleries enclose a lower outdoor terrace.
  for (const s of sides) {
    const a = s > 0 ? corner : -inset, b = s > 0 ? inset : -corner;
    const w = wall(G, east(a), a, east(b), b);
    marble(G, w, 31.62, 38.21, 8, 5);
    coping(G, w);
    G.pop();
    const u = east(s * inset), d = wall(G, s > 0 ? u : 8.2, s * inset, s > 0 ? 8.2 : u, s * inset);
    marble(G, d, 31.62, 38.21, 6, 5);
    coping(G, d);
    G.pop();
  }
  G.push(8.2, 0, 0, 0, Math.PI / 2);
  marble(G, 2 * inset, 31.6, 38.21, 7, 5);
  coping(G, 2 * inset);
  glass(G, 0, 8.25, 31.6, 36.52, 4, 2);
  G.pop();
  G.set('#917871', .86, 0, 0, 5).quad([8.2, 31.62, inset], [east(inset), 31.62, inset],
    [east(-inset), 31.62, -inset], [8.2, 31.62, -inset]);
  for (const v of [-2.35, 2.35]) {
    G.set('#514b48', .49, .34).cyl(12, 33.03, v, .032, 2.82, 6).cyl(12, 32.37, v, .8, .052, 10);
    G.set('#245ea2', .83, 0, 0, 14).cyl(12, 34.22, v, 1.94, .32, 6, .1);
    for (const dx of sides) for (const dz of sides) {
      G.set('#4b4441').box(12 + dx * .74, 31.84, v + dz * .74, .34, .44, .34)
        .box(12 + dx * .74, 32.2, v + dz * .93, .39, .37, .06);
    }
  }
  G.set('#464342', .42, .41);
  for (const h of [31.74, 32.65]) G.bar([east(inset), h, inset], [east(-inset), h, -inset], .048, 5);
  for (let j = -5; j <= 5; j++) G.box(east(j), 32.12, j, .042, 1.04, .047);
  G.set('#928a87').box(12.66, 36.11, -5.11, 6.63, 3.53, .1);

  const width = wall(G, east(corner), corner, east(-corner), -corner);
  marble(G, width, 16.82, 31.62, 24, 11);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 5.535;
    glass(G, x, 4.70, 23.49, 30.27, 2, 3);
    if (i < 2 || i > 3) {
      G.set('#323237', .45, .23);
      panel(G, x, 21.43, .059, 2.78, .89);
      for (let j = -3; j <= 3; j++) {
        G.set('#636264', .55, .21);
        panel(G, x, 21.43 + j * .12, .086, 2.77, .05);
      }
    }
  }
  // Pair of service bays and their concrete wing walls at track level.
  for (const s of sides) {
    G.set('#504b4d').box(s * 1.99, 19.76, .034, 3.61, 4.88, .065);
    for (let i = 0; i < 23; i++) {
      G.set('#909093', .63, .13, 0, 5);
      panel(G, s * 1.99, 22.04 - i * .202, .091, 3.42, .189);
    }
    G.set('#938c83', .9, 0, 0, 15);
    for (const k of sides) {
      const x = s * 5.38 + k * .105;
      G.tri([x, 17.36, 0], [x, 20.33, 0], [x, 17.36, 5.02]);
    }
    G.box(s * 5.38, 18.85, 2.51, .21, .09, 5.84, .534);
    G.set(metal).box(s * 4.48, 20.84, .2, .27, .29, .43);
  }
  G.pop();
}

// The open steel frames have a measured pitch of 2.73 m. Posts occur
// every third frame, also supporting the railing on top of the wall.
function gardens(G) {
  for (const s of sides) {
    const w = wall(G, east(s * corner), s * corner, east(s * railEnd), s * railEnd);
    G.set('#aea9a6', .89, 0, 0, 15).box(0, 19.44, 2.25 * s, w, 8.04, 4.5);
    G.set('#565450', .58, .33).box(0, 23.5, s * .15, w, .12, .37);
    for (let i = 0; i < 3; i++) G.box(0, 23.69 + .39 * i, .14 * s, w, .042, .055);
    for (let i = 0; i < 68; i++) G.box((i / 68 - .5) * w, 23.99, .14 * s, .041, .99, .041);
    G.set('#c0c0bd', .48, .29);
    for (const t of [-1.89, -1.54, 1.91, 2.26]) G.box(0, 26.43, s * t, w, .41, .112);
    for (let i = 0; i <= 16; i++) {
      const x = (i / 16 - .5) * (w - .58);
      for (const dx of [-.16, .16]) G.box(x + dx, 26.46, .18 * s, .13, .32, 3.97);
      if ((16 - i) % 3 === 0 || i === 0) G.box(x, 24.83, .17 * s, .89, 2.95, .36);
    }
    G.pop();
  }
}

function forecourt(G) {
  // The street slopes slightly up to the entrance. The stone pavement
  // spans a cut between the two lower gardens.
  const paving = (a, b, v) => {
    const strip = (lo, hi, n, colors) => {
      for (let j = 0; j < n; j++) {
        const z = lo + j * (hi - lo) / n, t = lo + (j + 1) * (hi - lo) / n;
        for (let x = a; x < b; x += 1.38) {
          const u = Math.min(b, x + 1.38);
          G.set(colors[Math.floor(r() * colors.length)], .86, 0, 0, 5);
          G.quad([x, plaza(x), t], [u, plaza(u), t], [u, plaza(u), z], [x, plaza(x), z]);
        }
      }
    };
    const reds = ['#867479', '#847376', '#807076', '#8a767a'];
    const n = Math.ceil((v - 4.68) / 1.38);
    strip(-v, -4.68, n, reds);
    strip(4.68, v, n, reds);
    strip(-4.68, 4.68, 7, ['#aaa6a5', '#b5b1b0', '#aca9aa']);
  };
  const r = rng(523);
  paving(-28.92, west, 18.9);
  paving(west, -12.75, inset);
  for (const v of bollards) {
    G.set(stone, .58, 0, 0, 5).box(-28.6, 27.56, v, .52, .58, .52);
    G.set('#655f59').box(-28.6, 27.62, v, .531, .019, .529);
    for (const s of sides) G.set('#695e53').box(-28.6, 27.58, v + s * .263, .22, .23, .014)
      .set('#ddd3bc', .4, .19, -.44).box(-28.6, 27.58, v + s * .28, .146, .174, .026);
  }
  for (const s of sides) {
    G.set('#a39b95', .83, 0, 0, 15).box(-22.36, 25.15, s * 18.73, 13.14, 4.3, .34);
    G.box(-28.72, 25.14, s * 14.52, .38, 4.33, 8.47);
    G.quad([-28.92, 27.25, s * 18.9], [west, 27.25, s * 18.9],
      [west, plaza(west), s * 18.9], [-28.92, plaza(-28.92), s * 18.9]);
    G.set(metal, .44, .32).bar([-28.92, 28.37, s * 18.8], [west, 28.58, s * 18.8], .035, 6);
    for (let j = 0; j <= 36; j++) {
      const u = -28.92 + j * .364;
      G.box(u, plaza(u) + .46, s * 18.8, .031, 1.19, .031);
    }
    // October 2025 aerial: the clipped hedges visible in the older
    // entrance photographs are gone. Two narrow planted beds remain.
    G.set('#958f86').box(-21, 27.56, s * 5.35, 5.76, .47, 1.54);
    G.set('#584431').box(-21, 27.8, s * 5.35, 5.56, .036, 1.33);
    for (let j = 0; j < 24; j++) {
      const u = -23.44 + j % 12 * .44, v = s * (5.06 + Math.floor(j / 12) * .58);
      const h = 27.96 + .28 * r();
      G.set('#534230', .91, 0, 0, 14).sph(u, h - .11, v, .29, 5, 3, .79);
      for (let k = 0; k < 24; k++) {
        const a = 2.4 * k, dx = Math.cos(a), dz = Math.sin(a), l = .15 + .25 * r();
        G.set(k % 3 ? r() > .5 ? '#62552b' : '#4d512a' : '#6e3934');
        G.tri([u - .14 * dz, h - .19, v + .14 * dx], [u + dx * l, h + .24 * r(), v + dz * l],
          [u + .14 * dz, h - .19, v - .14 * dx]);
      }
    }
  }
}

// The April 2019 banners are temporary. Use original abstract colour blocks
// for the four exhibition panels and draw their identifying type separately.
function banners(p, south) {
  const colors = south ? ['#544e55', '#453f45', '#363235', '#cfccd0'] : ['#a65352', '#494453', '#524e54', '#c5b6a6'];
  const titles = south ? ['Higher Ground', 'CYCLE OF LIFE', 'currents', 'KNOXVILLE'] :
    ['EAST TENNESSEE REGIONAL STUDENT ART EXHIBITION', 'LURE OF THE OBJECT', 'DESIGN BY TIME', 'WHISTLER & COMPANY'];
  const h = south ? 270 : 244, r = rng(south ? 91 : 328);
  for (let j = 0; j < 4; j++) {
    const x = j % 2 * 368, y = Math.floor(j / 2) * h, pale = j === 3;
    p.fillStyle = colors[j]; p.fillRect(x, y, 366, h - 2);
    if (!south || !pale) {
      p.save(); p.beginPath(); p.rect(x, y, 366, h - 51); p.clip();
      for (let k = 0; k < 28; k++) {
        p.fillStyle = !south && j < 2 ? ['#3a4156', '#922f4c', '#c59b40', '#237372', '#bbb5a8'][k % 5] :
          ['#27262a', '#413f44', '#75727a', '#a0989f', '#bebbb6'][k % 5];
        p.globalAlpha = .76;
        p.beginPath();
        p.ellipse(x + 366 * r(), y + h * r(), 16 + 92 * r(), 3 + 26 * r(), 1.6 * r(), 0, Math.PI * 2);
        p.fill();
      }
      p.restore();
    }
    p.fillStyle = pale ? '#42414b' : '#ebe4da';
    p.font = south ? '26px Georgia, serif' : 'bold 18px Arial, sans-serif';
    p.fillText(titles[j], x + 183, y + (south && pale ? 99 : h - 27), 342);
    if (south && pale) p.fillText('MUSEUM OF ART', x + 183, y + 137);
  }
  if (!south) {
    p.fillStyle = '#494453'; p.font = '19px Arial, sans-serif'; p.letterSpacing = '3px';
    p.fillText('KNOXVILLE MUSEUM OF ART', 192, 515);
    p.fillStyle = '#94353c'; p.font = 'bold 16px Arial, sans-serif'; p.fillText('FREE ADMISSION', 614, 515);
  }
}

function lettering(mesh) {
  const face = (name, mat, u, y, v, w, h, angle = -Math.PI / 2) => {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    sign.name = name; sign.position.set(u, y, v); sign.rotation.y = angle;
    sign.receiveShadow = true;
    mesh.add(sign);
  };
  const name = paintSign(768, 144, stone, p => {
    p.fillStyle = '#675852'; p.font = '44px Georgia, serif'; p.letterSpacing = '2px';
    p.fillText('KNOXVILLE MUSEUM OF ART', 384, 73, 726);
  }, .07);
  face('museum_lintel', name, west - .026, 29.965, 0, 2.73, .5);
  for (const s of sides) {
    const banner = paintSign(736, 540, '#d3d0cd', p => banners(p, s > 0), .035);
    face(s > 0 ? 'museum_collection_banner' : 'museum_exhibition_banner',
      banner, west - .183, 33.05, s * ((corner + inset) / 2 + .12), 7.33, 5.44);
  }
  const terrace = paintSign(560, 298, '#453e56', p => {
    p.fillStyle = '#a64e71'; p.fillRect(0, 148, 560, 150);
    p.fillStyle = '#665264'; p.fillRect(0, 0, 160, 298);
    p.fillStyle = '#e5e0dc'; p.font = '32px Arial, sans-serif'; p.letterSpacing = '3px';
    p.fillText('KNOXVILLE', 360, 51); p.fillText('MUSEUM OF ART', 360, 96);
    p.font = 'bold 45px Arial, sans-serif';
    p.fillText('FREE', 360, 192); p.fillText('ADMISSION', 360, 252);
  }, .04);
  face('museum_terrace_banner', terrace, 12.66, 36.11, -5.03, 6.55, 3.47, 0);
}

export function artMuseum(W, add) {
  const G = new Geo();
  westFront(G);
  galleries(G);
  parkSide(G);
  rooftop(G);
  forecourt(G);
  gardens(G);
  const museum = add(G, X, 0, Z, TURN);
  museum.name = 'knoxville_museum_of_art';
  museum.material = lit();
  // Across the back of the recessed entrance between the marble wings.
  museum.userData.solidWalls = [[-12.68, -16.9, -12.68, 16.9, 27.52, 38.09]];
  lettering(museum);
}
