// The 11th Street pedestrian bridge over Cumberland Avenue, from the plaza
// beside the 11th Street Garage to the Hill. The renderer and src/world.js
// share this plan. From the middle of the road, u runs south along the
// bridge and v runs east across it. See references/university.md.
const turn = 13.7 * Math.PI / 180;
export const FRAME = [-455.65, 400, turn];
const sin = Math.sin(turn), cos = Math.cos(turn);
export const point = (u, v) => [FRAME[0] + u * sin + v * cos, FRAME[1] + u * cos - v * sin];
export const local = (x, z) => [(x - FRAME[0]) * sin + (z - FRAME[1]) * cos, (x - FRAME[0]) * cos - (z - FRAME[1]) * sin];

export const DECK = 26.7, PLAZA = 26.63, RAIL = 27.85, HALF = 2.25;
export const TOWERS = [-16.75, -12.4, 16.3, 20.55], PYLONS = [-26.7, 26.3], SIDE = 2.15;
export const CHORD = 23.65;
// The lower chord of the main span is an arch between the inner towers.
export const SPAN = [-11.65, 15.55], PANELS = 6;
export const arch = u => 25.95 - .0125 * (u - 1.95) ** 2;
const ENDS = [-33.3, 25.6];

// OpenStreetMap draws the bridge about five meters too far west, so the
// heights sampled along its line were mostly those of the road below.
export const eleventhBridge = ([, w, , name]) => w === 45 && name === 'Eleventh Street Pedestrian Bridge';
const mapped = ([p, w]) => w === 52 && p[0] === -4487 && p[1] === 4253;
export const mappedLine = [[-448.7, 425.3], [-453.5, 423], [-457.9, 411.5], [-463.7, 387.4], [-466.7, 369.1]];
export function straightenBridge(city) {
  const deck = city.decks.find(mapped);
  if (!deck) return;
  const n = 10;
  deck[0] = Array.from({ length: n + 1 }, (_, i) => {
    const [x, z] = point(ENDS[1] + (ENDS[0] - ENDS[1]) * i / n, 0);
    return [Math.round(x * 10), Math.round(z * 10), DECK * 10];
  }).flat();
  deck[1] = 45;
  deck[3] = 'Eleventh Street Pedestrian Bridge';
}

// The two arms at the south end: a ramp west, and four short flights east.
// S runs away from the bridge, W across the arm toward the Hill.
const arm = (u, v, slope, dir) => {
  const l = Math.hypot(slope, 1), d = [slope / l, dir / l], n = [1 / l, -dir * slope / l];
  return (s, w) => [u + d[0] * s + n[0] * w, v + d[1] * s + n[1] * w];
};
export const west = arm(28.27, -3, .205, -1), east = arm(28.36, 3, .258, 1);
export const RAMP = { fall: 12.8, end: 19, foot: 25.86, gate: [16.3, 17.9] };
export const FLIGHTS = [3.1, 5.7, 8.25, 10.75], RUN = .93, LEVELS = [26.65, 25.97, 25.28, 24.6, 23.91];
const WIDE = 1.6, WALL = 1.76, FOOT = FLIGHTS[3] + RUN;

// The steps that curve down from the plaza to the lawn.
export const STEPS = { top: PLAZA, foot: 23.1, n: 21, half: 1,
  line: [[-41.72, -8.79], [-41, -9.15], [-39.5, -9.55], [-38, -9.65], [-34.95, -9.2]] };
export function stepAt(t) {
  const { line } = STEPS, L = [0];
  for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  let i = 1;
  while (i < line.length - 1 && L[i] < t * L.at(-1)) i++;
  const f = (t * L.at(-1) - L[i - 1]) / (L[i] - L[i - 1]), [a, b] = [line[i - 1], line[i]];
  return a.map((v, k) => v + (b[k] - v) * f);
}
export function stepSide(t, w) {
  const a = stepAt(Math.max(0, t - .12)), b = stepAt(Math.min(1, t + .12)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = stepAt(t);
  return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w];
}

