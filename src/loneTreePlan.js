// Lone Tree Pass, the two buildings on the 200 block of South Gay Street: where
// they stand, how high, and where people walk between them. loneTree.js draws it.
// u runs along Gay Street toward Vine Avenue, v runs across the block toward
// Gay. Outlines and floor levels are from the drawings of April 2022, set on the
// map by its curbs. See references/gay-street.md#200-block-lone-tree-pass.
export const ORIGIN = [55.207, -532.493], ANGLE = 23.626 * Math.PI / 180, TURN = ANGLE + Math.PI / 2;
const s = Math.sin(ANGLE), c = Math.cos(ANGLE);
export const point = (u, v) => [ORIGIN[0] - s * u + c * v, ORIGIN[1] - c * u - s * v];
export const plan = (x, z) => { const a = x - ORIGIN[0], b = z - ORIGIN[1]; return [-s * a - c * b, c * a - s * b]; };
export const anchor = [55, -532];
const SEEDS = { east: 721, tower: 664 }, TOPS = { east: 482, tower: 653 };
// The mapped parts that loneTree.js draws in full
export const loneTreePart = part => part[4] === SEEDS.east && part[2] === TOPS.east || part[4] === SEEDS.tower && part[2] === TOPS.tower;

// Floors, in meters above the river: feet in the drawings times .3048, less 247.72
export const COURT = 39.4, FLOORS = [43.97, 47.02, 50.32, 53.62, 56.92, 60.22], BEARING = 63.29, PARAPET = 65.29, OVERRUN = 67.1;
export const SECOND = 39.4, THIRD = 43.97, ROOF = 47.6, FASCIA = 48.4, SCREEN = 50;
// Outlines. The tower's ground floor steps in at both ends, behind columns.
export const T = { u0: -28.96, u1: 26.45, v0: -20.56, v1: -.95, summit: -23.8, lobby: -9.5, corner: -27.15, vine: 23.75, porch: -15.2 };
export const TOWER = [[T.u0, T.v0], [T.u1, T.v0], [T.u1, T.v1], [T.u0, T.v1]];
export const EAST = [[-20.22, 7.3], [19.24, 6.44], [27, 6.22], [27, 23.5], [-20.22, 24.45]];
export const EAVES = [[-21.9, 6.67], [27.76, 5.92], [27.73, 24.46], [-21.8, 25.39]];
// What lies between them
export const WELL = { u0: 23.7, u1: 26.7, top: 7.4, foot: 17, low: 17.4, room: 14.7 }; // the stair up from Gay and Vine
export const STEPS = { u0: -20.4, u1: -27, v0: .85, v1: 4.4 }; // up from Summit Hill Drive
export const RAMP = { v0: -.8, v1: .7, head: -17.6, turn: -27.1, out: -28.5, end: -9.4, mid: 38.62 };
export const ENTRY = { u: -26.9, zones: [[-13.9, -11.3], [-19.4, -16]] }; // steps up to the lobby and the corner shop
export const PATIO = { u0: -24.6, u1: -20.22, v0: 7.4, v1: 22.6, y: 35.3 };
export const SLAB = [[RAMP.head, T.v1], [26.3, T.v1], [26.3, 6.24], [-20.4, 7.3], [-20.4, .85], [RAMP.head, .85]];
const RISE = .168, TREAD = .3;

const within = (x, a, b) => x >= Math.min(a, b) && x <= Math.max(a, b);
const flights = new WeakMap();
// Each flight runs from a floor to the ground that the map has at its foot.
export function stairs(W) {
  if (flights.has(W)) return flights.get(W);
  const ground = (u, v) => W.groundAt(...point(u, v)), out = {};
  const flight = (floor, foot, run) => { const n = Math.max(2, Math.round((floor - foot) / RISE)); return { n, foot, floor, rise: (floor - foot) / n, tread: run ? run / (n - 1) : TREAD }; };
  out.well = flight(COURT, ground(28.2, WELL.foot), WELL.foot - WELL.top - .1);
  out.steps = flight(COURT, ground(STEPS.u1 - .6, 2.6), STEPS.u0 - STEPS.u1 - 1.6);
  out.entry = ENTRY.zones.map(([a, b]) => flight(COURT, ground(-29.4, (a + b) / 2)));
  out.ramp = ground(RAMP.out - .7, RAMP.end + .3);
  flights.set(W, out); return out;
}
// How high the steps are d meters below the top of a flight
export const tread = ({ n, rise, tread, floor }, d) => floor - rise * Math.min(n, Math.max(0, Math.floor(d / tread) + 1));
const half = f => Math.floor(f.n / 2);
export const LANDING = 1.6;
// The steps from Summit Hill Drive come in two flights with a landing between them
export function courtSteps(f, d) {
  const top = half(f) * f.tread;
  if (d < top) return tread(f, d);
  if (d < top + LANDING) return f.floor - f.rise * half(f);
  return tread(f, d - LANDING);
}

