// City County Building, looking south from Main Street. In this frame
// u runs along the street, v runs beneath the arch toward the tower.
import * as T from 'three';
import { Geo } from './common.js';
import { mainSteps, mainStepsWalk } from './mainSteps.js';
import { lit, shade } from './crossover.js';
import { paintSign } from './signs.js';

const X = 298.75, Z = 185.9, yaw = .424, c = Math.cos(yaw), s = Math.sin(yaw);
const map = (u, v) => [X + c * u + s * v, Z - s * u + c * v];
const stone = '#c9c3b9', sill = '#928d85', bronze = '#483c33';
const front = 1.1, back = 11.1, columns = [-3.89, 4.42];

export function cityCountyPortico(add, W) {
  const G = new Geo();
  const slab = (l, r, a, b, low, high, tint = stone) => G.set(tint, .84, 0, 0, 15)
    .box((l + r) / 2, (low + high) / 2, (a + b) / 2, r - l, high - low, b - a);
  // The glass and stone return closes the wedge left between the curved
  // west lobby and the west wall of the arch.
  slab(-10.46, -4.24, 2.89, 9.26, 28, 39.9);
  slab(-6.36, -3.92, 9.21, 12.02, 28, 39.84);
  slab(-10.49, -4.21, 2.77, 3.08, 34.1, 40.14);
  slab(-10.43, -4.45, 2.81, 3.03, 28, 31.08, sill);
  G.set(bronze, .47, .34).box(-7.46, 32.59, 2.87, 5.96, 3.02, .1);
  for (let j = 0; j < 8; j++) {
    const x = -10.05 + .744 * j;
    G.set(shade('#6a604c', .94 + .07 * Math.cos(9 * j)), .39, .3, -.035).box(x, 32.11, 2.79, .69, 1.94, .04);
    G.set('#39342f', .18, .52).box(x, 33.57, 2.79, .69, .88, .04);
  }
  slab(-4.37, -3.53, 1.66, back, 30.6, 38.45);
  for (const y of [32.36, 33.03, 35.93, 38.36]) slab(-4.39, -3.51, 1.67, back, y, y + .023, sill);

  // Round ends, a dark wood soffit and two deep concrete fascias.
  for (const u of columns) {
    G.set(stone, .81, 0, 0, 15).cyl(u, 34.5, 1.65, .49, 7.92, 20);
    G.set('#b6b1aa').box(u, 32.97, 1.149, .48, .64, .068);
    // Green slatted bins inside the two columns.
    G.push(u - Math.sign(u) * .57, W.groundAt(...map(u, .91)), .91);
    G.set('#203532', .65, .24).cyl(0, .45, 0, .25, .71, 14).cyl(0, .03, 0, .192, .16, 10);
    for (let i = 0; i < 14; i++) {
      const r = i * Math.PI / 7;
      G.set('#236156', .46, .5).box(.27 * Math.sin(r), .46, .27 * Math.cos(r), .061, .73, .034, 0, r);
    }
    G.set('#23564b', .35, .59).tor(0, .828, 0, .285, .028, 4, 14).pop();
    for (const y of [32.36, 33.03, 35.93]) G.set(sill).cyl(u, y, 1.65, .499, .023, 20, 1, 0, 0, 0, true);
  }
  slab(-4.35, 4.91, front, back, 38.42, 40.65);
  slab(-4.35, 4.91, front - .025, front + .06, 39.04, 39.08, sill);
  slab(-3.53, 4.01, 1.37, back - .21, 38.36, 38.46, '#765645');
  slab(3.9, 4.9, 10.17, back, 30.58, 38.45);
  // 3DEP profile across the barrel. The measured circle extends below
  // the roof line, so terminate the glass where it meets the coping.
  const half = Math.acos((40.65 - 36.909) / 5.97);
  const arc = (i, v, r = 5.97) => {
    const a = (i / 8 - 1) * half;
    return [.284 + r * Math.sin(a), 36.909 + r * Math.cos(a), v];
  };
  const a = front + .84, b = back - .91;
  for (let i = 0; i < 16; i++) {
    G.set(i % 2 ? '#364453' : '#3b4957', .19, .6)
      .quad(arc(i, a), arc(i, b), arc(i + 1, b), arc(i + 1, a));
    for (const v of [a, b]) {
      G.set('#242834', .15, .5).tri([.284, 40.65, v], arc(i, v), arc(i + 1, v));
      G.set('#746f67', .52, .44).bar(arc(i, v), arc(i + 1, v), .051);
    }
    if (i % 2 === 0) G.set('#615d58', .46, .55).bar(arc(i, a), arc(i, b), .037);
  }
  // Glass entrance under the bridge. Keep the passage on the east
  // side open through to the trees and the stair from Main Street.
  slab(-3.54, 2.86, 10.98, 16, 30.45, 34.64, '#393638');
  slab(1.15, 2.86, 10.79, 11.02, 30.64, 34.7);
  G.set('#26292b', .16, .67, -.045).box(-1.2, 32.5, 10.91, 4.65, 3.03, .07);
  G.set(bronze, .46, .5);
  for (const u of [-3.45, -2.34, -.84, .66, 1.1]) G.box(u, 32.54, 10.83, .068, 3.1, .11);
  for (const y of [31.08, 33.33, 34.02]) G.box(-1.16, y, 10.82, 4.55, .082, .12);
  // Curved bronze surround of the revolving door and the two side lights.
  G.push(-.84, 31.02, 10.81);
  G.set('#665746', .32, .65).cyl(0, 2.29, 0, .88, .19, 20).cyl(0, .065, 0, .88, .10, 20);
  for (let j = -5; j < 5; j++) {
    const r = (j + .5) * Math.PI / 10;
    G.push(0, 0, 0, 0, r);
    if (j < -2 || j > 1) G.set('#30353b', .13, .59)
      .box(0, 1.14, -.85, .268, 2.12, .028);
    G.set('#756854', .4, .69).box(-.134, 1.14, -.855, .044, 2.15, .048).pop();
  }
  G.set('#50483f', .27, .68).box(0, 1.14, -.36, .066, 2.14, .88)
    .box(0, 1.03, -.04, 1.58, .05, .056).pop();
  slab(-3.55, 1.15, 10.71, 11.34, 34.06, 34.82);
  slab(-5.12, 8.4, 11.2, 16.1, 34.64, 35.13, '#b2aaa1');
  slab(-3.48, 8.4, 11.09, 11.34, 34.74, 36.18);
  slab(3.41, 8.4, 15.9, 16.1, 35.08, 36.18);
  mainSteps(G);
  countySpan(G, slab);
  const y = plaza(G, W);
  const m = add(G, X, 0, Z, yaw);
  m.name = 'city_county_building_portico'; m.material = lit();
  inscriptions(m, W, y);
}

