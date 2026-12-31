// The raised lawn beside the City County Building. The top of the retaining
// wall stays level as the slope drops toward the river. Its two runs and
// their common height are from the 2016 point cloud, the joints from 2025.
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { roofColor } from './roofColor.js';

const line = [[213.86, 209.94], [251.45, 240.39], [276.79, 228.04]];
const crest = 31.59, foot = 26.9;

export function courtyardWalk() {
  return line.slice(1).map((b, i) => [...line[i], ...b, foot, crest - foot]);
}

export function courtyard(W, add) {
  const G = new Geo(), random = rng(215);
  const spans = courtyardWalk();
  const normals = spans.map(([x, z, u, v]) => {
    const length = Math.hypot(u - x, v - z);
    return [(z - v) / length, (u - x) / length];
  });
  // Both sections meet on the same mitre, including the face and coping.
  const [[a, b], [c, d]] = normals, divisor = 1 + a * c + b * d;
  const offsets = [normals[0], [(a + c) / divisor, (b + d) / divisor], normals[1]];
  for (let j = 0; j < spans.length; j++) {
    const [x, z, u, v] = spans[j], panels = Math.round(Math.hypot(u - x, v - z) / 3.05);
    const edge = (i, y, r) => [line[i][0] + r * offsets[i][0], y, line[i][1] + r * offsets[i][1]];
    const face = (f, y, r) => {
      const p = edge(j, y, r), q = edge(j + 1, y, r);
      return [p[0] + f * (q[0] - p[0]), y, p[2] + f * (q[2] - p[2])];
    };
    const panel = (i, k, lo, hi, r) => G.quad(face(i, lo, r), face(k, lo, r), face(k, hi, r), face(i, hi, r));
    G.set('#958e84', .9);
    panel(0, 1, foot, crest, -.17);
    panel(0, 1, foot, crest, .16);
    G.quad(edge(j, crest, .19), edge(j + 1, crest, .19), edge(j + 1, crest, -.17), edge(j, crest, -.17));
    const end = j ? j + 1 : j;
    G.quad(edge(end, foot, -.17), edge(end, foot, .19), edge(end, crest, .19), edge(end, crest, -.17));
    for (let i = 0; i < panels; i++) {
      const f = i / panels, g = (i + 1) / panels;
      const base = W.groundAt(x + (u - x) * f, z + (v - z) * f);
      G.set(shade('#bcb5a8', .95 + .09 * random()), .93, 0, 0, 15);
      panel(f, g - .008 / panels, foot, crest, .19);
      G.set('#938a80');
      for (let y = crest - 1.22; y > base - 1; y -= 1.22) panel(f, g, y, y + .023, .212);
    }
  }
  const m = add(G, 0, 0, 0);
  m.name = 'city_county_building_lawn'; m.material = lit();
}

