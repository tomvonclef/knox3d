// The Civic Coliseum's walkways: three spiral ramps, two covered footbridges,
// the raised walk round the plaza and the stair tower beside garage C.
// Plans, floors and roof heights are the 2016 survey's returns, checked
// against the October 2025 aerial. Piers, rails, ribs and the lower turns of
// the ramps, which nothing overhead shows, are estimates
// (references/east-side/coliseum-and-fort.md). Heights in meters above the river.
const RAD = Math.PI / 180;

// An oval ring: two half circles, `half` m either side of the middle, joined
// by straights. Angles are in degrees round the ring. A floor starts `from`
// one angle at `y0` and slopes evenly `to` another. `level` spans are flat.
// The uppermost turn, down to `open`, is only a roof over the one below.
export const RAMPS = [
  { name: 'a', at: [798.62, -427.17], half: 1.4, yaw: 115, r: [3.3, 7.4], open: 600,
    floor: [[240, 36.02], [277, 35.98], [420, 34.6], [600, 33.15], [637, 33.11], [780, 31.73], [960, 30.28], [997, 30.24], [1140, 28.86], [1160, 28.72], [1186, 28.72]],
    doors: [[606, 636], [1160, 1186]], foot: 25.2, legs: [25, 85, 145, 205, 265, 325] },
  { name: 'b', at: [821.2, -431.38], half: 1.4, yaw: 116.5, r: [3.3, 7.4], open: 97,
    floor: [[457, 38.96], [420, 38.9], [285, 37.5], [240, 37.46], [97, 36.05], [60, 36], [-75, 34.61], [-120, 34.57], [-263, 33.16], [-300, 33.11], [-435, 31.72], [-480, 31.68], [-623, 30.27], [-660, 30.2], [-798, 28.71], [-832, 28.71]],
    doors: [[94, 64], [-798, -832]], foot: 26, legs: [25, 85, 145, 205, 265, 325] },
  { name: 'c', at: [867.75, -352.6], half: 1.7, yaw: 119.8, r: [3.5, 7.8], open: 112,
    floor: [[472, 32.82], [420, 32.8], [285, 31.42], [250, 31.35], [112, 30.03], [60, 30], [-72, 28.52], [-110, 28.5], [-248, 27.77], [-286, 27.77]],
    doors: [[-74, -108], [-252, -286]], foot: 22.8, legs: [25, 85, 145, 205, 265, 325] },
];
const WALL = .18, HIGH = 1, SLAB = .28;

export function floorAt(ramp, t) {
  const f = ramp.floor, down = f[0][0] < f.at(-1)[0] ? 1 : -1;
  for (let i = 1; i < f.length; i++) if ((f[i][0] - t) * down >= 0) {
    const [a, y] = f[i - 1], [b, v] = f[i];
    return y + (v - y) * (t - a) / (b - a);
  }
  return f.at(-1)[1];
}

// The point at angle t on the oval of radius r.
export function onRing({ at: [x, z], half, yaw }, t, r) {
  const a = t * RAD, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const d = s * half >= r * c ? r / s : half * c + Math.sqrt(r * r - (half * s) ** 2);
  const u = d * Math.cos(a), v = d * Math.sin(a), C = Math.cos(yaw * RAD), S = Math.sin(yaw * RAD);
  return [x + u * C + v * S, z - u * S + v * C];
}

const between = (t, [a, b]) => t >= Math.min(a, b) && t <= Math.max(a, b);
export function turns(ramp, step) {
  const stops = [...ramp.floor.map(f => f[0]), ...ramp.doors.flat()].sort((a, b) => a - b).filter((v, i, a) => !i || v > a[i - 1]);
  const out = [];
  for (let i = 1; i < stops.length; i++) {
    const n = Math.max(1, Math.round((stops[i] - stops[i - 1]) / step));
    for (let k = 0; k < n; k++) out.push([k, k + 1].map(j => stops[i - 1] + (stops[i] - stops[i - 1]) * j / n));
  }
  return out;
}

