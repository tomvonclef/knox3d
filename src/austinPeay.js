// Austin Peay Memorial Administration Building, on The Hill.
// Local +x runs up the line of offices towards the double gable,
// +z faces Ayres Hall. Levels are metres in the game datum.
import { campusPosts, peayPosts } from './campusLamps.js';
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign } from './signs.js';

const Q = Math.PI / 2, A = Q + .443, C = Math.cos(A), S = Math.sin(A);
const X = -604.01, Z = 599.37;
const point = (x, z) => [X + x * C + z * S, Z - x * S + z * C];
const grade = (W, x, z) => W.groundAt(...point(x, z));
const LEFT = -29.65, RIGHT = 28.83, END = 26.91, STEP = .928;
const BACK = -10.573, FORE = 9.052, BAY = 12.253, VALLEY = -.738;
const ENTRY = -5.821, SILL = 40.443, STONE = '#e6d9c0', SHADE = '#c9b9a4';
const sides = [-1, 1];
const stone = (G, c = STONE) => G.set(c, .87, 0, 0, 15);
const brick = G => G.set('#8e5946', .9, 0, 0, 27);
const metal = G => G.set('#343234', .61, .38);
function pane(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}
function slab(G, l, r, n, s, lo, hi) {
  G.box((l + r) / 2, (lo + hi) / 2, (n + s) / 2, r - l, hi - lo, s - n);
}

// Four relief panels in two lines flanking the hanging lamp. Draw
// blackletter strokes directly so the lettering survives GLB export
// without requiring a particular font on the viewing machine.
const letters = {
  A: [8, '08 33 42 52 68', '15 55', '02 21 40 61 71'],
  B: [7, '01 30 51 62 44 25', '11 17 38 67 66 44', '31 37'],
  M: [9, '01 11 17 28', '11 30 42 47 58', '42 60 72 77 88'],
  P: [7, '01 11 17 28', '12 30 62 65 46 25', '31 35'],
  a: [6, '42 13 16 28 46', '42 47 58'],
  d: [6, '42 13 17 38 47 42 20 10'],
  e: [6, '14 34 52 32 13 17 38 57'],
  g: [6, '42 13 16 27 46', '42 48 39 19 08'],
  i: [3, '03 12 17 28', '10 11'],
  l: [3, '01 10 17 28'],
  m: [8, '03 12 18', '13 32 38', '33 52 57 68'],
  n: [6, '03 12 18', '13 32 43 47 58'],
  o: [6, '42 13 17 38 47 42'],
  r: [5, '03 12 17 28', '14 32 43'],
  s: [6, '52 32 13 15 45 47 28 07', '16 43'],
  t: [4, '21 27 38', '03 33'],
  u: [6, '03 12 17 28 46', '43 47 58'],
  y: [6, '03 12 16 27 46', '43 48 39 19']
};
function sign(mesh) {
  for (const [text, side, y] of [['Austin Peay', -1, 44.512], ['Memorial', 1, 44.512],
    ['Administration', -1, 43.826], ['Building', 1, 43.826]]) {
    const mat = paintSign(768, 128, '#b7a88e', p => {
      const width = [...text].reduce((w, ch) => w + (letters[ch]?.[0] || 3), 0);
      const k = Math.min(10.3, 680 / width);
      p.lineJoin = 'bevel';
      for (const [color, offset, thick] of [['#5b4937', 5, 14], ['#e4d2b1', -2, 12], ['#c7b593', 0, 8]]) {
        p.strokeStyle = color;
        let x = 384 - k * width / 2;
        for (const ch of text) {
          const [w, ...lines] = letters[ch] || [3];
          for (const line of lines) {
            p.beginPath();
            line.split(' ').forEach(([a, b], i) => {
              const u = x + Number(a) * k - offset / 2, v = 18 + Number(b) * 10.38 + offset;
              if (i) p.lineTo(u, v); else p.moveTo(u, v);
            });
            p.lineWidth = thick; p.stroke();
          }
          x += w * k;
        }
      }
    }, 0);
    const plane = new T.Mesh(new T.PlaneGeometry(1.211, .212), mat);
    plane.name = 'austin_peay_' + text.toLowerCase().replace(' ', '_');
    plane.position.set(ENTRY + .851 * side, y, FORE + .472);
    mesh.add(plane);
  }
}
// Warren LeMay's view 29. Local z=0 is the brick face of the recess.
// Dimensions come from the door photograph projected onto each plane.
export function peayDoors(G) {
  const y = SILL;
  const wood = () => G.set('#492b20',.69,0,0,3);
  const brass = () => G.set('#c29951',.33,.61);
  const steel = () => G.set('#a49982',.44,.58);
  wood().box(0,y+1.05,.043,1.74,2.1,.082);
  // The threshold spans the two leaves. Return the moulding into the
  // stone reveals instead of leaving a bright slit beside the frame.
  steel().box(0,y+.011,.162,1.74,.022,.176);
  for (const d of sides) {
    const x = d*.398;
    wood().box(x,y+1.027,.089,.785,2.009,.025);
    for (const [dx,z,w] of [[.815,.119,.044],[.854,.136,.028],[.887,.113,.038]]) {
      stone(G,SHADE).box(d*dx,y+1.043,z,w,2.086,.074);
    }
    for (const h of [.105,1.094,1.89]) metal(G).cyl(.79*d,y+h,.133,.014,.078,8);
    // Three lights across, four down. The lower two rows reflect the
    // path and lawn. Keep the wood dividers forward of the glass.
    const cx = .369*d;
    wood().box(cx,y+1.343,.113,.564,1.091,.02);
    for (let j=0; j<4; j++) for (let i=-1; i<=1; i++) {
      const glass = ['#958b71','#aca67b','#a6a07a','#d5ccb4'][j];
      pane(G.set(glass,.21,.23),cx+i*.174,y+.953+j*.262,.153,.237,.126);
    }
    for (let j=1; j<=3; j++) wood().box(cx,y+.822+j*.262,.132,.534,.021,.023);
    for (const k of sides) wood().box(cx+k*.087,y+1.346,.132,.017,1.05,.023);
    G.set('#ddc856',.73).cyl(cx,y+1.216,.144,.083,.009,20,1,Q);
    for (const dy of [-.019,.022]) G.set('#353225').box(cx,y+1.216+dy,.151,.138,.01,.004);
    brass().box(.055*d,y+1.081,.128,.083,.646,.025)
      .box(.054*d,y+.921,.204,.024,.139,.024);
    for (const h of [.861,.981]) brass().cyl(.054*d,y+h,.17,.014,.081,8,1,Q);
  }
  steel().cyl(.059,y+1.025,.153,.024,.037,12,1,Q);
  metal(G).box(.059,y+1.025,.174,.005,.022,.006);
  for (const [h,w,z] of [[2.04,1.658,.135],[2.084,1.738,.155],[2.133,1.789,.132]]) {
    wood().box(0,y+h,z,w,.047,.075);
  }
}

