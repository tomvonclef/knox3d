// Knoxville YWCA on Clinch. The ends span the same width but the two
// returns on Walnut are deeper than a single window bay. Coordinates
// are in the local frame of the measured parapets.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign, signArrow } from './signs.js';

const X = 91.32, Z = -64.18, A = .428, C = Math.cos(A), S = Math.sin(A);
const point = (u, v) => [X + C * u + S * v, Z - S * u + C * v];
const grade = (W, u, v) => W.groundAt(...point(u, v));
const PI = Math.PI, Q = PI / 2;
const W = -11.13, E = 11.08, N = -19.82, STH = 19.79;
const L = -8.10, R = 7.36, NW = -7.48, SW = 6.82;
const shell = [
  [E, N], [W, N], [W, NW], [L, NW], [L, SW], [W, SW],
  [W, STH], [E, STH], [E, SW], [R, SW], [R, NW], [E, NW]
];
const BRICK = '#89513c', BASE = '#978a7d', TRIM = '#d5c6ab', FRAME = '#e5d9c1', METAL = '#474443';
const stone = (G, c = TRIM) => G.set(c, .87, 0, 0, 15);
const brick = (G, c = BRICK) => G.set(c, .91, 0, 0, 16);
function pane(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}

// Pale sash frames separated by a projecting horizontal meeting rail.
// On the gym's rear elevation the windows open at a top hinge.
function sash(G, x, y, w, h, vent = false, awning = false) {
  const rows = h > 2.54 ? 9 : 6, wide = h > 2.35;
  pane(G.set('#483832'), x, y, w + .211, h + .198, .015);
  pane(stone(G), x, y, w + .151, h + .149, .026);
  const k = G.r();
  const glass = shade(wide ? '#506069' : '#485157', .49 + k * .93);
  pane(G.set(glass, .18, .21), x, y, w, h, .038);
  G.set(FRAME, .74, .04);
  for (const d of [-1, 1]) pane(G, x + d * w / 6, y, .026, h + .012, .047);
  for (let j = 1; j < rows; j++) pane(G, x, y - h / 2 + j * h / rows, w, j === 3 ? .058 : .024, .051);
  stone(G).box(x, y - h / 2 - .085, .052, w + .212, .111, .14);
  if (vent) {
    G.set('#685b4c').box(x, y - h / 2 + .457, .071, w - .075, .789, .054);
    for (let i = 0; i < 8; i++) G.set('#b5a58d').box(x, y - h / 2 + .161 + .086 * i, .103, w - .16, .071, .047, -.17);
  }
  if (awning) {
    G.push(x, y + .032, .058, -.55);
    pane(G.set('#36424b', .14, .36), 0, -.291, w, .581, .011);
    G.set('#cec2ac');
    for (let i = 0; i <= 3; i++) pane(G, (i / 3 - .5) * w, -.29, .024, .602, .021);
    for (let j = 0; j <= 2; j++) pane(G, 0, -.291 * j, w, .03, .024);
    G.pop();
  }
}
function quoin(G, x, d) {
  for (let i = 0; i < 29; i++) {
    const y = 34.61 + .462 * i, w = i % 2 ? .38 : .712;
    brick(G, i % 2 ? '#814c38' : '#85503c').box(x + d * w / 2, y, .044, w, .428, .122);
  }
}