// Footbridges in their own frames: s along from the north end, v across.
// `reach` carries a deck past its cover to the ground, on the same slope.
export const BRIDGES = [
  { name: 'howard_baker', at: [803.8, -440.1], along: [.4999, .8661], s: [2, 111.5], y: [28.78, 28.5],
    doors: { 1: [[7.9, 11.4]], [-1]: [[14.2, 18.8], [105.4, 110.3]] }, piers: [4, 28, 50, 74.5, 95] },
  { name: 'james_white', at: [892.5, -280.3], along: [.5091, .8607], s: [22, 134], reach: 138.6, y: [35.08, 36.12],
    doors: { 1: [], [-1]: [[22, 26], [136.5, 138.6]] }, piers: [40, 60, 80, 100.5, 126] },
];
const EDGE = 2.3;
// The arched cover, as heights over the floor.
const ARCH = [[-2.4, 3.45], [-1.6, 4.02], [-.8, 4.33], [0, 4.43], [.8, 4.33], [1.6, 4.02], [2.4, 3.45]];
export const bridgePoint = ({ at, along: [a, b] }, s, v) => [at[0] + a * s - b * v, at[1] + b * s + a * v];
export const bridgeFloor = ({ s: [a, b], y: [c, d] }, s) => c + (d - c) * (s - a) / (b - a);

// The walk's middle line: two straights and the quarter turn between them.
export const WALK = (() => {
  const w = [.8628, -.5055], n = [.5038, .8638], P = [849.26, -254.63], Q = [873.05, -365.75], R = 19.5;
  const a = (Q[0] - P[0]) * w[0] + (Q[1] - P[1]) * w[1], corner = [P[0] + w[0] * a, P[1] + w[1] * a];
  const mid = [corner[0] - R * (w[0] + n[0]), corner[1] - R * (w[1] + n[1])], line = [[P[0] - 2.4 * w[0], P[1] - 2.4 * w[1]]];
  for (let i = 0; i <= 9; i++) { const t = i * 10 * RAD; line.push([mid[0] + R * (n[0] * Math.cos(t) + w[0] * Math.sin(t)), mid[1] + R * (n[1] * Math.cos(t) + w[1] * Math.sin(t))]); }
  line.push([Q[0] - 1.4 * n[0], Q[1] - 1.4 * n[1]]);
  return { line, y: 27.77, half: 2.25 };
})();
// A flat cover at the head of the second bridge, beside the tower.
export const COVER = { s: [-.5, 22.5], half: 2.6, y: 29.77 };

// The tower: a rounded end, straight sides and a flat end. Its roof climbs
// from the round end to the flat one over a stair.
export const TOWER = { at: [907.6, -274.3], along: [.485, .8745], half: 5.2, length: 17.5, foot: 23.4, low: 37.3, high: 40.22, rise: [4.5, 9.5] };
export const towerPart = part => part[4] === 178 && part[0][0]?.length > 0 && Math.hypot(part[0][0][0] / 10 - 911, part[0][0][1] / 10 + 268) < 16;
export function towerRing(n = 12) {
  const ring = [[TOWER.length, -TOWER.half]];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - Math.PI * i / n; ring.push([Math.cos(a) * TOWER.half, Math.sin(a) * TOWER.half]); }
  return [...ring, [TOWER.length, TOWER.half]];
}
export const towerPoint = ([s, v]) => { const { at, along: [a, b] } = TOWER; return [at[0] + a * s - b * v, at[1] + b * s + a * v]; };
// The doorway off the parkway bridge, in the straight wall on that side: how
// far along the tower, how high, and how deep the lobby behind it is.
export const DOORWAY = { s: [10.2, 12.6], high: 2.4, deep: 2.2 };
const towerRoof = s => TOWER.low + (TOWER.high - TOWER.low) * Math.min(1, Math.max(0, (s - TOWER.rise[0]) / (TOWER.rise[1] - TOWER.rise[0])));

