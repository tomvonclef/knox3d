// Covenant Health Park, 500 East Jackson Avenue, opened in April 2025: the field,
// seating bowl, concourse, clubhouse, fence, scoreboard and light poles. Its
// numbers are in ballparkPlan.js, in feet from home plate, and the flats that
// close the site off are in ballparkFlats.js. Home plate and the main stands lie
// past the north edge of the detailed map, so the whole park is one piece at its
// true place. See references/old-city/regas-and-north.md for what is measured and what is a guess.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign } from './signs.js';
import * as P from './ballparkPlan.js';

const { FT, FIELD, CONCOURSE: DECK, DEEP, ROW } = P;
const CONCRETE = '#a9a498', PALE = '#b8b3a7', SEAT = '#34393d', PAD = '#1f3329', CAP = '#c4a02a', BRICK = '#683f34', METAL = '#2f3235', STEEL = '#4a4f52', GALV = '#8f9494', ROOF = '#b4b2ab', WOOD = '#8a6b47', RAIL = '#5d6264';
const TURF = ['#3d5f2f', '#466a37'], CLAY = '#775848', TRACK = '#7c5e4e', CHALK = '#dcdad2';
const GLASS = ['#27303a', '#303b46', '#3a4650', '#222a32'];
const concrete = (g, k = 1) => g.set(shade(CONCRETE, k), .93, 0, 0, 15), metal = (g, c = METAL, k = 1) => g.set(shade(c, k), .55, .35, 0, 5), plain = (g, c, ro = .9) => g.set(c, ro, 0, 0, 5);

// ---- shapes on the plan
export function sheet(g, ring, h, holes = []) { // flat, facing up
  const v = q => new T.Vector2(...q), all = [ring, ...holes].flat(), at = typeof h === 'function' ? h : () => h;
  for (const t of T.ShapeUtils.triangulateShape(ring.map(v), holes.map(q => q.map(v)))) {
    const [a, b, c] = t.map(i => all[i]), up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    g.tri(...(up ? [a, b, c] : [a, c, b]).map(([u, w]) => [u, at(u, w), w]));
  }
}
const outward = ring => { let s = 0; ring.forEach(([a, b], i) => { const [p, q] = ring[(i + 1) % ring.length]; s += a * q - p * b; }); return s < 0 ? ring : [...ring].reverse(); };
export const sides = ring => { const o = outward(ring); return o.map((a, i) => [a, o[(i + 1) % o.length]]); };
// an upright strip along a line. Heights may be a number or one for each point
export function curtain(g, line, lo, hi) {
  const y = (h, i) => Array.isArray(h) ? h[i] : h;
  for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [p, q] = line[i]; g.quad([a, y(lo, i - 1), b], [p, y(lo, i), q], [p, y(hi, i), q], [a, y(hi, i - 1), b]); }
}
export function block(g, ring, lo, hi, top = true) { const o = outward(ring); curtain(g, [...o, o[0]], lo, hi); if (top) sheet(g, ring, hi); }
const length = ([a, b], [p, q]) => Math.hypot(p - a, q - b), mix = ([a, b], [p, q], t) => [a + (p - a) * t, b + (q - b) * t];
// posts and two rails along a line, open enough to see through
export function guard(g, line, h, { tall = 3.5, bars = 2, every = 8, color = RAIL } = {}) {
  metal(g, color);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], L = length(a, b), n = Math.max(1, Math.round(L / every)), y = t => typeof h === 'function' ? h(...mix(a, b, t)) : h;
    for (let k = 0; k <= n; k++) if (k || i === 1) { const [u, v] = mix(a, b, k / n); g.box(u, y(k / n) + tall / 2, v, .16, tall, .16); }
    for (let r = 1; r <= bars; r++) { const e = tall * r / bars; g.bar([a[0], y(0) + e, a[1]], [b[0], y(1) + e, b[1]], r === bars ? .1 : .05, 4, 1, true); }
  }
}