function wall(G, l, end, rear) {
  const top = rear ? 48.77 : 49.1;
  pane(stone(G, BASE), l / 2, 31.91, l, 4.86, 0);
  pane(brick(G), l / 2, (34.34 + top) / 2, l, top - 34.34, 0);
  stone(G, '#b3a392').box(l / 2, 34.326, .032, l, .131, .122);
  brick(G, '#754230').box(l / 2, top - .481, .038, l, .431, .108);
  G.set('#595252', .56, .38).box(l / 2, top - .091, -.094, l + .094, .182, .358);
  if (rear) return;
  stone(G, '#c8b69a').box(l / 2, 48.25, .093, l + .18, .175, .319)
    .box(l / 2, 47.96, .058, l + .101, .094, .221);
  const count = Math.round(l / .202);
  for (let j = 0; j < count; j++) {
    const x = l * (j + .5) / count;
    pane(G.set('#c5b59e'), x, 48.087, .106, .159, .134);
    G.quad([x - .053, 48.009, .134], [x + .053, 48.009, .134],
      [x + .053, 48.009, .021], [x - .053, 48.009, .021]);
  }
  stone(G, '#bba58e').box(l / 2, 44.654, .03, l, .137, .113);
  if (end) {
    quoin(G, 0, 1);
    quoin(G, l, -1);
  }
}
function lower(G, x, round) {
  sash(G, x, 35.911, 1.052, 2.113);
  if (round) {
    brick(G, '#9e6250').tor(x, 37.051, .015, .741, .077, 4, 14, 0, 0, 0, PI);
    G.set('#593628').tor(x, 37.037, .036, .637, .026, 4, 14, 0, 0, 0, PI);
  }
  stone(G, '#c1b39c').box(x, 37.396, .054, .142, .464, .138);
  const k = G.r();
  pane(G.set(k < .3 ? '#28292b' : '#383839', .22, .23), x, 33.32, 1.115, .92, .014);
  stone(G, '#726a5b').box(x, 32.84, .028, 1.24, .083, .106);
}
function regular(G, x, ground = true, rounded = false) {
  for (const h of [46.157, 42.957, 39.551]) sash(G, x, h, 1.024, h < 40 ? 2.115 : 1.831);
  if (ground) lower(G, x, rounded);
}

function gateway(G) {
  G.set('#2b241f').box(0, 34.36, .043, 2.19, 3.656, .098);
  for (const s of [-1, 1]) {
    G.set('#352c25', .64, 0, 0, 3).box(s * .46, 34.145, .112, .894, 2.861, .071);
    for (const y of [33.23, 34.53]) G.set('#221d1c').box(s * .46, y, .154, .674, y < 34 ? .62 : 1.303, .032);
    pane(G.set('#212324', .22, .24), s * .46, 35.763, .837, .367, .122);
    stone(G).box(s * 1.229, 34.357, .163, .341, 3.56, .39)
      .box(s * 1.224, 33.082, .194, .465, .731, .488)
      .box(s * 1.224, 33.493, .182, .528, .137, .532)
      .box(s * 1.224, 35.922, .181, .49, .144, .454);
    for (let j = -2; j <= 2; j++) stone(G, '#baac96').box(s * 1.223 + .054 * j, 34.684, .361, .025, 2.191, .028);
    G.set('#5f5a50', .58, .51).bar([s * 1.754, 35.7, .021], [s * 1.754, 35.665, .378], .025, 5)
      .cyl(s * 1.754, 35.583, .371, .146, .097, 6, .31)
      .cyl(s * 1.754, 35.316, .371, .1, .048, 6);
    G.set('#bdb59e', .36, .1, -.69).cyl(s * 1.754, 35.447, .371, .077, .238, 6, 1.4);
  }
  stone(G).box(0, 36.201, .203, 2.94, .456, .388)
    .box(0, 36.496, .203, 3.101, .121, .52)
    .box(0, 36.707, .214, 3.23, .184, .546);
  for (const s of [-1, 1]) stone(G).sph(1.212 * s, 36.201, .413, .121, 9, 5, 1.05);
  for (let i = -7; i <= 7; i++) stone(G).box(.204 * i, 36.592, .415, .092, .127, .126);
  G.set('#61574b').tri([-1.51, 36.769, .234], [1.51, 36.769, .234], [0, 37.71, .234]);
  for (const s of [-1, 1]) {
    stone(G).bar([0, 37.732, .283], [1.605 * s, 36.746, .283], .169, 4);
    for (let j = 1; j <= 6; j++) stone(G).box(.218 * j * s, 37.506 - .133 * j, .353, .105, .099, .108);
  }
  G.set('#6a5946', .63, .67).cyl(1.718, 34.899, .031, .113, .048, 14, 1, Q);
  G.set('#3f4341', .63, .53).box(-1.78, 34.27, .091, .573, 1.15, .089);
}

function front(G, l) {
  for (let j = -3; j <= 3; j++) {
    const x = l / 2 + j * 3.067;
    regular(G, x, !!j, Math.abs(j) === 2);
    if (Math.abs(j) !== 2) continue;
    G.set('#362f2a', .58, .51).box(x, 34.824, .244, 1.412, .046, .052)
      .box(x, 34.387, .244, 1.412, .049, .05);
    for (let k = -4; k <= 4; k++) G.box(x + k * .166, 34.613, .242, .017, .464, .022);
  }
  G.push(l / 2, 0, 0);
  gateway(G);
  G.pop();
}

