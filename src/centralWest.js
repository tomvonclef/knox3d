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
const dark = '#231f21', red = '#ba3b36';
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
  iron(g).box(b-1.77, 26.592, .04, 3.085, .59, .088);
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
    x = w / 2,
    foot = 22.943,
    head = 25.708;
  const opening = w - .705,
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
    g.set('#29363a', .13, .39, -.05).box(u, foot + 1.383, -.137, leaf - .19, 1.25, .027);
    line(u, foot + 1.383, -.11, leaf - .168, 1.269);
    for (const dx of [-.168, .168]) line(u + dx, foot + .41, -.136, .271, .406);
    iron(g, '#ab8250').box(x + k * .067, foot + .99, -.079, .031, .294, .052);
    iron(g).box(x + k * (leaf + .105), 24.31, .064, .212, 2.94, .278);
    for (const y of [23.06, 25.581]) g.box(x + k * (leaf + .105), y, .075, .264, .171, .319);
    for (let i = 0; i < 10; i++) brick(g, '#702a24').box(x + k * (x - .071), 26.05 + i * .136, .017, .138, .065, .082);
    iron(g).bar([x + k * .7, 27.168, .012], [x + k * .7, 27.153, .41], .021, 6);
    g.cyl(x + k * .7, 27.058, .41, .119, .163, 12, .48);
  }
  g.set('#1e292e', .15, .43, -.04).box(x, 25.38, -.17, opening, .656, .078);
  iron(g).box(x, 25.083, -.049, opening, .092, .25);
  g.box(x, 25.87, .121, w, .25, .385).box(x, 26.011, .172, w + .077, .062, .53);
  g.box(x, 22.794, .346, w + .098, .298, 1.09);
  g.set('#e1ac15', .73).box(x, 22.884, .896, w - .24, .117, .032);
  roofline(g, x, w, 27.622, dark);
  g.pop();
}

// A pair of round lights, black-framed door and painted brickwork in the
// view toward the railway warehouses. The lettering is visible at the
// left edge of that photograph. No old coat of arms is copied here.
function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
  display(g, r, wall, 1.107, 1.515, 22.945, 25.708, 1, dark);
  iron(g).box(1.107, 23.247, .048, 1.681, .588, .156);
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
  brick(g, '#ad3834'); solid(g, wall, -.288, .288);
  roofline(g, w / 2, w, 27.711, dark);
  iron(g, '#332d29').box(1.97, 26.592, .043, 3.7, .55, .125);
  for (const x of [11.7, 13.763, 18.49]) {
    iron(g).bar([x, 26.477, .029], [x, 26.817, .548], .027, 6).bar([x, 26.817, .548], [x, 26.741, .793], .032, 6);
    g.cyl(x, 26.608, .793, .171, .204, 12, .253, -.414);
  }
  g.pop();
}

function roof(g, A, B, C, D, E) {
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
      g.set('#9c9589', .78, .29).box(s, (y + 26.3) / 2, z, w, y - 26.3, l);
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
    plaque('A TRADITIONAL MUSIC PUB', 24, panel(b, a, 1.97, 26.592, .119, 3.65, .499, 32, 24, 960));
    plaque('BOYD’S JIG & REEL', 192, panel(d, c, lower - start - 1.77, 26.592, .094, 3.04, .547, 32, 192, 960));
    panel(c, b, corner, 26.59, .079, 1.047, 1.047, 16, 400, 600, true);
    for (const r of [285, 264]) {
      p.lineWidth = r === 285 ? 13 : 4;
      p.beginPath();
      p.arc(316, 700, r, 0, 2 * Math.PI);
      p.stroke();
    }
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
  const [u, v] = toJackson(15.23, 4.19);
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
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'central_and_jackson_pub'; mesh.material = lit();
  pubLettering(mesh, A, B, C, D);
}

// Use the same corner and outward normal as the two yellow nosings.
export function pubWalk(W) {
  const [A, B, C] = pubPlan(W);
  function step([x, z], [u, v], offset, depth, length = Math.hypot(u - x, v - z)) {
    const angle = Math.atan2(z - v, u - x), s = Math.sin(angle), c = Math.cos(angle);
    const end = d => {
      const a = x + d * c + offset * s, b = z - d * s + offset * c;
      return [207.4 + a * Math.cos(turn) + b * Math.sin(turn), 22.943,
        -855.6 - a * Math.sin(turn) + b * Math.cos(turn)];
    };
    return [...end(0), ...end(length), depth];
  }
  return [step(C, B, .346, 1.09), step(B, A, .26, .67, 2.184)];
}
