// The Arcade Building, 618 S Gay. The origin is at the middle of the
// parapet, +x down Gay and +z toward the street. Heights are in map meters.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';
import { lit } from './crossover.js';
import { roofColor } from './roofColor.js';

const STONE = '#c6beb1', LIGHT = '#ddd5c6', IRON = '#242225', PITCH = 3.89;
const SIGN_X = 5.463;

export function arcade(W, add) {
  const G = new Geo();
  roof(G, W);
  G.set(STONE, .83, 0, 0, 15).box(0, 36.1, -.58, 20.26, 12.16, .54);
  for (let i = -2; i <= 2; i++) {
    const x = i * PITCH;
    windowBay(G, x, 39.22, 41.44);
    if (i) {
      windowBay(G, x, 35.19, 37.36);
      spandrel(G, x);
    } else door(G);
  }
  for (const s of [-1, 1]) {
    column(G, s * PITCH / 2);
    column(G, s * PITCH * 1.5);
    G.set(STONE, .82, 0, 0, 15).box(s * 9.65, 36.03, -.2, .74, 11.22, .56);
    G.set(LIGHT).box(s * 9.65, 41.35, -.16, .78, .49, .66).box(s * 9.65, 34.74, -.2, .8, .97, .68);
    blade(G, s);
  }
  cornice(G);
  const mesh = add(G, 289.075, 0, -115.435, -1.13898);
  mesh.name = 'arcade_building';
  mesh.material = lit();
  lettering(mesh);
}

function roof(G, W) {
  // The alley steps in twice on the north. A strip of lower roof on
  // the south separates the raised rooms from the adjoining building.
  const block = (l, r, front, back, top, foot = 30) => {
    G.set('#855240', .88, 0, 0, 16).box((l + r) / 2, (top + foot) / 2, -(front + back) / 2, r - l, top - foot, back - front);
    G.set(roofColor(W, 976), .87, 0, 0, 5).quad([l, top + .03, -back], [l, top + .03, -front], [r, top + .03, -front], [r, top + .03, -back]);
  };
  block(-10.26, 9.95, .5, 10.95, 42.21);
  block(-9.12, 8.58, 10.95, 30.35, 42.21);
  block(8.55, 10.05, 10.91, 26.37, 38.94);
  block(-7.62, 8.38, 30.18, 34.26, 46.94);
  block(-7.55, -.84, 26.97, 30.29, 45.41, 42.12);
  block(1.54, 9.98, 6.9, 11.15, 45.51, 42.14);
  block(1.58, 8.48, 11.12, 30.25, 45.42, 42.18);
  block(8.4, 10.12, 26.32, 30.66, 45.55);
  block(7.22, 7.93, 30.53, 32.71, 48.73, 46.73);
  G.set('#814f3a', .86, 0, 0, 16).box(-10.03, 42.94, -5.61, .43, 1.63, 10.58)
    .box(-8.91, 42.49, -20.53, .4, 1.07, 19.2).box(9.75, 42.98, -3.84, .35, 1.58, 6.52);
  // Two short intersecting roof ridges stand out in the scan.
  const gable = (x, z, yaw, width, length, eave, peak) => {
    G.push(x, 0, z, 0, yaw);
    const a = width / 2, b = length / 2, d = Math.hypot(a, peak - eave);
    for (const s of [-1, 1]) {
      G.set('#aaaba5', .58, .21, 0, 19).box(s * a / 2, (eave + peak) / 2, 0, d + .12, .14, length + .18, 0, 0, -s * Math.atan2(peak - eave, a));
      G.set('#806354').tri([-a, eave, s * b], [a, eave, s * b], [0, peak, s * b]);
    }
    G.pop();
  };
  gable(5.02, -15.12, 0, 6.74, 8.1, 45.4, 47.04);
  block(-1.56, 1.65, 12.26, 21.56, 43.64, 42.18);
  gable(.06, -16.91, Math.PI / 2, 9.26, 3.24, 43.68, 44.78);
}

// Thin slats, curtains and tarnish patches only need a face.
function panel(G, x, y, z, w, h) {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  G.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z]);
}

