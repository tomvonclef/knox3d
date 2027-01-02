// James White Parkway below the Coliseum. [x, z, height above grade]
// on the barrier at 5 m stations along the southbound road. Positive
// offsets run toward the hatched shoulder. See references/stripes/east.md.
import bend from './parkwayBend.json' with { type: 'json' };
import { rounded } from './roadCurve.js';

const last = bend.length - 1;
const perpendiculars = path => path.map((_, i) => {
  const [x, z] = path[Math.max(0, i - 1)], [a, b] = path[Math.min(path.length - 1, i + 1)];
  const d = Math.hypot(a - x, b - z);
  return [(b - z) / d, (x - a) / d];
});

const normals = perpendiculars(bend);

function at(s, v) {
  const i = Math.min(last - 1, Math.floor(s / 5)), t = s / 5 - i;
  return [0, 1].map(j => (bend[i][j] + normals[i][j] * v) * (1 - t) +
    (bend[i + 1][j] + normals[i + 1][j] * v) * t);
}

// The outside wall rises to the ramp. Absolute levels follow the high
// returns on its parapet. Run the last 18 m into the existing flyover.
const rim = [
  12.21,12.25,12.29,12.41,12.59,12.82,13.06,13.29,13.5,13.68,
  13.97,14.22,14.49,14.75,15.05,15.36,15.69,16.01,16.34,16.67,
  17,17.24,17.55,17.86,18.15,18.44,18.73,19,19.25,19.52,
  19.76,20,20.3,20.58,20.84,21.08,21.37,21.62
].map((h, i) => [...at((i + 1) * 5, 13.4), h]);
rim.push([716.5,-100.38,21.87], [720.5,-99.5,22.06], [724.4,-99,22.31], [728.6,-98.7,22.51], [730.6,-98.6,22.52]);
const rimNormals = perpendiculars(rim);

export function parkwayBarrier(W, g) {
  return [...wall(W, g, bend, normals), ...wall(W, g, rim, rimNormals)];
}

// The barrier between the two roadways of Neyland Drive, from Walnut Street to
// the Hill Avenue bridge. Its line is from the October 2025 aerial, its height
// (32 inches) an estimate. See references/stripes/riverfront.md.
const neyland = rounded([[293.3,382.8],[347.8,357.8],[398.3,332.8],[453.3,309.4],[469.4,302.2],[506.7,286.4],[534.4,273.9],
  [556.7,262],[572.2,251.1],[587.5,237.8],[599.5,223.4],[608.6,211.4],[617.1,194.3],[624.3,177.1],[628.6,162.9],
  [631,144.3],[631.4,130],[631.4,120],[631,112]])[0];

export function neylandBarrier(W, g) {
  const path = [];
  neyland.forEach(([x, z], i) => {
    const [a, b] = neyland[i + 1] ?? [x, z], n = Math.max(1, Math.ceil(Math.hypot(a - x, b - z) / 5));
    for (let k = 0; k < (neyland[i + 1] ? n : 1); k++) path.push([x + (a - x) * k / n, z + (b - z) * k / n, .81]);
  });
  return wall(W, g, path, perpendiculars(path));
}

function wall(W, g, path, side) {
  const fences = [], outside = path === rim;
  let prev;
  for (let i = 0; i < path.length; i++) {
    const [x, z, h] = path[i], y = W.groundAt(x, z);
    const top = outside ? h : y + h;
    const toe = outside ? y - 1.8 : y - .28;
    const base = outside ? top - .69 : y + .09;
    const point = (v, level) => [x + side[i][0] * v, level, z + side[i][1] * v];
    const p = [point(-.36, toe), point(-.36, base), point(-.19, base + .27), point(-.12, top),
      point(.12, top), point(.19, base + .27), point(.36, base), point(.36, toe)];
    if (prev) {
      const [a, b] = path[i - 1], low = Math.min(prev[0][1], p[0][1]);
      fences.push([a, b, x, z, low, Math.max(prev[3][1], p[3][1]) - low]);
      if (g) for (let j = 0; j < 7; j++) {
        g.set(j === 3 ? '#d4c8b4' : '#aca396', .9);
        g.quad(prev[j], p[j], p[j + 1], prev[j + 1]);
      }
    }
    if (g && (!i || i === path.length - 1)) {
      const end = !i ? p : [...p].reverse();
      g.set('#aca396', .9);
      for (let j = 0; j < 3; j++) g.quad(end[j], end[j + 1], end[6 - j], end[7 - j]);
    }
    prev = p;
  }
  return fences;
}

