// Ground plan of West Depot, Central and the grade crossing, read off the
// owner's December 28, 2026 photographs. Two cameras at the corner were
// solved on sixteen shared crosswalk bars. Six more were solved together on
// surveyed windows, both cranes, the lamps, the center lines and the maker's
// plate on every block of the closure (median 1 to 2 px at 1,400 wide).
// Numbers only, so that world.js can use it for walking.
//   A(s, t)  the mill: s into the block from Central, t down to the tracks
//   M(u, w)  227 West Depot: u along the front, w into the block
//   B(u, w)  the painted corner: u along Depot, w into the block
const frame = (x, z, turn, flip) => { const c = Math.cos(turn), s = Math.sin(turn); return flip ? (a, b) => [x + a * c - b * s, z - a * s - b * c] : (a, b) => [x + a * c + b * s, z - a * s + b * c]; };
const D = Math.PI / 180;
export const cornerPoint = frame(160.2, -986.9, 38.2 * D), millPoint = frame(8, -909.5, 37.8 * D, true), depotCornerPoint = frame(106.5, -987.3, 37.8 * D, true);
const A = cornerPoint, M = millPoint, B = depotCornerPoint;
export const toCorner = (x, z) => { const c = Math.cos(38.2 * D), s = Math.sin(38.2 * D); return [(x - 160.2) * c - (z + 986.9) * s, (x - 160.2) * s + (z + 986.9) * c]; };
export const toMill = (x, z) => { const c = Math.cos(37.8 * D), s = Math.sin(37.8 * D); return [(x - 8) * c - (z + 909.5) * s, -(x - 8) * s - (z + 909.5) * c]; };

