// Central Street at Jackson. In the 2019 street view the four approaches
// have stops. The red strips and their white margins show especially well
// in the 2025 aerial. Coordinates below run east along Jackson.
import * as T from 'three';
import { Geo } from './common.js';
import { lit } from './crossover.js';
import { hydrant } from './fixtures.js';
import { paintSign } from './signs.js';

const turn = .67, c = Math.cos(turn), s = Math.sin(turn);
const world = (u, v) => [207.4 + c * u + s * v, -855.6 - s * u + c * v];
const central = -Math.PI / 2 - Math.atan(.421);
const fromCentral = (x, z) => [Math.cos(central) * x + Math.sin(central) * z, Math.cos(central) * z - Math.sin(central) * x];

// Use the same four records for street furniture and for road paint.
// The west arm is skewed relative to the east, as are the two on Central.
// Each row gives the map position, paver strip, and approach stop bar.
const crossings = [
  [2155, -8623, [9.49, -4.43, 11.04, 4.51], [13.61, -3.84, 13.69, -.05]],
  [2048, -8622, [-3.86, -5.12, 9.47, -5.05], [-1.01, -8.51, 2.45, -8.31]],
  [2011, -8521, [-4.39, -5.43, -8.60, 3.76], [-10.94, -1.29, -11.43, 2.19]],
  [2107, -8463, [-7.13, 10.19, 1.29, 13.17], [-3.62, 14.79, -.13, 16.1]],
];
function record(x, z) {
  const X = Math.round(10 * x), Z = Math.round(10 * z);
  return crossings.find(([a, b]) => a === X && b === Z);
}
export const jacksonCorner = (x, z) => !!record(x, z);

export function jacksonPaint(x, z, bar) {
  const q = record(x, z);
  if (!q) return false;
  const line = ([u, v, a, b], width, kind) => bar(...world(u, v), ...world(a, b), width, false, kind);
  line(q[2], 3.31, 3);
  line(q[3], .273, 1);
  return true;
}

const iron = g => g.set('#1c1e21', .55, .33);
const silver = g => g.set('#989997', .56, .42);
const grade = (W, u, v) => W.walkAt(...world(u, v));
const stops = [
  [14.54, -4.63, Math.PI / 2],
  [-2.386, -8.92, central - Math.PI / 2],
  [-13.33, 3.73, -Math.PI / 2 - .147],
  [...fromCentral(14.03, -5.16), central + Math.PI / 2],
];

function octagon(p) {
  p.lineWidth = 19;
  p.strokeStyle = p.fillStyle = '#efeae1';
  p.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = Math.PI * (j + .5) / 4;
    p.lineTo(256 + 230 * Math.cos(a), 256 + 230 * Math.sin(a));
  }
  p.closePath(); p.stroke();
  p.font = 'bold 142px sans-serif'; p.fillText('STOP', 256, 262, 382);
}

