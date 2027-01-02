// The two one-way tunnels under Henley Street, Western Avenue and Summit Hill
// Drive, and the trenches that lead into them. The ground has one height every
// 4 m, which cannot hold a wall 7 m tall, so beside these walls each of its
// points keeps two: the street above and the ramp below. Each face of the
// ground takes the one for its side of the wall, as in parkwayWall.js. Both
// come from the laser survey: see references/henley-tunnels.md.
//
// henleyTunnels.json: cuts, the walls around each trench as x, z, with the
// trench inside (the last side is open, where the ramp has come up to the
// street). beyond: corners of that open side farther out, where one wall still
// has a step behind it. levels: x, z and the height, or the heights above and below.

import plan from './henleyTunnels.json' with { type: 'json' };

const SIDE = 513, key = (x, z) => (z + 1024) / 4 * SIDE + (x + 1024) / 4;
const CUTS = plan.cuts.map((p, i) => {
  const xs = p.map(q => q[0]), zs = p.map(q => q[1]), [mx, mz] = [xs, zs].map(a => a.reduce((s, v) => s + v) / a.length);
  // Distance behind each wall: below zero in the trench.
  const walls = p.slice(1).map((b, j) => {
    const a = p[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const turn = (mx - a[0]) * n[0] + (mz - a[1]) * n[1] > 0 ? -1 : 1;
    return { a, b, l, n: [n[0] * turn, n[1] * turn] };
  });
  const open = [p.at(-1), ...plan.beyond[i], p[0]].slice(1).map((b, j, rest) => {
    const a = j ? rest[j - 1] : p.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const turn = (mx - a[0]) * n[0] + (mz - a[1]) * n[1] > 0 ? -1 : 1;
    return { a, b, n: [n[0] * turn, n[1] * turn] };
  });
  return { walls, sides: [...walls, ...open] };
});
const behind = ({ a, n }, x, z) => (x - a[0]) * n[0] + (z - a[1]) * n[1];
const reach = ({ a, b, l }, x, z) => { const t = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); };
const cutNear = (x, z) => CUTS.map(c => [Math.min(...c.walls.map(w => reach(w, x, z))), c]).sort((a, b) => a[0] - b[0])[0][1];
const below = (x, z) => +CUTS.some(({ sides }) => sides.every(s => behind(s, x, z) <= 0));

export function gradeTunnels(W, lawnCells) {
  const moved = [], tops = new Map(), feet = new Map();
  for (const [x, z, high, low = high] of plan.levels) {
    const k = key(x, z); moved.push([k, [high, low][below(x, z)]]);
    for (const a of [x - 3, x - 1, x + 1, x + 3]) for (const b of [z - 3, z - 1, z + 1, z + 3]) tops.set((b + 1023) / 2 * 1024 + (a + 1023) / 2, [a, b]);
    for (const a of [x - 2, x + 2]) for (const b of [z - 2, z + 2]) feet.set((b + 1022) / 4 * 512 + (a + 1022) / 4, [a, b]);
  }
  const old = new Map([...tops, ...feet].map(([, p]) => [p, W.groundAt(...p)]));
  W.tunnels = new Map(plan.levels.filter(r => r.length > 3).map(([x, z, high, low]) => [key(x, z), [high, low]]));
  for (const [k, y] of moved) W.ground[k] = y;
  // What the other maps say of the ground follows it. Roofs stay.
  for (const [k, p] of tops) { const now = W.groundAt(...p); W.surf[k] = W.surf[k] - old.get(p) < 1 ? now : Math.max(W.surf[k], now); }
  for (const [k, p] of feet) if (W.navH[k] - Math.max(old.get(p), W.groundAt(...p)) < 1.4) { W.navH[k] = W.groundAt(...p); lawnCells.add(k); }
}

export function tunnelHeight(W, x, z) {
  if (!W.tunnels || x < -424 || x > -180 || z < -340 || z > -140) return;
  const X = Math.floor(x / 4) * 4, Z = Math.floor(z / 4) * 4, k = key(X, Z);
  if (![k, k + 1, k + SIDE, k + SIDE + 1].some(i => W.tunnels.has(i))) return;
  const side = below(x, z), a = (x - X) / 4, b = (z - Z) / 4, y = i => W.tunnels.get(i)?.[side] ?? W.ground[i];
  return a + b < 1 ? y(k) * (1 - a - b) + y(k + 1) * a + y(k + SIDE) * b : y(k + SIDE + 1) * (a + b - 1) + y(k + SIDE) * (1 - a) + y(k + 1) * (1 - b);
}