function door(G, sill, width) {
  const w = width / 2;
  G.set('#452c21', .67, 0, 0, 3).box(0, sill + 1.103, .043, width + .094, 2.241, .082);
  for (const d of sides) {
    const u = d * w / 2;
    pane(G.set('#553327', .65, 0, 0, 3), u, sill + 1.086, w - .046, 2.149, .092);
    pane(G.set('#293237', .17, .41), u, sill + 1.382, w - .212, 1.148, .113);
    G.set('#573427');
    for (let k = 1; k <= 3; k++) pane(G, u, sill + .808 + .287 * k, w - .168, .031, .129);
    for (const s of sides) pane(G, u + s * (w - .212) / 6, sill + 1.382, .025, 1.216, .136);
    G.set('#ab874f', .35, .71).box(.059 * d, sill + .962, .145, .046, .297, .053);
  }
}
function tracery(G, x, y, w, z) {
  for (const d of sides) {
    stone(G).bar([x, y + .35 * w, z], [x + d * .411 * w, y + .046 * w, z], .046)
      .bar([x + d * .411 * w, y + .046 * w, z], [x + d * .45 * w, y - .391 * w, z], .048)
      .bar([x, y - .145 * w, z], [x + d * .328 * w, y + .071 * w, z], .029);
  }
}
function portal(G) {
  G.push(ENTRY, 0, FORE);
  G.push(0, 0, -1.219);
  pane(brick(G), 0, 42.161, 2.253, 3.649, 0);
  peayDoors(G);
  stone(G, SHADE).box(0, 42.805, .046, 2.046, .184, .179);
  G.pop();
  stone(G).box(0, 40.309, -.217, 4.187, .268, 2.054);
  G.set('#28292a').box(.054, SILL + .006, -.269, 1.538, .012, 1.302);
  for (const d of sides) {
    metal(G).cyl(.901*d,SILL+.032,-.889,.014,.064,8)
      .cyl(.901*d,SILL+.065,-.889,.029,.01,10);
  }
  // The deeply recessed pointed arch is made of concentric voussoirs.
  const mark = (j, w, z) => {
    const t = j * Q / 12, a = Math.sin(t);
    return [w * a, 41.942 + w * 1.177 * Math.cos(t) * (1 - .204 * Math.abs(a)), z];
  };
  const sections = [[.932, -1.227], [.923, .151], [.956, .258], [1.057, .269],
    [1.109, .363], [1.172, .377], [1.211, .455], [1.296, .48], [1.344, .407]];
  for (let k = 1; k < sections.length; k++) {
    const a = sections[k - 1], b = sections[k];
    for (let j = -12; j < 12; j++) {
      const p = mark(j, ...b), q = mark(j + 1, ...b);
      stone(G, k % 2 ? '#b5a68a' : '#cfbd9d').quad(mark(j, ...a), mark(j + 1, ...a), q, p);
      if (k === sections.length - 1) stone(G).quad(p, q, [q[0], 43.62, q[2]], [p[0], 43.62, p[2]]);
    }
    for (const d of sides) {
      const p = mark(12 * d, ...a), q = mark(12 * d, ...b);
      stone(G, k % 2 ? '#b3a48b' : '#cfbea2').quad(p, q, [q[0], SILL, b[1]], [p[0], SILL, a[1]]);
    }
  }
  for (const d of sides) {
    const x = 1.664 * d;
    stone(G).box(x, 42.073, .102, .658, 3.277, .621)
      .box(1.88 * d, 43.045, .371, .157, 5.317, .353)
      .box(1.756 * d, 43.107, .452, .072, 5.251, .195)
      .box(1.574 * d, 41.939, .47, .278, .213, .143);
    for (let j = 0; j < 5; j++) stone(G, SHADE).box(1.583 * d, 41.953, .559, .028, .213, .051, 0, 0, j * .628);
    for (const y of [40.681, 40.742]) stone(G).box(1.201 * d, y, .419, .446, .044, .194);
    stone(G).box(.24 * d, 44.013, .539, .095, 1.069, .235);
  }
  stone(G).box(0, 44.664, .151, 3.694, 2.103, .573)
    .box(0, 43.602, .511, .517, .136, .325);
  for (const y of [43.826, 44.512]) for (const d of sides) {
    stone(G, SHADE).box(.851 * d, y, .445, 1.238, .243, .045);
  }
  // Small projecting canopy and two stone shafts flanking the light.
  stone(G).box(0,43.746,.574,.336,.078,.25).box(0,43.827,.584,.176,.104,.173);
  for (const d of sides) {
    stone(G).cyl(.226*d,44.125,.641,.039,.716,10);
    for (const y of [43.82,43.85,44.401,44.431]) stone(G,SHADE).cyl(.226*d,y,.641,.055,.022,10);
    stone(G).box(.156*d,44.535,.718,.046,.221,.245)
      .bar([0,44.608,.834],[.154*d,44.441,.834],.024,6);
  }
  stone(G).box(0,44.658,.713,.407,.052,.3);
  G.set('#ebffce', .21, .14, -.891).sph(0,44.311,.79,.058,12,8,1.79);
  metal(G).cyl(0,44.486,.789,.058,.164,8);
  for (let j = 0; j < 7; j++) {
    const a = .328 + .117 * j;
    stone(G, j % 2 ? '#d4c3a7' : STONE).box(0, 44.803 + j * .138, .478, 2 * a, .136, .743 + j * .064);
  }
  stone(G).box(0, 46.695, .138, 3.962, 2.339, .593);
  for (let j = 0; j < 4; j++) {
    stone(G, j % 2 ? '#ccbeac' : STONE).box(0, 45.112 + j * .152, .443, 3.619 + j * .113, .157, .142 + j * .109);
  }
  for (const d of sides) {
    pane(metal(G), 1.361 * d, 46.757, .286, 1.662, .441);
    tracery(G, 1.361 * d, 47.39, .371, .502);
    stone(G).box(1.749 * d, 46.731, .456, .182, 2.174, .182);
  }
  stone(G).box(0, 47.019, .747, 1.305, 3.214, .821)
    .box(0, 48.604, .678, 1.476, .154, .992);
  pane(G.set('#586773', .19, .45), 0, 46.967, .826, 2.155, 1.171);
  stone(G).box(0, 46.572, 1.214, .929, .104, .182).tor(0, 47.88, 1.223, .283, .059, 4, 12, 0);
  tracery(G, 0, 47.338, .814, 1.23);
  for (const d of sides) for (let j = -2; j <= 2; j++) {
    G.set('#c4c1b4').bar([-.391 * d, 46.534 + .309 * j, 1.193], [.391 * d, 47.397 + .309 * j, 1.193], .014, 3);
  }
  G.pop();
}

