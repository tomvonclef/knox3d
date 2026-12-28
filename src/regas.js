// Regas Square, 333 West Depot Avenue: 101 flats over shops, finished after
// the 2016 survey. Plan, floors, bays, windows and materials come from the
// elevations approved by the Design Review Board in 2017 and 2018. Colors
// and rooflines are checked on street-level pictures of November 2025.
// See references/old-city.md for what is measured and what is a guess.
import { Geo, rng } from './common.js';
import { face, lit, roofTop, shade } from './crossover.js';

// Everything below is in the drawings' feet. u runs from column line 1 toward
// Williams Street, d from column line A back from Depot Avenue, and heights
// count from their datum, with the second floor at 121.25.
const FT = .3048, O = [-10.3, -901.4], D = [.78622, -.61795], EAST = -108.75, SOUTH = .75;
export const place = (u, d) => {
  const a = EAST + u * FT, b = SOUTH + d * FT;
  return [O[0] + D[0] * a + D[1] * b, O[1] + D[1] * a - D[0] * b];
};
export const height = y => 29.2 + (y - 100.45) * FT;

export const FLOORS = [121.25, 133.25, 145.25, 157.25, 169.25], DECK = 183.42, PARAPET = 188.4, METAL = 184.6;
const BAND = 116.25, HEAD = 112.25, PENTHOUSE = 185.25, FOOT = 91;
const GRID = [0, 26.6, 46, 74, 102, 131.2, 159.2, 187.2, 215.2, 243.2, 271.2, 299.2, 327.2, 355.2];

const BRICK = '#6b3a31', COURSE = '#47302c', PALE = '#8c7c66', ZINC = '#7e8286', PANEL = '#45474b', STONE = '#b3aa98', STUCCO = '#aaa598', DARK = '#26282a', ROOF = '#aaa89f';
const GLASS = ['#27303a', '#303b46', '#3a4650', '#222a32'];

// The outside walls, each read from left to right as seen from the street:
// its line, and its stretches as [kind, from, to, how far out, openings].
// Openings over 10 feet wide are two windows around a metal panel.
export const WALLS = {
  south: { line: u => [u, -3.8], run: [
    ['tower', -4.4, 12.6, 8], ['corner', 12.6, 25.8, 3], ['brick', 25.8, 52.8, 0, [[31.2, 46]]], ['balcony', 52.8, 64.8, 0],
    ['brick', 64.8, 92.8, 0, [[71.2, 86]]], ['balcony', 92.8, 105, 0], ['glass', 105, 119.4, 3]] },
  courtWest: { line: d => [119.4, d], run: [['glass', -6.8, 9.2, 0], ['brick', 9.2, 40, -1.5, [[12.6, 28.8]]]] },
  court: { line: u => [u, 40], run: [
    ['balcony', 117.9, 129.4, 0], ['brick', 129.4, 145, 0, [[134.4, 140.4]]], ['balcony', 145, 157, 0], ['brick', 157, 186.4, 0, [[164.2, 179.4]]],
    ['balcony', 186.4, 199.4, 0], ['brick', 199.4, 229.6, 0, [[206.8, 222.2]]], ['balcony', 229.6, 237.7, 0]] },
  courtEast: { line: d => [236.2, d], run: [['brick', 40, 9.2, -1.5, [[28.8, 12.6]]], ['glass', 9.2, -6.8, 0]] },
  southEast: { line: u => [u, -3.8], run: [
    ['glass', 236.2, 250.6, 3], ['balcony', 250.6, 262.6, 0], ['brick', 262.6, 290.6, 0, [[269.2, 283.8]]], ['balcony', 290.6, 302.6, 0],
    ['brick', 302.6, 331, 0, [[309.2, 324.2]]], ['balcony', 331, 343.2, 0], ['glass', 343.2, 357.8, 3]] },
  east: { line: d => [356.2, d], run: [
    ['glass', -6.8, 9.4, 1.6], ['brick', 9.4, 63.2, 0, [[13, 19], [29, 35], [41.6, 56.6]]], ['balcony', 63.2, 75, 0],
    ['brick', 75, 103, 0, [[78.2, 84.2], [94.2, 100.2]]], ['glass', 103, 122.2, 1.6]] },
  north: { line: u => [u, 121], run: [
    ['glass', 357.8, 343.2, 1.2], ['balcony', 343.2, 331, 0], ['brick', 331, 298.4, 0, [[324.2, 309]]], ['glass', 298.4, 286, 0],
    ['recess', 286, 254.6, 0, [[281.4, 275.4], [264.8, 259]]], ['glass', 254.6, 242, 0], ['brick', 242, 205.6, 0, [[231.2, 216.4]]],
    ['glass', 205.6, 193, 0], ['recess', 193, 161.6, 0, [[188.4, 182.4], [172, 166]]], ['glass', 161.6, 149.2, 0],
    ['brick', 149.2, 116, 0, [[138.2, 123]]], ['balcony', 116, 102.1, 0], ['balcony', 102.1, 88.2, 0], ['brick', 88.2, 72.6, 0, [[83.4, 77.4]]]] },
  northStep: { line: d => [72.6, d], run: [['brick', 121, 101.4, 0, []]] },
  northWest: { line: u => [u, 101.4], run: [
    ['balcony', 72.6, 61.6, 0], ['brick', 61.6, 11.6, 0, [[58.8, 52.8], [46.2, 31.2], [20.6, 14.6]]], ['glass', 11.6, -4.4, 0]] },
  west: { line: d => [-1.4, d], run: [
    ['glass', 101.4, 88.2, 3], ['balcony', 88.2, 76.2, 0], ['brick', 76.2, 48.4, 0, [[69.8, 54.8]]], ['balcony', 48.4, 36.4, 0],
    ['brick', 36.4, 15, 0, [[29.8, 23.8]]], ['tower', 15, -11.8, 3]] },
};