function waist(G, l) {
  const gap = l / 5;
  for (let i = 0; i < 5; i++) {
    const x = gap * (i + .5);
    regular(G, x, i !== 2, true);
    if (i !== 2) continue;
    G.set('#392c23', .71, 0, 0, 3).box(x, 36.02, .071, 1.117, 3.292, .151);
    stone(G).box(x, 37.692, .059, 1.323, .12, .172);
    for (const d of [-1, 1]) {
      stone(G).box(x + .607 * d, 36.021, .069, .103, 3.224, .136);
      G.set('#27231d').box(x + d * .38, 35.877, .168, .054, .195, .063);
      G.set('#50443c').cyl(x + d * .916, 36.48, .159, .15, .094, 5, .54);
      G.set('#c5b494', .43, .11, -.51).cyl(x + d * .916, 36.28, .159, .09, .314, 5, 1.36);
    }
  }
}

function gym(G, l, rear) {
  const n = rear ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * l / n;
    sash(G, x, rear ? 38.026 : 37.994, 1.22, rear ? 3.174 : 2.844, !rear && (i === 0 || i === 3));
    if (rear) {
      stone(G, '#a99175').box(i * l / n, 41.44, .049, .323, 14.275, .136);
      brick(G, '#724737').box(x, 40.847, .068, l / n, .121, .149);
    } else stone(G, '#c0ab91').box(x, 40.695, .047, 1.22, .688, .108);
    for (const h of [42.957, 46.157]) {
      if (rear && !i) continue;
      if (rear && i === 3) {
        for (const d of [-1, 1]) sash(G, x + d * .711, h, .91, 1.851, false, true);
      } else sash(G, x, h, 1.092, 1.869, false, rear && i < 6 && (h > 45 || i % 2 === 0));
    }
  }
  if (rear) {
    stone(G, '#a99175').box(l - .16, 41.44, .051, .318, 14.27, .139);
    G.set(METAL, .51, .47).cyl(1.192, 40.614, .183, .069, 16.343, 7);
  }
}

function elevation(G, l, k) {
  const main = k === 0, side = k === 1 || k === 11, rear = k === 6;
  wall(G, l, main || side || k === 5 || k === 7, rear);
  if (main) front(G, l);
  else if (side) {
    for (let j = 0; j < 4; j++) regular(G, l * (j + .5) / 4);
  } else if (k === 3 || k === 9) waist(G, l);
  else if (k === 5 || k === 7 || rear) gym(G, l, rear);
  else regular(G, l / 2, false);
}

// The flight recorded an L-shaped rooftop room on the north block.
// Equipment on the south side follows the newer aerial.
function roof(G) {
  for (const [a, b, x, z, h] of [[W, E, N, NW, 48.43], [L, R, NW, SW, 48.49], [W, E, SW, STH, 48.43]]) {
    G.set('#c9c6b9', .9).box((a + b) / 2, h - .086, (x + z) / 2, b - a, .172, z - x);
  }
  for (const [x, z, w, d] of [[-1.42, -5.996, 9.33, 4.455], [-2.348, -2.437, 3.52, 2.7]]) {
    brick(G, '#82503b').box(x, 49.52, z, w, 2.487, d);
    G.set('#9d9a90').box(x, 50.77, z, w + .133, .145, d + .133);
  }
  stone(G, '#c3b6a0').box(-5.511, 50.994, -8.01, .546, 1.17, .842)
    .box(-5.511, 51.593, -8.01, .695, .111, .961);
  for (const [x, z, w, d] of [[1.63, -14.46, 3.34, 1.226], [2.92, -11.43, 1.78, 2.54], [2.09, -5.91, 1.626, 2.06],
    [-5.487, 9.136, 1.568, 1.528], [-3.38, 9.138, 1.57, 1.532], [-.99, 12.528, 3.539, 1.379]]) {
    const y = z === -5.91 ? 50.843 : 48.43;
    G.roofUnit(() => {
      G.set('#a3a098', .7, .19).box(x, y + .543, z, w, 1.091, d)
        .set('#d2d2c9', .71, .18).box(x, y + 1.133, z, w + .076, .112, d + .076);
      const n = w > 3 ? 2 : 1;
      for (let j = 0; j < n; j++) G.set('#575b5d', .47, .46)
        .cyl(x + w * ((j + .5) / n - .5), y + 1.199, z, .483, .047, 10);
    });
  }
}

