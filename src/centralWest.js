// South Central and West Jackson. The low red pub turns across a short
// diagonal storefront. Its neighbor steps down 70 cm behind a lower
// parapet, though the two roofs share a continuous mapped outline.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up } from './church.js';
import { paintSign } from './signs.js';

const turn = .67, central = -Math.PI / 2 - Math.atan(.421);
const toJackson = (s, d) => [s * Math.cos(central) + d * Math.sin(central), d * Math.cos(central) - s * Math.sin(central)];
const lower = 45.36, divide = 30.236, start = 13.09, setback = 6.15;
const dark = '#2e292c', red = '#d04a49';
const brick = (g, color = red) => g.set(color, .877, 0, 0, 16);
const iron = (g, color = dark) => g.set(color, .52, .32);

function along(g, a, b) {
  const x = b[0] - a[0], z = b[1] - a[1];
  g.push(a[0], 0, a[1], 0, Math.atan2(-z, x));
  return Math.hypot(x, z);
}

function roofline(g, x, w, top, color) {
  iron(g, color).box(x, top - .199, .076, w, .192, .321);
  g.box(x, top - .065, .118, w + .062, .094, .42);
  g.box(x, top - .371, .039, w, .063, .209);
  iron(g, '#777068').box(x, top + .018, -.032, w + .074, .067, .469);
}

function display(g, r, wall, x, width, floor, head, shape, color) {
  const door = shape === 0, sill = floor + (door ? .008 : .643), upper = head - .633;
  const glass = (y, h, n) => {
    wall.holes.push(hole(x, y, width, h));
    glazed(g, r, x, y + h / 2, width, h, n, 1, { frame: dark, blind: 0, on: .12 });
  };
  glass(sill, upper - sill, Math.max(1, shape));
  glass(upper + .085, head - upper - .085, Math.max(2, 2 * shape));
  iron(g, color).box(x, upper + .047, .018, width + .092, .088, .192);
  for (const k of [-1, 1]) g.box(x + k * (width / 2 + .049), (floor + head) / 2, .036, .113, head - floor, .19);
  if (door) {
    g.box(x, floor + .284, -.088, width, .476, .196);
    iron(g, '#a1865c').box(x + .29 * width, floor + 1.195, -.014, .056, .496, .121);
  } else {
    g.box(x, sill - .042, .085, width + .218, .098, .286);
  }
}

function shop(g, r, a, b, count, left) {
  const w = b - a, mid = (a + b) / 2, span = w / count;
  const top = left ? 26.887 : 27.571, head = left ? 25.407 : 25.702;
  const wall = rect(a, 21.21, b, top), color = left ? '#9c7250' : red;
  const trim = left ? '#474539' : '#2a2120';
  for (let i = 0; i < count; i++) {
    const x = a + (i + .5) * span, foot = 22.91 + x * .0161;
    const door = left ? i === 1 : i === 3;
    const width = door ? 1.757 : span - .457;
    display(g, r, wall, x, width, foot, head, door ? 0 : 2, trim);
    if (door) {
      iron(g, trim).box(x, (foot + head) / 2, -.104, .093, head - foot, .131);
      iron(g, '#a58857').box(x + .139, foot + 1.1, -.049, .048, .49, .139);
    }
  }
  brick(g, color); solid(g, wall, -.247, .247);
  roofline(g, mid, w, top, trim);
  iron(g, trim).box(mid, head + .073, .049, w, .142, .242);
  if (left) return;
  iron(g).box(b-2.87, 26.607, .04, 4.68, .604, .088);
  g.box(b-1.42, 25.904, .138, 2.84, .218, .387);
  g.box(b-1.42, 26.04, .172, 2.84, .062, .53);
  // Sloping brass pole and the ochre flag seen just south of the door.
  iron(g, '#9c8151').bar([-28.69, 25.784, .049], [-28.69, 27.263, 1.46], .026, 7);
  g.set('#c99542', .89, 0, 0, 14)
    .quad([-28.69, 27.221, 1.431], [-28.69, 26.58, .792], [-28.384, 25.381, .883], [-28.275, 25.627, 1.007]);
}

