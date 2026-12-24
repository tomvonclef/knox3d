// Blount Mansion and the Craighead-Jackson House on Hill Avenue. Roof planes
// and chimney caps measured in 2584597SW. Heights use the city's river datum.
// Each frame follows its own ridge. The long windows face local -z.
import * as T from 'three';
import { Geo } from './common.js';
import { paintSign } from './signs.js';

const MANSION = .466, JACKSON = .407 + Math.PI / 2;
const world = (a, x, z) => [510 + Math.cos(a) * x + Math.sin(a) * z, 193 - Math.sin(a) * x + Math.cos(a) * z];
const cream = '#ddd0b2', trim = '#eee7d7', brown = '#402d2b', iron = '#393839', brick = '#6b382c';
const wall = (g, masonry) => masonry ? g.set(brick, .91, 0, 0, 16) : g.set(cream, .87, 0, 0, 17);

// Pitched roof with a thin ridge, fascia boards and a gable at each end.
// The rise and run are to the outer edge of the eaves, past the clapboards.
function house(g, l, r, f, b, base, sill, eave, peak, masonry = false) {
  const x = (l + r) / 2, z = (f + b) / 2, w = r - l, d = b - f;
  const run = d / 2 + (masonry ? .76 : .28), rise = peak - eave;
  const rake = Math.atan2(rise, run), length = Math.hypot(run, rise);
  const cap = eave + rise * (1 - d / (2 * run)) - .035;
  g.set('#795440', .92, 0, 0, 16).box(x, (base + sill) / 2, z, w + .04, sill - base, d + .04);
  wall(g, masonry).box(x, (sill + cap) / 2, z, w, cap - sill, d);
  for (const side of [-1, 1]) {
    const u = side < 0 ? l : r;
    wall(g, masonry).tri([u, cap, z - side * d / 2], [u, peak - .04, z], [u, cap, z + side * d / 2]);
    g.set(masonry ? '#5a5b61' : '#807c7a', .91, 0, 0, 21)
      .box(x, (peak + eave) / 2 - .055, z + side * run / 2, w + .28, .115, length + .05, side * rake);
    g.set(trim, .78).box(x, eave - .13, z + side * (run - .065), w + .24, .17, .14);
    g.set(iron, .58, .42).box(x, eave - .085, z + side * run, w + .31, .088, .075);
    for (const end of [l, r]) {
      const a = end === l ? -1 : 1;
      g.set(trim, .79).box(end + a * .094, (peak + eave) / 2 - .156, z + side * run / 2, .066, .147, length, side * rake);
      if (!masonry) g.box(end, (sill + cap) / 2, z + side * d / 2, .1, cap - sill, .1);
    }
  }
  g.set('#686766', .83).box(x, peak, z, w + .31, .08, .16);
}

function chimney(g, x, z, low, high, width, depth) {
  g.set('#7e4030', .9, 0, 0, 16)
    .box(x, (low + high) / 2, z, width, high - low, depth)
    .box(x, high - .195, z, width + .09, .106, depth + .09)
    .box(x, high - .076, z, width + .15, .084, depth + .15);
  g.set('#433a36', .88).box(x, high + .012, z, width * .72, .03, depth * .72);
}

function pane(g, x, y, z, width, height, color) {
  const w = width / 2;
  g.set(color, .6).quad([x - w, y, z], [x - w, y + height, z], [x + w, y + height, z], [x + w, y, z]);
}

// Raised fields on the State Street shutters and front door, viewed
// from local -z. The top field is the shortest in both sets of three.
export function jacksonPanels(g, x, bottom, z, w, h, door = false) {
  const fields = door ? [[.125, .41], [.494, .78], [.831, .94]]
    : [[.09, .37], [.43, .71], [.778, .947]];
  const half = w * (door ? .368 : .343);
  for (const [low, high] of fields) {
    const a = bottom + h * low, b = bottom + h * high;
    const frame = (pad, depth) => [
      [x - half + pad, a + pad, depth], [x - half + pad, b - pad, depth],
      [x + half - pad, b - pad, depth], [x + half - pad, a + pad, depth],
    ];
    const outer = frame(0, z), inner = frame(.014, z - .014);
    g.set('#d9d3c5', .78);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      g.quad(outer[i], outer[j], inner[j], inner[i]);
    }
    g.set(trim, .78).quad(...inner);
  }
}