const box = (g, x0, x1, y0, y1, z0, z1) => g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
const brick = (g, k = 1, col = BRICK) => g.set(shade(col, k), .93, 0, 0, 16);
const zinc = (g, k = 1) => g.set(shade(ZINC, k), .5, .35);
const stone = (g, k = 1) => g.set(shade(STONE, k), .92, 0, 0, 15);
const flat = (g, x0, x1, y0, y1, z) => { if (x1 - x0 > .004 && y1 - y0 > .004) g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); };

// Glass between slim dark bars. cuts and rails are shares of the width and height.
function glazing(g, r, x0, x1, y0, y1, z, cuts = [], rails = [], { bar = .05, glow = .08, deep = .07 } = {}) {
  const X = [0, ...cuts, 1].map(t => x0 + (x1 - x0) * t), Y = [0, ...rails, 1].map(t => y0 + (y1 - y0) * t);
  for (let i = 1; i < X.length; i++) {
    const on = r() < glow ? -.3 : 0, tint = GLASS[Math.floor(r() * 4)];
    for (let j = 1; j < Y.length; j++) { g.set(on ? '#352f27' : tint, .09, .5, on); flat(g, X[i - 1], X[i], Y[j - 1], Y[j], z); }
  }
  g.set(DARK, .5, .3);
  X.forEach((x, i) => box(g, i ? x - bar / 2 : x, i < X.length - 1 ? x + bar / 2 : x, y0, y1, z - .02, z + deep));
  X.slice(0, 1).concat(X.slice(-1)).forEach((x, i) => box(g, i ? x - bar : x, i ? x : x + bar, y0, y1, z - .02, z + deep));
  Y.forEach((y, j) => box(g, x0, x1, j ? y - bar : y, j ? y : y + bar, z - .02, z + deep));
}