// Each riser spans the full width. The last one meets the lawn.
export const RISERS = Array.from({ length: STEPS.n }, (_, i) => {
  const t = i / (STEPS.n - 1);
  return [stepSide(t, -STEPS.half), stepSide(t, STEPS.half)];
});
const treads = RISERS.slice(1).map(([a, b], i) => [RISERS[i][0], a, b, RISERS[i][1]]);
export const LAWN_RISE = (STEPS.top - STEPS.foot) / STEPS.n;

// The handrail and walking strips share the same grade through the bend.
const CURVE = Array.from({ length: 7 }, (_, i) => {
  const t = i / 6;
  return [...stepAt(t), STEPS.top + (STEPS.foot - STEPS.top) * t];
});
export const HANDRAILS = [
  CURVE,
  ...FLIGHTS.map((s, i) => [[...east(s - .2, 0), LEVELS[i]], [...east(s + RUN + .2, 0), LEVELS[i + 1]]])
];

export const PLAZA_RING = [[-27.4, 2.3], [-33.4, 2.3], [-33.6, 3.2], [-45.6, 3.2], [-45.6, .4], [-61, -2.3], [-61, -4.6],
  [-48.6, -4.2], [-47.3, -5.6], [-48.2, -7.2], [-48.8, -8.4], [-49.6, -9.8], [-51.7, -11.6], [-53, -14.2], [-54.6, -18], [-43, -9.2],
  ...RISERS[0],
  [-39, -7.9], [-36, -7.6], [-34.6, -6.6], [-33.6, -4.6], [-33.2, -2.3], [-27.4, -2.3]];
export const LANDING_RING = [[25.6, HALF], east(0, -WIDE), east(0, WIDE), [29.9, 1.9], [31.45, 1.9], [31.45, -1.9],
  [29.9, -1.9], west(0, WIDE), west(0, -WIDE), [25.6, -HALF]];

const quad = (f, a, b) => [f(a, -WIDE), f(b, -WIDE), f(b, WIDE), f(a, WIDE)];
export const EAST_STEPS = FLIGHTS.map(s => quad(east, s, s + RUN));
// Level or evenly sloping floors: outline, height at its start and end, and
// the middle of both ends for the walking strips.
export const FLOORS = [
  { ring: [[ENDS[1], HALF], [ENDS[1], -HALF], [-27.4, -HALF], [-27.4, HALF]], y: [DECK, DECK], line: [[ENDS[1], 0], [-27.4, 0]], wide: 4.3 },
  { ring: PLAZA_RING, y: [PLAZA, PLAZA] },
  // the path north eases down to the lawn beside its wall
  { ring: [[-61, -4.6], [-61, -2.3], [-66.5, -3.2], [-66.5, -4.8]], y: [PLAZA, 26.47], line: [[-61, -3.45], [-66.5, -4]], wide: 1.9 },
  { ring: LANDING_RING, y: [26.66, 26.66] },
  ...[[0, RAMP.fall, 26.66, RAMP.foot], [RAMP.fall, RAMP.end, RAMP.foot, RAMP.foot]]
    .map(([a, b, h, k]) => ({ ring: quad(west, a, b), y: [h, k], line: [west(a, 0), west(b, 0)], wide: 3.2 })),
  ...LEVELS.slice(0, 4).map((h, i) => {
    const a = i ? FLIGHTS[i - 1] + RUN : 0, b = FLIGHTS[i];
    return { ring: quad(east, a, b), y: [h, h], line: [east(a, 0), east(b, 0)], wide: 3.2 };
  }),
  // the walk at the foot of the east steps
  { ring: [east(FOOT, -1.6), east(FOOT + 3.4, -1.6), east(FOOT + 3.4, 1.6), east(FOOT, 1.6)], y: [LEVELS[4], LEVELS[4]], line: [east(FOOT, 0), east(FOOT + 3.4, 0)], wide: 3.2 }
];