function signs(W, g, faces) {
  const plate = new T.CircleGeometry(.427, 8, Math.PI / 8);
  const stop = paintSign(512, 512, '#bd251e', octagon, 0);
  const placard = (u, v, y, yaw, offset, geo, mat, name) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(u + offset * Math.sin(yaw), y, v + offset * Math.cos(yaw));
    m.rotation.y = yaw; m.name = name; m.receiveShadow = true;
    faces.push(m);
  };
  stops.forEach(([u, v, a], i) => {
    const y = grade(W, u, v), h = i === 1 ? 3.44 : 2.871;
    g.push(u, y, v, 0, a);
    if (i === 2) {
      // In the view down West Jackson this stop is carried by the lamp.
      iron(g).lathe([[.16, -.11], [.16, .1], [.091, .16], [.089, .511], [.051, .644], [.043, 3.791]], 10);
      const pt = t => [.434 * (1 - Math.cos(t)), 3.791 + .487 * Math.sin(t), 0];
      for (let j = 0; j < 12; j++) g.bar(pt(Math.PI * j / 12), pt(Math.PI * (j + 1) / 12), .039, 6, 1, true);
      // Nested rims and bowed guards surround the lower globe.
      g.push(.868,.191,0);
      g.cyl(0, 3.609, 0, .079, .371, 8);
      g.cyl(0, 3.44, 0, .239, .126, 16, .33);
      for (const h of [3.39,3.284,3.176]) iron(g).tor(0,h,0,.212,.014,6,20);
      for (let j=0;j<6;j++) {
        const x=.207*Math.sin(j*Math.PI/3), z=.207*Math.cos(j*Math.PI/3);
        g.bar([x,3.404,z],[x,3.131,z],.012,6);
        g.bar([x,3.131,z],[x*.58,3.046,z*.58],.012,6);
        g.bar([x*.58,3.046,z*.58],[0,3.012,0],.012,6);
      }
      g.set('#b2a493', .29, .1, -.13).sph(0,3.217,0,.151,12,8,1.161);
      g.pop();
    } else silver(g).box(0, h / 2 - .05, 0, .064, h + .106, .057);
    silver(g);
    g.push(0, 2.566, .05, 0, 0, Math.PI / 8);
    g.cyl(0, 0, 0, .439, .032, 8, 1, Math.PI / 2);
    g.pop();
    g.pop();
    placard(u, v, y + 2.566, a, .071, plate, stop, 'stop_' + ['east', 'north', 'west', 'south'][i]);
  });
  // The sign over the back of the stop and the street blade on the
  // opposite crook are both legible in the full-resolution image.
  const blade = (text, u, v, h, a, side) => {
    const y = grade(W, u, v) + h, x = u + side * Math.cos(a), z = v - side * Math.sin(a);
    silver(g).box(x, y, z, 1.444, .302, .048, 0, a);
    const mat = paintSign(718, 142, '#135841', p => {
      p.fillStyle = p.strokeStyle = '#d9e4df'; p.lineWidth = 6; p.strokeRect(3, 3, 712, 136);
      p.font = 'bold 92px sans-serif'; p.fillText(text, 359, 76, 653);
    }, 0);
    const geo = new T.PlaneGeometry(1.431, .288);
    for (const dir of [a, a + Math.PI]) placard(x, z, y, dir, .028, geo, mat, text.replaceAll(' ', '_'));
  };
  blade('W Jackson Ave', stops[1][0], stops[1][1], 3.17, 0, 0);
  blade('N Central St', stops[1][0], stops[1][1], 3.487, central, 0);
  blade('S Central St', 9.12, 5.51, 3.111, central + Math.PI, -.714);
  const [u, v] = fromCentral(...poles[0]), height = grade(W, u, v) + 2.631;
  const yaw = central + Math.PI / 2;
  g.push(u, height, v, 0, yaw).push(0, 0, .226, 0, 0, Math.PI / 4);
  g.set('#e57019').box(0, 0, 0, .741, .741, .035);
  iron(g).box(0, 0, .02, .691, .691, .014);
  g.set('#e57019').box(0, 0, .03, .653, .653, .012);
  g.pop(); g.pop();
  placard(u, v, height, yaw, .266, new T.PlaneGeometry(.582, .279),
    paintSign(384, 184, '#e57019', p => {
      p.fillStyle = '#1b1815'; p.font = 'bold 76px sans-serif';
      p.fillText('LANE', 192, 51, 237); p.fillText('NARROWS', 192, 133, 351);
    }, 0), 'lane_narrows');
}

// Two original poles identified by the ends of the wire catenaries.
// Their upper crossarms carry three lines well above the two lower cables.
const poles = [[-20.43, -5.16, 38.223], [16.46, -5.598, 36.042]];
function overhead(W, g) {
  for (const [x, z, top] of poles) {
    const [u, v] = fromCentral(x, z), foot = grade(W, u, v);
    g.push(u, 0, v, 0, central);
    g.set('#695342', .85, 0, 0, 3).cyl(0, (top + foot) / 2, 0, .191, top - foot + .34, 10, .684);
    g.box(0, top - .213, 0, .116, .121, 2.06);
    for (const k of [-.83, 0, .83]) {
      silver(g).cyl(0, top - .052, k, .04, .24, 8);
      iron(g).cyl(0, top + .02, k, .077, .061, 8);
    }
    g.set('#96938a').cyl(.172, (top + foot) / 2 - .768, .127, .038, top - foot - 1.55, 6);
    if (x > 0) metalCan(g, top - 1.16);
    g.pop();
  }
  iron(g);
  for (const [k, y0, y1, sag] of [[-.83, 38.29, 36.11, 1.12], [0, 38.29, 36.11, 1.03],
    [.83, 38.29, 36.11, .97], [.16, 32.62, 32.39, .788], [-.18, 30.739, 31.743, .66]]) {
    const point = t => {
      const [[a, b], [x, z]] = poles;
      const [u, v] = fromCentral(a + (x - a) * t, k + b + (z - b) * t);
      return [u, y0 + (y1 - y0) * t - 4 * t * (1 - t) * sag, v];
    };
    for (let j = 0; j < 12; j++) g.bar(point(j / 12), point((j + 1) / 12), .013, 4, 1, true);
  }
}

