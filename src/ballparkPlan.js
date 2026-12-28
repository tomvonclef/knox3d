// Covenant Health Park, the ballpark of 2025 east of the Old City: its plan and
// levels, without any drawing, so that the map data, the model and the tests
// share one set of numbers. Everything is in feet from the back of home plate:
// u runs along Jackson Avenue toward Florida Street, v from home plate out to
// center field, and h counts up from the grass. The plan is the city's sign
// plan of February 2025 and the levels are on the drawings of 2021. See
// references/old-city.md for what is measured and what is a guess.
export const FT = .3048, HOME = [561.867, -1061.665], TURN = .66034, FIELD = 22.64;
const C = Math.cos(TURN), S = Math.sin(TURN);
export const place = (u, v) => [HOME[0] + (u * C + v * S) * FT, HOME[1] + (v * C - u * S) * FT];
export const plan = (x, z) => { const a = (x - HOME[0]) / FT, b = (z - HOME[1]) / FT; return [a * C - b * S, a * S + b * C]; };
export const height = h => FIELD + h * FT;
export const inside = (ring, u, v) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [p, q] = ring[j]; if ((b > v) !== (q > v) && u < (p - a) * (v - b) / (q - b) + a) c = !c; } return c; };

// Levels: grass 887'-0", dugouts 883'-6", concourse 905'-0" above sea level
export const CONCOURSE = 18, DUGOUT = -3.5, PLAZA = -2, FENCE = 10, CORNER_FENCE = 7.8;

// ---- the field. The padded wall, from the first-base end round the backstop
export const SIDE = [[-241.4, 219], [-173.9, 152.6], [-173.9, 121.7], [-129, 57.7], [-43.9, -27.7], [-32.6, -38.6], [-25.4, -44.1], [-14.5, -48.6], [-5.4, -50.1],
  [5.4, -50.1], [14.5, -48.6], [25.4, -44.1], [32.6, -38.6], [43.9, -27.7], [157.4, 86.3], [183.4, 123.7], [183.4, 162.3], [229.5, 208.1]];
// the fence from the left-field corner to the end of the creek, and the lower one round the right-field corner
export const OUTFIELD = [[229.5, 208.1], [229.5, 260.5], [218.3, 271.4], [90.5, 399.5], [-37.5, 399.9], [-190.3, 309.9]];
export const RIGHT = [[-190.3, 309.9], [-188.6, 304.8], [-188.1, 295.5], [-189.9, 287.2], [-194.5, 279.4], [-237.5, 237.4]];
export const WALL = [...SIDE, ...OUTFIELD.slice(1), ...RIGHT.slice(1), [-241.4, 233.6]];
// where the warning track gives way to grass
export const GRASS = [[-118, 68.5], [-158.8, 126.8], [-158.8, 165.7], [-223, 229.7], [-182.6, 270], [-175.9, 281.7], [-173, 295], [-173.5, 302.5], [-33.4, 385], [83.7, 385], [214.6, 254.3], [214.6, 221.5],
  [168.3, 175.2], [168.3, 128.8], [145.5, 96.1], [22, -27.4], [14.6, -32.6], [5.4, -35], [-5.4, -35], [-14.6, -32.6], [-22, -27.4]];
export const POLES = { left: [229.5, 229.5], right: [-237.5, 237.4] };

// a line moved d feet away from the field, with its corners mitered
export function offset(line, d) {
  const n = line.slice(1).map(([a, b], i) => { const [p, q] = line[i], L = Math.hypot(a - p, b - q); return [(b - q) / L, (p - a) / L]; });
  return line.map(([u, v], i) => { const a = n[Math.max(i - 1, 0)], b = n[Math.min(i, n.length - 1)], k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [u + (a[0] + b[0]) * k, v + (a[1] + b[1]) * k]; });
}