function lights(G, x, y, n, h = 2.468, pointed = false) {
  const a = .784, w = n * a;
  pane(stone(G), x, y, w + .209, h + .198, .031);
  for (let j = 0; j < n; j++) {
    const u = x + (j + .5 - n / 2) * a;
    const color = shade(y > 45 ? '#647380' : '#414744', .51 + G.r() * .948);
    pane(G.set(color, .19, .32), u, y, a - .114, h - .086, .049);
    G.set('#ded7c5');
    const rows = h > 1.891 ? 6 : 3;
    for (let j = 1; j < rows; j++) pane(G, u, y + h * (j / rows - .5), a - .107, .023, .061);
    for (const d of sides) pane(G, u + d * .112, y, .019, h, .065);
    if (pointed) tracery(G, u, y + h / 2 - .257, .751, .098);
  }
  if (h > 1.891) stone(G).box(x, y + .104, .079, w + .122, .109, .13);
  stone(G).box(x, y - h / 2 - .061, .056, w + .251, .106, .162);
  for (const d of sides) G.box(x + d * (w / 2 + .074), y, .066, .103, .41, .082);
}
function brickwork(G, l, r, base = 30.38, top = 47.834) {
  const x = (l + r) / 2, w = r - l;
  pane(brick(G), x, (base + top) / 2, w, top - base, 0);
  if (base < 40) {
    stone(G, SHADE).box(x, 40.16, .042, w, .177, .147)
      .box(x, 40.773, .041, w, .118, .132);
  }
}
function eaves(G, l, r) {
  metal(G).box((l + r) / 2, 47.823, .142, r - l, .137, .393)
    .box((l + r) / 2, 47.723, .049, r - l, .079, .184);
}
function pipe(G, x, h) {
  metal(G).cyl(x, (47.567 + h) / 2, .137, .072, 47.567 - h, 6)
    .cyl(x, 47.518, .133, .101, .444, 7, 1.526);
  for (let i = 41; i < 47; i += 2) G.box(x, i, .089, .232, .059, .161);
}
function front(G) {
  G.push(0, 0, FORE);
  brickwork(G, LEFT, ENTRY - 1.621);
  brickwork(G, ENTRY + 1.621, STEP);
  eaves(G, LEFT, STEP);
  for (const [x, n] of [[-26.623, 3], [-21.71, 3], [-16.943, 3], [-11.108, 2], [-1.203, 3]]) {
    lights(G, x, 46.179, n, 2.401, true);
    if (x === -11.108) lights(G, x, 41.624, 2, .874);
    else lights(G, x, 42.163, n, 2.34);
  }
  for (const x of [-28.694, -14.725]) pipe(G, x, 38.328);
  G.pop();
  portal(G);
  G.push(0, 0, BAY);
  brickwork(G, STEP, RIGHT);
  eaves(G, STEP, RIGHT);
  for (const x of [4.886, 12.539, 16.421, 18.943, 25.363]) {
    const n = x === 16.421 || x === 18.943 ? 2 : 3;
    lights(G, x, 42.174, n);
    lights(G, x, 46.161, n);
    if (x > 12) lights(G, x, 38.646, n, 1.791);
  }
  for (const x of [8.78, 21.78]) {
    G.push(x);
    stone(G, SHADE).box(0, 44.078, .397, 1.814, 8.421, .818)
      .box(0, 48.41, .402, 1.994, .448, .912);
    G.push(0, 0, .811);
    lights(G, 0, 42.132, 2, 2.623);
    lights(G, 0, 46.116, 2, 2.604);
    G.pop();
    for (const d of sides) {
      G.push(.899 * d, 0, .398, 0, d * Q);
      for (const h of [42.132, 46.116]) pane(G.set('#536269', .196, .36), 0, h, .527, 2.563, .021);
      G.pop();
    }
    G.pop();
  }
  for (const x of [6.921, 23.376]) pipe(G, x, 37.361);
  G.pop();
}
function gable(G, width, peak, left, right) {
  const y = 52.476;
  brick(G).quad([0, 47.834, 0], [width, 47.834, 0], [width, right, 0], [0, left, 0])
    .tri([0, left, 0], [width, right, 0], [peak, y, 0]);
  stone(G, SHADE).bar([0, left, .016], [peak, y, .016], .107, 4)
    .bar([peak, y, .016], [width, right, .016], .107, 4);
  pane(metal(G), peak, 50.952, .19, 1.039, .021);
  for (let i = 0; i < 6; i++) pane(G.set('#70645a'), peak, 50.532 + i * .157, .213, .031, .028);
}
function wallEnd(G, x, a, b, peak, north) {
  const w = Math.abs(a - b);
  face(G, [x, a], [x, b], () => {
    brickwork(G, 0, w);
    // The valley is higher than the outer eaves on both gables.
    const roof = z => z === VALLEY ? 49.717 : z === BACK ? 48.158 :
      z === FORE ? 48.19 : z === BAY ? 48.228 : north ? 48.233 : 49.717;
    gable(G, w, Math.abs(a - peak), roof(a), roof(b));
    for (const u of [w / 2 - 2.218, w / 2 + 2.169]) {
      lights(G, u, 46.193, 3);
      if (north && u > w / 2) {
        G.push(u - .882, 0, .014);
        metal(G).box(0, 42.168, .089, .225, .473, .197);
        G.set('#c7b592', .414, .08, -.46).box(0, 42.172, .167, .134, .29, .119);
        G.pop();
      } else lights(G, u, 42.184, 3);
      lights(G, u, 38.672, 3, 1.789);
    }
  });
}
function exterior(G) {
  front(G);
  wallEnd(G, LEFT, BACK, VALLEY, -4.757, false);
  wallEnd(G, LEFT, VALLEY, FORE, 3.165, false);
  wallEnd(G, RIGHT, BAY, .612, 6.447, true);
  wallEnd(G, END, .612, BACK, -4.757, false);
  face(G, [END, BACK], [LEFT, BACK], l => {
    brickwork(G, 0, l);
    eaves(G, 0, l);
    // The rear service court is considerably lower than the lawn.
    // Carry the repeated jamb spacing around the unsighted west wall.
    for (let i = 0; i < 12; i++) {
      const u = (i + .5) * l / 12;
      lights(G, u, 46.204, 3);
      lights(G, u, 42.166, 3);
      if (i < 8) lights(G, u, 38.151, 3, 2.21);
      if (i > 3 && i < 8) lights(G, u, 34.886, 3, 1.589);
    }
    for (let j = 0; j < 4; j++) pipe(G, 1.028 + 18.106 * j, 34.309);
  });
  face(G, [STEP, FORE], [STEP, BAY], l => {
    brickwork(G, 0, l);
    lights(G, l / 2, 46.174, 2);
    lights(G, l / 2, 42.178, 2);
  });
  face(G, [RIGHT, -2.563], [END, -2.563], l => brickwork(G, 0, l));
  face(G, [RIGHT, .612], [RIGHT, -2.563], l => {
    brickwork(G, 0, l, 34.317, 47.437);
    G.push(l / 2);
    door(G, 39.617, 1.775);
    stone(G).tor(0, 41.53, .133, .979, .113, 4, 12, 0, 0, 0, Math.PI);
    for (const d of sides) G.box(d * .969, 40.602, .118, .197, 2.062, .201);
    lights(G, 0, 46.096, 2);
    G.pop();
  });
}

