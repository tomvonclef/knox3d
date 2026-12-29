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

const BRICK = '#874436', COURSE = '#583838', PALE = '#ab977a', ZINC = '#949699', PANEL = '#747376', ALUMINUM = '#cad0ce', STONE = '#d2ccbd', STUCCO = '#c2bba9', DARK = '#26282a', ROOF = '#d0cec4';
const GLASS = ['#537278', '#709691', '#a6bfbe', '#293c44'];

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

// A frame member has a face and two returns. The back is against
// opaque glass and the ends terminate in the adjoining frame.
function frameBar(g, a, b, lo, hi, z, depth, upright) {
  const front = z + depth;
  flat(g, a, b, lo, hi, front);
  if (upright) {
    for (const x of [a, b]) g.quad([x, lo, z], [x, lo, front], [x, hi, front], [x, hi, z]);
  } else {
    for (const y of [lo, hi]) g.quad([a, y, z], [a, y, front], [b, y, front], [b, y, z]);
  }
}

// Glass between slim dark bars. cuts and rails are shares of the width and height.
function glazing(g, r, x0, x1, y0, y1, z, cuts = [], rails = [], { bar = .05, glow = .08, deep = .07, frame = DARK, warm = false, tint = null } = {}) {
  const X = [0, ...cuts, 1].map(t => x0 + (x1 - x0) * t), Y = [0, ...rails, 1].map(t => y0 + (y1 - y0) * t);
  for (let i = 1; i < X.length; i++) {
    const on = r() < glow ? -.3 : 0, pane = Math.floor(r() * GLASS.length);
    // Curtains and blinds break the light across adjacent panes, even
    // in the same room. Use the pane tint to keep the pattern stable.
    g.set(tint || GLASS[pane], tint ? .085 : .105, tint ? .24 : .18, warm ? -[.56, .67, .43, .77][pane] : on);
    flat(g, X[i - 1], X[i], y0, y1, z);
  }
  g.set(frame, .5, .3);
  for (const x of X.slice(1, -1)) frameBar(g, x - bar / 2, x + bar / 2, y0 + bar, y1 - bar, z, deep, true);
  frameBar(g, x0, x0 + bar, y0 + bar, y1 - bar, z, deep, true);
  frameBar(g, x1 - bar, x1, y0 + bar, y1 - bar, z, deep, true);
  Y.forEach((y, j) => frameBar(g, x0, x1, j ? y - bar : y, j ? y : y + bar, z, j && j < Y.length - 1 ? deep + .008 : deep, false));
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
function opening(g, r, x0, x1, y0, y1, transom, williams) {
  const z = -.13, wide = x1 - x0 > 3, w = wide ? 1.77 : x1 - x0, rails = transom ? [.7] : [];
  brick(g, .8);
  g.quad([x0, y0, z], [x0, y0, 0], [x0, y1, 0], [x0, y1, z]).quad([x1, y0, 0], [x1, y0, z], [x1, y1, z], [x1, y1, 0]).quad([x0, y1, 0], [x1, y1, 0], [x1, y1, z], [x0, y1, z]);
  if (williams) g.set('#39343b', .73); else stone(g, .95);
  box(g, x0 - .02, x1 + .02, y0 - (williams ? .041 : .1), y0, z, .035);
  glazing(g, r, x0, x0 + w, y0, y1, z + .03, [williams ? .64 : .36], rails, williams ? { frame: '#141922', bar: .099, tint: transom ? '#88aab9' : y0 < 37 ? '#a4c8c8' : '#828997' } : {});
  if (williams) {
    // Recessed blind at the head, with a second thin rail on the top floor.
    const drop = transom ? .25 : .175;
    // The inset head casts a deeper line than the jambs. Several
    // roller shades stop just short of the top of the window.
    g.set('#101727', .76);
    box(g, x0, x1, y1-drop, y1, -.086, -.008);
    for (const u of [x0+.032, x1-.032, x0+.64*w])
      g.box(u, (y0+y1-drop)/2, -.022, .061, y1-y0-drop, .039);
    if (y0 > 42 && y0 < 45) {
      g.set('#969eac', .55);
      flat(g, x0+.1, x0+.64*w-.052, y1-.51, y1-drop, -.081);
      flat(g, x0+.64*w+.052, x1-.1, y1-.44, y1-drop, -.081);
    }
    if (y0 < 37 && x0 > 30) {
      g.set('#444653', .39, .18);
      flat(g, x0+.101, x0+.64*w-.052, y0+.099, y0+.68, -.083);
      flat(g, x0+.64*w+.052, x1-.101, y0+.099, y0+.74, -.083);
    }
    for (let j = 1; j < (transom ? 5 : 2); j++)
      g.set('#242932').box((x0+x1)/2, y1-.048*j, -.003, w, .012, .019);
    if (transom) box(g, x0, x1, y1-.575, y1-.525, -.06, .008);
  }
  if (williams && !transom) {
    g.set('#22242b', .48, .24);
    box(g, x0 + .64 * w, x1, (y0 + y1) / 2 - .035, (y0 + y1) / 2 + .035, -.095, -.005);
    box(g, x0, x1, y1 - .12, y1 - .084, -.036, .018);
  }
  if (!wide) return;
  tile(g, r, x0 + w, x1 - w, y0, y1, z + .05, PANEL);
  glazing(g, r, x1 - w, x1, y0, y1, z + .03, [.64], rails);
}

// Heights of the openings on a floor
const sill = i => FLOORS[i] + (i === 4 ? 2.8 : 3.2), lintel = i => FLOORS[i] + (i === 4 ? 9.8 : 9), BELT = FLOORS[4] + 2.4;

function brickwork(g, r, x0, x1, windows, top = PARAPET, upper = PALE, start = 0, williams = false) {
  const y = height, spans = windows.map(q => [...q].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  // Toward Depot the wall keeps a little of the city's glow at night (IMG_8415).
  const lay = (k, col) => williams ? g.set(shade(col, k), .93, 0, -.012, 16) : brick(g, k, col), course = (from, to, col) => { lay(.97 + r() * .05, col); flat(g, x0, x1, y(from), y(to), 0); };
  let from = FLOORS[start];
  FLOORS.forEach((_, i) => {
    if (i < start) return;
    const a = sill(i), b = lintel(i) + (williams ? .45 : 0), col = williams ? (i === 4 ? '#989698' : '#5a333a') : i === 4 ? upper : BRICK;
    if (i === 4) { course(from, BELT, williams ? '#5c3437' : BRICK); course(BELT, a, col); } else course(from, a, col);
    let x = x0;
    for (const [p, q] of [...spans, [x1, x1]]) { lay(1, col); flat(g, x, p, y(a), y(b), 0); x = q; }
    for (const [p, q] of spans) opening(g, r, p, q, y(a), y(b), i === 4, williams);
    from = b;
  });
  course(from, top, williams ? '#989698' : upper);
  // two darker courses to a floor, a stone belt, and soldiers over the top windows
  g.set(williams ? '#4d343a' : COURSE, .94, 0, 0, 16);
  for (const f of FLOORS.slice(start, 4)) for (const h of f === FLOORS[0] ? [2.7] : [.1, 2.7]) box(g, x0, x1, y(f + h), y(f + h + .45), -.01, .022);
  if (!williams) { stone(g); box(g, x0, x1, y(BELT), y(BELT) + .16, -.02, .05); }
  for (const [p, q] of spans) {
    const n = Math.round((q - p + .1) / .1), w = (q - p + .1) / n;
    for (let k = 0; k < n; k++) { brick(g, .85 + r() * .25, williams ? '#252837' : COURSE); box(g, p - .05 + k * w + (williams ? .002 : .006), p - .05 + (k + 1) * w - (williams ? .002 : .006), y(lintel(4)) + (williams ? .14 : .01), y(lintel(4) + (williams ? 2.39 : 1.9)), -.01, .025); }
  }
  // the back of the parapet and its metal coping
  brick(g, .9, upper); box(g, x0, x1, y(DECK) - .1, y(top), -.32, -.004);
  zinc(g, .8); box(g, x0 - .01, x1 + .01, y(top), y(top) + .06, -.36, .05);
}

// Floor-to-ceiling glass with a band of metal at each floor
function bay(g, r, x0, x1, top, tower = false, courtCorner = false, williams = false) {
  const y = height, n = Math.max(2, Math.round((x1 - x0) / 1.45)), cuts = Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
  // The Williams photographs show paired narrow lights and a wide center.
  if (williams) cuts.splice(0, cuts.length, .358, .486, .868);
  const left = x0 + (williams ? .466 : 0), right = x1 - (williams ? .136 : 0);
  const apron = williams ? 1.23 : 1;
  const levels = tower ? [...FLOORS, PENTHOUSE] : FLOORS;
  const foot = y(FLOORS[0] - (williams ? 2.72 : 1.6));
  tile(g, r, x0, x1, foot, y(FLOORS[0] + apron), 0, williams ? '#686d7b' : ZINC);
  if (williams) {
    g.set('#474751', .55, .32);
    box(g, x0, x1, foot-.045, foot, -.52, .042);
    for (const x of [x0, x1]) box(g, x-.015, x+.015, foot, foot+.42, -.51, .01);
  }
  levels.forEach((f, i) => {
    const a = f + apron, b = (i < 4 ? f + 9 : f === PENTHOUSE ? 193.4 : f + 9.6) + (williams ? .51 : 0);
    const next = i < levels.length - 1 ? levels[i + 1] + apron : top;
    const warm = tower && (i >= 4 || i === 1) || courtCorner && (i === 0 || i === 2 || i === 3);
    glazing(g, r, left, right, y(a), y(b), -.06, cuts, [williams ? .753 : i < 4 ? .74 : .78], { deep: .1, glow: .06, frame: ALUMINUM, warm, tint: williams ? ['#8baeb2','#73a09d','#8db1ad','#76a3b2','#7097ab'][i] : null });
    tile(g, r, x0, x1, y(b), y(next), 0, williams ? '#686d7b' : ZINC);
    if (williams) {
      g.set('#686d7b', .56, .32);
      box(g, x0, left, y(a), y(b), -.22, .014);
      box(g, right, x1, y(a), y(b), -.22, .014);
      g.set('#222732', .7);
      box(g, left, right, y(b)-.093, y(b), -.024, .045);
      // A zinc drip edge caps the light sill. The head is dark in the recess.
      g.set('#43434d', .52, .32).box((x0+x1)/2,y(a)-.036,.033,x1-x0,.059,.075);
      g.set('#bdc9ce', .37, .32, .09).box((left+right)/2,y(a),.032,right-left,.031,.064);
      g.set('#292d35', .61).box((left+right)/2,y(b)-.039,.062,right-left,.082,.045);
      if (i===1 || i===2) {
        // A small planter and frame behind the third and fourth floor sills.
        const at = left + (right-left)*(i===1?.116:.701);
        g.set('#bccdca',.68,.14);
        if (i===1) {
          g.box(at,y(a)+.117,-.039,.295,.167,.022);
          for(const k of [-1,0,1])
            g.set('#b8cdc2').box(at+k*.087,y(a)+.256,-.037,.058,.139,.026,0,0,-k*.41);
        } else {
          for(const k of [-1,1]) g.box(at+k*.122,y(a)+.18,-.04,.023,.32,.021);
          g.box(at,y(a)+.333,-.04,.243,.019,.021);
        }
      }
      if (i === 4) {
        g.set('#88a7b6', .32, .12);
        flat(g,left+.052,right-.052,y(a)+.735,y(b)-.665,-.055);
      }
      for (const t of cuts) g.set('#eef0ed',.37,.29,.35).box(left+t*(right-left),(y(a)+y(b))/2,.049,.043,y(b)-y(a),.032);
      const h = y(a + (b-a)*.753);
      g.set('#171a23').box((left+right)/2,h,.052,right-left,.053,.033);
      g.set('#ecefe8', .4, .25, .31).box((left+right)/2,h-.047,.048,right-left,.024,.035);
      for (const x of [left+.034, right-.034])
        g.box(x,(y(a)+y(b))/2,.048,.053,y(b)-y(a),.034);
    }
  });
  zinc(g, .8); box(g, x0 - .02, x1 + .02, y(top), y(top) + .07, -.4, .05);
  if (williams) {
    for (const f of levels) {
      const bottom = f === levels[0] ? foot : y(f - 2.49);
      for (let v = x0 + .32; v < x1; v += .32)
        g.set('#4a4851',.62).box(v,(bottom+y(f+apron))/2,.02,.011,y(f+apron)-bottom,.014);
    }
  }
  if (!tower) {
    brick(g, .95, PALE); box(g, x0, x1, y(DECK) - .1, y(PARAPET), -.42, -.1);
    zinc(g, .8); box(g, x0, x1, y(PARAPET), y(PARAPET) + .06, -.46, -.06);
  }
  g.set(STUCCO, .95); g.quad([x0, foot, 0], [x0, foot, -2.6], [x1, foot, -2.6], [x1, foot, 0]);
}

function railing(g, x0, x1, y, z, ends = [], smoked = false) {
  const top = y + 1.07;
  const glass = g.glass;
  glass.push().M.copy(g.M);
  flat(glass, x0, x1, y + .06, top - .04, z);
  for (const [x, back] of ends) glass.quad([x, y + .06, back], [x, y + .06, z], [x, top - .04, z], [x, top - .04, back]);
  glass.pop();
  g.set(smoked ? '#3b4652' : '#bfc3c3', .36, .45); box(g, x0, x1, top - .04, top, z - .025, z + .025);
  for (const [x, back] of ends) box(g, x - .02, x + .02, top - .04, top, back, z);
  const n = Math.max(1, Math.round((x1 - x0) / 1.3));
  const half = smoked ? .009 : .02;
  for (let i = 0; i <= n; i++) {
    const x = x0 + .02 + (x1 - x0 - .04) * i / n;
    box(g, x - half, x + half, y, top, z - .02, z + .02);
  }
}

// Leave the slider and a route between the two chairs clear. Seats vary
// between photographs, including pale covers and several dark frames.
function balconySeats(g, left, right, y, z, floor) {
  if (right - left < 2.8 || (Math.round(left) + floor) % 5 === 0) return;
  const pale = (Math.round(right) + floor) % 3 === 0;
  for (const side of [-1, 1]) {
    g.push(side < 0 ? left + .58 : right - .58, y, z, 0, -side * 1.18);
    g.set(pale ? '#c9c0a8' : '#4d5554', .87);
    g.box(0, .4, 0, .65, .14, .62).box(0, .63, -.25, .65, .4, .12, -.12);
    g.set('#3e4140', .6, .34);
    for (const x of [-.28, .28]) g.box(x, .17, 0, .04, .34, .48).box(x, .54, 0, .048, .15, .56);
    g.pop();
  }
}

// Sliding doors behind a balcony on every floor
function balconies(g, r, x0, x1, start = 0, williams = false, alley = false) {
  // The five visible slab tips share the same projection into the alley.
  const y = height, z = -.85, out = alley ? 1.665 : williams ? .949 : .75, w = x1 - x0, flip = r() < .5, at = t => x0 + w * (flip ? 1 - t : t);
  for (const [i, f] of FLOORS.entries()) {
    if (i < start) continue;
    const head = f + (williams ? 8.2 : 7.6), next = i < 4 ? FLOORS[i + 1] : METAL;
    tile(g, r, x0, x1, y(head), y(next), z, williams ? '#636875' : ZINC);
    const spans = [[at(.05), at(.7)], [at(.77), at(.95)]].map(q => q.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    let x = x0; zinc(g, .92);
    for (const [p, q] of [...spans, [x1, x1]]) { flat(g, x, p, y(f), y(head), z); x = q; }
    for (const [p, q] of spans) glazing(g, r, p, q, y(f), y(head), z + .02, q - p > 1.4 ? [.5] : [], [], { bar: .08, glow: .08 });
    g.set(williams ? '#383941' : alley ? '#646673' : '#cecac2', .7); box(g, x0 + .02, x1 - .02, y(f) - .3, y(f), z, out);
    if (williams) {
      g.set('#51566a', .8);
      box(g, x0+.02, x1-.02, y(f)-.445, y(f)-.30, -.096, .093);
      g.set('#c7cbcd',.57,.24,.19);
      box(g, x0+.02, x1-.02, y(f)-.107, y(f)+.042, out, out+.048);
      box(g, x1-.02, x1+.013, y(f)-.11, y(f)+.032, 0, out);
      g.set('#322e35').box((x0+x1)/2, y(f)-.28, out+.015, w-.04,.047,.045);
      g.set('#788188',.4,.28).box((x0+x1)/2,y(f)+.074,out-.046,w-.068,.044,.084);
      if(i===0 || i===3)
        g.set('#29222b',.85).box(x1-.144,y(f)+.282,out*.48,.072,.491,out*.89);
    }
    balconySeats(g, x0, x1, y(f), -.02, i);
    railing(g, x0 + .06, x1 - .06, y(f), out - .06, [[x0 + .06, 0], [x1 - .06, 0]], williams || alley);
    // the cheeks of the opening
    brick(g, .85, i === 4 ? PALE : BRICK);
    g.quad([x0, y(f), z], [x0, y(f), 0], [x0, y(next), 0], [x0, y(next), z]).quad([x1, y(f), 0], [x1, y(f), z], [x1, y(next), z], [x1, y(next), 0]);
  }
  zinc(g, .9); box(g, x0, x1, y(METAL) - (williams ? .075 : .5), y(METAL), z - .1, williams ? .015 : .25);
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
  brick: (g, r, a, b, windows, start, _, williams) => brickwork(g, r, a, b, windows, PARAPET, PALE, start, williams),
  glass: (g, r, a, b, _, __, courtCorner, williams) => bay(g, r, a, b, METAL, false, courtCorner, williams),
  tower: (g, r, a, b) => bay(g, r, a, b, 199, true),
  corner(g, r, a, b) {
    bay(g, r, a, b, 199, true);
    for (const [i, f] of FLOORS.entries()) {
      zinc(g, .95); box(g, a + .02, b, height(f) - .3, height(f), -.05, 1.45);
      railing(g, a + .05, b - .06, height(f), 1.38, [[b - .06, 0]]);
      balconySeats(g, a, b, height(f), .69, i);
    }
  },
  balcony: (g, r, a, b, _, start, __, williams, alley) => balconies(g, r, a, b, start, williams, alley),
  recess: (g, r, a, b, windows) => recess(g, r, a, b, windows),
};
const crown = kind => (kind === 'tower' || kind === 'corner' ? 199 : kind === 'brick' ? PARAPET : METAL);

function elevation(g, r, { line, run }) {
  const first = run[0][1], last = run.at(-1)[2], way = Math.sign(last - first), at = p => (p - first) * way * FT;
  face(g, place(...line(first)), place(...line(last)), () => {
    run.forEach(([kind, a, b, out, windows = []], i) => {
      g.push(0, 0, out * FT);
      const courtCorner = run === WALLS.courtEast.run || run === WALLS.southEast.run && i === 0;
      DRAW[kind](g, r, at(a), at(b), windows.map(q => q.map(at)), run === WALLS.court.run ? 1 : 0, courtCorner, run === WALLS.east.run && a >= 9.4, run === WALLS.north.run && a === 343.2);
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
// The photo pair constrains the opening separately from the plan above.
// Distances into the drive are negative local z. See references/old-city.md.
const gateDepth = 6.4,
  gateSill = 29.296,
  apronBreak = -2.65,
  apronLevel = 28.957,
  driveLeft = 98,
  driveRight = 119.25,
  screenInset = .134,
  screenThickness = .034;
const garageHead = 33.62;
function garageEntry(g, x, at, W) {
  const a = x(driveLeft),
    b = x(driveRight),
    mid = (a + b) / 2;
  const gate = -gateDepth,
    back = -19.53,
    head = garageHead;
  const sill = gateSill,
    lintel = 31.46,
    approach = W.groundAt(...at(mid, .95)) + .034;
  // Break the stone plinth at the service doorway. The deep slot to
  // its right is open right up to the underside of the lintel.
  const service = x(82.43),
    recess = x(87.26),
    jamb = x(92.88);
  const base = (l, r, depth, y, z) => {
    g.set('#e0d7c7', .9, 0, -.089);
    box(g, l, r, 27.6, y, depth, z);
    g.set('#887969', .95);
    for (let i = 0; i < 5; i++) {
      const h = y - .428 * i;
      flat(g, l, r, h - .014, h, z + .012);
      for (let u = l + .352 * (1 + (i % 2)); u < r - .02; u += .704) flat(g, u, u + .012, h - .426, h - .016, z + .012);
    }
    stone(g, 1.08);
    box(g, l - .016, r + .016, y, y + .082, depth, z + .026);
    g.set('#968d82', .92, 0, .018, 16);
    box(g, l + .022, r - .022, y + .082, 33.96, depth, z - .045);
  };
  base(x(50), service - .53, -.47, 29.65, -.045);
  base(service + .53, recess, -.47, 29.65, -.045);
  g.set('#968d82', .92, 0, .018, 16);
  box(g, service - .53, service + .53, 30.37, 33.96, -.48, -.09);
  const foot = W.groundAt(...at(service, 0));
  g.set('#a6a7a4', .86, 0, -.087);
  box(g, service - .53, service + .53, foot - .09, 30.37, -.277, -.204);
  g.set('#585856', .44, .23);
  box(g, service-.53, service+.53, foot+.022, foot+.049, -.223, -.016);
  g.box(service-.376, foot+1.052, -.138, .16,.032,.045);
  g.box(service - .418, foot + .996, -.158, .046, .235, .095);
  for (const u of [service - 2.855, service - 2.872]) {
    const high = u > service - 2.864;
    g.set('#ba1e32').box(u, high ? 30.55 : 29.865, .01, high ? .291 : .502, high ? .291 : .346, .037, 0, 0, high ? .785 : 0);
    g.set('#f4f7f4', .85, 0, .42);
    noticeText(g, 'FDC', u, high ? 30.55 : 29.977, .069);
    if (!high) for (let j=0;j<3;j++) g.box(u,29.89-j*.062,.038,.326+j*.03,.021,.015);
  }
  // Dark stop set behind an aluminium outer frame.
  g.set('#4a4340');
  box(g, service-.502,service+.502,30.258,30.317,-.199,-.027);
  for (const k of [-1,1]) box(g,service+k*.49-.014,service+k*.49+.014,foot+.041,30.273,-.186,-.056);
  g.set('#837c73');
  for (const k of [-1, 1]) g.box(service + k * .53, 29.25, -.14, .068, 2.28, .18);
  g.box(service, 30.34, -.128, 1.116, .074, .21);
  g.set('#d6d0c1',.56,.16).box(service,foot+.05,-.099,1.018,.013,.194);
  // Stone turns into the service opening beneath a projecting cap.
  g.set('#c1b9a9',.87);
  box(g,recess-.032,recess+.012,27.6,29.64,-3.33,-.11);
  g.set('#8c8377');
  for(let i=0;i<4;i++) {
    const h=29.635-.415*i;
    box(g,recess+.012,recess+.016,h-.012,h,-3.33,-.11);
    for(let j=0;j<4;j++)
      g.box(recess+.014,h-.207,-.314-.722*j-.337*(i%2),.004,.402,.012);
  }
  g.set('#5e5346',.86).box(recess+.049,29.68,-1.779,.117,.046,3.187);
  base(recess - .33, recess, -3.4, 29.65, -.47);
  base(recess-.075, jamb+.075, -3.55, 29.65, -3.34);
  // A second service leaf closes the back of the niche by the pier.
  g.set('#272632').box(jamb-.453,29.146,-3.268,.906,2.21,.064);
  g.set('#878481').box(jamb-.453,29.131,-3.215,.812,2.138,.038);
  g.set('#a09c89').box(jamb-.675,29.161,-3.176,.055,.175,.058);
  g.set('#888271').box(jamb-1.092,30.04,-3.251,.184,.239,.079);
  g.set('#2b2c31').box(jamb-1.092,30.03,-3.204,.071,.14,.036);
  g.set('#5a514a').box(jamb-1.04,29.743,-3.289,1.07,.038,.061);
  base(jamb, a-.016, -3.5, 30.455, -.02);
  g.set('#675b52', .94);
  box(g, jamb, a-.016, 30.465,30.515,-.01,.032);
  box(g, b,b+1.08,30.53,30.59,-.01,.032);
  box(g, x(50),service-.53,29.728,29.788,-.079,-.032);
  box(g, service+.53,recess,29.728,29.788,-.079,-.032);
  base(b, b + 1.08, -.86, 30.56, -.02);
  stone(g);
  box(g, x(50), b + 1.08, 33.96, 34.76, -1, .021);
  brick(g, 1, '#68383a');
  box(g, x(75), x(103), 34.75, height(FLOORS[0])+.025, -.25, 0);
  g.set('#887f74');
  flat(g, x(50), b + 1.08, 34.356, 34.368, .038);
  for (let i = 0; i < 2; i++)
    for (let p = x(50) + .47 * i; p < b + 1.07; p += .94) flat(g, p, p + .013, 33.96 + .4 * i, 33.96 + .4 * (i + 1), .036);
  g.set('#534c48');
  box(g, x(50), b+1.08, 33.943, 33.985, -.14, .032);
  g.set('#b5aa98');
  box(g, recess, jamb, 33.927, 33.96, -3.48, -1);
  // Pier notices, electrical box, cap flashing and the service vent.
  for (const u of [x(94.86), x(120.68), x(77.61)]) {
    const y = u < recess ? 29.956 : u < a ? 30.014 : 30.093;
    g.set('#f0f2f4').box(u, y, .014, .408, .573, .038);
    g.set('#121b21', .85);
    noticeText(g,'NO',u,y+.203,.053);
    noticeText(g,'PARKING',u,y+.121,.043);
    for (let j=0;j<3;j++) g.box(u,y-.014-j*.082,.039,[.267,.302,.222][j],.022,.012);
  }
  g.set('#675b52').box(jamb-.96,29.067,-3.295,.061,2.551,.064);
  for (const h of [29.583,29.945]) g.box(jamb-.961,h,-3.24,.114,.12,.123);
  g.set('#7a756c').box(jamb - 1.13, 29.32, -3.26, .26, .34, .147);
  function vent(u, z, w, h) {
    g.set('#090f11').box(u, 33.41, z, .037, h, w);
    for (let i = 1; i < 9; i++) g.set('#605f59').box(u + .027, 33.41 + h * (i / 9 - .5), z, .032, .023, w);
  }
  vent(recess + .01, -1.74, 1.71, .918);
  // Convex mirrors project from opposite jambs at the street opening.
  for (const side of [-1,1]) {
    const jambX=side<0 ? a : b;
    // In both obliques the driver sees a tilted lens, edge-on in 8351.
    const offset = side < 0 ? .126 : .314;
    g.set('#2e2a26',.57,.46).bar([jambX,31.462,-.259],[jambX-side*offset,31.578,-.166],.022,7);
    g.push(jambX-side*offset,31.58,-.158,0,0,side*.43);
    g.push(0,0,0,0,-side*1.615);
    g.set('#494344',.37,.35).cyl(0,0,0,.235,.043,24,1,Math.PI/2);
    g.push(0,0,.0215,Math.PI/2);
    g.set('#79868c',.18,.64).dome(0,0,0,.211,20,4,.195);
    g.pop();
    g.pop();
    g.pop();
  }
  // Backproject the four edges of each vent onto the left reveal.
  for (const [z, w, h, n] of [[-3.365, .965, .548, 7], [-4.60, .51, .364, 4]]) {
    g.set('#201f1d').box(a+.012,head-.688,z,.032,h,w);
    for (let j=1; j<n; j++)
      g.set('#948875',.57,.18,.25).box(a+.041,head-.688+h*(j/n-.5),z,.042,.017,w,0,0,-.41);
    g.set('#a48f77', .54, .18, .212);
    for (const k of [-1, 1]) {
      g.box(a+.045,head-.688+k*h/2,z,.047,.031,w+.04);
      g.box(a+.045,head-.688,z+k*w/2,.045,h,.031);
    }
  }
  g.set('#8c8066',.61,.22,.36).cyl(a+.057,31.45,gate+.57,.024,4.31,10);
  for (const y of [30.25,30.55,32.76]) g.set('#958573').cyl(a+.057,y,gate+.57,.043,.058,10);
  g.set('#bc967a',.71,0,.22).cyl(a+.057,30.434,gate+.57,.039,.282,10);
  // White label and narrow clamps around the riser below the louvers.
  g.set('#e4d2c7',.68,0,.46).cyl(a+.057,30.45,gate+.57,.041,.135,10);
  for (const y of [30.239,30.292,30.595,30.807]) {
    g.set('#4c4335',.47,.31,.14).cyl(a+.057,y,gate+.57,.053,.022,12);
    g.box(a+.068,y,gate+.613,.078,.035,.029);
  }
  // The return at the alley is a parapet, leaving the sky visible above.
  g.set('#a39787', .84, 0, .105, 23);
  box(g, a - .15, a, 27.6, head, gate, -.59);
  g.set('#a1a4a1', .72, 0, .37, 15);
  box(g, a - .15, a, 27.6, head, back, gate);
  g.set('#a39787', .84, 0, .105, 23);
  // The apron flares slightly at the parapet. The outer wythe on the
  // alley stays on its surveyed plan. The shared gate does not move.
  const pierZ = -5.77, pierEdge = b+.619;
  const lip = z => b+.046+Math.max(0,z+3.3)*.032;
  const cheek = (z, h) => [lip(z), h, z];
  for (const [z0,z1] of [[gate,-3.3],[-3.3,-.85]]) {
    g.quad(cheek(z0,27.6),cheek(z1,27.6),cheek(z1,30.35),cheek(z0,30.35));
  }
  box(g, b, pierEdge, 30.35, head, gate-.19, gate+.105);
  box(g, b+.193, pierEdge, 30.35, 33.42, gate+.105, pierZ);
  g.set('#554330',.61,.27,.12).box(b+.307,30.532,pierZ+.007,.617,.034,.012);
  // The cap joints turn down the face. Leave a drip edge over the brick.
  for (let i=0;i<10;i++) {
    const z=gate+i*.555;
    g.set(i%2?'#d9d0c3':'#d4c9ba', .85, 0, .32);
    box(g, b+.003,b+.178,30.35,30.48,z+.003,z+.553);
  }
  g.set('#aaa094', .74, 0, .14, 15);
  // Two grades along the apron, estimated from both wall contacts.
  for (const [z0, h0, z1, h1] of [[.95,approach,apronBreak,apronLevel], [apronBreak,apronLevel,gate,sill]]) {
    g.quad([a,h0,z0], [b,h0,z0], [b,h1,z1], [a,h1,z1]);
    g.quad([a,27.6,z0],[a,h0,z0],[a,h1,z1],[a,27.6,z1]);
    g.quad([b,h0,z0],[b+.157,h0,z0],[b+.157,h1,z1],[b,h1,z1]);
  }
  // The right-hand saw cut and occasional chips follow the sloping slab.
  // Keep both endpoints on the same side of the change of grade.
  const onApron = (u,z) => [mid+u, .004 + (z < apronBreak ?
    apronLevel+(sill-apronLevel)*(z-apronBreak)/(gate-apronBreak) :
    approach+(apronLevel-approach)*(z-.95)/(apronBreak-.95)),z];
  function score(x,z,u,v,w) {
    g.quad(onApron(x-w,z),onApron(x+w,z),onApron(u+w,v),onApron(u-w,v));
  }
  g.set('#584c42',.94,0,.12);
  score(1.71,-.63,3.21,-1.58,.0025);
  score(.26,-4.95,.317,-4.91,.016);
  score(.317,-4.91,.369,-4.86,.007);
  score(-2.735,-2.035,-2.677,-2.005,.037);
  score(-2.39,-2.084,-2.335,-2.056,.012);
  // The ramp spans the grille. Its right-hand screen turns into the
  // building alongside the incline instead of closing half the opening.
  const turn = b - screenInset, top = 30.63;
  g.set('#898d8e', .63, .02, .076, 15);
  g.quad([a, sill, gate], [b, sill, gate], [b, sill, gate - .17], [a, sill, gate - .17]);
  g.quad([a, sill, gate - .17], [turn, sill, gate - .17], [turn, top, back], [a, top, back]);
  g.set('#39393c', .9, 0, .096);
  flat(g, a, turn, 27.6, head, back);
  flat(g, turn, b, 27.6, head, back);
  box(g, turn, turn + screenThickness, 27.6, head, back, gate - .17);
  for (let i = 0; i < 59; i++)
    g.set('#93969c', .48, .5, .175).box(turn-.022,31.37,gate-.24-i*.226,.046,3.98,.021);
  for (const z of [-7.37,-9.52,-12.11,-14.6,-17.2,-19.2])
    g.set('#a4a9ac',.65,.08,.33).box(turn-.078,31.59,z,.157,3.87,.109);
  for (const height of [.26,.41,.56,.71,.86]) {
    g.set('#a4a49d',.48,.27,.34);
    for (const u of [a+.111,turn-.166])
      g.bar([u,sill+height,gate-.17],[u,top+height,back],.009,5);
  }
  for (let j=0; j<10; j++) {
    const z=gate-.46-1.31*j;
    g.set('#acaca1',.47,.24,.45).box(a+.111,29.764+j*.135,z,.029,.913,.036);
  }
  // White face at the crest, direction arrows and parking lane.
  g.set('#798184',.85,0,.25);
  box(g,mid-.12,turn,top,32.08,back,back+.08);
  const yAt = z => sill+(top-sill)*(gate-.17-z)/(gate-.17-back);
  g.set('#eeeeeb',.61,0,.72);
  for (const k of [-1,1]) {
    const x = mid+k*1.56, at = (u,z) => [x+u*k,yAt(z)+.009,z];
    g.quad(at(-.051,-16.72),at(.051,-16.72),at(.051,-17.9),at(-.051,-17.9));
    g.quad(at(-.051,-17.9),at(-.051,-17.73),at(-.23,-17.51),at(-.32,-17.64));
    g.quad(at(.051,-17.9),at(.051,-17.73),at(.23,-17.51),at(.32,-17.64));
  }
  // Strip lights and two exposed lines run toward the back of the garage.
  for (let j=0;j<7;j++) {
    const z = -8.3-j*1.8;
    g.set('#565759', .55, .29, .12).box((a+turn)/2,32.82,z,turn-a,.12,.13);
    g.set('#fafaff', .35, 0, 4.2).box(mid-.13,32.68,z,.157,.055,.217);
  }
  for (const u of [a+.4, mid+.84, mid+1.18, turn-.54])
    g.set('#babfc0', .6, .3, .38).box(u,32.67,(gate+back)/2,.052,.05,gate-back);
  for (let i=0;i<3;i++)
    g.set('#f8fcff',.45,0,3.9).box(mid-.35-i*.825,32.14-i*.408,back+.23,.193,.054,.132);
  for (let i=0; i<6; i++) {
    const x=mid+.18+.42*i;
    g.set('#d4d5d2',.49,.19,.61).box(x,top+.29,back+.102,.23,.084,.039);
  }
  // Suspended service panel just inside the grille, conduit and reflective tags.
  g.set('#444751',.74,0,.22).box(mid-1.77,32.293,-15.04,.822,.293,.042);
  g.set('#dddcd3',.86,0,.73).box(mid-1.77,32.241,-15.015,.788,.152,.012);
  for (const offset of [-.306,.306])
    g.set('#626262',.62,.31,.17).box(mid-1.77+offset,33.02,-15.04,.018,1.16,.015);
  for (const offset of [.822,1.159])
    g.set('#a0a79f',.64,.32,.47).bar([mid+offset,32.64,-12.7],[mid+offset,31.88,-19.27],.031,8);
  g.set('#60aa87',.53,0,1.57).box(mid-2.23,30.865,back+.083,.116,.117,.046);
  // Painted concrete canopy, trim and brick header above the gate.
  g.set('#9f9588', .94, 0, .174);
  box(g, a, b+.42, head-.022, head+.09, back, .896);
  box(g, a, b+.42, head+.072, head+.09, .896, .994);
  g.set('#9a8f7d',.84,0,.23);
  box(g, a, b+.42, head-.023, head+.072, .896, .901);
  g.set('#9f9588', .94, 0, .174);
  box(g, a, b+.42, head+.09, 33.96, -1.09, .994);
  // Exposed folded face above the soffit grille, including its lap.
  g.set('#a39780',.88,0,.528).box(mid,33.904,.997,b-a,.413,.005);
  g.set('#4f443a',.68,.12,.26).box(mid,33.957,1,b-a,.009,.001);
  for (let i=0; i<26; i++)
    g.set('#4d4236',.68,.19,.15).box(a+.1+i*.25,33.948,1,.013,.017,.003);
  g.set('#44372d',.87,0,.12).box(a+.008,head-.08,gate/2,.018,.033,gateDepth);
  g.set('#998d80',.92,0,.19);
  box(g,a,a+.021,head-.066,head-.022,gate,-.59);
  g.set('#553a23', .97, 0, .17, 23);
  box(g, a, b, lintel, head, gate-.35, gate);
  g.set('#6d5c49', .69, .24, .247).box(mid-1.086,lintel+.184,gate+.047,b-a-2.172,.368,.14);
  g.set('#786f62',.63,.36,.23).box(mid,lintel+.021,gate+.08,b-a,.049,.123);
  // Conduits at the jamb, lens and the clearance receiver.
  g.set('#483d38').box(a + .096, 31.488, gate + .123, .049, 4.286, .058);
  g.set('#9c8b70',.66,.21,.34).cyl(mid+.435,head-.107,-5.53,.041,.106,10);
  g.set('#201e1c').cyl(mid+.435,head-.178,-5.53,.033,.037,10);
  g.set('#797261',.57,.29,.31).cyl(mid+.435,head-.051,-5.53,.064,.057,10);
  // Two-part expansion grille and soffit control joints.
  for (const z of [.949,.969,.986,-6.31])
    g.set('#5e5548').box(mid,head+(z>0?.07:-.027),z,b-a,.009,.008);
  for (let i=0; i<214; i++)
    g.set('#b9ae97',.63,.12,.45).box(a+.014+i*.0302,head+.069,.972,.005,.006,.035);
  g.set('#b8a98e',.7,0,.21).box(mid,head-.026,-2.52,b-a,.005,.006);
  // Backproject the opening onto the pier at z = -5.77. The soffit
  // beside the alley falls to y = 33.42 at the pier. The center panel
  // stays level so the lighting and gate head remain on their datums.
  const edge = b+.201;
  const rim = (u,y,z) => [u,y,z];
  const beam = [[pierZ,33.42],[-2.03,33.574],[-.86,33.598]];
  for (let i=1;i<beam.length;i++) {
    const [z0,y0]=beam[i-1], [z1,y1]=beam[i];
    g.set('#9d9283',.91,0,.34);
    g.quad(rim(edge,y0,z0),rim(pierEdge,y0,z0),rim(pierEdge,y1,z1),rim(edge,y1,z1));
    g.quad(rim(pierEdge,y0,z0),rim(pierEdge,head+.1,z0),rim(pierEdge,head+.1,z1),rim(pierEdge,y1,z1));
    g.set('#63594b',.8,0,.18);
    g.quad(rim(edge,y0,z0),rim(edge,head,z0),rim(edge,head,z1),rim(edge,y1,z1));
  }
  g.set('#9c9080',.96,0,.2);
  flat(g,b+.193,pierEdge,33.42,head,pierZ);
  // Fold the top skin back to the outer soffit on the alley.
  g.quad([b+.534,head+.1,pierZ],[pierEdge,head+.1,pierZ],[pierEdge,head+.1,-.86],[b+.534,head+.1,-.86]);
  g.set('#4f4538',.74,0,.14).box(edge-.014,head-.03,gate/2,.025,.012,gateDepth+1.6);
  g.set('#e1cfb6',.76,0,.34).box(mid+.205,head-.03,gate/2+.42,.008,.01,gateDepth+1.12,0,-.011);
  for (const z of [-.3, -4.29]) {
    for (const k of [-1, 1]) {
      const u = mid+k*(z < -1 ? 1.77 : 1.74)+(z < -1 ? .03 : 0);
      g.set('#e6d7bd', .61, .12,.57).cyl(u,head-.04,z,.073,.036,18);
      g.set('#fff8ef',.4,0,5.4).cyl(u,head-.064,z,.056,.016,16);
      if (z> -1) {
        g.set('#c6bbab',.84,.12,.17).box(u,head-.031,z-.257,.104,.016,.082);
        for (const d of [-.032,.032])
          g.set('#72685b',.6,.1,.11).box(u+d,head-.04,z-.257,.007,.008,.059);
        g.set('#e45446',.68,0,.72).box(u,head-.042,z-.257,.026,.009,.031);
      }
    }
    for (const k of [-1, 0, 1]) {
      const u=mid+(z < -1 ? .189 : .148)+k*(z < -1 ? 2.72 : 2.608);
      g.set('#776d61',.62,.34,.26).cyl(u,head-.052,z-.15,.021,.056,8,.45);
      g.cyl(u,head-.033,z-.15,.039,.012,10);
      g.set('#bbb09c',.44,.24,.35).cyl(u,head-.04,z-.15,.031,.005,12);
      g.set('#453830',.63,.28,.19);
      g.cyl(u,head-.091,z-.15,.018,.016,8);
    }
  }
  g.set('#201f21').cyl(mid-.286,head-.037,-5.56,.092,.028,12);
  g.cyl(mid-.286,head-.074,-5.56,.027,.053,12,3.25);
  g.set('#302e2a').box(mid-.286,head-.533,-5.56,.021,1.042,.027);
  g.set('#a6a398',.55,.09,.26).box(mid-.262,head-1.127,-5.56,.24,.247,.143,0,0,-.083);
  g.set('#666056',.7,.19,.24).box(mid-.263,head-1.127,-5.486,.022,.022,.009);
  g.set('#a5aaa6',.54,.29,.505);
  for (let i=0; i<33; i++) g.box(mid,sill+.177+i*.061,gate,b-a,.012,.019);
  // Continuous drop links sit behind the slats. Ends tuck against
  // the first and last slat without repeating caps at every crossing.
  for (let i = 1; i < 37; i++)
    g.box(a+(b-a)*i/37,sill+1.153,gate-.014,.006,1.952,.01);
  for (const u of [a + .052, b - .052]) g.box(u, (sill + lintel) / 2, gate, .101, lintel - sill, .144);
  g.set('#d0cabe', .61, .16, .78).box(mid, sill + .068, gate, b - a, .136, .092);
  for (const k of [-1, 1])
    for (let j = 0; j < 6; j++)
      g.set(j%2?'#fae06d':'#342f21',.79,0,.49).box(mid+k*(1.172+j*.024),sill+.068,gate+.064,.022,.082,.011,0,0,-k*.48);
  for (const [u, y, z] of [
    [b-.074, sill-.101,gate+.95],
    [turn-.18,top-.105,-19.17]
  ]) {
    g.set('#ffcd18', .49, .23, 1.12).cyl(u, y + .572, z, .063, 1.17, 16);
    g.set('#514532').cyl(u, y + .888, z, .069, .031, 16);
    g.cyl(u, y + .019, z, .082, .038, 16);
    g.cyl(u, y + 1.084, z, .065, .014, 16);
  }
}

function pier(g, x, z0, z1, head = BAND) {
  const w = 4.4 * FT;
  stone(g); box(g, x - w / 2, x + w / 2, height(FOOT), height(105.5), z0, z1);
  stone(g, 1.08); box(g, x - w / 2 - .03, x + w / 2 + .03, height(105.5), height(105.5) + .12, z0 - .02, z1 + .03);
  brick(g, 1, PALE); box(g, x - w / 2 + .05, x + w / 2 - .05, height(105.5) + .12, height(head), z0, z1 - .05);
}
// The stone is only the middle part of the five-foot zone below the
// second floor on Depot. The bay skirts and courtyard brick lap the slab.
function band(g, x0, x1, z, depot = false) {
  const bottom = depot ? 117.55 : BAND, top = depot ? 119.65 : FLOORS[0];
  stone(g); box(g, x0, x1, height(bottom), height(top), depot ? -.9 : z - .9, z + .06);
  const rows = (depot ? [bottom, 118.6, top] : [116.25, 117.9, 119.6, 121.25]).map(height), long = 1.04;
  stone(g, .72);
  for (let i = 0; i < rows.length - 1; i++) {
    if (i) flat(g, x0, x1, rows[i] - .01, rows[i] + .01, z + .064);
    for (let x = x0 + (i % 2 ? long / 2 : long); x < x1; x += long) flat(g, x - .008, x + .008, rows[i], rows[i + 1], z + .064);
  }
}
function fascia(g, x0, x1, z) {
  band(g, x0, x1, z);
  g.set(STUCCO, .95); box(g, x0, x1, height(HEAD), height(BAND) + .02, z - 1, z - .62);
}

function depotFascia(g, x) {
  const top = height(119.65), bottom = height(117.55);
  // The trim steps out under the glass stacks, keeping one face at
  // each position. Close the reveals behind the projecting corners.
  for (const [a, b, out] of [[-1.4,25.8,.8], [25.8,92.8,0], [92.8,119.4,.8],
    [119.4,236.2,0], [236.2,262.6,.8], [262.6,331,0], [331,356.2,.8]]) {
    band(g, x(a), x(b), out, true);
    if (out) zinc(g); else brick(g);
    box(g, x(a), x(b), top, height(FLOORS[0]), -.84, out - .01);
  }
  g.set(STUCCO, .95); box(g, 0, x(356.2), height(HEAD), bottom, -1, -.62);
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
  F: [.86, [[.07,0],[.07,.93],[.8,.93]], [[.07,.51],[.72,.51]]],
  D: [.96, [[.07,.07],[.07,.93],...bend(.42,.5,.45,.43,90,-90,7),[.07,.07]]],
  N: [1, [[.07,0],[.07,.93],[.93,.07],[.93,1]]],
  O: [1, bend(.5,.5,.42,.43,0,360,10)],
  P: [.89, [[.07,0],[.07,.92],...bend(.49,.69,.32,.23,90,-90,5),[.07,.46]]],
  K: [.88, [[.07,0],[.07,1]], [[.82,1],[.07,.41]], [[.34,.62],[.86,0]]],
  G: [1, [...bend(.5,.5,.42,.43,48,351,9),[.54,.44]]],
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
// Only the headings resolve on the Williams notices.
function noticeText(g, word, u, y, size) {
  let left = u - wide(word,.18)*size/2;
  for (const c of word) {
    const [advance,...lines] = LETTERS[c];
    for (const line of lines) {
      const points = line.map(([x,v]) => [left+x*size,y+(v-.5)*size,.039]);
      for(let i=1;i<points.length;i++) g.bar(points[i-1],points[i],size*.105,4,1,true);
    }
    left += (advance+.18)*size;
  }
}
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
    depotFascia(g, x);
    for (const u of GRID) pier(g, Math.min(Math.max(x(u), 1.4 * FT), L - 1.4 * FT), -.95, -.3, 117.55);
    const front = -.85, deep = -10 * FT;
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
  const rampEnd = 356.2 - (gateDepth + .19) / FT, rampDepth = (121-driveRight)*FT + screenInset - screenThickness;
  const jamb = (x, top, back, front) => g.quad([x, height(FOOT), back], [x, height(FOOT), front], [x, height(top), front], [x, height(top), back]);
  // Williams Street: half the shop came forward in 2018, in brick on a stone base
  face(g, place(356.2, -3.8), place(356.2, 121), (L, at) => {
    const x = d => (d + 3.8) * FT;
    fascia(g, 0, x(50), 0);
    for (const d of [-2.4, 13.8, 47.2]) pier(g, x(d), -.95, -.3);
    shopfront(g, r, W, at, x(6.2), x(50), -11.8 * FT, [x(40)]);
    garageEntry(g, x, at, W);
    g.set(shade(STUCCO, .9), .95);
    box(g, 0, x(50), height(HEAD) - .02, height(HEAD) + .1, -4, -.02);
    box(g, x(driveRight)+.42, L, garageHead-.02, garageHead+.1, -gateDepth-.19, -.02);
  });
  // The alley: screens over the parking, its gate and the ramp
  face(g, place(356.2, 121), place(72.6, 121), L => {
    const x = u => (356.2 - u) * FT, screens = [[325, 300.8], [297, 273], [269, 245], [241, 217], [213, 189], [185, 161], [156.6, 132.6], [99.6, 83.6]];
    stone(g); box(g, 0, L, height(BAND), height(FLOORS[0]), -.5, .05);
    const holes = [[rampEnd, 329], ...screens, [128.6, 104.6]].map(q => q.map(x)).sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [a, b] of [...holes, [L, L]]) {
      // The first alley span backs the low parapet on Williams.
      // The outer wythe stops at the same height between the two piers.
      if (from === 0) {
        brick(g,1,PALE);
        box(g, .86, gateDepth, height(FOOT), 30.35, -.4, 0);
        stone(g); box(g, .86, gateDepth, 30.35, 30.48, -.4, .03);
        box(g, gateDepth, a, height(FOOT), height(BAND), -.4, 0);
      } else {
        stone(g, .97); box(g, from, a, height(FOOT), height(105.5), -.4, .02);
        brick(g, 1, PALE); box(g, from, a, height(105.5), height(BAND), -.4, 0);
      }
      from = b;
    }
    for (const [a, b] of screens.map(q => q.map(x))) {
      brick(g, 1, PALE); box(g, a, b, height(FOOT), height(102.4), -.4, 0);
      g.set('#1c1e1f', .9); flat(g, a, b, height(102.4), height(BAND), -.3);
      g.set(DARK, .5, .3); const n = 8;
      for (let i = 0; i <= n; i++) { const p = a + .04 + (b - a - .08) * i / n; box(g, p - .035, p + .035, height(102.4), height(BAND), -.16, -.06); }
      for (const h of [102.4, 111.6, 115.9]) box(g, a, b, height(h), height(h) + .09, -.16, -.06);
    }
    const left = x(rampEnd), right = x(329), ceiling = height(BAND);
    // The outside of the Williams partition closes the recess up to its soffit.
    g.set('#101112', 1);
    flat(g, left, right, height(FOOT), 27.6, -rampDepth);
    flat(g, left, right, garageHead, ceiling, -rampDepth);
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
      const width = right - left, frame = '#dde0de', warm = a >= 132 && a < 199;
      const cuts = leaves === 2 ? [.21, .5, .79] : leaves === 1 ? (width < 1.5 ? [] : [.34, .66]) : [.5];
      glazing(g, r, left, right, floor, head, -depth, cuts, [.76], { frame, warm, bar: .069, glow: .08 });
      brick(g, .8);
      for (const p of [left, right]) g.quad([p, floor, 0], [p, floor, -depth], [p, head, -depth], [p, head, 0]);
      g.quad([left, head, 0], [right, head, 0], [right, head, -depth], [left, head, -depth]);
      brickPanel(a, b, head);
      g.set(frame, .37, .22);
      for (let i = 0; i < leaves; i++) {
        const w = width * (leaves === 1 ? (width < 1.5 ? .99 : .32) : .29), c = mid + (i - (leaves - 1) / 2) * w;
        for (const side of [-1, 1]) g.box(c + side * (w / 2 - .037), floor + 1.1, .046 - depth, .072, 2.2, .073);
        for (const h of [.07, 2.14]) g.box(c, floor + h, .045 - depth, w - .12, .12, .071);
        g.box(c, floor + 1, .09 - depth, w - .09, .028, .037);
        const pull = c + (i || leaves === 1 ? -1 : 1) * (w / 2 - .104);
        for (const h of [.9, 1.24]) g.bar([pull, floor+h, .06-depth], [pull, floor+h, .16-depth], .014, 6);
        g.bar([pull, floor+.9, .16-depth], [pull, floor+1.24, .16-depth], .016, 8);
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
    // Illuminated exit boxes above the single-leaf doors.
    for (const u of [137.2, 183.35]) {
      const cx = x(u), y = head + .15;
      g.set('#ddede4', .55, 0, .32).box(cx, y, .05, .37, .17, .1);
      g.set('#417f66', .8);
      for (const [a,b,c,d] of [
        [-.125,-.05,-.125,.05], [-.125,.05,-.075,.05], [-.125,0,-.08,0], [-.125,-.05,-.075,-.05],
        [-.05,-.05,.005,.05], [-.05,.05,.005,-.05], [.035,-.05,.035,.05], [.095,-.05,.095,.05], [.06,.05,.13,.05]
      ]) g.bar([cx+a,y+b,.104], [cx+c,y+d,.104], .008, 4, 1, true);
    }
  });
}

const guard = g => face(g, place(119.4, -3.25), place(236.2, -3.25), L => {
  const y = height(FLOORS[0]);
  brick(g); box(g, 0, L, y - .04, y + .65, -.16, .16);
  stone(g, 1.3); box(g, 0, L, y + .65, y + .72, -.2, .2);
  g.set('#969c9c', .32, .6); box(g, 0, L, y + 1.132, y + 1.15, -.015, .015);
  for (let i = 0; i <= 20; i++) g.box(L * i / 20, y + .926, 0, .017, .412, .026);
});

export function courtGlass(g = new Geo()) {
  const y = height(FLOORS[0]);
  face(g, place(119.4, -3.25), place(236.2, -3.25), L => {
    g.set('#b3c7cc', .13, .18);
    for (let i = 0; i < 20; i++) flat(g, L * i / 20 + .0085, L * (i + 1) / 20 - .0085, y + .72, y + 1.132, 0);
  });
  const material = new T.MeshStandardMaterial({ side: T.DoubleSide, color: '#b3c7cc', transparent: true, opacity: .19, roughness: .075, metalness: .18, depthWrite: false });
  const mesh = new T.Mesh(g.done(), material);
  mesh.name = 'regas_courtyard_glass';
  mesh.userData.glassPanels = true;
  mesh.renderOrder = 2;
  return mesh;
}

// One liftable case above the common curb. The dark fan opening and
// bright central cap show from above. Guard and louver profiles are estimates.
function condenser(g) {
  g.set('#555e67', .58, .3).box(0, .505, 0, .86, .73, .86);
  for (let side = 0; side < 4; side++) {
    g.push(0, 0, 0, 0, side * Math.PI / 2);
    g.set('#838d93', .52, .37);
    for (let j = 0; j < 7; j++) {
      const y = .25 + .082 * j;
      g.quad([-.36,y,.46],[.36,y,.46],[.36,y+.037,.43],[-.36,y+.037,.43]);
    }
    g.pop();
  }
  g.set('#a1a7ab', .4, .4).box(0, .905, 0, .94, .07, .94);
  const rim = (i, r, h) => [r * Math.cos(i * Math.PI / 10), h, -r * Math.sin(i * Math.PI / 10)];
  g.set('#282e36', .6, .3).cyl(0, .951, 0, .364, .022, 20, 1, 0, 0, 0, true);
  for (let j = 0; j < 20; j++) {
    g.tri([0,.962,0], rim(j,.364,.962), rim(j+1,.364,.962));
  }
  g.set('#818992', .42, .45);
  for (let j = 0; j < 20; j++) {
    g.quad(rim(j,.342,.98), rim(j,.38,.94), rim(j+1,.38,.94), rim(j+1,.342,.98));
    if (j % 2 === 0) g.bar(rim(j,.06,.99), rim(j,.36,.972), .009, 4, 1, true);
  }
  g.set('#b5b9be', .36, .42).cyl(0, .987, 0, .082, .05, 12);
}

// Condenser banks on the pale membrane. Each row starts at u,d in feet.
// Shadowed pairs, fan diameters and the small exhaust curbs are estimates.
function equipment(g) {
  // Rows read from the aerial, in feet from the same grid as the walls.
  // Each starts at the fan nearest Gay. Gaps between groups carry pipes.
  const banks = [
    // Williams wing and the pairs on either side of the stair
    [314,27,2], [314,32,2], [309,39,5], [314,44,2], [314,54,4], [314,59,4],
    [281,16,1], [281,21,1], [281,27,1], [266,25,1], [266,29,2], [266,39,2],
    [258,54,1], [247,58,1], [258,58,2], [247,63,2], [258,63,2], [262,70,2], [262,76,2],
    // Above the rear recesses
    [170,82,3], [170,88,3], [135,80,2], [135,84.5,2], [135,89,2], [135,93.5,1],
    // Gay wing
    [74,20,4], [65,26,6], [66,30,1], [65,35,2], [102,32,2], [102,37,2],
    [80,51.5,2], [81,56.5,5], [92,62,3], [94,75.5,1], [92,80,2], [92,84.5,2],
    [92,89,2], [79.5,85.5,2], [79.5,90,2]
  ];
  for (const [u, d, n] of banks) {
    const w = (n - 1) * 1.53;
    g.push(u * FT, 0, -d * FT);
    g.set('#74777b', .7, .25).box(w / 2, .07, 0, w + 1, .14, 1);
    for (let i = 0; i < n; i++) g.roofUnit(() => {
      g.push(i * 1.53);
      condenser(g);
      g.pop();
    });
    g.pop();
  }
  // Low insulated runs and collector boxes. Routing under the shadows
  // is estimated. Keep the pipes below the removable fans.
  for (const [u,d,ends] of [
    [307,30, [[314,27],[314,32],[309,39]]],
    [303,46, [[309,39],[314,44],[314,54],[314,59]]],
    [278,33, [[281,16],[281,21],[281,27],[271,29],[266,39]]],
    [252,72, [[258,54],[258,63],[247,58],[247,63],[262,70],[262,76]]],
    [175,73, [[170,82],[175,82],[180,82],[180,88]]],
    [136,73, [[135,80],[140,84.5],[135,89],[135,93.5]]],
    [79,32, [[74,20],[79,26],[66,30],[70,35]]],
    [76,55, [[80,51.5],[81,56.5],[92,62]]],
    [85,79, [[94,75.5],[92,80],[92,89],[84.5,85.5],[79.5,90]]]
  ]) {
    const x = u * FT, z = -d * FT;
    g.set('#87949b', .55, .4).box(x, .36, z, 1.58, .72, .96);
    g.set('#bcc4c6', .4, .5).box(x, .74, z, 1.64, .06, 1.02);
    for (const [a,b] of ends) {
      const ex = a * FT, ez = -b * FT, bend = [x + (ex-x)*.18, .12, ez];
      g.set('#49494a', .66).bar([x,.12,z], bend, .059, 5, 1, true);
      g.bar(bend, [ex,.12,ez], .059, 5, 1, true);
    }
  }
  for (const [u,d] of [[242,69],[88,67]]) {
    g.set('#b3a079').cyl(u*FT,.54,-d*FT,.81,1.08,16);
    g.set('#d5c79d').cyl(u*FT,1.1,-d*FT,.86,.08,16);
  }
  // Water darkens the membrane around the perimeter drains. Break up
  // the edge of each shallow valley, without altering the deck datum.
  const r = rng(2308);
  for (const [u,d] of [[333,7],[294,7],[257,7],[222,47],[183,47],[142,47],[76,7],[40,7],
    [336,112],[296,112],[238,112],[205,112],[146,112],[111,112],[85,112],[30,92]]) {
    g.push(u*FT, .018, -d*FT, 0, d > 90 ? Math.PI : 0);
    g.set('#66615b', .98).cyl(0,.018,0,.18,.036,8);
    const trough = d === 47 || u === 238 || u === 205;
    const extent = 2.5 + r()*1.65, depth = trough ? .35 : .4 + r()*.65;
    for (const side of [-1, 1]) {
      let a = [0,0,-.15], b = [0,0,depth];
      for (let i = 1; i <= 18; i++) {
        const t = i/18, x = side*t*extent, edge = (trough ? .7 : -.59)*t + r()*.12;
        const c = [x,0,edge-.16*r()], e = [x,0,edge+depth*(1-t)*(.5+r())];
        g.set(shade('#8f8576',.71+.26*r()+.5*t), .98);
        g.quad(a,b,e,c);
        a = c;
        b = e;
      }
      if (trough) g.set('#ab9e8c',.98).tri([0,0,-.15],[side*extent,0,-.77],[side*.45,0,-.32]);
    }
    g.pop();
  }
  for (const [u, d] of [[35, 80], [59, 87], [111, 69], [153, 90], [186, 70],
    [212, 89], [236, 64], [275, 90], [301, 88], [339, 86], [339, 67], [332, 25], [289, 31], [109, 42]]) {
    g.set('#888f96', .42, .45).box(u * FT, .21, -d * FT, .93, .42, .87);
    g.set('#50555c', .48, .3).cyl(u * FT, .56, -d * FT, .24, .28, 8, .86);
  }
  for (const [u, d, n] of [[48, 51, 3], [50, 68, 2], [50, 75, 2], [283, 54, 4], [295, 45, 2]])
    for (let i = 0; i < n; i++) g.set('#98a3ae', .33, .45).box(u * FT + i * 2, .13, -d * FT, 1.2, .26, 1.42);
  for (const [u,d] of [[58,60],[78,67],[301,60],[304,53]]) {
    const x = u*FT, z = -d*FT;
    g.set('#75808b',.55,.38).box(x,.25,z,2.35,.5,1.06);
    g.set('#acb3b6',.5,.43).box(x,.53,z,2.42,.06,1.13);
    for (const dx of [-.93,0,.93]) g.set('#8b9398',.4,.3).box(x+dx,.575,z,.047,.03,1.13);
  }
  // White service pads follow the offsets around the mechanical groups.
  g.set('#f5f3e8');
  for (const [a, b, d] of [[30, 105, 46], [105, 175, 58], [175, 230, 52], [230, 267, 49], [267, 291, 57]]) {
    const n = Math.round((b - a) / 4.8), step = (b - a) * FT / n;
    for (let i = 0; i < n; i++) {
      const x = a * FT + i * step, z = -d * FT;
      g.quad([x, .025, z + .45], [x + step - .035, .025, z + .45], [x + step - .035, .025, z - .45], [x, .025, z - .45]);
    }
  }
  for (const [u, d, length] of [[30, 33, 13], [105, 46, 12], [175, 52, 6], [230, 49, 3], [267, 49, 8], [291, 57, 8]])
    g.box(u * FT, .013, -(d + length / 2) * FT, .89, .026, length * FT);
  // Raised expansion joint and the short duct at the stair bulkhead.
  g.set('#999a92', .78).box(132*FT,.078,-80.5*FT,.19,.156,81*FT);
  g.set('#9fa8ac', .6, .4).box(283.8*FT,.84,-71*FT,2.14,1.68,2.12);
  g.set('#bcc5c7', .48, .45).box(283.8*FT,1.74,-71*FT,2.15,.13,2.18);
  g.set('#74797c', .48, .46);
  for (const u of [281.4,284.1,286.8]) g.box(u*FT,1.81,-71*FT,.041,.044,2.2);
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
  // Two thin rods rise above the cap in both Depot views.
  for (const u of [2, 18]) {
    const x = X(u), z = Z(-8), y = height(201.75);
    g.set('#6a6a69', .52, .33).cyl(x,y+.06,z,.11,.12,8);
    g.set('#9a9da2', .4, .55).cyl(x,y+1.29,z,.026,2.38,6,.42);
  }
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

// The alley-side strip of factory windows appears behind the open
// gate in 8350. The low dark fascia continues around the street corner
// in 8348. Keep the mapped walls of part 973 and its independent roof.
function alleyCladding(g, W) {
  const part = W.city.parts[973];
  if (!part || part[4] !== 8 || part[0][0][0] !== -322) return;
  const ring = part[0][0];
  const corner = k => [ring[k]/10,ring[k+1]/10];
  const edge = corner(0), dark = '#161b25', head = 32.11;
  face(g, corner(2), edge, length => {
    // Looking down the alley, the exposed base stops below three rows
    // of panes. Limit the treatment to the visible end of the building.
    const span = 12.8;
    g.push(length-span,0,0);
    g.set('#474348', .92, 0, 0, 23);
    flat(g, 0,span,26,30.01,.032);
    g.set('#172934',.24,.29);
    flat(g,0,span,30.01,31.6,.035);
    g.set(dark,.68,.27);
    for(let i=0;i<=25;i++) {
      const u=i*span/25;
      g.box(u,30.805,.075,i%5===0?.081:.032,1.59,.064);
    }
    for(let i=0;i<=3;i++) g.box(span/2,30.01+i*.53,.104,span,.049,.042);
    box(g,0,span,31.6,head,.015,.15);
    box(g,0,span,head-.08,head,.15,.206);
    g.set('#333239',.87,0,0,23);
    flat(g,0,span,head,34.76,.035);
    g.pop();
  });
  face(g, edge, corner(ring.length-2), () => {
    const length=6.1;
    g.set('#333239',.87,0,0,23);
    flat(g,0,length,head,34.76,.035);
    g.set(dark,.63,.28);
    g.box(0,29.055,0,.21,6.11,.21);
    box(g,0,length,31.58,head,.015,.158);
    box(g,0,length,head-.08,head,.158,.209);
    box(g,0,length,31.785,31.842,.158,.203);
    g.set('#33201f',.85,0,0,23);
    flat(g,0,length,26,31.58,.04);
    g.set('#14212b',.29,.23);
    flat(g,.89,3.53,28.06,31.38,.065);
    g.set(dark,.49,.32);
    for(const u of [.89,2.21,3.53]) g.box(u,29.72,.121,.095,3.32,.094);
    for(const h of [28.15,30.71,31.34]) g.box(2.21,h,.131,2.64,.078,.091);
    for(const u of [2.064,2.356]) g.set('#878e8d',.39,.36).box(u,29.3,.18,.029,.41,.042);
  });
}

// Outside the lot. The joints and iron lids were picked independently
// on the sloping terrain in IMG_8351. Depth is outward from Williams.
const alleyGate = [123.32, 137.16];
export function williamsWalk(g, W) {
  alleyCladding(g, W);
  face(g, place(356.2, 0), place(356.2, 138), (_, at) => {
    const curb = 6.55, drive = W.groundAt(...at((driveLeft+driveRight)*FT/2, .95)) + .034;
    const grade = (d, z) => W.groundAt(...at(d*FT,z));
    function top(d,z) {
      const ground = grade(d,z);
      if (d >= driveLeft && d <= driveRight && z === .95) return drive;
      const lip = Math.max(0, Math.min(1, (98-d)*.25, (z-4.7)*.54));
      return ground + .035 + lip*.074;
    }
    // The curb runs obliquely. Keep its nose parallel to the last
    // joint, dropping the lip over the width of the driveway.
    function pt(d,z,h=0) {
      const reach = z < 6.26 ? z : z + Math.max(0, Math.min(.54,(120-d)*.019));
      return [d*FT, top(d,reach)+h, reach];
    }
    const cuts = [72,76,80,84.5,89,93.5,driveLeft,102.7,106.75,112.3,driveRight,123.32,126.5,130];
    // Grade subdivisions keep the joint reveals above the terrain mesh.
    for (let i=1;i<cuts.length;i++) {
      const a=cuts[i-1], b=cuts[i], middle=(a+b)/2;
      const rows = [-.29,.95,2.25,3.59,4.7,5.64,6.28,curb];
      for(let j=middle>driveLeft && middle<driveRight ? 2 : 1; j<rows.length; j++) {
        const l=rows[j-1], r=rows[j];
        g.set(r===curb && middle<driveLeft ? '#aaa499' : '#b4b0a9',.92,0,0,32);
        g.quad(pt(a,l),pt(a,r),pt(b,r),pt(b,l));
        if(i>1) {
          g.set('#49464a',.88);
          g.quad(pt(a,l,.007),pt(a,r,.007),pt(a+.053,r,.007),pt(a+.053,l,.007));
        }
        if (r===.95 || r===3.59 || r===6.28 && middle<driveLeft) {
          g.set('#766f68',.95);
          g.quad(pt(a,r-.014,.005),pt(a,r,.005),pt(b,r,.005),pt(b,r-.014,.005));
        }
      }
      g.set('#645d58',.95);
      g.quad(pt(a,curb),pt(a,curb,-.133),pt(b,curb,-.133),pt(b,curb));
    }
    for (const [d,z,r] of [[77.85,1.91,.326],[85.21,2.03,.335],[92.1,2.23,.32],[95.25,1.8,.126]]) {
      const [u,y,v]=pt(d,z,.01);
      g.set('#3a3431',.81,.29).cyl(u,y,v,r,.022,28);
      g.set('#54473f',.87,.2).cyl(u,y+.014,v,r-.034,.012,28);
      for(let k=-2;k<=2;k++)
        g.box(u,y+.022,v+k*.053,1.36*r,.005,.014);
    }
    // The pole base is the intersection of the 8348 and 8350 rays.
    // The paired cans, brackets, loop and conduits are estimates.
    const pole=141.93*FT, reach=6.39;
    g.push(pole,W.groundAt(...at(pole,reach)),reach);
    g.set('#817e78',.9,0,0,15).cyl(0,5.65,0,.173,11.54,18,.71);
    for(const h of [.32,1.8,3.45,5.36,7.8,8.94,9.58,10.36,11.08])
      g.set('#595858',.58,.31).cyl(0,h,0,.177-.004*h,.042,16);
    for(const u of [-.118,.112]) {
      g.set('#72757a',.47,.48).cyl(u,5.25,.133,.023,10.52,8);
      g.set('#a0a3a4',.52,.45).box(u,.478,.177,.114,.931,.107);
    }
    g.set('#66645f').box(-.215,1.69,.023,.198,1.261,.263);
    g.set('#454543').box(0,9.34,-.193,2.03,.126,.14);
    g.set('#353537').box(0,10.81,0,2.88,.132,.15);
    for(const side of [-1,1]) {
      const u=side*.746;
      g.set('#a8abac',.56,.29).cyl(u,9.094,-.053,.293,.85,18);
      for(const h of [8.678,9.504]) g.set('#74797b').cyl(u,h,-.053,.312,.047,18);
      g.set('#34373c').cyl(u,9.654,-.053,.044,.284,8);
      g.box(u,8.924,.241,.123,.087,.022);
      g.bar([0,8.27,-.153],[u,9.32,-.153],.032,5);
      g.cyl(1.273*side,10.966,0,.051,.216,8);
      for(const h of [10.93,10.99,11.05]) g.cyl(1.273*side,h,0,.089,.021,8);
      g.hose([[u,9.78,-.053],[u*1.22,10.01,0],[u*1.52,10.11,0],[1.273*side,11.05,0]],.014,12,5);
    }
    g.set('#191b22').bar([-.66,5.64,.13],[.19,5.64,.13],.039);
    g.tor(-.488,5.265,.154,.318,.027,5,22,0);
    g.bar([-.51,5.58,.154],[-.417,9.35,.15],.022,6);
    g.pop();
    // IMG_8348 and 8350 show two supports on this curb. Looking back
    // toward Depot the cables cross the road, clear of the glazed corner.
    // Estimate the far attachment on the opposite walk and the sag.
    const base=W.groundAt(...at(pole,reach)), far=18.36, farX=pole+1.08;
    const next=pole+2.65, other=6.91;
    g.set('#a3a5ac',.76,.16);
    for(const [x,z,top] of [[farX,far,11.69],[next,other,12.05]]) {
      const low=W.groundAt(...at(x,z))-.12, high=base+top;
      g.cyl(x,(low+high)/2,z,.151,high-low,14,.73);
      g.box(x,base+10.81,z,1.84,.12,.142);
      g.box(x,base+5.66,z,.96,.079,.102);
    }
    for(const side of [-1,1]) {
      const x=next+.42*side;
      g.set('#828996',.56,.25).box(x,base+9.15,other,.87,.08,.08);
      g.set('#c0c3c6',.53,.23).cyl(x,base+9.63,other,.276,.89,16);
      for(const h of [9.21,10.05]) g.set('#535764').cyl(x,base+h,other,.295,.038,16);
    }
    function cable(x1,z1,h1,x2,z2,h2,sag,radius) {
      const points=Array.from({length:9},(_,i)=>{
        const t=i/8;
        return [x1+t*(x2-x1),base+h1+t*(h2-h1)-4*sag*t*(1-t),z1+t*(z2-z1)];
      });
      g.set('#1b1a1e',.82).hose(points,radius,16,5);
    }
    for(let j=0;j<4;j++) {
      const h=9.08+.27*j;
      cable(pole,reach,h,farX,far,h-.56,.66+.08*j,.022);
      cable(pole,reach,h,next,other,h+.17,.18+.046*j,.013);
    }
    cable(pole-.34,reach,5.64,farX-.34,far,5.66,.18,.036);
    cable(pole,reach,5.98,farX,far,6.33,.32,.017);
    cable(pole,reach,5.64,next,other,5.66,.19,.028);
    // Picket gate in the alley. Keep the sightline above the low wall.
    // IMG_8350 resolves the short walk leaf and the wider vehicle leaf.
    // The rising silhouette in 8351 belongs to the building beyond.
    const [a,b]=alleyGate.map(d=>d*FT), c=128.12*FT;
    const y=grade(alleyGate[0],0), tint='#141825';
    g.set(tint,.67,.39);
    for (const u of [a,b]) g.box(u,y+1.28,0,.122,2.7,.122);
    for (const [start,end,n] of [[a+.093,c-.029,10],[c+.029,b-.093,20]]) {
      for (const u of [start,end]) g.box(u,y+1.182,0,.054,2.202,.076);
      for (const h of [.134,2.029,2.155])
        g.box((start+end)/2,y+h,0,end-start-.054,.065,.072);
      for (let j=1;j<n;j++) {
        const u=start+(end-start)*j/n;
        g.box(u,y+1.369,0,.031,2.407,.032);
        // Pointed finials above the double top rail.
        g.cyl(u,y+2.61,0,.025,.075,4,.12);
      }
    }
    for (const u of [a+.073,b-.073]) for(const h of [.287,2.09])
      g.box(u,y+h,.075,.164,.134,.065);
    g.set('#969594',.45,.28).box(c-.096,y+1.18,.08,.173,.034,.053);
    g.set('#202333',.58,.34).box(c-.071,y+1.084,.052,.123,.273,.064);
    g.set('#acb1b1',.4,.47).cyl(c-.094,y+1.042,.096,.022,.052,10,1,Math.PI/2);
    for(const u of [a,b]) {
      g.set('#181924',.65,.31).box(u,y+.032,.006,.241,.071,.218);
      g.box(u,y+2.651,0,.146,.045,.146);
    }
  });
}

export function regas(W, add) {
  const g = regasSquare(new Geo(), W);
  williamsWalk(g, W);
  const mesh = add(g, 0, 0, 0);
  mesh.name = 'regas_square'; mesh.material = regasMaterial();
  mesh.add(courtGlass(g.glass));
  mesh.userData.solidWalls = solidWalls;
  signs(mesh);
  // The warning travels with the lower rail of the grille.
  const notice = paintSign(2048, 88, '#e3decf', p => {
    p.textAlign = 'center';
    p.fillStyle = '#812c20';
    p.font = 'bold 64px sans-serif';
    p.fillText('WELCOME HOME PLEASE PAUSE AFTER EXITING UNTIL GARAGE DOOR FULLY CLOSES', 1024, 44, 2016);
  }, .76);
  const rail = new T.Mesh(new T.PlaneGeometry(2.3, .099), notice);
  const [x,z] = place(356.2-(gateDepth-.052)/FT,(driveLeft+driveRight)/2);
  rail.name = 'williams_gate_notice';
  rail.position.set(x,gateSill+.068,z);
  rail.rotation.y = Math.atan2(D[0],D[1]);
  mesh.add(rail);
}

// The terrace and its steps to stand on, and the rails that close it
export function regasWalk(W) {
  const { from, to, back, out, steps, tread, rails } = TERRACE, y0 = height(FLOOR), at = (u, z) => place(u, -3.8 - z / FT);
  const p = (u, z, y) => { const [X, Z] = at(u, z); return [X, y, Z]; }, middle = (back + out) / 2, foot = out + steps * tread, low = W.groundAt(...at(257, foot));
  const decks = [[...p(from, middle, y0), ...p(to, middle, y0), out - back], [...p(257.1, foot, low), ...p(257.1, out, y0), 9 * FT]];
  const row = (a, b, h = 1.07) => [...a, ...b, low - .2, y0 - low + .2 + h];
  // Only the apron in front of the closed grille is accessible.
  const drive = (d, depth) => place(356.2 + depth / FT, d);
  const barrier = d => drive(d, -gateDepth);
  const center = (driveLeft + driveRight) / 2, [x, z] = drive(center, .95), [a, b] = barrier(center);
  const [u,v] = drive(center,apronBreak), width = (driveRight-driveLeft)*FT;
  decks.push([x,W.groundAt(x,z)+.034,z,u,apronLevel,v,width], [u,apronLevel,v,a,gateSill,b,width]);
  const returns = [driveLeft, driveRight].map(d => [...drive(d, -.74), ...barrier(d), 28.1, 2.38]);
  const garage = [...barrier(driveLeft), ...barrier(driveRight), 28.1, 3.36];
  return [decks, [...rails.map(([a, b]) => row(at(a, out), at(b, out))), row(at(from, back), at(from, out)), row(at(to, back), at(to, out)),
    row(at(252.6, out), at(252.6, foot)), row(at(261.6, out), at(261.6, foot)), garage, ...returns,
    [...drive(alleyGate[0],0), ...drive(alleyGate[1],0), 27.9, 3.2]]];
}