// Seams of the interlocking metal tile, upright and a little uneven
function tile(g, r, x0, x1, y0, y1, z, col = ZINC) {
  const zinc = (g, k = 1) => g.set(shade(col, k), .5, .35);
  zinc(g); flat(g, x0, x1, y0, y1, z);
  const n = Math.max(1, Math.round((x1 - x0) / .46)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) if (r() < .8) {
    const k = .9 + r() * .18, y = y0 + (y1 - y0) * (.3 + r() * .4);
    zinc(g, k); flat(g, x0 + i * w + .008, x0 + (i + 1) * w - .008, y0 + .006, y - .008, z + .012);
    zinc(g, k * 1.03); flat(g, x0 + i * w + .008, x0 + (i + 1) * w - .008, y + .008, y1 - .006, z + .012);
  }
}

// One opening: a casement beside a fixed light, or two of those around a metal panel
function opening(g, r, x0, x1, y0, y1, transom) {
  const z = -.13, wide = x1 - x0 > 3, w = wide ? 1.77 : x1 - x0, rails = transom ? [.7] : [];
  brick(g, .8);
  g.quad([x0, y0, z], [x0, y0, 0], [x0, y1, 0], [x0, y1, z]).quad([x1, y0, 0], [x1, y0, z], [x1, y1, z], [x1, y1, 0]).quad([x0, y1, 0], [x1, y1, 0], [x1, y1, z], [x0, y1, z]);
  stone(g, .95); box(g, x0 - .02, x1 + .02, y0 - .1, y0, z, .035);
  glazing(g, r, x0, x0 + w, y0, y1, z + .03, [.36], rails);
  if (!wide) return;
  tile(g, r, x0 + w, x1 - w, y0, y1, z + .05, PANEL);
  glazing(g, r, x1 - w, x1, y0, y1, z + .03, [.64], rails);
}

// Heights of the openings on a floor
const sill = i => FLOORS[i] + (i === 4 ? 2.8 : 3.2), lintel = i => FLOORS[i] + (i === 4 ? 9.8 : 9), BELT = FLOORS[4] + 2.4;