function roofs(G) {
  // Two long ridges and a third over the projecting offices. The
  // mechanical plant occupies a raised flat in the valley between them.
  const red = '#9d503f';
  function pitch(l, r, v, z, lo, hi) {
    G.set(red, .873).quad([l, lo, v], [l, hi, z], [r, hi, z], [r, lo, v]);
    const rows = Math.round(Math.hypot(hi - lo, z - v) / .261);
    for (let i = 1; i < rows; i++) {
      const t = i / rows;
      G.set('#713f34', .86).box((l + r) / 2, lo + t * (hi - lo), v + t * (z - v), r - l, .043, .059);
    }
  }
  // Return the eave to the wall soffit under each pitched overhang.
  for (const [l, r, z, h] of [[LEFT, END, BACK, 48.158], [LEFT, STEP, FORE, 48.19], [STEP, RIGHT, BAY, 48.228]]) {
    brick(G).quad([l, 47.834, z], [r, 47.834, z], [r, h, z], [l, h, z]);
  }
  pitch(LEFT, END, -10.949, -4.753, 47.881, 52.443);
  pitch(LEFT, END, -4.753, VALLEY, 52.443, 49.717);
  pitch(LEFT, STEP, VALLEY, 3.153, 49.717, 52.447);
  pitch(LEFT, STEP, 3.153, 9.453, 52.447, 47.902);
  pitch(STEP, RIGHT, .612, 6.415, 48.233, 52.462);
  pitch(STEP, RIGHT, 6.415, 12.672, 52.462, 47.924);
  slab(G.set('#a09b8f'), STEP, END, -2.26, 4.375, 49.344, 50.934);
  slab(G, STEP, END, VALLEY, .67, 47.775, 50.894);
  // Close the steeper gable at the join with the lower roof.
  face(G, [STEP, .612], [STEP, BAY], l => gable(G, l, 5.81, 48.233, 48.228));
  slab(G.set('#a0907e'), END, RIGHT, -2.563, .612, 47.201, 48.243);
  G.set('#9c9b93', .754, .147).box(7.223, 52.781, -.317, 7.244, 3.798, 3.845)
    .box(7.223, 54.689, -.317, 7.438, .149, 3.991);
  G.set('#4c5050', .618, .355).box(10.907, 52.998, -.317, .175, 2.236, 2.838)
    .box(7.193, 53.143, 1.627, 4.29, 1.793, .166);
  for (let i = 0; i < 9; i++) G.set('#7c8586').box(7.193, 52.424 + i * .181, 1.743, 4.305, .058, .107);
  for (const x of [-13.05, -.233]) {
    G.set('#908e83').box(x, 51.783, 1.711, 1.392, 1.024, .946);
    G.set('#68695f').box(x, 52.331, 1.711, 1.501, .136, 1.03);
  }
  for (const [l, r, z] of [[LEFT, END, -4.753], [LEFT, STEP, 3.153], [STEP, RIGHT, 6.415]]) {
    G.set('#7c4a3b').box((l + r) / 2, 52.426, z, r - l, .156, .194);
  }
}