// The map's own two bridges here sag to the ground at their ends and have no covers.
export const coliseumBridge = ([d]) => [[8038, -4401], [9612, -1642]].some(([x, z]) => Math.abs(d[0] - x) < 2 && Math.abs(d[1] - z) < 2);

// Short level landings where a ramp's outer edge meets a deck.
const near = (line, half) => ([x, z]) => {
  let best;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1], [c, d] = line[i], e = c - a, f = d - b, t = Math.max(0, Math.min(1, ((x - a) * e + (z - b) * f) / (e * e + f * f)));
    const p = [a + e * t, b + f * t], g = Math.hypot(p[0] - x, p[1] - z);
    if (!best || g < best.g) best = { g, p };
  }
  const k = Math.max(0, best.g - half) / (best.g || 1);
  return [x + (best.p[0] - x) * k, z + (best.p[1] - z) * k];
};
// The edges of the two garages' top decks that face the ramps, from the map.
const GARAGES = { a: [[793.8, -414.5], [776.9, -443.5]], b: [[829.9, -431.9], [814.3, -459.9]] };
export function landings() {
  const ends = b => [bridgePoint(b, b.s[0], 0), bridgePoint(b, b.s[1], 0)];
  const [a, b, c] = RAMPS, [first, second] = BRIDGES, bridge = near(ends(first), EDGE), walk = near(WALK.line, WALK.half);
  const out = [[a, a.doors[0], near(GARAGES.a, 0)], [a, a.doors[1], bridge], [b, b.doors[0], near(GARAGES.b, 0)], [b, b.doors[1], bridge], [c, c.doors[0], bridge], [c, c.doors[1], walk]].map(([ramp, door, reach]) => {
    const near2 = door.map(t => onRing(ramp, t, ramp.r[1] - .02)), y = floorAt(ramp, (door[0] + door[1]) / 2);
    return { a: near2[0], b: near2[1], c: reach(near2[1]), d: reach(near2[0]), y };
  });
  // The last one joins the second bridge to the doorway in the tower.
  const [s, t] = second.doors[-1][0], wall = near([towerPoint([0, TOWER.half]), towerPoint([TOWER.length, TOWER.half])], 0), p = bridgePoint(second, s, -EDGE), q = bridgePoint(second, t, -EDGE);
  return [...out, { a: p, b: q, c: wall(q), d: wall(p), y: bridgeFloor(second, (s + t) / 2) }];
}
// Where each garage's parapet opens for its landing: two points on its edge.
export const garageDoor = k => { const l = landings()[k === 'a' ? 0 : 2]; return [l.c, l.d]; };

// The 4 m ground grid has one high post at the edge of the east garage, which would
// come up through the second ramp's lowest turn.
export function lowerColiseumGround(W) {
  const k = (-436 + 1024) / 4 * 513 + (828 + 1024) / 4;
  W.ground[k] = Math.min(W.ground[k], 29.6);
}