// Keep the ramps overhead. Only the narrow caps replace the ordinary
// top surface, leaving the walking grid down on the road.
export function barrierCap(W, x, z, top) {
  for (const path of [bend, rim]) for (let i = 0; i < path.length - 1; i++) {
    const [a, b, h] = path[i], [c, d, k] = path[i + 1];
    if (x < a - .2) break;
    if (x > c + .2 || z < b - .2 || z > d + .2) continue;
    const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u*u + v*v)));
    if (Math.hypot(x - a - t*u, z - b - t*v) <= .12) {
      const y = path === rim ? 0 : (1-t)*W.groundAt(a, b) + t*W.groundAt(c, d);
      return Math.max(top, y + (1-t)*h + t*k);
    }
  }
  return top;
}

// The outside stripe crosses a sharp grade break. Cut each strip along
// all three sides of the terrain triangles so it stays flush even there.
export function terrainTriangles(poly, emit) {
  for (const coord of [(x, z) => x, (x, z) => z, (x, z) => x + z]) {
    const values = poly.map(p => coord(...p));
    const cut = 4 * Math.ceil((Math.min(...values) + .00001) / 4);
    if (cut >= Math.max(...values) - .00001) continue;
    const lower = [], upper = [];
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length, a = values[i] - cut, b = values[j] - cut;
      if (a <= 0) lower.push(poly[i]);
      if (a >= 0) upper.push(poly[i]);
      if (a*b < 0) {
        const q = poly[i].map((u, k) => u + a / (a - b) * (poly[j][k] - u));
        lower.push(q);
        upper.push(q);
      }
    }
    terrainTriangles(lower,emit);
    terrainTriangles(upper,emit);
    return;
  }
  for (let i = 1; i + 1 < poly.length; i++)
    for (const p of [poly[0], poly[i], poly[i + 1]]) emit(p);
}

export function terrainLine(vert, groundAt) {
  return function line(points, width, kind = 1) {
    let prev;
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[Math.max(0, i - 1)], [x, z] = points[i];
      const [c, d] = points[Math.min(i + 1, points.length - 1)];
      const length = Math.hypot(c - a, d - b);
      const pair = [-width / 2, width / 2].map(u => [x - u*(d - b)/length, z + u*(c - a)/length, u]);
      if (prev) terrainTriangles([prev[0], prev[1], pair[1], pair[0]], ([x,z,u]) =>
        vert(x,groundAt(x,z)+.055,z,[u,0,width/2,-kind],[0,0,0,0]));
      prev = pair;
    }
  };
}

export function parkwayPaint(vert, groundAt) {
  const line = terrainLine(vert, groundAt);
  // Match the standard edge lines under both bridges.
  const stations = v => bend.slice(1, -1).map((_, i) => at((i + 1) * 5, v));
  line([[572.96,-208.51], ...stations(-9.25), [706.94,-80.27]], .15);
  line([[578.64,-211.89], ...stations(-1.8), [708.49,-86.68]], .15, 5);
  line([[583.66,-214.92], ...stations(2.4), [709.51,-91.20]], .15, 5);
  line([[586.34,-216.48], ...stations(6), [710.12,-94.23]], .15);
  line(stations(9.45), .15);
  for (const s of [6.5,18.4,30.7,42.5,54.9,66.9,79,91,103,114.9,126.8,138.7,150.3,162.5,174.3,186.5])
    line([at(s - 1.5, -5.52), at(s + 1.5, -5.52)], .15);
  for (const s of [4.4,28.2,57.8,91,124.7,155.5,180.5])
    line([at(s - 1.85, 6), at(s + 1.85, 9.45)], .42);
}
