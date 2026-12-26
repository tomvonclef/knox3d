// Turns the road paint into shapes. The ground's sheet holds 8 pixels to a meter, too few for a 12 cm line, so
// tools/bake.js draws the paint alone at a finer scale and this file traces its outlines and lays them on the ground.
import { ShapeUtils, Vector2 } from 'three';
import { clipTriangle } from './deckPaint.js';

// Outlines of where a grid of samples is above the level, in units of samples, filled side on the left as x runs right
// and y down. Beyond the grid counts as empty, so the outline closes along its edge and the next grid's begins there.
export function outlines(samples, width, height, level) {
  const at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : samples[y * width + x]);
  const next = new Map(), points = new Map(), key = (x, y, down) => 2 * ((y + 1) * (width + 2) + x + 1) + down;
  // Where the outline crosses from one sample to the one to the right of it or below it
  const cross = (x, y, down) => {
    const id = key(x, y, down);
    if (!points.has(id)) {
      const a = at(x, y), b = down ? at(x, y + 1) : at(x + 1, y), clamp = (v, n) => Math.min(n - 1, Math.max(0, v));
      const t = (level - a) / (b - a);
      points.set(id, [clamp(x + (down ? 0 : t), width), clamp(y + (down ? t : 0), height)]);
    }
    return id;
  };
  for (let y = -1; y < height; y++) {
    for (let x = -1; x < width; x++) {
      const a = at(x, y) > level, b = at(x + 1, y) > level, c = at(x + 1, y + 1) > level, d = at(x, y + 1) > level;
      if (a === b && b === c && c === d) continue;
      const top = () => cross(x, y, 0), right = () => cross(x + 1, y, 1), bottom = () => cross(x, y + 1, 0), left = () => cross(x, y, 1);
      const sides = [[a, b, top], [b, c, right], [c, d, bottom], [d, a, left]];
      // Going around the cell, each filled run starts where a side goes from empty to filled and ends at the next that goes back.
      for (let i = 0; i < 4; i++) {
        if (sides[i][0] || !sides[i][1]) continue;
        let j = (i + 1) % 4;
        while (!(sides[j][0] && !sides[j][1])) j = (j + 1) % 4;
        next.set(sides[j][2](), sides[i][2]());
      }
    }
  }
  const loops = [];
  for (const start of next.keys()) {
    if (!next.has(start)) continue;
    const loop = [];
    for (let id = start; next.has(id);) {
      loop.push(points.get(id));
      const to = next.get(id);
      next.delete(id);
      id = to;
    }
    loops.push(loop);
  }
  return loops;
}

// Softens hard edges, whose staircase would otherwise end up in the outline
export function soften(samples, width, height) {
  const across = new Float32Array(samples.length), out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const x = i % width;
    across[i] = (samples[x ? i - 1 : i] + 2 * samples[i] + samples[x < width - 1 ? i + 1 : i]) / 4;
  }
  for (let i = 0; i < samples.length; i++) {
    out[i] = (across[i < width ? i : i - width] + 2 * across[i] + across[i < width * (height - 1) ? i + width : i]) / 4;
  }
  return out;
}

