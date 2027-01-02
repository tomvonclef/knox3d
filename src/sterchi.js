import { courtPoint, edge, street } from './sterchiCourt.js';
// North end of Gay. The 2016 survey gives the three roof levels and
// the parapets of Sterchi Lofts. The park below was rebuilt since then.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { paintSign } from './signs.js';
import { sterchis, utLogo } from './depotLogos.js';

const white = '#dfdfd8', ink = '#1e2b3d', brick = '#ae9571', sign = '#526881';
const front = -20.11, north = -10.39, south = 12, rear = 19.75, center = (south + north) / 2;
const turn = Math.PI / 2;
const stone = g => g.set(white, .71, .02, 0, 5);
const buff = g => g.set(brick, .92, 0, 0, 16);

function roof(g) {
  // The long roof slopes down about 1.6 m away from Gay.
  g.set('#c0c0b9', .93, 0, 0, 5).box(0, 70.51, center, 39.32, 1.01, 21.91, 0, 0, -.041);
  buff(g).box(rear - .18, 70.47, center, .39, 2.52, 22.38);
  for (const s of [-1, 1]) {
    const z = s > 0 ? south : north;
    buff(g).box(-8.85, 71.21, z - s * .29, 22.52, 3.71, .58)
      .box(11.03, 70.54, z - s * .29, 17.4, 2.3, .58);
    g.set('#857966', .72).box(-8.85, 73.055, z - s * .29, 22.64, .11, .7)
      .box(11.03, 71.71, z - s * .29, 17.48, .09, .69);
  }
  for (const [x, z, w, d, top] of [[8.25, -6.36, 12.09, 8.04, 75.02], [5.29, 9.56, 6.36, 4.99, 74.94]]) {
    buff(g).box(x, (top + 69.3) / 2, z, w, top - 69.3, d);
    g.set('#736f68', .93, .03, 0, 5).box(x, top, z, w + .09, .09, d + .1);
  }
  g.set('#86837c', .72, .14, 0, 5).box(7.13, 73.38, .87, 14.55, 2.69, 6.55)
    .box(7.13, 74.74, .87, 14.83, .09, 6.7);
  buff(g).box(7.13, 71.21, .87, 14.53, 1.84, 6.5);
  g.set('#60666a', .64, .27).box(7.52, 75.64, -3.74, 1.21, 1.25, 1.09);
  for (const x of [-15.2, -11.7, -5.6, -2.49]) for (const z of [-8, -6.6, -5.2, 3, 4.4, 5.8]) {
    const y = 71.01 - .041 * x;
    g.roofUnit(() => {
      g.set('#8f918b', .71, .33).box(x, y + .258, z, .88, .58, .8)
        .set('#383e43', .62, .21).cyl(x, y + .56, z, .296, .038, 8);
    });
  }
}

function bay(g, r, x, y, arch) {
  const w = 5.84, h = 2.82;
  g.set(ink, .49, .33).box(x, y, .079, w, h, .12);
  const arc = u => arch ? .72 * Math.sqrt(Math.max(0, 1 - (2 * u / w) ** 2)) : 0;
  const top = y + h / 2;
  if (arch) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16 - .5) * w, b = a + w / 16;
      g.set(ink, .5, .2).tri([x, top - .01, .14], [x + b, top + arc(b), .14], [x + a, top + arc(a), .14]);
      stone(g).bar([x + a, top + arc(a), .22], [x + b, top + arc(b), .22], .11, 6);
    }
  }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
    const a = (i / 7 - .5) * w + .046, b = a + w / 7 - .092;
    const p = y + (j / 4 - .5) * h + .04, q = p + h / 4 - .08;
    const on = j < 3 && r() < .053;
    g.set(shade(on ? '#977853' : '#617b98', .72 + .41 * r()), .15, .37, on ? -.26 : 0)
      .quad([x + a, p, .172], [x + b, p, .172], [x + b, q, .172], [x + a, q, .172]);
    if (arch && j === 3) {
      g.quad([x + a, top + .022, .172], [x + b, top + .022, .172],
        [x + b, top + arc(b), .172], [x + a, top + arc(a), .172]);
    }
  }
  stone(g).box(x, y - 1.54, .16, w + .34, .22, .41);
}

