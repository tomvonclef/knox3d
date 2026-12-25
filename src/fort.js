// James White's Fort, 205 East Hill Avenue. The eight gables and log
// stockade replace the single outline that enclosed the entire yard.
// u runs along the street, v from the rear fence towards the main house.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, plank, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { paintSign } from './signs.js';

const X = 743.28, Z = .275, yaw = .445, C = Math.cos(yaw), S = Math.sin(yaw), Q = Math.PI / 2;
const world = (u, v) => [X + C * u + S * v, Z - S * u + C * v];
const wood = (g, c) => g.set(c, .89, 0, 0, 3);
const stone = (g, c = '#968b77') => g.set(c, .92, 0, 0, 15);
const timber = '#574234', shutter = '#543d32', frame = '#49372d';

// House, u, v, rotation, length and depth to the log corners, bottom log,
// surveyed ridge elevation, pitch. The ridge runs the length of each house.
const houses = [
  ['main', -7.44, 19.745, 0, 7.812, 5.914, 28.458, 34.657, .588],
  ['kitchen', -6.044, 11.063, Q, 5.824, 5.477, 28.347, 32.094, .493],
  ['weaving', -10.052, -14.313, Q, 5.667, 4.403, 27.35, 30.944, .527],
  ['smoke', -9.531, -2.377, 0, 4.165, 3.985, 27.716, 31.119, .496],
  ['gift', 11.659, 19.369, Q, 5.607, 4.943, 28.67, 32.737, .652],
  ['office', 11.045, 9.415, -Q, 5.494, 4.898, 28.516, 31.999, .473],
  ['guest', 10.36, -14.72, -Q, 5.991, 5.002, 27.86, 32.132, .504],
  ['smith', 10.509, -5.754, -Q, 6.566, 4.594, 28.047, 31.616, .44]
];
// The north fence is lower and turns in slightly. On the east is a break
// in the pickets behind a truck. Approximate that gate open for visitors.
const stockade = [
  [[-7.899, -16.961], [-3.73, -17.16], [4.71, -16.883], [7.931, -16.871]],
  [[-11.996, -11.532], [-11.58, -4.213]],
  [[-11.317, -.448], [-11.353, 4.888], [-11.718, 7.756], [-11.528, 15.071], [-11.233, 16.865]],
  [[-3.596, 21.835], [3.754, 22.343], [9.233, 21.883]],
  [[13.185, 16.601], [13.341, 12.12]],
  [[13.317, 6.742], [13.001, 4.522]],
  [[12.915, 2.819], [12.721, -2.525]],
  [[12.58, -8.944], [12.729, -11.749]]
];
const well = [-9.592, 2.131];

export function fortWalk() {
  const walls = [];
  const wall = (a, b, h) => walls.push([...world(...a), ...world(...b), 26, h]);
  for (const run of stockade) for (let i = 1; i < run.length; i++) wall(run[i - 1], run[i], 4.73);
  for (const [, u, v, rot, w, d] of [...houses, ['well', ...well, 0, 1.57, 1.81]]) {
    const a = (rot ? d : w) / 2, b = (rot ? w : d) / 2;
    for (const s of [-1, 1]) {
      wall([u - a, v + s * b], [u + a, v + s * b], 8.6);
      wall([u + s * a, v - b], [u + s * a, v + b], 8.6);
    }
  }
  return [[], walls];
}

function shingles(g, w, d, top, pitch) {
  const y = top - pitch * d / 2, a = w / 2;
  for (const s of [-1, 1]) {
    const z = s * d / 2;
    g.set('#66594e', .92, 0, 0, 21);
    plank(g, [-a * s, top, 0], [a * s, top, 0], [a * s, y, z], [-a * s, y, z], .089);
    wood(g, '#55473a').box(0, y - .096, z * .985, w + .026, .142, .091);
    for (const e of [-1, 1]) {
      g.box(a * e, (top + y) / 2 - .093, z / 2, .073, .167, Math.hypot(z, y - top), s * Math.atan(pitch));
    }
  }
  wood(g, '#756555').box(0, top + .008, 0, w + .076, .081, .232);
}

