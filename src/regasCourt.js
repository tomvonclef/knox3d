// The second-floor courtyard of Regas Square, as the height and collision
// data need it. The map and the survey grid hold the building as one block
// up to its roof. This cuts the courtyard out of it. regas.js and
// regasPatio.js draw it.
const FT = .3048;
export const O = [-10.3, -901.4], D = [.78622, -.61795], EAST = -108.75, SOUTH = .75;

// From the drawings' feet to the map: see regas.js.
export const place = (u, d) => {
  const a = EAST + u * FT, b = SOUTH + d * FT;
  return [O[0] + D[0] * a + D[1] * b, O[1] + D[1] * a - D[0] * b];
};
export const height = y => 29.2 + (y - 100.45) * FT;
const plan = (x, z) => {
  const a = x - O[0], b = z - O[1];
  return [(D[0] * a + D[1] * b - EAST) / FT, (D[1] * a - D[0] * b - SOUTH) / FT];
};

// The paving, 2 cm above the floor in the drawings
export const PAVING = height(121.25) + .02;
// The walls step back behind the glass bays at the front. FRONT is the outer
// face below the glass guard, and LOT the mapped outline of the building.
const WEST = [119.4, 117.9], RIGHT = [236.2, 237.7], STEP = 9.2, BACK = 40, FRONT = -3.8, LOT = -2.5;
const across = (u, d) => { const k = +(d > STEP); return u > WEST[k] && u < RIGHT[k]; };

export function regasCourtLevels(W) {
  const part = W.city.parts[920], ring = part?.[0][0], [x0, z0] = place(178, 10);
  if (part?.[4] !== 9 || ring.length !== 36 || ring[0] !== -969) return () => undefined;
  const corner = ([u, d]) => place(u, d).map(v => Math.round(v * 10));
  const walls = [[RIGHT[0], STEP], [RIGHT[1], STEP], [RIGHT[1], BACK], [WEST[1], BACK], [WEST[1], STEP], [WEST[0], STEP]];
  // The mapped front runs from the 16th corner to the 17th.
  ring.splice(32, 0, ...[[RIGHT[0], LOT], ...walls, [WEST[0], LOT]].flatMap(corner));
  // The shops below it. Added last, so that every other part keeps its number.
  const podium = [[RIGHT[0], FRONT], ...walls, [WEST[0], FRONT]].flatMap(corner);
  W.city.parts.push([[podium], part[1], Math.round(PAVING * 10), [...part[3]], part[4], [...part[5]], 0]);

  // The 2 m grid can't follow the walls and the guard, which cross it at an
  // angle. Without exact edges, people would fall through the paving beside
  // the guard, or stand in the air outside it.
  const at = (x, z) => {
    if (Math.abs(x - x0) > 26 || Math.abs(z - z0) > 26) return;
    const [u, d] = plan(x, z);
    if (d > BACK || d < FRONT - 10 || !across(u, d)) return;
    return d >= FRONT ? PAVING : W.groundAt(x, z);
  };
  for (let z = Math.floor(z0) | 1, j = -28; j <= 28; j += 2) for (let x = Math.floor(x0) | 1, i = -28; i <= 28; i += 2) {
    const h = at(x + i, z + j);
    if (h !== undefined) W.surf[((z + j + 1024) >> 1) * 1024 + ((x + i + 1024) >> 1)] = h;
  }
  return at;
}