function windowBay(G, x, bottom, top) {
  const y = (bottom + top) / 2, h = top - bottom, w = x ? 3 : 3.08;
  G.set(IRON).box(x, y, -.256, w, h, .13).box(x, y, -.146, .065, h - .03, .105);
  for (const s of [-1, 1]) {
    const c = x + s * w / 4, upper = y > 39;
    const shut = upper && x < -5;
    G.set(shut ? '#959c9f' : upper ? '#4b4950' : '#323237', .14, .39, upper ? -.05 : -.1);
    panel(G, c, y, -.168, w / 2 - .1, h - .15);
    if (x < 0) {
      const n = upper ? 26 : 23;
      G.set(shut ? '#b1b5b0' : '#b0b7b7', .52, .14);
      for (let i = 0; i < n; i++) {
        const pitch = (h - .15) / n;
        panel(G, c, bottom + .075 + pitch * (i + .5), -.143, w / 2 - .12, pitch * .47);
      }
      for (const dx of [-.35, .35]) panel(G, c + dx, y, -.119, .034, h - .14);
      panel(G, c, y + .15, -.094, w / 2 - .09, .065);
    } else if (upper) {
      // Full-height drapes on the upper floor, the last pair drawn shut.
      if (c > 8) {
        G.set('#d8dadd', .41, .23, -.07); panel(G, c, y, -.141, w / 2 - .13, h - .18);
      } else {
        G.set('#605455', .41, .23, -.07);
        for (let i = 0; i < 7; i++) panel(G, c + (i - 3) * .194, y, -.141, .15, h - .18);
      }
    } else {
      // Displays behind the fishing shop's paired panes.
      const r = rng(c * 1000), colors = ['#564337', '#5c694e', '#443635', '#937255', '#344454'];
      for (const dy of [-.84, -.38]) {
        G.set('#715841'); panel(G, c, y + dy, -.139, w / 2 - .13, .04);
        for (let j = -2; j <= 2; j++) {
          const height = .084 + .215 * r(), dx = c + j * .245;
          G.set(colors[Math.floor(r() * colors.length)], .39, .13, -.17);
          panel(G, dx, y + dy + height / 2, -.127, .215, height);
          G.set('#9e968a'); panel(G, dx, y + dy + .048, -.105, .09, .04);
        }
      }
      for (const dx of [-.42, .39]) {
        G.set('#d6b685', .32, .15, -.48);
        panel(G, c + dx, y + .83, -.13, .096, .034);
      }
    }
  }
}

function spandrel(G, x) {
  // Two pressed copper panels per bay. The patina is strongest near
  // the bottom folds and on the first pair south of the entrance.
  const r = rng(x * 1000);
  G.set('#393731', .47, .38).box(x, 38.29, -.18, 3.07, 1.88, .29);
  for (const y of [37.85, 38.7]) {
    G.set(x > 0 && x < 5 ? '#64756e' : '#63534b', .61, .23, 0, 5);
    panel(G, x, y, -.009, 2.95, .8);
    for (let i = 0; i < 44; i++) {
      const h = .04 + .66 * r() ** 2;
      G.set(r() < .55 ? '#607268' : '#6e594d', .58, .23, 0, 5);
      panel(G, x - 1.36 + .063 * i, y - .34 + h / 2, .013, .014 + .043 * r(), h);
    }
    G.set('#55655e', .58, .34, 0, 5);
    for (const s of [-1, 1]) {
      G.box(x + s * 1.447, y, .014, .059, .72, .12);
      G.box(x, y + s * .37, .013, 2.97, .057, .133);
    }
  }
  for (const y of [37.41, 38.278, 39.15]) G.set('#3d4339', .42, .38).box(x, y, -.018, 3.086, .078, .28);
}