// Local -z faces out. Divided lights sit slightly behind their meeting rails.
function sash(g, x, z, angle, y, height, pale = false, width = .86) {
  const h = height, w = width, half = w / 2;
  g.push(x, y, z, 0, angle);
  g.set(trim, .76).box(0, h / 2, -.034, w + .105, h + .12, .086).box(0, -.055, -.086, w + .18, .072, .17);
  g.set('#22292c', .18, .35).box(0, h / 2, -.078, w, h, .021);
  const rows = pale ? h > 1.5 ? 6 : 5 : 4, columns = pale ? 4 : 3;
  for (let i = 1; i < columns; i++) pane(g, w * (i / columns - .5), 0, -.098, .038, h, trim);
  for (let i = 1; i < rows; i++) {
    const th = i === Math.floor(rows / 2) ? .054 : .038;
    pane(g, 0, h * i / rows - th / 2, -.107, w, th, trim);
  }
  const sw = half * .93;
  for (const s of [-1, 1]) {
    const at = s * (half + .084 + sw / 2);
    g.set(pale ? trim : brown, .75).box(at, h / 2, -.043, sw, h + .14, .072);
    if (pale) jacksonPanels(g, at, -.07, -.08, sw, h + .14);
    else for (let i = 0; i < 3; i++) {
      const dh = (h + .12) / 3;
      pane(g, at, -.02 + i * dh, -.087, sw - .086, dh - .08, '#302527');
    }
  }
  if (pale) lintel(g, w, h);
  g.pop();
}

function lintel(g, w, h) {
  const t = w / 2 + .08;
  g.set('#ded2bd', .9).quad([-t, h + .066, -.068], [-t - .105, h + .334, -.068],
    [t + .105, h + .334, -.068], [t, h + .066, -.068]);
}

function door(g, x, z, angle, bottom, pale = false) {
  g.push(x, bottom, z, 0, angle);
  g.set(trim, .75).box(0, 1.165, -.045, 1.15, 2.42, .11);
  g.set(pale ? trim : brown, .79).box(0, .995, -.096, .994, 2.03, .051);
  for (const e of [-1, 1]) {
    if (pale) jacksonPanels(g, e * .228, -.02, -.122, .456, 2.03, true);
    else for (let i = 0; i < 3; i++) pane(g, e * .228, .126 + i * .64, -.132, .363, .52, '#312124');
  }
  pane(g, 0, 2.065, -.115, .97, .25, '#23282a');
  for (const u of [-.24, 0, .24]) pane(g, u, 2.065, -.123, .024, .25, trim);
  g.set(iron, .38, .55).sph(pale ? -.389 : .389, .976, -.16, .044, 6, 4);
  if (pale) {
    g.sph(0, 1.475, -.165, .035, 7, 5)
      .bar([0, 1.48, -.165], [.032, 1.573, -.198], .014, 6)
      .bar([.032, 1.573, -.198], [0, 1.644, -.167], .014, 6)
      .box(0, 1.645, -.156, .067, .025, .041)
      .box(-.39, 1.046, -.143, .08, .023, .035);
    lintel(g, 1.01, 2.335);
  }
  g.pop();
}

