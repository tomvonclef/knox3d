// The twin mapped centre lines and both sidewalk paths share one bridge.
// u runs east from the start of the eastbound way. s follows its skew
// expansion joints. Positive v is towards the river.
import { arrowShape } from './arrows.js';

const cos = 86.6 / Math.hypot(86.6, 37.6), sin = 37.6 / Math.hypot(86.6, 37.6);
const point = (u, v) => [351.1 + u * cos + v * sin, -699.5 - u * sin + v * cos];
const plan = (x, z) => [(x - 351.1) * cos - (z + 699.5) * sin, (x - 351.1) * sin + (z + 699.5) * cos];
const shift = v => .5 * v;
const stations = [2, 4, 5, 7, ...Array.from({ length: 15 }, (_, i) => 12 + 5 * i), 86, 90, 92, 94, 96];
const crest = [27.99, 28.44, 28.87, 29.32, 29.70, 30.07, 30.43, 30.80, 31.10, 31.42, 31.73,
  32.02, 32.31, 32.59, 32.85, 33.13, 33.39, 33.64, 33.86, 34.14, 34.42];
const north = -14.1, south = 8.75, crown = -5.7;
const walks = [[-17.05, -16.5, north], [11.5, 10.9, south]];
// The approach walks are level with the paving. Bring the raised walks
// on the slab down to them over the last three meters. The last 3 cm
// keep the 4 m ground mesh from showing through.
const step = s => .03 + .1 * Math.max(0, Math.min(1, (s - 2) / 3, (96 - s) / 3));

// The south curb runs straight from the western viaduct to the slab. At
// the other end it keeps the right-turn lane as far as Hall of Fame Drive.
const eastCurb = u => south + .045 * Math.max(0, u - 102) ** 2;
const onApproach = (u, v) => v > 0 && (u > -17.5 && u + shift(v) <= 2 && v < south ||
  u + shift(v) >= 96 && u < 113 && v < eastCurb(u));
const onSlab = (u, v) => u + shift(v) > 2 && u + shift(v) < 96 && v > north && v < south;
export const onSummitHill = (x, z) => {
  if (x < 325 || x > 465 || z < -775 || z > -675) return false;
  const [u, v] = plan(x, z);
  return onSlab(u, v) || onApproach(u, v);
};

// The generated posts follow the old inside edges, through the lanes and
// the parkway below. The 2016 survey and 2025 aerial show two masts only.
export const summitFixture = (x, z) => {
  const [u, v] = plan(x, z), s = u + shift(v);
  return s > 0 && s < 98 && v > -20 && v < 13 || u > -18 && s <= 2 && v > -9 && v < 9 ||
    u > 104 && u < 116 && v > 4 && v < 14;
};

export const summitApproachPavement = `
 if(w.x>325. && w.x<465. && w.y> -775. && w.y< -675.){
   vec2 d=w-vec2(351.1,-699.5);
   float u=dot(d,vec2(${cos},-${sin})), v=dot(d,vec2(${sin},${cos})), s=u+.5*v;
   float curb=${south}+.045*pow(max(0.,u-102.),2.);
   float west=min(u+17.5,6.-s), east=min(s-92.,116.-u);
   float side=max(west,east);
   L.r=max(L.r,min(min(curb-v,v+4.),side));
   // The walk continues at the width of the bridge sidewalk.
   float back=11.5+.5*max(0.,u-100.);
   if(v>0. && v<back && side>0.){ L.gb=vec2(-3.,max(-3.,v-back)); sX=min(sX,-1.); kd=0.; }
 }
`;

export const summitSpan = ([p]) => p[0] === 3511 && p[1] === -6995 || p[0] === 4374 && p[1] === -7492 ||
  p[0] === 3495 && p[1] === -6887 || p[0] === 3542 && p[1] === -7208;
// The two short ways between the slab and Hall of Fame Drive. Their
// lines continue the ones on the bridge.
export const summitEast = ([p, , , name]) => p[0] === 4377 && p[1] === -7371 ||
  p[0] === 4597 && p[1] === -7596 && name === 'East Summit Hill Drive';

