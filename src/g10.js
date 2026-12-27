// G10. The ramp and level aisle differ by a story at the stadium end.
// All heights are absolute in the city frame. See references/roof-tiers.md.
import { Geo } from './common.js';
import { g10Anchor } from './roofSites.js';
import sites from './roofTiers.json' with { type: 'json' };

const { frame, widths, ramp, pitch, turn, notch, waist, heads, east, tower, link, approach, landing, canopy, canopyEast, canopyTop } = sites.g10;
const [west, valley, split, river] = widths;
const [bend, step] = turn;
const [pinch, widen, narrow] = waist, end = ramp.at(-1)[0];
const left = z => z < bend || z >= widen ? west : z < pinch ? step : narrow;
const right = z => (z >= recess && z < restart) || (z >= pinch && z < widen) ? inset : river;
const [inset, recess, restart] = notch;
const concrete = '#ccbfab', cast = '#b9b4aa', soffit = '#77746f', rail = '#c0c0b7';
const lift = ([x, y, z], h) => [x, y + h, z];
const mix = (a, b, t) => a + (b - a) * t;

// Across the tilted slab the water runs inwards from both edges.
// At the longitudinal slot evaluate the two lips independently.
function deck(x, z, level = x >= split) {
  if (level) return mix(...east, (x - split) / (river - split));
  let i = 1;
  while (i < ramp.length - 1 && z > ramp[i][0]) i++;
  const a = ramp[i - 1], b = ramp[i], t = Math.min(1, (z - a[0]) / (b[0] - a[0]));
  const bank = mix(a[1], b[1], t), low = mix(a[2], b[2], t);
  return mix(low, bank, x < valley ? (valley - x) / (valley - west) : (x - valley) / (split - valley));
}

// A beam with its long axis on the grade of the two endpoints.
function beam(g, [x, y, z], [u, h, v], width, depth) {
  const run = Math.hypot(u - x, v - z);
  g.push((x + u) / 2, (y + h) / 2, (z + v) / 2, 0, Math.atan2(u - x, v - z))
    .box(0, 0, 0, width, depth, Math.hypot(run, h - y), -Math.atan2(h - y, run)).pop();
}

function slab(g, top, thick, color) {
  const down = top.map(a => lift(a, -thick));
  g.set(color, .93, 0, 0, 5).quad(...top);
  g.set(soffit, .95).quad(...down.reverse());
}

// Long, uninterrupted spandrels with the reveal and the narrow pipe
// above them. Only the lowest edge has a continuous retaining wall.
function band(g, a, b, bottom, posts, guard = true) {
  const length = Math.hypot(a[0] - b[0], a[2] - b[2]);
  const count = Math.ceil(length / 3.15);
  const h = bottom ? 2.92 : 1.54;
  g.set(concrete, .9, 0, 0, 15);
  beam(g, lift(a, 1.08 - h / 2), lift(b, 1.08 - h / 2), .23, h);
  g.set('#867d70');
  beam(g, lift(a, 1.07 - h), lift(b, 1.07 - h), .24, .05);
  for (let i = 0; i <= count; i++) {
    const p = a.map((v, j) => mix(v, b[j], i / count));
    if (i && i < count) g.set('#84796c').box(p[0], p[1] + 1.08 - h / 2, p[2], .244, h - .02, .032,
      0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0);
    const joint = p.map(v => Math.round(v * 100)).join(',');
    if (guard && !posts.has(joint)) {
      posts.add(joint);
      g.set(rail, .42, .3).box(p[0], p[1] + 1.19, p[2], .093, .27, .093);
    }
  }
  if (guard) g.set(rail, .4, .42).bar(lift(a, 1.28), lift(b, 1.28), .044, 6, 1, true);
}