function terracotta(g, r) {
  g.push(front, 0, center, 0, -turn);
  stone(g).box(0, 52.09, -.32, 22.44, 43.53, .78);
  for (const x of [-10.57, -3.55, 3.55, 10.57]) {
    const end = Math.abs(x) > 7;
    stone(g).box(x, 51.45, .08, end ? 1.39 : 1.12, 44.86, .35);
    for (const s of [-1, 1]) stone(g).box(x + s * .42, 51.33, .26, .1, 44.6, .16);
    if (end) stone(g).box(x, 73.27, .07, 1.49, 2.75, .44);
  }
  for (const x of [-7.11, 0, 7.11]) {
    for (let i = 0; i < 9; i++) bay(g, r, x, 38.93 + i * 3.74, i === 8);
    // The panes stand on a dark base that follows the sidewalk, and the
    // center bay's double door reaches down to it.
    const walk = street(center + x), sill = walk + .45, z = .199, head = 36.06;
    glazed(g, r, x, (sill + head) / 2, 5.91, head - sill, 6, 3, { frame: ink, z, blind: 0 });
    g.set(ink, .62, .18).box(x, sill - .35, .2, 5.91, .7, .1);
    if (!x) {
      const top = walk + 2.42;
      glazed(g, r, x, walk + 1.21, 2.02, 2.42, 2, 2, { frame: ink, z: .29, blind: 0 });
      g.set(ink, .49, .33).box(x, top + .06, .27, 2.18, .12, .1);
      for (const side of [-1, 1]) g.box(x + side * 1.05, walk + 1.1, .27, .08, 2.64, .1);
    }
    stone(g).box(x, 36.48, .24, 7.06, .56, .58);
  }
  for (const [y, w, d] of [[72.41, 22.62, .48], [72.76, 22.74, .75], [73.18, 22.89, .96],
    [73.78, 23, 1.24], [74.17, 23.15, 1.38]]) stone(g).box(0, y, -.12, w, .21, d);
  stone(g).box(0, 73.73, -.12, 22.54, .76, .89);
  g.set('#343943', .55, .58);
  for (const y of [37.86, 42.51]) g.box(3.55, y, .72, .12, .15, 1.12);
  g.set('#151b33', .71, .26).box(3.55, 40.22, 1.53, .31, 6.49, 1.13);
  g.pop();
}

function text(mesh, name, x, y, z, w, h, material, turn = 0) {
  const face = new T.Mesh(new T.PlaneGeometry(w, h), material);
  face.name = name; face.position.set(x, y, z); face.rotation.y = turn;
  face.receiveShadow = true; mesh.add(face);
}

function lettering(mesh) {
  const blade = paintSign(120, 692, '#151b33', p => {
    p.fillStyle = '#f2efe2'; p.font = 'bold 99px sans-serif';
    [...'STERCHI'].forEach((c, i) => p.fillText(c, 60, 55 + 97 * i));
  }, .81);
  for (const s of [-1, 1]) {
    text(mesh, s > 0 ? 'sterchi_blade_south' : 'sterchi_blade_north',
      front - 1.53, 40.22, center + 3.55 + s * .18, 1.13, 6.46, blade, s > 0 ? 0 : Math.PI);
  }
  const name = paintSign(1440, 192, sign, p => {
    p.font = 'bold 160px serif'; p.fillStyle = '#d2d6d8';
    [...'STERCHI’S'].forEach((c, i) => p.fillText(c, 125 + i * 147, 104));
  }, 0);
  text(mesh, 'sterchis', -8.15, 71.48, south + .105, 20.54, 2.65, name);
  // The dark board toward the tracks, on the east half of the north wall. Its
  // size and place come from IMG_8368 (references/old-city/west-depot.md), 290 m away.
  text(mesh, 'sterchis_north', 9.55, 68.15, north - .26, 17.7, 5.7, paintSign(1540, 784, '#20242e', p => { p.scale(1.4, 1.4); sterchis(p); }, .1), Math.PI);
  const motto = paintSign(446, 465, sign, p => {
    p.textAlign = 'left'; p.fillStyle = '#c4c8ca'; p.font = '900 59px sans-serif';
    ['THE', 'SOUTH’S', 'FINEST', 'LOFT', 'APARTMENTS'].forEach((t, i) => p.fillText(t, 27, 123 + 69 * i, 395));
  }, 0);
  text(mesh, 'sterchi_loft_apartments', -16.04, 67.63, south + .103, 4.76, 5.06, motto);
}