// ---- seating. Each block: the piece of SIDE it stands behind, and its tiers as [from, to, height]
const rows = (n, deep, low, high) => [...Array(n)].map((_, i) => [i * deep, (i + 1) * deep, low + (high - low) * i / (n - 1)]);
export const ROW = 3.025, DEEP = 16 * ROW;
export const BLOCKS = {
  right: { from: 1, to: 3, tiers: [...rows(10, ROW, 1.2, 10.6), [30.25, 39.1, 12.6], [39.1, 48, 14.5], [48, 57.8, 16.4]], seats: 10 },
  main: { from: 3, to: 14, tiers: rows(16, ROW, 1.2, 17.2), seats: 16 },
  left: { from: 14, to: 16, tiers: [[0, 13.6, 2.6], [13.6, 25.6, 5.7], [25.6, 37.6, 8.8], [37.6, 49.6, 11.9], [49.6, 61.6, 15]], seats: 0 }
};
// The two outer blocks run on until they meet the slanting wall that closes them off
export function tierLine({ from, to }, d) {
  const line = offset(SIDE, d).slice(from, to + 1);
  if (from === 1) line[0] = [-173.9 - d, 152.6 + d * .984];
  if (to === 16) line[line.length - 1] = [183.4 + d, Math.min(162.3 + d * .993, 208.1)];
  return line;
}
// the ground a block covers
export const footing = b => [...tierLine(b, 0), ...(b.to === 16 ? [[229.5, 208.1]] : []), ...tierLine(b, b.tiers.at(-1)[1]).reverse()];
// Dugout roofs replace the first five rows on either side
export const DUGOUTS = [[[-103, 31.7], [-47, -24.6]], [[47, -24.6], [103, 31.7]]], DUGOUT_DEEP = 5 * ROW;

// ---- the right-field corner's terraces, then the plaza by the water tower
export const TERRACES = [[0, 7, 9.4], [7, 14, 12.3], [14, 21, 15.2]];
export function terraceLine(d) {
  const line = offset(RIGHT, d).reverse();
  line[0] = [-241.4, 233.6 + d * 1.397];
  line[line.length - 1] = [-190.3 - d * .5077, 309.9 + d * .8615];
  return line;
}

// ---- First Creek. s counts feet from the fence toward the greenway, t along the fence from the right-field corner
export const ALONG = [.8616, .5075];
export const creek = (t, s) => [-190.3 + ALONG[0] * t - ALONG[1] * s, 309.9 + ALONG[1] * t + ALONG[0] * s];
export const creekAt = (u, v) => { const a = u + 190.3, b = v - 309.9; return [a * ALONG[0] + b * ALONG[1], b * ALONG[0] - a * ALONG[1]]; };
export const LEDGE = 8, BED = 47, BANK = 78, WALK = 92, CREEK_BED = -27, CREEK_END = 330;

// ---- buildings around the field, in plan
export const DELANEY = [[-375.3, -7.7], [-337.9, -67.6], [-289.9, -67.6], [-289.9, 250.3], [-375.3, 250.3]];
export const TOWER = [[-374.6, 46], [-303.7, 46], [-303.7, 249.6], [-374.6, 249.6]];
export const LOUNGE = [[-330, -43], [-291.5, -43], [-291.5, 27], [-330, 27]], PENTHOUSE = [[-351.7, 83.7], [-326, 83.7], [-326, 124], [-351.7, 124]];
export const CLUBHOUSE = [[-62.5, -152.5], [62.5, -152.5], [62.5, -76.9], [-62.5, -76.9]];
export const CANOPY = {
  west: [[-62.7, -76.9], [-62.7, -142.8], [-104.5, -142.8], [-138.6, -108.6], [-138.6, -81.6], [-222.7, 2.6], [-182.6, 42.8]],
  east: [[62.7, -76.9], [205.1, 65.6], [245.3, 25.5], [148.6, -71.2], [148.6, -98], [103.8, -142.8], [62.7, -142.8]]
};
export const SHOPS = {
  west: [[-271.8, -153], [-62.5, -153], [-62.5, -105.3], [-271.8, -105.3]],
  middle: [[62.5, -153], [181.5, -153], [181.5, -133.2], [181.5, -98.2], [62.5, -98.2]],
  east: [[207.7, -153], [278.2, -153], [278.2, -98.2], [181.5, -98.2], [181.5, -133.2], [207.7, -133.2]]
};
export const KITCHENS = {
  west: [[-187.8, -32.2], [-220.9, 4.4], [-249.7, 33.2], [-269.7, 13.2], [-269.7, -47], [-202.7, -47]],
  east: [[185.3, -34.6], [200.1, -49.4], [267.1, -49.4], [267.1, 10.8], [247, 30.8], [243.5, 27.4]]
};
// Yardley Flats: a brick base with the flats set back from the field, a bridge over the way in from Willow Avenue, and an L round a pool
export const YARDLEY = {
  base: [[274.3, -44.5], [279.8, -48.9], [302.2, -71.3], [308.3, -74.8], [361, -76.2], [363, -5], [361.8, 192], [363.3, 249], [274.3, 249]],
  north: [[279.8, -48.9], [302.2, -71.3], [308.3, -76.2], [364.9, -76.2], [364.9, -39], [279.8, -39]],
  corner: [[279.8, -39], [362.5, -39], [362.5, -5.2], [279.8, -5.2]],
  wing: [[300, -5.2], [361.4, -5.2], [361.4, 191.5], [300, 191.5]],
  willow: [[274.3, 191.5], [363.3, 191.5], [363.3, 249.4], [274.3, 249.4]],
  bridge: [[284, 249.4], [317.7, 249.4], [317.7, 320], [284, 320]],
  south: [[280.1, 320], [362.7, 320], [362.7, 364.8], [294.3, 364.8], [294.3, 351.9], [280.1, 351.9]],
  long: [[294.3, 364.8], [360.2, 364.8], [360.2, 558.3], [297.5, 558.3], [297.5, 466], [294.3, 426.3]],
  wingWest: [[140.5, 439.7], [186.3, 393.2], [257.8, 464.5], [297.5, 466], [297.5, 527.7], [236.5, 527.7]]
};
// Tops above the grass. The street side of the elevation, from the pavement at Jackson Avenue, and the field side, from the concourse, agree within half a foot
export const YARD_TOPS = { base: 32.7, north: 94.2, corner: 88.7, wing: 87.3, willow: 94.2, bridge: 78.2, south: 83.7, long: 77.2, wingWest: 77.2 };
export const LINK_FOOT = 38.5;
export const POOL = [[258.3, 320.8], [186.3, 392.8], [257.8, 464.5], [297.5, 466], [294.3, 426.3], [294.3, 351.9], [280.1, 351.9], [280.1, 320.8]];
export const SHEDS = [[[89.1, 452.7], [55.4, 432.7], [43.8, 452.3], [77.5, 472.3]], [[87.1, 477.9], [98.5, 458.4], [138.3, 481.8], [126.9, 501.4]]];