const BOTTOM = 5.724, TOP = .814, LAND = 39.617, STAIRS = 29.804;
const stalls = [-1.576, 1.033, 6.678, 9.319, 12.044, 14.684, 17.35, 20.032, 22.682];
function steps(G, W) {
  const low = grade(W, STAIRS, BOTTOM) + .069, count = 14;
  for (let i = 0; i < count; i++) {
    const z = j => BOTTOM + (TOP - BOTTOM) * j / count;
    slab(stone(G, i % 2 ? '#988b79' : '#a79984'), RIGHT, 30.831, z(i + 1), z(i), low - .238, low + (LAND - low) * (i + 1) / count);
  }
  for (const u of [RIGHT + .086, 30.659]) {
    const a = [u, low + .92, BOTTOM], b = [u, LAND + .92, TOP];
    metal(G).bar(a, b, .033);
    for (let j = 0; j <= 4; j++) {
      G.cyl(u, low + (LAND - low) * j / 4 + .459, BOTTOM + (TOP - BOTTOM) * j / 4, .026, .922, 6);
    }
  }
  slab(brick(G), RIGHT, 31.22, -2.557, TOP, 35.559, LAND - .165);
  slab(stone(G, SHADE), RIGHT, 31.22, -2.557, TOP, LAND - .165, LAND);
  G.push(31.21, 0, -.246, 0, Q);
  lights(G, 0, 38.285, 1, 1.016);
  G.pop();
  for (const x of [30.827, 31.207]) {
    brick(G).quad([x, 36.591, BOTTOM], [x, 36.591, TOP], [x, LAND + .769, TOP], [x, low + 1.112, BOTTOM]);
    stone(G, SHADE).bar([x, LAND + .835, TOP], [x, low + 1.183, BOTTOM], .156, 4);
  }
  stone(G).quad([30.827, LAND + .847, TOP], [31.207, LAND + .847, TOP],
    [31.207, low + 1.187, BOTTOM], [30.827, low + 1.187, BOTTOM]);
  brick(G).box(31.008, low + .526, BOTTOM, .402, 1.47, .087);
  slab(brick(G), 30.827, 31.209, -2.561, TOP, LAND, LAND + .753);
  slab(stone(G, SHADE), 30.774, 31.279, -2.592, TOP + .063, LAND + .75, LAND + .865);
  // A low covered opening beside the lower landing.
  slab(stone(G, SHADE), END, 30.045, -8.698, -2.553, 39.355, 40.092);
  for (const x of [27.445, 29.686]) for (const z of [-8.421, -4.572]) {
    brick(G).box(x, 37.443, z, .447, 4.181, .454);
  }
  slab(brick(G), 29.511, 29.967, -8.434, -4.569, 35.421, 37.294);
  slab(stone(G, SHADE), 29.47, 30.03, -8.493, -4.515, 37.294, 37.399);
}
function rear(G) {
  // Lower service roofs on the steep drop west of the front lawn.
  slab(brick(G), -22.809, -11.883, -22.43, BACK, 32.14, 40.537);
  slab(G.set('#a09989'), -22.85, -11.833, -22.454, BACK, 40.531, 40.586);
  for (const [x, z, u, v] of [[-22.8, -22.43, -11.9, -22.43], [-22.8, BACK, -22.8, -22.43], [-11.9, -22.43, -11.9, BACK]]) {
    face(G, [u, v], [x, z], l => {
      brick(G).box(l / 2, 40.813, 0, l, .528, .314);
      stone(G, SHADE).box(l / 2, 41.126, 0, l, .129, .403);
      for (const y of [35.227, 38.453]) for (const d of sides) lights(G, l / 2 + d * 2.395, y, 2, 1.775);
    });
  }
  slab(metal(G), -28.53, -23.095, -23.884, BACK, 36.712, 36.906);
  for (const x of [-28.223, -23.348]) for (const z of [-23.44, -17.136, -11.221]) {
    G.box(x, 34.565, z, .148, 4.355, .157);
  }
  for (const x of [-27.234, -24.582]) {
    G.push(x, 0, BACK - .019, 0, Math.PI);
    door(G, 33.542, 1.995);
    G.pop();
  }
}
// Hedges run along the front of the two wings, leaving the main walk
// clear. Broad evergreens screen the end of the parking row.
const hedges = [
  [-28.37, 10.17, -8.587, 10.22, .933],
  [-3.31, 10.86, -.061, 10.86, 1.195],
  [1.265, 13.249, 21.473, 13.557, 1.261],
  [21.747, 13.981, 26.736, 14.142, 4.653],
  [23.416, 14.809, 28.793, 14.451, 4.281],
  [30.784, -4.161, 30.922, -3.474, .647]
];
export function peayBeds(row) {
  for (const [x, z, x1, z1, h] of hedges) row(point, x, z, x1, z1, h, h > 2 ? 1.42 : .656);
}