function sideWindow(g, r, x, y, tall) {
  const w = tall ? 1 : 1.23, h = tall ? 1.88 : 1.25;
  const on = r() < .18, c = on ? '#756950' : '#8296a6';
  g.set(ink, .51, .26).box(x, y, .044, w, h, .115);
  for (let i = -1; i <= 1; i++) for (let j = 0; j < (tall ? 3 : 2); j++) {
    const l = x + w * (i - .5) / 3 + .041, b = y - h / 2 + .052 + j * .625;
    const e = l + w / 3 - .082, t = b + .523;
    g.set(shade(c, .73 + .4 * r()), .15, .32, on ? -.27 : 0)
      .quad([l, b, .127], [e, b, .127], [e, t, .127], [l, t, .127]);
  }
  g.set('#655e56', .78).box(x, y - h / 2 - .05, .086, w + .15, .1, .23);
}

// Open brick frontage and galleries north of the lofts. The wall's back
// and the rail spacing are estimates. See references/gay-street.md.
const galleryPosts = Array.from({ length: 5 }, (_, i) => .35 - i * 4.9);
const postBase = 23.1, postHeight = 11.8;
const gateBase = 30.9, gateHeight = 3.1, gateWidth = 4.08;
const bayCenter = j => -26.2 + j * 5.1 + 2.55;

function courtFront(g) {
  const masonry = () => g.set('#854632', .92, 0, 0, 16);
  const metal = () => g.set('#c3c5bf', .51, .28);
  const mid = -18.55, length = 16.5;
  masonry().box(edge, 26.53, mid, .84, 8.48, length);
  stone(g).box(edge, 30.76, mid, .94, .37, length);
  for (let j=0; j<=3; j++) {
    const v = -26.2 + j*5.1;
    masonry().box(edge, 34.63, v, .85, 7.73, 1.04);
    for (const y of [31,32.09,34.28]) stone(g).box(edge, y, v, .91, .16, 1.09);
    if (j===3) break;
    const m = bayCenter(j);
    masonry().box(edge,34.38,m,.57,.76,4.1).box(edge,37.95,m,.57,.94,4.1);
    stone(g).box(edge,34.8,m,.66,.12,4.1).box(edge,37.34,m,.63,.3,4.1)
      .box(edge,38.46,m,.76,.12,4.1);
    masonry().box(edge,38.26,m,.7,.09,4.1);
    for (let k=-9; k<=9; k++) g.box(edge,38.16,m+.21*k,.65,.12,.105);
    metal();
    if (j===0) {
      // A closed service gate at the end of the upper walk.
      for (let k=-16; k<=16; k++) g.box(edge,gateBase + gateHeight/2,m+k*.123,.026,gateHeight,.025);
      for (const y of [31,32.15,33.92]) g.box(edge,y,m,.067,.065,gateWidth);
      for (const t of [-1.99,0,1.99]) g.box(edge,gateBase + gateHeight/2,m+t,.065,gateHeight,.061);
      continue;
    }
    for (let k=-2; k<=2; k++) g.box(edge,31.5,m+k, .054,1.16,.054);
    for (let k=0; k<=9; k++) g.box(edge,31.01+k*.12,m,.05,k===9?.065:.022,4.09);
  }
  // Laser returns trace two stacked landings against the north wall.
  for (const y of [30.67,34.95]) {
    stone(g).box(-9.55,y-.1,-24.85,20.1,.2,3.3);
    metal();
    for (let k=0; k<=13; k++) g.box(.44-1.53*k,y+.52,-23.25,.055,1.1,.055);
    for (let k=0; k<=8; k++) g.box(-9.55,y+.1+k*.12,-23.25,20.1,.035,.04)
      .box(.44,y+.1+k*.12,-24.85,.04,.035,3.24);
  }
  for (const u of galleryPosts) g.set('#514f48',.64,.32)
    .box(u, postBase + postHeight/2, -23.4, .16, postHeight, .16);
}