function inscriptions(m, W, y) {
  const panel = (name, material, x, y, z, w, h) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material);
    mesh.position.set(x, y, z); mesh.rotation.y = Math.PI;
    mesh.name = name; mesh.receiveShadow = true; m.add(mesh);
  };
  function capitals(p, text, x, y, width) {
    p.fillStyle = '#746f66'; p.fillText(text, x + 3, y + 4, width);
    p.fillStyle = '#e4e1da'; p.fillText(text, x, y, width);
  }
  panel('downtown_knoxville_directory', directory(W), boardU, y + 1.51, boardV - .111, 1.2, 1.6);
  const plaque = paintSign(228, 300, '#e5e2dc', p => {
    p.fillStyle = '#8d191a'; p.fillRect(4, 4, 220, 162);
    p.fillStyle = '#fcfcf9'; p.font = 'bold 45px sans-serif';
    ['SMOKE', 'FREE', 'FACILITY'].forEach((t, j) => p.fillText(t, 114, 34 + j * 52, 206));
    p.fillStyle = '#212126'; p.font = 'bold 34px sans-serif';
    ['PLEASE', 'EXTINGUISH', 'CIGARETTES'].forEach((t, j) => p.fillText(t, 114, 193 + j * 42, 213));
  }, 0);
  for (const u of columns) panel(u < 0 ? 'smoke_free_west' : 'smoke_free_east', plaque, u, 32.97, 1.097, .46, .61);
  const name = paintSign(1024, 168, stone, p => {
    p.font = 'bold 69px Georgia, serif'; p.letterSpacing = '5px';
    capitals(p, 'CITY COUNTY BUILDING', 512, 88, 827);
  }, 0);
  panel('main_street_portico', name, .28, 39.85, 1.069, 9.21, 1.51);
  panel('main_street_doors', name, -1.2, 34.44, 10.68, 4.62, .74);
  const address = paintSign(360, 204, stone, p => {
    p.font = 'bold 43px Georgia, serif';
    capitals(p, '400 MAIN', 180, 82, 302); capitals(p, 'STREET', 180, 135, 302);
  }, 0);
  panel('main_street_address', address, 2, 32.49, 10.76, 1.54, .87);
}

