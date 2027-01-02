// Shared by the live renderer, the block exporter and Explorer's filler
// geometry. A roof crossing the map boundary belongs to one block.
import sites from './roofTiers.json' with { type: 'json' };
import { ballparkAnchor, ballparkPart, delaneyAnchor, SEEDS, yardleyAnchor } from './ballparkPlan.js';

export const g10Anchor = [-312, 947];
export const northGayAnchor = [-242, -1009];
export const conventionAnchor = [-181, 165];

export function roofTierAnchor(part) {
  const seed = part[4], style = part[3][0];
  // Covenant Health Park and its two neighbors cross the north edge
  if (ballparkPart(part)) return seed === SEEDS.delaney ? delaneyAnchor : seed === SEEDS.yardley ? yardleyAnchor : ballparkAnchor;
  if (seed === sites.g10.seed && style === 6) return g10Anchor;
  if (seed === sites.northGay.seed && style === 0) return northGayAnchor;
  if (seed === sites.convention.seed && style === 2) return conventionAnchor;
}

// The coarse garage/arena box is centred almost 171 m beyond the map,
// too far for the usual near-edge test. Check two points well inside the
// southern garage instead. Small adjacent buildings must still draw.
export function coversG10([x, z, angle, length, width]) {
  if (z < 1024 || length < 40) return false;
  const c = Math.cos(angle), s = Math.sin(angle);
  const inside = (u, v) => Math.abs((u - x) * c + (v - z) * s) < length / 2 &&
    Math.abs((v - z) * c - (u - x) * s) < width / 2;
  return inside(-359, 1071) && inside(-375, 1113);
}

// Model and walking collision share the positions of the canopy posts.
const { frame: [cx, cz, a], porches } = sites.convention;
const c = Math.cos(a), s = Math.sin(a);
export function porticoColumns(draw) {
  for (const [i, [x, u, z, v, top]] of porches.entries()) {
    const n = i ? 4 : 6;
    for (let j = 0; j <= n; j += 2) {
      const b = z + (v - z) * j / n + (j === 0 ? .38 : j === n ? -.38 : 0);
      for (const p of i ? [x + .66, u - .66] : [x + .65]) draw(p, b, top);
    }
  }
}

export function porticoRails() {
  const xy = (u, v) => [cx + u * c + v * s, cz - u * s + v * c], rails = [];
  porticoColumns((x, z, top) => rails.push([...xy(x - .23, z), ...xy(x + .23, z), 17, top - 17]));
  return rails;
}

export function underPortico(x, z, y) {
  if (x < -220 || x > -160 || z < 234 || z > 288) return false;
  const u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c;
  return porches.some(([w, e, n, b, top]) => u >= w && u <= e - .48 && v >= n && v <= b && y < top - .36);
}

// The older surface raster has a transverse cabinet here. Apply the
// measured fittings to existing packs as well as new city builds.
export function conventionFittingLevels(W) {
  for (const [u, v, width, depth, top] of sites.convention.westFittings) {
    const x = cx + u*c + v*s, z = cz - u*s + v*c;
    const r = Math.hypot(width, depth)/2;
    for (let a = 2*Math.ceil((x-r-1)/2)+1; a <= x+r; a += 2) {
      for (let b = 2*Math.ceil((z-r-1)/2)+1; b <= z+r; b += 2) {
        if (Math.abs((a-x)*c - (b-z)*s) <= width/2 && Math.abs((a-x)*s + (b-z)*c) <= depth/2)
          W.surf[(b+1023)/2*1024 + (a+1023)/2] = top;
      }
    }
  }
}

// The lounge storey on the Farragut Hotel is newer than the survey, so the
// surface still has its open deck. The corners are those of farragutRoof.js,
// in the hotel's frame (farragut.js).
export function farragutLoungeLevels(W) {
  const a = Math.atan2(.4075, .9132), cos = Math.cos(a), sin = Math.sin(a);
  for (let x = 271; x <= 317; x += 2) for (let z = -211; z <= -175; z += 2) {
    const dx = x - 271.2, dz = z + 152.4, u = cos * dx - sin * dz, v = sin * dx + cos * dz;
    const k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    if (u > 14.2 && u < 39.8 && v > -38.5 && v < -26.4 || u > 31.1 && u < 40.3 && v > -46.95 && v < -38.5)
      W.surf[k] = Math.max(W.surf[k], 71.25);
  }
}
