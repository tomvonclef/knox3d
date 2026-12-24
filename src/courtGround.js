// Hall of Fame Drive courts, fitted to bright ground returns on the two
// 2016 USGS tiles. Local z follows the sidelines, x runs toward the road.
export const centres = [[542.877, -491.883], [525.179, -482.914]];
export const yaw = Math.atan2(.42382185, .90574557);

// The 4 m terrain grid blends the uphill bank into the courts. Cap the
// high nodes at the surveyed crossfall, retaining the difference in grade
// between courts. Include a partial cell beyond each end for interpolation.
export function lowerCourtGround(W) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const [east, west] = centres;
  for (let z = -520; z <= -452; z += 4) for (let x = 500; x <= 568; x += 4) {
    const u = (x - east[0]) * s + (z - east[1]) * c;
    const v = (x - east[0]) * c - (z - east[1]) * s;
    if (u < -19 || u > 17.8 || v < -32.7 || v > 12.65) continue;
    const a = (x - west[0]) * s + (z - west[1]) * c;
    const b = (x - west[0]) * c - (z - west[1]) * s;
    const y = v > -10 ? 24.39 - .0013 * u + .0146 * v : 24.166 - .0059 * a + .0105 * b;
    const k = (z + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[k] = Math.min(W.ground[k], y + .03);
  }
}
