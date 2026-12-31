// Where the ground meets the creeks and the park's ponds. The terrain, its
// stone walls and the water all follow the same outline from the map, so
// there is nothing to see through between them.
import { Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';

const STEP = 4;   // the terrain grid, as in world.js
const HALF = 1024;
// Krutch Park lays its own stones round its ponds, and its ground passes
// below their water.
const krutch = ([x, z]) => Math.hypot(x - 140, z + 180) < 60;

const within = (x, z, P) => {
  let odd = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [c, d] = P[j];
    if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) odd = !odd;
  }
  return odd;
};

// An outline with a point wherever it crosses a side of a terrain triangle,
// so that each length of it lies on one triangle: [x, height of the ground, z].
// Corners of the map are whole decimeters. A third of a millimeter keeps them
// off the grid's own lines.
function follow(points, W) {
  const P = points.map(([x, z]) => [x + 3.1e-4, z + 1.7e-4]), out = [];
  P.forEach(([x, z], i) => {
    const [X, Z] = P[(i + 1) % P.length], cuts = [];
    // The three families of sides run along x, along z and across.
    for (const [a, b] of [[x, X], [z, Z], [x + z, X + Z]]) {
      const lo = Math.min(a, b), hi = Math.max(a, b);
      for (let k = Math.ceil(lo / STEP) * STEP; k < hi; k += STEP) cuts.push((k - a) / (b - a));
    }
    for (const t of [0, ...cuts.sort((a, b) => a - b)]) {
      const p = [x + (X - x) * t, z + (Z - z) * t];
      out.push([p[0], W.groundAt(...p), p[1]]);
    }
  });
  return out;
}

export function shores(W) {
  return W.shores ??= W.city.ponds.flatMap(([polys, level]) => polys.map(rings => {
    const corners = rings.map(r => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]));
    return { level, corners };
  })).filter(({ corners }) => !krutch(corners[0][0]))
    .map(s => {
      const xs = s.corners[0].map(p => p[0]), zs = s.corners[0].map(p => p[1]);
      return { ...s, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], paths: s.corners.map(r => follow(r, W)) };
    });
}

// The height of what is drawn at a place: the ground, or the water inside a
// shore. The face of a wall, which stands on the outline, counts as inside.
export function openAt(W, x, z) {
  const y = W.outAt(x, z), s = shores(W).find(({ box: [x0, z0, x1, z1], corners: [r, ...islands] }) => {
    if (x < x0 - 1 || x > x1 + 1 || z < z0 - 1 || z > z1 + 1 || islands.some(i => within(x, z, i))) return false;
    return within(x, z, r) || r.some(([a, b], i) => {
      const [c, d] = r[(i + 1) % r.length], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
      return Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < .05;
    });
  });
  return s ? Math.min(y, s.level) : y;
}

// The triangle of the terrain grid that a place lies on. Each square is cut
// from its northeast corner to its southwest corner.
const cell = (x, z) => {
  const u = (x + HALF) / STEP, v = (z + HALF) / STEP, i = Math.floor(u), j = Math.floor(v);
  return `${i},${j},${u - i + v - j < 1 ? 0 : 1}`;
};

// Take the water out of a terrain tile, along the outline itself. The new
// edge keeps the height of the ground.
export function cutShores(g, W) {
  const at = g.attributes.position.array, near = shores(W).filter(({ box: b }) => b[0] < at.at(-3) && b[2] > at[0] && b[1] < at.at(-1) && b[3] > at[2])
    .map(s => ({ ...s, rings: s.paths.map(path => path.map(([x, , z]) => [x, z])) }));
  if (!near.length) return;
  const p = [...at], n = [...g.attributes.normal.array], ids = g.index.array, result = [];
  // Asked of every triangle, so the box goes first, with room for the shift in follow().
  const wet = (x, z) => near.some(({ box: [x0, z0, x1, z1], rings }) => x > x0 - 1 && x < x1 + 1 && z > z0 - 1 && z < z1 + 1
    && rings.reduce((odd, r) => odd !== within(x, z, r), false));

  // The stretches of outline on each triangle, end to end across it.
  const chains = new Map();
  for (const { paths } of near) for (const path of paths) {
    const cells = path.map((a, i) => { const b = path[(i + 1) % path.length]; return cell((a[0] + b[0]) / 2, (a[2] + b[2]) / 2); });
    const start = cells.findIndex((c, i) => c !== cells.at(i - 1));
    let chain, last;
    for (let k = 0; k < path.length; k++) {
      const i = (start + k) % path.length;
      if (cells[i] !== last) { chain = [path[i]]; last = cells[i]; chains.set(last, [...chains.get(last) ?? [], chain]); }
      chain.push(path[(i + 1) % path.length]);
    }
  }

  const made = new Map();
  for (let t = 0; t < ids.length; t += 3) {
    const tri = [ids[t], ids[t + 1], ids[t + 2]], P = tri.map(k => [p[3 * k], p[3 * k + 1], p[3 * k + 2]]);
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cz = (P[0][2] + P[1][2] + P[2][2]) / 3, cuts = chains.get(cell(cx, cz));
    if (!cuts) { if (!wet(cx, cz)) result.push(...tri); continue; }
    const corner = new Map(P.map((q, j) => [q, tri[j]]));
    const vertex = q => {
      if (corner.has(q)) return corner.get(q);
      if (!made.has(q)) {
        made.set(q, p.length / 3);
        p.push(...q);
        // the normal, eased between the corners as on any other triangle
        const [a, b, c] = P, d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
        const u = ((b[2] - c[2]) * (q[0] - c[0]) + (c[0] - b[0]) * (q[2] - c[2])) / d, v = ((c[2] - a[2]) * (q[0] - c[0]) + (a[0] - c[0]) * (q[2] - c[2])) / d;
        for (let k = 0; k < 3; k++) n.push(u * n[3 * tri[0] + k] + v * n[3 * tri[1] + k] + (1 - u - v) * n[3 * tri[2] + k]);
      }
      return made.get(q);
    };
    let pieces = [P];
    for (const chain of cuts) pieces = divide(pieces, chain);
    for (const piece of pieces) {
      const flat = piece.map(q => new Vector2(q[0], q[2])), faces = ShapeUtils.triangulateShape(flat, []);
      const size = ([a, b, c]) => (flat[c].x - flat[a].x) * (flat[b].y - flat[a].y) - (flat[b].x - flat[a].x) * (flat[c].y - flat[a].y);
      for (const f of faces) if (size(f) < 0) f.reverse();   // face up
      const whole = faces.reduce((a, b) => size(b) > size(a) ? b : a, faces[0]);
      if (!whole || wet((flat[whole[0]].x + flat[whole[1]].x + flat[whole[2]].x) / 3, (flat[whole[0]].y + flat[whole[1]].y + flat[whole[2]].y) / 3)) continue;
      for (const f of faces) result.push(...f.map(k => vertex(piece[k])));
    }
  }
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new Float32BufferAttribute(n, 3));
  g.setIndex(result);
}