function lofts(add) {
  const g = new Geo(), r = rng(365), walls = [];
  // Keep the open galleries and gateway north of the lofts clear.
  buff(g).solidBox(walls, front, rear, 21.435, 69.605, north, south);
  courtFront(g);
  roof(g);
  terracotta(g, r);
  for (const s of [-1, 1]) {
    g.push(0, 0, s > 0 ? south : north, 0, s > 0 ? 0 : Math.PI);
    stone(g).box(-19.33 * s, 62.13, .036, 1.63, 22.95, .15);
    g.set('#b8b0a1', .9, 0, 0, 15).box(-13.65 * s, 40.18, .046, 12.95, 21.03, .116);
    if (s > 0) g.set(sign).box(-17.3, 63.83, .034, 2.24, 2.76, .071);
    for (let row = 0; row < (s > 0 ? 6 : 11); row++) {
      for (const start of [-11.37, -5.82, -.17, 10.99]) for (let i = -1; i <= 1; i++) {
        const x = start + i * 1.71, tall = !i && start < 4;
        if (row > 4 && x < -7 && s < 0) continue;
        const y = 69.22 - 3.74 * row - (tall ? .35 : 0);
        sideWindow(g, r, s * x, y, tall);
      }
    }
    g.pop();
  }
  g.push(rear, 0, center, 0, turn);
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 12; j++) {
    glazed(g, r, i * 2.87, 68.87 - 3.74 * j, 1.57, 1.99, 2, 3, { z: .08, blind: .19 });
  }
  g.pop();
  const mesh = add(g, 64, 0, -644, .61);
  mesh.name = 'sterchi_lofts'; mesh.material = lit();
  mesh.userData.solidWalls = walls;
  // The center is north of the exported map. Keep the whole building and its signs
  // in C1 using a point inside the Gay Street frontage.
  mesh.userData.exportAnchor = [54, -634];
  lettering(mesh);
}

// Cradle of Country Music Park. The white walk and four lobes are laid
// out in map meters on the October 2025 aerial. Their heights come from
// two views from Summit Hill in August 2026, since the laser predates them.
const seats = [
  [[109.13, -530.77], [108.21, -533.37], [108.06, -536.68], [109.19, -538.04],
    [111.92, -539.67], [114.51, -543.14], [116.42, -547.62], [118.24, -553.48], [118.12, -557.37]],
  [[104.62, -547.39], [108.29, -547.71], [110.87, -549.89], [113.47, -553.66], [116.17, -557.83], [117.23, -558.39]],
];
// Stem x,z, flare x,z, radii, rim height, crown rise, base radius
const shells = [
  [109.35, -541.68, 109.55, -541.74, 4.13, 2.96, 38.65, .84, .61],
  [110.82, -546.11, 110.32, -545.92, 3.84, 2.35, 39.48, .78, .56],
  [114.76, -550.09, 114.64, -550.39, 1.65, 1.88, 39.44, .35, .45],
  [116.09, -553.48, 115.86, -553.86, 2.36, 3.34, 37.83, 1.04, .47],
];