// Number 101. Keep the two door leaves behind the corner piers. The
// transom and both display windows wrap around the short diagonal.
function entrance(g, a, b) {
  const w = along(g, a, b),
    x = w / 2 + .095,
    foot = 23.008,
    head = 25.708;
  const opening = w - .855,
    leaf = opening / 2;
  const wall = rect(0, 21.78, w, 27.595);
  wall.holes.push(hole(x, foot, opening, head - foot));
  brick(g);
  solid(g, wall, -.288, .288);
  const line = (x, y, z, w, h) => {
    g.set('#88332f', .56);
    for (const k of [-1, 1]) {
      g.box(x + (k * w) / 2, y, z, .023, h, .019);
      g.box(x, y + (k * h) / 2, z, w + .023, .024, .019);
    }
  };
  for (const k of [-1, 1]) {
    const u = x + (k * leaf) / 2;
    iron(g).box(u, foot + 1.06, -.214, leaf - .009, 2.12, .132);
    g.set('#29363a', .13, .39, -.05).box(u, foot + 1.421, -.137, leaf - .19, 1.135, .027);
    line(u, foot + 1.421, -.11, leaf - .168, 1.153);
    for (const dx of [-.168, .168]) line(u + dx, foot + .41, -.136, .271, .406);
    iron(g, '#ab8250').box(x + k * .067, foot + .99, -.079, .031, .294, .052);
    iron(g).box(x + k * (leaf + .105), 24.31, .064, .212, 2.94, .278);
    for (const y of [23.06, 25.581]) g.box(x + k * (leaf + .105), y, .075, .264, .171, .319);
    for (let i = 0; i < 10; i++) brick(g, '#702a24').box(w/2 + k * (w/2 - .054), 26.05 + i * .136, .017, .138, .065, .082);
    iron(g).bar([x + k * .7, 27.168, .012], [x + k * .7, 27.153, .41], .021, 6);
    g.cyl(x + k * .7, 27.058, .41, .119, .163, 12, .48);
  }
  g.set('#1e292e', .15, .43, -.04).box(x, 25.38, -.17, opening, .656, .078);
  iron(g).box(x, 25.083, -.049, opening, .092, .25);
  g.box(x, 25.87, .121, w, .25, .385).box(x, 26.011, .172, w + .077, .062, .53);
  g.box(w / 2, 22.826, .346, w + .098, .364, 1.09);
  g.set('#e1ac15', .73).box(w / 2, 22.895, .896, w - .72, .168, .032);
  roofline(g, w/2, w+.076, 27.693, dark);
  g.pop();
}

// A pair of round lights, black-framed door and painted brickwork in the
// view toward the railway warehouses. The lettering is visible at the
// left edge of that photograph. No old coat of arms is copied here.
function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
  display(g, r, wall, 1.245, 1.75, 22.945, 25.708, 1, dark);
  iron(g).box(1.245, 23.247, .048, 1.92, .588, .156);
  g.box(1.17, 25.87, .119, 2.34, .25, .38).box(1.17, 26.011, .172, 2.34, .062, .53);
  g.box(1.092, 22.802, .26, 2.184, .282, .67);
  g.set('#e1ac15').box(1.092, 22.892, .605, 1.83, .1, .031);
  display(g, r, wall, 8.07, 1.194, 22.911, 25.693, 0, dark);
  for (const x of [9.707, 16.621]) {
    const y = 25.974, p = new T.Path();
    p.absarc(x, y, .604, 0, 2 * Math.PI, false); wall.holes.push(p);
    iron(g).cyl(x, y, -.194, .622, .19, 24, 1, Math.PI / 2);
    g.set('#252f30', .16, .48, -.066).cyl(x, y, -.083, .508, .056, 24, 1, Math.PI / 2);
    iron(g);
    for (let j = 0; j < 24; j++) {
      const pt = i => [x + .672 * Math.cos(i * Math.PI / 12), y + .672 * Math.sin(i * Math.PI / 12), .071];
      g.bar(pt(j), pt(j + 1), .091, 6, 1, true);
    }
  }
  brick(g, '#cc4745'); solid(g, wall, -.288, .288);
  roofline(g, w / 2, w, 27.711, dark);
  iron(g, '#332d29').box(2.59, 26.613, .043, 4.591, .588, .125);
  for (const x of [11.7, 13.763, 18.49]) {
    iron(g).bar([x, 26.477, .029], [x, 26.817, .548], .027, 6).bar([x, 26.817, .548], [x, 26.741, .793], .032, 6);
    g.cyl(x, 26.608, .793, .171, .204, 12, .253, -.414);
  }
  g.pop();
}