function floors(g, floor) {
  const drop = pitch * floor;
  const at = (x, z, level) => [x, deck(x, z, level) - drop, z];
  const floorPanel = (x, u, z, v, level) => {
    const p = [[x, z], [x, v], [u, v], [u, z]].map(([a, b]) => at(a, b, level));
    slab(g, p, .29, floor ? '#918e86' : '#b5b0a5');
  };
  const posts = new Set();
  const face = (x, z, u, v, level, guard) =>
    band(g, at(x, z, level), at(u, v, level), floor === 4, posts, guard);
  const stations = [...ramp.map(([z]) => z), bend, landing[2], landing[3]].sort((a, b) => a - b);
  for (let i = 1; i < stations.length; i++) {
    const z = stations[i - 1], v = stations[i], edge = left(z);
    floorPanel(edge, valley, z, v, false);
    floorPanel(valley, split, z, v, false);
    if ((floor || z !== landing[2]) && !(floor === 1 && z >= 230)) face(edge, z, edge, v, false);
    if (z < 82 || z >= 162) {
      // Each rising slab meets the flat aisle one storey down at the
      // high end. Keep the transfer bays open on intermediate levels.
      const crossing = z < 12 || z >= 230;
      if (!floor || !crossing) face(split - .12, z, split - .12, v, false, !floor);
      if (!crossing) face(split + .12, z, split + .12, v, true, !floor);
    }
  }
  const banks = [0, recess, restart, pinch, widen, end];
  for (let i = 1; i < banks.length; i++) {
    const a = banks[i - 1], b = banks[i], x = right(a);
    floorPanel(split, x, a, b, true);
    face(x, a, x, b, true);
  }
  for (const v of [recess, restart, pinch, widen]) face(inset, v, river, v, true);
  for (const v of [bend, pinch, widen]) face(left(v - .1), v, left(v), v, false);
  face(west, 0, link[0], 0, false);
  face(link[1], 0, split, 0, false);
  face(split, 0, river, 0, true);
  face(west, end, 5.7, end, false);
  face(11.9, end, split, end, false);
  face(split, end, river, end, true);

  // The transverse beams bear on a pair of piers at the slot.
  for (let i = 0; i <= 27; i++) {
    const z = .62 + i * (end - 1.24) / 27;
    const edge = left(z), outside = right(z);
    for (const [x, u] of [[edge + .72, valley], [valley, split - .44], [split + .44, outside - .74]]) {
      const a = at(x, z), b = at(u, z);
      if (!floor) {
        // A single continuous pier passes through all the lower plates.
        for (const [cx, y] of x === valley ? [b] : [a, b]) {
          g.set(cast, .9, 0, 0, 15).box(cx, (y + 5.3) / 2, z, .64, y - 5.46, .68);
        }
      }
      g.set(cast, .95);
      beam(g, lift(a, -.5), lift(b, -.5), .54, .5);
      if (floor === 4) continue;
      for (const dz of [2.4, 6.85]) {
        if (z + dz >= end || right(z + dz) < u) continue;
        const mid = u - 3.1;
        const y = at(mid, z + dz)[1];
        g.set('#686960').box(mid, y - .38, z + dz, 1.9, .16, .24);
        g.set('#fff1c2', .55, 0, .68).box(mid, y - .483, z + dz, 1.77, .055, .166);
      }
    }
  }
}

function stripes(g) {
  // Cross aisles at the ends, chevron stalls at the shared drain.
  function row(x, u, from, to, rake = 0) {
    const count = Math.floor((to - from) / (rake ? 3.08 : 2.72));
    for (let i = 0; i <= count; i++) {
      const z = mix(from, to, i / count);
      const pt = (a, b) => [a, deck(a, b) + .036, b];
      g.set('#f0eee0').quad(pt(x, z - .052), pt(x, z + .052), pt(u, z + rake + .052), pt(u, z + rake - .052));
    }
  }
  for (const [z, v] of [[8, 78], [99, 137], [161, 231]]) {
    const edge = left(z);
    row(edge + .33, edge + 5.13, z, v);
    row(split - 5.35, split - .42, z, v);
    row(split + .4, split + 5.2, z, v);
    row(river - 5.21, river - .38, z, v);
    row(valley - 4.38, valley - .16, z, v - 2.3, 2.3);
    if (edge === west) row(valley + .16, valley + 4.38, z + 2.3, v, -2.3);
  }
  for (let z = 12; z < end; z += 18.8) {
    const h = deck(valley, z) + .012;
    g.set('#474842').box(valley, h, z, .41, .04, .57);
    for (let i = -2; i <= 2; i++) g.set('#898980').box(valley, h + .03, z + i * .092, .39, .022, .031);
  }
}