// A loft through elliptical sections gives the flared bases and curved
// undersides. The radial strips wind slightly from the foot to the rim.
function shell(g, W, row) {
  const [x, z, cx, cz, a, b, rim, rise, base] = row;
  const y = W.groundAt(x, z) - .23, n = 48;
  const ring = (t, f, h, spin) => Array.from({ length: n }, (_, i) => {
    const u = i * 2 * Math.PI / n + spin;
    return [x + (cx - x) * t + (base + (a - base) * f) * Math.cos(u), h,
      z + (cz - z) * t + (base + (b - base) * f) * Math.sin(u)];
  });
  let previous = ring(0, 0, y, -.48);
  const strip = (next, c, d) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      g.set(i % 2 ? c : d, .49, .21).quad(previous[i], next[i], next[j], previous[j]);
    }
    previous = next;
  };
  for (const [t, f, h] of [[.18, .014, .29], [.35, .086, .52], [.57, .251, .73],
    [.77, .492, .87], [.92, .756, .96], [1, 1, 1]]) {
    strip(ring(t, f, y + (rim - .11 - y) * h, -.48 + h * .48), '#599a93', '#63b1a1');
  }
  strip(ring(1, 1, rim, 0), '#22488e', '#23bb9d');
  for (const t of [.77, .52, .25, 0]) {
    strip(ring(1, t, rim + rise * (1 - t ** 1.62), .35 * (1 - t)), '#639d9c', '#5abaa9');
  }
  for (let i = 0; i < n; i++) g.set('#48a897', .52, .17).tri(previous[i], [cx, rim + rise + .04, cz], previous[(i + 1) % n]);
}

// The two middle fans grow together above the walk.
function arch(g) {
  const a = shells[1], b = shells[2];
  let last;
  for (let k = 0; k <= 12; k++) {
    const t = k / 12, h = 37.28 + 1.6 * Math.sin(Math.PI * t);
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    const ring = Array.from({ length: 16 }, (_, i) => {
      const u = i * Math.PI / 8, s = Math.sin(u) * (.5 + .27 * Math.sin(Math.PI * t));
      return [x + s, h + .49 * Math.cos(u), z + s];
    });
    if (last) for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16;
      g.set(i % 2 ? '#459f92' : '#449889', .52, .25).quad(last[i], last[j], ring[j], ring[i]);
    }
    last = ring;
  }
}

function seatLayout(W, part) {
  for (const [i, path] of seats.entries()) {
    const curve = new T.CatmullRomCurve3(path.map(([x, z]) => new T.Vector3(x, 0, z)));
    const n = Math.ceil(curve.getLength() / .78);
    let last;
    for (let k = 0; k <= n; k++) {
      const t = k / n, { x, z } = curve.getPointAt(t), dir = curve.getTangentAt(t);
      const y = W.groundAt(x, z);
      const top = Math.min(y + 1.41, 36.34) - (k === 0 || k === n ? .14 : 0);
      const side = i ? -1 : 1;
      const offset = (d, h) => [x + side * dir.z * d, h, z - side * dir.x * d];
      const row = [offset(-.27, y - .28), offset(-.13, top), offset(.08, top),
        offset(.23, y + .55), offset(.71, y + .55), offset(.82, y - .28)];
      const station = { x, y, z, top, row };
      if (last) part(last, station, k === 1, k === n);
      last = station;
    }
  }
}

function paths(g, W) {
  const border = [[104.7, -527.64], [106.83, -526.4], [110.85, -529.08], ...seats[0],
    [117.76, -558.32], ...seats[1].slice().reverse(), [102.1, -547.93], [97.62, -545.92],
    [99.36, -541.86], [102.97, -539.04], [104.44, -536.44]];
  const p = border.map(([x, z]) => new T.Vector2(x, z));
  const surface = a => [a.x, W.groundAt(a.x, a.y) + .069, a.y];
  // Always bisect the longest edge first so both adjacent triangles
  // sample the same intermediate ground heights.
  function drape(a, b, c) {
    const ab = a.distanceToSquared(b), bc = b.distanceToSquared(c), ca = c.distanceToSquared(a);
    if (Math.max(ab, bc, ca) < 1.54) {
      g.tri(surface(a), surface(c), surface(b));
      return;
    }
    if (bc > ab && bc >= ca) [a, b, c] = [b, c, a];
    else if (ca > ab && ca > bc) [a, b, c] = [c, a, b];
    const m = a.clone().lerp(b, .5);
    drape(a, m, c);
    drape(m, b, c);
  }
  g.set('#bfbdb7', .92, 0, 0, 20);
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(p, [])) drape(p[i], p[j], p[k]);
}

