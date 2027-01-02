import { ShapeUtils, Vector2 } from 'three';
import { Geo } from './common.js';
import { CHORD, DECK, FLIGHTS, FLOORS, FRAME, HALF, HANDRAILS, LANDING_RING, LEVELS, PANELS, PLAZA, PYLONS, RAIL, RUN, SIDE, SPAN, STEPS,
  LAWN_RISE, RISERS, TOWERS, WALLS, arch, east, point } from './eleventhPlan.js';

// The 11th Street pedestrian bridge: a steel truss with an arched lower
// chord between brick towers on limestone bases, and brick landings at both
// ends. The 2016 survey gives positions and heights. Warren LeMay's photos
// of October 30, 2022 show the truss and masonry (references/university/cumberland-and-west.md).
const brick = g => g.set('#66402f', .89, 0, 0, 27);
const stone = g => g.set('#c8c0ab', .86, 0, 0, 15);
const joint = g => g.set('#8f866f', .92);
const steel = g => g.set('#a9b0b4', .55, .25);
const paving = g => g.set('#aaa69b', .9, 0, 0, 15);
const sides = [-1, 1];
const level = () => CHORD;
// Drawn with x = v, z = u, in the frame that `eleventhStreet` pushes.
const P = ([u, v], y) => [v, y, u];

function floor(g, { ring, y: [y0, y1], line }, foot) {
  const height = ([u, v]) => {
    if (y0 === y1) return y0;
    const [a, b] = line, d = [b[0] - a[0], b[1] - a[1]];
    return y0 + (y1 - y0) * ((u - a[0]) * d[0] + (v - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  };
  const flat = ring.map(([u, v]) => new Vector2(v, u));
  paving(g);
  for (const t of ShapeUtils.triangulateShape(flat, [])) {
    const [a, b, c] = t.map(i => ring[i]), up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    g.tri(...(up ? [a, b, c] : [a, c, b]).map(p => P(p, height(p))));
  }
  if (!foot) return;
  const cw = ShapeUtils.isClockWise(flat);
  ring.forEach((p, i) => {
    let q = ring[(i + 1) % ring.length];
    if (cw) [p, q] = [q, p];
    // the edge of the slab, then the brick that carries it
    const under = r => height(r) - .22;
    paving(g).quad(P(p, under(p)), P(p, height(p)), P(q, height(q)), P(q, under(q)));
    brick(g).quad(P(p, Math.min(foot(p), under(p) - .1)), P(p, under(p)), P(q, under(q)), P(q, Math.min(foot(q), under(q) - .1)));
  });
}

// A wall between two plan points, with its top following a slope.
function wall(g, a, b, foot, solidWalls, w = .36) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  const prism = (half, lo, hi, over = 0) => {
    const e = [(b[0] - a[0]) / L * over, (b[1] - a[1]) / L * over];
    const q = (p, end, s, y) => P([p[0] + end * e[0] + n[0] * half * s, p[1] + end * e[1] + n[1] * half * s], y);
    const A = s => [q(a, -1, s, lo[0]), q(a, -1, s, hi[0])], B = s => [q(b, 1, s, lo[1]), q(b, 1, s, hi[1])];
    const [[a0, a1], [b0, b1], [c0, c1], [d0, d1]] = [A(-1), B(-1), B(1), A(1)];
    g.quad(a0, b0, b1, a1).quad(c0, d0, d1, c1).quad(b0, c0, c1, b1).quad(d0, a0, a1, d1).quad(a1, b1, c1, d1);
    if (over) {
      g.quad(a0, d0, c0, b0);
      return;
    }

    // Only the rectangle inside each brick face can hide distant meshes.
    // Stay 3 cm clear of the ends, the higher footing and the lower cap.
    const bottom = Math.max(...lo) + .03, top = Math.min(...hi) - .03;
    if (bottom >= top || L <= .06) return;
    for (const [p, r] of [[a0, b0], [d0, c0]]) {
      const dx = (r[0] - p[0]) * .03 / L, dz = (r[2] - p[2]) * .03 / L;
      solidWalls.push([p[0] + dx, p[2] + dz, r[0] - dx, r[2] - dz, bottom, top]);
    }
  };
  brick(g); prism(w / 2, [foot(a), foot(b)], [a[2] - .14, b[2] - .14]);
  stone(g); prism(w / 2 + .07, [a[2] - .14, b[2] - .14], [a[2], b[2]], .05);
}

function cap(g, x, z, eave, w, peak) {
  stone(g).box(x, eave - .07, z, w, .16, w).box(x, eave - .2, z, w - .16, .12, w - .16);
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2, eave + .01, z + b * w / 2]);
  c.forEach((p, i) => g.tri([x, peak, z], c[(i + 1) % 4], p));
}

