// The raised letters and striped canvas at 517 North Gay. Local x runs
// towards the entrance, z out to the pavement. See references/roof-tiers.md.
import { ExtrudeGeometry, Shape, ShapeUtils, Vector2 } from 'three';
import { rng } from './common.js';

// Original outlines in sign-maker's units, with a 100-unit cap height.
// A pair ends a straight line, two pairs give a quadratic, three a cubic.
function outline([x, y], ...edges) {
  const s = new Shape();
  s.moveTo(x, y);
  for (const e of edges) {
    if (e.length === 2) s.lineTo(...e);
    else if (e.length === 4) s.quadraticCurveTo(...e);
    else s.bezierCurveTo(...e);
  }
  return s;
}

function pierced(face, hole) {
  face.holes.push(hole);
  return face;
}

// Draw both lines with the same cut letters. The upper row is condensed.
const caps = {
  W: [104, outline([0, 100], [24, 100], [33, 48], [42, 96], [63, 96], [72, 48],
    [80, 100], [104, 100], [84, 0], [61, 0], [52, 48], [43, 0], [20, 0])],
  H: [76, outline([0, 100], [24, 100], [24, 63], [52, 63], [52, 100], [76, 100],
    [76, 0], [52, 0], [52, 41], [24, 41], [24, 0], [0, 0])],
  O: [80, pierced(
    outline([40, -1], [13, -1, 0, 15, 0, 50], [0, 85, 13, 101, 40, 101],
      [67, 101, 80, 85, 80, 50], [80, 15, 67, -1, 40, -1]),
    outline([40, 20], [52, 20, 55, 29, 55, 50], [55, 71, 52, 80, 40, 80],
      [28, 80, 25, 71, 25, 50], [25, 29, 28, 20, 40, 20]))],
  L: [62, outline([0, 100], [24, 100], [24, 22], [62, 22], [62, 0], [0, 0])],
  E: [65, outline([0, 100], [65, 100], [65, 79], [24, 79], [24, 61], [58, 61],
    [58, 41], [24, 41], [24, 21], [65, 21], [65, 0], [0, 0])],
  S: [71, outline([3, 10], [12, 31], [32, 17, 48, 18, 48, 28],
    [48, 40, 2, 36, 2, 70], [2, 101, 36, 111, 69, 91], [60, 71],
    [43, 83, 26, 83, 26, 73], [26, 61, 71, 64, 71, 32], [71, -3, 35, -10, 3, 10])],
  A: [83, pierced(outline([0, 0], [28, 100], [56, 100], [83, 0], [58, 0], [54, 18],
    [29, 18], [25, 0]), outline([34, 38], [49, 38], [42, 72]))],
  F: [64, outline([0, 100], [64, 100], [64, 79], [24, 79], [24, 58],
    [57, 58], [57, 38], [24, 38], [24, 0], [0, 0])],
  U: [78, outline([0, 100], [24, 100], [24, 36], [24, 14, 54, 14, 54, 36],
    [54, 100], [78, 100], [78, 35], [78, -14, 0, -14, 0, 35])],
  R: [78, pierced(outline([0, 100], [39, 100], [80, 100, 86, 56, 58, 42],
    [78, 0], [51, 0], [34, 36], [24, 36], [24, 0], [0, 0]),
    outline([24, 57], [37, 57], [53, 57, 53, 79, 37, 79], [24, 79]))],
  N: [78, outline([0, 0], [0, 100], [22, 100], [55, 46], [55, 100], [78, 100],
    [78, 0], [56, 0], [23, 55], [23, 0])],
  I: [25, outline([0, 0], [0, 100], [25, 100], [25, 0])],
  T: [75, outline([0, 100], [75, 100], [75, 78], [50, 78], [50, 0],
    [25, 0], [25, 78], [0, 78])]
};

