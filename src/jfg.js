// West Jackson Avenue. The frame looks out over the tracks. The rooftop
// letters turn another 37 degrees across the factory roof (2570597NE).
import * as T from 'three';
import { Geo, rng } from './common.js';
import { solid } from './market.js';
import { glazed } from './courtblock.js';
import { lit, shade } from './crossover.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const angle = Math.PI + .659, rightAngle = Math.PI / 2;
const cream = '#d5d5ce', ink = '#222a30', slate = '#374d68', red = '#632f25';
const wall = g => g.set('#c6cbcd', .87, 0, 0, 15);
const steel = g => g.set('#454340', .62, .48);
const brick = g => g.set(red, .92, 0, 0, 16);

// Planes in the same local frame as the structure survive the GLB export.
function panel(mesh, name, x, y, z, w, h, material, turn = 0) {
  const face = new T.Mesh(new T.PlaneGeometry(w, h), material);
  face.position.set(x, y, z); face.rotation.y = turn;
  face.name = name; face.receiveShadow = true; mesh.add(face);
}

function stripe(label, color, letters, frame = false) {
  return paintSign(1280, 144, color, p => {
    p.fillStyle = letters;
    if (frame) {
      p.strokeStyle = letters; p.lineWidth = 5;
      p.strokeRect(25, 17, 1230, 110);
    }
    p.font = '900 ' + (frame ? 74 : 111) + 'px sans-serif';
    p.fillText(label, 640, 76, 1170);
  }, 0);
}

// The large letters on the steelwork are individual raised metal cans,
// with open counters and sky showing between them.
function letter(c, w, h) {
  const paths = {
    J: [[.64, 1], [1, 1], [1, .26], [.96, .14], [.83, .045], [.66, 0], [.35, 0],
      [.17, .045], [.04, .14], [0, .26], [0, .41], [.35, .41], [.35, .25],
      [.4, .17], [.55, .16], [.64, .23]],
    F: [[0, 0], [.37, 0], [.37, .42], [.9, .42], [.9, .59], [.37, .59], [.37, .82], [1, .82], [1, 1], [0, 1]],
    E: [[0, 0], [1, 0], [1, .19], [.34, .19], [.34, .42], [.9, .42], [.9, .59],
      [.34, .59], [.34, .81], [1, .81], [1, 1], [0, 1]],
  };
  const shape = pts => new T.Shape(pts.map(([x, y]) => new T.Vector2(x * w, y * h)));
  if (paths[c]) return shape(paths[c]);
  const oval = (r, s, count, gap = 0) => Array.from({ length: count }, (_, i) => {
    const a = gap + (Math.PI - gap) * 2 * i / (gap ? count - 1 : count);
    return [.5 + r * Math.cos(a), .5 + s * Math.sin(a)];
  });
  if (c === 'O') {
    const outer = shape(oval(.5, .5, 20));
    outer.holes.push(shape(oval(.185, .32, 16).reverse()));
    return outer;
  }
  const outline = oval(.5, .5, 18, .52), inset = oval(.185, .33, 15, .64).reverse();
  if (c === 'G') outline.push([.98, .19], [.98, .52], [.54, .52], [.54, .38], [.675, .38]);
  return shape(outline.concat(inset));
}

function rooftop(g) {
  g.push(-.8, 0, 10.65, 0, .655);
  steel(g);
  for (const y of [49.86, 50.38, 51.51, 52.93, 54.1, 55.36]) g.box(.04, y, -.13, 15.88, .048, .07);
  for (let i = 0; i < 7; i++) {
    const x = -7.8 + i * 2.58;
    // Supports rest on the slab. Shorten the eastern outrigger near
    // the edge to keep its foot inside the parapet.
    const d = i > 0 ? 2.84 : 1.66;
    g.box(x, 50.78, -.14, .066, 9.22, .066)
      .bar([x, 46.17, -d], [x, 54.12, -.14], .057, 4)
      .bar([x, 46.2, -.14], [x, 50.4, -d * .5], .046, 4);
    if (i < 6) g.bar([x, 46.21, -.14], [x + 2.58, 49.86, -.14], .047, 4);
  }
  const mount = (c, x, y, w, h) => {
    g.push(x, y, 0);
    solid(steel(g), letter(c, w, h), -.097, .185);
    g.push(.035, .035, .087);
    solid(g.set('#b6c1c5', .67, .16, -.085), letter(c, w - .07, h - .07), 0, .032);
    g.pop().pop();
  };
  mount('J', -2.04, 52.89, 2.92, 2.46);
  mount('F', 1.78, 52.89, 2.43, 2.46);
  mount('G', 4.85, 52.89, 3.08, 2.46);
  [...'COFFEE'].forEach((c, i) => mount(c, -2.1 + 1.746 * i, 50.43, 1.28, 1.18));
  for (const x of [-7.76, -4.76]) steel(g).box(x, 53.37, -.045, .047, 5.68, .047);
  for (const y of [50.66, 51.8, 53.16, 54.47, 56.03]) steel(g).box(-6.26, y, -.054, 3.13, .044, .05);
  g.pop();
}

