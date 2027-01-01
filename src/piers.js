// Where the plain piers under bridges may stand. Bridges that model their own
// piers don't use this.
import { clamp } from './common.js';
import { roadIndex } from './street.js';

// How far a foot keeps from the middle of a railroad track, in meters. A car
// is 3.2 m wide.
const TRACK = 2.2;
// A foot may graze a service road's edge.
const GRAZE = .1;

// The middle of a straight piece of a track or service road, and how far it
// reaches
function strips(W) {
  const list = [], add = (p, reach) => {
    for (let i = 0; i + 3 < p.length; i += 2) list.push([...p.slice(i, i + 4).map(v => v / 10), reach]);
  };
  for (const [p] of W.extra.rails) add(p, TRACK);
  for (const [p, width, kind, , bridge] of W.city.roads) if (kind >= 5 && !bridge) add(p, width / 20 - GRAZE);
  return list;
}

// Whether a point is clear of the streets, tracks and service roads on the
// ground. The road data has no footpaths.
export function freeGround(W) {
  const streets = roadIndex(W, road => !road[4]), lines = strips(W);
  return (x, z) => streets.edge(x, z) > 0 && !lines.some(([ax, az, bx, bz, reach]) => {
    const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1);
    return Math.hypot(x - ax - ex * t, z - az - ez * t) < reach;
  });
}

// Points of a pier's foot, as meters across the bridge and along it: two legs
// 1.4 m square, or the base of a tall pier's wall.
const around = [-1, 0, 1];
const legs = w => [-.6, .6].flatMap(v => around.flatMap(a => around.map(b => [w * v + .7 * a, .7 * b])));
const wall = w => Array.from({ length: 17 }, (_, k) => w * (k / 8 - 1)).flatMap(v => around.map(b => [v, 2.3 * b]));

// The point of the deck nearest to i, at most three along, where a pier has
// its whole foot on free ground. It stays at i when there is none. foot(j)
// gives the middle of a pier at j and whether it is a wall.
export function pierPoint({ side, w }, i, foot, free) {
  for (const step of [0, 1, -1, 2, -2, 3, -3]) {
    const at = foot(i + step);
    if (!at) continue;
    const { x, z, tall } = at, [sx, sz] = side[i + step];
    if ((tall ? wall : legs)(w).every(([v, u]) => free(x + sx * v - sz * u, z + sz * v + sx * u))) return i + step;
  }
  return i;
}