function shell(g, r, w, d, floor, ridge, pitch) {
  const roof = ridge - d * pitch / 2 - .102, height = roof - floor;
  stone(g, '#817562').box(0, floor - .53, 0, w + .035, 1.06, d + .026);
  if (ridge > 34) {
    const blocks = rng(205);
    for (let j = 0; j < 4; j++) {
      const y = floor - .18 * j;
      course(g, blocks, w, y, .18, d / 2 + .018);
      g.push(0, 0, 0, 0, -Q);
      course(g, blocks, d, y, .18, w / 2 + .022);
      g.pop();
    }
  }
  // Pale chinking shows in the gaps between the hewn logs. Their ends
  // project alternately beyond the wall, leaving the notches visible.
  g.set('#ccbea5', .89).box(0, floor + height / 2, 0, w - .095, height, d - .101);
  const n = Math.round(height / .357), h = height / n;
  for (let j = 0; j < n; j++) {
    for (const s of [-1, 1]) {
      const y = floor + (j + .5) * h;
      wood(g, shade(timber, .75 + r() * .46))
        .box(0, y, s * (d / 2 - .043), w + (j % 2 ? .347 : .029), h * (.709 + r() * .135), .169);
      wood(g, shade(timber, .72 + r() * .47))
        .box(s * (w / 2 - .045), y + h * .213, 0, .162, h * (.698 + r() * .123), d + (j % 2 ? .026 : .335));
    }
  }
  for (const s of [-1, 1]) {
    const x = s * w / 2;
    wood(g, '#513e33').tri([x, roof - .041, d / 2 * s], [x, roof - .041, -d / 2 * s], [x, ridge - .037, 0]);
  }
  shingles(g, w + 1.074, d + 1.106, ridge, pitch);
}

function windowBay(g, r, x, sill, w = .69, h = 1.083, panes = 3, detailed = false) {
  const y = sill + h / 2;
  wood(g, shutter).box(x, y, .051, w + .181, h + .188, .169);
  glazed(g, r, x, y, w, h, panes, 4, { z: .146, frame: '#30251f', blind: 0, on: .065 });
  for (const s of [-1, 1]) {
    const q = x + s * (w * .734 + .081);
    wood(g, shade(shutter, .9 + r() * .33)).box(q, y, .116, w * .462, h + .089, .105);
    // Local +x points right on the facade. The braces rise outward.
    wood(g, '#412f27').box(q, y, .178, .048, h * .892, .037, 0, 0, detailed ? -s * .278 : s * .278);
    if (detailed) {
      for (const sign of [-1,1]) {
        const cy = y + sign*h*.355;
        wood(g, shutter).box(q,cy,.197,w*.477,.102,.06);
        const hinge = q-s*w*.223;
        g.set('#352c24',.74,.48).cyl(hinge,cy,.232,.018,.116,8);
        for (const offset of [-1,1])
          g.cyl(q+offset*w*.155,cy,.23,.009,.012,7,1,Q);
      }
    }
  }
  if (detailed) wood(g, frame).box(x,y,.168,w,.046,.068);
  wood(g, frame).box(x, sill - .047, .101, w + .231, .088, .231);
}

export function mainThreshold(g,x,floor) {
  // The shallow threshold rests on the stone plinth. The low side
  // of the lawn is 0.36 m below the bottom log.
  stone(g,'#837868').box(x,floor-.237,.082,1.21,.396,.208);
  stone(g,'#a29581').box(x,floor-.027,.097,1.27,.054,.263);
}

function door(g, r, x, floor, glass = false, main = false) {
  wood(g, frame).box(x, floor + 1.021, .05, 1.182, 2.088, .174);
  if (glass) glazed(g, r, x, floor + .993, .893, 1.893, 3, 6, { z: .153, frame, blind: 0, on: .13 });
  else for (let j = -2; j <= 2; j++) {
    wood(g, shade('#624638', .852 + r() * .267)).box(x + j * .185, floor + .973, .138, .173, 1.934, .042);
  }
  g.set('#926934', .41, .59).cyl(x - .382, floor + 1.031, .218, .045, .119, 7, 1, Math.PI / 2);
  if (main) mainThreshold(g,x,floor); else stone(g).box(x, floor - .128, .168, 1.434, .226, .407);
}