// Curved west end of the City County Building lobby. The two generic
// outlines end in chords at this wing. The arc and the sill are surveyed,
// the soffit and the panel spacing fitted to the two April 2025 views.
export function cityCountyArc(W, add) {
  const G = new Geo(), random = rng(318);
  const panels = 16, glass = 24.99, outside = 25.72, eave = 34.1, top = 40.15;
  const angle = i => (-65.15 + 87.45 * i / panels) * Math.PI / 180;
  function point(i, y, r) {
    // The final half bay flares to meet the south jamb on the existing wing.
    r += Math.max(0, i - panels + .5) * 1.15;
    return [-r * Math.cos(angle(i)), y, r * Math.sin(angle(i))];
  }
  const wall = (i, j, lo, hi, r) => G.quad(point(i, lo, r), point(j, lo, r), point(j, hi, r), point(i, hi, r));
  const ring = (i, y, r, s) => G.quad(point(i, y, r), point(i + 1, y, r), point(i + 1, y, s), point(i, y, s));
  const roofMid = [-17.11, 39.9, -6.1];
  const concrete = '#c2bdaf', bronze = '#453629';
  for (let i = 0; i < panels; i++) {
    // Four narrow bronze-framed panes in each bay, with drawn blinds.
    G.set('#aea99c', .91);
    wall(i, i + 1, 28, 31.08, outside);
    ring(i, 31.08, outside, glass);
    if (i === panels - 1) {
      wall(i + .5, i + 1, 31.08, eave, outside);
      G.quad(point(i + .5, 31.08, glass), point(i + .5, 31.08, outside),
        point(i + .5, eave, outside), point(i + .5, eave, glass));
    }
    G.set(bronze, .4, .38);
    wall(i, i + 1, 31.08, eave, glass);
    for (let k = 0; k < 4; k++) {
      const j = i + k / 4;
      G.set(shade(random() < .85 ? '#695f48' : '#383830', .77 + .32 * random()), .4, .24, -.035);
      wall(j + .014, j + .234, 31.19, 33.03, glass + .04);
      G.set('#39342f', .18, .52);
      wall(j + .014, j + .234, 33.11, 34, glass + .04);
    }
    G.set('#504c46');
    ring(i, eave, glass, outside);
    G.set(shade(concrete, .96 + .07 * random()), .87, 0, 0, 15);
    wall(i, i + 1, eave, top, outside);
    G.set('#91897d');
    wall(i, i + .015, eave, top, outside + .03);
    G.set('#d5cdbc');
    wall(i, i + 1, top - .11, top, outside + .065);
    // A narrow coping stands above the flat roof. Close the segment
    // against the middle of the chord on the existing roof.
    G.set('#999687');
    ring(i, top, outside + .065, outside - .26);
    wall(i, i + 1, 39.9, top, outside - .26);
    G.set(roofColor(W, 45), .9).tri(point(i, 39.9, outside - .26), point(i + 1, 39.9, outside - .26), roofMid);
  }
  G.tri(point(0, 39.9, 23.3), point(0, 39.9, outside - .26), roofMid);
  G.tri(point(panels, 39.9, outside - .26), point(panels, 39.9, 23.3), roofMid);
  for (const i of [0, panels]) {
    G.set(concrete, .88, 0, 0, 15);
    G.quad(point(i, 28, 23.3), point(i, 28, outside), point(i, top, outside), point(i, top, 23.3));
  }
  const m = add(G, 300.51, 0, 217.6);
  m.name = 'city_county_building_lobby'; m.material = lit();
}

