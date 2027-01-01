// The roofs of the Andrew Johnson Building, for the height and collision
// data. The map has its base as one block at 40.1 m. The 2016 point cloud
// and the model agree on lower levels behind the tower: 30.3 m over the rear
// court, 36.7 m on the strip beside the tower and 39.4 m on the service wing.
// u runs east from the hotel entrance. v runs south, parallel to Gay.
export const CENTER = [440, 170.15], TURN = .426;
export const west = -13.94, recess = -8.69, east = 7.43, end = 19.4, notch = 8.73;
export const street = -18.16, balcony = -18.74, opening = 9.04;
export const strip = 11.91, back = 24.23, service = 8.98, courtEnd = -15.17;
const CHIMNEY = [7.22, 9.52, 5.04, 7.2, 95.6], PENTHOUSE = [-3.94, 7.55, -9.68, -2.32, 94.45];
const step = 2.78, crownSide = 12.87, crownBack = 9.71;   // the crown narrows at step
export const ATRIUM = { top: 39.9, drop: 7.62, out: 8.22 };   // its sloping glass

const c = Math.cos(TURN), s = Math.sin(TURN), BASE = 40.1;
export const place = (u, v) => [CENTER[0] + c * u + s * v, CENTER[1] - s * u + c * v];
const plan = (x, z) => [c * (x - CENTER[0]) - s * (z - CENTER[1]), s * (x - CENTER[0]) + c * (z - CENTER[1])];

// [from u, to u, from v, to v, height], the first that holds a place counts
const ROOFS = [
  CHIMNEY, PENTHOUSE, [recess, step, -crownSide, crownSide, 89.35], [step, east, -crownBack, crownBack, 89.35],
  [recess, east, -end, end, 81.38], [west, recess, -end, -notch, 81.38], [west, recess, notch, end, 81.38],
  [balcony, recess, -opening, opening, 40.36], [street, west, -end, end, 39.34],    // terraces over the entrance
  [east, back, service, end, 39.41], [east, strip, -end, service, 36.66], [strip, back, courtEnd, service, 30.27],
];

export function andrewJohnsonLevels(W) {
  const [base, tower, crown, penthouse] = [185, 186, 187, 188].map(i => W.city.parts[i]);
  if ([base, tower, crown, penthouse].some(p => p?.[4] !== 396) || base[2] !== 401 || base[0][0].length !== 42) return (x, z, top) => top;
  const ring = corners => corners.flatMap(([u, v]) => place(u, v).map(w => Math.round(w * 10)));
  const box = (a, b, v, w) => ring([[a, v], [b, v], [b, w], [a, w]]);
  // Keep the map's four parts in their places in the list. What is lower
  // than the base gets parts of its own, added last.
  base[0] = [ring([[street, -end], [east, -end], [east, service], [back, service], [back, end], [street, end]])];
  tower[0] = [ring([[west, -end], [east, -end], [east, end], [west, end], [west, notch], [recess, notch], [recess, -notch], [west, -notch]])];
  crown[0] = [ring([[recess, -crownSide], [step, -crownSide], [step, -crownBack], [east, -crownBack], [east, crownBack], [step, crownBack], [step, crownSide], [recess, crownSide]])];
  penthouse[0] = [box(...PENTHOUSE)];
  for (const [outline, top] of [[box(east, strip, -end, service), 36.66], [box(strip, back, courtEnd, service), 30.27],
    [box(west, east, -end - ATRIUM.out, -end), ATRIUM.top - ATRIUM.drop]])
    W.city.parts.push([[outline], base[1], Math.round(top * 10), [...base[3]], base[4], [...base[5]], 0]);
  return (x, z, top) => {
    if (Math.abs(x - CENTER[0]) > 36 || Math.abs(z - CENTER[1]) > 36) return top;
    const [u, v] = plan(x, z), roof = ROOFS.find(([a, b, n, m]) => u >= a && u <= b && v >= n && v <= m);
    if (roof) return roof[4];
    if (u > west && u < east && v < -end && v > -end - ATRIUM.out) return ATRIUM.top + ATRIUM.drop * (v + end) / ATRIUM.out;
    // Around it, the grid's cells on the edge are still as high as the base
    // or the tower.
    return u > -22 && u < 28 && v > -31 && v < 23 && [BASE, 82.1, 90.1].some(h => Math.abs(top - h) < .06) ? W.groundAt(x, z) : top;
  };
}

// Walls for people, which the parts can't give: the chimney stands on two
// roofs, and the sides of the sloping glass follow its slope in steps.
export function andrewJohnsonWalk() {
  const walls = [], wall = (a, b, lo, hi) => walls.push([...place(...a), ...place(...b), lo, hi - lo]);
  const [a, b, v, w, top] = CHIMNEY, corners = [[a, v], [b, v], [b, w], [a, w]], STEPS = 8;
  corners.forEach((p, i) => wall(p, corners[(i + 1) % 4], 36, top));
  for (const u of [west, east]) for (let i = 0; i < STEPS; i++)
    wall([u, -end - ATRIUM.out * i / STEPS], [u, -end - ATRIUM.out * (i + 1) / STEPS], 25, ATRIUM.top - ATRIUM.drop * i / STEPS);
  return walls;
}