function column(G, x) {
  G.set(STONE).box(x, 38.05, -.225, .79, 7.22, .358)
    .box(x, 34.79, -.023, .713, .92, .52)
    .lathe([[.35, 35.2], [.35, 35.26], [.301, 35.3], [.301, 35.35], [.24, 35.39], [.221, 41.15],
      [.26, 41.16], [.26, 41.22], [.224, 41.24], [.275, 41.52], [.334, 41.6]], 20, x, 0, -.046);
  // Narrow fillets between the flutes run up into the bell of the capital.
  G.set(LIGHT);
  for (let i = -6; i <= 6; i++) {
    const a = i * Math.PI / 12, p = (r, h) => [x + r * Math.sin(a), h, -.046 + r * Math.cos(a)];
    G.bar(p(.24, 35.37), p(.222, 41.15), .014, 4, 1, true);
    if (!(i % 2)) G.bar(p(.22, 41.23), p(.324, 41.57), .019, 5, 2.6, true);
  }
  G.box(x, 41.62, -.05, .741, .096, .68);
}

function cornice(G) {
  G.set(STONE, .83, 0, 0, 15).box(0, 42.82, -.258, 20.13, 2.29, .51)
    .box(0, 44.155, -.211, 17.06, .371, .424);
  G.set(LIGHT);
  for (const [y, h, d] of [[41.68, .12, .28], [41.81, .055, .19], [41.9, .061, .123],
    [42.496, .051, .138], [42.65, .045, .23], [42.74, .081, .19], [42.968, .114, .304]]) {
    G.box(0, y, 0, 20.27, h, 2 * d);
  }
  for (let x = -10; x < 10; x += .081) G.box(x, 42.574, .12, .044, .105, .156);
  for (const s of [-1, 1]) {
    for (const x of [1.5, 2.5]) {
      G.set('#a09380').cyl(s * PITCH * x, 42.222, .03, .119, .11, 12, 1, Math.PI / 2);
      G.set(LIGHT).cyl(s * PITCH * x, 42.222, .09, .086, .065, 10, 1, Math.PI / 2);
    }
    G.tri([8.51 * s, 43.96, 0], [8.51 * s, 44.29, 0], [9.42 * s, 43.96, 0])
      .tor(s * 8.69, 44.106, .018, .109, .024, 4, 12, 0);
  }
}

function door(G) {
  G.set('#6c5046', .65, .22, 0, 5).box(0, 38.846, -.175, 3.116, .734, .27);
  G.set(IRON).box(0, 36.094, -.233, 2.088, 3.3, .2);
  G.set('#37312c', .16, .36, -.28);
  panel(G, 0, 37.23, -.104, 1.71, .476);
  G.set('#f1bc66', .45, .16, -.95).sph(0, 37.384, -.096, .318, 12, 6, .43);
  G.set(STONE).box(0, 37.829, -.053, 2.93, .214, .257)
    .box(0, 38.144, -.043, 2.879, .367, .265)
    .box(0, 38.393, -.047, 2.97, .164, .397).box(0, 38.524, .02, 3.101, .121, .54);
  for (const s of [-1, 1]) {
    G.set('#383230').box(s * .435, 35.748, -.091, .86, 2.365, .114);
    G.set('#1c2227', .16, .38, -.28);
    panel(G, s * .435, 35.821, -.012, .69, 1.97);
    G.set('#86765a', .28, .56).box(s * .109, 35.61, .02, .034, .36, .08);
    G.set(STONE).box(s * 1.299, 36.089, -.103, .493, 3.32, .349)
      .box(s * 1.357, 38.004, .121, .128, .919, .198)
      .cyl(s * 1.36, 37.563, .128, .097, .157, 9, 1, 0, 0, Math.PI / 2);
    for (let j = 1; j < 6; j++) G.cyl(s * 1.142, 37.835 - j * .492, .082, .054, .05, 9, 1, Math.PI / 2);
  }
  G.set(LIGHT);
  for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) {
    G.cyl((2 * i + .5 * s) * .228, 37.835, .091, .054, .05, 9, 1, Math.PI / 2);
  }
  // A small anthemion crest above the carved tablet.
  for (let i = -3; i <= 3; i++) {
    const x = i * .45;
    for (let j = -2; j <= 2; j++) G.bar([x, 38.57, .202], [x + j * .04, 38.784 - j * j * .021, .202], .017, 5, 1.43);
    if (i < 3) G.tor(x + .225, 38.574, .2, .104, .022, 4, 8, 0, 0, 0, Math.PI);
  }
  G.set(STONE).box(0, 34.453, -.047, 2.117, .188, .65);
}