// Brick walls with stone caps, as plan points with the height of the top.
export const WALLS = [
  ...[-1, 1].map(s => [[-27.4, s * 2.3, RAIL], [-33.2, s * 2.3, RAIL]]),
  [[-33.2, 2.3, RAIL], [-33.6, 3.2, RAIL]],
  [[-45.6, 3.2, 27.9], [-45.6, .4, 27.9], [-61, -2.25, 27.9], [-66, -3.05, 28.1], [-66, 5, 28.1]],
  [[-33.2, -2.3, RAIL], [-33.6, -4.6, RAIL], [-34.6, -6.6, RAIL], [-36, -7.6, RAIL], [-39, -7.9, RAIL], [...stepSide(0, 1.2), RAIL]],
  [[-54.4, -18, 27.8], [-43, -9.2, 27.8], [...stepSide(0, -1.2), 27.6]],
  [0, .25, .5, .75, 1].map(t => [...stepSide(t, -1.2), 27.6 - 3.5 * t]),
  ...[-1, 1].map(s => [[26.7, s * 2.6, 27.9], [...(s < 0 ? west : east)(0, -WALL), 27.9]]),
  [[...west(0, -WALL), 27.9], [...west(RAMP.fall, -WALL), 27.1], [...west(RAMP.end, -WALL), 27.1], [...west(RAMP.end, WALL), 27.1], [...west(RAMP.gate[1], WALL), 27.1]],
  [[...west(RAMP.gate[0], WALL), 27.1], [...west(RAMP.fall, WALL), 27.1], [...west(0, WALL), 27.9], [29.9, -1.9, 27.9]],
  [[...east(0, -WALL), 27.9], [...east(3.1, -WALL), 27.9], [...east(11.8, -WALL), 25.2]],
  [[29.9, 1.9, 27.9], [...east(0, WALL), 27.9], [...east(3.1, WALL), 27.9], [...east(11.8, WALL), 25.2]],
  [[29.9, -1.9, 28.1], [31.45, -1.9, 28.1], [31.45, 1.9, 28.1], [29.9, 1.9, 28.1]]
];

export const inside = (ring, u, v) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if (b > v !== d > v && u < (c - a) * (v - b) / (d - b) + a) odd = !odd;
  }
  return odd;
};
export function floorAt(u, v) {
  for (const { ring, y: [a, b], line } of FLOORS) if (inside(ring, u, v)) {
    if (a === b) return a;
    const [p, q] = line, du = q[0] - p[0], dv = q[1] - p[1];
    return a + (b - a) * Math.min(1, Math.max(0, ((u - p[0]) * du + (v - p[1]) * dv) / (du * du + dv * dv)));
  }
  for (let i = 0; i < EAST_STEPS.length; i++) if (inside(EAST_STEPS[i], u, v)) return (LEVELS[i] + LEVELS[i + 1]) / 2;
  for (let i = 0; i < treads.length; i++) if (inside(treads[i], u, v)) return STEPS.top - (i + 1) * LAWN_RISE;
}