// Staggered stone joints on the exposed faces of the chimney or plinth.
function course(g, r, w, y, h, z) {
  const n = Math.max(2, Math.round(w / .438));
  let left = -w / 2;
  for (let i = 1; i <= n; i++) {
    const right = i === n ? w / 2 : w * (i / n - .5) + (r() - .5) * .144;
    const low = y - h + .014, high = y - r() * .021;
    stone(g, shade('#a39782', .762 + r() * .487)).quad([left, low, z], [right - .015, low, z],
      [right - .015, high, z], [left, high - .013, z]);
    left = right;
  }
}

function stack(g, r, x, floor, top) {
  const n = Math.ceil((top - floor) / .196);
  const blocks = rng(1201);
  for (let i = 0; i < n; i++) {
    const h = (top - floor) / n, y = floor + (i + 1) * h;
    const offset = i < n * .32 ? .453 : i < n * .54 ? .453 * (.54 - i / n) / .22 : 0;
    const w = 1.107 + r() * .076 + offset;
    g.push(x + (r() - .5) * .052, 0, .432);
    stone(g, '#665e52').box(0, y - h / 2, 0, w, h, 1.151);
    course(g, blocks, w, y, h, .581);
    for (const s of [-1, 1]) {
      g.push(0, 0, 0, 0, s * Q);
      course(g, blocks, 1.151, y, h, w / 2 + .006);
      g.pop();
    }
    g.pop();
  }
  stone(g).box(x, top, .429, 1.264, .121, 1.233);
  g.set('#37312e').box(x, top + .063, .429, .872, .014, .817);
}

function condenser(g, x, y) {
  g.set('#b8b3a6', .68, .26).box(x, y + .462, .366, .96, .922, .591)
    .set('#5c5c57', .63, .28).cyl(x + .088, y + .46, .664, .308, .049, 13, 1, Math.PI / 2);
  for (let i = -3; i <= 3; i++) {
    g.set('#8d8e87', .55, .34).box(x + .088, y + .459 + i * .08, .693, Math.sqrt(.378 - .0256 * i * i), .031, .021);
  }
}

function cabin(g, r, [id, u, v, rot, w, d, floor, top, pitch]) {
  g.push(u, 0, v, 0, rot);
  shell(g, r, w, d, floor, top, pitch);
  const front = f => { g.push(0, 0, d / 2); f(); g.pop(); };
  const rear = f => { g.push(0, 0, -d / 2, 0, Math.PI); f(); g.pop(); };
  const end = (s, f) => { g.push(w / 2 * s, 0, 0, 0, s * Q); f(); g.pop(); };
  if (id === 'main') {
    front(() => {
      door(g, r, 0, floor, false, true);
      for (const s of [-1, 1]) {
        windowBay(g, r, s * 2.119, floor + .696, .69, 1.083, 3, true);
        windowBay(g, r, s * 2.119, floor + 2.943, .69, 1.083, 3, true);
      }
      wood(g, '#453326');
      for (let j = -4; j <= 4; j++) g.box(j * .86, floor + 2.346, .073, .105, .147, .198);
    });
    end(1, () => {
      stack(g, r, 0, 27.942, 35.485);
      for (const s of [-1, 1]) {
        windowBay(g, r, s * 1.873, floor + 2.941, .616, 1.083, 3, true);
        windowBay(g, r, s * 1.873, floor + .719, .617, 1.083, 3, true);
      }
    });
    end(-1, () => {
      windowBay(g, r, .12, floor + 2.918, .669);
      condenser(g, -.419, 27.904);
      g.set('#2d2b26', .7, .27).cyl(.883, 30.683, .094, .046, 4.659, 7);
    });
    rear(() => {
      door(g, r, -1.43, floor);
      windowBay(g, r, 1.572, floor + .676);
      for (const s of [-1, 1]) windowBay(g, r, 2.137 * s, floor + 2.972);
    });
  } else if (id === 'gift') {
    front(() => {
      door(g, r, -.074, floor, true);
      stone(g).box(-.076, floor - .284, .412, 1.464, .153, .598);
      wood(g, '#736050').box(-.771, floor + .213, .639, .091, 1.054, .092)
        .box(-.78, floor + .823, .399, .093, .081, .742, .392);
      g.set('#847f73', .79).box(-1.628, floor + 1.281, .085, .923, .643, .163);
      g.set('#b5a491').box(-1.628, floor + 1.282, .113, 1.02, .486, .095);
    });
    rear(() => door(g, r, .099, floor, true));
  } else if (id === 'smoke') {
    front(() => windowBay(g, r, .39, floor + .835, .828, .632, 1));
    end(1, () => door(g, r, -.184, floor));
  } else {
    front(() => {
      door(g, r, -w * .252, floor, id === 'weaving');
      windowBay(g, r, w * .235, floor + .81, .774, .826);
    });
    if (id === 'guest' || id === 'weaving') end(id === 'guest' ? 1 : -1, () => stack(g, r, 0, floor - .756, top + .617));
    if (id === 'office') {
      end(1, () => {
        windowBay(g, r, .119, floor + .764, .799);
        condenser(g, -.557, 28.27);
      });
      wood(g, timber).box(.943, floor + .045, d / 2 + .429, 1.933, .152, .334);
    }
    if (id === 'kitchen') end(1, () => windowBay(g, r, .019, floor + .767, .772));
  }
  g.pop();
}