function slogan(mesh) {
  const material = paintSign(320, 658, 'transparent', p => {
    p.lineWidth = 7; p.strokeStyle = '#313a42'; p.fillStyle = '#d6dbd7';
    p.font = '900 122px sans-serif';
    ['BEST', 'PART', 'OF THE', 'MEAL'].forEach((line, i) => {
      p.strokeText(line, 160, 127 + i * 132, 313);
      p.fillText(line, 160, 127 + i * 132, 313);
    });
    // Thin steam tubes above the open lettering, a cup and saucer below.
    for (const [color, w] of [['#434544', 11], ['#c7c8bb', 6]]) {
      p.lineWidth = w; p.strokeStyle = color;
      for (let x = 108; x <= 212; x += 26) {
        p.beginPath(); p.moveTo(x, 72);
        p.bezierCurveTo(x - 18, 45, x + 18, 35, x, 7);
        p.stroke();
      }
      p.beginPath(); p.moveTo(40, 583); p.lineTo(254, 583);
      p.bezierCurveTo(250, 647, 46, 647, 40, 583);
      p.moveTo(250, 591); p.bezierCurveTo(323, 560, 299, 632, 218, 616);
      p.moveTo(20, 638); p.lineTo(284, 638); p.stroke();
    }
  }, .55);
  material.alphaTest = .46;
  material.side = T.DoubleSide;
  const x = -6.26, a = .655;
  panel(mesh, 'best_part_of_the_meal', -.8 + x * Math.cos(a), 53.52, 10.65 - x * Math.sin(a), 3.03, 6.23, material, a);
}

function roof(g, W) {
  g.set(roofColor(W, 279), .94, 0, 0, 5).box(-.41, 46.19, 0, 15.61, .16, 42.64);
  wall(g);
  for (const x of [-7.95, 7.16]) g.box(x, 47.04, -.1, .54, 1.91, 43.1);
  for (const z of [-21.38, 21.25]) g.box(-.41, 47.02, z, 15.66, 1.91, .36);
  // The tall, L-shaped stair and elevator enclosure and the low roof rooms.
  for (const [x, z, w, d, y] of [[3.17, -10.21, 8.03, 9.54, 52.1], [5.41, -18.13, 3.58, 6.26, 52.22],
    [4.46, -1.14, 5.61, 8.17, 49.34], [3.2, 13.47, 4.43, 4.37, 49.09], [-3.68, -13.5, 3.94, 4.51, 49.33]]) {
    wall(g).box(x, (y + 46) / 2, z, w, y - 46, d);
    g.set('#646663', .87, 0, 0, 5).box(x, y - .02, z, w + .17, .11, d + .16);
  }
  for (const [x, z, top] of [[-5.21, 18.53, 50.58], [-6.75, 19.31, 49.68]]) {
    g.set('#60372d', .86, .19, 0, 5).cyl(x, (46 + top) / 2, z, .58, top - 46, 10);
    steel(g).cyl(x, top - .14, z, .665, .14, 10).cyl(x, top - 1.35, z, .61, .08, 10)
      .cyl(x, top, z, .46, .037, 10);
  }
  rooftop(g);
}

// The factory's reflective ribbon windows have finer steel muntins than
// the storefront and remain a continuous grid across each of the two bays.
function factoryWindow(g, r, x, y) {
  const dx = 6.02 / 15, dy = 2.12 / 4, tint = .83 + .23 * r();
  g.set('#34434e', .53, .29).box(x, y + 1.06, 21.317, 6.02, 2.12, .058);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 4; j++) {
    const l = x - 3.01 + i * dx + .035, b = y + j * dy + .035;
    const h = b + dy - .07, t = l + dx - .07, z = 21.368;
    const light = y < 39 && i % 5 === 3 && j < 2 && r() < .17;
    g.set(shade(light ? '#816f54' : '#6b8798', tint * (.81 + .31 * r())), .18, .26, light ? -.24 : 0);
    g.quad([l, b, z], [t, b, z], [t, h, z], [l, h, z]);
  }
}

