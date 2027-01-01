// The shape of Neyland Stadium's stands, for the mesh in stadium.js and for
// people and the robot on them. Local axes: x along the field, z across it,
// heights from the grass. d is the distance behind the front row.
const D = 62;
// a rounded rectangle that gets rounder as it grows
export const plan = d => { const t = d / D; return [60 + 63 * t, 41 + 68 * t, 22 + 78 * t]; };
export const lower = d => 2.2 + .36 * d + .0017 * d * d, upper = d => 23.6 + (d - 37) * .69;
export const NC = 12, NL = 10, NS = 5, K = 4 * NC + 2 * NL + 2 * NS;
export function at(k, d) { // k-th of K points around, d behind the front row
  k = ((k % K) + K) % K; const [hx, hz, r] = plan(d), cx = hx - r, cz = hz - r; const seg = [[NS, 0], [NC, 1], [NL, 2], [NC, 3], [NS, 4], [NC, 5], [NL, 6], [NC, 7]]; let i = 0; while (k >= seg[i][0]) k -= seg[i++][0]; const f = k / seg[i][0], q = i >> 1, arc = a => [Math.cos(a) * r, Math.sin(a) * r], C = [[cx, cz], [-cx, cz], [-cx, -cz], [cx, -cz]];
  if (i & 1) { const a = (q + f) * Math.PI / 2, [x, z] = arc(a); return [C[q][0] + x, C[q][1] + z]; }
  return i === 0 ? [hx, -cz + 2 * cz * f] : i === 2 ? [cx - 2 * cx * f, hz] : i === 4 ? [-hx, cz - 2 * cz * f] : [-cx + 2 * cx * f, -hz];
}
export const boxed = (x, z) => Math.abs(z) > 70 && x > -46 && x < 50, roofed = x => x < -46;
// The upper rows stop short of the two sideline towers and the north terrace.
export function lastRow(k) {
  const [x, z] = at(k, 45);
  return boxed(x, z) ? 41 : x < -90 && Math.abs(z) < 24 ? 39.55 : 60;
}
// Top of the roof over the north half, from its front edge at ROOF
const ROOF = 43, roofTop = d => 43.6 - (d - ROOF) * 1.2 / 19;
const AISLE = 16.1, LIP = 24.6, RIM = 40.7, TERRACE = 25.29, CATWALK = 20.71, PAINT = .02;
// The sideline towers: which side, the roof's ends along the field, its outer
// edge and height, and the suites on top, by their middle, length and depth
const TOWERS = [[1, -45.3, 47.1, 107, 53.4, 1, 73.4, 10.04], [-1, -45.7, 46.5, 105.2, 53.7, .45, 80.4, 13.32]], FACE = 85.7;
const SUITES = 102.14, SUITE_TOP = 58.55;

// Which bay of the bowl, and how far behind the front row. The bays are flat,
// so follow their chords. Below 0 is the field.
const HALF_BAY = Math.PI / 4 / NC, CHORD = Math.cos(HALF_BAY);
function bayAt(x, z) {
  const X = Math.abs(x), Z = Math.abs(z);
  const side = d => {
    const [hx, hz, r] = plan(d), u = X - hx + r, v = Z - hz + r;
    if (u <= 0) return [Z - hz, -1, u / (hx - r)];
    if (v <= 0) return [X - hx, NC, v / (hz - r)];
    const j = Math.min(Math.floor(Math.atan2(v, u) / HALF_BAY / 2), NC - 1), a = (2 * j + 1) * HALF_BAY;
    return [u * Math.cos(a) + v * Math.sin(a) - r * CHORD, j];
  };
  if (side(0)[0] < 0) return [-1, 0];
  let a = 0, b = 90;
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (side(m)[0] > 0) a = m; else b = m; }
  // Number the bay as at() does.
  const [, j] = side(a), [hx, hz, r] = plan(a), cx = hx - r, cz = hz - r;
  let k;
  if (j === NC) { const f = Math.min(Math.floor((x > 0 ? z + cz : cz - z) / (2 * cz) * NS), NS - 1); k = (x > 0 ? 0 : NS + 2 * NC + NL) + f; }
  else if (j < 0) { const f = Math.min(Math.floor((z > 0 ? cx - x : x + cx) / (2 * cx) * NL), NL - 1); k = (z > 0 ? NS + NC : 2 * NS + 3 * NC + NL) + f; }
  else { const q = z > 0 ? x > 0 ? 0 : 1 : x < 0 ? 2 : 3; k = [NS, NS + NC + NL, 2 * NS + 2 * NC + NL, 2 * NS + 3 * NC + 2 * NL][q] + (q & 1 ? NC - 1 - j : j); }
  return [a, k];
}

// How far back the upper rows go at a place in bay k. They taper off where
// one corner of a bay stops short.
function rowsEnd(x, z, d, k) {
  const a = lastRow(k), b = lastRow(k + 1);
  if (a === b) return a;
  const [px, pz] = at(k, d), [qx, qz] = at(k + 1, d), u = qx - px, v = qz - pz;
  return a + (b - a) * Math.min(1, Math.max(0, ((x - px) * u + (z - pz) * v) / (u * u + v * v)));
}

