// What stands on the Farragut Hotel's roof, for the drawing (farragutRoof.js),
// the map (farragutLevels) and people on foot (farragutWalk). Everything is in
// the hotel's own frame, as in farragut.js: x runs east along Clinch from Gay
// and -z toward the courts. See references/gay-street.md for the sources.
const HALF = 1024, TURN = Math.atan2(.4075, .9132), c = Math.cos(TURN), s = Math.sin(TURN);
export const farragutPlace = (x, z) => [c * x + s * z + 271.2, c * z - s * x - 152.4];

export const DECK = 66.95, PARAPET = 68.05, SOFFIT = 70.9, ROOF = 71.25, PAVING = DECK + .06, COURT = 31;
// The roof goes round two open courts.
export const WEST = 2.76, EAST = 62.85, NORTH = -47, SOUTH = -25.4, BACK = -38.54;
export const wings = [[WEST, 17.88], [25.44, 40.36], [47.89, EAST]];
// The parapet stops at the lounge. Every run keeps the building on its left.
export const parapets = [[WEST, SOUTH, EAST, SOUTH], [EAST, SOUTH, EAST, NORTH], [EAST, NORTH, 47.89, NORTH],
  [47.89, NORTH, 47.89, BACK], [47.89, BACK, 40.5, BACK], [31, NORTH, 25.44, NORTH], [25.44, NORTH, 25.44, -38.7],
  [17.88, -38.7, 17.88, NORTH], [17.88, NORTH, WEST, NORTH], [WEST, NORTH, WEST, SOUTH]];
export const THICK = .3;

// Flat pieces, all as x0, x1, z0, z1.
export const terraces = [[3.3, 13, -38.5, -25.95], [13, 14.9, -33.25, -25.95], [41, 62.3, -38, -25.95], [48.45, 53.3, -46.45, -38], [53.3, 62.3, -42.5, -38]];
// The lounge's roof. Its south side overhangs the glass.
export const slabs = [[14.2, 39.8, -33.3, -26.4], [13, 39.8, -38.5, -33.3], [31.1, 40.3, -46.95, -38.5], [28.5, 31.1, -45.9, -38.5]];
export const glass = [[15, -28.4, 39.2, -28.4], [39.2, -28.4, 39.2, -36.7], [15, -33.3, 15, -28.4]];
export const bricks = [[39.2, -36.7, 39.2, -38.5], [39.2, -38.5, 40.26, -38.5], [40.26, -38.5, 40.26, -46.91], [40.26, -46.91, 31.14, -46.91],
  [31.14, -46.91, 31.14, -45.86], [31.14, -45.86, 28.54, -45.86], [28.54, -45.86, 28.54, -38.46], [28.54, -38.46, 13.04, -38.46],
  [13.04, -38.46, 13.04, -33.34], [13.04, -33.34, 15, -33.34]];
export const posts = [15, 21.1, 27.1, 33.2, 39.2].map(x => [x, -26.8]);

// Rooms: x0, x1, z0, z1, top.
export const heads = [[20.3, 25, -38.46, -33.8, 73.7], [31.3, 35.3, -38, -31.8, 72.8]];
export const rooms = [[53.4, 57.7, -46.96, -43, 70.65], [57.7, 60.7, -46, -42.6, 69.55]];
export const shafts = [[40.64, 42.4, -47.3, -44.3, 71.1], [42.4, 44, -47.28, -44.32, 72.1]];
// Plant and housings: middle x and z, width, depth.
export const fans = [33.4, -34.55, 2.9, 5.3], casing = [29.5, -36.5, 1.9, 5];
export const units = [[18.3, -35.8, 2.5, 2], [21.5, -30.9, 2.2, 1.5]];
export const ducts = [[27.5, -29.2, 21, 1.1], [17.55, -31.7, 1.1, 3.9], [24.1, -32.5, 9, .8]];
export const kiosk = [10.25, -35, 2.4, 3.9], housing = [42, -35.15, 5.5, 3.1];
export const tables = [[5, -28.3], [7, -27.5], [9.3, -27.5], [11.7, -27.5], [5.6, -43.8], [9.6, -43.8], [60.6, -39], [60.6, -35.6], [60.6, -32.2], [60.6, -28.8]];