// The old, 5.2 m wide line ends in the tower windows. Use it to identify
// just this crossing. The two storeys over W Hill have level sills in
// 2584597SW and are visible from the west in the April 2025 photograph.
export const countyBridge = ([p, width]) => width === 52 && p[0] === 3036 && p[1] === 1974;
const rails = [
  [-3.48, 11.21, 8.4, 11.21],
  [3.41, 16, 8.4, 16],
  [-3.44, 30, -3.44, 84.5],
  [3.29, 16.1, 3.29, 84.5]
];
const supports = [44.4, 62.95, 81];
function countySpan(G, slab) {
  const left = -3.58, right = 3.43;
  // The covered lower corridor sits behind the lobby doors. The open
  // upper deck meets the stairs. Allow clearance over W Hill on both sides.
  slab(left, right, 16.1, 85.35, 30.55, 32.19);
  slab(left, right, 16.1, 85.35, 34.7, 35.08, '#afa99c');
  for (const [x, v, u, z] of rails.slice(2)) slab(x - .14, u + .14, v, z, 35.06, 36.15);
  // The walk meets the west lobby all the way to its return at v=30.
  slab(-5.17, left, 16.1, 30, 34.7, 35.08, '#afa99c');
  slab(-5.17, left, 29.78, 30, 35.06, 36.15);
  for (const side of [-1, 1]) {
    const u = side < 0 ? left + .16 : right - .16;
    G.set(bronze, .46, .36).box(u, 33.45, 50.7, .12, 2.56, 69.2);
    for (let i = 0; i < 38; i++) {
      const x = u + side * .088, v = 17.01 + i * 1.82;
      G.set(i % 7 < 5 ? '#736951' : '#3a4042', .28, .34, -.033).box(x, 33.22, v, .04, 1.92, 1.745);
      G.set('#353530', .22, .48).box(x, 34.44, v, .04, .43, 1.745);
    }
    for (const v of [16.44, 30, ...supports]) {
      slab(u - .24, u + .24, v - .33, v + .33, 32.12, 34.78);
    }
  }
  // A broad landing where the long span begins. Under the shorter end
  // the survey shows a nearly level apron, dropping away at v = 30.
  slab(left + .08, right - .13, 16.11, 30, 27.7, 30.95, '#8e8981');
  slab(right, 9.36, 16.1, 30, 27.85, 31.13, '#b2aa9d');
  slab(right, 9.36, 29.82, 30, 31.1, 32.19);
  for (const v of supports) {
    slab(-3.51, 3.36, v - .46, v + .46, 29.9, 30.61);
    for (const u of [-2.91, 2.76]) slab(u - .46, u + .46, v - .39, v + .39, 24, 29.93);
  }
  // Closing wall under the stair landing and glazed doors at the tower.
  slab(-3.58, 3.43, 15.83, 16.19, 31.04, 34.74, bronze);
  slab(-3.45, 3.3, 84.47, 85.25, 35.01, 38.92);
  G.set('#343738', .24, .54).box(-.075, 36.82, 84.42, 5.36, 3.49, .16);
  for (const u of [-1.49, -.08, 1.33]) G.set(bronze).box(u, 36.81, 84.29, .081, 3.52, .11);
}