function crossAisle(g) {
  for (const [a, b, n, s, top] of heads) {
    const x = (a + b) / 2, z = (n + s) / 2;
    g.set(cast, .9, 0, 0, 15).box(x, (top + 20) / 2, z, b - a, top - 20.16, s - n);
    g.set('#827e76').box(x, top - .116, z, b - a, .232, s - n);
    for (const u of [a, b]) g.set(concrete).box(u, top + .05, z, .22, .4, s - n);
    for (const v of [n, s]) {
      g.set(concrete).box(x, top + .05, v, b - a, .4, .22);
      const d = v === n ? -1 : 1;
      g.set('#47453e').box(x, 21.82, v + .04 * d, 2.61, 2.54, .112);
      for (const side of [-1, 1]) {
        g.set('#84867f').box(x + side * .61, 21.78, v + .1 * d, 1.19, 2.39, .06);
        g.set('#485252').box(x + side * .61, 22.13, v + .14 * d, .72, .84, .061);
      }
      g.set(rail).box(x, 23.14, v + .3 * d, 2.94, .14, .75);
    }
  }
  // Western vehicle approach below the high south end, outside the
  // detailed walking grid. The road is at the penultimate storey.
  const a = -12, b = west, n = 230.06, s = 240.27, y = 19.68, h = 20.64;
  slab(g, [[a, y, n], [a, y, s], [b, h, s], [b, h, n]], .51, cast);
  const posts = new Set();
  for (const v of [n, s]) band(g, [a, y, v], [b, h, v], false, posts);
}

// Sparse returns roughly ten metres above the parking surface mark the
// tops of the double luminaires. Housings and bracket sections are estimates.
function lights(g) {
  for (const [x, z, y] of sites.g10.lights) {
    const foot = deck(x, z);
    g.set(cast).cyl(x, foot + .34, z, .25, .77, 8);
    g.set('#666861', .48, .41).cyl(x, (foot + y) / 2, z, .109, y - foot - .16, 8, .61);
    g.box(x, y - .18, z, 1.29, .083, .091);
    for (const dir of [-1, 1]) {
      g.set('#787973', .5, .34).box(x + .63 * dir, y - .116, z, .59, .213, .32);
      g.set('#fff4da', .48, .12, .39).box(x + .63 * dir, y - .225, z, .49, .041, .279);
    }
  }
}

function headhouse(g) {
  const [w, e, n, s, top] = tower;
  const [a, b] = link, mid = (w + e) / 2, v = (n + s) / 2;
  const wall = '#b5aa99', frame = '#776f63';
  g.set(wall, .91, 0, 0, 15).box(mid, (top + 5.6) / 2, v, e - w, top - 5.8, s - n);
  g.box((a + b) / 2, (top + 5.6) / 2, s / 2, b - a, top - 5.8, -s);
  for (const [x, u, z, t] of [[w, e, n, s], [a, b, s, 0]]) {
    g.set('#858178', .9, 0, 0, 5).box((x + u) / 2, top - .135, (z + t) / 2, u - x, .27, t - z);
    for (const p of [x, u]) g.set('#cec5b4').box(p, top + .05, (z + t) / 2, .21, .32, t - z);
  }
  for (const [x, u, z] of [[w, e, n], [b, e, s], [a, b, 0]]) {
    g.box((x + u) / 2, top + .05, z, u - x, .32, .21);
  }
  for (let i = 0; i <= 5; i++) {
    const base = deck((a + b) / 2, 0) - i * pitch;
    // The side lights are set into a narrow vertical reveal.
    for (const [x, sign] of [[w, -1], [e, 1]]) {
      g.set(frame).box(x + sign * .05, base + 1.37, v, .12, 2.04, 2.38);
      g.set('#495256', .29, .33).box(x + sign * .115, base + 1.37, v, .05, 1.83, 2.14);
      g.set('#bcb6a6').box(x + sign * .145, base + 1.37, v, .081, 1.87, .07);
      g.box(x + sign * .115, base + .43, v, .32, .12, 2.43);
    }
    const x = (a + b) / 2;
    g.set('#544f48').box(x, base + 1.23, .055, 2.32, 2.46, .15);
    for (const dir of [-1, 1]) {
      g.set('#8c8d85', .46, .22).box(x + dir * .52, base + 1.15, .135, 1.01, 2.27, .064);
      g.set('#3e4b50', .24, .34).box(x + dir * .52, base + 1.55, .18, .69, .93, .052);
      g.set(rail).box(x + dir * .14, base + 1.04, .245, .048, .49, .093);
    }
    g.set(rail).box(x, base + 2.51, .24, 2.52, .13, .56);
  }
}