function grade(W, u, v) {
  const i = Math.max(0, Math.min(19, Math.floor(u / 5)));
  const y = crest[i] + (u / 5 - i) * (crest[i + 1] - crest[i]) - Math.abs(v - crown) * (v < crown ? .017 : .019);
  const s = u + shift(v);
  if (s >= 7 && s <= 86) return y;
  // Land each end of the slab on the 4 m approach mesh.
  const ground = W.groundAt(...point(u, v)) + .045;
  return ground + Math.max(0, y - ground) * Math.max(0, Math.min(1, (s - 2) / 4, (96 - s) / 3));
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
      const [u, v] = plan(x, z);
      const s = u + shift(v);
      if (s < 2 || s > 96 || v < -21 || v > 13) continue;
      const y = grade(W, u, v);
      const k = size === 4 ? W.cell(x, z) : ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
      const heights = size === 4 ? W.navH : W.surf;
      if (heights[k] > y + 1 || size === 4 && heights[k] < y - 1) continue;
      if (v < -17.05 || v > 11.5) {
        if (heights[k] > y - 1) heights[k] = W.groundAt(x, z);
      } else heights[k] = y + (v < north || v > south ? step(s) : 0);
    }
  }
}

export function summitDeck(W, g, top) {
  const road = [north, -10, crown, -2, 2, 5.4, south];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    const slab = (v, w, h, k, color) => {
      const A = at(W, a, v, h(a)), B = at(W, a, w, k(a)), C = at(W, b, w, k(b)), D = at(W, b, v, h(b));
      if (color) g.set(color, .9, 0, 0, 5).quad(A, B, C, D);
      else top([A, v, a], [B, w, a], [C, w, b], [A, v, a], [C, w, b], [D, v, b]);
      if (v === w) return;
      const E = at(W, a, v, -1.5), F = at(W, a, w, -1.5), G = at(W, b, w, -1.5), H = at(W, b, v, -1.5);
      g.set('#6d685f', .95).quad(E, H, G, F);
      if (a === 2) g.quad(A, E, F, B);
      if (b === 96) g.quad(D, C, G, H);
    };
    for (let j = 1; j < road.length; j++) slab(road[j - 1], road[j], () => 0, () => 0);
    for (const [edge, toe, curb] of walks) {
      const wall = a >= 7 && b <= 86, h = wall ? () => .96 : step;
      const row = [[edge, () => -1.5], [edge, h], [toe, h], [toe, step], [curb, step], [curb, () => 0]];
      if (!wall) row.splice(2, 1);
      if (edge > 0) row.reverse();
      for (let j = 1; j < row.length; j++) {
        const [v, y] = row[j - 1], [w, z] = row[j];
        slab(v, w, y, z, y === step && z === step ? '#bdb8ab' : '#b0a999');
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

// Both masts stand in the north parapet, 54.5 m apart. The survey found
// the top of each lamp over the curb: distance along the bridge and height
// of the fixture's center above it.
const masts = [[21.3, 12.6], [75.8, 12.5]];
const mastHead = (W, u, rise) => {
  const [x, z] = point(u, north);
  return [x, grade(W, u, north) + rise, z];
};
export const summitBulbs = W => !W.city.decks.some(summitSpan) ? [] : masts.map(([u, rise]) => {
  const [x, y, z] = mastHead(W, u, rise);
  return [x, y - .12, z, 0, 9];
});

export function summitMasts(W, g) {
  if (!W.city.decks.some(summitSpan)) return;
  for (const [u, rise] of masts) {
    const [x, z] = point(u, -16.78), y = grade(W, u, -16.78) + .94;
    const top = mastHead(W, u, rise)[1] - y, reach = north + 16.78;
    g.push(x, y, z, 0, Math.atan2(sin, cos));
    g.set('#8f9391', .55, .55, 0, 5).box(0, .04, 0, .36, .08, .36)
      .cyl(0, (top - .9) / 2, 0, .12, top - .9, 8, .55)
      .bar([0, top - 1, 0], [0, top - .12, 1.1], .045, 5)
      .bar([0, top - .12, 1.1], [0, top, reach - .3], .04, 5);
    g.set('#7d817f', .5, .5).box(0, top, reach, .26, .12, .72);
    g.set('#fff2d8', .4, 0, .05, 9).box(0, top - .08, reach + .05, .18, .04, .44);
    g.pop();
  }
}

export function summitWalk(W) {
  const decks = [], rails = [];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i];
    for (const [v, w] of [[north, crown], [crown, south], [-16.5, north], [south, 10.9]]) {
      const mid = (v + w) / 2, h = v < north || w > south ? step : () => 0;
      decks.push([...at(W, a, mid, h(a)), ...at(W, b, mid, h(b)), w - v]);
    }
    if (a >= 7 && b <= 86) for (const [edge, toe] of walks) {
      const v = (edge + toe) / 2;
      const [x, y, z] = at(W, a, v), [X, Y, Z] = at(W, b, v);
      rails.push([x, z, X, Z, Math.min(y, Y), .96 + Math.abs(y - Y)]);
    }
  }
  return [decks, rails];
}

// One zebra crosses all lanes, from the north corner to the south ramp.
export function summitCrossing({ x, z }, bar) {
  if (x === 453.2 && z === -743.8) {
    for (let i = 0; i < 24; i++) {
      const v = -17.3 + 1.216 * i;
      bar(...point(110.5, v), ...point(113.7, v), .6, null);
    }
    return true;
  }
  return x === 448.8 && z === -754.5;
}

export function summitBridgePaint(W, bar, vert) {
  const rd = { br: true, height: (x, z) => grade(W, ...plan(x, z)) + .05 };
  const east = W.city.roads.some(summitEast);
  // Each line gives points along the bridge. Split it at the east joint,
  // where the paint moves from the slab to the street.
  const line = (points, kind = 1) => {
    for (let i = 1; i < points.length; i++) {
      const [a, v] = points[i - 1], [b, w] = points[i];
      const s = a + shift(v), t = Math.min(1, Math.max(0, (95.9 - s) / (b + shift(w) - s)));
      const joint = [a + t * (b - a), v + t * (w - v)];
      if (t > 0) bar(...point(a, v), ...point(...joint), .16, rd, kind);
      if (t < 1 && east) bar(...point(...joint), ...point(b, w), .16, null, kind);
    }
  };
  // The lanes ease north by up to 0.7 m before the stop at Hall of Fame.
  for (const o of [-.13, .13]) {
    line([[18.8, crown + o], [82, crown + o], [92, -6.3 + o], [107.4, -6.4 + o]], 5);
  }
  line([[20, -2], [82, -2], [92, -2.65], [107.4, -2.7]]);
  line([[20, 5.3], [82, 5.3], [92, 4.75], [107.4, 4.75]]);
  for (let u = 24.3; u < 88; u += 12.2) line([[u - 1.52, -9.3], [u + 1.52, -9.3]]);
  for (let u = 27.6; u < 86; u += 12.2) line([[u - 1.52, 1.6], [u + 1.52, 1.6]]);
  for (const u of [94, 105.7]) line([[u, -10.1], [u + 3, -10.1]]);
  for (const u of [89.5, 94, 100.4, 104.3]) line([[u, 1.05], [u + 2.4, 1.05]]);
  if (east) bar(...point(108, -6.6), ...point(108, 9.9), .7, null);
  bar(...point(18.25, -13.66), ...point(19.26, -6), .48, rd);
  for (const [u, v, shape] of [[23.4, -3.68, 'L'], [58, -3.72, 'L'], [91.45, -4.23, 'L'],
    [23.65, 6.78, 'R'], [57.6, 6.92, 'R'], [90, 6.8, 'R']]) {
    for (const tri of arrowShape(shape)) for (const [a, b] of tri) {
      const [x, z] = point(u + a, v + b);
      vert(x, rd.height(x, z), z, [0, 0, .5, -.75], [0, 0, 0, 0]);
    }
  }
}