function shaft(g, x, z, foot, eave, w, { bands, tiles, light }) {
  brick(g).box(x, (foot + eave - .2) / 2, z, w, eave - .2 - foot, w);
  stone(g);
  for (const [y, h] of bands) g.box(x, y, z, w + .07, h, w + .07);
  for (let k = 0; k < 4; k++) {
    g.push(x, 0, z, 0, k * Math.PI / 2);
    for (const y of tiles) stone(g).box(0, y, w / 2 + .01, .2, .2, .05);
    // a tall slot of pale stone and dark glass on every face of the lantern
    stone(g).box(0, light[0], w / 2 + .015, .46, light[1] + .14, .08);
    g.set('#3e464b', .2, .3).box(0, light[0], w / 2 + .045, .3, light[1], .05);
    g.set('#c9cdcb', .6).box(0, light[0], w / 2 + .072, .035, light[1], .02);
    g.pop();
  }
}

function tower(g, x, z, ground) {
  const foot = ground - .7, base = 1.9;
  stone(g).box(x, (foot + 19.72) / 2, z, base, 19.72 - foot, base);
  // moulded shoulder where the brick begins
  g.box(x, 19.8, z, base + .14, .18, base + .14).box(x, 19.98, z, base + .3, .2, base + .3);
  joint(g);
  for (let y = 19.1; y > ground + .3; y -= .62) g.box(x, y, z, base + .012, .035, base + .012);
  stone(g).box(x, ground + 1.75, z, base + .06, .3, base + .06);
  shaft(g, x, z, 20, 29.45, 1.45, { bands: [[28.72, .07], [28.27, .07], [27.86, .16], [26.68, .16]], tiles: [27.34, 25.1, 21.85], light: [28.67, .92] });
  cap(g, x, z, 29.45, 1.8, 29.88);
}

function pylon(g, x, z, ground) {
  shaft(g, x, z, ground - .7, 28.15, 1.45, { bands: [[26.68, .14], [ground + .3, .5]], tiles: [25.1], light: [27.42, .7] });
  cap(g, x, z, 28.12, 1.72, 28.47);
}