// ---- the field, without two surfaces in one plane apart from the chalk
const arc = (u, v, r, from, to, n) => [...Array(n + 1)].map((_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [u + r * Math.sin(a), v + r * Math.cos(a)]; });
const HALF = [[-7.6, 11.5], [-52.6, 56.5], [-55.6, 63.6], [-52.6, 70.6], [-7, 116.2], [0, 114.4]];
export const INFIELD = [...HALF, ...HALF.slice(0, -1).reverse().map(([u, v]) => [-u, v]), [0, 13.8]];
const SWEEP = arc(0, 60.5, 95, -74.7, 74.7, 30), RING = arc(0, 0, 13, 57, 303, 20);
export const SKIN = [...SWEEP, ...RING];
export const MOUND = arc(0, 59, 9, 0, 345, 23);
function stripes(g, ring, holes, h) { // mown in bands that run out from home plate
  const v = q => new T.Vector2(...q), all = [ring, ...holes].flat(), W = 20;
  const cut = (poly, at, keep) => { const o = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], p = keep * (a[0] - at), q = keep * (b[0] - at); if (p >= 0) o.push(a); if (p * q < 0) o.push(mix(a, b, p / (p - q))); }); return o; };
  for (const t of T.ShapeUtils.triangulateShape(ring.map(v), holes.map(q => q.map(v)))) {
    const tri = t.map(i => all[i]), us = tri.map(q => q[0]);
    for (let k = Math.floor(Math.min(...us) / W); k * W < Math.max(...us); k++) {
      const p = cut(cut(tri, k * W, 1), (k + 1) * W, -1); if (p.length < 3) continue;
      plain(g, TURF[k & 1], .97);
      for (let i = 2; i < p.length; i++) { const [a, b, c] = [p[0], p[i - 1], p[i]], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(s) > .01) g.tri(...(s < 0 ? [a, b, c] : [a, c, b]).map(([u, w]) => [u, h, w])); }
    }
  }
}
function field(g) {
  stripes(g, P.GRASS, [SKIN], 0); stripes(g, INFIELD, [MOUND], 0);
  plain(g, CLAY, .98); sheet(g, SKIN, 0, [INFIELD]);
  MOUND.forEach((a, i) => { const b = MOUND[(i + 1) % MOUND.length], up = q => [q[0] * .3, .8, 59 + (q[1] - 59) * .3]; g.quad([a[0], 0, a[1]], [b[0], 0, b[1]], up(b), up(a)); });
  sheet(g, MOUND.map(([u, v]) => [u * .3, 59 + (v - 59) * .3]), .8);
  plain(g, TRACK, .98); sheet(g, P.WALL, 0, [P.GRASS]);
  // chalk, plates and bases
  plain(g, CHALK);
  const mark = (a, b, w) => { const L = length(a, b), n = [(a[1] - b[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; sheet(g, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], .07); };
  mark([-3.2, 3.2], P.POLES.right, .5); mark([3.2, 3.2], [229.3, 229.3], .5);
  for (const s of [-1, 1]) { const box = [[1.2, -3], [5.2, -3], [5.2, 3], [1.2, 3]].map(([u, v]) => [u * s, v]); box.forEach((a, i) => mark(a, box[(i + 1) % 4], .33)); }
  sheet(g, [[0, 0], [-.71, .71], [-.71, 1.42], [.71, 1.42], [.71, .71]], .08); g.box(0, .84, 60.5, 2, .12, .5);
  for (const [u, v] of [[-62.8, 63.4], [62.8, 63.4], [0, 127.3]]) g.box(u, .12, v, 1.25, .24, 1.25, 0, Math.PI / 4);
}

// ---- pads, fence and the bullpens behind it
const HEIGHTS = P.SIDE.map(([, v], i) => i === 0 ? 13.5 : i === P.SIDE.length - 1 ? 13.5 : v > 100 ? 4 : 3.6);
// Blank boards in the muted colors the advertising had in November 2025
const BOARDS = ['#7b3430', '#a9abab', '#742f2d', '#8a3a33', '#b39a45', '#6f7478', '#4c5a72'];
function sideWalls(g) {
  // the ends of the side walls climb with the stands to the concourse, in bare concrete
  // in front of the dugouts there is only their own rail
  const back = P.offset(P.SIDE, .8);
  for (let i = 1; i < P.SIDE.length; i++) {
    const outer = i === 1 || i === P.SIDE.length - 1, from = P.BLOCKS.main.from, cuts = (i > from && i <= P.BLOCKS.main.to && dugoutSpan(i - from)) || [[0, 1]];
    for (const [s, t] of cuts) {
      if (t - s < .001) continue;
      const at = (line, q) => mix(line[i - 1], line[i], q), y = q => HEIGHTS[i - 1] + (HEIGHTS[i] - HEIGHTS[i - 1]) * q, [a, b, c, d] = [at(P.SIDE, s), at(P.SIDE, t), at(back, t), at(back, s)];
      outer ? concrete(g, 1.03) : plain(g, PAD); curtain(g, [a, b], -.4, [y(s), y(t)]);
      g.quad([a[0], y(s), a[1]], [d[0], y(s), d[1]], [c[0], y(t), c[1]], [b[0], y(t), b[1]]);
    }
  }
  concrete(g, 1.03); curtain(g, [[-241.4, 233.6], P.SIDE[0]], -.4, [9.4, 13.5]);
}
function fence(g) {
  const run = (line, h) => {
    const behind = P.offset(line, .9);
    plain(g, PAD); curtain(g, line, -.4, h - .5); curtain(g, behind, -.4, h - .5);
    plain(g, CAP, .7); curtain(g, line, h - .5, h); curtain(g, behind, h - .5, h); sheet(g, [...line, ...[...behind].reverse()], h);
  };
  run(P.OUTFIELD, P.FENCE); run(P.RIGHT, P.CORNER_FENCE);
  // boards stand on the inner face, facing home
  const hang = (a, b, from, to, lo, hi, color) => { const L = length(a, b), n = [(b[1] - a[1]) / L * .06, (a[0] - b[0]) / L * .06], q = t => { const [u, v] = mix(a, b, t / L); return [u - n[0], v - n[1]]; }; plain(g, color, .8); curtain(g, [q(from), q(to)], lo, hi); };
  const [, , c, l, m, r] = P.OUTFIELD;
  [[8, 30, 1], [33, 52, 0], [56, 76, 5], [80, 98, 2], [104, 124, 6], [130, 152, 1]].forEach(([a, b, k]) => hang(c, l, a, b, .7, 9.1, BOARDS[k]));
  [[12, 38, 1], [43, 67, 0], [70, 93, 1], [96, 120, 2], [122, 146, 3], [149, 170, 4]].forEach(([a, b, k]) => hang(m, r, a, b, .7, 9.1, BOARDS[k]));
  const [, , , , a, b] = P.RIGHT; [[4, 22, 5], [25, 44, 2]].forEach(([p, q, k]) => hang(a, b, p, q, .7, 6.9, BOARDS[k]));
  // foul poles, with the mesh wing on the fair side
  for (const [k, [u, v]] of Object.entries(P.POLES)) { plain(g, CAP, .6); g.cyl(u, 22.3, v, .35, 44.6, 10); const s = k === 'left' ? -1 : 1; for (let y = 12; y < 44; y += 4) g.bar([u, y, v], [u + s * 1.4, y, v + 1.4], .05, 4, 1, true); g.bar([u + s * 1.4, 12, v + 1.4], [u + s * 1.4, 44, v + 1.4], .06, 4, 1, true); }
}
function bullpens(g) {
  const [a, b, c, d] = P.PENS, at = (s, t) => { const p = mix(a, d, s), q = mix(b, c, s); return mix(p, q, t); }, cell = (s0, s1, t0, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
  plain(g, TURF[0], .97); sheet(g, [a, b, c, d].map(q => q), -.05);
  for (const [s0, s1] of [[.03, .47], [.53, .97]]) { plain(g, CLAY, .98); sheet(g, cell(s0, s0 + .09, .3, .85), .03); sheet(g, cell(s1 - .13, s1, .3, .85), .03); plain(g, '#4a5a6c'); sheet(g, cell(s0 + .14, s0 + .3, .04, .2), 7); for (const s of [s0 + .14, s0 + .3]) { const [u, v] = at(s, .2); metal(g).cyl(u, 3.5, v, .18, 7, 8); } plain(g, '#4b4f52'); const p = at(s0 + .15, .09), q = at(s0 + .29, .09); g.bar([p[0], 1.5, p[1]], [q[0], 1.5, q[1]], .5, 4, 1, true); }
  metal(g, RAIL); guard(g, [at(.5, 0), at(.5, 1)], 0, { tall: 8, bars: 3 });
  concrete(g); curtain(g, [b, c], -1, DECK); curtain(g, [a, b], -1, DECK); concrete(g, .97); curtain(g, [c, d], -1, DECK - 6);
  guard(g, [a, b, c], DECK);
}

// ---- seating: treads and risers, then a chair at a time
const AISLE = 32;
function seating(g) {
  const chairs = [];
  for (const [name, b] of Object.entries(P.BLOCKS)) {
    let below = null;
    b.tiers.forEach(([d0, d1, h], k) => {
      const front = P.tierLine(b, d0), back = P.tierLine(b, d1), seatRow = k < b.seats;
      for (let i = 1; i < front.length; i++) {
        const cut = name === 'main' && k < 5 && dugoutSpan(i); // the dugout roof is here instead
        // the padded wall already covers the first riser
        if (k) { concrete(g, seatRow ? .97 : 1.06); for (const [s, t] of cut || [[0, 1]]) if (t > s) curtain(g, [mix(front[i - 1], front[i], s), mix(front[i - 1], front[i], t)], below, h); }
        concrete(g, seatRow ? 1.01 : 1.1);
        const pieces = cut ? cut.map(([s, t]) => [mix(front[i - 1], front[i], s), mix(front[i - 1], front[i], t), mix(back[i - 1], back[i], t), mix(back[i - 1], back[i], s)]) : [[front[i - 1], front[i], back[i], back[i - 1]]];
        for (const q of pieces) if (length(q[0], q[1]) > .1) sheet(g, q, h);
      }
      below = h;
      if (!seatRow) { terrace(g, front, back, h, name, k); return; }
      for (let i = 1; i < front.length; i++) {
        const a = front[i - 1], c = front[i], L = length(a, c), dir = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], out = [dir[1], -dir[0]], base = P.tierLine(b, 0), A = base[i - 1], lap = (q) => (q[0] - A[0]) * dir[0] + (q[1] - A[1]) * dir[1], long = length(base[i - 1], base[i]) > 40, cut = name === 'main' && k < 5 && dugoutSpan(i);
        const n = Math.floor((L - 4) / 1.72); if (n < 1) continue;
        for (let j = 0; j < n; j++) {
          const s = 2 + (L - 4 - n * 1.72) / 2 + (j + .5) * 1.72, p = [a[0] + dir[0] * s, a[1] + dir[1] * s], along = lap(p);
          if (long && Math.abs((along + AISLE / 2) % AISLE - AISLE / 2) < 2.4) continue;
          if (cut && !cut.some(([x, y]) => s / L > x && s / L < y)) continue;
          chairs.push([p, dir, out, h]);
        }
        // a half step in each aisle
        if (long) for (let s = 0; s < length(base[i - 1], base[i]) + 1; s += AISLE) { const p = [A[0] + dir[0] * s + out[0] * (d1 - .7), A[1] + dir[1] * s + out[1] * (d1 - .7)]; if (cut && !cut.some(([x, y]) => { const f = lap(p) / length(base[i - 1], base[i]); return f >= x && f <= y; })) continue; if (k < b.seats - 1) { concrete(g, 1.12); g.box(p[0], h + .27, p[1], 3.6, .54, 1.4, 0, Math.atan2(-dir[1], dir[0])); } }
      }
    });
    // the back of the last tier drops to the concourse behind it
    const d = b.tiers.at(-1)[1]; concrete(g); curtain(g, P.tierLine(b, d), Math.min(below, DECK), Math.max(below, DECK));
  }
  // seats and backs: two folded sheets each, which is all that shows between two rows
  for (const [[u, v], [a, b], [p, q], h] of chairs) {
    const at = (s, d, y) => [u + a * s + p * d, h + y, v + b * s + q * d];
    g.set(SEAT, .62, .05); g.quad(at(-.74, 1.15, 1.42), at(.74, 1.15, 1.42), at(.74, 2.35, 1.3), at(-.74, 2.35, 1.3));
    g.quad(at(-.74, 2.35, 1.2), at(.74, 2.35, 1.2), at(.74, 2.72, 2.75), at(-.74, 2.72, 2.75));
  }
  closures(g);
  return chairs.length;
}
// How much of piece i of the main block's line is clear of the dugouts, as shares of its length
function dugoutSpan(i) {
  const { from } = P.BLOCKS.main, a = P.SIDE[from + i - 1], b = P.SIDE[from + i], L = length(a, b);
  for (const [p, q] of P.DUGOUTS) { const s = [p, q].map(e => ((e[0] - a[0]) * (b[0] - a[0]) + (e[1] - a[1]) * (b[1] - a[1])) / L / L).sort((x, y) => x - y); if (L > 60 && s[0] > -.2 && s[1] < 1.2) return [[0, Math.max(0, s[0])], [Math.min(1, s[1]), 1]]; }
  return null;
}
// tables with four stools on the deep tiers, behind a rail
function terrace(g, front, back, h, name, k) {
  for (let i = 1; i < front.length; i++) {
    const L = length(front[i - 1], front[i]), n = Math.floor(L / 9.5); if (L < 9) continue;
    for (let j = 0; j < n; j++) {
      const t = (j + .5) / n, [u, v] = mix(mix(front[i - 1], front[i], t), mix(back[i - 1], back[i], t), .52), turn = Math.atan2(front[i - 1][1] - front[i][1], front[i][0] - front[i - 1][0]);
      g.push(u, h, v, 0, turn); metal(g, '#6f7577'); g.box(0, 2.45, 0, 4.2, .14, 2.2).box(0, 1.2, 0, .3, 2.4, .3);
      g.set(SEAT, .62, .05); for (const s of [-1.25, 1.25]) for (const w of [-1.9, 1.9]) g.box(s, 1.5, w, 1.3, .12, 1.2).box(s, 2.1, w + Math.sign(w) * .6, 1.3, 1.1, .1); g.pop();
    }
  }
  if (name !== 'left' || k) guard(g, front, h, { tall: 2.8, every: 9 });
}
function closures(g) {
  // stepped ends of the three blocks, seen from the aisles between them
  const stair = (line, tiers, foot) => { concrete(g, 1.02); tiers.forEach(([d0, d1, h]) => { const [a, b] = [line(d0), line(d1)]; curtain(g, [a, b], foot, h); }); };
  const { right, main, left } = P.BLOCKS;
  stair(d => P.tierLine(right, d).at(-1), right.tiers, 0); stair(d => P.tierLine(main, d)[0], main.tiers, 0); stair(d => P.tierLine(main, d).at(-1), main.tiers, 0); stair(d => P.tierLine(left, d)[0], left.tiers, 0); stair(d => P.tierLine(left, d).at(-1), left.tiers, 0); stair(d => P.tierLine(right, d)[0], right.tiers, 0);
}
function dugouts(g) {
  const r = rng(26);
  for (const [a, b] of P.DUGOUTS) {
    const L = length(a, b), dir = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; g.push(a[0], 0, a[1], 0, Math.atan2(-dir[1], dir[0])); // +z points at the field
    const D = -P.DUGOUT_DEEP, F = P.DUGOUT;
    concrete(g, .9); g.box(L / 2, F - .2, D / 2, L, .4, -D); plain(g, '#26392f'); g.box(L / 2, 1, D, L, 9, .5); concrete(g, .9); g.box(0, .8, D / 2, .6, 8.6, -D).box(L, .8, D / 2, .6, 8.6, -D);
    plain(g, PAD); g.box(L / 2, 5.25, D / 2 - .2, L + .8, .6, -D - .6); plain(g, '#4f9a45', .6); g.box(L / 2, 5.25, -.2, L + .8, .62, .2);
    metal(g); for (let x = 0; x <= L; x += L / 6) g.box(Math.min(Math.max(x, .5), L - .5), 1, -1, .4, 8.4, .4);
    g.set(WOOD, .85); g.box(L / 2, F + 1.5, D + 2, L - 6, .25, 1.6); plain(g, '#4b4f52'); for (let i = 0; i < 22; i++) if (r() < .8) g.box(3 + i * (L - 6) / 21, F + 5, D + .5, .9, 1.1, .5);
    guard(g, [[1, -.2], [L - 1, -.2]], 0, { tall: 3.2, bars: 3 }); g.pop();
  }
}

// ---- the concourse: one slab a story over the grass, with its bare edges closed
// The plaza by the water tower goes with the outfield, cut off along a line level with the corner of the wall
const SLAB = P.deck(), SEAM = [-289.9, SLAB[0][1]], TURNING = SLAB.findIndex(([u, v]) => u === SEAM[0] && v > SEAM[1]);
function concourse(g) {
  concrete(g, 1.06); sheet(g, [...SLAB.slice(0, TURNING), SEAM], DECK);
  concrete(g, .95); curtain(g, [[-289.9, -65.4], [-180, -65.4], [-180, -105.3]], -6, DECK);
  concrete(g, .98); curtain(g, P.POOL.slice(0, 2), 0, DECK); curtain(g, [P.POOL[1], [140.5, 439.7], [128.2, 438.3], [116.9, 426.5], [111.9, 422.3]], -2, DECK);
  guard(g, [[128.2, 438.3], [140.5, 439.7]], DECK); guard(g, [[-289.9, -65.4], [-242, -65.4]], DECK);
  stairs(g, P.STAIRS[0]);
}
function plaza(g) {
  concrete(g, 1.06); sheet(g, [SEAM, ...SLAB.slice(TURNING), SLAB[0]], DECK);
  const edge = [[-289.9, 250.3], [-300, 252], [-300, 275], ...P.PLAZA_EDGE, [-190.3 - 21 * .5077, 309.9 + 21 * .8615]];
  concrete(g, .95); curtain(g, edge, -9, DECK); concrete(g); curtain(g, [edge.at(-2), edge.at(-1), P.RIGHT[0]], P.CREEK_BED - 2, [DECK, DECK, P.CORNER_FENCE]);
  guard(g, edge.slice(2), DECK); stairs(g, P.STAIRS[1]);
}
// a flight down to the plaza off Patton Street
function stairs(g, [top, foot, v0, v1, low]) {
  const n = Math.round((DECK - low) / .5), run = (top - foot) / n;
  for (let i = 0; i < n; i++) { concrete(g, i & 1 ? 1.03 : .96); const h = DECK - (i + 1) * (DECK - low) / n, u = top - i * run; sheet(g, [[u, v0], [u, v1], [u - run, v1], [u - run, v0]], h); g.quad([u, h, v0], [u, h, v1], [u, h + (DECK - low) / n, v1], [u, h + (DECK - low) / n, v0]); }
  concrete(g); for (const v of [v0, v1]) curtain(g, [[top, v], [foot, v]], low - 6, [DECK, low]);
  const y = u => low + (DECK - low) * (u - foot) / (top - foot); for (const v of [v0, (2 * v0 + v1) / 3, (v0 + 2 * v1) / 3, v1]) guard(g, [[top, v], [foot, v]], y, { tall: 3, bars: 1, every: 12 });
}

// ---- the right-field corner: three tiers of tables, the bar and the water tower
function corner(g) {
  let below = P.CORNER_FENCE;
  for (const [d0, d1, h] of P.TERRACES) { const a = P.terraceLine(d0), b = P.terraceLine(d1); concrete(g, .98); curtain(g, a, Math.min(below, h - .1), h); concrete(g, 1.1); sheet(g, [...a, ...b.slice().reverse()], h); terrace(g, a, b, h, 'corner', 1); below = h; }
  concrete(g); curtain(g, P.terraceLine(21), below, DECK); guard(g, P.terraceLine(21), DECK);
  const end = P.TERRACES.map(([d0, d1]) => [P.terraceLine(d0).at(-1), P.terraceLine(d1).at(-1)]); end.forEach((q, i) => curtain(g, q, P.CREEK_BED - 2, P.TERRACES[i][2]));
  // Watering hole: a counter and shelves under a thin flat roof on posts
  const roof = P.BAR; metal(g); block(g, roof, 27.6, 29.6, false); g.set(ROOF, .92, 0, 0, 15); sheet(g, roof, 29.6); // pale in the 2025 aerial
  plain(g, WOOD); sheet(g, roof, 27.55);
  for (const [u, v] of [[-258, 289], [-241, 289], [-226, 303], [-212, 318], [-211, 334], [-220, 346], [-258, 324]]) metal(g).cyl(u, 22.8, v, .4, 9.6, 8);
  plain(g, '#4b4038'); block(g, [[-252, 294], [-238, 294], [-222, 310], [-222, 326], [-252, 316]], DECK, 21.5); plain(g, '#2b2d2f'); block(g, [[-247, 300], [-238, 300], [-229, 309], [-229, 318], [-247, 311]], DECK, 27.5);
  const [u, v] = P.TANK; g.push(u, 0, v);
  concrete(g); g.cyl(0, DECK + .6, 0, 11, 1.2, 8); metal(g, STEEL); g.truss(DECK + 1, 45.7, 10.2, 7, 4, 3, .55);
  metal(g, '#55595b'); g.cyl(0, 45.5, 0, 11, .5, 24); const ring = [...Array(17)].map((_, i) => [10.7 * Math.cos(i * Math.PI / 8), 10.7 * Math.sin(i * Math.PI / 8)]); guard(g, ring, 45.7, { tall: 3.4, every: 20 });
  g.set(GALV, .42, .75, 0, 5); g.cyl(0, 53.5, 0, 8.3, 15.6, 28); for (const y of [48, 51.5, 55, 58.5, 61]) g.cyl(0, y, 0, 8.42, .22, 28); g.set(shade(GALV, .8), .5, .6, 0, 5); g.cyl(0, 63.3, 0, 9, 4, 24, .03); g.pop();
}

// ---- light poles, scoreboard and batter's eye
function lights(g, poles) {
  for (const [u, v, h] of poles) {
    const low = h > 110 ? 54 : DECK, dir = Math.atan2(-u, 150 - v); g.set('#a4a8a8', .45, .6, 0, 5);
    g.cyl(u, (low + h) / 2, v, 1.15, h - low, 14, .62); g.push(u, 0, v, 0, dir);
    for (const y of h > 110 ? [h - 3.6, h - 7.2, h - 12.4, h - 16] : [h - 3, h - 7]) { metal(g, '#6b7072'); g.box(0, y, .5, 17, .35, .5); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 2.9; g.set('#3a3d3f', .5, .4); g.box(x, y + .9, 1.1, 2.2, 1.5, 1.1, .35); g.set('#d9dee0', .2, .1, -.9); g.box(x, y + .78, 1.68, 1.9, 1.2, .08, .35); } }
    metal(g, '#6b7072'); g.box(0, low + 5, -1.6, 3, 7, 1.6); for (let y = low + 12; y < h - 14; y += 3.2) g.box(.9, y, 0, .8, .1, .1); g.pop();
  }
}
// Tennessee's outline as the board steps it off: feet along from its left end, and up from its foot
export const OUTLINE = [[0, 0], [90.2, 0], [90.2, 3.4], [93, 3.4], [93, 8.2], [97, 8.2], [97, 10.9], [102, 10.9], [102, 13.2], [108.5, 13.2], [108.5, 16.2], [115, 16.2], [115, 19.6], [120.6, 19.6], [120.6, 23], [124, 23], [124, 27.2],
  [12.7, 27.2], [12.7, 25.2], [10, 25.2], [10, 20.4], [7.9, 20.4], [7.9, 15.7], [4.8, 15.7], [4.8, 12.9], [2.9, 12.9], [2.9, 8.4], [0, 8.4]];
const boardTurn = Math.atan2(-P.BOARD.way[1], P.BOARD.way[0]);
function scoreboard(g) {
  const { from: [u, v], low, posts } = P.BOARD; g.push(u, low, v, 0, boardTurn);
  const s = new T.Shape(OUTLINE.map(q => new T.Vector2(...q))), body = new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }); body.translate(0, 0, -3); metal(g, '#26282a'); g.add(body.index ? body.toNonIndexed() : body);
  for (const x of posts) { metal(g, STEEL); g.box(x, (P.CREEK_BED + 26 - low) / 2 - 12, -1.6, 2.6, low + 24, 2.4); metal(g, '#26282a'); g.box(x, 13, -3.4, 1.4, 25, .8); }
  metal(g, '#26282a'); g.box(66, 28.2, -1, 70, .5, .5); for (let x = 34; x < 100; x += 11) g.box(x, 27.8, -1, .3, 1.4, .3); g.pop();
}
function battersEye(g) {
  const [[a, v], [b]] = P.EYE; metal(g, STEEL); for (let u = a + 1; u <= b; u += (b - a - 2) / 6) { g.box(u, 18, v + 1.4, .7, 36, .7); g.bar([u, 22, v + 1.6], [u, 0, v + 10], .3, 4, 1, true); }
  g.set('#1d3027', .7, .15, 0, 5); g.box((a + b) / 2, 23.4, v + .7, b - a, 26.4, .5); g.set('#26392f', .7, .15); for (let u = a + .7; u < b; u += 1.4) g.quad([u, 10.2, v + .4], [u + .7, 10.2, v + .4], [u + .7, 36.6, v + .4], [u, 36.6, v + .4]);
}