function fence(g, W, r, a, b) {
  const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv);
  const n = Math.round(len / .181), pitch = len / n;
  const ground = t => W.groundAt(...world(a[0] + t * du, a[1] + t * dv));
  const north = a[1] < -16 && b[1] < -16;
  g.push(a[0], 0, a[1], 0, Math.atan2(-dv, du));
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * pitch, y = ground(x / len), z = (r() - .5) * .079;
    const h = y + (north ? 1.648 : 1.864) + .46 * r(), o = (r() - .5) * .129;
    const t = h - .202 - .105 * r();
    const tip = [x + o * 1.319, h, z + .021];
    const radius = pitch * (.401 + r() * .106);
    const p = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [x + i * radius, z + j * .073]);
    g.set(shade('#6a635c', .437 + .862 * r()), .951);
    for (let j = 0; j < 4; j++) {
      const [l, q] = p[j], [m, k] = p[(j + 1) % 4];
      const v = [l + o, t, q], w = [m + o, t, k];
      g.quad([l, y - .198, q], [m, y - .198, k], w, v).tri(v, w, tip);
    }
  }
  for (const rise of [.256, 1.412]) {
    wood(g, '#564738').bar([0, ground(0) + rise, .056], [len, ground(1) + rise, .056], .092, 5);
  }
  g.pop();
}

function drawWell(g, W) {
  const y = W.groundAt(...world(...well));
  g.push(well[0], y, well[1], 0, Q);
  stone(g).cyl(0, .22, 0, .693, .559, 11, .969);
  wood(g, '#574537').cyl(0, .649, 0, .746, .311, 12);
  g.set('#211c17').cyl(0, .817, 0, .582, .025, 12);
  for (const s of [-1, 1]) {
    wood(g, frame).box(.823 * s, 1.118, 0, .162, 2.374, .171)
      .bar([.826 * s, 1.613, 0], [.826 * s, 2.023, .534], .089)
      .bar([.826 * s, 1.612, 0], [.826 * s, 2.026, -.533], .088);
  }
  wood(g, '#544337').cyl(0, 1.343, 0, .104, 2.056, 9, 1, 0, 0, Q)
    .box(1.017, 1.202, 0, .087, .433, .068)
    .cyl(1.119, 1.011, 0, .041, .24, 6, 1, 0, 0, Q);
  g.set('#968462').cyl(0, 1.333, 0, .13, .201, 9, 1, 0, 0, Q)
    .cyl(0, 1.058, .109, .015, .527, 5);
  shingles(g, 2.371, 2.022, 2.483, .429);
  g.pop();
}

function yard(g, W, r) {
  for (const run of stockade) for (let i = 1; i < run.length; i++) fence(g, W, r, run[i - 1], run[i]);
  // Covered passage between kitchen and main house.
  g.push(-6.072, 0, 15.364);
  shingles(g, 6.744, 3.236, 31.491, .542);
  g.pop();
  drawWell(g, W);
  for (const [u, v, w, rot] of [[-6.817, 2.023, 1.984, Q], [5.622, -4.13, 2.124, Q + .112],
    [7.173, -.688, 2.02, Q], [-.865, -15.484, 1.986, -.023]]) {
    const y = W.groundAt(...world(u, v));
    g.push(u, y, v, 0, rot);
    wood(g, '#72563a').box(0, .427, 0, w, .113, .344);
    for (const s of [-1, 1]) wood(g, timber).box(w * s * .361, .098, 0, .114, .596, .262, 0, 0, s * .178);
    g.pop();
  }
  // Stone ring in the lawn near the blacksmith's shop.
  for (let j = 0; j < 13; j++) {
    const t = j * 2 * Math.PI / 13, u = 2.131 + .617 * Math.cos(t), v = -11.031 - .617 * Math.sin(t);
    stone(g, shade('#a79882', .75 + r() * .45)).box(u, W.groundAt(...world(u, v)) + .036, v, .198, .154, .223, r() * .19, t);
  }
}