// The pavement falls towards the garage before the bridge rises. At
// the joint the 4 m ground grid has already dropped toward the bank.
// Carry the crossfall at the road into a level edge at the bridge.
function apron(g) {
  const [a, , n, s, y] = landing;
  const rows = [...approach, [a, y, y]];
  const point = ([x, lo, hi], t) => [x, mix(lo, hi, t), mix(n, s, t)];
  const side = (p, q) => g.set(cast, .93, 0, 0, 15)
    .quad(q, p, lift(p, -.75), lift(q, -.75));
  for (let j = 1; j < rows.length; j++) {
    const start = rows[j - 1], end = rows[j];
    for (let i = 0; i < 4; i++) {
      const t = i / 4, u = (i + 1) / 4;
      const p = point(start, t), q = point(start, u), r = point(end, u), h = point(end, t);
      slab(g, [p, q, r, h], .75, '#afa99c');
      if (j === 1) side(p, q);
      if (j === rows.length - 1) side(r, h);
    }
    side(point(end, 0), point(start, 0));
    side(point(start, 1), point(end, 1));
  }
}

function bridge(g) {
  const [a, b, n, s, y, h] = landing;
  apron(g);
  slab(g, [[a, y, n], [a, y, s], [b, h, s], [b, h, n]], .43, concrete);
  for (const v of [n, s]) {
    const p = [a, y, v], q = [b, h, v];
    g.set(cast, .93, 0, 0, 15);
    beam(g, p, q, .3, .72);
    for (const rise of [.58, .86, 1.14]) g.set(rail, .45, .24).bar(lift(p, rise), lift(q, rise), .04, 6);
    for (let j = 0; j <= 9; j++) {
      g.box(mix(a, b, j / 9), mix(y, h, j / 9) + .74, v, .071, .82, .076);
    }
    for (const x of [-3.3, 2.34]) {
      g.set(cast, .93, 0, 0, 15).box(x, (canopyTop + 12) / 2, v, .58, canopyTop - 12, .62);
    }
  }
  // Curved outer edge of the shelter, straight back toward the garage.
  const edge = canopyEast, top = canopyTop;
  const rim = (x, z, u, v) => {
    g.set(concrete, .9, 0, 0, 15);
    beam(g, [x, top - .125, z], [u, top - .125, v], .17, .81);
    g.set('#d1ccc0').bar([x, top + .27, z], [u, top + .27, v], .12);
  };
  for (let i = 1; i < canopy.length; i++) {
    const [x, z] = canopy[i - 1], [u, v] = canopy[i];
    slab(g, [[x, top, z], [u, top, v], [edge, top, v], [edge, top, z]], .36, '#868178');
    rim(x, z, u, v);
  }
  rim(edge, canopy[0][1], edge, canopy.at(-1)[1]);
  for (const [x, z] of [canopy[0], canopy.at(-1)]) {
    rim(x, z, edge, z);
    g.set(cast, .9, 0, 0, 15).box((x + edge) / 2, (top + 12) / 2, z, 1.04, top - 12, .65);
  }
}

export function g10Walk() {
  const [x, z, yaw] = frame, c = Math.cos(yaw), q = Math.sin(yaw);
  const at = (u, v) => [x + c * u + q * v, z - q * u + c * v];
  const [a, b, n, s, y, h] = landing, v = (n + s) / 2;
  const stations = [...approach, [a, y, y], [b, h, h]].map(([u, lo, hi]) => {
    const [px, pz] = at(u, v);
    return [px, (lo + hi) / 2, pz];
  });
  const decks = stations.slice(1).map((end, i) => [...stations[i], ...end, s - n]);
  return [decks, [n, s].map(t => [...at(a, t), ...at(b, t), y - .35, h - y + 1.52])];
}

export function g10Geometry() {
  const g = new Geo();
  for (let i = 0; i < 5; i++) floors(g, i);
  stripes(g);
  lights(g);
  headhouse(g);
  crossAisle(g);
  bridge(g);
  return g;
}

export function neylandGarage(add) {
  const [x, z, yaw] = frame;
  const garage = add(g10Geometry(), x, 0, z, yaw);
  garage.name = 'neyland_parking_garage';
  garage.userData.exportAnchor = g10Anchor;
}