function spiral(G, ramp) {
  const [r0, r1] = ramp.r, P = (t, r, y) => { const [x, z] = onRing(ramp, t, r); return [x, y, z]; };
  const first = Math.min(ramp.floor[0][0], ramp.floor.at(-1)[0]), last = Math.max(ramp.floor[0][0], ramp.floor.at(-1)[0]);
  for (const [u, t] of turns(ramp, 10)) {   // taken backwards, so that faces wind outward
    const y = floorAt(ramp, t), v = floorAt(ramp, u), door = ramp.doors.some(d => between((t + u) / 2, d));
    G.set('#a29d92', .93, 0, 0, 15);
    // deck and soffit
    G.quad(P(t, r1 - WALL, y), P(u, r1 - WALL, v), P(u, r0 + WALL, v), P(t, r0 + WALL, y));
    G.quad(P(t, r0, y - SLAB), P(u, r0, v - SLAB), P(u, r1, v - SLAB), P(t, r1, y - SLAB));
    // solid parapets, left out on the outer side at a landing
    G.set('#b4afa4', .92, 0, 0, 15);
    for (const side of [-1, 1]) {
      const o = side < 0 ? r0 : r1, i = o - side * WALL, h = door && side > 0 ? 0 : HIGH;
      const face = (r, lo, hi, out) => { const q = [P(t, r, y + lo), P(u, r, v + lo), P(u, r, v + hi), P(t, r, y + hi)]; G.quad(...(out > 0 ? q : q.reverse())); };
      face(o, -SLAB, h, side);
      if (h) face(i, 0, h, -side);
      const cap = [P(t, i, y + h), P(t, o, y + h), P(u, o, v + h), P(u, i, v + h)];
      G.quad(...(side > 0 ? cap : cap.reverse()));
    }
  }
  // the raw ends of the spiral
  for (const [t, flip] of [[first, -1], [last, 1]]) {
    const y = floorAt(ramp, t), sheet = (a, b, lo, hi) => { const q = [P(t, a, y + lo), P(t, b, y + lo), P(t, b, y + hi), P(t, a, y + hi)]; G.quad(...(flip > 0 ? q : q.reverse())); };
    sheet(r0, r1, -SLAB, 0); sheet(r0, r0 + WALL, 0, HIGH); sheet(r1 - WALL, r1, 0, HIGH);
  }
  // legs inside the well, up to the underside of the top turn
  const top = t => { let y = ramp.foot; for (let k = -4; k < 5; k++) if (t + 360 * k >= first && t + 360 * k <= last) y = Math.max(y, floorAt(ramp, t + 360 * k)); return y; };
  G.set('#98938a', .94, 0, 0, 15);
  for (const t of ramp.legs) { const [x, z] = onRing(ramp, t, r0 + .1), y = top(t) - SLAB + .02; G.box(x, (y + ramp.foot - .6) / 2, z, .44, y - ramp.foot + .6, .44, 0, (ramp.yaw + t) * RAD); }
}

function slab(G, ring, y, thick) {
  // a convex plan in x, z, any way round
  let area = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const r = area > 0 ? [...ring].reverse() : ring, at = (p, h) => [p[0], h, p[1]];
  for (let i = 1; i + 1 < r.length; i++) { G.tri(at(r[0], y), at(r[i], y), at(r[i + 1], y)); G.tri(at(r[0], y - thick), at(r[i + 1], y - thick), at(r[i], y - thick)); }
  r.forEach((p, i) => { const q = r[(i + 1) % r.length]; G.quad(at(p, y - thick), at(q, y - thick), at(q, y), at(p, y)); });
}

// A solid parapet along one side of a landing, from p to q.
function curb(G, p, q, inward, y) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (L < .3) return;
  const n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], k = (inward[0] - p[0]) * n[0] + (inward[1] - p[1]) * n[1] > 0 ? WALL : -WALL;
  slab(G, [p, q, [q[0] + n[0] * k, q[1] + n[1] * k], [p[0] + n[0] * k, p[1] + n[1] * k]], y + HIGH, HIGH);
}

// Spans of [a, b] left once the doors are taken out.
const spans = (a, b, doors) => { const out = []; let s = a; for (const [c, d] of [...doors].sort((p, q) => p[0] - q[0])) { if (c > s) out.push([s, c]); s = Math.max(s, d); } if (s < b) out.push([s, b]); return out; };