// Cut the ground's triangles along the walls. Each new corner has the height
// that tunnelHeight gives on its side.
export function cutTunnels(g, W) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array], ids = g.index.array, result = [];
  for (let i = 0; i < ids.length; i += 3) {
    const tri = [ids[i], ids[i + 1], ids[i + 2]], levels = tri.map(j => W.tunnels.get(key(p[3 * j], p[3 * j + 2])));
    levels.forEach((l, j) => { if (l) n.splice(3 * tri[j], 3, 0, 1, 0); });
    const cut = levels.some(Boolean) && cutNear(p[3 * tri[0]], p[3 * tri[0] + 2]);
    if (!cut) { result.push(...tri); continue; }
    let inner = tri.map((j, m) => ({ j, x: p[3 * j], z: p[3 * j + 2], y: levels[m] ?? [p[3 * j + 1], p[3 * j + 1]] }));
    const outer = [];
    for (const wall of cut.sides) {
      const split = [[], []], d = inner.map(q => behind(wall, q.x, q.z));
      for (let m = 0; m < inner.length; m++) {
        const A = inner[m], B = inner[(m + 1) % inner.length], u = d[m], v = d[(m + 1) % inner.length];
        split[+(u > 0)].push(A);
        if (u > 0 === v > 0) continue;
        const f = u / (u - v), at = s => A[s] + f * (B[s] - A[s]), q = { x: at('x'), z: at('z'), y: [0, 1].map(s => A.y[s] + f * (B.y[s] - A.y[s])) };
        split[0].push(q); split[1].push(q);
      }
      if (split[1].length > 2) outer.push(split[1]);
      inner = split[0]; if (inner.length < 3) break;
    }
    if (inner.length < 3 || !outer.length) { result.push(...tri); continue; }
    for (const [side, polys] of [[0, outer], [1, [inner]]]) for (const poly of polys) {
      const at = poly.map(q => { if (q.j !== undefined && Math.abs(p[3 * q.j + 1] - q.y[side]) < 1e-4) return q.j; p.push(q.x, q.y[side], q.z); n.push(0, 1, 0); return p.length / 3 - 1; });
      for (let m = 2; m < at.length; m++) result.push(at[0], at[m - 1], at[m]);
    }
  }
  for (const [k, a] of [['position', p], ['normal', n]]) g.setAttribute(k, new g.attributes[k].constructor(new Float32Array(a), 3));
  g.setIndex(result);
}

// ---- walls, mouths and the tunnels themselves

// How far each wall stands above the street behind it. The survey shows a
// parapet along Henley Street only. The rest have a low curb.
const PARAPET = [[.1, .1, .1, .1, .9, .9, .9, .9], [.25, .25, .25, .25, .25, .25], [.25, .25, .25]];
// Each tunnel, as its one-way traffic goes: the two mouths as [cut, wall, from,
// to] in meters along the wall, and the ends of the roads outside as x, z and
// the distance to their edge lines. The mouths' height is an estimate: the
// survey gives the ramp and the street, about 7.5 m apart.
const TUNNELS = [
  { ends: [[2, 1, .35, 13.4], [0, 3, .35, 12.75]], line: [[-381.8, -283.4, 2], [-320.3, -224.5, 3.3]] },
  { ends: [[1, 1, .35, 12.3], [2, 1, 26.6, 39.4]], line: [[-244.1, -213.4, 3.55], [-367.7, -301.9, 3.55]], dash: true }
];
const CLEAR = 5.2;
const CONCRETE = '#8f8c84', CAP = '#9b978e', INSIDE = [.34, .33, .31], ROAD = [.2, .195, .185], YELLOW = [.72, .42, .06], WHITE = [.62, .61, .58];
const on = ({ a, b, l }, s, out = 0, n = [0, 0]) => [a[0] + (b[0] - a[0]) * s / l + n[0] * out, a[1] + (b[1] - a[1]) * s / l + n[1] * out];

// Whether a point is in one of the mouths, where the ground is open on purpose.
export const tunnelMouth = (x, z) => TUNNELS.some(t => t.ends.some(([c, w, from, to]) => { const { a, b, l, n } = CUTS[c].walls[w], s = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l; return s > from && s < to && Math.abs((x - a[0]) * n[0] + (z - a[1]) * n[1]) < .1; }));