// A black board on the north column and a shorter timber board hung
// on two chains from a wrought-iron bracket on the south column.
function blade(G, s) {
  const x = s * SIGN_X, north = s < 0;
  G.set(IRON).box(x, 37.982, .018, .102, .85, .252).box(x, 37.937, .694, .055, .05, 1.376);
  if (north) {
    G.hose([[x, 38.31, .139], [x, 38.016, .724], [x, 38.289, 1.197]], .027, 10, 5);
    G.box(x, 37.636, .675, .054, .562, 1.253);
  } else {
    for (const d of [-1, 1]) {
      G.tor(x, 38.109, .78 + d * .169, .147, .012, 4, 12, 0, Math.PI / 2);
      G.bar([x, 37.96, .945 + d * .331], [x, 37.52, .945 + d * .304], .011);
    }
    G.set('#725138').box(x, 37.255, .945, .058, .541, .788);
  }
}

function lettering(mesh) {
  const sign = (name, mat, x, y, z, w, h, yaw = 0) => {
    const face = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    face.position.set(x, y, z); face.rotation.y = yaw;
    face.name = name; face.receiveShadow = true;
    mesh.add(face);
  };
  const inscription = paintSign(896, 108, '#afa596', p => {
    p.fillStyle = '#201c1a'; p.font = 'bold 68px Georgia, serif'; p.letterSpacing = '5px';
    p.fillText('ARCADE BUILDING', 448, 57, 728);
  }, .05);
  sign('arcade_inscription', inscription, 0, 38.132, .114, 2.56, .315);
  const number = paintSign(144, 68, '#dfb16b', p => {
    p.fillStyle = '#38231c'; p.font = 'bold 64px Georgia, serif'; p.fillText('618', 72, 34);
  }, .34);
  sign('arcade_number', number, 0, 37.244, .156, .333, .159);
  const open = paintSign(208, 92, '#242329', p => {
    p.strokeStyle = '#3086a6'; p.lineWidth = 4;
    p.beginPath(); p.ellipse(104, 46, 97, 40, -.08, 0, 2 * Math.PI); p.stroke();
    p.font = 'italic 64px cursive'; p.fillStyle = '#d54333'; p.fillText('Open', 104, 46, 161);
  }, 1.65);
  sign('angler_open', open, 2.86, 36.875, -.105, .515, .226);
  const office = paintSign(560, 256, '#171517', p => {
    p.fillStyle = '#c8a975'; p.font = '44px Georgia, serif'; p.fillText('KNOXVILLE', 280, 64);
    p.font = '60px Georgia, serif'; p.fillText('OFFICE SUITES', 280, 140, 494);
    p.fillRect(53, 193, 454, 4);
  }, .05);
  const angler = paintSign(468, 320, '#865b39', p => {
    p.fillStyle = '#43251d'; p.fillRect(10, 93, 448, 125);
    p.fillRect(39, 0, 10, 320); p.fillRect(419, 0, 10, 320);
    p.beginPath(); p.arc(234, 160, 134, 0, 2 * Math.PI); p.fill();
    p.fillStyle = '#ede4d9'; p.font = 'bold 39px Georgia, serif'; p.fillText('THE', 234, 70);
    p.font = 'bold 64px Georgia, serif'; p.fillText('SMOKY MOUNTAIN', 234, 151, 422);
    p.font = 'bold 46px Georgia, serif'; p.fillText('ANGLER', 234, 235);
  }, .05);
  for (const s of [-1, 1]) {
    sign('knoxville_office_suites', office, -SIGN_X + s * .05, 37.636, .675, 1.25, .56, s * Math.PI / 2);
    sign('smoky_mountain_angler', angler, SIGN_X + s * .05, 37.255, .945, .786, .54, s * Math.PI / 2);
  }
}