// Divide the one piece whose edge holds both ends of the chain.
function divide(pieces, chain) {
  const from = chain[0], to = chain.at(-1);
  const place = (piece, q) => {
    let best = [1e-6];
    piece.forEach((a, i) => {
      const b = piece[(i + 1) % piece.length], X = b[0] - a[0], Z = b[2] - a[2], s = Math.min(1, Math.max(0, ((q[0] - a[0]) * X + (q[2] - a[2]) * Z) / (X * X + Z * Z)));
      const d = Math.hypot(a[0] + X * s - q[0], a[2] + Z * s - q[2]);
      if (d < best[0]) best = [d, i + s];
    });
    return best[1];
  };
  for (const piece of pieces) {
    const a = place(piece, from), b = place(piece, to);
    if (a === undefined || b === undefined) continue;
    // the corners passed on the way round from one place to another
    const round = (s, e) => { const l = [], c = piece.length; for (let k = Math.floor(s) + 1; k < (e > s ? e : e + c); k++) l.push(piece[k % c]); return l; };
    return [...pieces.filter(q => q !== piece), [...chain, ...round(b, a)], [...chain.toReversed(), ...round(a, b)]];
  }
  throw new Error(`The shore leaves the ground near ${from[0].toFixed(1)}, ${from[2].toFixed(1)}`);
}

// A stone wall round each pond, up from below the water to just above the cut
// edge of the ground, with a level top that runs back into the bank.
export function shoreWalls(g, W) {
  for (const { level, paths, corners } of shores(W)) {
    const [x] = corners[0][0], urban = level < 14 && x < 0 || level > 30, wide = urban ? .55 : .9;
    g.set(urban ? '#b3aa98' : '#7f7768', .92, 0, 0, 5);
    paths.forEach((path, hole) => {
      const area = path.reduce((s, a, i) => { const b = path[(i + 1) % path.length]; return s + a[0] * b[2] - b[0] * a[2]; }, 0), side = area > 0 === !hole ? 1 : -1;
      const across = path.map((a, i) => { const b = path[(i + 1) % path.length], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[2] - a[2]) / l * side, -(b[0] - a[0]) / l * side]; });
      const rim = path.map((a, i) => {
        // Two lengths of wall share a mitered corner.
        const [u, v] = across.at(i - 1), [U, V] = across[i], m = wide / Math.max(1 + u * U + v * V, 1);
        const top = Math.max(a[1] + .12, level + .35), x = a[0] + (u + U) * m, z = a[2] + (v + V) * m;
        // Where the back of the lake's wall stands in the pond below, it goes
        // down past that water too.
        const below = shores(W).filter(o => within(x, z, o.corners[0])).map(o => o.level - 1.2);
        return { a, top, x, z, foot: Math.min(top - 2, W.groundAt(x, z) - .3, ...below) };
      });
      rim.forEach((r, i) => {
        // Every face turns its front to the open.
        let s = rim[(i + 1) % rim.length]; if (side > 0) [r, s] = [s, r];
        const [a, b] = [r.a, s.a], low = Math.min(level, a[1], b[1]) - 1.2;
        g.quad([a[0], low, a[2]], [a[0], r.top, a[2]], [b[0], s.top, b[2]], [b[0], low, b[2]]);
        g.quad([a[0], r.top, a[2]], [r.x, r.top, r.z], [s.x, s.top, s.z], [b[0], s.top, b[2]]);
        g.quad([r.x, r.top, r.z], [r.x, r.foot, r.z], [s.x, s.foot, s.z], [s.x, s.top, s.z]);
      });
    });
  }
}
