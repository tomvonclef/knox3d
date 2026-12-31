// What a game needs to draw a converted surface itself rather than show its picture. The pictures hold 3 to 13 pixels a meter, so glazing
// bars, bricks and boards are lost in them. tools/bake.js writes, for each sheet, a map of which surface lies where and a row of numbers
// for each surface: what the shaders here were given to paint it. surfacePlugin.js runs those same shaders on them up close.
//
// The map has a spot for every 4 x 4 pixels of the sheet as exported: the number of a row, from 1, or 0 where the picture is all there is.
// The gaps that bake.js leaves between pieces of a sheet are wide enough that no spot touches two pieces.
//
// A row is eight groups of four numbers:
//   0  kind, meters to a pixel of the picture, pattern, glow
//   1  color (linear), roughness
//   2  metalness, and the number of the landmark in ownPaint.js whose own colors come on top, or 0
//   3  FACADE: aS in facade.js
//   4  FACADE: the wall's length and height, then the meters along and up it at the place in 5
//   5  FACADE: a place on the wall. PATTERN: 5 to 7 turn a place on the map into the mesh's own coordinates, a row of the matrix each
//   6  FACADE: which way the meters along it run
//   7  FACADE: which way the meters up it run
export const SPOT = 4; // pixels of the sheet along each side of a spot
export const GROUPS = 8, NUMBERS = GROUPS * 4;
export const ROWS_ACROSS = 128; // rows that lie side by side in the texture

// FACADE: facade() in facade.js. PATTERN: paint() in common.js, and nothing but a landmark in ownPaint.js changes it. TINTED: paint(), and then the
// mesh's own shader changes the color, so its picture is kept and only gains what paint() shows up close.
export const FACADE = 1, PATTERN = 2, TINTED = 3;

const SMALL = 1e-4;

// How meters along and up a wall follow from the place, from one triangle of it. places: three points. along: aW.xy at each.
export function fitWall(places, along) {
  const [a, b, c] = places, minus = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const e = minus(b, a), f = minus(c, a), ee = dot(e, e), ef = dot(e, f), ff = dot(f, f), whole = ee * ff - ef * ef;
  if (whole < 1e-9) return null;
  const slope = k => {
    const de = along[1][k] - along[0][k], df = along[2][k] - along[0][k], s = (de * ff - df * ef) / whole, t = (df * ee - de * ef) / whole;
    return e.map((v, i) => s * v + t * f[i]);
  };
  return { at: a, start: along[0], slopes: [slope(0), slope(1)] };
}

export const wallAt = ({ at, start, slopes }, place) => slopes.map((slope, k) => start[k] + slope.reduce((sum, v, i) => sum + v * (place[i] - at[i]), 0));
export const fits = (fit, places, along) => places.every((place, i) => wallAt(fit, place).every((v, k) => Math.abs(v - along[i][k]) < .01));

export const facadeRow = ({ perPixel, color, style, length, height, fit }) => [
  FACADE, perPixel, 0, 0, ...color, 0, 0, 0, 0, 0, ...style, length, height, ...fit.start, ...fit.at, 0, ...fit.slopes[0], 0, ...fit.slopes[1], 0,
];
// inverse: from the map to the mesh, a matrix by columns as three.js keeps it
export const patternRow = ({ kind, perPixel, pattern, color, roughness, metalness, glow, own = 0, inverse: m }) => [
  kind, perPixel, pattern, glow, ...color, roughness, metalness, own, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...[0, 1, 2].flatMap(i => [m[i], m[i + 4], m[i + 8], m[i + 12]]),
];

// Whether any of the rows needs landmarks.wgsl
export const usesOwn = numbers => numbers.some((v, i) => i % NUMBERS === 9 && v > 0);

// The rows of a sheet, each kept once
export function rowList() {
  const rows = [], known = new Map();
  return {
    rows,
    number(row) {
      if (row.length !== NUMBERS || !row.every(Number.isFinite)) throw new Error('Not a row');
      const key = row.map(v => Math.round(v / SMALL)).join();
      if (!known.has(key)) known.set(key, rows.push(row));
      return known.get(key);
    },
    get numbers() { return Float32Array.from(rows.flat()); },
  };
}

// Writes a row's number over a piece of the sheet. piece: { x, y, w, h } in pixels, with gap pixels of its edge left over on each side.
export function markPiece(map, { x, y, w, h }, gap, number) {
  const from = v => Math.max(0, Math.floor((v + gap - 1) / SPOT)), to = (v, size, most) => Math.min(most - 1, Math.floor((v + size - gap) / SPOT));
  for (let j = from(y); j <= to(y, h, map.height); j++) for (let i = from(x); i <= to(x, w, map.width); i++) map.data[j * map.width + i] = number;
}
