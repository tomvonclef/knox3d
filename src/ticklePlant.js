// Local axes match the river-facing walls in tickle.js. The facade
// override sets the coping to 28.87, above the GIS roof level.
import { inside } from './campusPlan.js';

export const tickleFrame = [-214, 804.8, -Math.atan2(18.8, 44.5)];
const [x0, z0, angle] = tickleFrame, c = Math.cos(angle), s = Math.sin(angle);
const membrane = 28.22;
export const tickleParapet = 28.87 - membrane;

// Centers, extents and absolute top elevations in the rotated frame.
const units = [
  [-22.19, -42.17, 3.62, 2.1, 30.33],
  [-16.63, -38.96, 3.62, 2.1, 30.32],
  [-15.20, -29.93, 3.62, 2.1, 30.30],
  [-21.34, -24.16, 3.62, 2.1, 30.30]
];
const fittings = [
  [-28.91, -48.01, 3.01, 3.72, 31.04],
  [-33.03, -48.95, 5.23, 2.55, 29.76],
  [-22.10, -17.75, 2.25, 1.86, 31.05],
  [-31.20, -41.34, 1.26, .78, 29.64],
  [-27.48, -22.06, .39, .48, 30.91]
];
// White rectangles on the southern membrane have no appreciable rise.
const patches = [[-16.8, -6.8, 3.64, 4.75], [-8.15, -12.86, 5.1, 5.92]];

export function ticklePlant(g, put, base) {
  for (const [u, v, w, d, h] of units) g.roofUnit(() => {
    g.set('#a9a59b', .72, .18).box(u, (base + h - .13) / 2, v, w - .08, h - .13 - base, d - .08);
    g.set('#4f5058', .64, .16).box(u, h - .065, v, w, .13, d);
  });
  for (const [u, v, w, d, h] of fittings) {
    g.set('#aaa9a0', .75, .1).box(u, (base + h - .08) / 2, v, w - .05, h - .08 - base, d - .05);
    g.set('#ccccbe', .72, .14).box(u, h - .04, v, w, .08, d);
  }
  for (const [u, v, w, d] of patches) {
    g.set('#f3f2e9', .86).box(u, base + .01, v, w, .02, d);
  }
}

export function tickleLevels(W) {
  const part = W.city.parts.find(([[r], , h, , seed]) =>
    seed === 509 && h === 281 && r[0] === -2460 && r[1] === 7856);
  if (!part) return;
  const items = [...units, ...fittings];
  for (let x = -251; x <= -195; x += 2) for (let z = 729; z <= 805; z += 2) {
    const i = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    // Keep the stair roof, projecting walls and adjoining parts intact.
    if (Math.abs(W.surf[i] - 28.11) > .02 || !inside(part[0][0], x, z)) continue;
    const u = (x - x0) * c - (z - z0) * s, v = (x - x0) * s + (z - z0) * c;
    const covers = ([a, b, w, d]) => Math.abs(u - a) <= w / 2 && Math.abs(v - b) <= d / 2;
    const item = items.find(covers);
    if (item) W.surf[i] = item[4];
    // Restrict the membrane correction to the main field and south
    // shoulder, clear of the parapet, glazed bay and stair tower.
    else if (u < -.6 && v > -47.7 && v < -3.5 && u > (v < -11.1 ? -37.4 : -30)) {
      W.surf[i] = patches.some(covers) ? membrane + .02 : membrane;
    }
  }
}