export function porticoWalk() {
  const { decks, fences } = mainStepsWalk();
  const point = (u, y, v) => { const [x, z] = map(u, v); return [x, y, z]; };
  const deck = (u, v, end, y, width) => decks.push([...point(u, y, v), ...point(u, y, end), width]);
  const fence = (a, v, b, z, y, h) => fences.push([...map(a, v), ...map(b, z), y, h]);
  deck(.25, -1, 9.92, 31.04, 7);
  deck(1.64, 11.2, 16.12, 35.13, 13.52);
  deck(-.915, 16.08, 30.02, 35.08, 8.41);
  deck(-.075, 29.98, 84.42, 35.08, 6.73);
  deck(6.39, 16.1, 30, 31.13, 5.92);
  for (const [u, v, x, z] of rails) fence(u, v, x, z, 35.04, 1.14);
  fence(-5.17, 29.89, -3.44, 29.89, 35.04, 1.11);
  fence(3.43, 29.91, 9.36, 29.91, 31.1, 1.09);
  fence(-3.45, 84.43, 3.3, 84.43, 35, 3.93);
  fence(-1.7, 9.98, 0, 9.98, 31, 2.4);
  fence(-3.54, 10.71, 2.86, 10.71, 31, 3.8);
  fence(-3.76, 1.5, -3.76, 11, 31, 7.5);
  for (const v of [1.65, 10.64]) fence(4.05, v, 4.8, v, 31, 7.5);
  for (const v of supports) for (const u of [-2.91, 2.76]) fence(u - .46, v, u + .46, v, 24, 6);
  fence(boardU - .86, boardV, boardU + .86, boardV, 31.1, 2.57);
  return [decks, fences];
}

// The wayfinding board faces the crosswalk. Draw its round insert from
// the model's own road and river data at the scale readable on the sign.
const boardU = -3.65, boardV = -15.77;
function directory(W) {
  return paintSign(344, 460, '#252e60', p => {
    p.fillStyle = '#792c27'; p.fillRect(0, 0, 344, 41);
    p.fillStyle = '#efe9df'; p.font = 'bold 24px Georgia, serif';
    p.fillText('DOWNTOWN KNOXVILLE', 172, 23, 315);
    p.fillStyle = '#2445a4'; p.fillRect(142, 55, 60, 17);
    p.fillStyle = '#f3cd32'; p.fillRect(142, 72, 60, 17);
    p.save(); p.beginPath(); p.arc(172, 261, 147, 0, Math.PI * 2);
    p.fillStyle = '#7eb064'; p.fill(); p.strokeStyle = '#171f26'; p.lineWidth = 5; p.stroke(); p.clip();
    p.translate(172, 261); p.scale(.172, .172); p.translate(-172, -65);
    p.fillStyle = '#426988';
    for (let z = 194; z <= 924; z += 9) for (let x = -690; x <= 1010; x += 9)
      if (W.groundAt(x, z) < .15) p.fillRect(x, z, 10, 10);
    for (const [path, width, kind] of W.city.roads) {
      if (kind > 3) continue;
      p.beginPath(); p.moveTo(path[0] / 10, path[1] / 10);
      for (let i = 2; i < path.length; i += 2) p.lineTo(path[i] / 10, path[i + 1] / 10);
      p.strokeStyle = kind < 2 ? '#556361' : '#69805f'; p.lineWidth = width / 10; p.stroke();
    }
    p.beginPath(); p.arc(...map(boardU, boardV), 23, 0, Math.PI * 2); p.fillStyle = '#993222'; p.fill();
    p.restore();
  }, 0);
}

function plaza(G, W) {
  const h = (u, v) => W.groundAt(...map(u, v));
  const y = h(boardU, boardV);
  G.push(boardU, y, boardV);
  G.set('#91837a', .9, 0, 0, 13).box(0, .25, 0, 1.72, .65, .48);
  G.set('#afa99f').box(0, .59, 0, 1.78, .08, .55);
  for (const x of [-.675, .675]) for (const z of [-.084, .084])
    G.set('#242426', .39, .6).cyl(x, 1.5, z, .041, 1.86, 8).sph(x, 2.46, z, .063, 8, 5, 1.5);
  G.set('#d1cebf', .51, .37).box(0, 1.51, 0, 1.28, 1.66, .17);
  G.set('#202c57').box(0, 1.51, .09, 1.2, 1.57, .046);
  G.pop();

  // Brick forecourt and the narrower walk between the three pairs of trees.
  const corner = (u, v) => [u, h(u, v) + .029, v];
  const pave = (a, b, z0, z1) => {
    for (let v = z0; v < z1; v++) for (let u = a; u < b; u++) {
      const r = Math.min(u + 1, b), z = Math.min(v + 1, z1);
      G.quad(corner(u, v), corner(u, z), corner(r, z), corner(r, v));
    }
  };
  G.set('#aa6350', .86, 0, 0, 16);
  pave(-2.38, 2.82, -18, -6);
  pave(-7, 7.46, -6, 1);
  forecourt(G, h);
  return y;
}