function covered(G, b, W) {
  const [s0, s1] = b.s, end = b.reach ?? s1, P = (s, v, h) => { const [x, z] = bridgePoint(b, s, v); return [x, bridgeFloor(b, s) + h, z]; };
  const beam = (v0, v1, lo, hi, a = s0, c = s1) => {
    const q = s => [P(s, v0, lo), P(s, v1, lo), P(s, v1, hi), P(s, v0, hi)], A = q(a), B = q(c);
    G.quad(A[3], A[2], B[2], B[3]).quad(A[0], B[0], B[1], A[1]).quad(A[0], A[3], B[3], B[0]).quad(A[1], B[1], B[2], A[2]).quad(...A).quad(B[3], B[2], B[1], B[0]);
  };
  G.set('#9d988e', .93, 0, 0, 15); beam(-EDGE - .1, EDGE + .1, -.24, 0, s0, end);
  G.set('#5b5650', .7, .3); for (const v of [-2, 1.8]) beam(v, v + .2, -.95, -.24, s0, end);
  // the cover: smoky panels on arched ribs, seen from both sides
  G.set('#6d6762', .5, .1);
  for (let i = 1; i < ARCH.length; i++) {
    const [v, h] = ARCH[i - 1], [w, k] = ARCH[i];
    G.quad(P(s0, w, k), P(s1, w, k), P(s1, v, h), P(s0, v, h)).quad(P(s0, v, h - .04), P(s1, v, h - .04), P(s1, w, k - .04), P(s0, w, k - .04));
  }
  G.set('#4a4540', .62, .35);
  const n = Math.round((s1 - s0) / 4.6);
  for (let i = 0; i <= n; i++) {
    const s = Math.min(s1 - .06, Math.max(s0 + .06, s0 + (s1 - s0) * i / n));
    for (const v of [-EDGE, EDGE]) if (!b.doors[Math.sign(v)].some(d => s > d[0] + .2 && s < d[1] - .2)) G.bar(P(s, v, 0), P(s, v, 3.48), .07, 4, 1, true);
    for (let j = 1; j < ARCH.length; j++) G.bar(P(s, ARCH[j - 1][0] * .98, ARCH[j - 1][1] - .09), P(s, ARCH[j][0] * .98, ARCH[j][1] - .09), .06, 4, 1, true);
  }
  for (const side of [-1, 1]) {
    G.bar(P(s0, side * 2.36, 3.41), P(s1, side * 2.36, 3.41), .07, 4, 1, true);
    for (const [a, c] of spans(s0, end, b.doors[side])) {
      for (const h of [.14, .42, .74, 1.06]) G.bar(P(a, side * EDGE, h), P(c, side * EDGE, h), h > 1 ? .045 : .024, 4, 1, true);
      if (c > s1) G.bar(P(c - .05, side * EDGE, 0), P(c - .05, side * EDGE, 1.06), .045, 4, 1, true);
    }
  }
  G.set('#98938a', .94, 0, 0, 15);
  const turn = Math.atan2(b.along[0], b.along[1]);
  for (const s of b.piers) {
    const [x, , z] = P(s, 0, 0), foot = W.groundAt(x, z) - .8, y = bridgeFloor(b, s);
    G.box(x, y - 1.3, z, 4.4, .7, .8, 0, turn).box(x, (foot + y - 1.65) / 2, z, 1.5, y - 1.65 - foot, .6, 0, turn);
  }
}

