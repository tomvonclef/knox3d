// Two adjoining bays on the south side of West Jackson. Local u runs
// northeast along the street and v runs back from it. Keep all four
// rounded GIS corners exactly on the existing masonry walls.
const width = 29.86, depth = 18.12, ridge = 20.56, wall = 38.3;
const match = part => part[4] === 470 && part[0][0][0] === -1775 && part[0][0][1] === -5172;
function point(u, v, y) {
  const a = u / width, b = v / depth;
  return [-212.4 + (24.2 + .1 * b) * a + 10.6 * b, y, -514.4 - 17.5 * a + 14.7 * b];
}

// USGS 2016 returns. One pitched membrane, a raised party wall and
// a shallower pair of planes on either side of the eastern ridge.
const west = (u, v) => 38.506 - .0037 * u + .0608 * v;
const cap = (u, v) => 39.38 + .028 * v;
const east = (u, v) => 38.74 - .0396 * Math.abs(u - ridge) - .002 * v;
const level = (u, v) => u < 11.45 ? west(u, v) : u < 11.87 ? cap(u, v) : east(u, v);

// Pale rectangular rooflights in both NAIP frames, with dark paired
// openings on the west. Their exact profiles are estimates.
const lights = [
  [5.57, 7.65], [5.57, 11.58],
  [14.45, 4.2], [14.45, 10.05], [14.45, 15.39],
  [19.85, 10.05], [19.85, 15.39],
  [27.2, 4.2], [27.2, 10.05], [27.2, 15.39]
];
// Upper levels of the raised housings and vents.
const units = [
  [17.1, 11.76, 2.03, 1.51, 39.87], [24.88, 11.89, 1.4, 2.11, 39.86],
  [7.56, 15.63, 1.03, 2.24, 40.09], [2.97, 16.95, 1.1, 1.27, 40.73],
  [8.98, 17.31, 1.05, .99, 40.74], [10.36, 5.4, .45, .5, 40.31]
];

export function jacksonRoof(part, g) {
  if (!match(part)) return false;
  function panel(a, b, c, d, top, bottom, color, face, left = true, right = true, ends = bottom) {
    const corners = [[a, b], [a, d], [c, d], [c, b]];
    const ring = fn => corners.map(([u, v]) => point(u, v, fn(u, v)));
    const hi = ring(top), lo = ring(bottom), end = ends === bottom ? lo : ring(ends);
    g.set(color, .84).quad(...hi);
    g.set(face, .79);
    for (let i = 0; i < 4; i++) {
      if (i === 0 && !left || i === 2 && !right) continue;
      const j = (i + 1) % 4, foot = i % 2 ? end : lo;
      g.quad(foot[i], foot[j], hi[j], hi[i]);
    }
  }
  // Only the exposed strip of each step needs a vertical face.
  const base = () => wall, brick = '#af7355';
  panel(0, 0, 11.45, depth, west, base, '#ecece5', brick, true, false);
  panel(11.45, 0, 11.87, depth, cap, (u, v) => u < 11.6 ? west(u, v) : east(u, v),
    '#b9b7ae', '#837e76', true, true, base);
  panel(11.87, 0, ridge, depth, east, base, '#dcdfdf', brick, false, false);
  panel(ridge, 0, width, depth, east, base, '#dcdfdf', brick, false);
  for (const [u, v] of lights) {
    const w = u < 12 ? .68 : .51, d = u < 12 ? 1.43 : 1.28;
    const top = (x, z) => level(x, z) + .16;
    panel(u - w, v - d, u + w, v + d, top, level, u < 12 ? '#635c52' : '#a7b2b6', '#747973');
  }
  for (const [u, v, w, d, h] of units) {
    panel(u - w / 2, v - d / 2, u + w / 2, v + d / 2, () => h, level, '#8d887e', '#646560');
  }
  return true;
}

// Project just the roof footprint into the two-metre surface map.
export function jacksonRoofLevels(W) {
  if (!W.city.parts.some(match)) return;
  for (let z = -531; z <= -501; z += 2) for (let x = -211; x <= -179; x += 2) {
    const X = x + 212.4, Z = z + 514.4;
    let a = 0, b = 0;
    for (let i = 0; i < 3; i++) {
      a = (14.7 * X - 10.6 * Z) / (14.7 * (24.2 + .1 * b) + 10.6 * 17.5);
      b = (Z + 17.5 * a) / 14.7;
    }
    if (a < 0 || a > 1 || b < 0 || b > 1) continue;
    const u = width * a, v = depth * b;
    let top = level(u, v);
    for (const [p, q] of lights) {
      if (Math.abs(u - p) < (p < 12 ? .68 : .51) && Math.abs(v - q) < (p < 12 ? 1.43 : 1.28)) top += .16;
    }
    for (const [p, q, w, d, h] of units) if (Math.abs(u - p) < w / 2 && Math.abs(v - q) < d / 2) top = h;
    W.surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)] = top;
  }
}