// The middle block is two storeys high. The end rooms have different
// pitches and depths. All three align on the Hill Avenue side.
function mansion(g) {
  house(g, -5.36, 4.19, -3.24, 3.77, 20.5, 23.54, 29.66, 32.12);
  house(g, 4.17, 12.14, -3.25, 3.65, 19.9, 23.51, 26.63, 29.01);
  house(g, -11.72, -5.34, -3.23, 1.86, 21.6, 23.56, 26.32, 28.43);
  chimney(g, 4.72, .31, 28.1, 33.09, .98, 1.58);
  chimney(g, 12.34, .37, 20.9, 30.13, .78, 1.47);
  chimney(g, -11.81, -.61, 22, 29.08, .67, 1.18);
  for (const x of [-3.9, -1.08, 1.83]) sash(g, x, -3.24, 0, 27.58, 1.28);
  for (const x of [-1.08, 1.83]) sash(g, x, -3.24, 0, 24.36, 1.42);
  for (const x of [8.03, 10.18]) sash(g, x, -3.25, 0, 24.3, 1.44);
  for (const x of [5.68, 8.17, 10.68]) sash(g, x, 3.65, Math.PI, 24.28, 1.46);
  for (const x of [8.17, 10.68]) sash(g, x, 3.68, Math.PI, 21.92, 1.16, false, .79);
  for (const x of [-9.65, -7.1]) sash(g, x, -3.23, 0, 24.32, 1.42);
  door(g, -3.9, -3.24, 0, 23.55);
  door(g, 5.13, -3.25, 0, 23.53);
  for (const x of [-3.9, 5.13]) {
    g.set('#78554a', .88, 0, 0, 16).box(x, 23.06, -3.64, 1.62, .87, .81).box(x, 22.98, -4.22, 1.81, .66, .38);
  }
  for (const x of [-3.87, -.82, 2.29]) {
    sash(g, x, 3.77, Math.PI, 27.58, 1.28);
    sash(g, x, 3.77, Math.PI, 24.26, 1.47);
  }
  for (const x of [-10.16, -7.33]) sash(g, x, 1.86, Math.PI, 24.19, 1.44);
  for (const x of [-5.35, 4.18]) {
    g.set('#5e5a54', .56, .44).cyl(x, 26.45, -3.34, .046, 6.93, 7);
    g.bar([x, 29.65, -3.53], [x, 29.21, -3.34], .056, 6);
  }
}

// The kitchen and the reconstructed governor's office run across the
// main roof. The cooling room between the house and office is half buried.
function gardenBuildings(g) {
  g.push(0, 0, 0, 0, Math.PI / 2);
  house(g, -10.96, -4.32, -10.03, -4.56, 20.86, 22.63, 25.14, 27.29);
  sash(g, -9.16, -10.03, 0, 23.31, 1.23, false, .72);
  door(g, -6.04, -10.03, 0, 22.61);
  for (const x of [-9.19, -5.98]) sash(g, x, -4.56, Math.PI, 23.32, 1.23, false, .73);
  house(g, -21.35, -14.25, 6.38, 11.06, 18.2, 20.67, 24.1, 25.56);
  for (const x of [-19.42, -16.04]) {
    sash(g, x, 6.38, 0, 21.61, 1.22, false, .73);
    sash(g, x, 11.06, Math.PI, 21.61, 1.22, false, .73);
  }
  door(g, -14.25, 8.72, -Math.PI / 2, 20.67);
  g.set('#885d48', .87, 0, 0, 16).box(-14.1, 20.44, 8.72, .35, .38, 1.21);
  chimney(g, -21.49, 8.72, 18.55, 26.72, .87, 1.02);
  g.pop();

  // Tapered shoulders of the kitchen's external fireplace.
  g.set('#924e38', .91, 0, 0, 16).box(-7.28, 22.65, 11.28, 3.21, 3.45, .94);
  for (const s of [-1, 1]) {
    const z = 11.28 + s * .47, u = -7.28 + s * 1.605, v = -7.28 + s * .595;
    g.quad([-7.28 - s * 1.605, 24.375, z], [u, 24.375, z], [v, 25.86, z], [-7.28 - s * .595, 25.86, z])
      .quad([u, 24.375, z], [u, 24.375, 11.28 - s * .47], [v, 25.86, 11.28 - s * .47], [v, 25.86, z]);
  }
  chimney(g, -7.28, 11.28, 25.86, 28.75, 1.19, .94);

  g.push(0, 0, 0, 0, Math.PI / 2);
  house(g, -10.73, -7.21, 6.99, 9.52, 20.5, 21.79, 21.84, 23.06);
  g.pop();
  g.set(trim, .84).box(8.25, 20.96, 10.78, 1.03, 1.73, .11);
  g.set('#231b18', .94).box(8.25, 20.92, 10.842, .89, 1.71, .022);
  for (const x of [7.68, 8.82]) g.set(brick, .9, 0, 0, 16).box(x, 20.64, 11.26, .21, .53, 1.03);
}