// The 2025d approach shows flared curbs either side of the tactile strip,
// backless seats and raised mulch around the six trunks in trees.js.
// Work in portico axes, but follow the slope of Main Street under each piece.
function forecourt(G, h) {
  const p = (u, v, height) => [u, h(u, v) + height, v];
  for (const [x, z, r] of [[4.57, -21.19, 1.24], [-3.95, -20.85, 1.36],
    [8.87, -10.6, 1.06], [-8.37, -10.56, .96], [8.88, -1.38, 1.08], [-8.27, -1.2, 1.12]]) {
    const at = (i, radius, high) => {
      const a = i * Math.PI / 12;
      return p(x + Math.cos(a) * radius, z + Math.sin(a) * radius, high);
    };
    for (let i = 0; i < 24; i++) {
      const base = j => at(j, r * (1 + .029 * Math.sin(j * 3.4)), .017);
      G.set(i % 5 ? '#49362a' : '#533f31', .97, 0, 0, 5)
        .quad(base(i), at(i, .3, .28), at(i + 1, .3, .28), base(i + 1))
        .tri(at(i, .3, .28), p(x, z, .29), at(i + 1, .3, .28));
      if (i % 3 === 1) G.set('#514237', .93)
        .bar(at(i, .19, .35), at(i + .55, .84 * r, .064), .112, 5, .22);
    }
  }
  for (const u of [-7.29, 8.18]) {
    const v = -16.31;
    G.push(u, h(u, v), v).set('#443e36', .62, .35);
    for (let i = -3; i <= 3; i++) G.box(i * .071, .443, 0, .057, .033, 1.93);
    for (const z of [-.93, .93]) {
      G.box(0, .398, z, .52, .052, .051);
      for (const d of [-1, 1]) {
        G.bar([d * .28, -.075, z], [d * .245, .515, z], .021, 8)
          .bar([d * .245, .515, z], [d * .181, .586, z], .021, 8);
      }
      G.bar([-.181, .586, z], [.181, .586, z], .021, 8);
    }
    G.pop();
  }
  // Keep the centre of the ramp clear. Each wing slopes down to meet
  // the road at the inside corner and the paving along the back edge.
  for (const d of [-1, 1]) {
    const edge = (u, v, y) => p(.71 + d * u, v, y);
    const a = edge(2.23, -29.39, .034), b = edge(4.33, -29.39, .157);
    const c = edge(5.98, -29.39, .157), e = edge(5.98, -25.51, .02);
    const f = edge(2.29, -26.24, .02);
    G.set('#c8bfb0', .91, 0, 0, 15).quad(a, b, e, f).tri(b, c, e)
      .set('#92897b', .89, 0, 0, 15).quad(a, edge(2.23, -29.39, -.06), edge(4.33, -29.39, -.06), b)
      .quad(b, edge(4.33, -29.39, -.06), edge(5.98, -29.39, -.06), c)
      .tri(c, edge(5.98, -29.39, -.06), e);
  }
  const u = -.5, v = -27.94, y = h(u, v);
  G.set('#5d564e', .73, .4).cyl(u, y, v, .309, .034, 24)
    .set('#81776b', .63, .35).cyl(u, y + .018, v, .273, .009, 24);
  for (let i = -4; i <= 4; i++)
    G.set('#514c47').box(u, y + .024, v + i * .051, 2 * Math.sqrt(.065 - (i * .051) ** 2), .003, .019);
}