function musicPark(W, add) {
  const g = new Geo();
  g.push(-110, 0, 542);
  paths(g, W);
  seatLayout(W, (a, b, start, end) => {
    for (let i = 0; i < 5; i++) g.set(i === 0 ? '#939188' : '#b5b0a6', .9, 0, 0, 15)
      .quad(a.row[i], b.row[i], b.row[i + 1], a.row[i + 1]);
    const cap = p => {
      g.quad(p[0], p[1], p[2], p[3]).quad(p[0], p[3], p[4], p[5]);
    };
    if (start) cap(a.row);
    if (end) cap(b.row);
  });
  for (const row of shells) shell(g, W, row);
  arch(g);
  // Ground cover along the outside of the seat, well below its back.
  const r = rng(2025);
  for (let i = 0; i < 128; i++) {
    const z = -529.36 - 8.16 * r();
    const edge = Math.max(109.06, 109.72 + .39 * (z + 531));
    const curb = Math.min(114.46, 114.42 - .81 * (z + 531.89));
    const x = edge + (curb - edge) * r(), y = W.groundAt(x, z);
    const radius = .41 + .29 * r();
    g.set(shade('#394c21', .71 + .56 * r()), .94)
      .sph(x, y + .074, z, radius, 5, 3, .29);
    for (let j = 0; j < 4; j++) {
      const a = x + r() * .6 - .3, b = z + r() * .6 - .3;
      g.set(shade('#455828', .64 + .76 * r()), .88)
        .tri([a - .1, y + .115, b], [a + .1, y + .115, b + .07], [a + r() * .23 - .115, y + .24 + r() * .14, b + r() * .24 - .12]);
    }
  }
  g.pop();
  const mesh = add(g, 110, 0, -542, 0);
  mesh.name = 'cradle_of_country_music_park'; mesh.material = lit();
}

// Just the recorded park name on the Gay Street board. It is readable
// from the sidewalk toward the Vine Avenue crossing.
function parkName(W, add) {
  const x = 83.56, z = -571.23, y = W.groundAt(x, z), g = new Geo();
  g.set('#212527', .7, .52).box(0, .972, 0, .59, 1.434, .1);
  for (const s of [-1, 1]) {
    g.box(.276 * s, .824, 0, .052, 1.738, .162).box(.276 * s, .045, 0, .18, .036, .224);
  }
  const mesh = add(g, x, y, z, .435);
  mesh.name = 'cradle_park_sign';
  text(mesh, 'cradle_park_name', 0, .973, .064, .504, 1.37, paintSign(272, 736, '#2a3236', p => {
    p.fillStyle = '#ddd5c7'; p.font = '900 91px sans-serif';
    ['CRADLE', 'OF COUNTRY', 'MUSIC', 'PARK'].forEach((line, i) => p.fillText(line, 136, 254 + i * 81, 240));
    p.fillStyle = '#a56a48';
    p.fillRect(41, 175, 190, 7); p.fillRect(41, 551, 190, 7);
  }, 0));
}