function raisedWalk(G, W) {
  const { line, y, half } = WALK, n = line.length;
  const across = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  const P = (i, v, h) => [line[i][0] + across[i][0] * v, y + h, line[i][1] + across[i][1] * v];
  const door = WALK_DOOR();
  for (let i = 0; i + 1 < n; i++) {
    G.set('#c9c5bb', .92, 0, 0, 15);
    G.quad(P(i, -half, 0), P(i, half, 0), P(i + 1, half, 0), P(i + 1, -half, 0)).quad(P(i, half, -.3), P(i, -half, -.3), P(i + 1, -half, -.3), P(i + 1, half, -.3));
    for (const s of [-1, 1]) {
      const e = [P(i, s * half, -.3), P(i, s * half, .16), P(i + 1, s * half, .16), P(i + 1, s * half, -.3)]; G.quad(...(s > 0 ? e.reverse() : e));
    }
  }
  G.quad(P(0, -half, -.3), P(0, half, -.3), P(0, half, 0), P(0, -half, 0)).quad(P(n - 1, half, -.3), P(n - 1, -half, -.3), P(n - 1, -half, 0), P(n - 1, half, 0));
  // rails
  G.set('#5a5650', .6, .35);
  const posts = new Set();
  for (const [a, b] of walkRails(door)) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2.4));
    for (const h of [.35, .7, 1.05]) G.bar([a[0], y + h, a[1]], [b[0], y + h, b[1]], h > 1 ? .04 : .022, 4, 1, true);
    for (let k = 0; k <= m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; const at = x.toFixed(2) + z.toFixed(2); if (!posts.has(at)) G.bar([x, y, z], [x, y + 1.05, z], .03, 4, 1, true); posts.add(at); }
  }
  // paired posts
  G.set('#a7a298', .94, 0, 0, 15);
  let run = 0, next = 5;
  for (let i = 0; i + 1 < n; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (; next <= run + L; next += 9) {
      const x = a[0] + d[0] * (next - run), z = a[1] + d[1] * (next - run), turn = Math.atan2(d[0], d[1]);
      G.box(x, y - .5, z, 3.9, .4, .4, 0, turn);
      for (const v of [-1.6, 1.6]) { const p = x - d[1] * v, q = z + d[0] * v, foot = W.groundAt(p, q) - .6; G.box(p, (foot + y - .7) / 2, q, .36, y - .7 - foot, .36, 0, turn); }
    }
    run += L;
  }
}
const WALK_DOOR = () => { const l = landings()[5]; return [l.c, l.d]; };
export function walkRails([c, d]) {
  const { line, half } = WALK, n = line.length, out = [], off = half - .06;
  const across = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  const P = (i, s) => [line[i][0] + across[i][0] * s * off, line[i][1] + across[i][1] * s * off];
  for (const s of [-1, 1]) for (let i = 0; i + 1 < n; i++) {
    const a = P(i, s), b = P(i + 1, s), L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const on = p => [(p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1], Math.abs((p[1] - a[1]) * e[0] - (p[0] - a[0]) * e[1])];
    const hit = [on(c), on(d)], cut = hit.every(h => h[1] < .5 && h[0] > -.5 && h[0] < L + .5) ? [[Math.min(hit[0][0], hit[1][0]), Math.max(hit[0][0], hit[1][0])]] : [];
    for (const [u, v] of spans(0, L, cut)) out.push([[a[0] + e[0] * u, a[1] + e[1] * u], [a[0] + e[0] * v, a[1] + e[1] * v]]);
  }
  out.push([P(n - 1, -1), P(n - 1, 1)]);
  return out;
}