// Yellow curb on the downhill side of each approach. The return at
// the south entrance stops before the cut through to the crosswalk.
function paintedCurbs(G, W) {
  const yellow = () => G.set('#edb530', .86);
  for (const run of [
    [[-18.27, 26.27], [-10.04, 24.79], [-6.64, 24.17], [-5.41, 23.81],
      [-4.59, 23.33], [-3.99, 22.61], [-3.54, 21.37]],
    [[22.97, 20.57], [23.14, 21.23], [23.62, 21.83], [24.25, 22.16],
      [25.04, 22.27], [26.26, 22.14], [27.79, 21.88], [29.36, 21]]
  ]) {
    let prev;
    for (let i = 1; i < run.length; i++) {
      const [x, z] = run[i - 1], [u, v] = run[i];
      const len = Math.hypot(u - x, v - z), n = Math.ceil(len / .45);
      const dx = (z - v) * .087 / len, dz = (u - x) * .087 / len;
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const a = x + j / n * (u - x), b = z + j / n * (v - z);
        const h = grade(W, a, b);
        const row = [[a - dx, h + .059, b - dz], [a + dx, h + .059, b + dz],
          [a + dx, h - .08, b + dz]];
        if (prev) yellow().quad(prev[0], prev[1], row[1], row[0])
          .quad(prev[1], prev[2], row[2], row[1]);
        prev = row;
      }
    }
  }
}

