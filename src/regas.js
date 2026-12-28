// Regas Square, 333 West Depot Avenue: 101 flats over shops, finished after
// the 2016 survey. Plan, floors, bays, windows and materials come from the
// elevations approved by the Design Review Board in 2017 and 2018. Colors
// and rooflines are checked on street-level pictures of November 2025.
// The market's entrance and sign follow two photographs of 2024 and 2026.
// See references/old-city.md for what is measured and what is a guess.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { patio, regasMaterial } from './regasPatio.js';
import { face, roofTop, shade } from './crossover.js';
import { paintSign } from './signs.js';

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

const BRICK = '#6b3a31', COURSE = '#47302c', PALE = '#8c7c66', ZINC = '#7e8286', PANEL = '#45474b', ALUMINUM = '#8d9294', STONE = '#b8b2a5', STUCCO = '#aaa598', DARK = '#26282a', ROOF = '#aaa89f';
const GLASS = ['#43565e', '#607779', '#83999b', '#293c44'];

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
function glazing(g, r, x0, x1, y0, y1, z, cuts = [], rails = [], { bar = .05, glow = .08, deep = .07, frame = DARK, warm = false } = {}) {
  const X = [0, ...cuts, 1].map(t => x0 + (x1 - x0) * t), Y = [0, ...rails, 1].map(t => y0 + (y1 - y0) * t);
  for (let i = 1; i < X.length; i++) {
    const on = r() < glow ? -.3 : 0, tint = GLASS[Math.floor(r() * 4)];
    for (let j = 1; j < Y.length; j++) { g.set(tint, .12, .28, warm ? -.77 : on); flat(g, X[i - 1], X[i], Y[j - 1], Y[j], z); }
  }
  g.set(frame, .5, .3);
  for (const x of X.slice(1, -1)) box(g, x - bar / 2, x + bar / 2, y0, y1, z - .02, z + deep);
  box(g, x0, x0 + bar, y0, y1, z - .02, z + deep);
  box(g, x1 - bar, x1, y0, y1, z - .02, z + deep);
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

function brickwork(g, r, x0, x1, windows, top = PARAPET, upper = PALE, start = 0) {
  const y = height, spans = windows.map(q => [...q].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  const course = (from, to, col) => { brick(g, .97 + r() * .05, col); flat(g, x0, x1, y(from), y(to), 0); };
  let from = FLOORS[start];
  FLOORS.forEach((_, i) => {
    if (i < start) return;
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
  for (const f of FLOORS.slice(start, 4)) for (const h of f === FLOORS[0] ? [2.7] : [.1, 2.7]) box(g, x0, x1, y(f + h), y(f + h + .45), -.01, .022);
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
    glazing(g, r, x0, x1, y(a), y(b), -.06, cuts, [i < 4 ? .26 : .22, ...(i < 4 ? [] : [.8])], { deep: .1, glow: .06, frame: ALUMINUM, warm: tower && i >= 4 });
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
  const glass = g.glass;
  glass.push().M.copy(g.M);
  flat(glass, x0, x1, y + .06, top - .04, z);
  for (const [x, back] of ends) glass.quad([x, y + .06, back], [x, y + .06, z], [x, top - .04, z], [x, top - .04, back]);
  glass.pop();
  g.set('#55585a', .45, .5); box(g, x0, x1, top - .04, top, z - .025, z + .025);
  for (const [x, back] of ends) box(g, x - .02, x + .02, top - .04, top, back, z);
  const n = Math.max(1, Math.round((x1 - x0) / 1.3));
  for (let i = 0; i <= n; i++) { const x = x0 + .02 + (x1 - x0 - .04) * i / n; box(g, x - .02, x + .02, y, top, z - .02, z + .02); }
}

// Sliding doors behind a balcony on every floor
function balconies(g, r, x0, x1, start = 0) {
  const y = height, z = -.85, out = .75, w = x1 - x0, flip = r() < .5, at = t => x0 + w * (flip ? 1 - t : t);
  for (const [i, f] of FLOORS.entries()) {
    if (i < start) continue;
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
  brick: (g, r, a, b, windows, start) => brickwork(g, r, a, b, windows, PARAPET, PALE, start),
  glass: (g, r, a, b) => bay(g, r, a, b, METAL),
  tower: (g, r, a, b) => bay(g, r, a, b, 199, true),
  corner(g, r, a, b) {
    bay(g, r, a, b, 199, true);
    for (const f of FLOORS) { zinc(g, .95); box(g, a + .02, b, height(f) - .3, height(f), -.05, 1.45); railing(g, a + .05, b - .06, height(f), 1.38, [[b - .06, 0]]); }
  },
  balcony: (g, r, a, b, _, start) => balconies(g, r, a, b, start),
  recess: (g, r, a, b, windows) => recess(g, r, a, b, windows),
};
const crown = kind => (kind === 'tower' || kind === 'corner' ? 199 : kind === 'brick' ? PARAPET : METAL);

function elevation(g, r, { line, run }) {
  const first = run[0][1], last = run.at(-1)[2], way = Math.sign(last - first), at = p => (p - first) * way * FT;
  face(g, place(...line(first)), place(...line(last)), () => {
    run.forEach(([kind, a, b, out, windows = []], i) => {
      g.push(0, 0, out * FT);
      DRAW[kind](g, r, at(a), at(b), windows.map(q => q.map(at)), run === WALLS.court.run ? 1 : 0);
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
function pier(g, x, z0, z1, w = 4.4 * FT) {
  stone(g); box(g, x - w / 2, x + w / 2, height(FOOT), height(105.5), z0, z1);
  stone(g, 1.08); box(g, x - w / 2 - .03, x + w / 2 + .03, height(105.5), height(105.5) + .12, z0 - .02, z1 + .03);
  brick(g, 1, PALE); box(g, x - w / 2 + .05, x + w / 2 - .05, height(105.5) + .1, height(BAND), z0, z1 - .05);
}
// The stone band under the second floor and the plain sign board below it
function band(g, x0, x1, z) {
  stone(g); box(g, x0, x1, height(BAND), height(FLOORS[0]), z - .9, z + .06);
  // three courses of long blocks, their joints staggered
  const rows = [116.25, 117.9, 119.6, 121.25].map(height), long = 1.04;
  stone(g, .72);
  for (let i = 0; i < 3; i++) {
    if (i) flat(g, x0, x1, rows[i] - .01, rows[i] + .01, z + .064);
    for (let x = x0 + (i % 2 ? long / 2 : long); x < x1; x += long) flat(g, x - .008, x + .008, rows[i], rows[i + 1], z + .064);
  }
}
function fascia(g, x0, x1, z) {
  band(g, x0, x1, z);
  g.set(STUCCO, .95); box(g, x0, x1, height(HEAD), height(BAND) + .02, z - 1, z - .62);
}
function shopfront(g, r, W, at, x0, x1, z, doors = []) {
  // A single arcade can climb nearly half a metre. Keep the glazing
  // level above its highest paving and step each door down to the walk.
  const n = Math.max(2, Math.round((x1 - x0) / 1.5));
  const grade = x => W.groundAt(...at(x, z + .15));
  const sill = Math.max(...Array.from({ length: n + 1 }, (_, i) => grade(x0 + (x1 - x0) * i / n))) + .15;
  stone(g, .95); box(g, x0, x1, height(FOOT), sill, z - .3, z + .04);
  glazing(g, r, x0, x1, sill, height(HEAD), z, Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), [.62], { bar: .07, glow: .5, frame: ALUMINUM });
  for (const x of doors) {
    const floor = grade(x);
    g.set('#6f7472', .4, .5);
    box(g, x - .95, x + .95, floor - .05, floor + 2.25, z + .02, z + .1);
    for (const s of [-1, 1]) {
      const mid = x + s * .46;
      g.set('#4a4234', .1, .4, -.2); flat(g, mid - .41, mid + .41, floor + .16, floor + 2.15, z + .12);
      g.set(ALUMINUM, .35, .6); box(g, mid - .41, mid + .41, floor + .96, floor + 1.03, z + .09, z + .16);
    }
  }
}

function serviceDoor(g, W, at, x, width, z, top) {
  const floor = W.groundAt(...at(x, z + .1));
  g.set('#565a5b', .5, .4);
  box(g, x-width/2, x+width/2, floor-.06, Math.max(height(top), floor+2.1), z-.08, z);
  g.set(ALUMINUM, .4, .55);
  box(g, x-width/2+.12, x-width/2+.16, floor+.9, floor+1.23, z, z+.07);
}

// ---- Marble City Market, between column lines 10 and 11
const MARKET = 9, FLOOR = 99.4, TRANSOM = 107.3;
// Its terrace, level with the floor above the falling pavement: where it runs along the front, how far
// it stands out from the wall, its steps, and the rails on both sides of the way in
export const TERRACE = { from: 215.2, to: 272.6, back: -.85, out: 1.9, steps: 3, tread: .36, rails: [[215.6, 252.6], [261.6, 272.2]] };

// Letters as strokes, in heights of a capital: [width, ...lines]
const bend = (x, y, rx, ry, from, to, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const LETTERS = {
  M: [1.08, [[.07, 0], [.07, 1], [.54, .28], [1.01, 1], [1.01, 0]]],
  A: [1.08, [[.03, 0], [.54, 1], [1.05, 0]], [[.22, .28], [.86, .28]]],
  R: [.92, [[.07, 0], [.07, .93], ...bend(.52, .67, .32, .26, 90, -90), [.07, .41]], [[.5, .41], [.88, 0]]],
  B: [.92, [[.07, .07], [.07, .93], ...bend(.52, .73, .27, .2, 90, -90), [.07, .53]], [[.5, .53], ...bend(.54, .3, .3, .23, 90, -90), [.07, .07]]],
  L: [.8, [[.07, 1], [.07, .07], [.76, .07]]],
  E: [.82, [[.76, .93], [.07, .93], [.07, .07], [.76, .07]], [[.07, .5], [.68, .5]]],
  C: [1.04, bend(.55, .5, .47, .43, 42, 318, 18)],
  I: [.16, [[.08, 0], [.08, 1]]],
  T: [.9, [[0, .93], [.9, .93]], [[.45, .93], [.45, 0]]],
  Y: [1, [[.02, 1], [.5, .45], [.98, 1]], [[.5, .45], [.5, 0]]],
  3: [.62, bend(.3, .73, .25, .2, 150, -90), bend(.3, .29, .28, .22, 90, -150)],
  ' ': [.42],
};
// The word Market in handwriting: a few loose strokes
const SCRIPT = [
  [[0, -.22], [.2, .5], [.3, .95], [.36, .4], [.42, .12], [.62, .7], [.74, .95], [.72, .4], [.8, .1], [.96, .24]],
  [[1.28, .46], [1.1, .48], [1, .24], [1.1, .1], [1.26, .3], [1.32, .46], [1.28, .16], [1.42, .16], [1.52, .5], [1.52, .12], [1.62, .4], [1.8, .48]],
  [[1.84, .08], [1.96, .6], [2.08, 1.02]], [[2.3, .56], [2, .34], [2.12, .2], [2.32, .08]],
  [[2.4, .26], [2.6, .4], [2.52, .55], [2.38, .36], [2.46, .1], [2.72, .2]], [[2.84, .08], [2.92, .6], [3.04, 1.08]], [[2.62, .82], [3.1, .92], [3.7, .98]],
];
const wide = (text, gap) => [...text].reduce((n, c) => n + LETTERS[c][0] + gap, -gap);
// The market's name on its sign board, as strokes in meters from the board's lower left corner:
// first a brighter edge, for the light behind the letters, then the letters themselves
export const SIGN = { from: 245.6, width: 7.06, foot: 112.55, height: .9 };
export function signStrokes() {
  const size = .465, gap = .13, y = .21, x = .1, script = x + wide('MARBLE CITY', gap) * size + .12, out = [];
  for (const [color, more] of [['#4a97d8', .035], ['#173f73', 0]]) {
    let at = x;
    for (const c of 'MARBLE CITY') { for (const line of LETTERS[c].slice(1)) out.push({ color, width: .092 + more, points: line.map(([a, b]) => [at + a * size, y + b * size]) }); at += (LETTERS[c][0] + gap) * size; }
    for (const line of SCRIPT) {
      const curve = new T.CatmullRomCurve3(line.map(q => new T.Vector3(...q, 0))).getPoints(line.length * 4);
      out.push({ color, width: .036 + more, points: curve.map(q => [script + q.x * .49, y + q.y * .49]) });
    }
  }
  return out;
}
// Painted, because games get night light from painted signs only, and simplify small plain shapes.
// The middle stands at u along the front, foot in feet, and out meters from the line of the piers.
function painted(mesh, name, strokes, { u, foot, width, height: tall, out, k, glow }) {
  const material = paintSign(Math.round(width * k), Math.round(tall * k), 'transparent', p => {
    p.lineJoin = 'round';
    for (const { color, width: w, points } of strokes) {
      p.strokeStyle = color; p.lineWidth = w * k; p.beginPath();
      points.forEach(([a, b], i) => p[i ? 'lineTo' : 'moveTo'](a * k, (tall - b) * k));
      p.stroke();
    }
  }, glow);
  material.alphaTest = .4;
  const plane = new T.Mesh(new T.PlaneGeometry(width, tall), material), [x, z] = place(u, -3.8 - out / FT);
  plane.position.set(x, height(foot) + tall / 2, z); plane.rotation.y = Math.atan2(-D[1], D[0]);
  plane.name = name; mesh.add(plane);
}
function signs(mesh) {
  painted(mesh, 'marble_city_market_sign', signStrokes(), { ...SIGN, u: SIGN.from + SIGN.width / 2 / FT, out: -.57, k: 290, glow: 2.5 });
  const size = .2, step = (LETTERS[3][0] + .2) * size, digits = [0, 1, 2].flatMap(i => LETTERS[3].slice(1).map(line => ({ color: '#d9d7cf', width: .032, points: line.map(([a, b]) => [.04 + i * step + a * size, .04 + b * size]) })));
  painted(mesh, 'marble_city_market_number', digits, { u: 257.35, foot: TRANSOM + .33, width: .08 + 2 * step + LETTERS[3][0] * size, height: .28, out: -.77, k: 700, glow: .3 });
}

function market(g, r, W, at, x, z) {
  const y0 = height(FLOOR), head = height(HEAD), rail = (TRANSOM - FLOOR) / (HEAD - FLOOR), silver = { frame: ALUMINUM, bar: .08, glow: 1 };
  // Run the jambs into the narrower brick above the stone pier bases.
  for (const [a, b] of [[245.2, 251.9], [262.7, 269.2]]) glazing(g, r, x(a), x(b), y0 + .12, head, z, [], [rail], silver);
  for (const [a, b] of [[251.9, 254.2], [260.5, 262.7]]) glazing(g, r, x(a), x(b), y0 + .12, head, z - .05, [.55], [rail], silver);
  glazing(g, r, x(254.2), x(260.5), height(TRANSOM), head, z, [], [], silver);
  stone(g, .95); box(g, x(245.3), x(269.1), height(FOOT), y0 + .12, z - .4, z + .1);
  // a pair of silver doors with a push bar and a pull on each
  const m = x(257.35), w = x(260.5) - m;
  g.set(DARK, .9);
  for (const p of [m - w, m, m + w]) flat(g, p - .02, p + .02, y0, height(TRANSOM), z + .01);
  for (const s of [-1, 1]) {
    const a = Math.min(m, m + s * w), b = Math.max(m, m + s * w);
    g.set('#4a3d2c', .1, .4, -.3); flat(g, a + .14, b - .14, y0 + .42, height(TRANSOM) - .16, z + .03);
    g.set(ALUMINUM, .4, .5);
    box(g, a + .01, a + .15, y0, height(TRANSOM), z, z + .07); box(g, b - .15, b - .01, y0, height(TRANSOM), z, z + .07);
    box(g, a + .15, b - .15, y0, y0 + .43, z, z + .07); box(g, a + .15, b - .15, height(TRANSOM) - .16, height(TRANSOM), z, z + .07); box(g, a + .15, b - .15, y0 + 1.02, y0 + 1.08, z, z + .08);
    g.set('#c3c7c8', .3, .7); box(g, m + s * .19 - .015, m + s * .19 + .015, y0 + .95, y0 + 1.35, z + .1, z + .13);
  }
  // the terrace on its brown steps, down to the pavement
  const { from, to, back, out, steps, tread, rails } = TERRACE, ground = u => W.groundAt(...at(x(u), out + steps * tread));
  const low = Math.min(ground(from), ground(to), ground(257)), rise = (y0 - ground(257)) / (steps + 1);
  g.set('#a39e93', .93, 0, 0, 15); box(g, x(from), x(to), low - .6, y0, back - .1, out);
  for (let i = 1; i <= steps; i++) { g.set(shade('#765540', .94 + i % 2 * .08), .92, 0, 0, 15); box(g, x(from), x(to), low - .6, y0 - i * rise, out - .1, out + i * tread); }
  g.set('#1b1c1d', .5, .4);
  for (const run of rails) {
    const [a, b] = run.map(x), n = Math.round((b - a) / 1.9), z1 = out - .12;
    for (let i = 0; i <= n; i++) { const p = a + (b - a) * i / n; box(g, p - .025, p + .025, y0, y0 + 1.07, z1 - .025, z1 + .025); }
    for (const h of [.5, 1.05]) g.bar([a, y0 + h, z1], [b, y0 + h, z1], .025, 4);
  }
  // rails down the steps beside the way in, and across the terrace's two ends
  for (const u of [252.6, 261.6]) {
    const foot = out + steps * tread, y = y0 - rise * (steps + 1);
    g.bar([x(u), y0 + 1.05, out - .12], [x(u), y + 1, foot], .025, 4).bar([x(u), y0 + .5, out - .12], [x(u), y + .45, foot], .025, 4); box(g, x(u) - .025, x(u) + .025, y - .1, y + 1, foot - .025, foot + .025);
  }
  for (const u of [from + .4, to - .4]) for (const h of [.5, 1.05]) g.bar([x(u), y0 + h, back + .6], [x(u), y0 + h, out - .12], .025, 4);
}

function street(g, r, W) {
  const westSetback = 12, westShop = -1.4 + westSetback;
  // Depot Avenue: set back behind the piers at both ends
  face(g, place(-1.4, -3.8), place(356.2, -3.8), (L, at) => {
    const x = u => (u + 1.4) * FT;
    fascia(g, 0, L, 0);
    for (const u of GRID) pier(g, Math.min(Math.max(x(u), 1.4 * FT), L - 1.4 * FT), -.95, -.3);
    const front = -.85, deep = -10 * FT;
    for (const [a, b] of [[-1.4, 25.8], [92.8, 119.4], [236.2, 262.6], [331, 356.2]]) band(g, x(a), x(b), .8);
    shopfront(g, r, W, at, x(westShop), x(60), deep, [x(20), x(48)]);
    market(g, r, W, at, x, front);
    for (let i = 3; i < 10; i++) if (i !== MARKET) shopfront(g, r, W, at, i === 3 ? x(60) : x(GRID[i]) + .4, x(GRID[i + 1]) - .4, front, i === MARKET - 1 ? [] : [x((GRID[i] + GRID[i + 1]) / 2) + (i === 3 ? -.6 : 0)]);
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
    for (const d of [100, 87.4, 73.8, 60.8, 47.2, 13.8, -2.4]) pier(g, x(d), -.95, -.3);
    shopfront(g, r, W, at, 0, x(6.2), -westSetback * FT, [x(54), x(28)]);
    g.set(shade(STUCCO, .9), .95); box(g, 0, L, height(HEAD) - .02, height(HEAD) + .1, -westSetback * FT - .1, -.02);
  });
  // The alley ramp and the opening on Williams share the ramp's east wall.
  const rampEnd = 346.6, rampDepth = 3, rampBack = 121 - rampDepth / FT, shared = (rampEnd - 356.2) * FT;
  const jamb = (x, top, back, front) => g.quad([x, height(FOOT), back], [x, height(FOOT), front], [x, height(top), front], [x, height(top), back]);
  // Williams Street: half the shop came forward in 2018, in brick on a stone base
  face(g, place(356.2, -3.8), place(356.2, 121), (L, at) => {
    const x = d => (d + 3.8) * FT;
    fascia(g, 0, L, 0);
    for (const d of [-2.4, 13.8, 47.2, 73.8, 100, 119.4]) pier(g, x(d), -.95, -.3);
    shopfront(g, r, W, at, x(6.2), x(50), -11.8 * FT, [x(40)]);
    stone(g, .97); box(g, x(50), x(100), height(FOOT), height(105.5), -.5, -.06);
    brick(g, 1, PALE); box(g, x(50), x(100), height(105.5), height(HEAD), -.5, -.1);
    brick(g, .9, PALE); box(g, x(50) - .15, x(50) + .15, height(FOOT), height(HEAD), -11.8 * FT, -.1);
    for (const d of [84, 90]) serviceDoor(g, W, at, x(d), 1, -.02, 103.5);
    g.set('#17181a', 1); flat(g, x(101.4), x(rampBack), height(FOOT), height(HEAD), -3.9);
    jamb(x(101.4), HEAD, -3.9, -.8);
    jamb(x(rampBack), HEAD, -3.9, shared);
    jamb(x(118), HEAD, shared, -.8);
    g.set(shade(STUCCO, .9), .95);
    box(g, 0, x(rampBack), height(HEAD) - .02, height(HEAD) + .1, -4, -.02);
    box(g, x(rampBack), L, height(HEAD) - .02, height(HEAD) + .1, shared, -.02);
  });
  // The alley: screens over the parking, its gate and the ramp
  face(g, place(356.2, 121), place(72.6, 121), L => {
    const x = u => (356.2 - u) * FT, screens = [[325, 300.8], [297, 273], [269, 245], [241, 217], [213, 189], [185, 161], [156.6, 132.6], [99.6, 83.6]];
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.5, .05);
    const holes = [[rampEnd, 329], ...screens, [128.6, 104.6]].map(q => q.map(x)).sort((a, b) => a[0] - b[0]);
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
    const left = x(rampEnd), right = x(329), ceiling = height(BAND);
    g.set('#101112', 1); flat(g, left, right, height(FOOT), ceiling, -rampDepth);
    for (const p of [left, right]) jamb(p, BAND, -rampDepth, -.4);
    g.quad([left, ceiling, -.5], [right, ceiling, -.5], [right, ceiling, -rampDepth], [left, ceiling, -rampDepth]);
    g.set('#6d7071', .5, .5); const [a, b] = [x(128.6), x(104.6)];
    for (let h = 99; h < 116; h += .75) box(g, a, b, height(h), height(h) + .15, -.2, -.12);
    g.set('#131415', 1); flat(g, a, b, height(FOOT), height(BAND), -.3);
  });
  face(g, place(72.6, 121), place(72.6, 101.4), L => {
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.4, .05); box(g, 0, L, height(FOOT), height(105.5), -.4, .02);
    brick(g, 1, PALE); box(g, 0, L, height(105.5), height(BAND), -.4, 0);
  });
  face(g, place(72.6, 101.4), place(-1.4, 101.4), (L, at) => {
    const x = u => (72.6 - u) * FT;
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.4, .05); box(g, 0, L, height(FOOT), height(105.5), -.4, .02);
    brick(g, 1, PALE); box(g, 0, L, height(105.5), height(BAND), -.4, 0);
    for (const [u, w] of [[67, 2.4], [40.8, 1]]) serviceDoor(g, W, at, x(u), w, .06, 108.4);
  });
}

// Sheet A209. The club room has doors directly onto the courtyard, with
// recessed bays below the balconies. u runs along the back wall in feet.
function club(g) {
  const r = rng(12125), floor = height(FLOORS[0]), top = height(FLOORS[1]), head = floor + 2.9;
  face(g, place(0, 40), place(237.7, 40), () => {
    const x = u => u * FT;
    function brickPanel(a, b, low = floor) {
      brick(g); flat(g, x(a), x(b), low, top, 0);
      g.set(COURSE, .9, 0, 0, 16);
      for (const h of [.84, 2.95]) if (floor + h > low) box(g, x(a), x(b), floor + h, floor + h + .093, -.01, .017);
    }
    function entry(a, b, leaves, depth = .13) {
      const left = x(a), right = x(b), mid = (left + right) / 2;
      const width = right - left, frame = '#b4b9b9', warm = a >= 132 && a < 199;
      const cuts = leaves === 2 ? [.21, .5, .79] : leaves === 1 ? (width < 1.5 ? [] : [.34, .66]) : [.5];
      glazing(g, r, left, right, floor, head, -depth, cuts, [.76], { frame, warm, bar: .069, glow: .08 });
      brick(g, .8);
      for (const p of [left, right]) g.quad([p, floor, 0], [p, floor, -depth], [p, head, -depth], [p, head, 0]);
      g.quad([left, head, 0], [right, head, 0], [right, head, -depth], [left, head, -depth]);
      brickPanel(a, b, head);
      g.set(frame, .37, .5);
      for (let i = 0; i < leaves; i++) {
        const w = width * (leaves === 1 ? (width < 1.5 ? .99 : .32) : .29), c = mid + (i - (leaves - 1) / 2) * w;
        for (const side of [-1, 1]) g.box(c + side * (w / 2 - .037), floor + 1.1, .046 - depth, .072, 2.2, .073);
        for (const h of [.07, 2.14]) g.box(c, floor + h, .045 - depth, w - .12, .12, .071);
        g.box(c, floor + 1, .09 - depth, w - .09, .028, .037);
      }
    }
    entry(117.9, 129.4, 2, .85);
    brickPanel(129.4, 132.2); entry(132.2, 142.2, 1); brickPanel(142.2, 145);
    entry(145, 157, 2, .85);
    brickPanel(157, 159); entry(159, 168.6, 2); brickPanel(168.6, 170); entry(170, 179.4, 2);
    brickPanel(179.4, 181.7); entry(181.7, 185, 1); brickPanel(185, 186.4);
    entry(186.4, 199.4, 1, .85);
    brickPanel(199.4, 201.5); entry(201.5, 209, 0); brickPanel(209, 215.2);
    brickPanel(215.2, 222.2, height(lintel(0)));
    brick(g); flat(g, x(215.2), x(222.2), floor, height(sill(0)), 0);
    opening(g, r, x(215.2), x(222.2), height(sill(0)), height(lintel(0)), false);
    brickPanel(222.2, 229.6); entry(229.6, 237.7, 2, .85);
    for (const u of [130, 143.8, 158, 185.7, 200.3, 227.8]) {
      g.set('#292523', .45, .3).cyl(x(u), floor + 2.27, .1, .056, .32, 8);
      for (const h of [2.09, 2.45]) g.set('#e9bb73', .2, 0, -.75).cyl(x(u), floor + h, .1, .05, .044, 8);
    }
  });
}

const guard = g => face(g, place(119.4, -3.25), place(236.2, -3.25), L => {
  const y = height(FLOORS[0]);
  brick(g); box(g, 0, L, y - .04, y + .65, -.16, .16);
  stone(g, 1.2); box(g, 0, L, y + .65, y + .72, -.2, .2);
  g.set(ALUMINUM, .35, .6); box(g, 0, L, y + 1.12, y + 1.15, -.02, .02);
  for (let i = 0; i <= 20; i++) g.box(L * i / 20, y + .92, 0, .028, .4, .035);
});

export function courtGlass(g = new Geo()) {
  const y = height(FLOORS[0]);
  face(g, place(119.4, -3.25), place(236.2, -3.25), L => {
    g.set('#b3c7cc', .13, .18);
    for (let i = 0; i < 20; i++) flat(g, L * i / 20 + .014, L * (i + 1) / 20 - .014, y + .72, y + 1.12, 0);
  });
  const material = new T.MeshStandardMaterial({ side: T.DoubleSide, color: '#b3c7cc', transparent: true, opacity: .19, roughness: .13, metalness: .18, depthWrite: false });
  const mesh = new T.Mesh(g.done(), material);
  mesh.name = 'regas_courtyard_glass';
  mesh.userData.glassPanels = true;
  mesh.renderOrder = 2;
  return mesh;
}

// Condenser banks on the pale membrane. Each row starts at u,d in feet.
// Shadowed pairs, fan diameters and the small exhaust curbs are estimates.
function equipment(g) {
  const banks = [
    [77, 21, 4], [65, 26, 6], [99, 26, 5, true], [83, 51, 3], [84, 57, 4],
    [87, 71, 3], [80, 76, 5], [84, 82, 4], [84, 90, 4],
    [313, 34, 5], [311, 40, 6], [316, 55, 5], [316, 60, 5],
    [282, 16, 5, true], [268, 23, 4, true], [263, 25, 3, true],
    [261, 54, 2], [261, 60, 2], [264, 70, 2], [264, 76, 2],
    [255, 59, 2, true], [180, 83, 2], [176, 89, 3], [132, 82, 3],
    [136, 90, 3], [116, 87, 4], [75, 35, 2]
  ];
  const fan = i => [.32 * Math.cos(i * Math.PI / 6), .926, -.32 * Math.sin(i * Math.PI / 6)];
  for (const [u, d, n, vertical] of banks) {
    const w = (n - 1) * 1.49;
    g.push(u * FT, 0, -d * FT, 0, vertical ? Math.PI / 2 : 0);
    g.set('#74777b', .7, .25).box(w / 2, .07, 0, w + 1, .14, 1);
    for (let i = 0; i < n; i++) g.roofUnit(() => {
      g.push(i * 1.49);
      g.set('#646b73', .5, .3).box(0, .52, 0, .82, .76, .82);
      g.set('#a1a7ab', .4, .4).box(0, .885, 0, .87, .07, .87);
      g.set('#272a30', .6, .3);
      for (let j = 0; j < 12; j++) g.tri([0, .927, 0], fan(j), fan(j + 1));
      g.pop();
    });
    g.pop();
  }
  for (const [u, d] of [[35, 80], [59, 87], [73, 91], [111, 69], [153, 90], [186, 70],
    [212, 89], [236, 64], [275, 90], [301, 88], [339, 86], [339, 67], [332, 25], [297, 23], [109, 40]]) {
    g.set('#888f96', .42, .45).box(u * FT, .21, -d * FT, .93, .42, .87);
    g.set('#50555c', .48, .3).cyl(u * FT, .56, -d * FT, .24, .28, 8, .86);
  }
  for (const [u, d, n] of [[62, 54, 4], [62, 61, 4], [63, 69, 2], [63, 77, 2], [289, 55, 4], [289, 61, 4]])
    for (let i = 0; i < n; i++) g.set('#98a3ae', .33, .45).box(u * FT + i * 2, .13, -d * FT, 1.2, .26, 1.42);
  // White service pads follow the offsets around the mechanical groups.
  g.set('#dddacf');
  for (const [a, b, d] of [[30, 105, 47], [105, 175, 60], [175, 237, 52], [237, 291, 48], [291, 312, 48]]) {
    const n = Math.round((b - a) / 3), step = (b - a) * FT / n;
    for (let i = 0; i < n; i++) {
      const x = a * FT + i * step, z = -d * FT;
      g.quad([x, .025, z + .45], [x + step - .035, .025, z + .45], [x + step - .035, .025, z - .45], [x, .025, z - .45]);
    }
  }
  for (const [u, d, length] of [[30, 37, 10], [105, 47, 13], [175, 52, 8], [237, 48, 4], [312, 48, 17]])
    g.box(u * FT, .013, -(d + length / 2) * FT, .89, .026, length * FT);
}

// The roofs, the courtyard over the shops, and what stands on top
const OUTLINE = [[-1.4, -3.8], [117.9, -3.8], [117.9, 40], [237.7, 40], [237.7, -3.8], [356.2, -3.8], [356.2, 121], [286, 121], [286, 102], [254.6, 102], [254.6, 121],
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
  g.push(EAST, height(FLOORS[0]) + .02, -SOUTH);
  patio(g);
  g.pop();
  g.push(EAST, height(DECK), -SOUTH);
  equipment(g);
  g.pop();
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
  club(g);
  guard(g);
}

export function regasSquare(g, W) {
  const r = rng(1919);
  g.glass = new Geo().set('#b3c7cc', .13, .18);
  for (const wall of Object.values(WALLS)) elevation(g, r, wall);
  street(g, r, W);
  tops(g, r, W);
  return g;
}

// What hides the city behind it: lines well inside the walls, below the roof
export const solidWalls = [[[16, 12], [16, 96]], [[16, 48], [340, 48]], [[340, 12], [340, 98]], [[80, 96], [340, 96]], [[16, 12], [112, 12]], [[242, 12], [340, 12]]]
  .map(([a, b]) => [...place(...a), ...place(...b), 31.5, 54]);

export function regas(W, add) {
  const g = regasSquare(new Geo(), W), mesh = add(g, 0, 0, 0);
  mesh.name = 'regas_square'; mesh.material = regasMaterial();
  mesh.add(courtGlass(g.glass));
  mesh.userData.solidWalls = solidWalls;
  signs(mesh);
}

// The terrace and its steps to stand on, and the rails that close it
export function regasWalk(W) {
  const { from, to, back, out, steps, tread, rails } = TERRACE, y0 = height(FLOOR), at = (u, z) => place(u, -3.8 - z / FT);
  const p = (u, z, y) => { const [X, Z] = at(u, z); return [X, y, Z]; }, middle = (back + out) / 2, foot = out + steps * tread, low = W.groundAt(...at(257, foot));
  const decks = [[...p(from, middle, y0), ...p(to, middle, y0), out - back], [...p(257.1, foot, low), ...p(257.1, out, y0), 9 * FT]];
  const row = (a, b, h = 1.07) => [...a, ...b, low - .2, y0 - low + .2 + h];
  return [decks, [...rails.map(([a, b]) => row(at(a, out), at(b, out))), row(at(from, back), at(from, out)), row(at(to, back), at(to, out)),
    row(at(252.6, out), at(252.6, foot)), row(at(261.6, out), at(261.6, foot))]];
}
