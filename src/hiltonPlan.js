// Church Avenue, local metres along and across the tower. Heights above the
// river. The tower and the lower roofs have different displacement in NAIP.
export const frame = [40.8, 14.4, .414];
const [cx, cz, a] = frame, c = Math.cos(a), s = Math.sin(a);
export const point = (u, v) => [cx + u * c + v * s, cz - u * s + v * c];
// Estimate the setback under the upper floors independently of their
// footprint. Pier and jamb distances run east from the west end wall.
export const entrance = { depth: 4.6, pier: 2.75, inset: 1.25, lining: .22, jamb: 15.72, head: 40.65 };
const west = -26.09, front = -8.72, rear = front + entrance.depth;
const left = west + entrance.pier, right = west + entrance.jamb;
// Split-level garage. The outer lanes fall under the Clinch deck as the
// adjacent lanes climb to it. Use the same break lines for the surface grid.
export const garage = {
  west: -39.9, east: 49.34, north: -70.59, south: -34.24,
  mouth: -58.55, edge: -52.25, landing: -45.65, low: 39.1,
  lanes: [[-39.9, -34.45, -28.15], [49.34, 44.72, 38.73]],
};
export function rampHeight(v, outer) {
  const { low, mouth, landing } = garage;
  return low + (outer ? -1.45 : 1.5) * (landing - v) / (landing - mouth);
}
function garageHeight(u, v) {
  if (u < -31.8 && v > (u < -34.6 ? -37.1 : -38.85)) return 43;
  if (u > 45.3 && v > -39.3) return 43;
  if (v <= garage.mouth) return 40.6;
  if (v >= garage.landing) return garage.low;
  for (const [outside, split, inside] of garage.lanes) {
    const dir = Math.sign(inside - outside);
    if ((u - inside) * dir < 0) return rampHeight(v, (u - split) * dir < 0);
  }
  return v < garage.edge ? 40.6 : garage.low;
}
const ring = points => points.flatMap(p => point(...p).map(n => Math.round(n * 10)));
const arc = Array.from({ length: 13 }, (_, i) => {
  const t = i * Math.PI / 24;
  return [-24.7 + 14.4 * Math.cos(t), -8.45 - 15.5 * Math.sin(t)];
});
// Follow the garage, return around the service yard, then meet the tower.
// Tuck the shared edges just inside the adjoining walls to avoid a seam.
const podium = ring([[-24.7, -34.2], [34.6, -34.2], [34.6, -22.3],
  [48.4, -22.3], [48.4, 1.15], [26.7, 1.15], [26.7, -.2],
  [24, -.2], [24, -8.45], ...arc]);
const returnWing = ring([[26.7, .95], [30, .95], [30, 8.2], [24.7, 8.2], [24.7, 5.3], [26.7, 5.3]]);
const room = ring([[-10.05, -7.1], [-1.48, -7.1], [-1.48, 1.25], [-10.05, 1.25]]);

function inside(r, x, z) {
  let hit = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const b = r[i + 1], d = r[j + 1];
    if ((b > z * 10) !== (d > z * 10) && x * 10 < r[i] + (r[j] - r[i]) * (z * 10 - b) / (d - b)) hit = !hit;
  }
  return hit;
}