// ---- shops along Jackson Avenue, and the clubhouse on its legs over the way in
const brick = (g, k = 1) => g.set(shade(BRICK, k), .93, 0, 0, 16);
const pane = (g, r, x0, x1, y0, y1, z, cols, bar = .25) => { // glass between dark bars
  const w = (x1 - x0) / cols; for (let i = 0; i < cols; i++) { const on = r() < .12; g.set(on ? '#352f27' : GLASS[(r() * 4) | 0], .1, .5, on ? -.35 : 0); g.quad([x0 + i * w, y0, z], [x0 + (i + 1) * w, y0, z], [x0 + (i + 1) * w, y1, z], [x0 + i * w, y1, z]); }
  metal(g, '#232527'); for (let i = 0; i <= cols; i++) g.box(x0 + i * w, (y0 + y1) / 2, z + .1, bar, y1 - y0, .3); for (const y of [y0, y1]) g.box((x0 + x1) / 2, y, z + .1, x1 - x0, bar, .3);
};
const slats = (g, x0, x1, y0, y1, z, r) => { metal(g, '#3b2f2a'); g.quad([x0, y0, z - .25], [x1, y0, z - .25], [x1, y1, z - .25], [x0, y1, z - .25]); for (let x = x0 + .4; x < x1 - .4; x += 1.25) if (r() < .72) { brick(g, 1.3); g.box(x + .3, (y0 + y1) / 2, z - .05, .55, y1 - y0, .4); } };
const TOP = 36;
function shops(g) {
  const r = rng(1892);
  // street wall, from the corner by Patton Street up to the clubhouse: six glazed bays between brick piers
  const wall = (a, b, base, bays, band = 4) => face(g, a, b, L => {
    brick(g); g.box(L / 2, (base + TOP - band) / 2, -.9, L, TOP - band - base, 1); metal(g); g.box(L / 2, TOP - band / 2, -.7, L + .3, band, 1.2);
    for (let x = 0; x < L; x += 9.4) g.set('#232527', .6, .3).box(x, TOP - band / 2, -.08, .12, band, .06);
    for (const [x0, x1, y0, y1, kind] of bays) kind === 'slats' ? slats(g, x0, x1, y0, y1, 0, r) : (pane(g, r, x0, x1, y0, y1, -.3, Math.max(2, Math.round((x1 - x0) / 5))), kind === 'tall' && (metal(g, '#4a4d50'), g.box((x0 + x1) / 2, y0 + (y1 - y0) * .52, -.15, x1 - x0, 3.4, .3), g.box((x0 + x1) / 2, y0 + 10.5, 1.4, 12.4, .5, 3.4)));
  });
  const W = P.SHOPS.west, bay = 30, first = 6;
  // seen from the street the wall runs from Florida Street on the left to Patton Street on the right
  const west = [...Array(6)].flatMap((_, i) => { const x = 27.3 + i * bay, g0 = -1 + (5 - i) * .8; return [[x + first - 3, x + first + 22, g0, 21.5, 'tall'], [x + first - 3, x + first + 22, 23.5, 29.5, 'slats']]; });
  wall([-62.5, -153], [-271.8, -153], -8, west);
  wall([-271.8, -153], [-271.8, -105.3], -8, [[5, 23, -1.5, 21.5, 'tall'], [26, 44, -1.5, 21.5, 'tall'], [5, 44, 23.5, 29.5, 'slats']]);
  wall([-271.8, -105.3], [-62.5, -105.3], -8, [...Array(6)].map((_, i) => [14 + i * 32, 36 + i * 32, 22, 30, 'slats']));
  wall([181.5, -153], [62.5, -153], 0, [[5, 34, 8, 28.5, 'slats'], [39, 65, 9, 28.5, 'slats'], [70, 95, 9.5, 28.5, 'slats']]);
  wall([181.5, -133.2], [181.5, -153], 6, []); wall([207.7, -133.2], [181.5, -133.2], 8, [[6, 20, 18, 28, 'glass']]); wall([207.7, -153], [207.7, -133.2], 8, []);
  wall([278.2, -153], [207.7, -153], 8, [[6, 31, 19.5, 29, 'glass'], [36, 61, 18.5, 29, 'glass']]);
  wall([278.2, -98.2], [278.2, -153], 10, [[11, 44, 18.2, 29.5, 'tall']]); wall([62.5, -98.2], [278.2, -98.2], 10, [[20, 60, 19, 29, 'slats'], [90, 130, 19, 29, 'slats'], [160, 200, 19, 29, 'slats']]);
  wall([-62.5, -105.3], [-62.5, -153], -8, []); wall([62.5, -153], [62.5, -98.2], 0, []);
  for (const ring of Object.values(P.SHOPS)) { g.set(ROOF, .92, 0, 0, 15); sheet(g, ring, TOP - .8); }
  metal(g, '#4a4e50'); for (let x = 183; x < 207.5; x += 2) g.box(x, 13.5, -152.6, .18, 13, .18); g.box(194.6, 20, -152.6, 26, .4, .4);
  equipment(g, [[-150, -128], [-190, -130], [-120, -125], [110, -122], [140, -118]], TOP - .8);
  // kitchens and washrooms under the canopies' far ends
  for (const ring of Object.values(P.KITCHENS)) for (const [a, b] of [[ring, 0]]) {
    brick(g, 1.02); block(g, a, DECK - .5, 31, false); metal(g); const o = outward(a); curtain(g, [...o, o[0]], 31, 34); g.set(ROOF, .92, 0, 0, 15); sheet(g, a, 33.2);
    for (const [p, q] of sides(a)) if (length(p, q) > 35) face(g, p, q, L => { plain(g, '#26282a'); for (let x = 5; x + 9 < L; x += 12.5) g.box(x + 4.5, 23.6, .1, 9, 7, .3); metal(g, '#6f7577'); for (let x = 5; x + 9 < L; x += 12.5) g.box(x + 4.5, 19.9, .9, 9, .4, 1.8); });
  }
}
function equipment(g, spots, h) {
  for (const [u, v] of spots) g.roofUnit(() => { metal(g, '#a3a7a6'); g.box(u, h + 2.4, v, 9, 4.8, 6.4); metal(g, '#55595b'); g.cyl(u - 2, h + 4.95, v, 1.7, .3, 12).cyl(u + 2, h + 4.95, v, 1.7, .3, 12); });
}
const UP = 38.5, EAVE = 57; // the club level's floor, and the underside of the canopy next to the clubhouse
function clubhouse(g) {
  const r = rng(905), [x0, x1, z0, z1] = [-62.5, 62.5, -152.5, -76.9];
  // the wall under it on Jackson Avenue follows the hill
  concrete(g, .74); g.box(0, 6, z0 + .6, x1 - x0, 26, 1.2); metal(g); g.box(-48, 1.5, z0 - .1, 15, 9, .5);
  for (let u = x0 + 6; u <= x1; u += 28) for (const v of [z0 + 6, -118, -84]) metal(g, STEEL).box(u, 27, v, 1.6, 18.5, 1.6);
  brick(g); g.box(0, 25.5, -132, 78, 15, 10); face(g, [-39, -126.9], [39, -126.9], L => { plain(g, '#26282a'); for (let x = 3; x + 10 < L; x += 14.5) g.box(x + 5, 24, .1, 10, 7.5, .4); });
  metal(g, '#3a3e41'); g.box(0, UP - 1.6, (z0 + z1) / 2, x1 - x0, 3.2, z1 - z0);
  // club level: dark ribbed metal and a run of windows, both toward the street and the field
  const upper = (a, b, sill, head) => face(g, a, b, L => { metal(g); g.box(L / 2, (UP + 57.6) / 2, -.6, L, 57.6 - UP, 1); metal(g, '#383c3f'); for (let x = .8; x < L; x += 1.6) g.box(x, (UP + EAVE) / 2, 0, .22, EAVE - UP, .22); pane(g, r, 4, L - 4, sill, head, .2, Math.round((L - 8) / 5.2)); });
  upper([x1, z0], [x0, z0], UP + 1, 53); upper([x0, -90], [x1, -90], UP + 2.6, 48.2); upper([x0, z0], [x0, -90], UP + 2.6, 48.2); upper([x1, -90], [x1, z0], UP + 2.6, 48.2);
  guard(g, [[x0, z1 - .6], [x1, z1 - .6]], UP); for (let i = 0; i < 34; i++) { g.set(SEAT, .62, .05); g.box(-58 + i * 3.5, UP + 1.6, -81, 1.7, .3, 1.5).box(-58 + i * 3.5, UP + 2.4, -82, 1.7, 1.6, .2); }
  canopyRoof(g, P.CLUBHOUSE, 57.6, 1.8);
  equipment(g, [[-40, -135], [0, -136], [40, -135]], 59.4);
}
// a thin roof with a boarded underside. Heights may follow the plan
function canopyRoof(g, ring, low, thick) {
  const y = typeof low === 'function' ? low : () => low, up = (u, v) => y(u, v) + thick, o = outward(ring), line = [...o, o[0]];
  g.set(ROOF, .9, 0, 0, 15); sheet(g, ring, up); metal(g); curtain(g, line, line.map(q => y(...q)), line.map(q => up(...q))); g.set(WOOD, .8, 0, -.25, 3); sheet(g, ring, y);
}
// The canopies fall three feet from the clubhouse to their far ends, 169 feet away along first base
export const eave = (u, v) => EAVE - .0185 * Math.max(0, (Math.abs(u) - 62.7 + v + 76.9) * Math.SQRT1_2);
function porches(g) {
  const r = rng(57);
  // s runs along the front from the clubhouse, t back from it. The first-base side was read off a photograph:
  // dark club rooms, then pale panels over the suites' doors, then an open porch. Third base repeats it
  for (const [ring, u0, turn, L, m] of [[P.CANOPY.west, -62.7, -Math.PI * .75, 169.4, 1], [P.CANOPY.east, 62.7, -Math.PI * .25, 201.4, -1]]) {
    g.push(u0, 0, -76.9, 0, turn);
    const box = (s0, s1, y0, y1, t0, t1) => g.box((s0 + s1) / 2, (y0 + y1) / 2, m * (t0 + t1) / 2, s1 - s0, y1 - y0, Math.abs(t1 - t0)), club = 76, full = L - 30, under = s => EAVE - .0185 * s;
    // upper floor, its ribbon board, and the balcony's rail
    metal(g, '#4b4f51'); box(0, L - 4, UP - 2.4, UP, 3, 57); g.set('#1c2740', .35, .1, -.9); box(3, L - 28, 36.4, 39.9, 2.7, 3); plain(g, '#26282a'); box(L - 26, L - 6, 36.4, 39.9, 2.8, 3);
    guard(g, [[0, m * 3.4], [L - 4, m * 3.4], [L - 4, m * 56]], UP, { bars: 3 });
    for (let s = 20; s < L; s += 23.3) { metal(g, STEEL); box(s - .8, s + .8, DECK, UP - 2.4, 9, 10.6); box(s - .8, s + .8, DECK, UP - 2.4, 40, 41.6); }
    for (let s = full + 1; s < L - 6; s += 18) { g.set(WOOD, .8, 0, 0, 3); box(s - .7, s + .7, UP, under(s), 12, 13.4); }
    const back = (s0, s1, y0, t0, t1) => { const n = Math.max(1, Math.round((s1 - s0) / 14)); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n; box(a, b, y0, under(b), t0, t1); } };
    metal(g); back(0, club, 51.4, 26, 27); box(0, club, UP, 44, 26, 27); metal(g, '#3c4043'); for (let s = 1; s < club; s += 1.7) { box(s, s + .24, 51.4, under(s), 25.8, 26); box(s, s + .24, UP, 44, 25.8, 26); }
    metal(g, '#8f8d86'); back(club, full, 50.2, 26, 27); metal(g, '#9c9a93'); for (let s = club + 1; s < full; s += 2.2) box(s, s + .3, 50.2, under(s), 25.7, 26);
    // from here x runs so that the glass faces the field on either side
    g.push(0, 0, m * 26, 0, m > 0 ? Math.PI : 0); const flip = m > 0 ? -1 : 1, span = (s0, s1) => flip > 0 ? [s0, s1] : [-s1, -s0];
    for (let s = 2; s + 11 < club; s += 12.3) pane(g, r, ...span(s, s + 11), 44, 51.3, .05, 2);
    for (let s = club; s + 12 < full + 2; s += (full - club) / Math.round((full - club) / 15)) { const [a, b] = span(s + 1.4, Math.min(s + 13.5, full)); metal(g, '#4a4038'); const [p, q] = span(s - 1, s + 1); g.box((p + q) / 2, (UP + 50.2) / 2, .4, 2, 50.2 - UP, 1.6); pane(g, r, a, b, UP, 50.1, 0, 3); } g.pop();
    metal(g); back(0, full, UP, 56, 57); box(full - .5, full + .5, UP, under(full), 26, 57); box(-.5, .5, UP, EAVE, 14, 57);
    for (let i = 0; i < Math.floor(L / 3.4); i++) for (const t of [7.4, 10.4]) { const s = 2 + i * 3.4; if (s > L - 6) continue; g.set(SEAT, .62, .05); box(s, s + 1.7, UP + 1.3, UP + 1.6, t, t + 1.5); box(s, s + 1.7, UP + 1.5, UP + 3, t + 1.5, t + 1.7); }
    // stands and counters along the back of the concourse
    brick(g, .95); box(4, L * .55, DECK, UP - 2.4, 50, 56); g.set('#3a3128', .6, .05, -.3); for (let s = 8; s + 12 < L * .55; s += 16) box(s, s + 12, DECK + 3.5, DECK + 11, 49.7, 50);
    g.pop(); canopyRoof(g, ring, eave, 1.5);
  }
  for (const spot of [[-118, -90], [-150, -56], [118, -90], [150, -58], [180, -28]]) equipment(g, [spot], eave(...spot) + 1.4);
}