// Draws into g, if there is one, and returns what a person cannot walk through.
export function henleyTunnels(W, g) {
  const fences = [], mouths = TUNNELS.flatMap(t => t.ends);
  const quad = (a, b, c, d) => g?.quad(a, b, c, d);
  CUTS.forEach(({ walls }, ci) => walls.forEach((wall, wi) => {
    const { l, n } = wall, holes = mouths.filter(m => m[0] === ci && m[1] === wi), rise = PARAPET[ci][wi];
    const stops = [...new Set([0, l, ...holes.flatMap(m => [m[2], m[3]]), ...Array.from({ length: Math.ceil(l / 4) - 1 }, (_, i) => l * (i + 1) / Math.ceil(l / 4))])].sort((a, b) => a - b);
    // A corner belongs to neither side: measure a little before it.
    const at = s => { const t = Math.min(l - .1, Math.max(.1, s)), low = W.groundAt(...on(wall, t, -.05, n)), high = W.groundAt(...on(wall, t, .05, n)); return { s, low, top: Math.max(high, low) + rise }; };
    // The parapet runs straight from corner to corner.
    const ends = [at(0).top, at(l).top], top = q => rise > .5 ? ends[0] + (ends[1] - ends[0]) * q.s / l : q.top;
    const P = (s, out, y) => { const [x, z] = on(wall, s, out, n); return [x, y, z]; };
    for (let i = 1; i < stops.length; i++) {
      const [A, B] = [at(stops[i - 1]), at(stops[i])].map(q => ({ ...q, top: top(q) })), hole = holes.some(m => A.s >= m[2] - .01 && B.s <= m[3] + .01);
      const foot = q => hole ? q.low + CLEAR - .06 : q.low - .4, fence = Math.min(A.low, B.low);
      fences.push([...on(wall, A.s), ...on(wall, B.s), fence, Math.max(A.top, B.top) - fence]);
      if (!g) continue;
      // Which way round the faces go depends on which way the trench lies.
      const turn = (wall.b[0] - wall.a[0]) * n[1] - (wall.b[1] - wall.a[1]) * n[0] > 0, face = (a, b, c, d) => turn ? quad(a, b, c, d) : quad(d, c, b, a);
      g.set(CONCRETE, .92, 0, 0, 15);
      face(P(A.s, -.06, foot(A)), P(A.s, -.06, A.top - .12), P(B.s, -.06, B.top - .12), P(B.s, -.06, foot(B)));
      face(P(B.s, .34, B.top - rise - .4), P(B.s, .34, B.top), P(A.s, .34, A.top), P(A.s, .34, A.top - rise - .4));
      g.set(CAP, .9);
      face(P(A.s, -.06, A.top - .12), P(A.s, -.1, A.top - .12), P(B.s, -.1, B.top - .12), P(B.s, -.06, B.top - .12));
      face(P(A.s, -.1, A.top - .12), P(A.s, -.1, A.top), P(B.s, -.1, B.top), P(B.s, -.1, B.top - .12));
      face(P(A.s, -.1, A.top), P(A.s, .34, A.top), P(B.s, .34, B.top), P(B.s, -.1, B.top));
    }
  }));
  if (g) { for (const tunnel of TUNNELS) bore(W, g, tunnel); for (const wall of CUTS[0].walls.slice(0, 3)) pickets(W, g, wall); }
  return fences;
}

// The black picket fence above the south trench, on the side away from Henley.
function pickets(W, g, { a, b, l, n }) {
  const P = (s, y) => { const [x, z] = on({ a, b, l }, s, .15, n); return [x, W.groundAt(...on({ a, b, l }, Math.min(l - .1, Math.max(.1, s)), .3, n)) + .25 + y, z]; };
  g.set('#17181a', .6, .3);
  for (const y of [.12, 1]) for (let i = 0, c = Math.ceil(l / 3); i < c; i++) g.bar(P(l * i / c, y), P(l * (i + 1) / c, y), .04);
  for (let i = 0, c = Math.round(l / .16); i <= c; i++) { const post = i % 15 === 0; g.bar(P(l * i / c, 0), P(l * i / c, 1.1), post ? .07 : .022, post ? 4 : 3, 1, true); }
}