function factory(W, add) {
  const g = new Geo(), r = rng(279);
  wall(g).box(-.41, 33.27, 0, 15.54, 25.94, 42.52);
  roof(g, W);
  for (const x of [-7.54, -.41, 6.72]) wall(g).box(x, 35.98, 21.36, x === -.41 ? .91 : 1.47, 24.1, .35);
  const rows = [29.39, 32.98, 36.56, 40.14, 43.72];
  for (const y of rows) {
    for (const x of [-3.79, 2.97]) {
      factoryWindow(g, r, x, y);
      g.set(cream, .77).box(x, y - .044, 21.38, 6.05, .088, .23);
    }
  }
  for (const s of [-1, 1]) {
    const side = s < 0 ? -8.18 : 7.36;
    g.push(side, 0, 0, 0, s * rightAngle);
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) * 4.46;
      for (const y of rows) glazed(g, r, u, y + 1.04, 3.56, 2.12, 6, 4,
        { frame: ink, z: .081, blind: .14, cloth: '#8d908a' });
      if (i < 8) wall(g).box(u + 2.23, 35.9, .06, .49, 23.9, .22);
    }
    for (let i = 0; i < 6; i++) glazed(g, r, -10 + 4 * i, 26.03, 3.15, 2.75, 4, 3, { frame: ink, z: .083 });
    g.pop();
  }
  g.push(-.41, 0, -21.26, 0, Math.PI);
  for (const y of rows) for (const x of [-4.72, 0, 4.72]) {
    glazed(g, r, x, y + 1.04, 3.98, 2.12, 5, 4, { frame: ink, z: .08, blind: .21 });
  }
  g.pop();
  // Storefront, inset entrance and the pipe at the east corner.
  for (const x of [-6.23, -4.28, -2.33, .77, 5.37]) {
    glazed(g, r, x, 26.15, 1.53, 2.71, 2, 2, { frame: ink, z: 21.48, blind: .12 });
  }
  glazed(g, r, 3.04, 25.35, 1.69, 3.41, 2, 3, { frame: ink, z: 21.48, blind: 0 });
  for (const x of [1.99, 4.09]) wall(g).box(x, 25.62, 21.53, .4, 4.04, .52);
  g.set(cream, .79).box(3.04, 27.78, 21.63, 2.83, .31, .94)
    .box(-3.97, 27.72, 21.52, 6.65, .16, .64).box(5.52, 27.72, 21.52, 2.19, .16, .64);
  steel(g).cyl(-7.31, 36.02, 21.74, .112, 24.22, 8)
    .bar([-7.31, 48.08, 21.74], [-6.74, 48.62, 20.94], .112, 8)
    .bar([-6.74, 48.62, 20.94], [-6.74, 48.63, 19.47], .112, 8);

  // Three horizontal painted panels on the front. The uppermost is
  // narrower and projects above the parapet between the corner piers.
  for (const [y, w, h] of [[47.07, 10.32, 2.64], [43.03, 13.09, 1.19], [39.42, 13.09, 1.3]]) {
    g.set(cream, .74).box(-.41, y, 21.52, w + .18, h + .14, .21);
  }
  for (const x of [-5.52, -2.28, 1.44, 4.69]) wall(g).box(x, 45.45, 21.7, .107, 6.14, .149);
  wall(g).box(-.41, 45.81, 21.48, 15.53, .16, .33);
  const mesh = add(g, 111, 0, -736, angle);
  mesh.userData.solidWalls = [
    [-8.12, -21.2, -8.12, 21.2, 20.4, 46.16], [7.3, -21.2, 7.3, 21.2, 20.4, 46.16],
    [-8.12, -21.2, 7.3, -21.2, 20.4, 46.16], [-8.12, 21.2, 7.3, 21.2, 20.4, 46.16]
  ];
  mesh.name = 'jfg_coffee_factory'; mesh.material = lit();
  const block = paintSign(1024, 264, slate, p => {
    p.fillStyle = '#d0d2c9'; p.font = '900 232px sans-serif';
    p.scale(1.24, 1);
    [...'JFG'].forEach((c, i) => p.fillText(c, (165 + i * 347) / 1.24, 143));
  }, 0);
  panel(mesh, 'jfg_roof_panel', -.41, 47.07, 21.65, 10.32, 2.64, block);
  // Two letters clear of each pair of vertical supports.
  panel(mesh, 'jfg_coffee', -.41, 43.03, 21.65, 13.09, 1.19, paintSign(1280, 120, slate, p => {
    p.fillStyle = '#ced0c9'; p.font = '900 103px sans-serif';
    p.scale(1.19, 1);
    [...'COFFEE'].forEach((c, i) => p.fillText(c, (220 + i * 168) / 1.19, 65));
  }, 0));
  panel(mesh, 'jfg_tagline', -.41, 39.42, 21.65, 13.09, 1.3, stripe('“THE BEST PART OF THE MEAL”', slate, '#ced0c9', true));
  slogan(mesh);
}