// ---- First Creek under the right-field fence, its far bank and the greenway
function creekside(g) {
  const { creek, LEDGE, BED, BANK, WALK, CREEK_BED: low, CREEK_END: end } = P, r = rng(1791), long = 545;
  concrete(g, 1.02); sheet(g, [creek(0, .9), creek(176, .9), P.OUTFIELD[4], creek(200, 1), creek(200, LEDGE), creek(0, LEDGE)].filter((_, i) => i !== 2), -.3);
  concrete(g, .92); curtain(g, [creek(-1, LEDGE), creek(long, LEDGE)], low - 3, -.3); guard(g, [creek(178, LEDGE - .5), creek(long, LEDGE - .5)], -.3, { tall: 4 });
  curtain(g, [creek(0, 0), creek(0, LEDGE)], low - 3, -.3);
  // five planted steps of rough stone up to the walk
  const steps = 5; for (let i = 0; i < steps; i++) { const s0 = BED + (BANK - BED) * i / steps, s1 = BED + (BANK - BED) * (i + 1) / steps, h = low + 4 + (DECK - low - 4.6) * (i + 1) / steps, was = i ? low + 4 + (DECK - low - 4.6) * i / steps : low - 3; g.set('#7d766a', .96, 0, 0, 13); curtain(g, [creek(1, s0), creek(end - 34, s0)], was, h); plain(g, '#5f5a43', .98); sheet(g, [creek(1, s0), creek(end - 34, s0), creek(end - 34, s1), creek(1, s1)], h); g.set('#7d766a', .96, 0, 0, 13); curtain(g, [creek(end - 34, s0), creek(end - 34, s1)], low - 3, h); }
  for (let i = 1; i < steps; i++) for (let t = 5; t < end - 40; t += 8.5) if (r() < .8) { const [u, v] = creek(t + r() * 3, BED + (BANK - BED) * (i - .45) / steps), h = low + 4 + (DECK - low - 4.6) * i / steps, k = 1.2 + r() * .9; plain(g, ['#4d5b2f', '#5d6535', '#6b6338'][(r() * 3) | 0], .98); g.sph(u, h + k * .7, v, k, 6, 4, .9, 0, r() * 6); }
  concrete(g, 1.08); const walk = [creek(0, BANK), creek(end - 34, BANK), creek(end - 34, WALK), creek(0, WALK)]; sheet(g, walk, DECK); concrete(g, .96); curtain(g, [walk[0], walk[1], walk[2], walk[3]], DECK - 2, DECK); guard(g, [creek(0, BANK + .5), creek(end - 45, BANK + .5)], DECK);
  // the yard and drive behind center field
  g.set('#8e877a', .97, 0, 0, 5); sheet(g, P.YARD, -.06);
  for (const ring of P.SHEDS) { g.set('#8b8374', .92, 0, 0, 15); block(g, ring, -1, 11, false); g.set(ROOF, .92, 0, 0, 15); sheet(g, ring, 11); metal(g); const o = outward(ring); curtain(g, [...o, o[0]], 10.6, 11.4); }
}