// The floor's corners at both mouths, left and right sides matched.
function floorEnds(W, ends) {
  const gap = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
  const [A, B] = ends.map(([c, w, from, to]) => { const wall = CUTS[c].walls[w]; return [from, to].map(s => { const [x, z] = on(wall, s, -.06, wall.n); return [x, W.groundAt(x, z) - .02, z]; }); });
  if (gap(A[0], B[0]) + gap(A[1], B[1]) > gap(A[0], B[1]) + gap(A[1], B[0])) B.reverse();
  return [A, B];
}

// The height of a tunnel's floor, for tools that look for holes. Undefined
// outside the tunnels.
export function tunnelFloor(W, x, z) {
  if (x < -390 || x > -235 || z < -310 || z > -205) return;
  for (const { ends } of TUNNELS) {
    const [A, B] = floorEnds(W, ends), [a, b] = [A, B].map(([p, q]) => p.map((v, i) => (v + q[i]) / 2));
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), u = (b[0] - a[0]) / L, v = (b[2] - a[2]) / L, s = (x - a[0]) * u + (z - a[2]) * v;
    if (s > -6 && s < L + 6 && Math.abs((x - a[0]) * v - (z - a[2]) * u) < 7) return Math.min(a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, s / L)), W.groundAt(x, z));
  }
}

// A plain box from mouth to mouth, as the traffic goes. No lamps are known, so
// it is dark between the two ends, where daylight fades within about 30 m.
function bore(W, g, { ends, line, dash }) {
  const gap = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]), mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const [A, B] = floorEnds(W, ends);
  const L = gap(A[0], B[0]), near = [0, 2, 5, 9, 14, 20, 28, 38], S = [...near, ...near.map(s => L - s).reverse()];
  const up = (p, y = CLEAR) => [p[0], p[1] + y, p[2]], turn = (A[1][0] - A[0][0]) * (B[0][2] - A[0][2]) - (A[1][2] - A[0][2]) * (B[0][0] - A[0][0]) > 0;
  const light = s => .02 + .98 * Math.exp(-Math.max(0, Math.min(s, L - s)) / 8);
  // The ramps sag up to 30 cm between their two walls. The floor follows them at
  // each mouth, or a slit would open below its edge, and is level after 9 m.
  const ACROSS = 8, sag = [A, B].map(E => Array.from({ length: ACROSS + 1 }, (_, k) => { const [x, y, z] = mix(E[0], E[1], k / ACROSS); return k % ACROSS ? W.groundAt(x, z) - .02 - y : 0; }));
  const dip = (f, s) => { const k = Math.min(ACROSS - 1, Math.max(0, Math.floor(f * ACROSS))), t = f * ACROSS - k; return sag.reduce((sum, a, e) => sum + (a[k] + (a[k + 1] - a[k]) * t) * Math.max(0, 1 - (e ? L - s : s) / 9), 0); };
  // a and b are at s, d and e at t. Each corner has its own share of daylight.
  const face = (c, s, t, a, b, d, e) => {
    g.set('#fff', .95); const from = g.c.length;
    if (turn) g.quad(e, d, b, a); else g.quad(a, b, d, e);
    (turn ? [t, t, s, t, s, s] : [s, s, t, s, t, t]).forEach((at, i) => c.forEach((v, j) => { g.c[from + 3 * i + j] = v * light(at); }));
  };
  for (let i = 1; i < S.length; i++) {
    const s = S[i - 1], t = S[i], [p, q] = [s, t].map(s => [0, 1].map(k => mix(A[k], B[k], s / L)));
    const floor = (e, k, s) => up(mix(e[0], e[1], k / ACROSS), dip(k / ACROSS, s));
    for (let k = 0; k < ACROSS; k++) face(ROAD, s, t, floor(p, k, s), floor(p, k + 1, s), floor(q, k + 1, t), floor(q, k, t));
    face(INSIDE, s, t, up(p[0]), p[0], q[0], up(q[0]));
    face(INSIDE, s, t, p[1], up(p[1]), up(q[1]), q[1]);
    face(INSIDE.map(v => v * .7), s, t, up(p[1]), up(p[0]), up(q[0]), up(q[1]));
  }
  // The street above throws no shadow on what is below it, and the ceiling
  // lets some sun past where it meets the walls. A hidden hood stops that.
  const shade = (p, t, side, y) => { const q = mix(p[0], p[1], .5), [u, v] = [B[0][0] - A[0][0], B[0][2] - A[0][2]].map(d => d / L); return [q[0] + u * t - v * side, q[1] + y, q[2] + v * t + u * side]; };
  const hood = [[-7.2, -1], [-7.2, CLEAR + .4], [7.2, CLEAR + .4], [7.2, -1]].map(([side, y]) => [shade(A, 1, side, y), shade(B, -1, side, y)]);
  g.set('#111', 1);
  for (let i = 0; i < 3; i++) { const q = [hood[i][0], hood[i + 1][0], hood[i + 1][1], hood[i][1]]; g.quad(...q).quad(...q.toReversed()); }
  // The lane lines join those outside: x, z and the distance to each side.
  const [[x0, z0, w0], [x1, z1, w1]] = line, l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l;
  const y = (s, x, z) => {
    const [P, Q] = [0, 1].map(k => mix(A[k], B[k], Math.min(1, Math.max(0, s / l)))), u = Q[0] - P[0], v = Q[2] - P[2];
    const f = ((x - P[0]) * u + (z - P[2]) * v) / (u * u + v * v);
    return P[1] + (Q[1] - P[1]) * f + dip(Math.min(1, Math.max(0, f)), s * L / l) + .06;
  };
  const strip = (c, s, t, side) => {
    const at = (s, o) => { const d = (w0 + (w1 - w0) * s / l) * side + o, x = x0 + dx * s - dz * d, z = z0 + dz * s + dx * d; return [x, y(s, x, z), z]; };
    g.set('#fff', .8); const from = g.c.length; g.quad(at(s, -.06), at(s, .06), at(t, .06), at(t, -.06));
    if (g.n[from + 1] < 0) throw Error('a lane line in a tunnel faces down');
    [s, s, t, s, t, t].forEach((u, i) => c.forEach((v, j) => { g.c[from + 3 * i + j] = v * light(u); }));
  };
  for (let i = 1; i < S.length; i++) for (const [c, side] of [[YELLOW, -1], [WHITE, 1]]) strip(c, S[i - 1] * l / L, S[i] * l / L, side);
  if (dash) for (let s = 6; s < l - 4; s += 12) strip(WHITE, s, s + 3, 0);
}