// The highest thing drawn at a place in the stadium, or undefined outside it
function standHeight(x, z, top) {
  for (const [s, a, b, far, roof, middle, length, depth] of TOWERS) if (x > a && x < b && z * s > FACE && z * s < far)
    return Math.abs(x - middle) < length / 2 && z * s < SUITES && z * s > SUITES - depth ? SUITE_TOP : roof;
  const [d, k] = bayAt(x, z), [mx, mz] = at(k + .5, 45);
  if (d < 0) return PAINT;
  if (d < 34) return lower(d);
  if (d < 36.5) return AISLE;
  if (d < 37) return LIP;
  if (roofed(mx)) {
    // The grid's cells on the roof's edge reach past it.
    if (d >= ROOF) return d < 62 ? roofTop(d) : d < 66 && top > 36 ? -Infinity : undefined;
    return mx < -90 && d > rowsEnd(x, z, d, k) ? TERRACE : upper(d);
  }
  // The gap of a meter or two beside a tower counts as part of the rows.
  if (d < 59.7 || boxed(mx, mz)) return d < 60.2 ? upper(d) : undefined;
  if (d < 60.2) return RIM;
  // Past the wall at the river end, the walkway far below it. The grid's
  // cells on the edge are as high as the wall.
  if (x > 48 && d < 63 && k >= NS) return CATWALK;
  return x > 48 && d < 64 && top > RIM - 20 ? -Infinity : undefined;
}

// For surfAt. The 2 m grid steps down the rows in blocks of up to 1.4 m, and
// the survey behind it has a taller north end than the one drawn since.
export function neylandSurface({ city: { stadium: st }, groundAt }) {
  const c = Math.cos(st.a), s = Math.sin(st.a);
  return (x, z, top) => {
    const dx = x - st.cx, dz = z - st.cz;
    if (dx * dx + dz * dz > 135 * 135) return top;
    const u = c * dx + s * dz, v = c * dz - s * dx, h = standHeight(u, v, top - st.y);
    return h === undefined ? top : Math.max(st.y + h, groundAt(x, z));
  };
}

// What surfAt can't say: the rows and the terrace under the north roof, and
// the walls and rails that stop people. One fence or strip covers each bay.
export function neylandSeatsWalk({ city: { stadium: st } }) {
  const c = Math.cos(st.a), s = Math.sin(st.a), world = (x, z) => [st.cx + c * x - s * z, st.cz + s * x + c * z];
  const decks = [], walls = [], wall = (a, b, lo, hi) => walls.push([...world(...a), ...world(...b), st.y + lo, hi - lo]);
  // The only way out from the field is a gap in the wall at the north end.
  // The model doesn't show it. It leads under the stands.
  const NORTH = NS + 2 * NC + NL, GATE = 5;
  const SIDES = [[0, NS], [NS + NC, NL], [NS + 2 * NC + NL, NS], [2 * NS + 3 * NC + NL, NL]];
  for (let k = 0; k < K; k++) {
    const [mx, mz] = at(k + .5, 45), side = SIDES.find(([a, n]) => k >= a && k < a + n);
    // A straight side needs only one fence.
    if (!side || side[0] === k) {
      const end = k + (side ? side[1] : 1);
      if (k === NORTH) for (const z of [-1, 1]) wall([-60, z * 19], [-60, z * GATE / 2], 0, 3);
      else wall(at(k, 0), at(end, 0), 0, 3);            // the wall round the field
      wall(at(k, 36.6), at(end, 36.6), AISLE, 23);      // the suites
      wall(at(k, 36.9), at(end, 36.9), 23, LIP);        // the lip in front of the upper deck
    }
    if (boxed(mx, mz) && Math.abs(mx) < 40) continue;   // inside a tower
    wall(at(k, 59.9), at(k + 1, 59.9), 37, RIM);
    const a = lastRow(k), b = lastRow(k + 1);
    if (!roofed(mx) || a + b < 99) continue;
    // Beside the terrace the rows taper off, with nothing behind them.
    if (a !== b) wall(at(k, a), at(k + 1, b), TERRACE, RIM);
    // The rows of a bay are one plane that rises straight back from its front
    // edge. Corner bays lean to one side, so find how far each end reaches.
    const [p, q] = [at(k, ROOF - 1), at(k + 1, ROOF - 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, far = [at(k, 59.7), at(k + 1, 59.7)];
    const [l, r] = far.map(f => (f[0] - p[0]) * ux + (f[1] - p[1]) * uz), lo = Math.min(0, l), hi = Math.max(L, r);
    const back = (far[0][0] - p[0]) * uz - (far[0][1] - p[1]) * ux, m = (lo + hi) / 2;
    const front = [p[0] + ux * m, p[1] + uz * m], [ax, az] = world(...front), [bx, bz] = world(front[0] + uz * back, front[1] - ux * back);
    decks.push([ax, st.y + upper(ROOF - 1), az, bx, st.y + upper(59.7), bz, hi - lo + 1]);
  }
  for (const [side, a, b, far, roof, middle, length, depth] of TOWERS) {
    const [l, r, back, front] = [middle - length / 2, middle + length / 2, side * SUITES, side * (SUITES - depth)], corners = [[l, back], [r, back], [r, front], [l, front]];
    corners.forEach((p, i) => wall(p, corners[(i + 1) % 4], roof, SUITE_TOP));
    wall([a, side * FACE], [b, side * FACE], AISLE, roof);
    for (const x of [a, b]) wall([x, side * FACE], [x, side * far], AISLE, roof);
  }
  // The terrace below the north board, back to the board's posts
  const [ax, az] = world(-99.43, 0), [bx, bz] = world(-107.3, 0);
  decks.push([ax, st.y + TERRACE, az, bx, st.y + TERRACE, bz, 44.67]);
  wall([-107.7, -22.33], [-107.7, 22.33], TERRACE, 42);
  for (const z of [-22.33, 22.33]) wall([-107.7, z], [at(38, 39.55)[0], z], TERRACE, 42);
  return [decks, walls];
}