function apron(G, W) {
  paintedCurbs(G, W);
  const h = grade(W, ENTRY, 15.37) + .041;
  for (let j = 0; j < 3; j++) {
    const line = (i, d) => [ENTRY + 1.518 * d, SILL + (h - SILL) * i / 3, 9.826 + (15.37 - 9.826) * i / 3];
    stone(G, j % 2 ? '#ad9f8e' : '#b7aa9a').quad(line(j, -1), line(j + 1, -1), line(j + 1, 1), line(j, 1));
  }
  for (const d of sides) {
    stone(G, SHADE).quad([ENTRY + d * 1.518, SILL, 9.826], [ENTRY + d * 1.518, h, 15.37],
      [ENTRY + d * 1.518, h - .611, 15.37], [ENTRY + d * 1.518, SILL - .688, 9.826]);
  }
  for (const x of stalls) {
    const z = 16.937, y = grade(W, x, z);
    metal(G).box(x, y + 1.091, z, .047, 2.28, .051)
      .box(x, y + 1.948, z, .296, .521, .049)
      .box(x, y + 1.595, z, .248, .154, .045);
    G.set('#e3e2d8').box(x, y + 1.595, z + .024, .225, .127, .01);
    for (const h of [1.568, 1.621]) metal(G).box(x, y + h, z + .031, .186, .012, .006);
  }
  steps(G, W);
  rear(G);
}
function notices(mesh, W) {
  function plate(name, mat, x, y, z, w, h) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    p.name = name;
    p.position.set(x, y, z);
    mesh.add(p);
  }
  const access = paintSign(244, 338, '#f3f2e8', p => {
    p.fillStyle = p.strokeStyle = '#244a8c';
    p.lineWidth = 6; p.strokeRect(9, 9, 226, 320);
    p.beginPath(); p.arc(108, 52, 18, 0, 4 * Q); p.fill();
    p.lineWidth = 17;
    p.beginPath(); p.arc(107, 139, 59, .48, 4.28); p.stroke();
    p.beginPath(); p.moveTo(108, 57); p.lineTo(111, 128); p.lineTo(164, 128); p.lineTo(189, 187); p.stroke();
    p.fillRect(107, 87, 47, 13);
    p.font = 'bold 56px sans-serif'; p.fillText('ENTRANCE', 122, 266, 203);
  }, 0);
  plate('austin_peay_accessible_entry', access, ENTRY - 2.355, 41.913, FORE + .123, .488, .673);
  const lift = paintSign(434, 346, '#e7e5de', p => {
    p.strokeStyle = p.fillStyle = '#333743';
    p.lineWidth = 5; p.strokeRect(8, 8, 418, 330);
    p.font = '49px sans-serif'; p.textAlign = 'left';
    ['Elevator to', 'Burchfiel Plaza &', 'Student Union', 'Bridge'].forEach((line, j) => {
      p.fillText(line, 28, 86 + j * 59, 375);
    });
  }, 0);
  plate('austin_peay_elevator', lift, ENTRY - 2.563, 41.185, FORE + .124, .914, .693);
  const reserve = paintSign(251, 452, '#db8932', p => {
    p.fillStyle = '#423b3d'; p.fillRect(17, 48, 217, 363);
    p.fillStyle = '#f9f0e6'; p.font = 'bold 42px sans-serif';
    ['Reserved', 'For', 'Parking', 'Permit'].forEach((line, i) => p.fillText(line, 125, 87 + i * 51, 193));
    // White panel for the individual permit number. The digits and
    // fine print on the small plate below vary between parking spaces.
    p.fillRect(31, 282, 189, 47);
    p.fillRect(42, 368, 163, 12);
  }, 0);
  for (const x of stalls) {
    plate('austin_peay_reserved_parking', reserve, x, grade(W, x, 16.937) + 1.948, 16.968, .293, .518);
  }
}