export function ballparkField() { return ft(g => field(g)); }
// Three meshes, each small enough for the exporter to keep whole in one block (260 m along the map's axes)
export const standsGeometry = () => ft(g => { sideWalls(g); g.chairs = seating(g); dugouts(g); concourse(g); porches(g); lights(g, P.LIGHTS.slice(0, 4)); });
export const streetGeometry = () => ft(g => { shops(g); clubhouse(g); });
export const outfieldGeometry = () => ft(g => { fence(g); bullpens(g); plaza(g); corner(g); lights(g, P.LIGHTS.slice(4)); scoreboard(g); battersEye(g); creekside(g); });
// Everything is drawn in feet around home plate, then set down in meters
export function ft(draw) { const g = new Geo().push(0, FIELD, 0, 0, 0, 0, FT); draw(g); return g.pop(); }

// ---- lettering and the lit board. Letters as strokes, in heights of a capital: [width, ...lines]
const bend = (x, y, rx, ry, from, to, n = 12) => [...Array(n + 1)].map((_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
export const LETTERS = {
  A: [.96, [[.03, 0], [.48, 1], [.93, 0]], [[.2, .3], [.76, .3]]], C: [.96, bend(.52, .5, .45, .46, 45, 315, 18)], D: [.94, [[.07, .05], [.07, .95], [.42, .95], ...bend(.42, .5, .45, .45, 90, -90), [.07, .05]]],
  E: [.76, [[.72, .95], [.07, .95], [.07, .05], [.72, .05]], [[.07, .51], [.62, .51]]], H: [.94, [[.07, 0], [.07, 1]], [[.87, 0], [.87, 1]], [[.07, .51], [.87, .51]]], K: [.92, [[.07, 0], [.07, 1]], [[.86, 1], [.07, .4]], [[.34, .6], [.88, 0]]],
  L: [.74, [[.07, 1], [.07, .05], [.7, .05]]], N: [.98, [[.07, 0], [.07, 1], [.91, 0], [.91, 1]]], O: [1.06, bend(.53, .5, .46, .46, 0, 360, 24)], P: [.84, [[.07, 0], [.07, .95], [.45, .95], ...bend(.47, .7, .3, .25, 90, -90), [.07, .45]]],
  R: [.9, [[.07, 0], [.07, .95], [.45, .95], ...bend(.47, .71, .3, .24, 90, -90), [.07, .47]], [[.48, .47], [.86, 0]]], T: [.86, [[0, .95], [.86, .95]], [[.43, .95], [.43, 0]]], V: [.94, [[.02, 1], [.47, 0], [.92, 1]]], Y: [.92, [[.02, 1], [.46, .45], [.9, 1]], [[.46, .45], [.46, 0]]],
  0: [.7, bend(.35, .5, .29, .46, 0, 360, 20)], 2: [.66, [...bend(.33, .7, .27, .26, 160, -30), [.05, .05], [.62, .05]]], 3: [.64, bend(.3, .73, .25, .23, 150, -90), bend(.3, .27, .29, .24, 90, -150)], 4: [.72, [[.52, 0], [.52, .95], [.05, .3], [.7, .3]]], 5: [.66, [[.58, .95], [.12, .95], [.08, .55], ...bend(.31, .32, .28, .28, 110, -150)]], ' ': [.42]
};
export const wide = (text, gap = .16) => [...text].reduce((n, c) => n + LETTERS[c][0] + gap, -gap);
export function strokes(p, text, x, y, size, color, weight = .13, gap = .16) { // baseline at y, canvas y runs down
  p.strokeStyle = color; p.lineWidth = weight * size; p.lineJoin = 'round'; p.lineCap = 'butt';
  for (const c of text) { for (const line of LETTERS[c].slice(1)) { p.beginPath(); line.forEach(([a, b], i) => p[i ? 'lineTo' : 'moveTo'](x + a * size, y - b * size)); p.stroke(); } x += (LETTERS[c][0] + gap) * size; }
}
// a cut-out painted sheet, w by h feet at k pixels a foot, whose lower left corner is at u, y, v, facing along the turn
export function cutout(mesh, name, [u, y, v], turn, w, h, k, draw, glow) {
  const material = paintSign(Math.round(w * k), Math.round(h * k), 'transparent', draw, glow); material.alphaTest = .4;
  const plane = new T.Mesh(new T.PlaneGeometry(w * FT, h * FT), material), c = Math.cos(turn), s = Math.sin(turn);
  plane.position.set((u + c * w / 2) * FT, FIELD + (y + h / 2) * FT, (v - s * w / 2) * FT); plane.rotation.y = turn; plane.name = name; mesh.add(plane);
}
const swoosh = (p, x, y, r, k) => { for (const [color, w, from, to] of [['#c23038', .22, 182, 232], ['#2d56c4', .24, 215, 318]]) { p.strokeStyle = color; p.lineWidth = w * r; p.beginPath(); for (let a = from; a <= to; a += 4) p[a === from ? 'moveTo' : 'lineTo'](x + Math.cos(a * Math.PI / 180) * r * k, y + Math.sin(a * Math.PI / 180) * r); p.stroke(); } };
const NAME = 'COVENANT HEALTH PARK';
function boards(mesh, stands) {
  const { from: [u, v], way: [a, b], low } = P.BOARD, n = [-b * .08, a * .08], at = (x, y) => [u + a * x + n[0], low + y, v + b * x + n[1]], k = 10;
  // blue field, the picture panel in the middle, and plain score lines without a team or a score
  cutout(mesh, 'ballpark_scoreboard', at(0, 0), boardTurn, 124, 27.2, k, p => {
    p.fillStyle = '#17409c'; p.beginPath(); OUTLINE.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x * k, (27.2 - y) * k)); p.fill();
    p.fillStyle = '#0c1d3d'; p.fillRect(25 * k, 1, 51 * k, 27.1 * k); p.fillStyle = '#29603a'; p.fillRect(25 * k, 13 * k, 51 * k, 14.2 * k); p.fillStyle = '#8a5a3c'; p.beginPath(); p.moveTo(50 * k, 26 * k); p.lineTo(37 * k, 18 * k); p.lineTo(50 * k, 14.5 * k); p.lineTo(63 * k, 18 * k); p.fill(); p.fillStyle = '#2f6b40'; p.beginPath(); p.moveTo(50 * k, 23.4 * k); p.lineTo(42 * k, 18.3 * k); p.lineTo(50 * k, 16 * k); p.lineTo(58 * k, 18.3 * k); p.fill();
    p.fillStyle = '#0f2b6e'; p.fillRect(79 * k, 3 * k, 29 * k, 7 * k); p.fillStyle = '#c9d4ee'; for (const [x, y, w] of [[82, 5.6, 22], [80, 14, 18], [80, 18, 13], [12, 6, 10], [9, 14, 12], [7, 20, 14]]) p.fillRect(x * k, y * k, w * k, 1.2 * k);
  }, 2.2);
  const size = 3.7, w = wide(NAME) * size + 4.4;
  cutout(mesh, 'ballpark_name', at(35.6, 28.4), boardTurn, w, 6.4, 24, p => { swoosh(p, 4.6 * 24, 4.2 * 24, 3.4 * 24, 1); strokes(p, NAME, 4.2 * 24, 6.1 * 24, size * 24, '#e6e6e2', .15); }, 2.4);
  // the same name over the club room's windows on the first-base side, where the photographs show it
  const s2 = 2.2, w2 = wide(NAME) * s2 + 3, c = Math.SQRT1_2, along = 62, clear = 25.4;
  cutout(stands, 'ballpark_clubhouse_name', [-62.7 - (along + clear) * c, 52.6, -76.9 + (along - clear) * c], Math.PI / 4, w2, 4.2, 28, p => { swoosh(p, 2.9 * 28, 2.8 * 28, 2.2 * 28, 1); strokes(p, NAME, 2.8 * 28, 4 * 28, s2 * 28, '#e6e6e2', .15); }, 2.4);
  // distances on the fence
  const mark = (text, [x, y], turn) => { const z = 1.9; cutout(mesh, 'ballpark_' + text, [x, 7.1, y], turn, wide(text) * z + .3, 2.1, 40, p => strokes(p, text, 6, 2 * 40, z * 40, '#d8b233', .19), .25); };
  mark('400', [2.9, 399.6], Math.PI); mark('325', [229.3, 224], Math.PI * 1.5); mark('335', [-236.4, 238.3], Math.PI * .756);
}