// The Jackson Ateliers. The roof along the alley falls about 1.75 m
// from the tall front parapet to the back of the warehouse.
function ateliers(W, add) {
  const g = new Geo(), r = rng(222);
  const l = -32.91, b = -23.59, f = 19.99, w = 15.69, x = l + w / 2;
  const prism = new T.Shape([[b, 20.31], [f, 20.31], [f, 41.07], [b, 39.29]].map(p => new T.Vector2(...p)));
  g.push(l + w, 0, 0, 0, -rightAngle);
  solid(brick(g), prism, 0, w);
  g.pop();
  brick(g).box(x, 41.24, f - .19, w, .86, .39);
  g.set(roofColor(W, 222), .87, 0, 0, 5).box(x, 40.19, -1.8, w + .09, .11, 43.62, -.0408)
    .set('#78706a', .87, 0, 0, 5).box(x, 41.71, f - .19, w + .13, .11, .51);
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - .16);
    brick(g).box(u, 40.41, -1.8, .34, .56, 43.6, -.0408);
    g.set('#686461', .8).box(u, 40.71, -1.8, .45, .09, 43.6, -.0408);
  }
  const loft = new T.Shape([[-11.92, 39.35], [-4.76, 39.35], [-4.76, 43.69], [-11.92, 43.13]].map(p => new T.Vector2(...p)));
  g.push(-18.63, 0, 0, 0, -rightAngle);
  solid(brick(g), loft, 0, 14.17);
  g.pop();
  g.set('#79736e', .93, 0, 0, 5).box(-25.71, 43.45, -8.34, 14.35, .18, 7.26, -.079);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const u = x + side * (1.76 + j * 2.27);
      for (const y of [30.27, 34.27, 38.27]) {
        glazed(g, r, u, y, 1.42, 2.98, 2, 3, { frame: '#302825', z: f + .078, blind: .14, cloth: '#736d62' });
        g.set('#978770', .81).box(u, y - 1.51, f + .074, 1.53, .12, .21);
      }
    }
    const u = x + 3.93 * side;
    glazed(g, r, u, 25.55, 6.23, 3.97, 8, 2, { frame: ink, z: f + .104, blind: 0 });
    steel(g).box(u, 27.31, f + .68, 6.58, .12, 1.41, .129);
    for (const end of [u - 2.66, u + 2.66]) steel(g).bar([end, 28.38, f], [end, 27.25, f + 1.26], .029, 5);
    g.push(x + side * w / 2, 0, -2, 0, side * rightAngle);
    for (const y of [26.99, 30.44, 33.91]) {
      for (let j = 0; j < 9; j++) glazed(g, r, (j - 4) * 4.09, y, 1.41, 2.31, 1, 2, { frame: ink, z: .08, blind: .22 });
    }
    g.pop();
  }
  g.push(x, 0, b, 0, Math.PI);
  for (const y of [26.41, 29.82, 33.29, 36.83]) for (let i = -2; i <= 2; i++) {
    glazed(g, r, 2.79 * i, y, 1.68, 2.31, 2, 2, { z: .074, blind: .18 });
  }
  g.pop();
  const mesh = add(g, 111, 0, -736, angle);
  mesh.userData.solidWalls = [
    [l + .08, b + .08, l + .08, f - .08, 20.4, 39.2], [l + w - .08, b + .08, l + w - .08, f - .08, 20.4, 39.2],
    [l + .08, b + .08, l + w - .08, b + .08, 20.4, 39.2], [l + .08, f - .08, l + w - .08, f - .08, 20.4, 40.98]
  ];
  mesh.name = 'jackson_ateliers'; mesh.material = lit();
  panel(mesh, 'jackson_ateliers_ghost_sign', x, 40.78, f + .032, 15.39, .96,
    stripe('KNOXVILLE’S MILLION DOLLAR SHOE HOUSE', '#60372f', '#aa9480'));
  for (const [label, y, name] of [['T H E   J A C K S O N   A T E L I E R S', 36.31, 'the_jackson_ateliers'],
    ['S H O E S   A N D   R U B B E R S', 32.26, 'shoes_and_rubbers']]) {
    panel(mesh, name, x, y, f + .044, 15.48, 1.1, stripe(label, '#753b34', '#dfd1b7', true));
  }
  panel(mesh, 'coffee_house', l - .046, 36.2, 19.11, 1.51, 9.73,
    paintSign(136, 935, '#ccc0ab', p => {
      p.fillStyle = '#662d24'; p.font = '900 85px sans-serif';
      [...'COFFEEHOUSE'].forEach((c, i) => p.fillText(c, 68, 49 + i * 84));
    }, 0), -rightAngle);
  panel(mesh, 'shoe_house', l + w + .069, 37.1, -3.82, 34.26, 4.04,
    paintSign(1600, 192, '#763c2f', p => {
      p.fillStyle = '#bda68e'; p.font = 'bold 106px serif';
      p.fillText('KNOXVILLE’S MILLION DOLLAR SHOE HOUSE', 800, 48, 1550);
      p.fillText('HAYNES-HENSON SHOE CO.', 800, 145, 1350);
      fade(p, r, 1600, 192);
    }, 0), rightAngle);
}