// State Street. The brick core measures 44 by 22 ft 10 in on the HABS
// floor plan. The white shutters and unroofed steps follow the 2025 photo.
const stepX = 9.64, landing = 22.46, front = 25.03, back = 31.99;
const porch = [2.24, 11.75, 35.18];
const stair = [4.63, 8.67, 33.35, 34.65];
// Hill Avenue turns slightly relative to the house. Six posts in the
// April 2025 view set the bay lengths and the shallow rise along the walk.
export function hillRail(W, bay) {
  const posts = [20.58, 23.14, 26.34, 29.24, 32.30, 35.38];
  const at = z => {
    const x = 16.8 + (z - 20) * .1016;
    return [x, 22.56 + (z - 20.58) * .0115, z, W.groundAt(...world(JACKSON, x, z))];
  };
  for (let i = 1; i < posts.length; i++) bay(at(posts[i - 1]), at(posts[i]), i === 1);
}

function hillGuard(g, W) {
  hillRail(W, (a, b, first) => {
    const point = (t, h) => a.slice(0, 3).map((n, i) => n + (b[i] - n) * t + (i === 1 ? h : 0));
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const low = Math.min(a[3], b[3]) - .16;
    const edge = (p, d, y) => [p[0] + d, y, p[2] - .1016 * d];
    const l = edge(a, -.09, a[1]), r = edge(a, .09, a[1]);
    const u = edge(b, -.09, b[1]), v = edge(b, .09, b[1]);
    g.set('#766f66', .94).quad(l, u, v, r);
    for (const [p, q] of [[l, r], [r, v], [v, u], [u, l]]) {
      g.quad(p, q, [q[0], low, q[2]], [p[0], low, p[2]]);
    }
    g.set('#272930', .54, .54);
    for (const h of [.044, 1.052]) g.bar(point(0, h), point(1, h), .019, 6);
    if (first) g.bar(point(0, 0), point(0, 1.06), .026, 6);
    g.bar(point(1, 0), point(1, 1.06), .026, 6);
    const count = Math.round(length / .136);
    for (let i = 1; i < count; i++) g.bar(point(i / count, .044), point(i / count, 1.052), .011, 4);
  });
}