// What hides the city behind it, inside the shops, the clubhouse and the batter's eye
const spans = list => list.map(([a, b, lo, hi]) => [...a.map(v => v * FT), ...b.map(v => v * FT), FIELD + lo * FT, FIELD + hi * FT]);
export const streetWalls = spans([[[-268, -128], [-66, -128], 0, 33], [[-268, -150], [-268, -108], 0, 33], [[64, -128], [178, -128], 11, 33], [[210, -128], [275, -128], 11, 33], [[-60, -140], [60, -140], 39, 54]]);
export const outfieldWalls = spans([[[-29.5, 402.6], [30, 402.6], 11, 36]]);

export function ballpark(W, add) {
  const put = (g, name, walls) => { const m = add(g, P.HOME[0], 0, P.HOME[1], P.TURN); m.name = name; m.userData.exportAnchor = P.ballparkAnchor; if (walls) { m.material = lit(); m.userData.solidWalls = walls; } return m; };
  put(ballparkField(), 'ballpark_field').castShadow = false;
  const stands = put(standsGeometry(), 'ballpark_stands', []), street = put(streetGeometry(), 'ballpark_street', streetWalls), outfield = put(outfieldGeometry(), 'ballpark_outfield', outfieldWalls);
  boards(outfield, stands);
}
// For walking inside the detailed map: the stair up from the plaza off Patton Street, as [x, y, z, x, y, z, width],
// and what nobody can walk through, as [x, z, x, z, foot, how tall]: the field's wall, and the rails above the creek and the plaza
export const PLAZA_RAIL = [[-300, 275], ...P.PLAZA_EDGE, [-190.3 - 21 * .5077, 309.9 + 21 * .8615]];
export function ballparkWalk() {
  const [, [top, foot, v0, v1, low]] = P.STAIRS, at = (u, v, h) => { const [x, z] = P.place(u, v); return [x, P.height(h), z]; }, middle = (v0 + v1) / 2, { creek, BANK, LEDGE, CREEK_END } = P;
  const decks = [[...at(top, middle, DECK), ...at(foot, middle, low), (v1 - v0) * FT]], fences = [];
  const row = (line, y, tall) => line.slice(1).forEach((b, i) => { const [p, q] = [P.place(...line[i]), P.place(...b)]; if (Math.max(p[1], q[1]) > -1024) fences.push([...p, ...q, P.height(y), tall * FT]); });
  row(P.SIDE, 0, 5); row(P.OUTFIELD, 0, P.FENCE); row(P.RIGHT, 0, P.CORNER_FENCE); row([P.WALL.at(-1), P.SIDE[0]], 0, 9);
  row(PLAZA_RAIL, DECK, 3.5); row(P.terraceLine(21), DECK, 3.5); row([creek(0, BANK), creek(CREEK_END - 45, BANK)], DECK, 3.5); row([creek(178, LEDGE), creek(545, LEDGE)], 0, 4);
  for (const v of [v0, v1]) row([[top, v], [foot, v]], low, DECK - low + 3);
  return [decks, fences];
}