// City County Building. The 2016 cloud resolves the cantilevered crown,
// sunken roof, service penthouse and the lower terrace on the river side.
// Mullions and spandrel heights are fitted to the three April 2025 views.
export function cityCountyTower(W, add) {
  const G = new Geo(), walls = [], random = rng(486);
  const length = 148.07, depth = 30.53, river = 52.9;
  const concrete = '#c4c2bc', metal = '#bab9b2';
  const rect = (a, b, c, d) => [[a, c], [a, d], [b, d], [b, c]];
  const around = (corners, fn) => corners.forEach((p, i) => face(G, p, corners[(i + 1) % corners.length], L => fn(L, i)));
  const slab = (a, b, c, d, lo, hi, col) => G.set(col, .88, 0, 0, 15)
    .box((a + b) / 2, (lo + hi) / 2, (c + d) / 2, b - a, hi - lo, d - c);
  // Only the top 2 cm take the roof's color, so the sides keep the wall's.
  const roofed = (a, b, c, d, lo, hi, wall, roof) => {
    slab(a, b, c, d, lo, hi - .02, wall);
    slab(a, b, c, d, hi - .02, hi, roof);
  };
  const strip = (l, r, bottom, top, z) => G.quad([l, bottom, z], [r, bottom, z], [r, top, z], [l, top, z]);
  function belt(L, lo, hi, col = concrete) {
    G.set(col, .87, 0, 0, 15).box(L / 2, (lo + hi) / 2, .07, L + .03, hi - lo, .39);
  }
  // Only the straight river elevations have a photographic bay count.
  // On the crown an outer half-light turns each corner. Reuse the old
  // shade sequence and draw extra panes separately to keep other faces stable.
  const extra = rng(4861);
  function riverGlass(L, lo, hi, tint, count, halfLeft = false, halfRight = false) {
    const pitch = L / (count - (halfLeft ? .5 : 0) - (halfRight ? .5 : 0));
    const joint = i => i === 0 ? 0 : i === count ? L : (i - (halfLeft ? .5 : 0)) * pitch;
    const oldCount = Math.round(L / 1.9);
    G.set(metal, .51, .29);
    strip(0, L, lo, hi, 0);
    for (let i = 0; i < count; i++) {
      const pick = i < oldCount ? random : extra;
      const a = joint(i), b = joint(i + 1);
      G.set(shade(tint, .82 + .32 * pick()), .14, .58, pick() < .13 ? -.17 : 0);
      strip(a, b, lo + .04, hi - .04, .074);
      if (i) G.set(metal, .47, .35).box(a, (lo + hi) / 2, .085, .09, hi - lo, .14);
    }
    G.set('#62645f', .4, .55);
    for (const y of [lo + .7, hi - .64]) G.box(L / 2, y, .094, L, .062, .086);
  }

  // Single surface for each pane. The surrounding metal is recessed,
  // with the two horizontal transoms proud of the glass.
  function panes(L, lo, hi, tint, count = Math.round(L / 1.9), transoms = true) {
    const pitch = L / count;
    G.set(transoms ? metal : '#393936', .51, .29);
    strip(0, L, lo, hi, 0);
    for (let i = 0; i < count; i++) {
      G.set(shade(tint, .82 + .32 * random()), .14, .58, random() < .13 ? -.17 : 0);
      strip(i * pitch + .054, (i + 1) * pitch - .054, lo + .04, hi - .04, .074);
    }
    G.set('#62645f', .4, .55);
    if (transoms) for (const y of [lo + .67, hi - .67]) strip(0, L, y, y + .062, .113);
  }
  // The lower offices have continuous brown spandrels behind the pale
  // piers. Windows on the downhill side extend two levels farther down.
  function offices(L, bottom, floors) {
    const bays = Math.round(L / 7.35), step = (floors.at(-1) - bottom) / floors.length;
    for (const y of floors) {
      G.set('#4d4541', .65, .16);
      strip(0, L, y - step, y, -.025);
      panes(L, y - step + .82, y - .89, '#3b3939', bays * 4, false);
      belt(L, y - .34, y + .18);
    }
    const top = floors.at(-1);
    G.set(concrete, .85, 0, 0, 15);
    for (let i = 0; i <= bays; i++) G.box(L * i / bays, (top + bottom) / 2, .31, .78, top - bottom, .86);
  }
  // Behind the concrete screen on Neyland Drive, the parking slabs end
  // three meters short of the screen. The survey gives 15 bays at 10.67 m.
  const west = -6.1, east = west + 15 * 10.67;
  const garage = [[west, 29.5], [-9.2, 30.4], [-10.27, 32.4], [-10.27, 63.9], [-9.18, 66.44],
    [west, 67.85], [east, 67.85], [157, 66.4], [158, 63.9], [158, 32], [156.8, 30.5], [east, 29.5]];
  G.set('#24252a', .88, 0, 0, 15).solidBox(walls, west, east, 7.8, 18.85, 30.4, 63.8);
  for (const y of [10.18, 13.18, 16.14, 19.07]) {
    G.set('#888683', .94);
    const at = j => [garage[j][0], y, Math.min(garage[j][1], 64.62)];
    for (let i = 0; i < garage.length; i++) G.tri([74, y, 49], at(i), at((i + 1) % garage.length));
    G.box(length / 2, y - .23, 64.36, 161, .42, .52);
  }
  around(garage, (L, i) => {
    if (i === 5) return;
    G.set('#a7a49f', .93, 0, 0, 15);
    strip(0, L, 8, 20.17, 0);
    if (L > 24 && i !== 11) {
      G.set('#383637', .85);
      for (const y of [10.3, 13.35, 16.36]) strip(1.2, L - 1.2, y, y + 1.36, .061);
    }
  });
  for (let i = 0; i <= 15; i++) {
    const u = west + 10.67 * i;
    slab(u - .86, u + .86, 63.3, 67.78, 8, 20.14, '#b4b0ab');
    if (i < 15) slab(u, u + 10.65, 67.48, 67.87, 12.49, 20.17, shade('#aaa8a3', .94 + random() * .09));
  }

  const main = rect(2.45, length - 2.45, 3.6, 29.7);
  G.set('#b6b2ab', .88, 0, 0, 15).solidBox(walls, 1.65, length - 1.65, 15, 31.45, 2.8, 30.1);
  for (let i = 0; i < 9; i++) {
    G.set('#504d49', .53, .42).box(1.61, 29.18, 4.6 + .94 * i, .11, 1.75, .87)
      .box(5.3 + .94 * i, 29.18, 2.76, .87, 1.75, .11);
  }
  around(main, (L, i) => {
    if (i !== 1) offices(L, 31.35, [35.2, 39.05, 42.9]);
    else panes(L, 35.1, 42.9, '#263136', 78, false);
    if (i === 1) riverGlass(L, 43.42, 46.87, '#354961', 92);
    else panes(L, 43.42, 46.87, '#354961');
  });
  slab(1.35, length - 1.35, 2.4, 30, 42.87, 43.53, concrete);
  slab(1.78, length - 1.78, 29.9, 50.65, 15.1, 22, '#a39f98');
  const base = rect(2.54, length - 2.54, 29.9, 50);
  around(base, (L, i) => { if (i !== 3) offices(L, 22, [26.5, 31]); });

  // Two-story glazed podium. The middle of the upper floor opens onto
  // an open terrace. Only the east room projects into it.
  slab(.3, length - .3, 28.8, river, 30.83, 31.51, concrete);
  around(rect(.52, length - .52, 29.2, river - .21), (L, i) => {
    if (i === 1) riverGlass(L, 31.4, 34.91, '#475d75', 96);
    else panes(L, 31.4, 34.91, '#475d75');
  });
  slab(.3, length - .3, 28.8, river, 34.79, 35.17, '#a7a59e');
  const westRoom = rect(.52, 63.35, 29, river - .2);
  roofed(.52, 63.35, 29, river - .2, 38.95, 39.22, '#8b8b88', roofColor(W, 45));
  // The east return reaches v=51.2 at its nose. The original wide
  // curve filled the court all the way back to the tower.
  const arc = Array.from({ length: 17 }, (_, i) => {
    const angle = Math.PI * i / 16;
    return [89.35 - 5.25 * Math.cos(angle), 46 + 5.2 * Math.sin(angle)];
  });
  const eastRoom = [[84.1, 29], ...arc, [95.1, 46], [95.1, 52.7],
    [length - .52, 52.7], [length - .52, 29]];
  roofed(84.1, 95.1, 29, 46, 38.95, 39.22, '#8b8b88', roofColor(W, 45));
  roofed(95.1, length - .52, 29, 52.7, 38.95, 39.22, '#8b8b88', roofColor(W, 45));
  for (let i = 1; i < arc.length; i++) {
    const [x, z] = arc[i - 1], [u, v] = arc[i];
    G.tri([89.35, 39.22, 46], [x, 39.22, z], [u, 39.22, v]);
    G.tri([89.35, 38.95, 46], [u, 38.95, v], [x, 38.95, z]);
  }
  for (const room of [westRoom, eastRoom]) around(room, (L, i) => {
    if (room === westRoom && i === 1) riverGlass(L, 35.12, 39, '#465c74', 41);
    else if (room === eastRoom && i === room.length - 3) riverGlass(L, 35.12, 39, '#465c74', 34);
    else panes(L, 35.12, 39, '#465c74', Math.max(1, Math.round(L / 1.9)));
    belt(L, 38.91, 40.33);
  });

  // Pale terrace paving with a planted border and indented side beds.
  slab(63.4, 84.05, 30, 52.55, 35.16, 35.2, '#898765');
  slab(66.1, 81.3, 30.1, 49.85, 35.19, 35.24, '#c4c1b9');
  for (const a of [63.7, 81.3]) for (const z of [32, 39, 46])
    slab(a, a + 2.4, z, z + 3.3, 35.18, 35.24, '#c4c1b9');
  // Surveyed top rail. Leave the view through the infill open.
  G.set('#858b89', .4, .48);
  for (const y of [35.32, 36.22]) G.box(79.225, y, 52.66, 31.75, .075, .09);
  for (let i = 0; i <= 20; i++) G.box(63.35 + 31.75 * i / 20, 35.7, 52.66, .05, 1.08, .06);

  // Three projecting floors, with matching side returns at the recess.
  const crown = [[0, 0], [0, depth], [63.4, depth], [63.4, 26.5], [84.1, 26.5], [84.1, depth],
    [length, depth], [length, 0]];
  slab(-.17, length + .17, -.2, depth + .2, 46.83, 47.58, concrete);
  around(crown, (L, i) => {
    const inset = i >= 2 && i <= 4;
    for (const y of [47.35, 51.32, 55.29]) {
      const tint = inset ? '#1f2839' : '#465e7b';
      if (i === 1 || i === 5) riverGlass(L, y + .21, y + 3.75, tint, 42, i === 1, i === 5);
      else if (i === 3) riverGlass(L, y + .21, y + 3.75, tint, 14, true, true);
      else panes(L, y + .21, y + 3.75, tint);
      if (y > 48) belt(L, y - .35, y + .34, inset ? '#908f8c' : concrete);
    }
  });
  roofed(-.12, length + .12, -.13, depth + .13, 58.98, 59.43, '#8a8d8e', roofColor(W, 162));
  around(rect(0, length, 0, depth), L => {
    belt(L, 58.98, 61.06);
    G.set('#9a9a96');
    const panels = Math.round(L / 3.8);
    for (let i = 1; i < panels; i++) strip(i * L / panels, i * L / panels + .031, 59, 61.06, .296);
  });

  // The central service floor sits well back from both parapets.
  roofed(21, 127, 6.5, 24, 59.4, 64.38, '#b5b3ab', roofColor(W, 162));
  around(rect(21, 127, 6.5, 24), L => {
    G.set('#63655f', .67, .29);
    strip(.3, L - .3, 60, 62.2, .05);
    G.set('#a6a69f');
    for (let x = 3; x < L - .3; x += 3) strip(x, x + .09, 60, 64.35, .09);
  });
  // The open service platform and two aerials are visible above the
  // north parapet. The platform and its rails return at 65.9 and 67.05.
  G.set('#cfd1cb', .48, .31).box(43.64, 65.83, 10, 13.44, .19, 5.54);
  for (const x of [37.1, 49.95]) for (const z of [7.55, 12.45]) G.box(x, 65.13, z, .2, 1.52, .19);
  around(rect(37.28, 49.99, 7.54, 12.46), L => {
    const bays = Math.round(L / 1.64);
    for (let i = 0; i < bays; i++) G.box(i * L / bays, 66.47, 0, .045, 1.16, .045);
    for (const y of [66.47, 67.04]) G.box(L / 2, y, 0, L, .05, .05);
  });
  G.box(59.4, 65.01, 11.4, 7.7, 1.32, 6.84);
  for (const [x, z, top] of [[55.3, 6.85, 67.1], [92.1, 9.84, 69.11]]) {
    G.cyl(x, (64.36 + top) / 2, z, .063, top - 64.36, 6).box(x, top - .46, z, .78, .07, .08);
  }
  podiumLetters(G);
  const m = add(G, 264.805, 0, 290.653, .425248);
  m.name = 'city_county_building_tower'; m.material = lit();
  m.userData.solidWalls = walls;
}