// The perpendicular run has three surveyed wires from the pole by
// the red corner pub to the high point along East Jackson.
function jacksonWires(g, W) {
  const a = -18.13,
    b = 28.92;
  for (const [x, z, top] of [
    [a, 6.277, 35.61],
    [b, 5.027, 35.466]
  ]) {
    const y = grade(W, x, z);
    g.push(x, 0, z);
    g.set('#635643', .89, 0, 0, 3).cyl(0, (y + top) / 2, 0, .188, top - y + .46, 10, .628);
    g.box(0, top - .211, 0, .124, .128, 2.119);
    for (const k of [-.8, 0, .8]) silver(g).cyl(0, top - .074, k, .062, .21, 7);
    if (x > 0) {
      metalCan(g, top - .831);
      g.push(0, 0, 0, 0, Math.PI);
      metalCan(g, top - .833);
      g.pop();
    } else {
      // Both porcelain cans and the two lower coils appear over the
      // pub in IMG_8377. Keep the measured crossarm and wire heights.
      for (const k of [-1, 1]) {
        silver(g).cyl(0, top - 2.24, k * .285, .156, .612, 16);
        iron(g).cyl(0, top - 1.916, k * .285, .167, .038, 16);
        g.bar([0, top - 1.906, k * .285], [0, top - .214, k * .812], .012, 5);
        for (let j = 0; j < 4; j++) g.tor(.14 + j * .029, top - 3.58, k * .194, .241, .016, 5, 18, 0, Math.PI / 2);
        g.bar([0, top - 3.01, 0], [0, top - 4.19, k * .377], .026, 5);
      }
      silver(g).box(.067, top - 3.025, .31, .215, .707, .352);
      iron(g).bar([.17, y, .12], [.17, top - 3.33, .12], .031, 7);
      for (let i = 0; i < 3; i++) g.cyl(0, top - 3.44 - i * .44, 0, .173, .051, 12);
    }
    g.pop();
  }
  iron(g);
  for (const k of [-.8, 0, .8]) {
    const pt = t => [a + t * (b - a), 35.61 - .144 * t - 5.35 * t * (1 - t), 6.277 + k - 1.25 * t];
    for (let i = 0; i < 16; i++) g.bar(pt(i / 16), pt((i + 1) / 16), .014, 4, 1, true);
  }
}

function metalCan(g, y) {
  silver(g).box(0, y, .249, .141, .087, .487).cyl(0, y, .45, .228, .672, 12);
  iron(g).cyl(0, y + .341, .45, .242, .053, 12);
}

// Bicycle docks on the south side of East Jackson. The upper rail in
// the point cloud runs from u13.6 to u19.9, about 70 cm over the sidewalk.
function curb(W, g) {
  for (let i = 0; i < 8; i++) {
    const u = 13.58 + .896 * i, v = 6.14, y = grade(W, u, v);
    g.push(u, y, v);
    silver(g).box(0, .026, 0, .141, .066, .896);
    for (const k of [-1, 1]) {
      iron(g).box(0, .227, k * .287, .086, .404, .091);
      silver(g).bar([0, .392, k * .287], [0, .692, k * .196], .047, 7);
    }
    silver(g).bar([0, .692, -.213], [0, .692, .213], .05, 7);
    g.pop();
  }
  // Detectable warning on the Jackson ramp at the pub corner.
  const x = -9.09, z = 4.33;
  g.push(x, grade(W, x, z) + .047, z, 0, -.47);
  g.set('#ebb443', .84).box(0, 0, 0, 1.51, .022, .604);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 8; j++)
    g.cyl((i - 10.5) * .066, .013, (j - 3.5) * .072, .017, .011, 6, .64, 0, 0, 0, true);
  g.pop();
  const u = 17.76, v = -4.944;
  silver(g).cyl(u, grade(W, u, v) + 1.221, v, .034, 2.559, 8);
  g.box(u, grade(W, u, v) + 2.267, v, .41, .527, .042, 0, .49);
}

export function jacksonCrossing(W, add) {
  const g = new Geo(), faces = [];
  signs(W, g, faces); overhead(W, g); jacksonWires(g, W); curb(W, g);
  // Dark mast visible from both Central and the corner. The line
  // of sight puts its base on the curb return, west of the hydrant.
  const u = -6.55, v = -5.61, foot = grade(W,u,v);
  g.push(u,foot,v);
  iron(g).lathe([[.224,-.15],[.224,.175],[.161,.23],[.147,.54],[.117,.71],[.098,10.34],
    [.175,10.51],[.184,11.95],[.144,12.011],[.012,12.011]],16);
  for (const h of [.32,1.98,5.23,8.841,10.32]) g.cyl(0,h,0,h<.5?.173:.127,.051,12);
  silver(g).box(.11,5.184,0,.029,.273,.133);
  g.pop();
  // The hydrant is just behind the ramp at the northwest corner.
  hydrant(g, -3.55, W.groundAt(200.3, -858.85), -6.96);
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'jackson_and_central'; mesh.material = lit();
  for (const face of faces) mesh.add(face);
}