function tower(G) {
  const ring = towerRing(), at = (p, h) => { const [x, z] = towerPoint(p); return [x, h, z]; }, { foot, rise, half } = TOWER;
  const stops = [-half, ...rise, TOWER.length], [d0, d1] = DOORWAY.s, floor = landings()[6].y, head = floor + DOORWAY.high, back = half - DOORWAY.deep;
  G.set('#aaa59a', .93, 0, 0, 15);
  // walls, cut where the roof bends, with a low parapet round the top
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], side = p[1] > half - .01 && q[1] > half - .01, cuts = [0, ...[...rise, ...(side ? DOORWAY.s : [])].map(s => (s - p[0]) / (q[0] - p[0])).filter(t => t > .001 && t < .999).sort((a, b) => a - b), 1];
    const mid = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let k = 1; k < cuts.length; k++) {
      const a = mid(cuts[k - 1]), b = mid(cuts[k]), inner = r => [Math.min(TOWER.length - .22, r[0] * .96), r[1] * .957];
      const A = towerRoof(a[0]), B = towerRoof(b[0]), c = inner(a), d = inner(b);
      if (side && Math.min(a[0], b[0]) > d0 - .01 && Math.max(a[0], b[0]) < d1 + .01) {
        G.quad(at(a, foot), at(b, foot), at(b, floor), at(a, floor)).quad(at(a, head), at(b, head), at(b, B + .45), at(a, A + .45));
      } else G.quad(at(a, foot), at(b, foot), at(b, B + .45), at(a, A + .45));
      G.quad(at(a, A + .45), at(b, B + .45), at(d, B + .45), at(c, A + .45)).quad(at(c, A + .45), at(d, B + .45), at(d, B - .05), at(c, A - .05));
    }
  });
  // the lobby behind the doorway; the stair beyond it is not modeled
  const [i0, o0, o1, i1] = [[d0, back], [d0, half], [d1, half], [d1, back]];
  G.quad(at(i0, floor), at(o0, floor), at(o1, floor), at(i1, floor)).quad(at(i0, head), at(i1, head), at(o1, head), at(o0, head));
  for (const [p, q] of [[o0, i0], [i0, i1], [i1, o1]]) G.quad(at(p, floor), at(q, floor), at(q, head), at(p, head));
  // the roof, in strips between the bends
  G.set('#c6c6c1', .9, 0, 0, 15);
  for (let k = 1; k < stops.length; k++) {
    const n = k === 1 ? 7 : 1;
    for (let j = 0; j < n; j++) {
      const [s, t] = [j, j + 1].map(i => stops[k - 1] + (stops[k] - stops[k - 1]) * i / n), w = r => r < 0 ? Math.sqrt(Math.max(0, half * half - r * r)) : half;
      const far = [at([t, w(t)], towerRoof(t)), at([t, -w(t)], towerRoof(t))];
      if (w(s) > .01) G.quad(at([s, -w(s)], towerRoof(s)), at([s, w(s)], towerRoof(s)), ...far); else G.tri(at([s, 0], towerRoof(s)), ...far);
    }
  }
}

export function coliseumWalks(W, G) {
  const ramps = new G(), walks = new G(), stair = new G();
  for (const r of RAMPS) spiral(ramps, r);
  for (const l of landings()) {
    ramps.set('#a29d92', .93, 0, 0, 15); slab(ramps, [l.a, l.b, l.c, l.d], l.y, SLAB);
    ramps.set('#b4afa4', .92, 0, 0, 15); curb(ramps, l.a, l.d, l.b, l.y); curb(ramps, l.b, l.c, l.a, l.y);
  }
  for (const b of BRIDGES) covered(walks, b, W);
  raisedWalk(walks, W);
  const [, b] = BRIDGES, { s: [s0, s1], half, y } = COVER, turn = Math.atan2(b.along[0], b.along[1]);
  walks.set('#8f8a83', .9, 0, 0, 15);
  slab(walks, [[s0, -half], [s1, -half], [s1, half], [s0, half]].map(p => bridgePoint(b, ...p)), y, .24);
  for (let s = 3; s < s1; s += 6) for (const v of [-2.2, 2.2]) { const [x, z] = bridgePoint(b, s, v), foot = W.groundAt(x, z) - .5; walks.box(x, (foot + y - .24) / 2, z, .26, y - .24 - foot, .26, 0, turn); }
  tower(stair);
  return { ramps, walks, stair };
}