function brickwork(g, r, x0, x1, windows, top = PARAPET, upper = PALE) {
  const y = height, spans = windows.map(q => [...q].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  const course = (from, to, col) => { brick(g, .97 + r() * .05, col); flat(g, x0, x1, y(from), y(to), 0); };
  let from = FLOORS[0];
  FLOORS.forEach((_, i) => {
    const a = sill(i), b = lintel(i), col = i === 4 ? upper : BRICK;
    if (i === 4) { course(from, BELT, BRICK); course(BELT, a, upper); } else course(from, a, col);
    let x = x0;
    for (const [p, q] of [...spans, [x1, x1]]) { brick(g, 1, col); flat(g, x, p, y(a), y(b), 0); x = q; }
    for (const [p, q] of spans) opening(g, r, p, q, y(a), y(b), i === 4);
    from = b;
  });
  course(from, top, upper);
  // two darker courses to a floor, a stone belt, and soldiers over the top windows
  g.set(COURSE, .94, 0, 0, 16);
  for (const f of FLOORS.slice(0, 4)) for (const h of f === FLOORS[0] ? [2.7] : [.1, 2.7]) box(g, x0, x1, y(f + h), y(f + h + .45), -.01, .022);
  stone(g); box(g, x0, x1, y(BELT), y(BELT) + .16, -.02, .05);
  for (const [p, q] of spans) {
    const n = Math.round((q - p + .1) / .1), w = (q - p + .1) / n;
    for (let k = 0; k < n; k++) { brick(g, .85 + r() * .25, COURSE); box(g, p - .05 + k * w + .006, p - .05 + (k + 1) * w - .006, y(lintel(4)) + .01, y(lintel(4) + 1.9), -.01, .025); }
  }
  // the back of the parapet and its metal coping
  brick(g, .9, upper); box(g, x0, x1, y(DECK) - .1, y(top), -.32, -.004);
  zinc(g, .8); box(g, x0 - .01, x1 + .01, y(top), y(top) + .06, -.36, .05);
}

// Floor-to-ceiling glass with a band of metal at each floor
function bay(g, r, x0, x1, top, tower = false) {
  const y = height, n = Math.max(2, Math.round((x1 - x0) / 1.45)), cuts = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
  const levels = tower ? [...FLOORS, PENTHOUSE] : FLOORS;
  tile(g, r, x0, x1, y(FLOORS[0] - 1.6), y(FLOORS[0] + 1), 0);
  levels.forEach((f, i) => {
    const a = f + 1, b = i < 4 ? f + 9 : f === PENTHOUSE ? 193.4 : f + 9.6, next = i < levels.length - 1 ? levels[i + 1] + 1 : top;
    glazing(g, r, x0, x1, y(a), y(b), -.06, cuts, [i < 4 ? .26 : .22, ...(i < 4 ? [] : [.8])], { deep: .1, glow: .06 });
    tile(g, r, x0, x1, y(b), y(next), 0);
  });
  zinc(g, .8); box(g, x0 - .02, x1 + .02, y(top), y(top) + .07, -.4, .05);
  if (!tower) {
    brick(g, .95, PALE); box(g, x0, x1, y(DECK) - .1, y(PARAPET), -.42, -.1);
    zinc(g, .8); box(g, x0, x1, y(PARAPET), y(PARAPET) + .06, -.46, -.06);
  }
  g.set(STUCCO, .95); g.quad([x0, y(FLOORS[0] - 1.6), 0], [x0, y(FLOORS[0] - 1.6), -2.6], [x1, y(FLOORS[0] - 1.6), -2.6], [x1, y(FLOORS[0] - 1.6), 0]);
}

function railing(g, x0, x1, y, z, ends = []) {
  const top = y + 1.07;
  g.set('#9fb0b3', .12, .3); flat(g, x0, x1, y + .06, top - .04, z);
  for (const [x, back] of ends) g.quad([x, y + .06, back], [x, y + .06, z], [x, top - .04, z], [x, top - .04, back]);
  g.set('#55585a', .45, .5); box(g, x0, x1, top - .04, top, z - .025, z + .025);
  for (const [x, back] of ends) box(g, x - .02, x + .02, top - .04, top, back, z);
  const n = Math.max(1, Math.round((x1 - x0) / 1.3));
  for (let i = 0; i <= n; i++) { const x = x0 + .02 + (x1 - x0 - .04) * i / n; box(g, x - .02, x + .02, y, top, z - .02, z + .02); }
}

// Sliding doors behind a balcony on every floor
function balconies(g, r, x0, x1) {
  const y = height, z = -.85, out = .75, w = x1 - x0, flip = r() < .5, at = t => x0 + w * (flip ? 1 - t : t);
  for (const [i, f] of FLOORS.entries()) {
    const head = f + 7.6, next = i < 4 ? FLOORS[i + 1] : METAL;
    tile(g, r, x0, x1, y(head), y(next), z);
    const spans = [[at(.05), at(.7)], [at(.77), at(.95)]].map(q => q.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    let x = x0; zinc(g, .92);
    for (const [p, q] of [...spans, [x1, x1]]) { flat(g, x, p, y(f), y(head), z); x = q; }
    for (const [p, q] of spans) glazing(g, r, p, q, y(f), y(head), z + .02, q - p > 1.4 ? [.5] : [], [], { bar: .08, glow: .08 });
    zinc(g, .95); box(g, x0 + .02, x1 - .02, y(f) - .3, y(f), z, out);
    railing(g, x0 + .06, x1 - .06, y(f), out - .06, [[x0 + .06, 0], [x1 - .06, 0]]);
    // the cheeks of the opening
    brick(g, .85, i === 4 ? PALE : BRICK);
    g.quad([x0, y(f), z], [x0, y(f), 0], [x0, y(next), 0], [x0, y(next), z]).quad([x1, y(f), 0], [x1, y(f), z], [x1, y(next), z], [x1, y(next), 0]);
  }
  zinc(g, .9); box(g, x0, x1, y(METAL) - .5, y(METAL), z - .1, .25);
  zinc(g, .7); box(g, x0, x1, y(DECK) - .1, y(METAL), z - .3, z);
}

// The two deep notches at the back, with a terrace on each floor
function recess(g, r, x0, x1, windows) {
  const y = height, z = -19 * FT;
  g.push(0, 0, z);
  brickwork(g, r, x0, x1, windows, METAL, ZINC);
  g.pop();
  for (const [i, f] of FLOORS.entries()) {
    g.set(shade(STUCCO, .9), .9); box(g, x0, x1, y(f) - .3, y(f), z, 0);
    railing(g, x0, x1, y(f), -.05);
    g.set('#8f938f', .5, .2); const m = (x0 + x1) / 2; box(g, m - .04, m + .04, y(f), y(f) + 2.1, z, -.3);
    const top = i < 4 ? FLOORS[i + 1] : METAL;
    zinc(g, .9); g.quad([x0, y(f), z], [x0, y(f), 0], [x0, y(top), 0], [x0, y(top), z]).quad([x1, y(f), 0], [x1, y(f), z], [x1, y(top), z], [x1, y(top), 0]);
  }
}

const DRAW = {
  brick: (g, r, a, b, windows) => brickwork(g, r, a, b, windows),
  glass: (g, r, a, b) => bay(g, r, a, b, METAL),
  tower: (g, r, a, b) => bay(g, r, a, b, 199, true),
  corner(g, r, a, b) {
    bay(g, r, a, b, 199, true);
    for (const f of FLOORS) { zinc(g, .95); box(g, a + .02, b, height(f) - .3, height(f), -.05, 1.45); railing(g, a + .05, b - .06, height(f), 1.38, [[b - .06, 0]]); }
  },
  balcony: (g, r, a, b) => balconies(g, r, a, b),
  recess: (g, r, a, b, windows) => recess(g, r, a, b, windows),
};
const crown = kind => (kind === 'tower' || kind === 'corner' ? 199 : kind === 'brick' ? PARAPET : METAL);

function elevation(g, r, { line, run }) {
  const first = run[0][1], last = run.at(-1)[2], way = Math.sign(last - first), at = p => (p - first) * way * FT;
  face(g, place(...line(first)), place(...line(last)), () => {
    run.forEach(([kind, a, b, out, windows = []], i) => {
      g.push(0, 0, out * FT);
      DRAW[kind](g, r, at(a), at(b), windows.map(q => q.map(at)));
      g.pop();
      // where one stretch stands in front of the next, its side shows
      const next = run[i + 1];
      if (!next || next[3] === out) return;
      const x = at(b), front = Math.max(out, next[3]) * FT, back = Math.min(out, next[3]) * FT - (next[0] === 'balcony' || kind === 'balcony' ? .85 : 0);
      const top = height(crown(next[3] > out ? next[0] : kind));
      zinc(g, .95); g.quad([x, height(FLOORS[0] - 1.6), back], [x, height(FLOORS[0] - 1.6), front], [x, top, front], [x, top, back]);
    });
  });
}

// ---- street level: stone to shoulder height, brick above, and glass between
function pier(g, x, z0, z1, w = 2.8 * FT) {
  stone(g); box(g, x - w / 2, x + w / 2, height(FOOT), height(105.5), z0, z1);
  stone(g, 1.08); box(g, x - w / 2 - .03, x + w / 2 + .03, height(105.5), height(105.5) + .12, z0 - .02, z1 + .03);
  brick(g, 1, PALE); box(g, x - w / 2 + .05, x + w / 2 - .05, height(105.5) + .1, height(HEAD), z0, z1 - .05);
}
// The stone band under the second floor and the plain sign board below it
function fascia(g, x0, x1, z) {
  stone(g); box(g, x0, x1, height(BAND), height(FLOORS[0]), z - .5, z + .06);
  stone(g, .8); for (const h of [117.9, 119.6]) box(g, x0, x1, height(h) - .012, height(h) + .012, z, z + .064);
  g.set(STUCCO, .95); box(g, x0, x1, height(HEAD), height(BAND), z - .5, z - .02);
}
function shopfront(g, r, W, at, x0, x1, z, doors = []) {
  const low = Math.min(...[0, .5, 1].map(t => W.groundAt(...at(x0 + (x1 - x0) * t, z + .5)))) - .3, base = height(100.45) - 1.4, y0 = Math.max(low, base);
  stone(g, .95); box(g, x0, x1, height(FOOT), y0 + .45, z - .3, z + .04);
  const n = Math.max(2, Math.round((x1 - x0) / 1.5));
  glazing(g, r, x0, x1, y0 + .45, height(HEAD), z, Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), [.68], { bar: .07, glow: .5 });
  for (const x of doors) {
    g.set('#6f7472', .4, .5); box(g, x - .95, x + .95, y0 + .3, y0 + 2.55, z + .02, z + .1);
    for (const s of [-1, 1]) { g.set('#4a4234', .1, .4, -.2); flat(g, Math.min(x + s * .05, x + s * .87), Math.max(x + s * .05, x + s * .87), y0 + .4, y0 + 2.45, z + .11); }
  }
}

function street(g, r, W) {
  // Depot Avenue: set back behind the piers at both ends
  face(g, place(-1.4, -3.8), place(356.2, -3.8), (L, at) => {
    const x = u => (u + 1.4) * FT;
    fascia(g, 0, L, 0);
    for (const u of GRID) pier(g, Math.min(Math.max(x(u), 1.4 * FT), L - 1.4 * FT), -.9, .02);
    const front = -1.8 * FT - .3, deep = -10 * FT;
    shopfront(g, r, W, at, x(12), x(60), deep, [x(20), x(48)]);
    for (let i = 3; i < 10; i++) shopfront(g, r, W, at, i === 3 ? x(60) : x(GRID[i]) + .4, x(GRID[i + 1]) - .4, front, [x((GRID[i] + GRID[i + 1]) / 2) + (i === 3 ? -.6 : 0)]);
    shopfront(g, r, W, at, x(271.2), x(344.4), deep, [x(285), x(313)]);
    for (const u of [60, 271.2]) { brick(g, .95, PALE); box(g, x(u) - .12, x(u) + .12, height(FOOT), height(HEAD), deep, front + .1); }
    g.set(shade(STUCCO, .9), .95); box(g, 0, L, height(HEAD) - .02, height(HEAD) + .1, deep - .1, -.02);
    // the lobby's flat canopy
    zinc(g, .8); box(g, x(84) - 1.4, x(84) + 1.4, height(110), height(110) + .16, front, 1.1);
  });
  // The plaza by Gay Street
  face(g, place(-1.4, 101.4), place(-1.4, -3.8), (L, at) => {
    const x = d => (101.4 - d) * FT;
    fascia(g, 0, L, 0);
    for (const d of [100, 87.4, 73.8, 60.8, 47.2, 13.8, -2.4]) pier(g, x(d), -.9, .02);
    shopfront(g, r, W, at, 0, x(6.2), -12 * FT, [x(54), x(28)]);
    g.set(shade(STUCCO, .9), .95); box(g, 0, L, height(HEAD) - .02, height(HEAD) + .1, -12 * FT - .1, -.02);
  });
  // Williams Street: half the shop came forward in 2018, in brick on a stone base
  face(g, place(356.2, -3.8), place(356.2, 121), (L, at) => {
    const x = d => (d + 3.8) * FT;
    fascia(g, 0, L, 0);
    for (const d of [-2.4, 13.8, 47.2, 73.8, 100, 119.4]) pier(g, x(d), -.9, .02);
    shopfront(g, r, W, at, x(6.2), x(50), -11.8 * FT, [x(40)]);
    stone(g, .97); box(g, x(50), x(100), height(FOOT), height(105.5), -.5, -.06);
    brick(g, 1, PALE); box(g, x(50), x(100), height(105.5), height(HEAD), -.5, -.1);
    brick(g, .9, PALE); box(g, x(50) - .15, x(50) + .15, height(FOOT), height(HEAD), -11.8 * FT, -.1);
    g.set('#4d5052', .5, .4); for (const d of [84, 90]) box(g, x(d) - .5, x(d) + .5, height(FOOT), height(103.5), -.1, -.02);
    g.set('#17181a', 1); box(g, x(101.4), x(118), height(FOOT), height(HEAD), -4, -3.9);
    g.set(shade(STUCCO, .9), .95); box(g, 0, L, height(HEAD) - .02, height(HEAD) + .1, -11.8 * FT, -.02);
  });
  // The alley: screens over the parking, its gate and the ramp
  face(g, place(356.2, 121), place(72.6, 121), L => {
    const x = u => (356.2 - u) * FT, screens = [[325, 300.8], [297, 273], [269, 245], [241, 217], [213, 189], [185, 161], [156.6, 132.6], [99.6, 83.6]];
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.5, .05);
    const holes = [[346.6, 329], ...screens, [128.6, 104.6]].map(q => q.map(x)).sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [a, b] of [...holes, [L, L]]) {
      stone(g, .97); box(g, from, a, height(FOOT), height(105.5), -.4, .02); brick(g, 1, PALE); box(g, from, a, height(105.5), height(BAND), -.4, 0); from = b;
    }
    for (const [a, b] of screens.map(q => q.map(x))) {
      brick(g, 1, PALE); box(g, a, b, height(FOOT), height(102.4), -.4, 0);
      g.set('#1c1e1f', .9); flat(g, a, b, height(102.4), height(BAND), -.3);
      g.set(DARK, .5, .3); const n = 8;
      for (let i = 0; i <= n; i++) { const p = a + .04 + (b - a - .08) * i / n; box(g, p - .035, p + .035, height(102.4), height(BAND), -.16, -.06); }
      for (const h of [102.4, 111.6, 115.9]) box(g, a, b, height(h), height(h) + .09, -.16, -.06);
    }
    g.set('#101112', 1); flat(g, x(346.6), x(329), height(FOOT), height(BAND), -3);
    g.set('#6d7071', .5, .5); const [a, b] = [x(128.6), x(104.6)];
    for (let h = 99; h < 116; h += .75) box(g, a, b, height(h), height(h) + .15, -.2, -.12);
    g.set('#131415', 1); flat(g, a, b, height(FOOT), height(BAND), -.3);
  });
  face(g, place(72.6, 121), place(72.6, 101.4), L => {
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.4, .05); box(g, 0, L, height(FOOT), height(105.5), -.4, .02);
    brick(g, 1, PALE); box(g, 0, L, height(105.5), height(BAND), -.4, 0);
  });
  face(g, place(72.6, 101.4), place(-1.4, 101.4), L => {
    const x = u => (72.6 - u) * FT;
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.4, .05); box(g, 0, L, height(FOOT), height(105.5), -.4, .02);
    brick(g, 1, PALE); box(g, 0, L, height(105.5), height(BAND), -.4, 0);
    g.set('#565a5b', .5, .4); for (const [u, w] of [[67, 2.4], [40.8, 1]]) box(g, x(u) - w / 2, x(u) + w / 2, height(98), height(108.4), -.02, .06);
  });
}