function jackson(g, W) {
  hillGuard(g, W);
  house(g, 2.21, 15.63, front, back, 18.95, 20.94, 28.54, 31.09, true);
  for (const x of [4.31, 7.03, stepX, 13.19]) {
    sash(g, x, front, 0, 26.21, 1.38, true, .84);
    if (x !== stepX) sash(g, x, front, 0, 23.15, 1.7, true, .88);
  }
  door(g, stepX, front, 0, landing, true);
  for (const end of [2.21, 15.63]) {
    const side = end > 9 ? 1 : -1, angle = -side * Math.PI / 2;
    chimney(g, end - side * .16, 28.51, 20.95, 31.81, .88, 1.57);
    for (const z of [27.51, 29.51]) {
      g.push(end, 29.21, z, 0, angle);
      g.set(trim, .78).box(0, 0, -.06, .48, .65, .09);
      for (let i = -4; i <= 4; i++) pane(g, 0, .061 * i - .022, -.12, .386, .044, '#40403a');
      g.pop();
    }
    if (side < 0) for (const z of [26.81, 30.25]) sash(g, end, z, angle, 23.15, 1.7, true);
    g.set('#53545a', .46, .48)
      .cyl(end, 24.56, front - .12, .062, 8.06, 7)
      .bar([end, 28.22, front - .12], [end, 28.52, front - .73], .061, 6);
  }
  for (const z of [front, back]) {
    const s = z === front ? -1 : 1;
    g.set(trim, .73)
      .box(8.92, 28.38, z + s * .32, 13.48, .22, .76)
      .box(8.92, 28.18, z + s * .116, 13.5, .19, .28);
    for (let i = 0; i < 93; i++) g.box(2.32 + .143 * i, 28.059, z + s * .091, .073, .09, .15);
  }
  // The rise in the sidewalk leaves only four risers up to the front door.
  for (let i = 0; i < 4; i++) {
    const top = landing - i * .157;
    g.set('#884937', .92, 0, 0, 16).box(stepX, (top + 21.42) / 2, front - .2 - i * .39, 1.82, top - 21.42, .39);
  }
  for (const x of [stepX - .86, stepX + .86]) {
    g.set(iron, .45, .52)
      .bar([x, landing + .84, 24.84], [x, landing + .36, 23.63], .024, 6)
      .cyl(x, landing + .389, 24.84, .019, .93, 6)
      .cyl(x, landing - .084, 23.63, .019, .93, 6);
  }

  // A shed roof and a second, raised porch stand over the falling garden.
  for (const x of [4.8, 8.69, 13.26]) {
    if (x === 13.26) {
      sash(g, x, back, Math.PI, 26.21, 1.38, true);
      sash(g, x, back, Math.PI, 23.15, 1.7, true);
    } else {
      // Two bays above the porch have their shutters closed.
      for (const y of [26.21, landing]) {
        const h = y === landing ? 2.16 : 1.38;
        g.push(x, y, back, 0, Math.PI);
        for (const side of [-1, 1]) {
          const at = side * .237;
          g.set(trim, .8).box(at, h / 2, -.055, .463, h + .12, .103);
          for (let j = 0; j < 3; j++) {
            const bottom = h * j / 3;
            pane(g, at, bottom, -.115, .34, h / 3 - .055, '#a49b88');
            pane(g, at, bottom + .024, -.124, .3, h / 3 - .103, '#d9d1c2');
          }
        }
        lintel(g, .89, h);
        g.pop();
      }
    }
  }
  const [a, b, z] = porch, w = b - a, d = z - back, x = (a + b) / 2;
  g.set('#d6cebc', .91, 0, 0, 23).box(6.26, 20.54, back + .02, 8.12, 3.24, .08);
  for (const u of [3.27, 5, 8.37]) {
    g.set('#dad4c3', .88).box(u, 20.86, back + .086, 1, 2.14, .086);
    for (let i = -3; i <= 3; i++) g.set('#c8b9a2', .87).box(u + .129 * i, 20.83, back + .135, .119, 2.06, .027);
    for (const y of [20.41, 21.58]) g.set(iron, .75).box(u + .34, y, back + .16, .24, .036, .025);
  }
  porchFloors((l, r, f, t) => g.set(trim, .73).box((l + r) / 2, landing - .2, (f + t) / 2, r - l, .4, t - f));
  const [low, high, near, far] = stair, run = (high - low) / 16, rise = .17;
  for (let i = 0; i < 16; i++) {
    g.set('#72655c', .85).box(high - run * (i + .5), landing - rise * i - .04, (near + far) / 2, run, .08, far - near);
  }
  for (const v of [near, far]) g.set(trim, .85).box((low + high) / 2, landing - 8 * rise, v,
    16 * Math.hypot(run, rise), .22, .09, 0, 0, Math.atan2(rise, run));
  g.set(trim, .73).box(x, 24.82, z, w, .225, .24)
    .box(x, landing + .2, z - .04, w, .07, .08)
    .box(x, landing + 1, z - .04, w, .08, .1);
  for (let i = 0; i <= 3; i++) {
    const u = a + .12 + (w - .24) * i / 3;
    g.set('#d8cfbb', .85, 0, 0, 23).box(u, 20.46, z - .16, .48, 3.51, .48);
    g.set(trim, .74).box(u, 23.61, z - .08, .156, 2.32, .156);
    if (i < 3) for (let k = 1; k < 18; k++) g.box(u + k * (w - .24) / 54, landing + .6, z - .04, .04, .8, .04);
  }
  for (const u of [a + .1, b - .1]) {
    for (const h of [.2, 1]) g.box(u, landing + h, (z + back) / 2, .08, .08, d);
    for (let i = 1; i < 17; i++) g.box(u, landing + .6, back + d * i / 17, .04, .8, .04);
  }
  g.set('#766960', .89, 0, 0, 21).box(x, 25.55, (z + back) / 2, w + .43, .14, 3.85, .349);
  g.set(trim, .76).box(x, 24.85, z + .21, w + .45, .118, .13);
  parterre(g, W);
}