// Gay at Summit Hill. The October 2025 crossing and August 2026 views
// put the hand signal on the park side, at the end of the zebra stripes.
// The suspended signal heads hang below the camber in the laser returns.
const parkPost = [111.01, -525.86], mast = [113.47, -509.84];
function summitCrossing(W, add) {
  const black = '#181b1e', g = new Geo();
  const metal = () => g.set(black, .51, .45);
  g.push(-110, 0, 520);
  for (const [x, z] of [parkPost, mast]) {
    const grade = W.groundAt(x, z), short = x === parkPost[0];
    const body = short ? .061 : .131, top = short ? 38.41 : 42.58;
    metal().lathe([[.208, grade - .1], [.21, grade], [.145, grade + .33],
      [body + .028, grade + .39], [body, grade + .47], [body * .78, top - .1],
      [body, top - .045], [.028, top]], 10, x, 0, z);
  }
  for (const yaw of [.413, .413 - turn]) {
    g.push(parkPost[0], 38.18, parkPost[1], 0, yaw);
    metal().box(0, 0, .191, .378, .4, .217).box(0, .207, .225, .423, .042, .295);
    for (const s of [-1, 1]) metal().box(s * .19, -.009, .334, .018, .39, .105);
    g.set('#090e14', .43, .18).box(0, 0, .306, .334, .339, .021);
    if (yaw > 0) {
      g.set('#fc511c', .52, 0, 1.82).box(.009, -.043, .322, .119, .11, .01)
        .box(-.072, -.022, .322, .024, .086, .011, 0, 0, .58);
      for (const [i, h] of [.123, .132, .111, .081].entries()) {
        g.box(-.038 + i * .031, .002 + h / 2, .323, .022, h, .009);
      }
    }
    g.pop();
  }

  function arm(points) {
    for (let i = 1; i < points.length; i++) {
      metal().bar(points[i - 1], points[i], .102 - i * .009, 8, .95);
    }
  }
  arm([[113.47, 42.42, -509.84], [108.31, 42.84, -507.28],
    [103.41, 42.89, -505.27], [99.79, 42.77, -503.71], [96.18, 42.55, -502.74]]);
  arm([[113.47, 42.36, -509.84], [115.12, 42.54, -505.88],
    [116.67, 42.61, -503.44], [118.08, 42.87, -500.01]]);

  function signal(x, y, z, yaw, red) {
    g.push(x, y, z, 0, yaw);
    metal().box(0, 0, 0, .438, 1.185, .221).cyl(0, .558, 0, .042, .256, 6);
    g.set('#d2a139', .67, .22).box(0, 0, -.106, .499, 1.247, .054);
    for (const [i, colour] of ['#f13520', '#e68813', '#47efae'].entries()) {
      const y = .35 - i * .35, on = i === (red ? 0 : 2);
      metal().cyl(0, y, .198, .154, .168, 10, 1, turn, 0, 0, true);
      g.set(on ? colour : ['#441615', '#40291b', '#113026'][i], .35, .03, on ? 3.6 : 0).lens()
        .cyl(0, y, .129, .142, .026, 12, 1, turn);
    }
    g.pop();
  }
  signal(107.08, 42.53, -506.77, .413, true);
  signal(109.87, 42.33, -507.96, .413, true);
  signal(116.78, 42.14, -503.22, .413 - turn, false);

  // The zoomed view cuts off the street name. Only the white border
  // and right-pointing arrow are visible below the mast arm.
  g.push(108.40, 42.48, -507.19, 0, .413);
  metal().box(0, 0, 0, 2.05, .675, .094);
  g.set('#eeeeec').box(0, 0, .068, 2.012, .638, .048);
  g.set('#0e745d').box(0, 0, .096, 1.961, .588, .027);
  g.set('#eeeeec').box(.708, -.11, .114, .287, .044, .012);
  for (const s of [-1, 1]) g.bar([.738, -.11 + s * .092, .119], [.871, -.11, .119], .026);
  g.pop();
  g.push(110.64, 42.35, -508.27, 0, .413);
  metal().box(0, 0, 0, .69, 1.064, .078);
  g.set('#f2b331').box(0, .338, .066, .647, .345, .068);
  g.set(white).box(0, -.17, .066, .647, .675, .068);
  for (const [r, z, colour] of [[.19, .104, '#a62b27'], [.128, .11, white]]) {
    g.set(colour).tri([-r, .63 * r, z], [0, -1.13 * r, z], [r, .63 * r, z]);
  }
  g.pop();
  // The vertical lettering faces south. The pale strip on the far
  // side shows edge-on along the path in both August photographs.
  const x = 102.88, z = -528.02, yaw = .413;
  const high = W.walkAt(x, z) + 4.07, y = high - .976;
  g.push(x, y, z, 0, yaw);
  metal().box(-.214, 0, 0, .298, 1.954, .041);
  for (const h of [-.976, .976]) g.box(-.138, h, 0, .526, .023, .043);
  g.set('#dedcd9').box(.112, 0, 0, .063, 1.941, .038);
  g.pop().pop();
  const mesh = add(g, 110, 0, -520, 0);
  mesh.name = 'gay_and_summit_hill_signals'; mesh.material = lit();
  const banner = paintSign(128, 848, '#993c60', p => {
    p.fillStyle = '#f6ede6'; p.translate(64, 283); p.rotate(Math.PI / 2);
    p.font = '62px Georgia, serif'; p.fillText('ARTS DISTRICT', 0, 0, 471);
    p.strokeStyle = '#c4788f'; p.lineWidth = 2.8;
    for (const x of [410, 464, 518]) for (const y of [-26, 26]) {
      p.beginPath(); p.arc(x, y, 24, 0, Math.PI * 2); p.stroke();
    }
  }, 0);
  text(mesh, 'arts_district_banner', x - 110 - .214 * Math.cos(yaw) + .026 * Math.sin(yaw),
    y, z + 520 + .214 * Math.sin(yaw) + .026 * Math.cos(yaw), .298, 1.933, banner, yaw);
}