// Where feet go between the buildings. Nothing outside them.
export function loneTreeHeight(W, x, z) {
  if (x < 18 || x > 90 || z < -572 || z > -490) return;
  const [u, v] = plan(x, z), f = stairs(W);
  if (within(u, RAMP.out - .1, RAMP.turn) && within(v, RAMP.end, RAMP.v1)) return v > RAMP.v0 ? RAMP.mid : RAMP.mid + (f.ramp - RAMP.mid) * (RAMP.v0 - v) / (RAMP.v0 - RAMP.end);
  if (within(v, RAMP.v0, RAMP.v1) && within(u, RAMP.turn, RAMP.head)) return RAMP.mid + (COURT - RAMP.mid) * (u - RAMP.turn) / (RAMP.head - RAMP.turn);
  if (within(u, STEPS.u1, STEPS.u0) && within(v, STEPS.v0, STEPS.v1)) return courtSteps(f.steps, STEPS.u0 - u);
  if (within(u, WELL.u0, WELL.u1) && within(v, WELL.top, WELL.foot)) return tread(f.well, v - WELL.top);
  for (const [i, [a, b]] of ENTRY.zones.entries()) { const q = f.entry[i]; if (within(v, a, b) && u < ENTRY.u && u > ENTRY.u - (q.n - 1) * q.tread) return tread(q, ENTRY.u - u); }
  if (within(u, ENTRY.u, T.summit) && within(v, T.v0 + .6, T.lobby)) return COURT;
  if (within(u, T.vine, T.u1 - .3) && within(v, T.porch, T.v1)) return COURT;
  if (within(u, PATIO.u0, PATIO.u1) && within(v, PATIO.v0, PATIO.v1)) return PATIO.y;
  const south = 6.24 + (26.3 - u) * .0227;
  if (within(u, STEPS.u0, 26.3) && v >= T.v1 && v <= (u > WELL.u0 ? WELL.top : south)) return COURT;
}

// The survey of 2016 has the old lot's bank here. The alley behind is at 944 to
// 944.5 ft on the drawings, some 2 m lower than that bank. Corners of the ground
// that lie under the new floors go below them.
export function gradeLoneTree(W) {
  const alley = 40.5, LOW = 33;
  for (let x = 20; x <= 84; x += 4) for (let z = -564; z <= -496; z += 4) {
    const k = (z + 1024) / 4 * 513 + (x + 1024) / 4, [u, v] = plan(x, z);
    if (!within(u, T.u0 - 2, T.u1 + 2)) continue;
    if (within(v, -34, T.v0)) W.ground[k] = Math.min(W.ground[k], alley);
    else if (within(v, T.v0, T.v1) && within(u, T.u0 + .5, T.u1)) W.ground[k] = Math.min(W.ground[k], u > 13.1 || u < -10.7 ? COURT - .6 : alley);
    else if (within(u, 10, 23.5) && within(v, 8, 18)) W.ground[k] = Math.min(W.ground[k], u > 23 ? 33.7 : LOW); // behind the corner stair
    else if (within(u, -26, PATIO.u1 + 2) && within(v, PATIO.v0 - 3, PATIO.v1)) W.ground[k] = Math.min(W.ground[k], PATIO.y - .9);
  }
}

// The baked maps have both buildings as plain blocks. Add what lies between
// them, and put the tower's roof below its parapet.
export function loneTreeLevels(W) {
  const mine = W.city.parts.filter(loneTreePart); if (mine.length !== 2) return;
  const inTower = (u, v) => within(u, T.u0, T.u1) && within(v, T.v0, T.v1);
  const inEast = (u, v) => within(u, EAST[0][0], EAST[2][0]) && within(v, 6.9, 23.9);
  for (let x = 17; x < 92; x += 2) for (let z = -571; z < -489; z += 2) {
    const [u, v] = plan(x, z), k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    if (inTower(u, v)) { if (within(u, -10.2, -19.7) && v < -15.4) W.surf[k] = OVERRUN; else if (within(u, T.u0 + 1, T.u1 - 1) && within(v, T.v0 + 1, T.v1 - 1)) W.surf[k] = 63.9; continue; }
    if (inEast(u, v)) { if (within(u, -7.5, 16) && within(v, 11.5, 19.5)) W.surf[k] = SCREEN; continue; }
    if (within(u, T.u0 - 4, T.u1 + 4) && within(v, -31, 30)) { const h = loneTreeHeight(W, x, z) ?? W.groundAt(x, z); if (Math.abs(W.surf[k] - h) < 3.5) W.surf[k] = h; }
  }
  for (let x = 18; x < 92; x += 4) for (let z = -570; z < -490; z += 4) {
    const [u, v] = plan(x, z), k = W.cell(x, z), h = loneTreeHeight(W, x, z);
    if (h !== undefined) { W.cost0[k] = 13; W.navH[k] = h; }
    else if (W.cost0[k] && within(u, T.u0 - 4, T.u1 + 4) && within(v, -31, 30)) W.navH[k] = W.groundAt(x, z);
  }
  flights.delete(W); // the street beds may still move the ground at the foot of a flight
}

export const STEEL = { u0: -14.4, v0: 5.55, v1: 6.65, run: .27, n: 27 };