// Cut the stairwell out of both the boards and the walking surface.
function porchFloors(add) {
  const [a, b, z] = porch, [low, high, near, far] = stair;
  add(a, b, back, near);
  add(a, b, far, z);
  add(a, low, near, far);
  add(high, b, near, far);
}

const fenceLine = u => -14.77 + .018 * u;
const picks = [-19.75, -16.7, -13.5, -10.22, -7.34, -4.74, -2.21, .57, 1.97, 4.98, 7.8, 10.5, 13.22];
function fenceLayout(W, post, rail) {
  const points = picks.map(x => [x, fenceLine(x)]).concat([[13.21, -11.68], [13.14, -8.69], [13.04, -5.85], [12.99, -3.04]]);
  let p;
  for (const [i, [u, v]] of points.entries()) {
    const y = W.groundAt(...world(MANSION, u, v));
    post(u, y, v, i === 7 || i === 8 || i === picks.length - 1);
    if (p) rail(...p, u, y, v, i === 8);
    p = [u, y, v];
  }
}

// The garden surfaces follow the ground, including the grade across the
// brick patio. Keep the flagstone insets at the centers of the walks.
function paving(g, W, angle) {
  const point = (u, v, lift = .038) => [u, W.groundAt(...world(angle, u, v)) + lift, v];
  function path(l, r, f, b) {
    g.set('#a36d55', .92, 0, 0, 16);
    for (let x = l; x < r; x += .8) for (let z = f; z < b; z += .8) {
      const u = Math.min(r, x + .8), v = Math.min(b, z + .8);
      g.quad(point(x, z), point(x, v), point(u, v), point(u, z));
    }
  }
  function inset(x, z, r) {
    const edge = i => point(x + r * Math.cos(i * Math.PI / 10), z + r * Math.sin(i * Math.PI / 10), .073);
    for (let i = 0; i < 20; i++) {
      g.set(i % 5 ? '#ccc1a9' : '#aca08b', .9).tri(point(x, z, .073), edge(i + 1), edge(i));
    }
  }
  return { point, path, inset };
}

// The D-shaped bed behind the brick house is visible in the 2025 aerial.
// A low clipped border follows its curve and divides the planting.
function parterre(g, W) {
  const { point, path, inset } = paving(g, W, JACKSON);
  const x = 6.21, z = 42.2, arc = (i, r, h) => point(x + r * Math.cos(i * Math.PI / 24), z + r * Math.sin(i * Math.PI / 24), h);
  path(.54, 12.48, 36.23, 37.86);
  path(.54, 1.69, 37.86, z);
  path(10.73, 11.88, 37.86, z);
  path(1.69, 10.73, 41.69, z);
  path(1.73, 10.69, z, 42.71);
  for (let i = 0; i < 24; i++) {
    g.quad(arc(i, 4.52), arc(i + 1, 4.52), arc(i + 1, 5.67), arc(i, 5.67));
  }
  inset(x, z, .79);
  g.set('#46552c', .96, 0, 0, 5);
  const border = (a, b) => g.bar(a, b, .26, 6);
  for (let i = 1; i < 23; i++) border(arc(i, 4.19, .17), arc(i + 1, 4.19, .17));
  for (const u of [2.03, 5.93, 10.39]) border(point(u, 38.05, .17), point(u, 41.51, .17));
  for (const i of [6, 18]) border(arc(i, 1.16, .17), arc(i, 4.22, .17));
  border(point(6.93, 41.3, .17), point(10.17, 38.23, .17));
}