// ---- things that stand on their own
export const LIGHTS = [[-106.8, -55.5, 128], [-175.5, 13.2, 128], [106.8, -55.5, 128], [174.6, 12.8, 128], [167.2, 372.6, 108], [-236.1, 372.6, 108]];
export const TANK = [-251.4, 271.4], BAR = [[-262, 285], [-240, 285], [-208, 318], [-206, 334], [-216, 352], [-262, 325]];
export const EYE = [[-30.6, 402], [31, 402]];
// the scoreboard: the foot of its left end as seen from home plate, and its line, parallel to the creek
export const BOARD = { from: [-115.4, 438.9], way: [-.8616, -.5075], low: 23.2, high: 50.4, posts: [14.4, 50.6, 86.2] };

// ---- open ground at concourse level. Its field side follows the last tier of each block
export const PLAZA_EDGE = [[-307.9, 285.4], [-286.6, 297], [-321.7, 361.9], [-290.9, 377.9], [-280.6, 357.2], [-232.6, 380.9]];
export function deck() {
  const right = tierLine(BLOCKS.right, 57.8), main = tierLine(BLOCKS.main, DEEP), left = tierLine(BLOCKS.left, 61.6), corner = terraceLine(21);
  return [[-241.4, 219], ...right, ...main, ...left, [229.5, 208.1], [229.5, 260.5], [218.3, 271.4], [241.4, 293.7], [111.9, 422.3], [116.9, 426.5], [128.2, 438.3], [140.5, 439.7],
    [186.3, 392.8], [258.3, 320.8], [280.1, 320.8], [280.1, 249], [274.3, 249], [274.3, -44.5], [279.8, -48.9], [278.2, -98.2], [62.5, -98.2], [62.5, -152], [-62.5, -152], [-62.5, -105.3],
    [-180, -105.3], [-180, -65.4], [-289.9, -65.4], [-289.9, 250.3], [-300, 252], [-300, 275], ...PLAZA_EDGE, ...corner.reverse()];
}
// Two flights down to the plaza on the Patton Street side: [top u, foot u, v from, v to, foot height]
export const STAIRS = [[-180, -238, -104.6, -65.4, PLAZA], [-300, -360, 252, 275, -3]];

// ---- ground that has to be level. The 2016 survey still has the packing plant here
const drive = [[90.5, 399.5], [111.9, 422.3], [128.2, 438.3], [140.5, 439.7], [236.5, 527.7], [236.5, 569], creek(150, LEDGE)];
export const YARD = [[-37.5, 399.9], ...drive];
export const PENS = [[218.3, 271.4], [241.4, 293.7], [111.9, 422.3], [90.5, 399.5]];