function roof(g, A, B, C, D, E) {
  // Small timber roof and clerestory behind the Jackson parapet.
  g.push(-20.3, 28.41, 12.28, 0, -2.28);
  for (const k of [-1, 1]) {
    iron(g, '#766452').box(k * 1.17, .49, 0, 2.52, .091, 3.24, 0, 0, -k * .318);
    for (const z of [-1.36, 0, 1.36]) iron(g, '#d0bea0').box(k * 2.12, -.19, z, .148, .806, .166);
  }
  g.set('#926a45').tri([-2.31, .121, 1.57], [2.31, .121, 1.57], [0, .867, 1.57]);
  g.pop();
  // The back slopes to a lower drain near the alley. Keep it below the
  // stepped red and ochre walls, continuing out to the mapped rear corners.
  const vertex = (p, h) => [p[0], h, p[1]];
  const ridge = [27.49, 27.18, 27.184, 26.203, 26.06];
  const path = [A, B, C, D, E];
  for (let i = 3; i <= 4; i++) {
    const j = (i + 1) % 5;
    brick(g, '#753b30').quad(vertex(path[i], 21.26), vertex(path[j], 21.26),
      vertex(path[j], ridge[j]), vertex(path[i], ridge[i]));
  }
  const [a, b, c, d, e] = path.map((p, i) => vertex(p, ridge[i]));
  const m = vertex(toJackson(divide, setback), 26.81);
  iron(g, '#bdb3a0');
  up(g, a, b, c); up(g, a, c, m); up(g, a, m, e); up(g, e, m, d);
  g.push(0, 0, 0, 0, central);
  for (const [s, z, w, l, y] of [[20.81, 15.58, 2.36, 4.823, 29.33], [29.62, 21.953, 1.24, 2.66, 28.24],
    [25.51, 25.816, 1.92, 1.817, 28.48], [31.35, 25.367, 1.494, 1.78, 28.48]]) {
    g.roofUnit(() => {
      g.set(s===20.81 ? '#66554c' : '#9c9589', .78, .29).box(s, (y + 26.3) / 2, z, w, y - 26.3, l);
      iron(g, '#696359').box(s, y + .021, z, w + .083, .087, l + .081);
      if (l > 2.4) {
        for (const k of [-1, 1]) iron(g, '#3d3d39').cyl(s, y + .086, z + k * l / 4, .356, .051, 11);
      }
    });
  }
  g.pop();
}