const around = ([x, z, w, d]) => [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
// What people can stand on or under: x0, x1, z0, z1, height. The wings reach
// under the long south part, so that no rounding opens a slit between them.
const floors = [[WEST, EAST, BACK, SOUTH, DECK], ...wings.map(([a, b]) => [a, b, NORTH, BACK + .5, DECK]),
  ...terraces.map(t => [...t, PAVING]), ...slabs.map(t => [...t, ROOF])];
// What nobody can walk through: x0, x1, z0, z1, foot, top.
const solids = [
  ...heads.map(([a, b, n, m, top]) => [a, b, n, m, ROOF, top]), ...rooms.map(([a, b, n, m, top]) => [a, b, n, m, DECK, top]),
  ...shafts.map(([a, b, n, m, top]) => [a, b, n, m, COURT, top]),
  [...around(kiosk), DECK, 69.76], [...around(housing), DECK, 70.75],
  [...around(fans), heads[1][4], 74.25], [...around(casing), ROOF, 72.95], ...units.map(u => [...around(u), ROOF, 72.65]),
  ...ducts.map(d => [...around(d), ROOF, 72.2]),
];

// city.dat has the hotel's outline and four skewed rooms 4.5 m tall.
const SEED = 195;
export const farragutRoofRoom = part => part[4] === SEED && part[1] === 662;

// Gives the hotel's parts the outlines that are drawn and the surface the
// heights that are drawn. The survey's has the old rooms, and no lounge.
export function farragutLevels(W) {
  const ring = corners => corners.flatMap(([x, z]) => farragutPlace(x, z).map(v => Math.round(v * 10)));
  const box = ([a, b, n, m]) => ring([[a, m], [b, m], [b, n], [a, n]]);
  const hotel = W.city.parts.find(p => p[4] === SEED && p[2] === 667), old = W.city.parts.filter(farragutRoofRoom);
  if (!hotel || old.length !== 4) return;
  const [[, a], [b, d], [e]] = wings;
  hotel[0] = [ring([[WEST, SOUTH], [WEST, NORTH], [a, NORTH], [a, BACK], [b, BACK], [b, NORTH], [d, NORTH], [d, BACK], [e, BACK], [e, NORTH], [EAST, NORTH], [EAST, SOUTH]])];
  const lounge = ring([...[...glass.slice(0, 2), ...bricks].map(([x, z]) => [x, z]), [15, -33.34]]);
  [[box(rooms[0]), rooms[0][4]], [box(rooms[1]), rooms[1][4]], [box(around(housing)), 70.75], [lounge, ROOF]].forEach(([outline, top], i) => {
    old[i][0] = [outline];
    old[i][2] = Math.round(top * 10);
  });

  // A step that people could climb stays out of the 2 m grid. It would be an
  // invisible ledge round the thin ducts.
  const levels = [...floors, ...solids.filter(([, , , , lo, hi]) => hi - lo > 1.15).map(([a, b, n, m, , hi]) => [a, b, n, m, hi])];
  const [X, Z] = farragutPlace((WEST + EAST) / 2, (NORTH + SOUTH) / 2), middle = v => 2 * Math.floor(v / 2) + 1;
  for (let z = middle(Z - 36); z < Z + 36; z += 2) for (let x = middle(X - 36); x < X + 36; x += 2) {
    const dx = x - 271.2, dz = z + 152.4, u = c * dx - s * dz, v = s * dx + c * dz;
    if (u < WEST - 3 || u > EAST + 3 || v < NORTH - 3 || v > SOUTH + 3) continue;
    const k = (z + HALF - 1) / 2 * HALF + (x + HALF - 1) / 2;
    const top = Math.max(...levels.filter(([a, b, n, m]) => u >= a && u <= b && v >= n && v <= m).map(l => l[4]));
    if (top > 0) W.surf[k] = top;
    // Past the edge and in the courts, cells of the old outline still stand as high as the roof.
    else if (W.surf[k] > 66) W.surf[k] = W.groundAt(x, z);
  }
}

// The same for people: floors, and what stops them. The surface grid is too
// coarse for either. Under the lounge's overhang it has only the lounge's roof.
export function farragutWalk() {
  // Explorer adds .35 m to both ends of a deck.
  const deck = ([a, b, n, m, y]) => {
    const [x, z] = farragutPlace(a + .35, (n + m) / 2), [X, Z] = farragutPlace(b - .35, (n + m) / 2);
    return [x, y, z, X, y, Z, m - n];
  };
  const wall = (x, z, X, Z, lo, hi) => [...farragutPlace(x, z), ...farragutPlace(X, Z), lo, hi - lo];
  const box = (a, b, n, m, lo, hi) => [[a, m, b, m], [b, m, b, n], [b, n, a, n], [a, n, a, m]].map(w => wall(...w, lo, hi));
  return [
    [...floors, ...solids.map(([a, b, n, m, , hi]) => [a, b, n, m, hi])].map(deck),
    [
      // Both faces of the parapet. The outer one keeps whoever jumps across
      // a court out of the wing behind it.
      ...[THICK, 0].flatMap(d => parapets.map(([x, z, X, Z]) => {
        const l = Math.hypot(X - x, Z - z), nx = (Z - z) / l * d, nz = (x - X) / l * d;
        return wall(x + nx, z + nz, X + nx, Z + nz, DECK, PARAPET);
      })),
      ...[...glass, ...bricks].map(w => wall(...w, DECK, ROOF)),
      ...solids.flatMap(w => box(...w)),
      ...posts.map(([x, z]) => wall(x - .07, z, x + .07, z, DECK, SOFFIT)),
      ...tables.map(([x, z]) => wall(x - .25, z, x + .25, z, DECK, 69.5)),
    ],
  ];
}