// July 2019 views 03, 04 and 23. The two flowering trees overlap the
// east roofs. Map the exposed forks against the lower laser returns,
// independently of the higher canopy on the main tree.
const myrtles = [
  [5.35, -15.26, 34.8, 3.6],
  [10.18, -1.1, 35.99, 3.75]
];

export const fortMyrtles = myrtles.map(([u, v, h, r]) => [...world(u, v), h, r]);

export function fortFoliage(W) {
  const crowns = [
    // Lower boughs along the north and east sides of the large crown.
    [5.14, .27, 35.26, 2.16, 33.36], [7.29, .816, 36.09, 2.178, 32.47],
    [2.21, 2.32, 35.58, 2.59, 32.51], [-1.09, 1.871, 35.12, 2.118, 33.164],
    [7.24, 6.082, 34.92, 2.31, 31.77], [8.54, 9.587, 35.24, 2.592, 31.94]
  ].map(([u, v, h, r, y]) => [...world(u, v), h, r, y]);
  const shrub = (u, v, h, r, off = 0) => {
    const [x, z] = world(u, v), y = W.groundAt(x, z);
    crowns.push([x, z, y + h, r, y + off]);
  };
  // Clipped shrub under the near fork, and the growth around the
  // guest-house chimney and the air conditioner at the office.
  shrub(8.68, -1.6, 2.065, .899);
  shrub(9.174, -1.46, 1.856, .719);
  shrub(8.61, -1.54, 2.184, .898, .672);
  shrub(7.816, -10.287, 2.359, .676);
  shrub(7.921, -10.62, 2.91, .79, 1.015);
  shrub(12.41, -10.48, 4.991, 1.528, 1.62);
  shrub(12.658, -10.862, 5.618, .973, 2.56);
  shrub(12.347, 12.79, .876, .728);
  shrub(11.88, 13.36, .673, .759);
  return crowns;
}

function beds(g, W) {
  const r = rng(719), ground = (u, v) => W.groundAt(...world(u, v));
  for (const [u, v, h, radius] of myrtles) {
    const y = ground(u, v);
    for (let k = 0; k < 5; k++) {
      const a = k * 2.4, x = Math.cos(a), z = Math.sin(a);
      const bend = [u + .39 * x, y + 1.873 + r() * .528, v + .39 * z];
      wood(g, '#80624c').bar([u + .128 * x, y - .086, v + .128 * z], bend, .073, 6, .74, true)
        .bar(bend, [u + 1.851 * x, y + 4.74, v + 1.851 * z], .054, 5, .29, true);
    }
    // Clusters on the ends of the upper shoots, in the same muted
    // pink seen through the courtyard and from the parking lot.
    for (let i = 0; i < 36; i++) {
      const t = i * 2.39996, f = (i + .5) / 36, d = radius * Math.sqrt(1 - f * f);
      const x = u + d * Math.cos(t), z = v + d * Math.sin(t), a = h - 3.7 + f * 3.223;
      g.set(i % 3 ? '#466335' : '#3f592b').dome(x, a - .24, z, .443, 5, 2, .81);
      for (let j = 0; j < 3; j++) {
        const b = j * 2.093 + t;
        g.set(['#c68a8b', '#b75373', '#da9296'][(i + j) % 3])
          .sph(x + .241 * Math.cos(b), a + r() * .143, z + .24 * Math.sin(b), .143 + r() * .082, 4, 2, 1.29);
      }
    }
  }
  // Blade-like foliage by the cabins and the marker on Hill Avenue.
  function tuft(u, v, h, n = 10) {
    const y = ground(u, v);
    for (let i = 0; i < n; i++) {
      const t = i * 2.4, x = Math.cos(t), z = Math.sin(t);
      const f = h * (.45 + r() * .51), d = (.1 + r() * .53) * h;
      const p = [u + x * d * .4, y + f * .755, v + z * d * .4];
      const l = .036 * (1 + r()), a = [p[0] + l * z, p[1], p[2] - l * x], b = [p[0] - l * z, p[1], p[2] + l * x];
      g.set(i % 3 ? '#617446' : '#909f58', .89)
        .tri([u, y - .058, v], a, b)
        .tri(b, a, [u + x * d, y + f * (.62 + .51 * r()), v + z * d]);
    }
  }
  for (const [x, z, h] of [[7.51, -12.35, .654], [7.516, -11.65, .812], [7.39, -10.981, .504],
    [7.741, -5.723, .61], [7.752, -4.316, .411], [7.746, -3.117, .442],
    [8.317, 10.764, .443], [8.389, 11.841, .621], [8.872, 12.651, .916],
    [9.497, 13.016, .948], [10.126, 13.477, .501], [11.162, 13.514, .517]]) tuft(x, z, h);
  for (let i = 0; i < 24; i++) {
    const x = -3.125 + i * .493, z = 22.827 + .49 * r();
    if (x < -2.02 || x > -.682) tuft(x, z, .48 + r() * 1.01);
    const h = ground(x, z);
    stone(g, shade('#746556', .69 + r() * .56)).box(x, h + .041, z + .499,
      .31 + r() * .173, .184 + r() * .094, .253 + .141 * r(), .162 * r(), .52 * r());
  }
  const y = ground(-1.182, 22.957);
  stone(g, '#605844').box(-1.182, y + .173, 22.957, .508, .385, .448)
    .set('#5a4e44', .56, .45).box(-1.182, y + .421, 22.984, .49, .091, .36, .597);
}