// The 36 numbers the map already gives to this site, in their old order. A name, its walls' style
// (2 concrete and glass, 5 industrial), color, roof, bottom and top in feet above the grass, and outline.
const square = ([u, v], r) => [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]];
const strip = ([a, b], [p, q], w) => { const L = Math.hypot(p - a, q - b), n = [(q - b) / L * w, (a - p) / L * w]; return [[a, b], [p, q], [p + n[0], q + n[1]], [a + n[0], b + n[1]]]; };
const brick = '#8a4a38', dark = '#3a3d40', pale = [203, 201, 194], white = [226, 227, 223], tan = '#8b7f6c';
const board = [BOARD.from, [BOARD.from[0] + BOARD.way[0] * 124, BOARD.from[1] + BOARD.way[1] * 124]];
export const SEEDS = { yardley: 294, delaney: 66, park: 892, stands: 606 };
export const PARTS = new Map([
  [913, ['Yardley Flats Apartments', 294, 0, brick, white, -4, 32.7, YARDLEY.base]], [914, ['', 294, 0, brick, white, 32.7, YARD_TOPS.wing, YARDLEY.wing]], [915, ['', 294, 0, brick, white, 32.7, YARD_TOPS.north, YARDLEY.north]],
  [919, ['Beauford Delaney Building', 66, 0, tan, pale, -4, 48.2, DELANEY]],
  [922, ['Covenant Health Park', 892, 0, brick, pale, -6, 36, SHOPS.west]], [923, ['', 892, 0, brick, pale, -2, 36, SHOPS.middle]], [924, ['', 892, 0, brick, pale, 8, 36, SHOPS.east]],
  [925, ['', 892, 2, dark, pale, 36, 59.4, CLUBHOUSE]], [926, ['', 892, 5, dark, pale, 35, 56, CANOPY.west]], [927, ['', 892, 5, dark, pale, 35, 56, CANOPY.east]],
  [928, ['', 892, 5, brick, pale, 18, 34, KITCHENS.west]], [929, ['', 892, 5, brick, pale, 18, 34, KITCHENS.east]],
  [930, ['', 66, 2, tan, pale, 48.2, 130, TOWER]], [931, ['', 66, 5, dark, pale, 48.2, 58, LOUNGE]], [932, ['', 66, 5, dark, pale, 130, 147, PENTHOUSE]],
  [933, ['', 294, 0, brick, white, 32.7, YARD_TOPS.corner, YARDLEY.corner]], [934, ['', 294, 0, brick, white, 32.7, YARD_TOPS.willow, YARDLEY.willow]], [935, ['', 294, 5, '#c9c9c4', white, LINK_FOOT, YARD_TOPS.bridge, YARDLEY.bridge]],
  [936, ['', 294, 0, brick, white, -4, YARD_TOPS.south, YARDLEY.south]], [937, ['', 294, 5, '#77797b', white, -4, YARD_TOPS.long, YARDLEY.long]],
  [998, ['', 294, 5, '#77797b', white, -4, YARD_TOPS.wingWest, YARDLEY.wingWest]], [999, ['', 892, 5, tan, pale, 0, 11, SHEDS[0]]], [1000, ['', 892, 5, tan, pale, 0, 11, SHEDS[1]]],
  [1001, ['', 892, 5, dark, pale, 27.5, 30, BAR]], [1002, ['', 892, 5, '#a9acac', [150, 154, 154], 45.7, 61.3, square(TANK, 9)]],
  [1003, ['', 892, 5, '#23362d', [40, 56, 48], 10, 36.6, strip(EYE[0], EYE[1], -1.5)]], [1004, ['', 892, 5, dark, [48, 50, 52], BOARD.low, BOARD.high, strip(...board, 3)]],
  ...LIGHTS.map(([u, v, h], i) => [1005 + i, ['', 892, 5, '#a9acac', [150, 154, 154], h > 110 ? 54 : 0, h, square([u, v], .8)]]),
  [1011, ['', 892, 5, '#c9a62c', [201, 166, 44], 10, 44.6, square(POLES.right, .6)]], [1012, ['', 892, 5, '#c9a62c', [201, 166, 44], 10, 44.6, square(POLES.left, .6)]],
  [1013, ['', 892, 5, '#2e4a78', [58, 92, 150], 27, 28, [[214, 62], [226, 74], [247, 53], [235, 41]]]]
]);
// Everything on these numbers is drawn by ballpark.js and ballparkFlats.js
export const ballparkPart = part => part[4] === 294 || part[4] === 66 || part[4] === 892 || part[4] === 606;
export const ballparkAnchor = [600, -960], delaneyAnchor = [500, -960], yardleyAnchor = [712, -1000];