// Decks a person can stand on, and the walls and rails beside them.
export function coliseumWalk() {
  const decks = [], fences = [], foot = (a, b, y, v = y, h = 1.05) => fences.push([...a, ...b, Math.min(y, v), h + Math.abs(y - v)]);
  for (const ramp of RAMPS) {
    const [r0, r1] = ramp.r, down = ramp.floor[0][0] < ramp.floor.at(-1)[0] ? 1 : -1;
    for (const [t, u] of turns(ramp, 15)) {
      if ((ramp.open - (t + u) / 2) * down > 0) continue;       // the top turn is a roof
      const y = floorAt(ramp, t), v = floorAt(ramp, u), door = ramp.doors.some(d => between((t + u) / 2, d));
      // three lanes, so that the inner one does not climb faster than the slab
      for (let k = 0; k < 3; k++) { const r = r0 + (r1 - r0) * (k + .5) / 3, a = onRing(ramp, t, r), b = onRing(ramp, u, r); decks.push([a[0], y, a[1], b[0], v, b[1], (r1 - r0) / 3 + .1]); }
      foot(onRing(ramp, t, r0 + .1), onRing(ramp, u, r0 + .1), y, v);
      if (!door) foot(onRing(ramp, t, r1 - .1), onRing(ramp, u, r1 - .1), y, v);
    }
    const end = ramp.floor.at(-1);
    foot(onRing(ramp, end[0], r0), onRing(ramp, end[0], r1), end[1]);
  }
  landings().forEach(({ a, b, c, d, y }, i) => {
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], A = m(a, b), B = m(c, d), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], past = i === 0 || i === 2 ? 1.2 : .5;   // over a garage's threshold
    decks.push([A[0] - e[0] * .6, y, A[1] - e[1] * .6, B[0] + e[0] * past, y, B[1] + e[1] * past, Math.min(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - d[0], c[1] - d[1]))]);
    if (Math.hypot(a[0] - d[0], a[1] - d[1]) > .3) foot(a, d, y);
    if (Math.hypot(b[0] - c[0], b[1] - c[1]) > .3) foot(b, c, y);
    if (i === 6) {                                              // through the doorway into the lobby
      const [s0, s1] = DOORWAY.s, k = TOWER.half - DOORWAY.deep, T = (s, v) => towerPoint([s, v]), mid = (s0 + s1) / 2, p = T(mid, TOWER.half + .5), q = T(mid, k);
      decks.push([p[0], y, p[1], q[0], y, q[1], s1 - s0]);
      const sides = [c, d].sort((u, v) => (u[0] - TOWER.at[0]) * TOWER.along[0] + (u[1] - TOWER.at[1]) * TOWER.along[1] - (v[0] - TOWER.at[0]) * TOWER.along[0] - (v[1] - TOWER.at[1]) * TOWER.along[1]);
      foot(sides[0], T(s0, TOWER.half), y); foot(T(s1, TOWER.half), sides[1], y);
      foot(T(s0, TOWER.half), T(s0, k), y); foot(T(s0, k), T(s1, k), y); foot(T(s1, k), T(s1, TOWER.half), y);
    }
  });
  for (const b of BRIDGES) {
    const s0 = b.s[0], end = b.reach ?? b.s[1], A = bridgePoint(b, s0, 0), B = bridgePoint(b, end, 0);
    decks.push([A[0], b.y[0], A[1], B[0], bridgeFloor(b, end), B[1], 2 * EDGE]);
    for (const side of [-1, 1]) for (const [a, c] of spans(s0, end, b.doors[side])) foot(bridgePoint(b, a, side * EDGE), bridgePoint(b, c, side * EDGE), bridgeFloor(b, a), bridgeFloor(b, c));
    foot(bridgePoint(b, s0, -EDGE), bridgePoint(b, s0, EDGE), b.y[0]);
  }
  const [first] = BRIDGES; foot(bridgePoint(first, first.s[1], -EDGE), bridgePoint(first, first.s[1], EDGE), first.y[1]);
  for (let i = 1; i < WALK.line.length; i++) decks.push([WALK.line[i - 1][0], WALK.y, WALK.line[i - 1][1], WALK.line[i][0], WALK.y, WALK.line[i][1], 2 * WALK.half]);
  for (const [a, b] of walkRails(WALK_DOOR())) foot(a, b, WALK.y);
  return [decks, fences];
}
