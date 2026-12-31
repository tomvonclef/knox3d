// The tall limestone storefront north of Miller's. The narrow metal
// windows and the stepped crown are clearest in the two April 2025
// views across the intersection. Local +u is south, +v west.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const N = -49.282, S = -25.651, F = 20.273, R = 57.232, width = S - N;
const stone = (g, c = '#d2c5b0') => g.set(c, .895, 0, 0, 15);
const dark = '#2d2b28';
const centers = [5.651, 11.687, 17.715];

function panel(g, x, y, w, h, z) {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  g.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z]);
}

function front(g, r) {
  const wall = rect(0, 33.127, width, 67.604);
  for (const c of centers) {
    wall.holes.push(hole(c, 35.131, 3.742, 5.577));
    // Continuous metal sash fills the whole recess. No horizontal
    // strips of limestone separate the panes from the silver panels.
    wall.holes.push(hole(c, 41.013, 3.711, 22.23));
    panel(g.set('#676c6b', .53, .315), c, 52.141, 3.776, 22.291, -.424);
    for (const y of [42.337, 46.874, 51.358, 55.878, 60.364]) {
      for (const dx of [-1.256, 0, 1.256]) {
        const x = c + dx;
        panel(g.set('#647784', .129, .467, r() < .19 ? -.128 : 0), x, y + .767, 1.006, 1.427, -.409);
        panel(g.set(shade('#b7c8ce', .612 + .511 * r()), .183, .401), x, y + 2.168, 1.008, 1.328, -.397);
        panel(g.set('#bdc5be', .471, .236), x, y + 1.497, 1.104, .064, -.375);
      }
      // The silver spandrels run into vertical dark flutes between
      // the three windows of each stack. The lowest rests on a ledge.
      panel(g.set('#838787', .641, .253), c, y - .798, 3.741, 1.631, -.379);
      for (const s of [-1, 0, 1]) {
        const x = c + s * 1.249;
        panel(g.set('#c3c7c7', .563, .192), x, y - .771, 1.076, 1.458, -.361);
        const a = y - .771;
        g.set('#969695', .524, .226).quad([x - .117, a, -.352], [x, a - .117, -.352],
          [x + .117, a, -.352], [x, a + .117, -.352]);
      }
    }
    for (const dx of [-1.817, -.629, .629, 1.817]) {
      g.set('#716e6b', .612, .161).box(c + dx, 52.168, -.268, .122, 22.274, .395);
      panel(g.set('#b9b5ad', .456, .26), c + dx, 52.151, .041, 22.269, -.066);
    }
    stone(g, '#998a76').box(c, 63.342, -.035, 3.958, .149, .295);
    stone(g).box(c, 63.557, .036, 4.076, .256, .434);
    for (const y of [64.106, 66.29]) {
      panel(stone(g, '#b9ac98'), c, y, 4.101, .033, .013);
    }
  }
  stone(g);
  solid(g, wall, -.651, .651);
  // Four broad stepped piers give the front its uninterrupted vertical
  // lines. The two outer wings extend another meter toward the neighbors.
  for (const x of [2.641, 8.683, 14.705, 20.745]) {
    stone(g).box(x, 54.27, -.01, 1.994, 26.737, .353);
    stone(g, '#d8ccb8').box(x, 54.397, .083, 1.611, 26.747, .386);
    stone(g, '#c4b8a3').box(x, 67.71, .104, 1.887, .122, .475);
    for (let i = 0; i < 12; i++) {
      panel(stone(g, '#bbad98'), x, 42.342 + i * 2.142, 1.606, .024, .281);
    }
  }
  stone(g, '#c6baa5').box(width / 2, 40.806, -.029, width, .171, .484)
    .box(width / 2, 41.009, .024, width, .189, .69);
  stone(g).box(width / 2, 67.621, -.078, width + .02, .183, .618);
}

function shop(g) {
  for (const [j, x] of centers.entries()) {
    const entry = j === 1;
    g.set(dark).box(x, 37.943, -.641, 3.843, 5.658, .256);
    for (const i of [-1, 0, 1]) {
      const u = x + i * 1.238;
      for (const [y, h] of [[36.671, 2.248], [38.734, 1.682], [40.167, .973]]) {
        panel(g.set(y > 37 ? '#455051' : '#313a38', .151, .379), u, y, 1.136, h, -.497);
      }
      if (!entry) {
        panel(g.set('#c5b58d', .483, .051, -.177), u, 37.261, .091, .208, -.481);
        panel(g.set('#827a69'), u, 35.897, 1.097, .496, -.479);
      }
    }
    if (entry) {
      g.set('#3b332d', .478, .338).box(x, 36.53, -.313, 1.682, 2.758, .281);
      for (const s of [-1, 1]) {
        panel(g.set('#323335', .147, .402), x + s * .391, 36.578, .713, 2.406, -.157);
        g.set('#a3967a', .389, .512).box(x + s * .129, 36.391, -.116, .039, .509, .097);
      }
    }
    g.set(dark).box(x, 37.853, -.287, 3.822, .144, .527);
  }
  // An unglazed service opening at the narrow northern return.
  panel(g.set('#443e36'), width - 1.061, 36.534, .783, 2.466, .021);
  panel(stone(g, '#928674'), width - 1.061, 37.323, .625, .479, .039);
}