// Original typesetting for the three faces. The central disc has plain
// lettering and keylines in place of the illustrated crest.
// Pack the four panels into one texture and one draw. Keep blank space
// around each panel so the smaller mip levels don't bleed into its neighbor.
function pubLettering(mesh, a, b, c, d) {
  const size = 1024, panels = [], corner = Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
  function panel(from, to, u, h, depth, width, height, left, top, pixels, round = false) {
    const angle = Math.atan2(from[1] - to[1], to[0] - from[0]);
    const g = round ? new T.CircleGeometry(width / 2, 48) : new T.PlaneGeometry(width, height);
    const uv = g.attributes.uv, rows = Math.round(pixels * height / width);
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * pixels) / size, 1 - (top + (1 - uv.getY(i)) * rows) / size);
    }
    g.rotateY(angle).translate(from[0] + u * Math.cos(angle) + depth * Math.sin(angle), h,
      from[1] - u * Math.sin(angle) + depth * Math.cos(angle));
    panels.push(g);
    return rows;
  }
  const mat = paintSign(size, size, '#292326', p => {
    p.strokeStyle = p.fillStyle = '#e5bd82';
    const plaque = (text, top, rows) => {
      p.lineWidth = 5;
      p.strokeRect(39, top + 7, 946, rows - 14);
      p.font = 'bold ' + Math.floor(rows * .63) + 'px serif';
      p.fillText(text, 512, top + rows * .53, 910);
    };
    plaque('A TRADITIONAL MUSIC PUB', 24, panel(b, a, 2.59, 26.613, .119, 4.551, .54, 32, 24, 960));
    plaque('BOYD’S JIG & REEL', 192, panel(d, c, lower - start - 2.87, 26.607, .103, 4.635, .573, 32, 192, 960));
    panel(c, b, corner, 26.663, .079, 1.106, 1.106, 16, 400, 600, true);
    for (const r of [285, 264]) {
      p.lineWidth = r === 285 ? 13 : 4;
      p.beginPath();
      p.arc(316, 700, r, 0, 2 * Math.PI);
      p.stroke();
    }
    // A fresh tartan field and crossed instrument strings inside the rings.
    p.fillStyle = '#2b5640'; p.fillRect(157, 761, 318, 70);
    for (let i = 0; i < 5; i++) {
      p.fillStyle = i % 2 ? '#913434' : '#233235';
      p.fillRect(161 + i * 65, 761, 28, 70);
    }
    p.save(); p.translate(315, 621); p.rotate(-.69);
    p.fillStyle = '#bf8548'; p.fillRect(-12, -168, 24, 213); p.fillRect(-22, -176, 44, 31);
    p.fillStyle = '#e6cea3'; p.fillRect(-3, -161, 6, 207); p.restore();
    p.fillStyle = '#e8c58b';
    p.font = 'bold 86px serif'; p.fillText('BOYD’S', 316, 604, 387);
    p.font = 'bold 77px serif'; p.fillText('JIG & REEL', 316, 714, 481);
    p.font = 'bold 40px serif'; p.fillText('MUSICAL PUB', 316, 817, 360);
    const rows = panel(c, b, corner, 25.86, .321, .42, .178, 656, 448, 336);
    p.font = 'bold 90px serif'; p.fillText('101', 824, 448 + rows / 2, 300);
  }, .14);
  const signs = new T.Mesh(mergeGeometries(panels), mat);
  signs.name = 'music_pub';
  signs.receiveShadow = true;
  mesh.add(signs);
}

// The yellow pedestrian sign shares a gooseneck post in the 2015
// south-facing image. The head reaches back toward Jackson.
function crossingLamp(g, W) {
  const [u, v] = toJackson(16.36, 4.03);
  const foot = W.walkAt(207.4 + u * Math.cos(turn) + v * Math.sin(turn),
    -855.6 - u * Math.sin(turn) + v * Math.cos(turn));
  g.push(u, foot, v, 0, central);
  iron(g).lathe([[.159, -.09], [.159, .098], [.093, .17], [.088, .581], [.06, .651], [.044, 3.81]], 10);
  const pt = t => [-.409 * (1 - Math.cos(t)), 3.81 + .481 * Math.sin(t), 0];
  for (let i = 0; i < 12; i++) g.bar(pt(Math.PI * i / 12), pt(Math.PI * (i + 1) / 12), .04, 6, 1, true);
  g.cyl(-.818, 3.68, 0, .063, .302, 8).cyl(-.818, 3.469, 0, .223, .148, 10, .407);
  g.set('#c6b79f', .29, .1, -.23).sph(-.818, 3.344, 0, .143, 9, 6, 1.129);
  g.push(-.091, 2.507, 0, 0, -Math.PI / 2);
  iron(g).box(0, 0, 0, .864, .864, .044, 0, 0, Math.PI / 4);
  g.set('#d6d831', .67).box(0, 0, .026, .827, .827, .019, 0, 0, Math.PI / 4);
  const ink = iron(g);
  ink.cyl(-.081, .302, .05, .071, .019, 10, 1, Math.PI / 2);
  const stroke = (a, b, c, d, w) => ink.box((a + c) / 2, (b + d) / 2, .051,
    w, Math.hypot(c - a, d - b), .021, 0, 0, Math.atan2(a - c, d - b));
  stroke(.032, -.059, -.064, .215, .129);
  stroke(-.201, -.016, -.058, .164, .057);
  stroke(.172, .028, -.043, .182, .056);
  stroke(.189, -.272, .026, -.055, .069);
  stroke(-.086, -.34, .012, -.047, .066);
  g.pop(); g.pop();
}