// The university's logo on the penthouse of the tower at Summit Hill, toward the
// tracks. IMG_8368 shows it from 545 m away against the surveyed penthouse.
function towerSign(add) {
  const [x, z, turn] = [55.8, -439.25, Math.PI + .426], g = new Geo(); g.set('#d5d2c9', .8, 0, 0, 5).box(0, 99.9, .3, 6.7, 6.6, .7);
  const mesh = add(g, x, 0, z, turn); mesh.name = 'ut_tower_sign_wall'; mesh.material = lit(); text(mesh, 'ut_tower_sign', 0, 101.3, .68, 5.7, 5.22, paintSign(600, 550, '#3f4345', p => { p.scale(2, 2); utLogo(p); }, .8));
}
export function sterchi(W, add) {
  towerSign(add);
  summitCrossing(W, add);
  lofts(add);
  musicPark(W, add);
  parkName(W, add);
}

export function sterchiWalk(W) {
  const fences = [parkPost, mast].map(([x, z]) =>
    [x - .102, z, x + .102, z, W.groundAt(x, z) - .08, 3]);
  seatLayout(W, (a, b) => {
    const y = Math.min(a.y, b.y) - .15;
    fences.push([a.x, a.z, b.x, b.z, y, Math.max(a.top, b.top) - y]);
  });
  for (const [x, z, , , , , , , radius] of shells) {
    const y = W.groundAt(x, z);
    for (let i = 0; i < 6; i++) {
      const point = j => [x + radius * Math.cos(j * Math.PI / 3), z + radius * Math.sin(j * Math.PI / 3)];
      fences.push([...point(i), ...point(i + 1), y - .17, 2.55]);
    }
  }
  fences.push([...courtPoint(edge,-26.8), ...courtPoint(edge,-10.35), 23, 9.1]);
  const decks = [];
  for (const y of [30.67,34.95]) {
    const end = u => { const [x,z] = courtPoint(u,-24.85); return [x,y,z]; };
    decks.push([...end(-19.6), ...end(.5), 3.3]);
    fences.push([...courtPoint(-19.6,-23.25), ...courtPoint(.44,-23.25), y, 1.1],
      [...courtPoint(.44,-23.25), ...courtPoint(.44,-26.45), y, 1.1]);
  }
  const gate = bayCenter(0);
  fences.push([...courtPoint(edge, gate - gateWidth/2), ...courtPoint(edge, gate + gateWidth/2), gateBase, gateHeight]);
  for (const u of galleryPosts) {
    fences.push([...courtPoint(u-.08,-23.4), ...courtPoint(u+.08,-23.4), postBase, postHeight]);
  }
  return [decks, fences];
}