// For src/walk.js: surfaces off the ground, and what stops a person
export function loneTreeWalk(W) {
  const f = stairs(W), decks = [], walls = [];
  const deck = (a, y, b, h, w) => { const [x, z] = point(...a), [p, q] = point(...b); decks.push([x, y, z, p, h, q, w]); };
  const wall = (a, b, y, h) => walls.push([...point(...a), ...point(...b), y, h]);
  const mid = (a, b) => (a + b) / 2, low = 33;
  deck([RAMP.head, 2.67], COURT, [26.3, 2.67], COURT, 7.2); deck([STEPS.u0, mid(.85, 6.9)], COURT, [RAMP.head, mid(.85, 6.9)], COURT, 6.05);
  const m = mid(RAMP.v0, RAMP.v1), o = mid(RAMP.out, RAMP.turn); deck([RAMP.head, m], COURT, [RAMP.turn, m], RAMP.mid, 1.5); deck([RAMP.turn, m], RAMP.mid, [RAMP.out, m], RAMP.mid, 1.5); deck([o, RAMP.v0], RAMP.mid, [o, RAMP.end], f.ramp, 1.4);
  const q = f.steps, top = half(q) * q.tread, sv = mid(STEPS.v0, STEPS.v1), wide = STEPS.v1 - STEPS.v0, hh = COURT - q.rise * half(q), end = top + LANDING + (q.n - 1 - half(q)) * q.tread;
  deck([STEPS.u0, sv], COURT, [STEPS.u0 - top, sv], hh, wide); deck([STEPS.u0 - top, sv], hh, [STEPS.u0 - top - LANDING, sv], hh, wide); deck([STEPS.u0 - top - LANDING, sv], hh, [STEPS.u0 - end, sv], q.foot, wide);
  const su = mid(WELL.u0, WELL.u1); deck([su, 6.2], COURT, [su, WELL.top], COURT, 3); deck([su, WELL.top], COURT, [su, WELL.foot], f.well.foot, 3);
  f.entry.forEach((e, i) => { const [a, b] = ENTRY.zones[i]; deck([ENTRY.u, mid(a, b)], COURT, [ENTRY.u - (e.n - 1) * e.tread, mid(a, b)], e.foot, b - a); });
  const ev = mid(T.v0 + .6, T.lobby); deck([ENTRY.u, ev], COURT, [T.summit, ev], COURT, T.lobby - T.v0 - .6);
  const pu = mid(T.vine, T.u1 - .3); deck([pu, T.porch], COURT, [pu, T.v1], COURT, 2.4);
  deck([mid(PATIO.u0, PATIO.u1), PATIO.v0], PATIO.y, [mid(PATIO.u0, PATIO.u1), PATIO.v1], PATIO.y, PATIO.u1 - PATIO.u0);
  // the steel stair to the third floor, its landing and its rails
  const e = STEEL.u0 - STEEL.run * (STEEL.n - 1), sm = mid(STEEL.v0, STEEL.v1), door = EAST[0][0];
  deck([STEEL.u0, sm], COURT, [e, sm], THIRD - .03, 1.1); deck([e - .75, STEEL.v0], THIRD - .03, [e - .75, 9.9], THIRD - .03, 1.5); deck([e, 8.65], THIRD - .03, [door, 8.65], THIRD - .03, 2.5);
  for (const [a, b] of [[[e, STEEL.v0], [e - 1.5, STEEL.v0]], [[e - 1.5, STEEL.v0], [e - 1.5, 9.9]], [[e - 1.5, 9.9], [door, 9.9]]]) wall(a, b, THIRD - .03, 1.07);
  // retaining walls and rails
  wall([26.3, T.porch], [26.3, 6.2], low, COURT + 1.1 - low); wall([WELL.u1 + .1, WELL.top], [WELL.u1 + .1, 16], low, COURT + 1.1 - low); wall([WELL.u0 - .1, 6.3], [WELL.u0 - .1, WELL.low], low, 9);
  wall([RAMP.out - .1, RAMP.end], [RAMP.out - .1, RAMP.v1 + .1], low, RAMP.mid + 1 - low); wall([RAMP.out - .1, RAMP.v1 + .1], [RAMP.head, RAMP.v1 + .1], low, COURT + 1 - low); wall([RAMP.turn, RAMP.v0], [RAMP.turn, RAMP.end], low, COURT + 1 - low);
  wall([STEPS.u0, STEPS.v1 + .1], [STEPS.u1, STEPS.v1 + .1], low, COURT + .5 - low); wall([STEPS.u0, STEPS.v1], [STEPS.u0, 7.2], low, COURT + 1.1 - low);
  for (const [a, b] of [[T.lobby, ENTRY.zones[0][1]], [ENTRY.zones[0][0], ENTRY.zones[1][1]], [ENTRY.zones[1][0], T.v0]]) wall([ENTRY.u, a], [ENTRY.u, b], low, COURT + 1 - low);
  wall([PATIO.u0, PATIO.v0], [PATIO.u0, 20.4], low, 5); wall([PATIO.u0, PATIO.v0], [PATIO.u1, PATIO.v0], low, 7);
  return [decks, walls];
}