// Keep the 4 m terrain below the treads. The grid mixes the walls and the
// upper plaza into the lawn at the foot of the curved flight.
const GROUND = [
  [-484, 352, 26.6], [-472, 352, 26.5], [-468, 352, 26.55], [-468, 356, 26.55], [-476, 356, 26.55],
  [-476, 364, 24.1], [-472, 364, 24.75], [-476, 368, 23.1], [-472, 368, 23.05],
  [-444, 428, 24.5], [-440, 428, 24.3], [-436, 428, 23.9], [-432, 428, 23.8], [-428, 428, 23.8]
];
export function eleventhLevels(W) {
  const near = [];
  for (let z = 330; z < 440; z += 2) for (let x = -490; x < -424; x += 2) near.push([x + 1, z + 1, W.groundAt(x + 1, z + 1)]);
  for (const [x, z, y] of GROUND) W.ground[(z + 1024) / 4 * 513 + (x + 1024) / 4] = y;
  const cell = (x, z) => ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
  const old = (x, z) => mappedLine.slice(1).some(([c, d], i) => {
    const [a, b] = mappedLine[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    return Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < 4.4;
  });
  for (const [x, z, was] of near) {
    const k = cell(x, z), now = W.groundAt(x, z), top = floorAt(...local(x, z));
    if (top) W.surf[k] = top;
    else if (old(x, z) && W.surf[k] < 25) W.surf[k] = now;
    else if (Math.abs(now - was) > .05 && Math.abs(W.surf[k] - was) < 1) W.surf[k] = now;
  }
  // The routing grid follows the street beneath a footbridge. Each cell
  // center lies on the diagonal between its NE and SW terrain vertices.
  for (const [x, z] of GROUND) for (const d of [-2, 2]) {
    const c = W.cell(x + d, z - d);
    if (W.cost0[c]) W.navH[c] = W.groundAt(x + d, z - d);
  }
}

// Decks and barriers for src/walk.js.
export function eleventhWalk(W) {
  const decks = [], fences = [], at = ([u, v], y) => { const [x, z] = point(u, v); return [x, y, z]; };
  const strip = (a, b, h, k, w) => decks.push([...at(a, h), ...at(b, k), w]);
  const fence = (a, b, foot, top) => fences.push([...point(...a), ...point(...b), foot, top - foot]);
  const ground = p => W.groundAt(...point(...p));
  for (const { ring, y, line, wide } of FLOORS) {
    if (line) { strip(...line, ...y, wide); continue; }
    // An uneven outline is cut into strips along the bridge.
    const us = ring.map(p => p[0]), lo = Math.min(...us), hi = Math.max(...us), n = Math.ceil((hi - lo) / 1.2);
    for (let i = 0; i < n; i++) {
      const a = lo + (hi - lo) * i / n, b = lo + (hi - lo) * (i + 1) / n, m = (a + b) / 2, cut = [];
      ring.forEach(([u, v], j) => { const [c, d] = ring[(j + 1) % ring.length]; if (u > m !== c > m) cut.push(v + (d - v) * (m - u) / (c - u)); });
      cut.sort((p, q) => p - q);
      for (let j = 0; j + 1 < cut.length; j += 2) strip([a, (cut[j] + cut[j + 1]) / 2], [b, (cut[j] + cut[j + 1]) / 2], ...y, cut[j + 1] - cut[j]);
    }
  }
  // The rectangular strips across each landing stop short of its oblique
  // edges. Carry the paving up to each flight and the head of the ramp.
  for (const arm of [east, west]) strip(arm(-.6, 0), arm(0, 0), 26.66, 26.66, 3.2);
  strip(stepAt(-.15), stepAt(.01), PLAZA, PLAZA, 2 * STEPS.half);
  FLIGHTS.forEach((s, i) => strip(east(s, 0), east(s + RUN, 0), LEVELS[i], LEVELS[i + 1], 3.2));
  // Overlap the strips at the outside of each bend without changing grade.
  for (let i = 1; i < CURVE.length; i++) {
    const a = CURVE[i - 1], b = CURVE[i];
    const at = t => a.map((v, j) => v + t * (b[j] - v));
    const p = i === 1 ? a : at(-.1), q = i === CURVE.length - 1 ? b : at(1.1);
    strip(p, q, p[2], q[2], 2 * STEPS.half);
  }
  for (const line of HANDRAILS) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    fence(a, b, Math.min(a[2], b[2]), Math.max(a[2], b[2]) + .92);
  }
  for (const line of WALLS) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3), p = t => a.map((v, k) => v + (b[k] - v) * t);
    for (let j = 0; j < n; j++) {
      const c = p(j / n), d = p((j + 1) / n);
      fence(c.slice(0, 2), d.slice(0, 2), Math.min(ground(c.slice(0, 2)), ground(d.slice(0, 2))) - .1, Math.max(c[2], d[2]));
    }
  }
  for (const s of [-1, 1]) {
    fence([-26, s * 2.2], [25.6, s * 2.2], DECK - .1, RAIL);
    for (const [list, half, shaft] of [[TOWERS, .95, 1], [PYLONS, .73, 0]]) for (const u of list) {
      const box = (h, foot, top) => {
        const c = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => [u + a, s * SIDE + b]);
        c.forEach((p, i) => fence(p, c[(i + 1) % 4], foot, top));
      };
      const g = ground([u, s * SIDE]) - .3;
      if (shaft) { box(half, g, 20.1); box(.73, 20.1, 29.4); } else box(half, g, 28.3);
    }
  }
  return [decks, fences];
}