// The name is in script. Keep the loop in the l, the low y,
// the crossed t, and the small separate apostrophe.
const script = [
  outline([89, 17], [67, -12, 0, -7, 0, 48], [0, 82, 22, 107, 57, 107],
    [83, 107, 100, 77, 82, 71], [75, 69, 70, 74, 69, 82],
    [64, 110, 22, 95, 22, 49], [22, 9, 57, 0, 85, 24]),
  pierced(outline([106, 35], [89, 54, 86, 105, 113, 105], [139, 105, 136, 58, 118, 33],
    [121, 6, 135, 6, 143, 16], [147, 10], [132, -10, 111, -3, 106, 35]),
    outline([111, 49], [121, 69, 122, 95, 115, 95], [106, 95, 106, 68, 111, 49])),
  pierced(outline([190, 49], [190, 58], [208, 58], [208, 24], [208, 10, 214, 8, 221, 15],
    [221, 6], [211, -5, 198, 0, 192, 10], [173, -10, 147, -1, 147, 26],
    [147, 53, 172, 70, 190, 49]),
    outline([176, 11], [189, 11, 195, 49, 179, 49], [165, 49, 159, 11, 176, 11])),
  outline([227, 60], [247, 60], [247, 25], [247, 10, 269, 10, 270, 25],
    [270, 62], [290, 62], [290, -23], [270, -23], [270, 9],
    [254, -5, 227, -3, 227, 21]),
  pierced(outline([298, 9], [313, 24], [309, 66], [299, 66], [299, 74], [309, 74],
    [310, 113, 344, 115, 343, 76], [386, 76], [386, 68], [342, 68], [338, 43, 329, 26],
    [335, 4, 347, 10, 355, 17], [359, 10], [345, -4, 325, -1, 317, 14], [302, 4]),
    outline([324, 42], [334, 68], [323, 68])),
  pierced(outline([364, 28], [364, 64, 424, 72, 424, 36], [424, -5, 364, -15, 364, 28]),
    outline([389, 10], [405, 10, 411, 49, 399, 49], [383, 49, 376, 10, 389, 10])),
  outline([431, 0], [431, 57], [448, 57], [448, 47], [459, 65, 481, 62, 481, 42],
    [481, 20], [481, 6, 492, 6, 501, 14], [505, 9], [491, -8, 464, -2, 464, 18],
    [464, 34], [464, 56, 448, 33, 448, 15], [448, 0]),
  outline([488, 67], [495, 74], [479, 83, 492, 101, 503, 91],
    [514, 80, 500, 68, 488, 67]),
  outline([509, 15], [517, 30, 524, 44, 525, 58], [537, 60],
    [533, 47, 559, 38, 559, 23], [559, 8, 548, 2, 527, 3], [527, 10],
    [550, 12, 537, 28, 531, 36], [515, 11]),
  outline([515, -2], [523, 2, 533, -5], [531, -11], [522, -8, 517, -9])
];

// Short streaks where the red paint has worn through. Cut them into
// the face itself so there is no decal to flicker or drop at export.
function paint(g, points, random) {
  const [a, b, c] = [...points].sort((p, q) => p[1] - q[1]);
  const at = (p, q, y) => p[0] + (y - p[1]) * (q[0] - p[0]) / (q[1] - p[1]);
  function span(y) {
    const x = at(a, c, y), u = y < b[1] ? at(a, b, y) : at(b, c, y);
    return [Math.min(x, u), Math.max(x, u)];
  }
  const chips = [];
  for (let y = a[1] + .023 + random() * .08; y < c[1] - .018; y += .061 + random() * .095) {
    const [l, r] = span(y - .012), [p, q] = span(y + .012);
    const left = Math.max(l, p), room = Math.min(r, q) - left;
    if (room < .067) continue;
    const w = Math.min(room - .014, .042 + .117 * random());
    const x = left + .007 + random() * (room - w - .014);
    chips.push([new Vector2(x, y), new Vector2(x + w * .28, y - .009),
      new Vector2(x + w, y + random() * .016 - .008), new Vector2(x + w * .6, y + .007)]);
  }
  g.set('#8f392e', .79, .04, .24, 5);
  if (!chips.length) return g.tri(...points);
  const outer = points.map(([x, y]) => new Vector2(x, y));
  const vertices = outer.concat(...chips).map(p => [p.x, p.y, a[2]]);
  for (const [i, j, k] of ShapeUtils.triangulateShape(outer, chips)) g.tri(vertices[i], vertices[j], vertices[k]);
  for (let i = 0; i < chips.length; i++) {
    g.set(random() < .28 ? '#dec3a0' : '#b97659', .89, .03, .15);
    g.quad(...vertices.slice(3 + 4 * i, 7 + 4 * i));
  }
}