function roof(g, W) {
  const mid = (S + N) / 2, d = R - F;
  const brick = () => g.set('#90644e', .912, 0, 0, 16);
  brick().box(mid, 49.283, R - .123, width, 31.873, .416);
  for (const x of [N + .133, S - .162]) {
    brick().box(x, 49.396, (R + F) / 2, .369, 32.308, d);
    stone(g, '#a59683').box(x, 65.547, (R + F) / 2, .476, .104, d);
  }
  stone(g, '#ad9e87').box(mid, 65.338, R - .147, width, .246, .558);
  // The alley elevations are secondary and sparsely surveyed. Keep
  // the rear sash simple and leave the exposed party wall blind.
  for (let i = 0; i < 7; i++) {
    const x = mid + (i - 3) * 3.051;
    for (let row = 0; row < 6; row++) {
      const y = 37.379 + row * 4.502;
      panel(g.set('#4c3d32'), x, y, 1.646, 2.426, R + .091);
      for (const s of [-1, 1]) {
        panel(g.set('#424f53', .133, .378), x + s * .373, y, .664, 2.253, R + .099);
      }
    }
  }
  g.set(roofColor(W, 907), .916, 0, 0, 5).quad([N, 65.157, F + .047], [N, 64.409, R],
    [S, 64.408, R], [S, 65.157, F + .047]);
  for (const [u, v, w, depth, top] of [[-37.652, 34.131, 7.153, 9.903, 66.148],
    [-38.079, 30.648, 3.316, 2.188, 71.408], [-37.861, 37.757, 3.923, 2.366, 71.438],
    [-37.094, 49.874, 9.501, 4.798, 65.731], [-33.145, 53.587, 1.584, 3.237, 67.28],
    [-41.286, 53.681, 1.191, 2.488, 66.821]]) {
    const fans = top > 70;
    const draw = () => {
      g.set('#847e75', .689, .143).box(u, (64.265 + top) / 2, v, w, top - 64.265, depth);
      g.set('#aca698', .596, .147).box(u, top, v, w + .092, .117, depth + .092);
      if (fans) {
        for (const side of [-1, 1]) {
          g.set('#534e44', .712, .184).cyl(u + side * .819, top + .309, v, .7, .576, 12);
          g.set('#77766e', .583, .227).cyl(u + side * .819, top + .592, v, .743, .093, 12);
        }
      }
    };
    if (fans) g.roofUnit(draw);
    else draw();
  }
}

const blade = [-36.514, 39.659, 19.123];
function lettering(mesh) {
  const text = paintSign(452, 98, '#cdd5c4', p => {
    p.fillStyle = '#5c753d';
    p.font = 'bold 68px serif';
    p.fillText('bliss', 116, 52);
    p.fillStyle = '#889d69';
    p.fillRect(226, 53, 198, 3);
  }, .24);
  for (const s of [-1, 1]) {
    const sign = new T.Mesh(new T.PlaneGeometry(2.243, .489), text);
    sign.position.set(blade[0] + .137 * s, blade[1] + .141, blade[2]);
    sign.name = 'bliss_' + s;
    sign.receiveShadow = true;
    sign.rotation.y = s * Math.PI / 2;
    mesh.add(sign);
  }
}

export function bliss(W, add) {
  const g = new Geo();
  g.push(S, 0, F, 0, Math.PI);
  front(g, rng(435));
  shop(g);
  g.pop();
  roof(g, W);
  g.push(...blade, 0, Math.PI / 2);
  g.set('#30332d').box(0, 0, 0, 2.298, .812, .249)
    .box(-1.177, 0, 0, .153, .348, .164);
  for (const x of [-.134, .615]) {
    g.set('#b1b19a').cyl(x, .493, 0, .104, .243, 8, 1, Math.PI / 2);
  }
  g.pop();
  const mesh = add(g, 215.3, 0, -282.8, -1.153);
  mesh.name = 'bliss_gay_street';
  mesh.material = lit();
  lettering(mesh);
}