// The roads beside the tunnels end a little way in, where groundAt gives the
// street above. Their paint stays on the ramp.
export function tunnelRoad(W, road) {
  const first = TUNNELS.some(({ line: [, b] }) => b[0] === road.p[0][0] && b[1] === road.p[0][1]), last = TUNNELS.some(({ line: [a] }) => a[0] === road.p.at(-1)[0] && a[1] === road.p.at(-1)[1]);
  if (!first && !last) return;
  const [e, f] = first ? road.p : [road.p.at(-1), road.p.at(-2)], l = Math.hypot(f[0] - e[0], f[1] - e[1]), dx = (f[0] - e[0]) / l, dz = (f[1] - e[1]) / l;
  return (x, z) => .05 + ((x - e[0]) * dx + (z - e[1]) * dz < 3 ? Math.min(W.groundAt(x, z), W.groundAt(x + 3 * dx, z + 3 * dz)) : W.groundAt(x, z));
}

// The pavement in the trenches runs from wall to wall, and on toward the
// bridges beyond Broadway: about 13.5 m, where the map has two lanes. Each:
// half the width, then x, z along its middle, from the October 2025 aerial.
const PAVED = [
  [6.9, -319.8, -222.4, -266.5, -171, -246.4, -147.4, -241, -140.5],
  [6.6, -243, -213.9, -225.6, -198.6, -211.5, -184.3, -202.4, -173.3, -195.6, -160, -189.5, -144],
  [6.8, -382.9, -281.5, -423.2, -316.3, -468.3, -351.3],
  [6.6, -367.3, -302, -426.2, -343.9],
].map(([half, ...p]) => ({ half, p: Array.from({ length: p.length / 2 }, (_, i) => p.slice(2 * i, 2 * i + 2)) }));
export const tunnelPaving = `
float rampPaving(vec2 w){
  if(w.x<-480.||w.x>-180.||w.y<-360.||w.y>-130.) return -9.;
  float e=-9.;
  ${PAVED.map(({ half, p }) => `if(dot(w-vec2(${p[0]}),normalize(vec2(${p[1]})-vec2(${p[0]})))>-3.) e=max(e,${half}-min(${p.slice(1).map((b, i) => `sgD(w,vec2(${p[i]}),vec2(${b}))`).reduce((a, b) => `min(${a},${b})`)},99.));`).join('\n  ')}
  return e;
}`;