function fade(p, r, w, h) {
  for (let i = 0; i < 1900; i++) {
    p.fillStyle = i % 3 ? 'rgba(125,77,50,.19)' : 'rgba(237,216,190,.17)';
    p.fillRect(r() * w, r() * h, 2 + r() * 16, 1 + r() * 5);
  }
}

// Painted return on the warehouse across Jackson. This is the west
// edge of the existing building in its own frame, from the rail end.
function advertisement(add) {
  const g = new Geo(), r = rng(991), turn = rightAngle + .0068;
  g.push(-22.965, 0, 56.52, 0, turn);
  g.set('#814345', .9, 0, 0, 23).box(0, 31.65, .079, 36.7, 15.04, .112);
  brick(g).box(0, 39.41, -.06, 36.71, .86, .45);
  g.set('#57473c', .75).box(0, 39.82, -.07, 36.77, .13, .57);
  for (const x of [-3.82, .36, 5.69]) for (const y of [27.6, 31.22, 34.84]) {
    glazed(g, r, x, y, 1.36, 2.64, 1, 2, { z: .214, frame: '#624639', blind: .16, cloth: '#997960' });
    g.set('#897365', .83).box(x, y + 1.31, .22, 1.53, .18, .26);
  }
  for (const x of [-14.95, -3.96, 11.59]) {
    brick(g).box(x, 39.81, -.36, .62, 1.45, .83);
    g.set('#635d57').box(x, 40.54, -.36, .73, .108, .89);
  }
  g.pop();
  const mesh = add(g, 111, 0, -736, angle);
  mesh.name = 'jackson_coffee_advertisement'; mesh.material = lit();
  const billboard = paintSign(1100, 610, '#6c7880', p => {
    p.fillStyle = '#a9a596'; p.font = '900 434px sans-serif';
    p.fillText('JFG', 573, 285, 946);
    p.fillStyle = '#e3d6b9'; p.fillText('JFG', 538, 250, 946);
    p.font = '900 125px sans-serif'; p.fillText('SPECIAL COFFEE', 550, 523, 1018);
    p.lineWidth = 23; p.strokeStyle = '#d8c9ad'; p.strokeRect(0, 0, 1100, 610);
    fade(p, r, 1100, 610);
  }, 0);
  const band = paintSign(1150, 184, '#707b81', p => {
    p.fillStyle = '#ded0af'; p.font = 'italic bold 109px serif'; p.fillText('The Best Part Of The Meal', 575, 96, 1117);
    p.lineWidth = 20; p.strokeStyle = '#d8c9ad'; p.strokeRect(0, 0, 1150, 184);
    fade(p, r, 1150, 184);
  }, 0);
  const face = (name, x, y, w, h, material) => panel(mesh, name, -22.965 + x * Math.cos(turn) + .17 * Math.sin(turn),
    y, 56.52 - x * Math.sin(turn) + .17 * Math.cos(turn), w, h, material, turn);
  face('jfg_special_coffee', -11.55, 34.72, 13.23, 8.18, billboard);
  face('jfg_painted_slogan', 2.31, 37.74, 14.46, 2.12, band);
}

export function jfg(W, add) {
  factory(W, add);
  ateliers(W, add);
  advertisement(add);
}