function garden(g, W) {
  // The pickets rise with Hill Avenue, including the short gate below
  // the two large pointed posts. The surveyed tops rise ~7 cm per metre.
  fenceLayout(W, (x, y, z, cap) => {
    const w = cap ? .166 : .096, top = cap ? 1.46 : 1.16;
    g.set(trim, .81).box(x, y + top / 2 - .03, z, w, top + .12, w);
    if (cap) g.box(x, y + top, z, w + .052, .061, w + .052)
      .cyl(x, y + top + .146, z, .131, .24, 4, .07, 0, Math.PI / 4);
  }, (a, y0, b, c, y1, d, gate) => {
    const length = Math.hypot(c - a, d - b), count = Math.round(length / .159);
    g.push(a, y0, b, 0, -Math.atan2(d - b, c - a)).set(trim, .82);
    const slope = (y1 - y0) / length;
    for (const y of [.21, 1.02]) g.box(length / 2, y + (y1 - y0) / 2, .023, Math.hypot(length, y1 - y0), .071, .061, 0, 0, Math.atan(slope));
    if (gate) {
      for (const x of [.14, length - .14]) g.box(x, .628 + slope * x, -.034, .056, 1.04, .07);
      for (const y of [.19, .52, 1.04]) g.box(length / 2, y + (y1 - y0) / 2, -.069, length - .25, .072, .045, 0, 0, Math.atan(slope));
    }
    for (let j = 1; j < count; j++) {
      const x = length * j / count, y = slope * x;
      g.box(x, y + .591, -.019, .077, 1.041, .036);
      for (const s of [-1, 1]) {
        const z = -.019 + s * .018;
        g.tri([x + s * .039, y + 1.111, z], [x, y + 1.193, z], [x - s * .039, y + 1.111, z]);
      }
    }
    g.pop();
  });

  // Boxwood around the two paths. Keep the central gate clear.
  function hedge(x, z, dx, dz, n, r) {
    for (let i = 0; i < n; i++) {
      const u = x + dx * i, v = z + dz * i, h = W.groundAt(...world(MANSION, u, v));
      g.set(['#405431', '#4b612f', '#364e2a'][i % 3], .97).sph(u, h + r * .37, v, r * (.96 + .06 * Math.cos(i * 1.8)), 7, 5, .9);
    }
  }
  hedge(-10.44, -7.5, .91, -.035, 7, .77);
  hedge(-2.62, -7.63, .91, .01, 5, .77);
  hedge(5.08, -7.44, .84, .02, 6, .71);
  hedge(-5.22, 12.47, .002, .98, 10, .88);
  hedge(-1.57, 11.73, -.012, .94, 10, 1.06);
  hedge(-1.78, 5.23, .01, 1.18, 5, .84);
  hedge(2.73, 11.9, .01, .88, 8, .74);
  const { path, inset } = paving(g, W, MANSION);
  path(.53, 1.99, -14.73, -6.39);
  path(-4.58, 5.85, -6.39, -5.02);
  for (const x of [-3.9, 5.13]) path(x - .64, x + .64, -5.02, -4.38);
  path(-1.22, 6.75, 3.67, 10.58);
  path(-4.3, -1.22, 10.21, 11.72);
  path(-4.26, -2.58, 11.72, 24.88);
  path(.31, 1.67, 10.58, 18.7);
  path(4.08, 5.41, 10.58, 21.17);
  path(6.13, 11.53, 10.84, 14.23);
  inset(-3.42, 14.93, .81);
  inset(.99, 13.22, .63);
}