// The dark returns run back through the ridges to the sheet metal.
// A narrow, separate ivory bevel wraps the red faces and their openings.
function letter(g, shape, x, y, sx, sy, random) {
  const depth = 10;
  const mesh = new ExtrudeGeometry(shape, {
    depth, bevelSegments: 1, bevelThickness: 1, bevelSize: 1.65, curveSegments: 10
  });
  const p = mesh.attributes.position;
  const point = i => [x + sx * p.getX(i), y + sy * p.getY(i), .424 + .013 * p.getZ(i)];
  for (let i = 0; i < p.count; i += 3) {
    const tri = [point(i), point(i + 1), point(i + 2)];
    const face = Number(p.getZ(i) > depth) + Number(p.getZ(i + 1) > depth) + Number(p.getZ(i + 2) > depth);
    if (face === 3) paint(g, tri, random);
    else {
      if (face) g.set('#eedbb9', .58, .24, .1);
      else g.set('#402c29', .72, .21);
      g.tri(...tri);
    }
  }
}

export function claytons(g) {
  const random = rng(517);
  for (const shape of script) letter(g, shape, -6.64, 38.86, .0117, .011, random);
  for (const [word, left, base, sx, sy, gap] of [
    ['WHOLESALE', .34, 38.87, .00918, .009, .101],
    ['FURNITURE', -2.98, 37.54, .0131, .01065, .17]
  ]) {
    let x = left;
    for (const char of word) {
      const [width, shape] = caps[char];
      letter(g, shape, x, base, sx, sy, random);
      x += width * sx + gap;
    }
  }
}

// The gold pinstripes separate the broad green, red and navy bands.
// Continue the same piece of fabric around the lip and down the valance.
export function showroomAwning(g, width) {
  const green = '#235950', gold = '#ddb264';
  const bands = [[5, green], [1, gold], [6, '#a64341'], [5, green], [1, gold], [6, '#27314c']];
  function stripes(repeats, draw) {
    let t = 0;
    for (let i = 0; i < repeats; i++) {
      for (const [units, dye] of bands) {
        g.set(dye, .94);
        draw(t / (24 * repeats), (t + units) / (24 * repeats));
        t += units;
      }
    }
  }
  const hem = phase => 36.464 - .035 * Math.cos(2 * Math.PI * phase);
  const back = x => [x, 37.24, .39];
  const edge = x => [x, 36.68, 1.63];
  stripes(72, (a, b) => {
    const x = width * (a - .5), u = width * (b - .5);
    g.quad(back(x), edge(x), edge(u), back(u));
    g.quad(edge(x), [x, hem(48 * a), 1.63], [u, hem(48 * b), 1.63], edge(u));
  });
  // The end panels have vertical stripes, right up to the sloping seam.
  const half = width / 2;
  for (const x of [-half, half]) {
    const side = t => {
      const q = x < 0 ? t : 1 - t;
      const z = .39 + 1.24 * q;
      return [[x, 37.24 - .56 * q, z], [x, hem(4 * q), z]];
    };
    stripes(5, (a, b) => {
      const [top, foot] = side(a), [end, low] = side(b);
      g.quad(top, foot, low, end);
    });
  }
  g.set('#484546', .74, .2).bar([-half, 36.62, 1.58], [half, 36.62, 1.58], .031, 10);
}
