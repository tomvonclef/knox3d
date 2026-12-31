// Marion and Blackstock at West 5th Avenue, USDA NAIP October 2025.
// Each curb station is [z, west x, east x] in map meters.
import curbs from './marionCurbs.json' with { type: 'json' };
import { arrowShape } from './arrows.js';
import { PAINT } from './crossings.js';

export function onMarion(x, z) {
  if (x < -817 || x > -727 || z < curbs[0][0] || z > curbs.at(-1)[0]) return false;
  const i = Math.max(1, curbs.findIndex(row => row[0] >= z));
  const [a, w, e] = curbs[i - 1], [b, u, v] = curbs[i], t = (z - a) / (b - a);
  return x >= w + (u - w) * t && x <= e + (v - e) * t;
}

// Keep the paired edges apart where they meet the stop line.
// Farther uphill they enclose the striped median.
const median = [
  [-1024, -808.2, -805.6], [-1019.1, -803.5, -799.3],
  [-1014.3, -798.6, -793.9], [-1010.4, -794.2, -789.6],
  [-1006.5, -789.5, -785.9], [-1002.6, -784.5, -782.9],
  [-1000.6, -781.94, -781.54], [-996.7, -778.94, -778.58],
  [-992.8, -776.88, -776.54], [-988.9, -775.15, -774.81],
  [-985, -773.51, -773.17], [-981.1, -772.36, -772.02],
  [-977.2, -771.38, -771.04], [-973.3, -770.88, -770.54],
  [-967.9, -770.86, -770.52]
];

export function marionPaint(bar, vertex, groundAt) {
  const line = (p, width, kind = PAINT.white) => {
    for (let i = 1; i < p.length; i++) bar(...p[i - 1], ...p[i], width, null, kind);
  };
  for (const side of [1, 2]) line(median.map(row => [row[side], row[0]]), .16, PAINT.yellow);
  const edge = (x, side) => {
    const i = median.findIndex(row => row[side] >= x);
    if (i === 0) return -1024;
    const a = median[i - 1], b = median[i];
    return a[0] + (x - a[side]) * (b[0] - a[0]) / (b[side] - a[side]);
  };
  for (const x of [-806, -803.7, -801.4, -799.1, -796.6, -794.4, -792.2, -790, -787.8, -785.8, -783.8]) {
    bar(x, edge(x, 2), x, edge(x, 1), .34, null, PAINT.yellow);
  }
  // Solid white lane separator and the southbound stop line.
  line([[-781.65, -994.3], [-779.9, -991.2], [-778.05, -987.1], [-776.45, -982.5],
    [-775.3, -978], [-774.68, -973.3], [-774.55, -968.4]], .16);
  bar(-781.1, -968.67, -770.35, -967.31, .69, null);
  // A skew zebra from the west ramp to the greenway.
  for (let i = 0; i < 41; i++) {
    const x = -784.8 + .59 * i, z = -966.06 + .122 * i;
    // Shorten the outer bars where the curb turns into the avenue.
    let start = z - 1.45;
    while (start < z && !(onMarion(x - .2, start) && onMarion(x + .2, start))) start += .1;
    bar(x - .04, start, x + .04, z + 1.45, .32, null);
  }
  for (const [x, z, shape] of [[-778.42, -982.53, 'TR'], [-775.36, -984.6, 'L']]) {
    for (const tri of arrowShape(shape)) for (const [u, v] of tri) {
      const X = x + .31 * u - .951 * v, Z = z + .951 * u + .31 * v;
      vertex(X, groundAt(X, Z) + .055, Z, [0, 0, .5, -1], [0, 0, 0, 0]);
    }
  }
}

// Both crossing points are in city.dat. West 5th has a diagonal ladder
// on its east side. The Blackstock crossing follows the south curb ramps.
export function blackstockCrossing(x, z, bar) {
  if (x === -773.1 && z === -939.7) {
    for (let i = 0; i < 49; i++) {
      const X = -787.8 + .6 * i, Z = -944.27 + .174 * i;
      let south = Z + 1.34;
      while (south > Z && !onMarion(X - .24, south + .18)) south -= .1;
      bar(X - .055, Z - 1.34, X + .055, south, .3, null);
    }
    bar(-772.2, -935.05, -761.75, -932.95, .57, null);
    return true;
  }
  if (x === -754.3 && z === -947.7) {
    // The two sides and the rungs are skewed in different directions.
    // Cut the east rail back at the two ramp flares.
    bar(-753.05, -957.75, -758.14, -936.15, .28, null);
    bar(-750.25, -956.45, -755.15, -935.65, .28, null);
    for (let i = 0; i < 14; i++) {
      const t = (i + 1.5) / 16, X = -751.58 - 5.09 * t, Z = -957.4 + 21.6 * t;
      bar(X - .925, Z - 1.23, X + .925, Z + 1.23, .3, null);
    }
    return true;
  }
  return false;
}
