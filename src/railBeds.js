// The ground under the mapped tracks. Its heights are 4 m apart, so at the foot
// of a bank one side of a track lay in the slope, and the rails leaned with it
// and followed every bump. At a railroad bridge the survey's ground falls away
// before the track ends. There the heights around the track move to a bed that
// is level across and smooth along it. Rails, ties, freight cars and walkers
// follow the ground, so they need nothing else. Even ground stays as surveyed.
import { toCorner, TRACK } from './depotPlan.js';
import { lostTrack } from './terminalPlan.js';

const STEP = .5, REACH = 1.4, SMOOTH = 5, BENCH = 3, WIDE = 13;
// Lean is the rise across the rails over their distance, and a bump is how far
// the ground leaves the smoothed line. The bed starts at the first and is
// complete at the second.
const LEAN = [.1, .18], BUMP = [.1, .2];
// How high the rail heads are above the ground, and above a bridge's own height.
export const HEAD = .245;
const BRIDGE = .045;

// A corner of the ground grid shapes the ground up to SPAN meters away.
const EDGE = .2, SPAN = 5;

const clamp = v => Math.min(1, Math.max(0, v)), between = (v, [a, b]) => clamp((v - a) / (b - a));
const widest = (list, n) => list.map((_, i) => Math.max(...list.slice(Math.max(0, i - n), i + n + 1)));
const mean = (list, n) => list.map((_, i) => { const part = list.slice(Math.max(0, i - n), i + n + 1); return part.reduce((a, b) => a + b, 0) / part.length; });

// The modeled crossing has ground of its own.
const central = (x, z) => { const [s, t] = toCorner(x, z); return t > 50 && t < 72 && s > TRACK.from - 12 && s < TRACK.to + 12; };

// The bridge at an end of a track: the height of the ground that meets it.
// Second Creek's stands between two paved paths, and the ground there stays.
export function bridgeEnd(W, x, z) {
  for (const bridge of W.extra.railbridges || []) for (const end of [bridge[0], bridge.at(-1)]) {
    if (Math.hypot(end[0] / 10 - x, end[1] / 10 - z) < .2) return { y: end[2] / 10 + BRIDGE - HEAD, creek: bridge[0][0] === -1564 && bridge[0][1] === 7898, bridge, end };
  }
}

// Each track as points half a meter apart: where it is, its direction, the
// height of its bed and how much of the bed it needs, from 0 to 1.
export function railBeds(W) {
  return W.extra.rails.map(([line]) => {
    const P = [], s = [0]; for (let i = 0; i < line.length; i += 2) P.push([line[i] / 10, line[i + 1] / 10]);
    for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const n = Math.max(1, Math.round(s.at(-1) / STEP)), step = s.at(-1) / n; let k = 0;
    const points = Array.from({ length: n + 1 }, (_, i) => {
      while (k < P.length - 2 && s[k + 1] < i * step) k++;
      const l = s[k + 1] - s[k] || 1, t = (i * step - s[k]) / l, [a, b] = [P[k], P[k + 1]], dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      const [p, q] = [-.75, .75].map(o => W.groundAt(x - dz * o, z + dx * o));
      return { x, z, dx, dz, h: (p + q) / 2, lean: Math.abs(p - q) / 1.5 };
    });
    const h = points.map(p => p.h), ends = [points[0], points[n]].map(p => bridgeEnd(W, p.x, p.z));
    // Toward a bridge, bridge the dip with the lowest line that stays above it.
    for (const [e, from, d] of [[ends[0], 0, 1], [ends[1], n, -1]]) if (e && !e.creek) {
      const far = Math.min(n, Math.round(50 / STEP)); let i = 0; h[from] = e.y;
      while (i < far) { let best = i + 1, slope = -1e9; for (let j = i + 1; j <= far; j++) { const v = (h[from + d * j] - h[from + d * i]) / (j - i); if (v >= slope) { slope = v; best = j; } } for (let j = i + 1; j < best; j++) h[from + d * j] = h[from + d * i] + slope * (j - i); i = best; }
    }
    // A straight line fitted around each point, near ones counting most
    const reach = Math.round(3 * SMOOTH / step), at = i => i < 0 ? ends[0] && h[0] : i > n ? ends[1] && h[n] : h[i];
    const bed = h.map((_, i) => {
      let w = 0, a = 0, b = 0, aa = 0, ab = 0;
      for (let j = -reach; j <= reach; j++) { const v = at(i + j); if (v === undefined) continue; const g = Math.exp(-((j * step / SMOOTH) ** 2) / 2); w += g; a += g * j; b += g * v; aa += g * j * j; ab += g * j * v; }
      const m = w * aa - a * a; return m > 1e-9 ? (b * aa - a * ab) / m : b / w;
    });
    const near = Math.round(8 / step), need = points.map((p, i) => lostTrack(p.x, p.z) || central(p.x, p.z) || ends[0]?.creek && i * step < 40 || ends[1]?.creek && (n - i) * step < 40 ? 0 : Math.max(between(p.lean, LEAN), between(Math.abs(p.h - bed[i]), BUMP)));
    const wide = mean(widest(need, near * 2), near);
    return points.map((p, i) => ({ ...p, bed: bed[i], need: wide[i] }));
  });
}