// The side entrance sits well above Walnut Street. The Clinch entrance
// is near pavement level, just behind the fluted pilasters.
const flight = [-12.416, L - .16], center = (NW + SW) / 2;
const blade = [-10.99, 26.421], noEntry = [-6.01, -22.36], noLeft = [-12.81, -19.14];
const bladeY = 35.40;
const pole = [-1.76, -22.51], finger = [-2.14, 35.41, -22.25, -2.169];
function lamp(G, world) {
  const y = grade(world, ...pole);
  G.push(pole[0], 0, pole[1]);
  G.set('#2a2929', .59, .42).cyl(0, y + .103, 0, .227, .241, 9)
    .cyl(0, (y + 42.44) / 2, 0, .129, 42.44 - y, 9, .624)
    .cyl(0, 42.442, 0, .112, .115, 9)
    .bar([0, 42.407, 0], [0, 43.093, -2.491], .063, 8, .73)
    .bar([0, 42.007, 0], [0, 42.814, -1.49], .027, 6)
    .box(0, 43.124, -2.67, .314, .128, .753, .11);
  G.set('#dbd9bf', .51, .08, -.82).box(0, 43.055, -2.67, .27, .031, .594, .11);
  G.pop();
  G.push(finger[0], finger[1], finger[2], 0, finger[3]);
  G.set('#203648').box(0, 0, 0, .655, 1.099, .032);
  for (const y of [-.263, .263]) G.set('#554f47', .5, .43).box(-.262, y, -.028, .444, .038, .036);
  G.pop();
}

function pavement(G, world) {
  lamp(G, world);
  const [a, b] = flight, low = grade(world, a, center) + .054, run = (b - a) / 12;
  for (let i = 0; i < 12; i++) {
    const x = a + (i + .5) * run;
    const y = low + (34.36 - low) * (i + 1) / 12;
    stone(G, BASE).box(x, y - 1.54, center, run + .008, 3.08, 2.108);
  }
  for (const d of [-1, 1]) {
    const v = center + d * 1.037;
    G.set(METAL, .52, .44).bar([a, low + .96, v], [b, 35.284, v], .028, 6);
    for (const f of [0, .5, 1]) {
      const x = a + f * (b - a), y = low + (34.36 - low) * f;
      G.cyl(x, y + .467, v, .024, 1.024, 6);
    }
  }
  stone(G, '#a79180').box(-8.196, 32.96, center, .219, 2.801, 2.108);
  const [x, z] = blade, y = grade(world, x, z);
  G.set('#2b2c2b', .5, .32).cyl(x, (y + 37.187) / 2, z, .05, 37.187 - y, 7)
    .cyl(x, y + .329, z, .11, .725, 8, .59).sph(x, 37.212, z, .063, 7, 4);
  G.set('#17416a').box(x + .173, bladeY, z, 1.152, 2.796, .079);
  for (const [i, [u, v]] of [noEntry, noLeft].entries()) {
    const h = grade(world, u, v);
    G.set('#878c88', .54, .41).cyl(u, h + 1.29, v, .031, 2.661, 6)
      .box(u, h + 2.401, v, .771, .771, .041, 0, i ? Q : 0);
  }
}

