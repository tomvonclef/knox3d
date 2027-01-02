import { arrowShape } from './arrows.js';
import { PAINT } from './crossings.js';

// The two original points on Gay describe one diagonal walk, not two
// perpendicular ones. Keep both records for the junction and paint once.
export const gayWalk = (x, z) => (x === 611.5 && z === 731.5) || (x === 615.3 && z === 727.8);

// The painted lanes south of the abutment run straighter than the
// mapped axis. Leave the deck, its 7 m runout and the stop line clear.
export const southApproach = r => r.name === 'South Gay Street' && r.p[0][0] === 592.4 && !r.br;

export function southApproachPaint(bar, vert, height) {
  const point = (u, v) => [597.96 + .35036*u - .93662*v, 694.10 + .93662*u + .35036*v];
  for (const v of [-.14, .14]) bar(...point(0,v), ...point(36.78,v), .12, null, PAINT.yellow);
  bar(...point(0,2.84), ...point(37.09,2.84), .13, null);

  // Two arrows near the bridge and the visible through arrow closer
  // to Sevier. The roof hides the rest of the right lane in the aerial.
  for (const [u, v, shape] of [[1.54,4.18,'R'], [1.55,1.43,'T'], [24.1,1.43,'T']]) {
    for (const tri of arrowShape(shape)) for (const [a, b] of tri) {
      const [x, z] = point(u + a, v + b);
      vert(x, height(x,z) + .055, z, [0,0,.5,-1], [0,0,0,0]);
    }
  }
}

// First and last bar centers, stripe count and width. The Council
// crossing ends at the modeled curb. See references/stripes/riverfront.md.
const arms = [
  [607.13, 735.94, 617.06, 727.38, 23, .38],
  [619.31, 728.63, 625.56, 740.13, 23, .38],
  [627.56, 751.69, 621.5, 760.38, 19, .38],
  [605.56, 745.94, 612.44, 760.31, 14, .59]
];

export function sevierJunction(bar, vert, height) {
  for (const [x, z, u, v, count, width] of arms) {
    const scale = 1.46 / Math.hypot(u - x, v - z);
    const dx = (v - z) * scale, dz = (x - u) * scale;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), a = x + t * (u - x), b = z + t * (v - z);
      bar(a - dx, b - dz, a + dx, b + dz, width, null);
    }
  }
  bar(605.69, 731.56, 611.06, 728.94, .55, null);
  bar(624.06, 729.13, 628.63, 738.44, .55, null);

  // Green cycle lane on Council Place. Share the edges through the bend.
  const path = [[628, 734.81], [634, 730.94], [638.81, 727.25], [645.81, 720.81]];
  let prev;
  for (const [i, [x, z]] of path.entries()) {
    const [a, b] = path[Math.max(0, i - 1)], [u, v] = path[Math.min(i + 1, path.length - 1)];
    const scale = .7 / Math.hypot(u - a, v - b);
    const next = [-1, 1].map(t => [x - t * (v - b) * scale, z + t * (u - a) * scale]);
    if (prev) {
      const n = Math.ceil(Math.hypot(x - a, z - b));
      for (let j = 0; j < n; j++) for (const k of [0, 1, 3, 0, 3, 2]) {
        const side = k & 1, t = (j + (k >> 1)) / n;
        const [X, Z] = prev[side].map((p, m) => p + t * (next[side][m] - p));
        vert(X, height(X, Z) + .055, Z, [0, 0, 0, -PAINT.plain], [0, 0, 0, 0], [.18, .45, .2, 1]);
      }
    }
    prev = next;
  }
}