function plaques(mesh) {
  const put = (name, x, y, z, w, h, color, draw) => {
    const material = paintSign(Math.round(w * 448), Math.round(h * 448), color, draw, 0);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
    m.name = name;
    m.position.set(x, y, z);
    m.rotation.y = Q;
    m.receiveShadow = true;
    mesh.add(m);
  };
  // Parking side of the guest house. Only the upper left corner of
  // the quilt block is clear in July 2019. Repeat its triangular motif
  // across the parts outside the photograph and behind the vehicles.
  put('fort_guest_house_quilt', 13.026, 29.55, -13.63, 1.86, 1.86, '#f0e6d4', p => {
    const a = p.canvas.width / 4;
    p.translate(2 * a, 2 * a);
    for (let i = 0; i < 4; i++) {
      const tri = (d, tint) => {
        p.fillStyle = tint;
        p.beginPath();
        p.moveTo(-d, -2 * a); p.lineTo(-2 * a, -d); p.lineTo(-d, -d);
        p.fill();
      };
      tri(0, i % 2 ? '#216545' : '#af3938');
      tri(a, '#2b2628');
      p.rotate(Q);
    }
  });
  put('fort_gift_shop', 14.303, 29.951, 20.997, .902, .616, '#867f73', p => {
    p.fillStyle = '#f0e8d9';
    p.font = '29px serif';
    p.fillText('1786', 202, 38);
    p.font = 'bold 33px serif';
    p.fillText("JAMES WHITE'S FORT", 202, 93, 387);
    p.font = 'bold 27px sans-serif';
    p.fillText('205 E. HILL AVE.', 202, 154);
    p.font = '24px sans-serif';
    p.fillText('OPEN        ADMITTANCE', 202, 214);
  });
  put('fort_founder', 13.675, 29.862, 9.411, .545, .686, '#49413a', p => {
    p.fillStyle = '#b4a394';
    p.font = '26px serif';
    p.fillText('JAMES WHITE', 122, 62);
    p.font = '17px serif';
    p.fillText('FOUNDER OF KNOXVILLE', 122, 104, 225);
  });
}

export function fort(W, add) {
  const g = new Geo(), r = rng(1786);
  for (const house of houses) cabin(g, r, house);
  g.set('#594a3d', .57, .318).box(13.582, 29.862, 9.411, .173, .734, .587);
  wood(g, '#26322e').box(12.955, 29.55, -13.63, .128, 1.978, 1.978);
  yard(g, W, r);
  beds(g, W);
  const mesh = add(g, X, 0, Z, yaw);
  mesh.name = 'james_whites_fort';
  mesh.material = lit();
  plaques(mesh);
}