// One side of a truss from u0 to u1. `low` gives the lower chord.
function truss(g, x, u0, u1, panels, low) {
  const n = panels * 2, step = (u1 - u0) / n, at = i => u0 + i * step, top = RAIL - .09;
  const beam = (a, b, w) => g.bar(a, b, w, 4);
  steel(g).box(x, top, (u0 + u1) / 2, .17, .17, u1 - u0);
  // A straight chord needs no internal end caps between panels.
  if (low === level) beam([x, CHORD, u0], [x, CHORD, u1], .135);
  else for (let i = 0; i < n; i++) beam([x, low(at(i)), at(i)], [x, low(at(i + 1)), at(i + 1)], .135);
  for (let i = 0; i <= n; i++) {
    const main = i % 2 === 0, foot = main ? low(at(i)) : DECK - .4, z = at(i) + (i ? i === n ? -.08 : 0 : .08);
    g.box(x, (foot + RAIL + .14) / 2, z, .17, RAIL + .14 - foot, .17);
    if (main && i < n) for (const [a, b] of [[i, i + 2], [i + 2, i]])
      beam([x, top, at(a)], [x, low(at(b)), at(b)], .085);
  }
  // square mesh in two frames between posts, just inside the truss
  const inner = x - Math.sign(x) * .19;
  g.set('#b3b9bb', .5, .3);
  for (let i = 0; i < n; i++) for (const k of [0, 1]) {
    const a = at(i) + .13 + k * (step / 2 - .02), b = a + step / 2 - .24, lo = DECK + .1, hi = RAIL - .22;
    const line = (p, q, w) => g.bar(p, q, w, 3, 1, true);
    for (const y of [lo, hi]) line([inner, y, a], [inner, y, b], .032);
    for (const z of [a, b]) line([inner, lo, z], [inner, hi, z], .032);
    const m = Math.max(3, Math.round((b - a) / .135));
    for (let j = 1; j < m; j++) line([inner, lo, a + (b - a) * j / m], [inner, hi, a + (b - a) * j / m], .015);
    for (let j = 1; j < 7; j++) line([inner, lo + (hi - lo) * j / 7, a], [inner, lo + (hi - lo) * j / 7, b], .015);
  }
}

function span(g, u0, u1, panels, low) {
  for (const s of sides) truss(g, s * 2.42, u0, u1, panels, low);
  const step = (u1 - u0) / panels;
  steel(g);
  for (let i = 0; i <= panels; i++) {
    const u = u0 + i * step, y = low(u);
    g.bar([-2.42, y, u], [2.42, y, u], .1, 4);
    if (y < DECK - 1) for (const s of sides) g.bar([s * 2.42, y, u], [s * 1.3, DECK - .5, u], .06, 4);
    if (i === panels) continue;
    for (const s of sides) g.bar([-s * 2.42, y, u], [s * 2.42, low(u + step), u + step], .06, 4);
  }
  g.set('#747b7e', .6, .3);
  for (let i = 0; i <= panels * 2; i++) g.box(0, DECK - .36, u0 + i * step / 2, 4.7, .26, .14);
}

function deck(g) {
  const u0 = PYLONS[0] - .7, u1 = LANDING_RING[0][0], mid = (u0 + u1) / 2, L = u1 - u0;
  paving(g).box(0, DECK - .11, mid, 2 * HALF, .22, L);
  g.set('#8b8a83', .92);
  for (let u = u0 + 1.5; u < u1; u += 1.5) g.box(0, DECK - .003, u, 2 * HALF - .1, .014, .02);
  g.set('#8d9497', .6, .3);
  for (const s of sides) g.box(s * (HALF + .03), DECK - .2, mid, .07, .34, L).box(s * 1.2, DECK - .37, mid, .2, .3, L);
  // the pipe slung under the deck
  g.set('#8b9092', .5, .3).bar([.55, DECK - .62, u0 + 1], [.55, DECK - .62, u1 - .4], .09, 6);
}