export function railBedLevels(W, HALF, lawnCells) {
  const SIDE = HALF / 2 + 1, sum = new Map(), sides = new Map();
  for (const points of railBeds(W)) {
    const mine = new Map(), L = points.length - 1;
    // Nothing rises in front of a bridge's abutment.
    const past = (k, i) => { const p = points[i]; return (i === 0 || i === L) && (((k % SIDE) * 4 - HALF - p.x) * p.dx + (Math.floor(k / SIDE) * 4 - HALF - p.z) * p.dz) * (i ? 1 : -1) > .5 && bridgeEnd(W, p.x, p.z); };
    for (const [i, p] of points.entries()) for (const o of [-REACH, -.7, 0, .7, REACH]) {
      const u = (p.x - p.dz * o + HALF) / 4, v = (p.z + p.dx * o + HALF) / 4, a = Math.floor(u), b = Math.floor(v); if (a < 0 || b < 0 || a >= SIDE - 1 || b >= SIDE - 1) continue;
      // the corners of the triangle here; each cell is cut from northeast to southwest
      for (const k of [u - a + v - b < 1 ? b * SIDE + a : (b + 1) * SIDE + a + 1, b * SIDE + a + 1, (b + 1) * SIDE + a]) {
        const x = (k % SIDE) * 4 - HALF, z = Math.floor(k / SIDE) * 4 - HALF, d = Math.hypot(x - p.x, z - p.z), last = mine.get(k); if (!last || d < last.d) mine.set(k, { d, i });
      }
    }
    const slope = new Map();
    for (const [i, p] of points.entries()) if (p.need) for (let a = Math.ceil((p.x + HALF - WIDE) / 4); a * 4 <= p.x + HALF + WIDE; a++) for (let b = Math.ceil((p.z + HALF - WIDE) / 4); b * 4 <= p.z + HALF + WIDE; b++) {
      const k = b * SIDE + a, d = Math.hypot(a * 4 - HALF - p.x, b * 4 - HALF - p.z), last = slope.get(k); if (a < 0 || b < 0 || a >= SIDE || b >= SIDE || d > WIDE || mine.has(k)) continue; if (!last || d < last.d) slope.set(k, { d, i });
    }
    // Beyond the bed the ground may rise or fall 1 m for each meter from it.
    for (const [k, { d, i }] of slope) {
      const p = points[i], r = Math.max(0, d - BENCH); if (past(k, i)) continue;
      const by = (Math.min(Math.max(W.ground[k], p.bed - r), p.bed + r) - W.ground[k]) * p.need; if (Math.abs(by) > Math.abs(sides.get(k) || 0)) sides.set(k, by);
    }
    for (const [k, { d, i }] of mine) {
      const p = points[i]; if (past(k, i)) continue;
      const w = 1 / (d * d + .5), t = sum.get(k) || { w: 0, y: 0, need: 0 }; t.w += w; t.y += w * p.bed; t.need = Math.max(t.need, p.need); sum.set(k, t);
    }
  }
  // Streets, the map's edge and, beside the bed, the foot of a building stay.
  // A street on a bridge above leaves the ground free, unless one runs below.
  const around = (x, z, test) => [-2, 2].some(a => [-2, 2].some(b => { const c = W.cell(x + a, z + b); return c >= 0 && test(W.cost0[c], W.navH[c] - W.groundAt(x + a, z + b) > 3); }));
  // A corner near a street moves only so far that it lifts the street's edge by EDGE.
  const most = new Map();
  for (const [p, w, kind, , bridge] of W.city.roads) if (!bridge && kind <= 5) for (let i = 0; i + 3 < p.length; i += 2) {
    const a = p[i] / 10 + HALF, b = p[i + 1] / 10 + HALF, u = p[i + 2] / 10 + HALF - a, v = p[i + 3] / 10 + HALF - b, r = w / 20 + SPAN;
    for (let x = Math.max(0, Math.ceil((Math.min(a, a + u) - r) / 4)); x < SIDE && x * 4 <= Math.max(a, a + u) + r; x++) for (let z = Math.ceil((Math.min(b, b + v) - r) / 4); z * 4 <= Math.max(b, b + v) + r; z++) {
      const k = z * SIDE + x; if (!sum.has(k) && !sides.has(k)) continue;
      const t = clamp(((x * 4 - a) * u + (z * 4 - b) * v) / (u * u + v * v || 1)), d = Math.hypot(a + u * t - x * 4, b + v * t - z * 4) - w / 20;
      if (d < SPAN) most.set(k, Math.min(most.get(k) ?? 1e9, d < 0 ? 0 : EDGE / (1 - d / SPAN)));
    }
  }
  const moved = new Map(), move = (k, by, beside) => {
    const i = k % SIDE, j = Math.floor(k / SIDE), x = i * 4 - HALF, z = j * 4 - HALF;
    if (Math.abs(by) < .02 || !i || !j || i === SIDE - 1 || j === SIDE - 1 || around(x, z, (c, deck) => c ? c < 13 && !deck : beside)) return;
    const limit = most.get(k) ?? 1e9; by = Math.min(limit, Math.max(-limit, by));
    moved.set(k, W.ground[k] + by);
  };
  for (const [k, by] of sides) if (!sum.has(k)) move(k, by, true);
  for (const [k, { w, y, need }] of sum) move(k, (y / w - W.ground[k]) * need);
  // What the other maps say of the ground follows it. Decks and roofs stay.
  // On a steep side a walker keeps to the ground (see walkAt in world.js).
  const tops = new Map(), feet = new Map();
  for (const k of moved.keys()) {
    const i = k % SIDE, j = Math.floor(k / SIDE);
    for (let a = 2 * i - 2; a < 2 * i + 2; a++) for (let b = 2 * j - 2; b < 2 * j + 2; b++) tops.set(b * HALF + a, W.groundAt(a * 2 + 1 - HALF, b * 2 + 1 - HALF));
    for (const a of [i - 1, i]) for (const b of [j - 1, j]) feet.set(b * HALF / 2 + a, W.groundAt(a * 4 + 2 - HALF, b * 4 + 2 - HALF));
  }
  W.surveyed = new Map([...moved.keys()].map(k => [k, W.ground[k]])); // the heights before
  for (const [k, y] of moved) W.ground[k] = y;
  for (const [k, y] of tops) { const now = W.groundAt((k % HALF) * 2 + 1 - HALF, Math.floor(k / HALF) * 2 + 1 - HALF); W.surf[k] = W.surf[k] - y < 1 ? now : Math.max(W.surf[k], now); }
  for (const [k, y] of feet) { const now = W.groundAt((k % (HALF / 2)) * 4 + 2 - HALF, Math.floor(k / (HALF / 2)) * 4 + 2 - HALF); if (W.navH[k] - Math.max(y, now) < 1.4) { W.navH[k] = now; lawnCells.add(k); } }
}

// Shrubs pick their spots by the slope of the ground. One that lands on a
// shaped bed moves beside it, so that the order and colors of the rest stay.
export function offBed(W, [x, z]) {
  const side = Math.sqrt(W.ground.length), half = (side - 1) * 2;
  if (W.surveyed.has(Math.round((z + half) / 4) * side + Math.round((x + half) / 4))) for (const [p] of W.extra.rails) for (let i = 0; i + 3 < p.length; i += 2) {
    const a = p[i] / 10, b = p[i + 1] / 10, u = p[i + 2] / 10 - a, v = p[i + 3] / 10 - b, t = ((x - a) * u + (z - b) * v) / (u * u + v * v || 1), l = Math.hypot(u, v) || 1, d = ((z - b) * u - (x - a) * v) / l;
    if (t >= 0 && t <= 1 && Math.abs(d) < 2.6) { const by = (d < 0 ? -2.8 : 2.8) - d; return [x - v / l * by, z + u / l * by]; }
  }
  return [x, z];
}