export function austinPeayWalk(W) {
  const xyz = (x, y, z) => { const [u, v] = point(x, z); return [u, y, v]; };
  const lo = grade(W, STAIRS, BOTTOM) + .069;
  const decks = [
    [...xyz(ENTRY, SILL, 8.593), ...xyz(ENTRY, SILL, 9.826), 3.037],
    [...xyz(ENTRY, SILL, 9.826), ...xyz(ENTRY, grade(W, ENTRY, 15.37) + .041, 15.37), 3.037],
    [...xyz(STAIRS, lo, BOTTOM), ...xyz(STAIRS, LAND, TOP), 1.993],
    [...xyz(STAIRS, LAND, TOP), ...xyz(STAIRS, LAND, -2.557), 1.993]
  ];
  const fences = [];
  const fence = (x, z, u, v, y, h) => fences.push([...point(x, z), ...point(u, v), y, h]);
  for (const x of [RIGHT + .086, 30.659]) fence(x, BOTTOM, x, TOP, lo - .167, LAND - lo + 1.265);
  fence(30.939, TOP, 30.939, -2.565, 35.64, 4.928);
  fence(RIGHT, -2.565, 31.165, -2.565, 35.64, 4.713);
  fence(29.725, -8.439, 29.725, -4.567, 35.432, 4.651);
  for (const x of [-28.223, -23.348]) for (const z of [-23.44, -17.136, -11.221]) fence(x - .079, z, x + .079, z, 32.39, 4.355);
  for (const x of stalls) fence(x - .058, 16.937, x + .058, 16.937, grade(W, x, 16.937) - .151, 2.437);
  for (const [x, z, u, v, tall] of hedges) {
    const h = grade(W, x, z), k = grade(W, u, v);
    fence(x, z, u, v, Math.min(h, k) - .32, tall + Math.abs(h - k) + .37);
  }
  return [decks, fences];
}
export function austinPeay(W, add) {
  const G = new Geo();
  G.r = rng(53);
  exterior(G);
  roofs(G);
  apron(G, W);
  campusPosts(G, W, peayPosts, X, Z, A);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'austin_peay_hall';
  mesh.material = lit();
  const ring = [[LEFT, FORE], [STEP, FORE], [STEP, BAY], [RIGHT, BAY], [RIGHT, -2.563], [END, -2.563],
    [END, BACK], [-11.883, BACK], [-11.883, -22.43], [-22.809, -22.43], [-22.809, BACK], [LEFT, BACK]];
  mesh.userData.solidWalls = ring.map((p, i) => [...p, ...ring[(i + 1) % ring.length], 30.38, i > 6 && i < 10 ? 41.2 : 47.85]);
  sign(mesh);
  notices(mesh, W);
}