// Left edge of Central's asphalt past the end of the mill's walk, (t, s),
// cast from IMG_8369 and IMG_8370: along the barriers, over the tracks and
// out to the signal mast.
const EDGE = [[49.4, -.2], [50.2, -.4], [51.6, -.95], [52.3, -1.3], [53.5, -2], [55, -2.95], [57.3, -4.6], [59.3, -5.5], [61.7, -6.6], [63.5, -7.6], [65.2, -11.6], [68.6, -12.9], [70.2, -14.4]];
const eastEdge = t => { const i = Math.max(1, Math.min(EDGE.length - 1, EDGE.findIndex(p => p[0] > t) < 0 ? EDGE.length - 1 : EDGE.findIndex(p => p[0] > t))), [a, b] = [EDGE[i - 1], EDGE[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); };
// Central south of the tracks: east and west curb in s at t (IMG_8371 to
// 8375 and 8407), and the double yellow line, which swings over the crossing.
export const EAST_CURB = t => -16.47 - .388 * (t - 75.1), WEST_CURB = t => t < 98 ? -.4076 * t + 5.5 : t < 105.5 ? -34.44 - .261 * (t - 98) : t < 107 ? -36.4 - .53 * (t - 105.5) : -37.2 - .414 * (t - 107);
export const CENTER = [[-12.75, 54.96], [-12.9, 57.3], [-13.35, 59], [-18.6, 70.15], [-20.85, 75], [-22.57, 78.84], [-25.8, 85.52], [-29.1, 93], [-32.4, 101.35], [-35.2, 108.2], [-37, 113]];
const SOUTH = [75.6, 78, 82, 86, 90, 95, 100, 106, 113];
// Asphalt. Each road is a run of cross lines, both ends in map metres. The
// edges run on under the walks, which stand above them.
export const LIFT = .04;
export const ROADS = [
  [[M(-32, -15.4), M(-32, -.6)], [M(-14, -15.2), M(-14, -.6)], [M(3, -15.4), M(3, -2.2)], [M(60, -15.4), M(60, -2.6)], [M(118, -15.6), M(118, -2.6)], [A(-26, -19.6), A(-26, -29.6)], [A(-17.5, -16.6), A(-17.5, -29.5)], [A(-13.6, -16), A(-13.6, -29.4)], [A(1, -17.8), A(1, -28.4)], [A(32, -17.8), A(32, -27.8)]],
  [[A(-13, -44), A(-1, -44)], [A(-13.4, -29.4), A(-1, -29.4)]],
  [[A(-15, -18), A(1, -17.8)], [A(-13.7, -15.6), A(-3.6, -15)], [A(-13, -5), A(-2.6, -5)], [A(-15, 6), A(-1.6, 6)], [A(-15.4, 40), A(-1.6, 40)], ...[49.4, 50.2, 51.6, 52.3, 53.5, 55.2].map(t => [A(t < 50 ? -15.4 - (t - 40) * .3 : -18.4 - (t - 50) * .27, t), A(eastEdge(t), t)])],
  [[M(-10.8, -.9), M(-1, -1.9)], [M(-10.6, 14), M(-1, 14)]],
  [[M(90.4, -2.7), M(101.4, -2.7)], [M(90.4, 24), M(101.2, 24)]],
  // South of the tracks, with the worn apron in front of the walled yard.
  [[A(-27, 69.2), A(-13.35, 69.2)], [A(-28.6, 70.6), A(-13.4, 70.6)], [A(-29, 72.4), A(-13.5, 72.4)], [A(-28.2, 74.6), A(-15.6, 74.6)], ...SOUTH.map(t => [A(WEST_CURB(t) - .3, t), A(EAST_CURB(t) + .3, t)])],
  [[A(-13.55, 72.4), A(-12.9, 72.9)], [A(-15.62, 74.6), A(-8.7, 76.3)], [A(-16.35, 75.6), A(-8.65, 77.6)], [A(-17.3, 77), A(-8.65, 78.4)], [A(-15.2, 80.1), A(-8.65, 80.1)]]
];

// Tracks: rail centres in t at s = 0, from the dark returns in the LiDAR.
export const RAILS = [57.8, 59.3, 61.65, 63.1], TRACK = { from: -40, to: 22, west: t => -19.3 - (t - 55.2) * .43, east: eastEdge, start: 55.2, end: 66.6, top: .3 };
// Ease from the surveyed crossing back onto the mapped line at both ends,
// where line, gauge and rail height all equal those of the mapped track.
export const railEase = s => { const k = Math.min(1, Math.max(0, s - 8, -26 - s) / 14); return k * k * (3 - 2 * k); };
export const railAt = (i, s) => {
  const map = i < 2 ? 57.689 + .00813 * s : s < 0 ? 61.518 + .0068 * s : 61.465 + .0034 * s, own = (i < 2 ? 58.55 : 62.38) + .0034 * s, e = railEase(s);
  return own + (map - own) * e + (i % 2 ? 1 : -1) * (.73 + .02 * e);
};
// The mapped third track is gone, and the two others are drawn here. What a
// piece of mapped track from a to b keeps: spans of its length, 0 to 1,
// that end exactly where the new rails begin.
export function crossingSpans(a, b) {
  const [s0, t0] = toCorner(...a), [s1, t1] = toCorner(...b), mid = (t0 + t1) / 2; if (mid < 52 || mid > 70 || Math.max(s0, s1) <= TRACK.from || Math.min(s0, s1) >= TRACK.to) return [[0, 1]];
  const [p, q] = [TRACK.from, TRACK.to].map(s => (s - s0) / (s1 - s0 || 1e-9)).sort((m, n) => m - n); return [[0, p], [q, 1]].filter(([m, n]) => n - m > 1e-6 && m < 1 && n > 0);
}
// Freight cars stay off the tracks by the mural and as far as the viaduct
// (IMG_8367 and 8369 to 8371).
export const clearTrack = (x, z) => { const [s, t] = toCorner(x, z); return t > 52 && t < 72 && s > -330 && s < 75; };
// The road climbs to the rail heads and falls away south of them.
export const hump = t => { const q = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; return (TRACK.top - LIFT) * q((t - 53.4) / 3.6) * (1 - q((t - 64) / 4.2)); };

// Sidewalks: [curb point, height above the road, inner point]. A height of
// 1.5 cm is a ramp. Rows with a third point end at a wall or a lot. A last
// number is the height at the inner point, where the walk falls that way.
export const WALKS = {
  mill: [[A(34, -18.6), .13, A(34, -14.2)], [A(8.5, -18.55), .13, A(8.5, -14.2)], [A(3, -18.65), .13, A(3, -14.2)], [A(1.05, -18.72), .1, A(1.3, -14.2)], [A(.5, -18.78), .015, A(.9, -14.2)], [A(-.8, -18.9), .015, A(.42, -14.2)], [A(-1.5, -18.98), .11, A(.3, -14.2)], [A(-2.8, -18.82), .15, A(.27, -14.12)], [A(-3.8, -18.4), .16, A(.25, -13.95)], [A(-4.5, -17.6), .16, A(.25, -13.7)], [A(-4.85, -16.5), .15, A(.25, -13.4)], [A(-5, -15.2), .11, A(.25, -13)], [A(-5.05, -14.55), .015, A(.25, -12.7)], [A(-5, -13.25), .015, A(.25, -12.1)], [A(-4.8, -12.6), .1, A(.25, -11.6)], [A(-4.3, -11.8), .14, A(.25, -11)], [A(-4.25, -8), .14, A(.25, -8)], [A(-4.2, -3.5), .14, A(.25, -3.5)], [A(-3.4, 1), .14, A(.25, 1)], [A(-2.6, 4.5), .14, A(.25, 4.5)], [A(-2.5, 10), .14, A(.25, 10)], [A(-2.38, 17), .14, A(.25, 17)], [A(-2.36, 30), .14, A(.25, 30)], [A(-2.5, 46), .12, A(.25, 46)], [A(-2.62, 49.4), .02, A(.6, 49.4)]],
  site: [[M(-32, -15.5), .13, M(-32, -18.9)], [M(-15, -15.2), .13, M(-15, -18.8)], [M(-6, -14.1), .13, M(-6, -18.7)], [M(4.4, -13.5), .13, M(4.4, -18.6)], [M(6.2, -13.6), .13, M(6.2, -16.9)], [M(118, -14), .13, M(118, -17.1)], [A(-26, -18.7), .13, A(-26, -15.9)], [A(-18.2, -17.75), .12, A(-18.4, -14.6)], [A(-17.3, -17.6), .015, A(-17.8, -14.5)], [A(-15.6, -17.3), .015, A(-17.2, -14.4)], [A(-15, -17.1), .11, A(-17, -14.3)], [A(-14.4, -16.78), .15, A(-16.8, -14.1)], [A(-13.98, -16.62), .15, A(-16.7, -14)], [A(-13.1, -16.12), .15, A(-16.6, -13.9)], [A(-12.35, -15.25), .12, A(-15.9, -13.6)], [A(-12, -14.75), .015, A(-15.4, -13.2)], [A(-11.75, -13.35), .015, A(-15.2, -12.6)], [A(-11.65, -12.6), .1, A(-15.15, -12)], [A(-11.6, -10), .13, A(-15.1, -10)], [A(-11.85, -4), .13, A(-15.05, -4)], [A(-12.05, 8), .13, A(-14.95, 8)], [A(-12.2, 17), .13, A(-14.6, 17)], [A(-12.25, 18.8), .05, A(-14.1, 18.8)], [A(-12.35, 25.4), .05, A(-14.1, 25.4)], [A(-12.42, 27), .13, A(-14.5, 27)], [A(-12.5, 36), .13, A(-14.6, 36)], [A(-12.7, 44), .1, A(-14.9, 44)], [A(-13.4, 48), .02, A(-15.4, 48)]],
  corner: [[A(-11.8, -44), .13, B(27.75, 11.4)], [A(-11.85, -36), .13, B(27.7, 3.3)], [A(-12.1, -33.6), .12, B(27.7, 1.25)], [A(-12.25, -32.7), .015, B(27.65, .75)], [A(-12.35, -31.3), .015, B(27.05, .1)], [A(-12.4, -30.6), .12, B(26.6, -.35)], [A(-12.6, -28.9), .15, B(26.2, -.7)], [A(-13.2, -28.15), .14, B(25.7, -1.2)], [A(-14, -27.9), .1, B(25.35, -1.5)], [A(-14.6, -27.8), .015, B(25, -1.6)], [A(-16.2, -27.85), .015, B(24, -1.6)], [A(-16.9, -28), .11, B(23, -1.6)], [A(-18.4, -28.5), .13, B(21.5, -1.6)], [B(18.6, -4.2), .13, B(18.6, -1.6)], [B(.4, -4.1), .13, B(.4, -1.6)], [M(116, -3.1), .13, M(116, -.6)], [M(104.5, -3.1), .13, M(104.5, -.6)], [M(102, -3.05), .12, M(103, -.5)], [M(100.4, -2.9), .06, M(102.6, -.3)], [M(99.2, -2.4), .02, M(102.4, 0)], [M(98.9, -1.2), .015, M(102.3, .5)], [M(99.1, .3), .02, M(102.3, 1)], [M(100, 1.4), .1, M(102.4, 1.8)], [M(100.5, 2.6), .13, M(102.5, 2.8)], [M(100.5, 22), .13, M(102.5, 22)]],
  lot: [[M(-1.7, 14), .13, M(-.15, 14)], [M(-1.65, 6), .13, M(-.15, 6)], [M(-1.62, 5.2), .1, M(-.15, 5.2)], [M(-1.6, 4.7), .015, M(-.15, 4.7)], [M(-1.55, 1.8), .015, M(-.15, 1.9)], [M(-1.45, 1.3), .1, M(-.15, 1.4)], [M(-1.25, .5), .14, M(-.15, .6)], [M(-.7, -.6), .14, M(-.12, -.2)], [M(.5, -1.6), .14, M(.8, -.62)], [M(2.6, -2.2), .14, M(2.8, -.62)], [M(6, -2.5), .14, M(6, -.62)], [M(10, -2.75), .14, M(10, -.62)], [M(15, -3.15), .13, M(15, -.62)], [M(25.1, -3.28), .13, M(25.1, -.62)], [M(38.6, -3.28), .13, M(38.6, -.62)], [M(44.6, -3.28), .13, M(44.6, -.62)], [M(66.5, -3.25), .13, M(66.5, -.62)], [M(78.4, -3.2), .13, M(78.4, -.62)], [M(79.4, -3.17), .13, M(79.4, -1.02)], [M(85, -3.12), .13, M(85, -1)], [M(88.5, -3.12), .13, M(88.5, -1)], [M(89.3, -3.1), .13, M(89.2, -1)], [M(89.9, -3), .13, M(89.6, -1)], [M(90.4, -2.75), .13, M(89.75, -.98)], [M(90.75, -2.3), .13, M(89.8, -.9)], [M(90.95, -1.6), .1, M(89.85, -.8)], [M(91.05, -1.1), .015, M(89.9, -.55)], [M(91.12, .7), .015, M(90, .6)], [M(91.15, 1.2), .1, M(90.1, 1.2)], [M(91.15, 2), .13, M(90.1, 2)], [M(91.15, 5), .13, M(89.7, 5)], [M(91.1, 22), .13, M(89.5, 22)]],
  // Across Williams: Regas Square's corner, and the ramp that reaches out
  // past the parked cars on the station side.
regas: [[M(-9.95, 14), .13, M(-13.2, 14)], [M(-10.4, 6), .13, M(-13.2, 6)], [M(-10.7, 4.2), .1, M(-13.2, 4.2)], [M(-10.85, 3.6), .015, M(-13.2, 3.6)], [M(-11, 1.75), .015, M(-13.2, 1.9)], [M(-11.15, 1.3), .1, M(-13.25, 1.6)], [M(-11.45, .85), .15, M(-13.4, 1.5)], [M(-11.67, .41), .15, M(-13.6, 1.5)], [M(-11.7, -.48), .15, M(-13.8, 1.5)], [M(-11.8, -1.2), .15, M(-14.2, 1.5)], [M(-12.1, -1.65), .14, M(-14.5, 1.5)], [M(-12.6, -1.95), .1, M(-14.7, 1.5)], [M(-13.1, -2.07), .015, M(-14.9, 1.5)], [M(-14.7, -2.15), .015, M(-15.2, 1.5)], [M(-15.2, -2.1), .1, M(-15.5, 1.5)], [M(-15.8, -2.05), .13, M(-15.9, 1.5)], [M(-26.5, -2.2), .13, M(-26.5, 1.5)], [M(-32, -3.3), .13, M(-32, 1.5)]],
  bulb: [[M(-15.7, -15.5), .13, M(-12.75, -15.4)], [M(-15.75, -13.05), .015, M(-12.8, -12.6)]]
};
// The two walks of Central south of the tracks.
const FACE = t => -27.55 - .4076 * (t - 75.75);
WALKS.east = [[A(-17.2, 76.8), .03, A(-15.1, 77)], [A(-17.55, 78), .1, A(-15.1, 78)], [A(EAST_CURB(80.2), 80.2), .13, A(-15.14, 80.2)], [A(EAST_CURB(82.4), 82.4), .13, A(-15.7, 82.4)], ...[82.9, 86, 90.9].map(t => [A(EAST_CURB(t), t), .13, A(-18.11 - .385 * (t - 84.86), t)]), [A(EAST_CURB(91), 91), .13, A(-19.3, 91)], [A(EAST_CURB(94.9), 94.9), .13, A(-19.3, 94.9)], ...[95.35, 99, 103.6].map(t => [A(EAST_CURB(t), t), .13, A(-18.11 - .385 * (t - 84.86), t)]), [A(EAST_CURB(103.9), 103.9), .13, A(-24.9, 103.9)], [A(EAST_CURB(105.9), 105.9), .13, A(-25.9, 105.9)], [A(EAST_CURB(111.4), 111.4), .13, A(-28.15, 111.4)], [A(EAST_CURB(113), 113), .012, A(-28.8, 113)]];
WALKS.west = [[A(-25.75, 75.95), .012, A(-27.5, 75.8)], [A(-26.05, 77.4), .05, A(FACE(77.4) + .05, 77.4)], [A(WEST_CURB(79), 79), .12, A(FACE(79) + .05, 79)], ...[82, 90, 98, 102].map(t => [A(WEST_CURB(t), t), .14, A(FACE(t) + .05, t)]), [A(WEST_CURB(105.5), 105.5), .14, A(FACE(105.5) + .05, 105.5), .01], [A(-37.19, 106.95), .138, A(-39.75, 105.89), -.009]];
export const CURB = .2;
// The walks as they are cast: rows across, up to 1.7 m apart, each with its
// curb edge o, joint k to k2, middle m, far edge e and height h, hm at m and
// he at e. Both the mesh and the height under a walker's feet come from these.
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const walkStrips = rows => rows.slice(1).flatMap(([c, h1, d, f1 = h1], i) => {
  const [a, h0, b, f0 = h0] = rows[i], n = Math.max(1, Math.ceil(gap(a, c) / 1.7)), row = t => { const o = mid(a, c, t), e = mid(b, d, t), L = gap(o, e), h = LIFT + h0 + (h1 - h0) * t, he = LIFT + f0 + (f1 - f0) * t; return { o, e, k: mid(o, e, CURB / L), k2: mid(o, e, (CURB + .018) / L), m: mid(o, e, .55), h, hm: h + (he - h) * .55, he }; };
  return Array.from({ length: n }, (_, j) => ({ i: i + 1, p: row(j / n), q: row((j + 1) / n) }));
});

// Bars run with the traffic they stop. [first, step per bar, length along, count, width]
export const CROSSWALKS = [
  { first: A(-15.93, -17.95), step: [.045, -.654], along: [-1, .035], length: 2.86, count: 16, width: .3 },
  { first: A(-4.98, -12.6), step: [-.606, 0], along: [0, 1], length: 3.62, count: 11, width: .31 },
  { first: A(.75, -18.36), step: [.02, -.545], along: [1, 0], length: 3.1, count: 16, width: .28 },
  { first: A(-12.1, -32.8), step: [.644, 0], along: [0, 1], length: 1.9, count: 16, width: .32 },
  { first: M(-2.21, 3), step: [-.527, .032], along: [0, 1], length: 3.05, count: 18, width: .29 },
  { first: M(-14.65, -12.25), step: [0, -.614], along: [1, 0], length: 2.95, count: 16, width: .31 }
].map(c => ({ ...c, first: toCorner(...c.first) }));
// Solid lines, [from, to, width, colour]: 'w' white, 'y' yellow.
const line = (a, b, w, c = 'w') => [a, b, w, c], pair = (P, gap = .1) => P.slice(1).flatMap((q, i) => { const p = P[i], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), n = [-dz / L * gap, dx / L * gap]; return [1, -1].map(e => line([p[0] + n[0] * e, p[1] + n[1] * e], [q[0] + n[0] * e, q[1] + n[1] * e], .11, 'y')); });
const HATCH = [[-13.5, -2.5], [-14.4, -2.95], [-16.55, -3.87], [-18.44, -4.58], [-19.92, -4.98], [-21.15, -5.23], [-22.45, -5.31], [-26.75, -5.4], [-30.2, -5.55], [-32, -5.8]], hatchEdge = u => { const i = Math.max(1, HATCH.findIndex(p => p[0] < u)), [a, b] = [HATCH[i - 1], HATCH[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
export const LINES = [
  // Central: stop bars, centre, lane edges, the railroad's transverse line and stop bars.
  line(A(-4.3, -8.9), A(-7.8, -8.35), .5), ...pair([A(-7.95, -8.2), A(-8.1, 4), A(-8.1, 15.3), A(-8.05, 21.5), A(-8.05, 30.2), A(-8.35, 39.4), A(-8.6, 45), A(-9.1, 48.8), A(-10.2, 52.4)]), line(A(-8.4, 27.25), A(-10.45, 26.85), .6), line(A(-9.8, 50.4), A(-14.2, 50.45), .42),
  // South of the tracks: centre, broken stop bar, the bar and stop line of the
  // railroad marking, the hatched corner by the hydrant and the parking lane.
  ...pair([A(-10.2, 52.4), A(-12.75, 55.9)]), ...[[-13.62, 59.3, -13.46, 58.8], [-13.4, 59.2, -13.3, 58.85], [-13, 57.35, -13.03, 57.1], [-18.3, 69.5, -18.05, 69]].map(([a, b, c, d]) => line(A(a, b), A(c, d), .1, 'worn')), ...pair([[-18.3, 69.5], ...CENTER.slice(3)].map(p => A(...p))), line(A(-10.05, 57.9), A(-9.95, 57.2), .1, 'faint'), line(A(-9.93, 57), A(-9.8, 56.2), .1, 'faint'), line(A(-17.4, 75.35), A(-18.35, 75.6), .42), line(A(-18.3, 75.7), A(-19.25, 75.95), .5), line(A(-20.85, 76.45), A(-21.6, 76.5), .5), line(A(-21.65, 76.45), A(-22.45, 76.6), .38), line(A(-25.06, 91.95), A(-28.07, 91.32), .33), line(A(-31, 106.65), A(-35.3, 104.7), .5),
  ...[[-22.06, 89.47], [-23.8, 91.8], [-24.7, 93.2], [-28.6, 99.6], [-30.35, 104.52], [-32.75, 110.6]].flatMap((q, i, P) => i ? [line(A(...P[i - 1]), A(...q), .11)] : []), ...[[91.9, .55, 94.1], [93.4, .55, 95.6], [94.9, .55, 97.1], [96.4, .55, 98.5]].map(([a, , b], i) => line(A(EAST_CURB(b) - .25, b), A(-23.95 - i * .92, a + .2), .1)), line(A(-24.75, 93.3), A(-22.95, 92.6), .1), line(A(EAST_CURB(105.47) - .1, 105.47), A(-30.35, 104.52), .1), line(A(EAST_CURB(99.4) - .2, 99.4), A(-28.55, 99.45), .1), line(A(EAST_CURB(111.38) - .1, 111.38), A(-32.75, 110.6), .1), line(A(-32.75, 110.62), A(-32.44, 112.95), .1), line(A(-32.01, 110.98), A(-31.65, 112.7), .1),
  line(A(-4.95, 12.8), A(-4.82, 21), .1), line(A(-4.82, 21), A(-4.68, 34.6), .1), line(A(-4.68, 34.6), A(-4.75, 41), .1), line(A(-2.58, 20.45), A(-4.72, 20.85), .1), line(A(-2.56, 26.6), A(-4.72, 27.1), .1), line(A(-2.56, 32.7), A(-4.66, 33.3), .1), line(A(-2.6, 38.8), A(-4.7, 39.4), .1),
  line(A(-10.8, 4), A(-10.75, 26.7), .1), line(A(-10.75, 26.7), A(-11.1, 38), .1), line(A(-10.85, 21.78), A(-12.05, 21.72), .1), line(A(-10.85, 15.7), A(-12, 15.6), .1), line(A(-10.8, 27.05), A(-12, 26.6), .1), line(A(-11.75, 12), A(-11.9, 30), .06),
  line(A(-7.2, -36.2), A(-10.7, -36.1), .3), ...pair([A(-6.95, -44), A(-6.95, -36)]), line(A(-10.75, -36), A(-10.75, -44), .1),
  // Depot: stop bars, centre and the edge of the parking lane.
  line(A(-18.45, -19), A(-18.75, -23.2), .55), line(A(3.6, -23.9), A(3.6, -27), .5), ...pair([A(4, -23.6), A(32, -23.4)]), ...[...pair([A(-19.2, -23.45), A(-26, -23.6), M(118, -8.6), M(101, -8.5)]), ...pair([M(88, -8.5), M(60, -8.42), M(30, -8.33), M(1.35, -8.25)]), ...pair([M(-17.4, -8.6), M(-32, -8.4)])].map(l => [...l.slice(0, 3), 'worn']),
  line(M(105.2, -5.2), M(124, -5.2), .1), line(M(105.1, -5.2), M(105, -3.25), .1), line(M(98.7, 10), M(99.2, 7.8), .1), ...[14.5, 32.4, 51.4, 56, 61.2, 69.2, 75.5].map(u => line(M(u, -5.4), M(u, -3.4), .1)),
  line(M(38, -5.45), M(46.6, -5.38), .17), line(M(46.6, -5.38), M(47.05, -3.75), .09), ...[37.5, 38.6, 39.7, 40.8, 42.1, 43.3, 44.2, 45, 45.9, 46.6].map((u, i) => line(M(u + (i ? 0 : .45), -5.38), M(u, -3.75), .09)),
  // Station side: edge of the parking lane, its ticks and the bay by the patio.
  line(M(4.6, -12.2), M(-12.6, -12.05), .1), line(M(-16, -12.1), M(-32, -12), .1), line(M(4.5, -12.25), M(3.95, -13.6), .1), line(M(-1.95, -12.15), M(-1.9, -13.75), .1), line(M(-10.1, -12.07), M(-9.95, -13.6), .1), line(M(-10.1, -12.07), M(-12.7, -13.1), .1),
  ...[[8.3, -4.8], [6.43, -4.82], [4.7, -4.62], [3.37, -4.42], [2.2, -3.95], [1.1, -3.05]].flatMap((q, i, P) => i ? [line(M(...P[i - 1]), M(...q), .12 + i * .02)] : []), ...[8.2, 7.2, 6.4, 5.5, 4.7, 3.9, 3].map(u => line(M(u, u > 6 ? -4.78 : -4.62 + (4.7 - Math.min(u, 4.7)) * .14), M(u + .8, -3.05), .09)), line(M(9.1, -3.85), M(9.5, -3.1), .09), line(M(10, -3.75), M(10.35, -3.1), .09),
  // Williams: stop bar, and the hatched strip along Regas Square.
  line(M(-8.2, -.66), M(-11.5, -.92), .61), ...HATCH.slice(1).map((q, i) => line(M(...HATCH[i]), M(...q), i < 2 ? .2 : .12)), ...Array.from({ length: 11 }, (_, i) => { const u = -15.3 - i * 1.4, w = hatchEdge(u), e = Math.min(-2.72, -2.72 - (-27.5 - u) * .3); return line(M(u, w), M(u + (e - w) * 1.17, e), .09); })
];
// The railroad X and its two letters, square to Central.
export const CROSSBUCK = [[A(-8.42, 22.74), A(-10.32, 18)], [A(-10.31, 22.65), A(-8.47, 17.92)], [A(-30.19, 102.9), A(-30.15, 96.55)], [A(-32.35, 101.84), A(-28.08, 97.66)]], RAIL_LETTERS = [A(-10.38, 20.35), A(-8.42, 20.4)], SOUTH_LETTERS = [A(-29.1, 100.2), A(-30.85, 98.5)];
export const PADS = [[A(-.13, -18.3), 0, 1], [A(-4.52, -13.9), 1, 1], [A(-12.25, -14.05), 1, 1], [A(-16.45, -16.98), 0, 1], [A(-15.4, -28.3), 0, 1.15], [A(-12.8, -32), 1, 1], [M(90.72, -.2), 1, 1], [M(-1.25, 3.3), 1, 2.4], [M(-11.32, 2.25), 1, 1.1], [M(-13.9, -1.52), 0, 1.05], [M(-14.75, -13.25), 0, 1.9]];
export const COVERS = [[A(-7.56, -25.5), .46], [A(-6.13, -19.5), .38], [M(88.6, -4.15), .16, '#3f6d9c'], [M(97.1, -7), .38], [M(24.6, -2.15), .075], [M(4.34, -5.5), .15], [M(-9.74, -4.56), .3], [M(-7.9, -4.39), .3]];
export const PATCHES = [[A(-11.1, -19.5), A(-10.3, -19.55), A(-10.4, -18.55), A(-11.12, -18.45)], [A(-11.1, -18.1), A(-9.8, -18.15), A(-9.75, -17.05), A(-11, -17.1)], [A(-8.6, -19.1), A(-7.9, -19), A(-8, -18.15), A(-8.65, -18.2)], [A(-12.7, -21.6), A(-11.7, -21.65), A(-11.75, -20.9), A(-12.6, -20.9)], [M(10.35, -6.4), M(8.25, -6.5), M(8.2, -3.85), M(10.42, -3.76)], [M(96.3, -6.1), M(97.9, -6.2), M(98, -6.9), M(96.4, -6.8)]];
// Survey marks in orange spray paint on the walks: from, to.
export const MARKS = [
  // By the end of the mill's walk: a triangle round a nail, a tie, an arrow
  // on the asphalt and one on the walk (IMG_8369).
  ...[[[-1.11, 50.55], [-1.37, 50.72], [-1.4, 50.49], [-1.11, 50.55]], [[-1.11, 50.89], [-1.18, 50.94], [-1.25, 50.85], [-1.18, 50.81], [-1.11, 50.89]], [[-1.25, 50.88], [-1.35, 50.92]], [[-1.41, 51.01], [-1.4, 50.79]], [[-3.29, 49.67], [-2.87, 49.78], [-3, 49.82]], [[-2.87, 49.78], [-2.96, 49.65]], [[-3.1, 49.36], [-2.81, 49.22], [-3.03, 48.94]], [[-3.17, 55.17], [-3.44, 55.03]], [[-5.93, 55.09], [-6.68, 55.12]]].flatMap(P => P.slice(1).map((q, i) => [A(...P[i]), A(...q)])),
  [A(-27.65, -31.5), A(-27.15, -31.4)], [A(-25.05, -31.5), A(-24.5, -31.45)], [A(-1.75, 8.49), A(-1.73, 7.85)], [A(-1.77, 10.41), A(-1.75, 9.9)], [A(-1.7, 12.38), A(-1.71, 11.88)], [A(-1.7, 15.9), A(-1.7, 15.5)]];
export const CHALK = [[A(-12.4, -15.6), A(-12.33, -18.6), A(-12.28, -20.3), A(-12.15, -22.9), A(-11.9, -26.7), A(-11.7, -31)], [A(-11.2, -7), A(-10.9, -12), A(-10.5, -16.1), A(-10.38, -18.6), A(-10.34, -20), A(-10.5, -22.8), A(-10.3, -26.5), A(-9.6, -33.5)], [A(-12.15, -23.1), A(-10.5, -22.9)], [A(-17.6, -29), A(-14.3, -25.6), A(-12.16, -23.2)], [A(-17, -30.4), A(-13.7, -26), A(-11.9, -24.5), A(-10.5, -23)], [A(-13.6, -24.2), A(-12.6, -23.25), A(-12.15, -22.9)]];

// The planted island beside the mill, tip toward Depot.
// Two more at the railroad end hold the parking lanes back from the tracks.
export const BEDS = [[[-14.5, 35.2], [-12.75, 35.8], [-12.1, 37.4], [-11.95, 40.4], [-12.8, 42.5], [-14.7, 43.2]], [[-2.55, 41.5], [-4.3, 42.2], [-5.4, 43.7], [-5.5, 45.4], [-4.6, 47], [-2.7, 47.8]]];
// Small street trees on Central: (s, t), height.
export const YOUNG = [[-4.01, 12.15, 8.9], [-13.5, 12.9, 6.4], [-13.2, 39, 6.3], [-3.85, 44.5, 6.2]];
export const ISLAND = [[-2.9, 8.87], [-4.42, 10.56], [-4.96, 11.4], [-5.08, 12.05], [-4.82, 12.6], [-4.35, 13.21], [-2.82, 13.97]];
// Slanted stalls in the lot at Ogden, from the October 2025 aerial.
export const STALLS = [[[90.2, 21.3], [85.15, 15.6]], [[89.7, 16.8], [85.15, 11.4]], [[90, 13], [85.25, 7.4]], [[90, 9], [85.2, 3.5]], [[76.3, 22.5], [79.2, 19.9]], [[79.9, 18.9], [79.6, 1.2]]];
// Hatched bay in the lot at Ogden, its outline and five stripes.
export const BAY = { outline: [[85.54, 1.32], [85.6, -.27], [90.18, -.03], [90.13, 1.08], [89.73, 3.91]], stripes: [[[86.03, 1.48], [86.99, -.12]], [[86.75, 1.9], [88.16, -.1]], [[87.53, 2.39], [89.36, -.05]], [[88.29, 2.86], [90.12, .5]], [[89.1, 3.36], [90.03, 2]]] };

// Convex pieces that hold the new ground. Generated road paint stops here.
export const ZONE = [[M(-32, -18.9), M(-32, 1.5), M(-13.2, 1.5), M(-13.2, -18.9)], [M(-13.2, -18.9), M(-13.2, 14), M(-.1, 14), M(-.1, -18.9)], [M(-.1, -18.9), M(-.1, -.6), M(6, -.6), M(6, -18.9)], [M(6, -17.1), M(6, -.6), M(64, -.6), M(64, -17.1)], [M(64, -17.1), M(64, 24.4), M(104.8, 24.4), M(104.8, -17.1)], [M(104.8, -17.1), M(104.8, -1.2), M(122, -1.2), M(122, -17.1)], [M(122, -17.1), M(122, 2.6), A(-14.4, -31.9), A(-16.6, -14)], [A(-16.6, -31.9), A(34, -31.9), A(34, -14.2), A(-16.6, -14.2)], [A(-14.4, -44), A(-1, -44), A(-1, -31.9), A(-14.4, -31.9)],
  // Gravel between the tracks and the mural.
  [A(-8.9, 64.7), A(17.4, 64.7), A(17.4, 78.3), A(-8.9, 78.3)], [A(-13.2, 64.7), A(-8.9, 64.7), A(-8.9, 72.8), A(-12.6, 71)],
  // Central south of the tracks, the drive by the Melting Pot and the yard.
  [A(-13, 69), A(-8.6, 72), A(-8.6, 80.3), A(-27.5, 80.3), A(-27.5, 69)], [A(-27.5, 69), A(-27.5, 75.7), A(-62, 79.2), A(-62, 69)], [A(-14.5, 80.3), A(-28.8, 113), A(-43.2, 113), A(-29.8, 80.3)], [A(-14.5, 80.3), A(-8.6, 80.3), A(-8.6, 105.6), A(-25.5, 105.6)], [A(-17, -14.2), A(.25, -14.2), A(.25, 50.5), A(-19.6, 50.5)], [A(-19.6, 50.5), A(.6, 50.5), A(-2.4, 69), A(-25.6, 69)]];

const cross = (a, b, x, z) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
export const inside = (poly, x, z) => { let s = 0; for (let i = 0; i < poly.length; i++) { const c = cross(poly[i], poly[(i + 1) % poly.length], x, z); if (Math.abs(c) < 1e-9) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
export const depotPaved = (x, z) => ZONE.some(p => inside(p, x, z));

// Paint triangles that reach into the zone are cut along its edges, with
// their attributes carried to the new corners. verts: arrays of numbers.
export function outsideZone(tri) {
  let pieces = [tri];
  for (const zone of ZONE) {
    const lo = [0, 2].map(k => Math.min(...zone.map(p => p[k / 2]))), hi = [0, 2].map(k => Math.max(...zone.map(p => p[k / 2]))), next = [];
    for (const p of pieces) {
      if ([0, 2].some((k, i) => p.every(v => v[k] < lo[i]) || p.every(v => v[k] > hi[i]))) { next.push(p); continue; }
      let rest = p; const turn = Math.sign(zone.reduce((s, a, i) => { const b = zone[(i + 1) % zone.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0));
      for (let i = 0; i < zone.length && rest.length > 2; i++) {
        const a = zone[i], b = zone[(i + 1) % zone.length], f = v => turn * cross(a, b, v[0], v[2]), keep = [], out = [];
        rest.forEach((v, j) => { const w = rest[(j + 1) % rest.length], d = f(v), e = f(w); if (d >= 0) keep.push(v); if (d <= 0) out.push(v); if (d * e < 0) { const m = v.map((n, k) => n + (w[k] - n) * d / (d - e)); keep.push(m); out.push(m); } });
        if (out.length > 2) next.push(out); rest = keep;
      }
    }
    pieces = next;
  }
  return pieces.flatMap(p => p.slice(2).map((v, i) => [p[0], p[i + 1], v]));
}

// Height of the finished surface, or undefined outside it.
// The walks answer with the very triangles that are drawn, split along the
// same diagonal, found through a 4 m grid.
const CELL = 4, faces = new Map();
for (const rows of Object.values(WALKS)) for (const { p, q } of walkStrips(rows)) for (const [i, j] of [['o', 'k'], ['k', 'k2'], ['k2', 'm'], ['m', 'e']]) {
  const y = (v, k) => k === 'e' ? v.he : k === 'm' ? v.hm : v.h, c = [[p[i], y(p, i)], [q[i], y(q, i)], [q[j], y(q, j)], [p[j], y(p, j)]]; if (cross(c[0][0], c[1][0], ...c[2][0]) > 0) c.reverse();
  for (const t of [[c[0], c[1], c[2]], [c[0], c[2], c[3]]]) {
    const span = k => [Math.floor(Math.min(...t.map(v => v[0][k])) / CELL), Math.floor(Math.max(...t.map(v => v[0][k])) / CELL)], [x0, x1] = span(0), [z0, z1] = span(1), face = { p: t.map(v => v[0]), h: t.map(v => v[1]) };
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const key = x * 4096 + z; if (!faces.has(key)) faces.set(key, []); faces.get(key).push(face); }
  }
}
const weigh = (x, z, at) => {
  for (const f of faces.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || []) {
    const [a, b, c] = f.p; if (!inside(f.p, x, z)) continue;
    const all = cross(a, b, ...c), u = cross(b, c, x, z) / all, v = cross(c, a, x, z) / all; return at(f, 0) * u + at(f, 1) * v + at(f, 2) * (1 - u - v);
  }
};
// Height of a slab on the map. It spans hollows in the ground between its
// corners, so it is not the ground below it plus a constant.
export const slab = (W, x, z) => weigh(x, z, (f, i) => W.groundAt(...f.p[i]) + f.h[i]);
export function surface(x, z) {
  const walk = weigh(x, z, (f, i) => f.h[i]); if (walk !== undefined) return walk;
  const [, t] = toCorner(x, z); for (const rows of ROADS) for (let i = 1; i < rows.length; i++) if (inside([rows[i - 1][0], rows[i][0], rows[i][1], rows[i - 1][1]], x, z)) return LIFT + hump(t);
  if (t > TRACK.start && t < TRACK.end + 2) { const [s] = toCorner(x, z); if (s > TRACK.west(t) && s < TRACK.east(t)) return LIFT + hump(t); }
}
export const depotWalkHeight = (W, x, z) => { if (x < -24 || x > 215 || z > -870) return; const y = slab(W, x, z); if (y !== undefined) return y; const h = surface(x, z); return h === undefined ? undefined : W.groundAt(x, z) + h; };

// Oaks along the station side. The 2016 flight gave their crowns; the
// trunks are crossed from IMG_8354, IMG_8355, IMG_8356 and IMG_8360.
// Crown position in trees.dat -> trunk (u, w), height, crown radius.
export const OAKS = [[4.4, -885.5, -18.05, -16.7, 16.2, 6.8], [14.7, -892.8, -4.3, -16.3, 18, 8.2], [31.5, -909.3, 19.65, -16.6, 17, 7.5], [39.3, -916.7, 32.1, -16.6, 12.9, 5.5], [48.2, -923.8, 45.4, -16.6, 14.2, 6.2], [59.6, -930.4, 57.7, -16.5, 13.8, 6.2]];
// The street tree by the twin globes, in a strip of soil at the curb.
export const CURB_TREE = [-13.3, -891.3, -28.2, -1.75, 8.6, 3.5];
export const oakTrunk = (x, z) => { const o = [...OAKS, CURB_TREE].find(([a, b]) => a === x && b === z); return o && [...M(o[2], o[3]), o[4], o[5]]; };
// Within this circle the winter trees are grown one by one, to stand up to
// the December photographs of the block.
export const closeWinter = (x, z) => { const [u, w] = toMill(x, z); return Math.hypot(u - 20, w + 30) < 260; };
// The vine-covered stump in the same row, between the second and third.
export const STUMP = M(8.6, -18.1);

// The building site at 100 West Depot, which took the place of the parking
// lots in 2026. u runs from the end of the fence toward Central's walk, w
// from the back of Depot's walk to the old platform roof.
export const SITE = { u0: 6.4, w0: -16.9, w1: -67.5, end: w => 153.35 - (w + 17) * .007, u2: 84, w2: -80.6 };
export const inSite = (x, z) => { const [u, w] = toMill(x, z); return w < SITE.w0 - .1 && u < SITE.end(w) && (w > SITE.w1 && u > SITE.u0 || w > SITE.w2 && u > SITE.u2); };
// No car stood on this stretch of Ogden, nor along the fence of the yard.
export const emptyCurb = (x, z) => { const [u, w] = toMill(x, z); return u > 86 && u < 105 && w > -2 && w < 27 || u > 47 && u < 100 && w > 27 && w < 48; };
// The aerial’s cars don’t belong on Central south of the tracks either, nor on
// the gravel east of the mural. The parked ones there come from the
// photographs (tracksStreet.js).
export const southRoad = (x, z) => { const [s, t] = toCorner(x, z); return t > 64 && t < 112 && s < -8 && s > -46.5 + Math.max(0, t - 80) * -.2 || t > 66 && t < 125 && s > 16 && s < 62; };
// The dig: up to a meter below the 2016 ground, sloping up to every edge.
export function siteGrade(grid, half) {
  const stride = half / 2 + 1; for (let x = 0; x <= 172; x += 4) for (let z = -1000; z <= -820; z += 4) {
    const [u, w] = toMill(x, z), d = Math.min(u - SITE.u0, SITE.end(w) - u, SITE.w0 - w, w - SITE.w1); if (d > 4) { const k = Math.min(1, (d - 4) / 9); grid[(z + half) / 4 * stride + (x + half) / 4] -= k * k * (3 - 2 * k); }
  }
}
// Haul road from the gate on Central to the gate on Depot: [u, w, half width].
export const HAUL = [[155, -54.2, 4.3], [149, -54, 4], [142, -53.8, 3.2], [128, -53.4, 2.4], [112, -53, 1.9], [92, -52, 1.6], [80, -45, 1.6], [73, -32, 1.6], [70.5, -17, 1.7]];

// Night light on the ground: [x, z, lamp height, strength, colour]. Roadway
// lamps and floodlights as they show in IMG_8408, IMG_8411, IMG_8415 and
// IMG_8416. The corner poles are [foot, height, angle of the lamp arm].
export const CORNER_POLES = [[A(-16.28, -29.95), 10.9, 4.26], [A(-15.05, -14.5), 12.4, 1.38]];
const SODIUM = [1, .78, .46], WHITE = [1, .84, .62], WARM = [1, .84, .64], COLD = [.95, .97, 1];
export const STREET_LIGHT = [
  ...[[3.05, .8], [25.3, .55], [47.8, .4], [74.7, .4], [98.5, .8]].map(([u, k]) => [...M(u, -11.3), 10, k, WHITE]), [...A(-19.1, -28), 8, .75, SODIUM], [...A(-12.4, -16.8), 8, .8, SODIUM], [...A(-15.6, 49.6), 8, 1.1, SODIUM], [...A(-7, 61), 8, 1, WHITE], [...A(-19.1, 78.9), 8.4, .8, SODIUM], [...A(-24.9, 97.2), 7, .5, WHITE],
  // The lamps along the walks, and the floodlights over the drive (IMG_8409).
  ...[[-28, 79.1], [-31.9, 89.1], [-37.5, 101], [-24.9, 100], [-28.7, 110.2]].map((p, i) => [...A(...p), 4, i > 2 ? .28 : .6, WHITE]), [...A(-32, 107.5), 7, .12, WHITE], ...[[-31.4, 74.9], [-38, 75.7], [-43.9, 76.2], [-49.4, 76.7]].map((p, i) => [...A(...p), 3.4, i ? .42 : .34, COLD]), [...A(-26.9, 106.4), 2.5, .22, WARM], [...A(-27.6, 108.8), 2.5, .22, WARM], [...A(18, 53), 7, .8, WHITE],
  ...[6, 20, 34, 45].map(t => [...A(-1.6, t), 7, .5, SODIUM]), [...A(8, 48.6), 6, .6, SODIUM],
  ...[4, 12, 20, 28, 36].map(w => [...M(42.8, w), 3.4, .42, WARM]), [...M(63, 24), 10, .7, WHITE], [...M(72, 12), 9, .5, WHITE], ...[[21, -2], [27, -2], [36.5, -2]].map(([u, w]) => [...M(u, w), 3, .55, WARM]), ...[127.5, 142, 149].map(u => [...M(u, -3), 3, .5, WARM])
];