// Raised metal capitals on the east end of the podium's river parapet.
// Stroke paths on a 4 by 6 grid, with narrower advances for the I's.
function podiumLetters(G) {
  const strokes = {
    C: [[4,5, 3,6, 1,6, 0,5, 0,1, 1,0, 3,0, 4,1]],
    I: [[0,0, 0,6]],
    T: [[0,6, 4,6], [2,6, 2,0]],
    Y: [[0,6, 2,3, 4,6], [2,3, 2,0]],
    O: [[4,5, 3,6, 1,6, 0,5, 0,1, 1,0, 3,0, 4,1, 4,5]],
    U: [[0,6, 0,1, 1,0, 3,0, 4,1, 4,6]],
    N: [[0,0, 0,6, 4,0, 4,6]],
    B: [[0,0, 0,6, 3,6, 4,5, 4,4, 3,3, 0,3], [3,3, 4,2, 4,1, 3,0, 0,0]],
    L: [[0,6, 0,0, 4,0]],
    D: [[0,0, 0,6, 2.5,6, 4,4.5, 4,1.5, 2.5,0, 0,0]],
    G: [[4,5, 3,6, 1,6, 0,5, 0,1, 1,0, 3,0, 4,1, 4,3, 2,3]],
  };
  G.set('#53565a', .32, .6);
  let x = 134.8;
  for (const letter of 'CITY COUNTY BUILDING') {
    for (const path of strokes[letter] || []) for (let i = 2; i < path.length; i += 2) {
      const a = path[i - 2], b = path[i - 1], dx = path[i] - a, dy = path[i + 1] - b;
      G.box(x + .075 * (a + dx / 2), 39.55 + .075 * (b + dy / 2), 53.02,
        Math.hypot(dx, dy) * .075 + .045, .067, .13, 0, 0, Math.atan2(dy, dx));
    }
    x += letter === 'I' ? .18 : .462;
  }
}