function flights(g, foot) {
  FLIGHTS.forEach((s, i) => {
    const n = 4, rise = (LEVELS[i] - LEVELS[i + 1]) / n, run = RUN / (n - 1);
    for (let k = 1; k <= n; k++) {
      const y = LEVELS[i] - k * rise, a = s + (k - 1) * run, b = a + run;
      const q = (t, w, h) => P(east(t, w), h);
      stone(g).quad(q(a, 1.6, y + rise), q(a, 1.6, y), q(a, -1.6, y), q(a, -1.6, y + rise));
      if (k < n) paving(g).quad(q(a, -1.6, y), q(a, 1.6, y), q(b, 1.6, y), q(b, -1.6, y));
    }
  });
  // The lawn forms the last landing. Extend the last riser and the two
  // exposed sides into the ground so the flight closes on the slope.
  const base = p => P(p, foot(p));
  for (let k = 0; k < RISERS.length; k++) {
    const [a, b] = RISERS[k], y = STEPS.top - (k + 1) * LAWN_RISE, last = k === RISERS.length - 1;
    stone(g).quad(P(a, y + LAWN_RISE), last ? base(a) : P(a, y), last ? base(b) : P(b, y), P(b, y + LAWN_RISE));
    if (last) break;
    const [c, d] = RISERS[k + 1];
    paving(g).quad(P(a, y), P(c, y), P(d, y), P(b, y));
    brick(g).quad(base(a), base(c), P(c, y), P(a, y)).quad(base(d), base(b), P(b, y), P(d, y));
  }
  // slim handrails down the middle of each stair
  g.set('#33383a', .5, .5);
  for (const line of HANDRAILS) {
    // Sink the posts into the treads beneath the sloping rail.
    for (const p of line) g.bar(P(p, p[2] - LAWN_RISE), P(p, p[2] + .92), .024, 5);
    let a = line[0];
    for (let i = 1; i < line.length; i++) {
      const b = line[i], c = line[i + 1];
      // Keep the post but run one tube through collinear rail sections.
      if (c && b.every((v, j) => Math.abs(2 * v - a[j] - c[j]) < 1e-6)) continue;
      g.bar(P(a, a[2] + .92), P(b, b[2] + .92), .026, 5);
      a = b;
    }
  }
}

// Two clipped hedges in low walls between the plaza and the curved steps.
function planters(g) {
  for (const [u, v, l, a] of [[-41, -6.2, 3.2, .12], [-35.2, -4.7, 3, 1.05]]) {
    g.push(v, 0, u, 0, a);
    stone(g).box(0, PLAZA + .22, 0, 1.25, .46, l);
    g.set('#33421f', 1, 0, 0, 5).box(0, PLAZA + .7, 0, .85, .62, l - .4);
    g.pop();
  }
  // rings of darker paving
  g.set('#8d7f70', .92);
  for (const [r, w] of [[1.5, .22], [4.2, .16]]) for (let k = 0; k < 40; k++) {
    const p = (i, s) => { const t = i * Math.PI / 20; return [.2 + (r + s) * Math.cos(t), PLAZA + .012, -39.5 + (r + s) * Math.sin(t)]; };
    if ([p(k, w), p(k + 1, w)].every(q => q[0] < 3.1 && q[0] > -5)) g.quad(p(k, 0), p(k + 1, 0), p(k + 1, w), p(k, w));
  }
}

export function eleventhStreet(W, add) {
  const g = new Geo(), ground = p => W.groundAt(...point(p[0], p[1])), foot = p => ground(p) - .7;
  span(g, SPAN[0], SPAN[1], PANELS, arch);
  for (const [a, b, n] of [[-16, -13.15, 1], [17.05, 19.8, 1], [-25.95, -17.5, 2], [21.3, 25.55, 1]]) span(g, a, b, n, level);
  deck(g);
  for (const s of sides) {
    for (const u of TOWERS) tower(g, s * SIDE, u, ground([u, s * SIDE]));
    for (const u of PYLONS) pylon(g, s * SIDE, u, ground([u, s * SIDE]));
    stone(g).box(s * 1.9, 27.4, 29.9, .7, 1.7, .7);
    cap(g, s * 1.9, 29.9, 28.28, .9, 28.45);
  }
  for (const f of FLOORS.slice(1)) floor(g, f, foot);
  const solidWalls = [];
  for (const line of WALLS) for (let i = 1; i < line.length; i++) wall(g, line[i - 1], line[i], foot, solidWalls);
  flights(g, foot);
  planters(g);
  const mesh = add(g, FRAME[0], 0, FRAME[1], FRAME[2]);
  mesh.name = 'eleventh_street_bridge';
  mesh.userData.solidWalls = solidWalls;
  mesh.userData.combineWalls = true;
  return mesh;
}
