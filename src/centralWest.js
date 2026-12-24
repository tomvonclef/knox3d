// South Central and West Jackson. The low red pub turns across a short
// diagonal storefront. Its neighbor steps down 70 cm behind a lower
// parapet, though the two roofs share a continuous mapped outline.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up } from './church.js';
import { paintSign } from './signs.js';

const turn = .67, central = -Math.PI / 2 - Math.atan(.421);
const toJackson = (s, d) => [s * Math.cos(central) + d * Math.sin(central), d * Math.cos(central) - s * Math.sin(central)];
const lower = 45.36, divide = 30.236, start = 13.09, setback = 6.15;
const dark = '#231f21', red = '#9c3029';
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
  // Sloping brass pole and the ochre flag seen just south of the door.
  iron(g, '#9c8151').bar([-28.69, 25.784, .049], [-28.69, 27.263, 1.46], .026, 7);
  g.set('#c99542', .89, 0, 0, 14)
    .quad([-28.69, 27.221, 1.431], [-28.69, 26.58, .792], [-28.384, 25.381, .883], [-28.275, 25.627, 1.007]);
}

function entrance(g, r, a, b) {
  const w = along(g, a, b), x = w / 2;
  const wall = rect(0, 21.78, w, 27.595);
  display(g, r, wall, x, w - .497, 22.78, 25.768, 0, dark);
  brick(g); solid(g, wall, -.288, .288);
  iron(g).box(x, 25.879, .024, w, .152, .215);
  roofline(g, x, w, 27.622, dark);
  g.pop();
}

// A pair of round lights, black-framed door and painted brickwork in the
// view toward the railway warehouses. The lettering is visible at the
// left edge of that photograph. No old coat of arms is copied here.
function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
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
  brick(g, '#812a27'); solid(g, wall, -.288, .288);
  roofline(g, w / 2, w, 27.711, dark);
  iron(g, '#332d29').box(5.57, 26.498, .061, 2.96, .596, .146);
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

function pubLettering(mesh, a, b) {
  const mat = paintSign(684, 122, '#413833', p => {
    p.strokeStyle = p.fillStyle = '#bd9767';
    p.lineWidth = 4; p.strokeRect(4, 4, 676, 114);
    p.font = 'bold 96px serif'; p.fillText('MUSIC PUB', 342, 63, 634);
  }, 0);
  const m = new T.Mesh(new T.PlaneGeometry(2.86, .511), mat);
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
  m.name = 'music_pub'; m.rotation.y = angle; m.receiveShadow = true;
  m.position.set(a[0] + 5.57 * Math.cos(angle) + .142 * Math.sin(angle), 26.498,
    a[1] - 5.57 * Math.sin(angle) + .142 * Math.cos(angle));
  mesh.add(m);
}

// The yellow pedestrian sign shares a gooseneck post in the 2015
// south-facing image. The head reaches back towards Jackson.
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

export function centralWest(W, add) {
  const g = new Geo(), r = rng(101);
  const lot = W.city.parts[104][0][0];
  const corner = i => {
    const x = lot[i] / 10 - 207.4, z = lot[i + 1] / 10 + 855.6;
    return [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
  };
  const A = corner(0), B = toJackson(11.56, 8.14), C = toJackson(start, setback);
  const D = toJackson(lower, setback), E = corner(8);
  g.push(0, 0, 0, 0, central + Math.PI); g.push(0, 0, -setback);
  shop(g, r, -lower, -divide, 5, true);
  shop(g, r, -divide, -start, 6, false);
  g.pop(); g.pop();
  entrance(g, r, C, B); jackson(g, r, B, A); roof(g, A, B, C, D, E);
  crossingLamp(g, W);
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'central_and_jackson_pub'; mesh.material = lit();
  pubLettering(mesh, B, A);
}