// The roofs, the courtyard over the shops, and what stands on top
const OUTLINE = [[-1.4, -3.8], [117.9, -3.8], [117.9, 43], [237.7, 43], [237.7, -3.8], [356.2, -3.8], [356.2, 121], [286, 121], [286, 102], [254.6, 102], [254.6, 121],
  [193, 121], [193, 102], [161.6, 102], [161.6, 121], [72.6, 121], [72.6, 101.4], [-1.4, 101.4]];
function tops(g, r, W) {
  // here x runs along Depot Avenue and z toward it
  g.push(O[0], 0, O[1], 0, Math.atan2(-D[1], D[0]));
  const X = u => EAST + u * FT, Z = d => -(SOUTH + d * FT), slab = (u0, u1, y0, y1, d0, d1) => box(g, X(u0), X(u1), height(y0), height(y1), Z(d1), Z(d0));
  const local = P => P.map(([u, d]) => [X(u), Z(d)]);
  roofTop(g, local(OUTLINE), height(DECK), ROOF);
  // roofs of the bays that stand out from the walls
  for (const [a, b, c, d] of [[-4.4, 25.8, -11.8, 15], [105, 119.4, -6.8, 9.2], [236.2, 250.6, -6.8, 9.2], [343.2, 357.8, -6.8, 9.4], [343.2, 357.8, 103, 122.2], [-4.4, 11.6, 88.2, 101.4]])
    roofTop(g, local([[a, c], [b, c], [b, d], [a, d]]), height(DECK) + .01, ROOF);
  roofTop(g, local([[116, -3.4], [239, -3.4], [239, 43.5], [116, 43.5]]), height(FLOORS[0]) + .02, '#a59e90');
  g.set(shade(STUCCO, .8), .9); const step = 6;
  for (let u = 122; u < 236; u += step) slab(u, u + .06, 121.3, 121.34, -3, 40);
  for (let d = 2; d < 40; d += step) slab(119.5, 236, 121.3, 121.34, d, d + .06);
  // the corner's top floor closes behind its glass, under a wide flat roof
  zinc(g, .97); slab(-3.6, 25.5, 183.4, 199, 14.6, 15); slab(25.4, 25.8, 183.4, 199, -5.5, 15); slab(-4.3, -3.9, 183.4, 199, 14, 15);
  g.set('#6a6867', .5, .3); slab(-6.4, 27.4, 198.9, 201.6, -13.8, 17);
  g.set(ROOF, .92, 0, 0, 15); slab(-5.8, 26.8, 201.6, 201.75, -13.2, 16.4);
  // the rooms on the roof: the penthouse, with a glazed front to its terrace, and the stair
  zinc(g); slab(25.8, 52.8, DECK, 197, 6, 27); slab(1.6, 25.8, DECK, 197, 15, 27);
  g.set(ROOF, .92, 0, 0, 15); slab(1.8, 52.6, 197, 197.12, 6.2, 26.8);
  zinc(g); slab(287.2, 310.4, DECK, 195.2, 65.4, 76.8);
  g.pop();
  face(g, place(27, 5.9), place(52, 5.9), L => glazing(g, r, .3, L - .3, height(186), height(194.8), .02, [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6], [], { glow: .1 }));
  face(g, place(119.4, -3), place(236.2, -3), L => railing(g, 0, L, height(FLOORS[0]), 0));
}

export function regasSquare(g, W) {
  const r = rng(1919);
  for (const wall of Object.values(WALLS)) elevation(g, r, wall);
  street(g, r, W);
  tops(g, r, W);
  return g;
}

// What hides the city behind it: lines well inside the walls, below the roof
export const solidWalls = [[[16, 12], [16, 96]], [[16, 48], [340, 48]], [[340, 12], [340, 98]], [[80, 96], [340, 96]], [[16, 12], [112, 12]], [[242, 12], [340, 12]]]
  .map(([a, b]) => [...place(...a), ...place(...b), 31.5, 54]);

export function regas(W, add) {
  const mesh = add(regasSquare(new Geo(), W), 0, 0, 0);
  mesh.name = 'regas_square'; mesh.material = lit();
  mesh.userData.solidWalls = solidWalls;
}