// On the existing utility pole at Hill and State. The directions face
// west, including two spare blue strips below the green parking strip.
function directions(W, add) {
  const g = new Geo(), x = 514.69, z = 174.4, blue = '#173465';
  g.set('#747c86', .53, .47).box(-.174, 0, 0, .046, .84, .067);
  for (const y of [-.37, 0, .37]) g.box(-.125, y, 0, .102, .037, .045);
  g.set(blue, .7).box(-.432, 0, 0, .47, .94, .036);
  const bracket = add(g, x, W.walkAt(x, z) + 2.38, z, .433 - Math.PI / 2);
  bracket.name = 'hill_state_wayfinding';
  const lettering = paintSign(432, 864, blue, p => {
    const white = '#f0f1eb';
    p.fillStyle = '#6686a9'; p.fillRect(0, 0, 432, 128);
    p.fillStyle = white; p.font = '46px Georgia, serif';
    p.fillText('DOWNTOWN', 216, 34); p.fillText('KNOXVILLE', 216, 90);
    const rows = [['Outdoor Knoxville'], ['James White Fort'], ['Women’s Basketball', 'Hall of Fame'],
      ['Civic Coliseum &', 'Auditorium'], ['Dwight Kessel Garage']];
    p.fillStyle = '#476241'; p.fillRect(0, 496, 432, 92);
    p.fillStyle = white;
    for (let i = 0; i < 8; i++) p.fillRect(0, 128 + i * 92, 432, 3);
    p.font = 'bold 34px sans-serif'; p.textAlign = 'left';
    rows.forEach((lines, i) => {
      const y = 175 + i * 92;
      p.save(); p.translate(47, y);
      if (i === 4) p.rotate(-Math.PI / 2);
      p.beginPath(); p.moveTo(0, 24); p.lineTo(0, -20);
      p.moveTo(-17, -2); p.lineTo(0, -21); p.lineTo(17, -2);
      p.strokeStyle = white; p.lineWidth = 8; p.stroke(); p.restore();
      lines.forEach((s, j) => p.fillText(s, 94, y + (j - (lines.length - 1) / 2) * 37, i === 4 ? 264 : 320));
    });
    p.fillStyle = '#dfdca0'; p.beginPath(); p.arc(397, 543, 27, 0, Math.PI * 2); p.fill();
    p.fillStyle = '#345037'; p.fillText('P', 386, 545);
    p.strokeStyle = '#466e9e'; p.lineWidth = 6;
    for (let u = -51; u < 460; u += 112) {
      p.beginPath(); p.moveTo(u - 56, 864); p.lineTo(u, 784); p.lineTo(u + 56, 864); p.stroke();
    }
  }, 0);
  const face = new T.Mesh(new T.PlaneGeometry(.47, .94), lettering);
  face.name = 'downtown_knoxville_directions';
  face.position.set(-.432, 0, .02); face.receiveShadow = true;
  bracket.add(face);
}

export function blount(W, add) {
  const block = (name, angle, build) => {
    const g = new Geo();
    build(g, W);
    add(g, 510, 0, 193, angle).name = name;
  };
  block('blount_mansion', MANSION, mansion);
  block('blount_outbuildings', MANSION, gardenBuildings);
  block('blount_garden', MANSION, garden);
  block('craighead_jackson_house', JACKSON, jackson);
  directions(W, add);
}

export function blountWalk(W) {
  const decks = [], fences = [];
  const p = (x, z) => world(JACKSON, x, z);
  const deck = (x, y, z) => {
    const [u, v] = p(x, z);
    return [u, y, v];
  };
  fenceLayout(W, () => {}, (a, y, b, c, h, d) => {
    fences.push([...world(MANSION, a, b), ...world(MANSION, c, d), Math.min(y, h) - .03, 1.23 + Math.abs(y - h)]);
  });
  const [a, b, z] = porch, [low, high, near, far] = stair;
  porchFloors((l, r, f, t) => decks.push([...deck(l, landing, (f + t) / 2), ...deck(r, landing, (f + t) / 2), t - f]));
  const mid = (near + far) / 2;
  decks.push([...deck(low, W.groundAt(...p(low, mid)), mid), ...deck(high, landing, mid), far - near]);
  fences.push([...p(a, z), ...p(b, z), landing, 1.04]);
  for (const u of [a, b]) fences.push([...p(u, back), ...p(u, z), landing, 1.04]);
  hillRail(W, (a, b) => {
    const low = Math.min(a[3], b[3]) - .16;
    fences.push([...p(a[0], a[2]), ...p(b[0], b[2]), low, Math.max(a[1], b[1]) + 1.071 - low]);
  });
  const foot = front - 1.56;
  decks.push([...deck(stepX, W.groundAt(...p(stepX, foot)), foot), ...deck(stepX, landing, front), 1.82]);
  for (const u of [stepX - .86, stepX + .86]) fences.push([...p(u, foot), ...p(u, front), landing - .66, 1.57]);
  return [decks, fences];
}
