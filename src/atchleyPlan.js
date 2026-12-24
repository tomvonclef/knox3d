// Roof returns on tile 2584589NW are unclassified. This footprint is
// absent from the building polygons, so keep navigation and rendering
// on the same frame. +u faces Atchley, +v runs uphill to Carmichael.
export const yaw = .45;
const c = Math.cos(yaw), s = Math.sin(yaw);
export const site = (u, v) => [995 + c * u + s * v, 878 - s * u + c * v];
export const local = (x, z) => [c * (x - 995) - s * (z - 878), s * (x - 995) + c * (z - 878)];
export const outline = [[-11.91, -5.29], [-1.77, -5.29], [-1.77, 4.28],
  [-11.91, 4.28], [-14.58, 4.28], [-14.58, -.62], [-11.91, -.62]];

// Plane intersections at the eaves and at either end of the short ridge.
export const eaves = 28.48, peak = 32.51;
export const west = (eaves - 38.08) / .781, east = (27.44 - eaves) / .795;
export const north = (eaves - 32.885) / .768, south = (32.14 - eaves) / .766;
export const ridge = [(peak - 38.08) / .781, (27.44 - peak) / .795, (peak - 32.885) / .768];
export const dormers = [[0, 4.59, 30.73], [Math.PI / 2, 4.25, 30.81], [-Math.PI / 2, 4.14, 30.76]];
export const wings = [[1.19, -2.79, -5.2, 4.39, 28.318, -.298],
  [-14.96, -10.78, -.91, 4.58, 28.417, .273]];

export function roofAt(u, v) {
  let h = -Infinity;
  if (u >= west && u <= east && v >= north && v <= south) {
    h = Math.min(.781 * u + 38.08, 27.44 - .795 * u, .768 * v + 32.885, 32.14 - .766 * v);
    for (const [angle, length, height] of dormers) {
      const x = u + 6.78, z = v - ridge[2];
      const d = x * Math.cos(angle) - z * Math.sin(angle);
      const side = Math.abs(x * Math.sin(angle) + z * Math.cos(angle));
      if (d >= .39 && d <= length && side <= 1.482) {
        h = Math.max(h, height + .967 * Math.min(1 - side / 1.482, (length - d) / 1.47));
      }
    }
  }
  for (const [x, back, lo, hi, y, slope] of wings) {
    if ((u - x) * (u - back) > 0 || v < lo || v > hi) continue;
    const rise = x > 0 ? -slope * Math.min(x - u, v - lo, hi - v) : slope * (u - x);
    h = Math.max(h, y + rise);
  }
  if (Number.isFinite(h)) return h;
}

export function atchleyWalk() {
  return outline.map(([u, v], i) => [...site(u, v), ...site(...outline[(i + 1) % outline.length]), 23, 5.5]);
}

export function atchleySurface(W) {
  for (let z = 865; z <= 895; z += 2) for (let x = 973; x <= 1005; x += 2) {
    const [u, v] = local(x, z), y = roofAt(u, v);
    if (y === undefined) continue;
    const i = ((x + 1024) >> 1) + ((z + 1024) >> 1) * 1024;
    W.surf[i] = Math.max(W.surf[i], y);
  }
  for (let z = 866; z <= 894; z += 4) for (let x = 974; x <= 1006; x += 4) {
    const [u, v] = local(x, z);
    if (v > -5.29 && v < 4.28 && u < -1.77 && u > (v > -.62 ? -14.58 : -11.91)) W.cost0[W.cell(x, z)] = 0;
  }
}
