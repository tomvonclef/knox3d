// Central at the tracks: surveyed walls and measured places in frame A of
// depotPlan.js. The map outlines here stand 0.9 to 2.3 m too close to the
// tracks, so the 2016 laser survey sets the walls. The rest is read off the
// owner's December 28, 2026 photographs IMG_8369 to 8375 and 8409, whose
// cameras were solved together (references/old-city/west-depot.md).
import { cornerPoint as A, toCorner } from './depotPlan.js';
export { CENTER, EAST_CURB, WEST_CURB } from './depotPlan.js';

// The Melting Pot building. Its front runs from the corner by the tracks
// along Central, and its long side along the drive.
export const NORTH_CORNER = [-27.55, 75.75], FRONT_LENGTH = 32.85, SIDE_LENGTH = 25.4;
const unit = (a, b) => { const l = Math.hypot(a, b); return [a / l, b / l]; }, along = unit(-.4076, 1), side = unit(-1, .1011);
// u meters south along the front, o meters out from it.
export const front = (u, o = 0) => A(NORTH_CORNER[0] + along[0] * u + along[1] * o, NORTH_CORNER[1] + along[1] * u - along[0] * o);
// v meters west along the wall toward the tracks, o meters out from it.
export const drive = (v, o = 0) => A(NORTH_CORNER[0] + side[0] * v - side[1] * o, NORTH_CORNER[1] + side[1] * v + side[0] * o);
// The Coca-Cola building across the street: its corner, its wall toward the
// tracks and its front.
export const COKE_CORNER = [-26.1, 105.95], COKE_SIDE = 12.2, COKE_FRONT = 12.4;
const store = unit(-.4, 1);
// u meters east along the wall toward the tracks, o meters out from it.
export const cokeWall = (u, o = 0) => A(COKE_CORNER[0] + u, COKE_CORNER[1] - .0327 * u - o);
// u meters south along the front, o meters out from it.
export const cokeFront = (u, o = 0) => A(COKE_CORNER[0] + store[0] * u - store[1] * o, COKE_CORNER[1] + store[1] * u + store[0] * o);
// The yard in front of it steps back with the street. Each stub of brick wall
// is [t of its north face, s of its east and west ends, top of its cap]. The
// laser survey has every one of them.
export const YARD_WALL = { t: 80.35, east: -8.62, west: -15.12, top: 27.38 };
export const STUBS = [[82.3, -15.93, -16.78, 27.13], [86.2, -17.3, -18.12, 26.97], [90.4, -19.02, -19.78, 26.76], [94.75, -20.65, -21.42, 26.62], [99.5, -22.42, -23.38, 26.52]];
// The last piece, square to the others, meets the building.
export const PLAQUE = { s: -24.9, north: 103.55, east: -22.65, top: 26.42 };
// Inner edge of the sidewalk along the yard, in s at t.
export const WALK_EDGE = t => -18.11 - .385 * (t - 84.86);

// Map parts that are drawn whole in meltingPot.js and cokeBuilding.js.
const DRAWN = [995, 592];
export const tracksPart = ([[ring], , , , seed]) => DRAWN.includes(seed) && inBlock(ring);
const inBlock = ring => { const [s, t] = toCorner(ring[0] / 10, ring[1] / 10); return s > -75 && s < 20 && t > 70 && t < 130; };
// Walls toward the tracks that the map has too far north: the building with
// the mural, and the two tall ones behind the Melting Pot. Points on that
// side move onto the surveyed line. The other sides stay.
const LINES = { 535: () => 78.36, 877: () => 79.2, 934: s => 80.15 - (s + 62.6) * .29 };
export function surveyWalls(parts) {
  for (const p of parts) {
    const line = LINES[p[4]], ring = p[0]?.[0]; if (!line || !ring?.length || !inBlock(ring)) continue;
    for (let i = 0; i < ring.length; i += 2) { const [s, t] = toCorner(ring[i] / 10, ring[i + 1] / 10); if (t < 82) { const [x, z] = A(s, line(s)); ring[i] = Math.round(x * 10); ring[i + 1] = Math.round(z * 10); } }
  }
}

// Feet of the gray pole and the steel one, both with transformers.
export const POLES = { gray: [-16.65, 78.9], steel: [-24.15, 97.8] };
// The white post nearer to Jackson is in jacksonCourt.js.
export const LAMPS = [[-27.38, 79.34], [-31.36, 89.31], [-25.4, 99.95], [-29.2, 110.25]], HYDRANT = [-29.04, 83.56], POSTS = [[-24.45, 93.5], [-26.4, 97.1]], FENCE = { t: 70.2, from: -32.7, step: 2.3, count: 27 };