function signs(mesh, world) {
  function plate(name, x, y, z, w, h, a, mat) {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    sign.name = name; sign.position.set(x, y, z); sign.rotation.y = a; mesh.add(sign);
  }
  // The seven rows and arrows are clear, but the destination names
  // on the narrow Clinch guide are indistinct in the 2025 view.
  const guide = paintSign(280, 464, '#1c3453', p => {
    p.fillStyle = '#739390'; p.fillRect(0, 0, 280, 54);
    p.fillStyle = '#647e3f'; p.fillRect(0, 158, 280, 104);
    p.fillStyle = '#d0dbc8';
    for (let i = 0; i < 7; i++) {
      const y = 54 + i * 52;
      p.fillRect(0, y, 280, 2);
      signArrow(p, i < 4 ? 25 : 253, y + 26, 35, i < 2 ? 'up' : i < 4 ? 'left' : 'right');
      p.fillRect(i < 4 ? 62 : 27, y + 22, 103 + (i % 3) * 19, 7);
    }
  }, 0);
  plate('clinch_wayfinding', finger[0] - .022, finger[1], finger[2] - .015, .647, 1.092, finger[3], guide);
  const way = paintSign(414, 1000, '#15365d', p => {
    p.textAlign = 'left'; p.fillStyle = '#f2f0e8'; p.font = '51px sans-serif';
    for (const [text, y] of [['Knoxville', 92], ['Convention', 158], ['Center', 224],
      ['UT Conference', 343], ['Center', 409], ['YMCA', 532]]) p.fillText(text, 31, y, 365);
    signArrow(p, 88, 635, 119, 'left');
    p.fillStyle = '#407da1'; p.beginPath(); p.moveTo(0, 1000);
    p.quadraticCurveTo(247, 999, 414, 879); p.lineTo(414, 1000); p.fill();
  }, 0);
  plate('walnut_wayfinding', blade[0] + .173, bladeY, blade[1] + .047, 1.14, 2.781, 0, way);
  const notice = paintSign(200, 384, '#e9e8de', p => {
    p.fillStyle = '#be472b'; p.font = 'bold 58px sans-serif'; p.fillText('ywca', 100, 63);
    p.fillStyle = '#737972';
    for (let i = 0; i < 9; i++) p.fillRect(23, 128 + 23 * i, i % 3 ? 151 : 112, 4);
  }, 0);
  plate('ywca_notice', 1.755, 34.27, N - .147, .491, 1.045, PI, notice);
  const stop = paintSign(320, 320, '#eeeede', p => {
    p.fillStyle = '#9b1716'; p.beginPath(); p.arc(160, 160, 153, 0, 2 * PI); p.fill();
    p.fillStyle = '#fbf9f2'; p.fillRect(34, 137, 252, 46);
    p.font = 'bold 38px sans-serif'; p.fillText('DO NOT', 160, 87); p.fillText('ENTER', 160, 234);
  }, 0);
  plate('clinch_do_not_enter', noEntry[0], grade(world, ...noEntry) + 2.401, noEntry[1] - .027, .76, .76, PI, stop);
  const turn = paintSign(320, 320, '#f7f6eb', p => {
    p.strokeStyle = '#20201e'; p.lineWidth = 28;
    p.beginPath(); p.moveTo(206, 263); p.lineTo(206, 135); p.lineTo(104, 135); p.stroke();
    p.beginPath(); p.moveTo(140, 84); p.lineTo(90, 135); p.lineTo(140, 186); p.stroke();
    p.strokeStyle = '#9b2019'; p.lineWidth = 25;
    p.beginPath(); p.arc(160, 160, 138, 0, 2 * PI); p.stroke();
    p.beginPath(); p.moveTo(58, 58); p.lineTo(262, 262); p.stroke();
  }, 0);
  plate('walnut_no_left_turn', noLeft[0] - .027, grade(world, ...noLeft) + 2.401, noLeft[1], .76, .76, -Q, turn);
}
export function ywcaWalk(world) {
  const [a, b] = flight, lo = grade(world, a, center) + .054;
  const deck = [a, b].flatMap((x, i) => {
    const [u, v] = point(x, center);
    return [u, i ? 34.36 : lo, v];
  });
  const fences = [];
  for (const s of [-1, 1]) {
    const v = center + 1.037 * s;
    fences.push([...point(a, v), ...point(b, v), lo - .28, 3.45]);
  }
  for (const [x, z] of [blade, noEntry, noLeft, pole]) {
    fences.push([...point(x - .074, z), ...point(x + .074, z), grade(world, x, z) - .12, 3.35]);
  }
  return [[[...deck, 2.108]], fences];
}

export function ywca(world, add) {
  const G = new Geo();
  G.r = rng(702);
  const walls = [];
  shell.forEach((a, i) => {
    const b = shell[(i + 1) % shell.length];
    face(G, a, b, l => elevation(G, l, i));
    walls.push([...a, ...b, 29.48, i === 6 ? 48.77 : 49.10]);
  });
  roof(G);
  pavement(G, world);
  const mesh = add(G, X, 0, Z, A);
  mesh.material = lit();
  mesh.name = 'knoxville_ywca';
  mesh.userData.solidWalls = walls;
  signs(mesh, world);
}