const off = (p, a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, t = l ? Math.min(1, Math.max(0, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y);
};

// Drops the points of a closed outline that lie within the tolerance of the line between the ones kept
export function simplify(loop, tolerance) {
  let far = 0;
  for (let i = 1; i < loop.length; i++) if (off(loop[i], loop[0], loop[0]) > off(loop[far], loop[0], loop[0])) far = i;
  const ring = [...loop, loop[0]], keep = new Set([0, far]), spans = [[0, far], [far, loop.length]];
  while (spans.length) {
    const [i, j] = spans.pop();
    let worst = tolerance, k = 0;
    for (let n = i + 1; n < j; n++) {
      const d = off(ring[n], ring[i], ring[j]);
      if (d > worst) [worst, k] = [d, n];
    }
    if (k) {
      keep.add(k);
      spans.push([i, k], [k, j]);
    }
  }
  return loop.filter((_, i) => keep.has(i));
}

const area = loop => loop.reduce((sum, [x, y], i) => {
  const [X, Y] = loop[(i + 1) % loop.length];
  return sum + (x * Y - X * y) / 2;
}, 0);
const inside = ([x, y], loop) => loop.reduce((odd, [ax, ay], i) => {
  const [bx, by] = loop[(i + 1) % loop.length];
  return ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !odd : odd;
}, false);

// Fills the outlines with triangles, each as three [x, y]. Specks smaller than the given area go.
export function fill(loops, smallest) {
  const sized = loops.map(loop => ({ loop, size: area(loop), holes: [] })).filter(({ size }) => Math.abs(size) >= smallest);
  if (!sized.length) return [];
  // Paint and holes run in opposite directions, and the largest outline is always paint.
  const sign = Math.sign(sized.reduce((a, b) => (Math.abs(b.size) > Math.abs(a.size) ? b : a)).size);
  const paint = sized.filter(({ size }) => Math.sign(size) === sign).sort((a, b) => Math.abs(a.size) - Math.abs(b.size));
  for (const { loop, size } of sized) {
    if (Math.sign(size) !== sign) paint.find(p => Math.abs(p.size) > Math.abs(size) && inside(loop[0], p.loop))?.holes.push(loop);
  }
  const vectors = loop => loop.map(([x, y]) => new Vector2(x, y));
  return paint.flatMap(({ loop, holes }) => {
    const all = [...loop, ...holes.flat()];
    return ShapeUtils.triangulateShape(vectors(loop), holes.map(vectors)).map(t => t.map(i => all[i]));
  });
}

const CELL = 8; // meters, for finding the ground under a mark

const flatArea = ([a, b, c]) => ((b.at(-1) - a.at(-1)) * (c[0] - a[0]) - (b[0] - a[0]) * (c.at(-1) - a.at(-1))) / 2;

// Lays flat triangles of [x, z] on the ground's triangles (nine numbers each), the given height above them.
// A mark is cut where the ground bends by more than the slack, so it stays between lift - slack and lift + slack.
export function drape(marks, ground, lift, slack = 0) {
  const cells = new Map(), out = [];
  const eachCell = (points, visit) => {
    const xs = points.map(p => p[0]), zs = points.map(p => p.at(-1));
    for (let i = Math.floor(Math.min(...xs) / CELL); i <= Math.floor(Math.max(...xs) / CELL); i++) {
      for (let j = Math.floor(Math.min(...zs) / CELL); j <= Math.floor(Math.max(...zs) / CELL); j++) visit(`${i} ${j}`);
    }
  };
  for (let i = 0; i < ground.length; i += 9) {
    const t = ground.slice(i, i + 9);
    eachCell([t.slice(0, 3), t.slice(3, 6), t.slice(6)], id => cells.has(id) ? cells.get(id).push(t) : cells.set(id, [t]));
  }
  // The parts of a mark over each of the ground's triangles
  const cut = (mark, under) => {
    const flat = mark.flatMap(([x, z]) => [x, 0, z]), pieces = [];
    for (const t of under) {
      const points = clipTriangle(flat, t).map(w => [0, 1, 2].map(k => w[3] * t[k] + w[4] * t[3 + k] + w[5] * t[6 + k]));
      for (let i = 2; i < points.length; i++) {
        const piece = [points[0], points[i - 1], points[i]];
        if (Math.abs(flatArea(piece)) > 1e-5) pieces.push(piece);
      }
    }
    return pieces;
  };
  const lay = (mark, near) => {
    const under = near.filter(t => [0, 1].every(k => Math.max(t[2 * k], t[3 + 2 * k], t[6 + 2 * k]) > Math.min(...mark.map(p => p[k])) && Math.min(t[2 * k], t[3 + 2 * k], t[6 + 2 * k]) < Math.max(...mark.map(p => p[k]))));
    const pieces = cut(mark, under);
    if (pieces.length < 2) return pieces;
    const area = Math.abs(flatArea(mark)), points = pieces.flat();
    const heights = mark.map(([x, z]) => points.find(p => Math.abs(p[0] - x) + Math.abs(p[2] - z) < 1e-4)?.[1]);
    const whole = heights.every(y => y !== undefined) && Math.abs(pieces.reduce((sum, p) => sum + Math.abs(flatArea(p)), 0) - area) < .01 * area + 1e-4;
    if (whole) {
      const [a, b, c] = mark, d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const plane = (x, z) => {
        const u = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / d;
        return heights[0] + u * (heights[1] - heights[0]) + v * (heights[2] - heights[0]);
      };
      if (points.every(([x, y, z]) => Math.abs(y - plane(x, z)) <= slack)) return [mark.map(([x, z], i) => [x, heights[i], z])];
    }
    const long = i => Math.hypot(mark[i][0] - mark[(i + 1) % 3][0], mark[i][1] - mark[(i + 1) % 3][1]);
    const i = [0, 1, 2].reduce((best, k) => (long(k) > long(best) ? k : best)), [a, b, c] = [mark[i], mark[(i + 1) % 3], mark[(i + 2) % 3]];
    if (!slack || pieces.length < 3 || long(i) < 1) return pieces;
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], halves = [...lay([a, middle, c], under), ...lay([middle, b, c], under)];
    return halves.length < pieces.length ? halves : pieces;
  };
  for (const mark of marks) {
    const under = new Set();
    eachCell(mark, id => cells.get(id)?.forEach(t => under.add(t)));
    for (const [a, b, c] of lay(mark, [...under])) {
      for (const [x, y, z] of flatArea([a, b, c]) > 0 ? [a, b, c] : [a, c, b]) out.push(x, y + lift, z);
    }
  }
  return out;
}