// Fixed fittings and the December display. Keep the notices, wreaths,
// flower baskets and individual bulbs separate from the sign texture.
function pubDetails(g, A, B, C) {
  const r = rng(8378);
  function bulbs(width) {
    const n = Math.ceil(width / .158);
    for (let i = 0; i < n; i++) {
      const x = ((i + .5) * width) / n;
      iron(g).box(x, 26.021, .442, .024, .041, .021);
      g.set('#f7dab1', .54, 0, -.71).sph(x, 25.992, .451, .015, 5, 3, 1.32);
    }
  }
  function basket(x, y, z, wide = .51) {
    g.set('#1e2122').cyl(x, y + .216, z, wide * .51, .43, 14, .908);
    for (const h of [.05, .206, .39]) iron(g, '#504d49').tor(x, y + h, z, wide * .53, .018, 4, 16);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      iron(g).box(x + .52 * wide * Math.sin(a), y + .221, z + .52 * wide * Math.cos(a), .026, .448, .027);
    }
    for (let j = 0; j < 35; j++) {
      const a = r() * 6.28,
        rad = r() * wide * .54,
        u = x + Math.sin(a) * rad,
        v = z + Math.cos(a) * rad;
      g.set(j % 3 ? '#3b5631' : j % 2 ? '#e1e1c6' : '#d5b2bf', .92).sph(
        u,
        y + .42 + r() * .09,
        v,
        .039 + r() * .018,
        4,
        3,
        1.31
      );
    }
  }
  function garland(x, y, z, radius) {
    for (let j = 0; j < 27; j++) {
      const a = (j * 2 * Math.PI) / 27;
      g.set(['#354934', '#425a3f', '#655d3e'][j % 3], .99).sph(
        x + radius * Math.sin(a),
        y + radius * Math.cos(a),
        z,
        .041,
        5,
        3,
        1.27
      );
    }
  }
  function tree(x, y, z, size) {
    for (let i = 0; i < 7; i++) {
      g.set(i % 2 ? '#37594a' : '#2a4d39', .98).cyl(
        x,
        y + size * (.1 + i * .127),
        z,
        size * (.262 - i * .032),
        size * .231,
        11,
        .31
      );
      for (let j = 0; j < 6; j++) {
        const a = j * 1.046 + r() * .64;
        g.set(j % 3 ? '#ffde96' : '#cb4a36', .56, .14, -.31).sph(
          x + Math.sin(a) * size * (.248 - i * .032),
          y + size * (.034 + i * .127),
          z + Math.cos(a) * size * (.248 - i * .032),
          .026,
          5,
          3
        );
      }
    }
    for (const k of [-1, 1]) g.set('#a62822').box(x + k * .083, y + size * .91, z + .105, .21, .124, .072, 0, 0, k * .49);
  }
  const w = along(g, C, B);
  bulbs(w);
  for (const k of [-1, 1]) {
    const x = w / 2 + .102 + k * .415;
    iron(g, '#948678').tor(x, 24.49, -.093, .196, .014, 5, 28, 0);
    garland(x, 24.49, -.068, .165);
    g.set('#b22b30').box(x, 24.005, -.072, .215, .294, .018);
    g.set('#f1e3c3').box(x, 24.005, -.055, .16, .223, .018);
    for (let j = 0; j < 5; j++) g.set('#98544d').box(x, 24.07 - j * .034, -.039, .123, .011, .009);
    iron(g, '#55433b').box(x, 24.809, -.081, .016, .317, .016);
    basket(w / 2 + k * 1.182, 22.784, .883);
    for (let i = 0; i < 5; i++) iron(g, '#403938').box(w / 2 + k * (w / 2 - .13 + i * .042), 24.385, .171, .021, 2.63, .052);
  }
  iron(g).bar([w / 2, 25.696, .125], [w / 2, 25.414, .125], .016, 6);
  g.cyl(w / 2, 25.362, .125, .114, .078, 6, .45);
  g.set('#e4ca94', .39, .13, -.37).cyl(w / 2, 25.235, .125, .064, .186, 6, 1.45);
  g.pop();
  along(g, B, A);
  bulbs(2.34);
  for (const k of [-1, 1]) {
    iron(g, '#59413a').box(1.11 + k * .68, 23.292, .14, .046, .36, .073);
    g.box(1.11, 23.292 + k * .18, .14, 1.4, .04, .073);
  }
  tree(1.13, 23.64, .014, 1.58);
  for (const [x, y] of [
    [.69, 24.79],
    [1.73, 24.23],
    [.93, 23.95]
  ]) {
    g.set('#e4d8bc').box(x, y, .163, .192, .337, .016);
    g.set('#797661').box(x, y, .176, .156, .154, .012);
  }
  for (let j = 0; j < 31; j++) {
    const u = .415 + r() * 1.383,
      y = 23.69 + r() * 1.872;
    g.set('#dddaca').sph(u, y, .172, .009 + .018 * r(), 4, 3);
  }
  iron(g).box(2.212, 24.39, .155, .17, .249, .189);
  basket(2.59, 22.785, .438);
  // Wall wash, conduit, street cabinets and a hinged gate at the alley.
  metalLamp(g, 3.53, 26.207);
  for (const x of [10.54, 11.45]) {
    iron(g, '#333637').box(x, 23.405, .62, .822, 1.423, .805);
    g.box(x, 24.147, .62, .873, .078, .853);
  }
  for (let i = 0; i < 22; i++) iron(g).box(19.51 + i * .169, 23.82, .25, .041, 2.08, .044);
  for (const y of [23, 24.71]) iron(g).box(21.29, y, .25, 3.62, .064, .059);
  g.pop();
  g.push(0, 0, 0, 0, central + Math.PI).push(-start, 0, -setback);
  g.push(-2.84, 0, 0);
  bulbs(2.84);
  g.pop();
  tree(-1.24, 23.548, .04, 2.055);
  tree(-4.42, 23.455, .02, 1.92);
  for (let i = 0; i < 4; i++) basket(-.59 - i * .526, 23.114, .277, .412);
  for (let i = 0; i < 14; i++) iron(g).box(-3.15 - i * .162, 23.244, .911, .026, .999, .026);
  for (const y of [22.984, 23.661]) iron(g).box(-4.205, y, .911, 2.152, .028, .028);
  for (const x of [-3.61, -4.77]) {
    iron(g).box(x, 23.242, .517, .371, .05, .355);
    for (const k of [-1, 1]) g.box(x + k * .166, 23.184, .386, .034, .816, .037);
  }
  iron(g, '#c7aa72').bar([-5.57, 25.77, .08], [-5.57, 26.72, 1.34], .018, 6);
  for (let j = 0; j < 13; j++) {
    const y = 26.695 - j * .081;
    g.set(j % 2 ? '#dcd6c8' : '#aa373b').quad(
      [-5.57, y, 1.345],
      [-5.18, y - .314, 1.895],
      [-5.18, y - .394, 1.895],
      [-5.57, y - .08, 1.345]
    );
  }
  g.set('#213756').box(-5.51, 26.516, 1.481, .21, .412, .344, 0, .58);
  g.pop().pop();
  function metalLamp(g, x, y) {
    iron(g).bar([x, y + .18, .02], [x, y, .223], .031, 6);
    g.set('#fff2d5', .49, 0, -.92).sph(x, y, .246, .049, 6, 4);
  }
}