// Correct the loaded map before facades, GIS and collisions consume it.
// Leave the original parts and elevations reproducible in the source bake.
export function hiltonLevels(W) {
  const parts = W.city.parts;
  const find = (seed, top) => parts.find(p => p[4] === seed && p[2] === top &&
    Math.hypot(p[0][0][0] / 10 - cx, p[0][0][1] / 10 - cz) < 55);
  const hotel = find(909, 836), upper = find(909, 886), base = find(435, 423), garage = find(938, 404);
  if (!hotel || !upper || !base || !garage) return;
  const old = base[0][0];
  base[0] = [podium.slice()];
  base[2] = 433;
  // The bake keeps an empty place for this wing, so that its number holds.
  const wing = [[returnWing.slice()], base[1], 379, base[3], base[4], base[5], 0];
  const place = parts.findIndex(p => p[4] === base[4] && !p[0][0].length);
  if (place < 0) parts.push(wing); else parts[place] = wing;
  hotel[2] = 848;
  upper[0] = [room.slice()];
  upper[1] = 837;
  upper[2] = 894;
  garage[2] = 402;
  garage[5] = [166, 166, 163];

  const tower = hotel[0][0], deck = garage[0][0];
  // Coarse top surfaces use each room or deck, excluding small fittings.
  const level = (x, z) => {
    const u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c;
    if (inside(tower, x, z)) {
      if (inside(room, x, z)) return 89.4;
      if (u > 21.6 && v > -.3 && v < 5.5) return 87.4;
      if (u > -5.6 && u < -2.8 && v > 3.7 && v < 8.6) return 86.6;
      return 83.7;
    }
    if (inside(podium, x, z)) {
      if (u < -21.9 && v < -24.5) return 45.55;
      return u > -4.9 && u < 29 && v > -27.4 && v < -8.85 ? 43.45 : 42.2;
    }
    if (inside(returnWing, x, z)) return 37.9;
    if (inside(deck, x, z)) return garageHeight(u, v);
  };
  // Sample at the centers of the two-meter cells across the block.
  for (let z = -71; z <= 33; z += 2) for (let x = -25; x <= 91; x += 2) {
    const h = level(x, z);
    const k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    // The old raster includes cells touched only at a corner. Remove
    // this fringe only where it carries the old 42.26 m podium height.
    const fringe = Math.abs(W.surf[k] - 42.26) < .005 &&
      [-1, 1].some(a => [-1, 1].some(b => inside(old, x + a, z + b)));
    if (h || fringe || inside(old, x, z)) W.surf[k] = h ?? W.groundAt(x, z);
  }
  for (let z = -34; z <= 34; z += 4) for (let x = 2; x <= 90; x += 4) {
    if (inside(tower, x, z)) {
      // The overhang is still the top surface. Route on the pavement only
      // where a cell center clears the three walls of the entry.
      const u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c;
      if (u > left + .4 && u < right - .4 && v < rear - .4) {
        const k = W.cell(x, z);
        W.cost0[k] = 13;
        W.navH[k] = W.groundAt(x, z);
      }
      continue;
    }
    if (inside(deck, x, z)) continue;
    // A walk cell spans four surface samples. Keep half-covered cells
    // closed at the curved drive and beside the narrow return wing.
    let covered = 0;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      if (inside(podium, x + a, z + b) || inside(returnWing, x + a, z + b)) covered++;
    }
    const built = covered >= 2 || inside(podium, x, z) || inside(returnWing, x, z);
    if (!built && !inside(old, x, z)) continue;
    const k = W.cell(x, z);
    W.cost0[k] = built ? 0 : 13;
    W.navH[k] = W.groundAt(x, z);
  }
}

// Each canopy station gives the wall, post and spring height. Follow the
// rising pavement from the garage to the north face of the hotel.
export function driveStations() {
  const stops = [];
  for (let i = 0; i <= 5; i++) {
    const v = -34.12 + 10.17 * i / 5;
    stops.push([[-24.6, v], [-27.18, v], 32.72 + .13 * i]);
  }
  const corner = [-24.6, -23.95];
  stops.push([corner, [-26.43, -22.12], 33.54]);
  arc.slice().reverse().forEach(([u, v], i) => {
    const a = i * Math.PI / 24, x = Math.sin(a), z = Math.cos(a);
    // Stop the last support clear of the entrance.
    const end = i === 12;
    stops.push([[u + .1 * x, end ? -8.65 : v - .1 * z],
      [u - 2.58 * x, end ? -8.94 : v + 2.58 * z], 33.72 + i * .166]);
  });
  // Extend the roof back to the door without another post in the doorway.
  for (let i = 1; i <= 3; i++) {
    const v = -8.94 + (rear + .06 + 8.94) * i / 3;
    stops.push([[-10.25, v], [-12.88, v], 35.72 + i * .02]);
  }
  return stops;
}

export const postCount = 20;
export function hiltonWalk(W) {
  const barriers = driveStations().slice(0, postCount).map(([, [u, v], y]) => {
    const g = W.groundAt(...point(u, v));
    return [...point(u - .065, v), ...point(u + .065, v), g, y - g];
  });
  const lining = west + entrance.lining, step = front + entrance.inset;
  const edges = [[lining, front], [lining, step], [left, step], [left, rear], [right, rear], [right, front]];
  for (let i = 1; i < edges.length; i++) {
    const a = point(...edges[i - 1]), b = point(...edges[i]);
    const g = Math.min(W.groundAt(...a), W.groundAt(...b)) - .1;
    barriers.push([...a, ...b, g, entrance.head - g]);
  }
  return barriers;
}

// Four-meter routing cells straddle the wall along the inside of the
// curve. Give walkers the narrower strip on the existing pavement.
export function hiltonApproach(W) {
  const centers = driveStations().map(([wall, post]) => {
    const [x, z] = point((wall[0] + post[0]) / 2, (wall[1] + post[1]) / 2);
    return [x, W.groundAt(x, z), z];
  });
  // Stop short of the closed doors, inside the final suspended bay.
  const end = point(-11.72, rear - .38);
  centers[centers.length - 1] = [end[0], W.groundAt(...end), end[1]];
  return centers.slice(1).map((b, i) => [...centers[i], ...b, 1.82]);
}
