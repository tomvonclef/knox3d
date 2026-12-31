// The twin mapped centre lines and both sidewalk paths share one bridge.
// u runs east from the start of the eastbound way. s follows its skew
// expansion joints. Positive v is towards the river.
import { arrowShape } from './arrows.js';

const cos = 86.6 / Math.hypot(86.6, 37.6), sin = 37.6 / Math.hypot(86.6, 37.6);
const point = (u, v) => [351.1 + u * cos + v * sin, -699.5 - u * sin + v * cos];
const shift = v => .5 * v;
const stations = [2, 4, 5, 7, ...Array.from({ length: 15 }, (_, i) => 12 + 5 * i), 86, 90, 92, 94, 96];
const crest = [27.99, 28.44, 28.87, 29.32, 29.70, 30.07, 30.43, 30.80, 31.10, 31.42, 31.73,
  32.02, 32.31, 32.59, 32.85, 33.13, 33.39, 33.64, 33.86, 34.14, 34.42];
const north = -14.1, south = 8.75, crown = -5.7;
const walks = [[-17.05, -16.5, north], [11.5, 10.9, south]];

export const summitSpan = ([p]) => p[0] === 3511 && p[1] === -6995 || p[0] === 4374 && p[1] === -7492 ||
  p[0] === 3495 && p[1] === -6887 || p[0] === 3542 && p[1] === -7208;

function grade(W, u, v) {
  const i = Math.max(0, Math.min(19, Math.floor(u / 5)));
  const y = crest[i] + (u / 5 - i) * (crest[i + 1] - crest[i]) - Math.abs(v - crown) * (v < crown ? .017 : .019);
  const s = u + shift(v);
  if (s >= 7 && s <= 86) return y;
  // Land each end of the slab on the 4 m approach mesh.
  const ground = W.groundAt(...point(u, v)) + .045;
  return ground + Math.max(0, y - ground) * Math.min(1, (s - 2) / 4, (96 - s) / 3);
}

const at = (W, s, v, h = 0) => {
  const u = s - shift(v), [x, z] = point(u, v);
  return [x, grade(W, u, v) + h, z];
};

// The navigation grid carries both levels in this area. Only move cells
// that were already on Summit Hill. The parkway remains at ground level.
export function summitLevels(W) {
  if (!W.city.decks.some(summitSpan)) return;
  for (const size of [2, 4]) for (let x = 344 + size / 2; x < 448; x += size) {
    for (let z = -764 + size / 2; z < -680; z += size) {
      const u = (x - 351.1) * cos - (z + 699.5) * sin;
      const v = (x - 351.1) * sin + (z + 699.5) * cos;
      const s = u + shift(v);
      if (s < 2 || s > 96 || v < -21 || v > 13) continue;
      const y = grade(W, u, v);
      const k = size === 4 ? W.cell(x, z) : ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
      const heights = size === 4 ? W.navH : W.surf;
      if (heights[k] > y + 1 || size === 4 && heights[k] < y - 1) continue;
      if (v < -17.05 || v > 11.5) {
        if (heights[k] > y - 1) heights[k] = W.groundAt(x, z);
      } else heights[k] = y + (v < north || v > south ? .13 : 0);
    }
  }
}

export function summitDeck(W, g, top) {
  const road = [north, -10, crown, -2, 2, 5.4, south];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    const slab = (v, w, h, k, color) => {
      const A = at(W, a, v, h), B = at(W, a, w, k), C = at(W, b, w, k), D = at(W, b, v, h);
      if (color) g.set(color, .9, 0, 0, 5).quad(A, B, C, D);
      else top([A, v, a], [B, w, a], [C, w, b], [A, v, a], [C, w, b], [D, v, b]);
      if (v === w) return;
      const E = at(W, a, v, -1.5), F = at(W, a, w, -1.5), G = at(W, b, w, -1.5), H = at(W, b, v, -1.5);
      g.set('#6d685f', .95).quad(E, H, G, F);
      if (a === 2) g.quad(A, E, F, B);
      if (b === 96) g.quad(D, C, G, H);
    };
    for (let j = 1; j < road.length; j++) slab(road[j - 1], road[j], 0, 0);
    for (const [edge, toe, curb] of walks) {
      const wall = a >= 7 && b <= 86, h = wall ? .96 : .13;
      const row = [[edge, -1.5], [edge, h], [toe, h], [toe, .13], [curb, .13], [curb, 0]];
      if (!wall) row.splice(2, 1);
      if (edge > 0) row.reverse();
      for (let j = 1; j < row.length; j++) {
        const [v, y] = row[j - 1], [w, z] = row[j];
        slab(v, w, y, z, y === .13 && z === .13 ? '#bdb8ab' : '#b0a999');
      }
      if (a === 7 || b === 86) {
        const cap = (v, y) => at(W, a === 7 ? a : b, v, y);
        const q = [cap(edge, .13), cap(toe, .13), cap(toe, .96), cap(edge, .96)];
        g.set('#b0a999', .9).quad(...((a === 7) === (edge < 0) ? q : q.reverse()));
      }
    }
  }
  // Estimated piers below the transverse joint over the broad median.
  for (const v of [-13, -6, 1, 8]) {
    const [x, y, z] = at(W, 46.5, v, -1.38), foot = W.groundAt(x, z) - .35;
    g.set('#a39c8f', .9, 0, 0, 5).box(x, (foot + y) / 2, z, 1.4, y - foot, 1.4);
  }
}

export function summitWalk(W) {
  const decks = [], rails = [];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    for (const [v, w] of [[north, crown], [crown, south], [-16.5, north], [south, 10.9]]) {
      const mid = (v + w) / 2, h = v < north || w > south ? .13 : 0;
      decks.push([...at(W, a, mid, h), ...at(W, b, mid, h), w - v]);
    }
    if (a >= 7 && b <= 86) for (const [edge, toe] of walks) {
      const v = (edge + toe) / 2;
      const [x, y, z] = at(W, a, v), [X, Y, Z] = at(W, b, v);
      rails.push([x, z, X, Z, Math.min(y, Y), .96 + Math.abs(y - Y)]);
    }
  }
  return [decks, rails];
}

export function summitBridgePaint(W, bar, vert) {
  const rd = { br: true, height: (x, z) => grade(W, (x - 351.1) * cos - (z + 699.5) * sin,
    (x - 351.1) * sin + (z + 699.5) * cos) + .05 };
  const stripe = (v, a, b, kind = 1) => bar(...point(a, v), ...point(b, v), .16, rd, kind);
  for (const v of [crown - .13, crown + .13]) stripe(v, 18.8, 96, 5);
  stripe(-2, 20, 96);
  stripe(5.3, 20, 93);
  for (let u = 24.3; u < 95; u += 12.2) stripe(-9.3, u - 1.52, u + 1.52);
  for (let u = 27.6; u < 94; u += 12.2) stripe(1.6, u - 1.52, u + 1.52);
  bar(...point(18.25, -13.66), ...point(19.26, -6), .48, rd);
  for (const [u, v, shape] of [[23.4, -3.68, 'L'], [58, -3.72, 'L'], [91.45, -4.23, 'L'],
    [23.65, 6.78, 'R'], [57.6, 6.92, 'R'], [90, 6.8, 'R']]) {
    for (const tri of arrowShape(shape)) for (const [a, b] of tri) {
      const [x, z] = point(u + a, v + b);
      vert(x, rd.height(x, z), z, [0, 0, .5, -.75], [0, 0, 0, 0]);
    }
  }
}