// Original flat-color illustrations for the painted fields on Jackson.
// The large panel and the narrow figure have separate wall positions.
function wallPaint(mesh, a, b) {
  const mat = paintSign(
    1024,
    768,
    '#fff',
    p => {
      p.clearRect(0, 0, 1024, 768);
      function polygon(color, ...pts) {
        p.fillStyle = color;
        p.beginPath();
        p.moveTo(...pts[0]);
        for (const pair of pts.slice(1)) p.lineTo(...pair);
        p.closePath();
        p.fill();
      }
      function circle(color, x, y, r) {
        p.fillStyle = color;
        p.beginPath();
        p.arc(x, y, r, 0, Math.PI * 2);
        p.fill();
      }
      // Figure, flowing green skirt and a stringed instrument.
      const skin = '#eed5ad',
        dress = '#245744',
        hair = '#683b27',
        ink = '#282827';
      circle(hair, 117, 119, 61);
      circle(skin, 121, 114, 42);
      polygon(dress, [78, 86], [118, 7], [152, 76]);
      polygon(hair, [58, 82], [56, 332], [102, 226], [94, 127], [164, 76]);
      polygon(skin, [82, 158], [158, 160], [212, 270], [194, 298], [142, 210], [87, 202], [28, 413], [16, 404]);
      for (const k of [107, 138]) circle(ink, k, 112, 4);
      polygon(dress, [79, 170], [151, 174], [161, 251], [142, 296], [208, 432], [38, 483], [94, 287], [72, 247]);
      polygon(skin, [72, 467], [119, 453], [115, 646], [76, 652]);
      polygon(skin, [131, 451], [188, 438], [211, 524], [159, 606], [138, 586], [163, 525]);
      polygon(ink, [76, 591], [115, 593], [123, 711], [38, 727], [43, 696], [72, 679]);
      polygon(ink, [147, 563], [170, 586], [148, 665], [112, 644]);
      polygon('#aa7a36', [186, 354], [216, 349], [245, 120], [226, 114]);
      circle('#bd8340', 200, 359, 35);
      circle('#e7bb6c', 190, 404, 43);
      circle('#562e21', 191, 383, 16);
      p.fillStyle = '#e0dbcc';
      p.fillRect(272, 0, 752, 768);
      polygon('#4b6983', [272, 7], [813, 7], [689, 186], [272, 353]);
      polygon('#a6383f', [434, 61], [1009, 146], [1009, 404], [557, 291]);
      polygon('#343c44', [302, 749], [480, 489], [605, 714], [788, 359], [1002, 734]);
      circle('#4d5760', 736, 467, 87);
      circle('#d2c7ad', 762, 454, 55);
      polygon('#4f5357', [546, 718], [813, 346], [853, 397], [633, 744]);
      p.fillStyle = '#f7eae0';
      p.font = 'bold 78px sans-serif';
      p.fillText('SERVICE', 731, 195, 524);
    },
    0
  );
  mat.alphaTest = .42;
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
  function panel(x, y, w, h, start, end) {
    const geo = new T.PlaneGeometry(w, h),
      uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (start + (end - start) * uv.getX(i)) / 1024);
    return geo
      .rotateY(angle)
      .translate(a[0] + x * Math.cos(angle) + .023 * Math.sin(angle), y, a[1] - x * Math.sin(angle) + .023 * Math.cos(angle));
  }
  const m = new T.Mesh(mergeGeometries([panel(4.12, 23.945, 1.18, 2.25, 0, 258), panel(13.37, 24.96, 4.29, 4.18, 269, 1024)]), mat);
  m.name = 'jackson_painted_panels';
  m.receiveShadow = true;
  mesh.add(m);
}

function pubPlan(W) {
  const lot = W.city.parts[104][0][0];
  const corner = i => {
    const x = lot[i] / 10 - 207.4, z = lot[i + 1] / 10 + 855.6;
    return [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
  };
  return [corner(0), toJackson(11.56, 8.14), toJackson(start, setback), corner(8)];
}

export function centralWest(W, add) {
  const g = new Geo(), r = rng(101);
  const [A, B, C, E] = pubPlan(W);
  const D = toJackson(lower, setback);
  g.push(0, 0, 0, 0, central + Math.PI); g.push(0, 0, -setback);
  shop(g, r, -lower, -divide, 5, true);
  shop(g, r, -divide, -start, 6, false);
  g.pop(); g.pop();
  entrance(g, C, B); jackson(g, r, B, A); roof(g, A, B, C, D, E);
  crossingLamp(g, W);
  pubDetails(g, A, B, C);
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'central_and_jackson_pub'; mesh.material = lit();
  pubLettering(mesh, A, B, C, D);
  wallPaint(mesh, B, A);
}

// Use the same corner and outward normal as the two yellow nosings.
export function pubWalk(W) {
  const [A, B, C] = pubPlan(W);
  function step([x, z], [u, v], offset, depth, length, y) {
    const angle = Math.atan2(z - v, u - x), s = Math.sin(angle), c = Math.cos(angle);
    const end = d => {
      const a = x + d * c + offset * s, b = z - d * s + offset * c;
      return [207.4 + a * Math.cos(turn) + b * Math.sin(turn), y,
        -855.6 - a * Math.sin(turn) + b * Math.cos(turn)];
    };
    return [...end(0), ...end(length), depth];
  }
  return [step(C, B, .346, 1.09, Math.hypot(C[0]-B[0],C[1]-B[1]),23.008), step(B, A, .26, .67, 2.184,22.943)];
}
