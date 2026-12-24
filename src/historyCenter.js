// East Tennessee History Center. u runs along Clinch toward Gay, v down
// Market. The west building wraps a light well open down to 42.2 m.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign } from './signs.js';

const X = 171.9, Z = -122.8, A = .415, C = Math.cos(A), S = Math.sin(A);
const point = (u, y, v) => [X + C * u + S * v, y, Z - S * u + C * v];
function grade(W, u, v) {
  const [x, , z] = point(u, 0, v);
  return W.groundAt(x, z);
}
const STONE = '#d8d3ce', TRIM = '#e5dfd6', BUFF = '#c6beb3', JOINT = '#9e9489';
const BRONZE = '#3b3530', IRON = '#282727', SLATE = '#606267', LEAD = '#7c8282';
const WEST = .38, AXIS = 18.94, CENTER = 10.62, TOP = 52.83;
const NORTH = -.82, EAST = 83.59, CLINCH = 78.17, GAY = 4.23;
const stone = (G, c = STONE) => G.set(c, .87, 0, 0, 15);
const box = (G, l, r, n, s, y, h) => G.box((l + r) / 2, (y + h) / 2, (n + s) / 2, r - l, h - y, s - n);
function panel(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}

// Two intersecting ridges over Market, with four stacks and a small
// circular vent between them. The lower east ridge returns around the court.
function customsRoof(G) {
  const mid = 56.16, ridge = 54.88, n = .78, s = 37.1, l = .04, r = 37.85;
  const a = [CENTER, mid, 12.02], b = [CENTER, mid, 25.86];
  const c = [4.87, 54.49, 14.97], d = [4.87, 54.49, 22.91];
  const e = [16.37, 54.49, 14.97], f = [16.37, 54.49, 22.91];
  const nw = [l, TOP, n], sw = [l, TOP, s];
  const p = [6.25, TOP, n], q = [15, TOP, n], t = [6.25, TOP, s], w = [15, TOP, s];
  const m = [CENTER, 54.3, n], h = [CENTER, 54.3, s];
  const i = [CENTER, mid, AXIS], j = [22.06, mid, AXIS], k = [l, mid, AXIS];
  const ne = [r, TOP, 1.8], se = [r, TOP, 36.08];
  const north = [32.29, ridge, 7.82], south = [32.29, ridge, 30.06];
  const al = [22.06, 53.17, 13.47], ar = [26.83, 53.17, 13.47];
  const bl = [22.06, 53.17, 24.41], br = [26.83, 53.17, 24.41];
  const ab = [CENTER, 54.94, 7.82], bb = [CENTER, 54.94, 30.06];
  // The narrower side pediments meet the transverse spine at each end.
  G.set(SLATE, .71, .12);
  G.quad(nw, p, ab, c).quad(t, sw, d, bb)
    .tri(nw, c, [l, TOP, 12.02]).tri(sw, [l, TOP, 25.86], d)
    .quad([l, TOP, 12.02], c, i, k).quad(d, [l, TOP, 25.86], k, i)
    .quad(c, ab, a, i).quad(bb, d, i, b)
    .tri(p, m, ab).tri(m, q, ab).tri(t, bb, h).tri(h, bb, w)
    .quad(ab, q, ne, north).quad(w, bb, south, se)
    .quad(a, ab, e, i).quad(b, i, f, bb)
    .quad(e, ab, north, ar).tri(e, ar, al).quad(bb, f, br, south).tri(f, bl, br)
    .quad(e, al, j, i).quad(f, i, j, bl)
    .quad(ar, north, south, br).quad(north, ne, se, south);
  // Close the attic along all four edges of the well.
  stone(G);
  for (const [a, b] of [[al, ar], [ar, br], [br, bl], [bl, j], [j, al]]) {
    G.quad(a, b, [b[0], 52.5, b[2]], [a[0], 52.5, a[2]]);
  }
  for (const [x, z] of [[3.96, AXIS], [17.56, AXIS], [CENTER, 12.05], [CENTER, 25.98]]) {
    stone(G, BUFF).box(x, 55.76, z, 1.11, 2.47, 1.17);
    G.set('#b5afa7').box(x, 57.05, z, 1.28, .24, 1.35);
    G.set('#524f4b').box(x, 57.2, z, .86, .09, .92);
  }
  G.set(BUFF).cyl(CENTER, 55.99, AXIS, 1.61, 1.02, 16)
    .cyl(CENTER, 56.64, AXIS, 1.74, .32, 16, .93)
    .cyl(CENTER, 57, AXIS, 1.53, .41, 16, .57);
  G.set(TRIM).cyl(CENTER, 57.25, AXIS, .89, .11, 16);
}

function customs(G) {
  for (const [l, r, n, s] of [
    [1.13, 21.08, 1.8, 36.08], [WEST, 1.13, 12.02, 25.86],
    [6.27, 14.97, 1.12, 1.8], [6.27, 14.97, 36.08, 36.76],
    [21.08, 37.69, 2.58, 13.47], [21.08, 37.69, 24.41, 35.3],
    [21.08, 22.06, 13.47, 24.41], [26.83, 37.69, 13.47, 24.41],
  ]) box(stone(G), l, r, n, s, 32.4, 52.59);
  box(G.set('#938e87'), 22.06, 26.83, 13.47, 24.41, 34, 42.21);
  box(stone(G), .04, 21.13, .78, 37.1, 52.58, TOP);
  for (const [n, s] of [[1.8, 13.47], [24.41, 36.08]]) box(stone(G), 21.13, 37.85, n, s, 52.58, TOP);
  box(stone(G), 26.83, 37.85, 13.47, 24.41, 52.58, TOP);
  for (const x of [22.06, 26.83]) face(G, [x, x < 23 ? 24.41 : 13.47], [x, x < 23 ? 13.47 : 24.41], L => {
    G.set('#48545b');
    for (const y of [44.27, 48.94]) for (const k of [.25, .5, .75]) panel(G, L * k, y, 1.33, 2.3, .05);
  });
  customsRoof(G);
}

// Open arches are cut into the piers of the Gay Street loggia. The
// Customs House uses the same profile in relief around sash windows.
function arch(G, x, y, r, z, open = false) {
  const seg = 14;
  const arc = (i, R, d) => [x + Math.cos(Math.PI * i / seg) * R, y + Math.sin(Math.PI * i / seg) * R, d];
  for (let i = 0; i < seg; i++) {
    const a = arc(i, r, z), b = arc(i + 1, r, z);
    G.set(BUFF).quad(a, b, arc(i + 1, r, open ? -.62 : .04), arc(i, r, open ? -.62 : .04));
    G.set(TRIM).quad(a, arc(i, r + .17, z), arc(i + 1, r + .17, z), b);
    if (open) {
      const l = arc(i, r, 0), q = arc(i + 1, r, 0);
      G.set(STONE).quad(l, [l[0], 41.49, 0], [q[0], 41.49, 0], q);
    } else G.set('#324147', .32, .27).tri([x, y, .04], arc(i, r, .04), arc(i + 1, r, .04));
  }
  G.set(TRIM).box(x, y + r + .11, z, .28, .43, .22);
}
function sash(G, random, x, bottom, height, width, ornate = false, gable = false) {
  const y = bottom + height / 2, t = bottom + height;
  G.set(BRONZE);
  panel(G, x, y, width, height, .034);
  G.set(shade('#45575c', .81 + random() * .4), .24, .28, random() < .11 ? -.1 : 0);
  for (const d of [-1, 1]) panel(G, x + d * width / 4, y, width / 2 - .1, height - .16, .062);
  G.set(BRONZE);
  panel(G, x, y + .03, width, .068, .091);
  G.set(TRIM).box(x, bottom - .08, .1, width + .36, .16, .31)
    .box(x, t + .055, .083, width + .31, .14, .26);
  for (const d of [-1, 1]) G.box(x + d * (width / 2 + .075), y, .07, .14, height, .26);
  if (!ornate) return;
  G.set(BUFF).box(x, t + .22, .16, width + .53, .18, .43);
  G.set(TRIM).box(x, t + .36, .19, width + .72, .13, .51);
  for (const d of [-1, 1]) {
    G.box(x + d * (width / 2 + .09), t - .04, .21, .17, .42, .25);
    if (gable) G.bar([x, t + .82, .37], [x + d * (width / 2 + .38), t + .41, .37], .109, 4);
  }
  if (gable) G.set(JOINT).tri([x - width / 2 - .29, t + .41, .28],
    [x + width / 2 + .29, t + .41, .28], [x, t + .8, .28]);
}
function archedBay(G, random, x, door, poster) {
  const r = door ? .96 : .76, bottom = door ? 36.29 : 37, spring = 39.63;
  const h = spring - bottom, y = bottom + h / 2;
  G.set(BRONZE);
  panel(G, x, y, r * 2, h, .035);
  for (const d of [-1, 1]) {
    G.set(shade('#39484b', .82 + random() * .42), .26, .2);
    panel(G, x + d * r / 2, y, r - .12, h - .19, .072);
    G.set(TRIM).box(x + d * (r + .095), y, .09, .19, h + .05, .27)
      .box(x + d * (r + .095), spring, .15, .34, .18, .33);
    if (door) G.set('#aa8e5a').box(x + d * .12, 37.35, .124, .037, .53, .049);
  }
  arch(G, x, spring, r, .245);
  if (door) return;
  G.set(TRIM).box(x, bottom - .09, .104, 1.9, .17, .28);
  if (poster) {
    // Abstract colours of the temporary 2025 window wraps.
    const colors = ['#9f6944', '#9aaa6f', '#bf7282', '#b24360', '#d69bae', '#ead6b4'];
    for (let i = 0; i < 6; i++) {
      const u = i * .43, offset = (i % 2 ? 1 : -1) * .095;
      G.set(colors[i]).quad([x - .715, 37 + u, .108], [x + .715, 37 + u - offset, .108],
        [x + .715, 37.43 + u + offset, .108], [x - .715, 37.43 + u, .108]);
    }
    const q = poster === 1 ? .21 : -.2;
    G.set('#4f4b44');
    panel(G, x + q, 37.94, .033, 1.13, .14);
    for (const d of [-1, 1]) {
      G.set('#5b7242').sph(x + q + d * .11, 38.37 + d * .17, .125, .22, 6, 5, 1.34);
    }
  }
}

function rustication(G, x, w, y, top) {
  G.set(BUFF).box(x, (y + top) / 2, .044, w, top - y, .136);
  G.set(STONE);
  const n = Math.round((top - y) / .45), h = (top - y) / n;
  for (let j = 0; j < n; j++) panel(G, x, y + (j + .5) * h, w, h - .034, .141);
}
function pediment(G, x, half, rise, depth) {
  const peak = TOP + rise;
  const a = [x - half, TOP, depth], b = [x + half, TOP, depth], c = [x, peak, depth];
  G.set(TRIM).box(x, TOP - .15, depth / 2, half * 2, .31, depth + .04);
  G.set(STONE).tri(a, b, c);
  for (const d of [-1, 1]) {
    const edge = d < 0 ? a : b;
    G.set(SLATE, .71, .14).quad(edge, c, [x, peak, -.58], [edge[0], TOP, -.58]);
    G.set(TRIM).bar(edge, c, .173, 4);
    const n = Math.round(half / .76);
    for (let j = 0; j < n; j++) {
      const t = (j + .5) / n;
      G.box(x + d * half * t, peak - rise * t - .27, depth - .057, .23, .27, .34);
    }
  }
}

function olderElevations(G) {
  const random = rng(1874);
  function row(a, b, bays, kind = 'side') {
    const main = kind === 'market', center = main || kind === 'gable';
    face(G, a, b, L => {
      for (const [y, h, d] of [[36.14, .42, .18], [41.54, .69, .16], [41.96, .19, .37],
        [46.32, .57, .18], [46.67, .17, .37], [51.22, .18, .31], [52.44, .27, .67]]) {
        G.set(h < .21 ? TRIM : STONE).box(L / 2, y, d / 2, L, h, d + .04);
      }
      for (const x of [.42, L - .42]) rustication(G, x, .84, 36.35, 51.17);
      if (center) pediment(G, L / 2, L / 2 + .26, main ? 3.33 : 1.47, 1.03);
      const n = Math.ceil(L / .87);
      G.set(TRIM);
      if (!main) for (let j = 0; j < n; j++) G.box((j + .5) * L / n, 52.13, .31, .29, .36, .66);
      if (main || kind === 'west') {
        // Dark exhibit placards stand between the wrapped arches.
        for (const x of main ? [1.59, 5.1, 8.72, 12.25] : [L / 2]) {
          G.set('#293449');
          panel(G, x, 38.14, 1.08, 2.29, .17);
          G.set('#bccecf');
          for (const y of [37.93, 38.14, 38.73]) panel(G, x, y, .86, .066, .197);
          G.set('#d1a159');
          panel(G, x, 37.25, .97, .14, .196);
        }
      }
      const w = bays === 1 ? 1.23 : 1.28;
      for (let j = 0; j < bays; j++) {
        const x = L / 2 + (j - (bays - 1) / 2) * (main ? 3.81 : L / (bays + (bays === 2 ? .68 : .33)));
        const door = main && j === 1;
        archedBay(G, random, x, door, kind === 'west' || main ? 1 + j * 2 : 0);
        sash(G, random, x, 42.78, 2.48, w, center, main);
        sash(G, random, x, 47.55, 2.56, w, center);
        G.set('#443f3b');
        panel(G, x, 51.77, main ? 1.46 : 1.85, .5, .044);
        if (center) G.set(TRIM).box(x, 51.42, .19, 1.85, .13, .39);
      }
    });
  }
  row([1.13, 1.8], [1.13, 12.02], 2, 'west');
  row([WEST, 12.02], [WEST, 25.86], 3, 'market');
  row([1.13, 25.86], [1.13, 36.08], 2, 'west');
  for (const n of [true, false]) {
    const v = n ? 1.8 : 36.08;
    function run(l, r, h, bays, kind) { row([n ? r : l, h], [n ? l : r, h], bays, kind); }
    run(1.13, 6.27, v, 1);
    run(6.27, 14.97, n ? 1.12 : 36.76, 2, 'gable');
    run(14.97, 21.08, v, 1);
    run(21.08, 37.69, n ? 2.58 : 35.3, 4);
  }
  row([37.69, 35.3], [37.69, 24.27], 2);
}

// Hipped metal roofs on the high south stack and the small corner pavilion.
function hip(G, l, r, n, s, y, h, run) {
  const a = [l, y, n], b = [r, y, n], c = [r, y, s], d = [l, y, s];
  const e = [l + run, h, (n + s) / 2], f = [r - run, h, (n + s) / 2];
  G.set(LEAD, .58, .22, 0, 19).quad(a, e, f, b).tri(b, f, c).quad(c, f, e, d).tri(d, e, a);
}

function addition(G) {
  // The flat roof almost disappears from Gay. Lift and plant rooms
  // in the setback are measured separately from the surrounding coping.
  box(stone(G), 37.69, 48.94, 2.84, 24.27, 32, 51.61);
  box(stone(G), 48.94, 71.09, -.57, 11.26, 32, 51.61);
  box(stone(G), 71.09, 72.75, 1.32, 11.26, 32, 48.11);
  box(stone(G), 72.75, 80.41, 9.28, 11.26, 32, 48.11);
  for (const [l, r, n, s] of [[48.94, 71.09, -.57, -.07], [48.94, 49.43, -.07, 2.84],
    [70.6, 71.09, -.07, 11.26], [37.69, 49.43, 2.84, 3.34], [37.69, 48.94, 23.77, 24.27]]) {
    box(stone(G), l, r, n, s, 51.6, 52.28);
  }
  for (const [l, r, n, s, top] of [
    [41.79, 45.61, 19.55, 21.98, 58.1], [41.91, 45.54, 17.61, 19.55, 57.21],
    [41.82, 46.13, 5.98, 11.89, 55.09], [43.66, 46.12, 13.55, 16.4, 54.81],
    [38.67, 41.82, 8.2, 12.5, 54.65], [39.1, 40.75, 14.5, 16.85, 53.77],
    [37.7, 41.01, 19.58, 21.24, 54.17], [56.58, 60.18, 6.99, 10.05, 54.51],
  ]) {
    box(stone(G, '#afa9a0'), l, r, n, s, 51.56, top - .18);
    box(G.set('#7e807e'), l - .08, r + .08, n - .08, s + .08, top - .18, top);
  }
  box(stone(G), 48.94, EAST, 11.26, 24.27, 32, 55.18);
  box(stone(G, TRIM), 48.83, EAST + .1, 11.13, 24.39, 55.16, 55.27);
  hip(G, 50.84, 81.71, 13.19, 22.32, 55.28, 57.39, 4.56);
  G.set('#bbb9b3').box(73.49, 57.14, 18.87, 2.11, 1.22, .87);
  const random = rng(2008);
  function bays(a, b, n, high) {
    face(G, a, b, L => {
      for (const [y, h, d] of [[36.35, .39, .12], [41.45, .56, .12], [41.98, .26, .24],
        [46.65, .54, .17], [47, .16, .32], [51.44, .32, .19]]) {
        G.set(h < .33 ? TRIM : STONE).box(L / 2, y, d / 2, L, h, d + .04);
      }
      if (high) {
        G.set(TRIM).box(L / 2, 52.6, .13, L, .32, .39);
        for (const d of [-1, 1]) {
          G.set('#535858');
          panel(G, L / 2 + d * L * .26, 53.42, 1.31, .44, .04);
        }
      }
      for (const x of [.41, L - .41]) rustication(G, x, .82, 36.55, 41.14);
      for (let j = 0; j < n; j++) {
        const x = L / 2 + (j - (n - 1) * .5) * (L - 1) / n;
        archedBay(G, random, x, false, 0);
        sash(G, random, x, 42.87, 2.72, 1.38);
        sash(G, random, x, 47.86, 2.32, 1.38);
      }
    });
  }
  bays([48.94, 2.84], [37.69, 2.84], 3);
  bays([71.09, -.57], [48.94, -.57], 6);
  bays([EAST, 24.27], [EAST, 11.26], 3, true);
  bays([37.69, 24.27], [48.94, 24.27], 3);
  bays([48.94, 24.27], [EAST, 24.27], 8, true);
}

// Positive z here is toward the street. These same runs and landings
// determine the smooth walking surface and its rail collisions.
const ENTRIES = [
  { x: WEST, z: AXIS, yaw: -Math.PI / 2, w: 9.42, y: 36.34, back: 0, edge: 1.19, toe: 3.13, steps: 6 },
  { x: EAST, z: GAY, yaw: Math.PI / 2, w: 7.01, y: 36.47, back: -1.67, edge: -.91, toe: .14, steps: 4 },
  { x: CLINCH, z: NORTH, yaw: Math.PI, w: 7.01, y: 36.47, back: -1.67, edge: -.91, toe: .14, steps: 4 },
];
function runPoint(entry, x, v) {
  const c = Math.cos(entry.yaw), s = Math.sin(entry.yaw);
  return [entry.x + c * x + s * v, entry.z - s * x + c * v];
}
function stair(G, W, entry) {
  const { x, z, yaw, w, y, back, edge, toe, steps } = entry;
  const gradeAtToe = grade(W, ...runPoint(entry, 0, toe)) + .046;
  const h = (y - gradeAtToe) / steps, d = (toe - edge) / steps;
  G.push(x, 0, z, 0, yaw);
  box(stone(G, BUFF), -w / 2, w / 2, back, edge, 34.8, y);
  for (let i = 0; i < steps; i++) {
    const v = edge + i * d, level = y - (i + .5) * h;
    box(stone(G, i % 2 ? BUFF : '#aca59c'), -w / 2, w / 2, v, v + d, level - .57, level);
  }
  const begin = edge - .34, end = toe + .14;
  G.set('#575757', .44, .48).bar([0, y + .94, begin], [0, gradeAtToe + .94, end], .036, 6);
  for (let j = 0; j <= 4; j++) {
    const v = begin + (end - begin) * j / 4, level = y - (y - gradeAtToe) * j / 4;
    G.cyl(0, level + .38, v, .029, 1.12, 6);
  }
  G.pop();
}

function pavilion(G) {
  const n = NORTH, s = 9.28, l = 72.75, r = EAST;
  box(stone(G), l, r, n, s, 41.49, 48.56);
  box(stone(G), l, r - 1.67, n + 1.67, s, 32, 41.49);
  box(stone(G), l, l + 1.915, n, n + 1.67, 32, 41.49);
  box(stone(G), r - 1.915, r, n, n + 1.545, 32, 41.49);
  box(stone(G), r - 1.67, r, n + 1.545, n + 1.67, 32, 41.49);
  box(stone(G), r - 1.67, r, s - 1.545, s, 32, 41.49);
  // The two shadowed foyers meet behind the corner pier.
  box(G.set(BRONZE), r - 1.72, r - 1.66, n + 1.545, n + 1.74, 35.37, 41.49);
  hip(G, l + .16, r - .16, n + .15, s - .15, 48.57, 50.99, 4.86);
  for (const entry of ENTRIES.slice(1)) {
    const { x, z, yaw } = entry;
    const half = entry.x === EAST ? 5.05 : 5.42;
    G.push(x, 0, z, 0, yaw);
    for (const [y, h, d] of [[41.78, .58, .19], [42.15, .16, .32],
      [46.68, .45, .19], [47.01, .17, .39], [48.51, .17, .26]]) {
      G.set(h < .2 ? TRIM : STONE).box(0, y, d / 2, half * 2 + .3, h, d + .08);
    }
    for (const d of [-1, 1]) {
      const x = d * (half - .56);
      rustication(G, x, 1.12, 36.47, 46.44);
      stone(G, TRIM).box(x, 36.2, .094, 1.22, .61, .31);
      const pier = 1.99 * d;
      stone(G).box(pier, 38.46, -.38, 1.04, 6.06, .76);
      G.set(TRIM).box(pier, 36.25, -.33, 1.18, .48, .94)
        .box(pier, 39.44, -.33, 1.15, .31, .97);
      stone(G).box(d * 3.0075, 40.54, -.835, .995, 1.9, 1.67);
      G.set('#64492d').box(d * 3.0075, 39.1, -.29, .99, .78, .094);
      G.set('#d8b974');
      for (const y of [38.81, 39.36]) panel(G, 3.0075 * d, y, .88, .057, -.202);
    }
    arch(G, 0, 39.52, 1.47, .12, true);
    G.set('#4f3428');
    for (let i = 0; i < 14; i++) {
      const p = k => [Math.cos(k * Math.PI / 14) * 1.48, 39.52 + Math.sin(k * Math.PI / 14) * 1.48, -.61];
      G.tri([0, 39.52, -.61], p(i), p(i + 1));
    }
    G.set('#2a2523');
    panel(G, 0, 38.9, 7.02, 4.99, -1.64);
    for (const door of [-3.005, 0, 3.005]) {
      const w = door ? .99 : 2.94;
      G.set('#292622');
      panel(G, door, 38.92, w, 4.92, -1.612);
      G.set('#233338', .21, .32, -.11);
      panel(G, door, 37.78, w - .15, 2.44, -1.564);
      if (!door) {
        G.set(BRONZE).box(0, 37.8, -1.52, .089, 2.65, .14);
        G.set('#b3996d').box(.17, 37.55, -1.41, .04, .45, .13);
      }
    }
    for (const x of [-3.09, 0, 3.09]) {
      const w = x ? 1.09 : 1.73;
      // Plain, deep-set upper windows in the square entry pavilion.
      G.set('#252d30', .34, .28);
      panel(G, x, 44.42, w, 2.72, .032);
      for (const d of [-1, 1]) {
        G.set(BUFF).box(x + d * (w + .11) / 2, 44.42, .12, .11, 2.72, .3);
        G.set(TRIM).box(x + d * (w + .11) / 2, 44.42, .268, .13, 2.72, .084);
      }
      G.set(TRIM).box(x, 45.83, .14, w + .25, .13, .36);
      G.set(BUFF).box(x, 42.68, .082, w + .33, .57, .21);
      G.set(TRIM).box(x, 42.68, .18, w + .11, .33, .09);
    }
    G.pop();
  }
}

const BURN = [-2.7, 2.72], BOARD = [-.79, .13], POLE = [-4.29, 3.96];
const FLAGS = [[87.19, 3.14], [76.45, -1.91], [67.7, -1.92]];
function flag(G, W, x, z, usa) {
  const ground = grade(W, x, z), y = x === FLAGS[0][0] ? ground - .6 : ground;
  G.set('#917650', .42, .56).cyl(x, y + 4.36, z, .077, 8.87, 7, .54);
  G.set(TRIM).sph(x, y + 8.88, z, .105, 7, 5);
  const p = (a, b) => [x - a * (.37 + .17 * Math.sin(b * 5.7)),
    y + 8.41 - b * 3.74 - 1.04 * a, z + .19 * Math.sin(a * 8 + b * 3.2)];
  const n = usa ? 13 : 2;
  for (let j = 0; j < 6; j++) for (let k = 0; k < n; k++) {
    const color = usa ? (j < 3 && k < 7 ? '#243352' : k % 2 ? '#dddad0' : '#9d2228') : '#8e2123';
    G.set(color, .78, 0, 0, 14).quad(p(j / 6, k / n), p(j / 6, (k + 1) / n),
      p((j + 1) / 6, (k + 1) / n), p((j + 1) / 6, k / n));
  }
  if (!usa) G.set('#26335d').sph(x - .22, y + 6.03, z + .13, .145, 6, 5, 1.75);
}

// A low octagonal base at the corner. The two bronze silhouettes show
// the different poses and heights in the 2025 view from across Market.
function memorial(G, W) {
  const y = grade(W, ...BURN), bronze = '#694b38', dark = '#43322a';
  G.push(BURN[0], y, BURN[1], 0, -2.32);
  G.set('#383639', .48, .17).cyl(0, .35, 0, 1.17, .92, 8, 1, 0, Math.PI / 8)
    .cyl(0, .87, 0, 1.17, .2, 8, .89, 0, Math.PI / 8);
  G.set(bronze, .46, .5);
  // Febb, with her sash and her right hand on her son's shoulder.
  G.cyl(-.38, 1.6, 0, .32, 1.01, 10, .64).cyl(-.38, 2.23, 0, .19, .51, 9, 1.23)
    .cyl(-.38, 2.52, 0, .078, .15, 6).sph(-.38, 2.69, 0, .144, 9, 6, 1.26)
    .sph(-.39, 2.78, -.027, .164, 9, 6, .82);
  G.bar([-.56, 2.43, 0], [-.73, 2.1, .16], .07, 7)
    .bar([-.73, 2.1, .16], [-.51, 1.96, .29], .066, 7)
    .bar([-.18, 2.43, 0], [-.11, 2.23, -.06], .07, 7)
    .bar([-.11, 2.23, -.06], [.26, 2.17, 0], .069, 7);
  G.set('#c8bd97').bar([-.58, 2.46, .13], [-.18, 1.98, .24], .044);
  G.set('#544236', .43, .49).box(.39, 1.46, 0, .58, .088, .53);
  G.set(bronze, .39, .5).sph(-.53, 1.95, .27, .078, 6, 5).sph(.25, 2.16, .03, .078, 6, 5);
  G.set('#b59a63').sph(-.49, 1.98, .32, .053, 6, 5).sph(-.59, 1.92, .32, .048, 6, 5);
  // Harry, seated with a folded letter.
  G.set(bronze, .48, .51).cyl(.39, 1.83, 0, .241, .65, 9, .92).sph(.39, 2.29, .055, .15, 8, 6, 1.22);
  for (const d of [-1, 1]) {
    const u = .39 + d * .215;
    G.bar([u, 2.11, 0], [u + d * .09, 1.84, .1], .072, 6)
      .bar([u + d * .09, 1.84, .1], [u, 1.65, .31], .064, 6)
      .bar([u, 1.56, 0], [u, 1.56, .44], .1, 7)
      .bar([u, 1.56, .44], [u, 1.01, .46], .082, 7)
      .bar([-.38 + d * .14, 1.19, 0], [-.38 + d * .17, .99, .07], .069, 6);
    G.set(dark, .51, .48).box(u, 1.21, -.15, .049, .52, .057)
      .sph(u, 1.012, .53, .093, 7, 5, 1.55, Math.PI / 2);
    G.set(bronze, .43, .48).sph(u, 1.64, .32, .075, 7, 5);
    G.set('#8e6d4b', .44, .45).bar([.39, 1.8, .246], [.39 + d * .13, 2.11, .187], .026);
  }
  G.set('#96724b', .5, .4).box(.198, 1.7, .33, .14, .18, .02, 0, 0, -.3);
  G.pop();

  const [x, z] = BOARD, h = grade(W, x, z);
  G.push(x, h, z, 0, -2.32);
  stone(G).box(0, .49, 0, 1.26, 1.13, .71).box(0, 1.07, 0, 1.32, .1, .78)
    .box(0, 1.66, 0, 1.11, 1.12, .61).box(0, 2.26, 0, 1.34, .15, .78);
  G.set('#575352').box(0, 1.64, .32, .82, .89, .067);
  G.set(BUFF).tri([-.65, 2.32, .33], [.65, 2.32, .33], [0, 2.69, .33]);
  for (const d of [-1, 1]) G.set(TRIM).bar([d * .7, 2.32, .34], [0, 2.71, .34], .082);
  G.pop();

  // North directional sign attached to the end of the ramp wall.
  stone(G, BUFF).box(10.82, 36.39, -.29, 1.98, 2.07, .38);
  G.set('#43392f').box(10.82, 36.99, -.52, 1.62, .6, .12);
  const [u, v] = POLE, base = grade(W, u, v);
  G.set(BRONZE, .52, .36).cyl(u, base + 4.24, v, .067, 8.62, 8)
    .box(u, base + .09, v, .52, .21, .52);
  for (const y of [6.34, 8.36]) {
    G.box(u - .084, base + y, v - .068, 1.48, .04, .06, 0, -2.25)
      .bar([u, base + y, v], [u - .084, base + y, v - .068], .037, 6);
  }
  G.set('#28334c').box(u - .084, base + 7.35, v - .068, 1.25, 2.01, .037, 0, -2.25);
  G.set('#884d31').box(u, base + 4.67, v - .64, 1.39, .39, .065, 0, -Math.PI / 2);
}

// The signal at Gay occupies the corner in front of the 601 plaque.
// The street plates sit on adjacent sides of the same cabinet.
const SIGNAL = [87.49, .58];
function gaySignal(G, W) {
  const [x, z] = SIGNAL;
  G.push(x, grade(W, x, z), z);
  G.set('#1b2825', .65, .27).box(0, 1.18, 0, .22, 2.64, .22)
    .box(0, 3.86, 0, .815, 2.84, .815);
  for (const a of [Math.PI / 2, Math.PI]) {
    G.push(0, 0, 0, 0, a);
    G.set('#161c19', .57, .34).box(0, 4.68, .425, .386, 1.05, .05)
      .box(0, 2.76, .451, .401, .485, .092);
    for (let j = 0; j < 3; j++) {
      G.set('#101312', .55, .31).cyl(0, 5.01 - .33 * j, .533, .142, .177, 10, 1, Math.PI / 2, 0, 0, true);
      const on = j === (a === Math.PI ? 0 : 2);
      G.set(on ? (j ? '#29f88b' : '#ff3520') : '#211f1b', .26, 0, on ? 1.6 : 0)
        .cyl(0, 5.01 - .33 * j, .473, .115, .048, 12, 1, Math.PI / 2);
    }
    G.pop();
  }
  G.pop();
}

function signalPlates(W, place) {
  const [x, z] = SIGNAL, y = grade(W, x, z);
  const street = (name, type, block) => paintSign(390, 176, '#134ea1', p => {
    p.fillStyle = '#fdc53d'; p.fillRect(0, 0, 390, 21);
    p.fillStyle = '#fffef9'; p.font = 'bold 74px sans-serif';
    p.fillText(name, 195, 71, 335);
    p.font = 'bold 48px sans-serif'; p.fillText(type, 51, 139); p.fillText(block, 314, 139);
  }, .12);
  place('gay_street_600', street('Gay', 'ST', '600'), .51, .23, x, y + 3.15, z, Math.PI / 2, .415);
  place('clinch_avenue_300', street('Clinch', 'AV', '300'), .51, .23, x, y + 3.15, z, Math.PI, .415);
  const arrow = paintSign(297, 408, '#eeede0', p => {
    p.fillStyle = p.strokeStyle = '#191b17';
    p.lineWidth = 7; p.strokeRect(8, 8, 281, 392);
    p.font = 'bold 93px sans-serif'; p.fillText('ONE', 149, 80, 235); p.fillText('WAY', 149, 185, 235);
    p.fillRect(45, 291, 138, 44);
    p.beginPath(); p.moveTo(165, 252); p.lineTo(254, 313); p.lineTo(165, 373); p.closePath(); p.fill();
  }, .15);
  place('clinch_one_way', arrow, .534, .735, x, y + 3.715, z, Math.PI, .416);
}

// Single globe near each entry and the taller pole on the opposite
// corner of Market. Height includes the antenna above the street blades.
const MARKET = [-14.48, 1.04];
const posts = [[...MARKET, 4.67], [-4.31, 13.55, 5.64], [10.90, -1.55, 5.19]];
const urns = [[13.19, -1.32], [14.61, -1.32]];
export function historyLamps(W) {
  return posts.map(([x, z, h]) => point(x, grade(W, x, z) + h, z));
}

function marketCorner(G, W) {
  for (const [i, [x, z, h]] of posts.entries()) {
    const base = grade(W, x, z);
    G.push(x, base, z).set(IRON, .54, .43);
    G.lathe([[.24, -.18], [.24, .21], [.19, .29], [.16, .54], [.19, .62],
      [.11, .76], [.077, h - .38], [.145, h - .32], [.14, h - .21]], 10);
    G.set('#edede3', .36, 0, -.51).lathe([[.121, h - .23], [.216, h - .05],
      [.213, h + .07], [.157, h + .19], [.109, h + .22]], 10);
    G.set(IRON, .58, .35).lathe([[.113, h + .21], [.145, h + .24], [.058, h + .29], [.021, h + .42]], 9);
    if (!i) {
      G.cyl(0, h + 1.93, 0, .068, 3.36, 9).cyl(0, h + 3.74, 0, .131, 1.14, 9);
      G.box(.84, 4.1, 0, 1.68, .259, .045).box(0, 4.11, -.8, .045, .26, 1.6);
      G.box(0, 3.25, -.126, .91, .91, .038);
      // Rectangular steel litter bin between the base and the crosswalk.
      G.set('#252623', .72, .32).box(-.31, .528, -.75, .91, 1.06, .69)
        .set('#161918', .54, .2).box(-.31, 1.02, -.75, .94, .12, .73)
        .set('#090c0b').box(-.31, 1.087, -.75, .61, .018, .28);
    }
    G.pop();
  }
  const random = rng(419);
  for (const [x, z] of urns) {
    G.push(x, grade(W, x, z), z).set('#c1b8a1', .88);
    G.lathe([[.43, -.05], [.44, .083], [.57, .167], [.61, .29], [.62, .59],
      [.635, .63], [.55, .64], [.49, .56]], 15);
    G.set('#44362b').cyl(0, .558, 0, .527, .03, 12);
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4, r = .51 * Math.sqrt(i / 23);
      G.set(i % 7 === 2 ? '#bb5e34' : random() < .5 ? '#537134' : '#455834', .88)
        .sph(r * Math.cos(a), .7, r * Math.sin(a), .121, 5, 4, 1.13 + (1.6 + random() * 2.5) * (1 - 1.91 * r));
    }
    G.pop();
  }
}

function marketSigns(W, place) {
  const [x, z] = MARKET, base = grade(W, x, z);
  const plate = (name, suffix, block) => paintSign(790, 128, '#12534b', p => {
    p.strokeStyle = p.fillStyle = '#e4efed'; p.lineWidth = 6; p.strokeRect(5, 5, 780, 118);
    p.font = 'bold 96px Arial, sans-serif'; p.fillText(name, 186, 68, 321);
    p.font = 'bold 47px Arial, sans-serif'; p.fillText(suffix + '  SW', 474, 39);
    p.fillText(block, 474, 94);
    p.fillStyle = '#de9229'; p.beginPath(); p.arc(678, 49, 19, 0, 2 * Math.PI); p.fill();
    for (let i = 0; i < 3; i++) {
      p.lineWidth = 8; p.strokeStyle = ['#1c7b46', '#347b96', '#326393'][i];
      p.beginPath(); p.moveTo(615, 61 + i * 16);
      p.bezierCurveTo(668, 53 + i * 16, 652, 81 + i * 16, 746, 50 + i * 16); p.stroke();
    }
  }, .06);
  const entry = paintSign(368, 368, '#e1e1e2', p => {
    p.fillStyle = '#a71912'; p.beginPath(); p.arc(184, 184, 176, 0, 2 * Math.PI); p.fill();
    p.fillStyle = '#f7f4f2'; p.fillRect(27, 157, 314, 54);
    p.font = 'bold 58px Arial, sans-serif'; p.fillText('DO  NOT', 184, 107, 245);
    p.fillText('ENTER', 184, 259, 245);
  }, .07);
  place('clinch_avenue_sw', plate('Clinch', 'AVE', '400'), 1.56, .26, x + .9, base + 4.1, z, Math.PI, .029);
  place('market_street_sw', plate('Market', 'ST', '600'), 1.48, .26, x, base + 4.11, z - .86, -Math.PI / 2, .029);
  place('market_do_not_enter', entry, .91, .91, x, base + 3.25, z, Math.PI, .152);
}

function signs(mesh, W) {
  function place(name, material, w, h, x, y, z, a, d) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
    m.name = name; m.receiveShadow = true;
    m.position.set(x + Math.sin(a) * d, y, z + Math.cos(a) * d);
    m.rotation.y = a;
    mesh.add(m);
  }
  signalPlates(W, place);
  marketSigns(W, place);
  const name = paintSign(1024, 112, STONE, p => {
    p.fillStyle = '#524837'; p.font = 'bold 41px serif';
    const title = 'EAST TENNESSEE HISTORY CENTER';
    for (let i = 0; i < title.length; i++) p.fillText(title[i], 512 + (i - 14) * 32.5, 57, 32);
  }, 0);
  for (const { x, z, yaw } of ENTRIES.slice(1)) {
    place(x === EAST ? 'gay_street_frieze' : 'clinch_avenue_frieze', name, x === EAST ? 9.14 : 9.83,
      1, x, 47.72, z, yaw, .052);
  }
  const archName = paintSign(704, 112, '#4f3428', p => {
    p.fillStyle = '#e2c787'; p.font = 'bold 38px serif';
    p.fillText('EAST TENNESSEE HISTORY CENTER', 352, 56, 674);
  }, 0);
  for (const { x, z, yaw } of ENTRIES.slice(1)) {
    place(x === EAST ? 'gay_street_arch' : 'clinch_avenue_arch', archName, 2.52, .4, x, 39.78, z, yaw, -.57);
  }
  const plaque = paintSign(512, 184, '#43392f', p => {
    p.fillStyle = '#dab575'; p.font = 'bold 50px serif';
    p.fillText('EAST TENNESSEE', 256, 59, 482); p.fillText('HISTORY CENTER', 256, 126, 482);
  }, 0);
  place('clinch_history_center_plaque', plaque, 1.57, .56, 10.82, 36.99, -.63, Math.PI, 0);
  const address = paintSign(192, 96, STONE, p => {
    p.fillStyle = '#4a3f32'; p.font = 'bold 55px serif'; p.fillText('601', 96, 49);
  }, 0);
  place('601_south_gay', address, .69, .36, EAST, 38.32, GAY - 1.97, Math.PI / 2, .052);
  const label = paintSign(448, 96, '#39383a', p => {
    p.fillStyle = '#e8d6b4'; p.font = 'bold 40px sans-serif'; p.fillText('BURN MEMORIAL', 224, 48, 432);
  }, 0);
  place('burn_memorial', label, .88, .19, BURN[0], grade(W, ...BURN) + .682, BURN[1], -2.32, 1.11);
  const [u, v] = POLE, base = grade(W, u, v);
  const street = paintSign(512, 144, '#84432c', p => {
    p.strokeStyle = '#f3ebe3'; p.lineWidth = 5; p.strokeRect(4, 4, 504, 136);
    p.fillStyle = '#fff7ee'; p.font = 'bold 18px sans-serif'; p.fillText('HONORARY', 256, 20);
    p.font = 'bold 47px sans-serif';
    p.fillText('Woman Suffrage', 256, 59, 470); p.fillText('Centennial Plaza', 256, 111, 470);
  }, 0);
  place('woman_suffrage_centennial_plaza', street, 1.37, .38, u, base + 4.67, v - .64, -Math.PI / 2, .067);
  const flag = paintSign(256, 448, '#28334c', p => {
    p.fillStyle = '#b2883a'; p.fillRect(0, 0, 42, 448);
    p.save(); p.translate(150, 224); p.rotate(-Math.PI / 2);
    p.fillStyle = '#f8efe1'; p.font = 'bold 62px serif'; p.fillText('DISCOVER', 0, -23, 405);
    p.font = '36px serif'; p.fillText('YOUR STORY', 0, 33, 400); p.restore();
  }, 0);
  place('history_center_banner', flag, 1.23, 2, u, base + 7.35, v, -2.25, .16);
}

export function historyCenterWalk(W) {
  const decks = [], fences = [];
  function fence(a, b, h = 3) {
    const [x, , z] = point(a[0], 0, a[1]), [u, , v] = point(b[0], 0, b[1]);
    fences.push([x, z, u, v, 35, h]);
  }
  for (const e of ENTRIES) {
    const xy = (s, t) => runPoint(e, s, t);
    const at = (v, h) => { const [x, z] = xy(0, v); return point(x, h, z); };
    const foot = grade(W, ...xy(0, e.toe)) + .046;
    const rear = e.back < 0 ? e.back : .28;
    decks.push([...at(rear, e.y), ...at(e.edge, e.y), e.w],
      [...at(e.edge, e.y), ...at(e.toe, foot), e.w]);
    fence(xy(0, e.edge - .34), xy(0, e.toe + .14), 2.4);
    fence(xy(-e.w / 2, rear), xy(e.w / 2, rear));
    if (e.back < 0) for (const d of [-1, 1]) {
      for (const x of [1.99, 3.56]) fence(xy(x * d, e.back), xy(x * d, .02));
      fence(xy(1.48 * d, 0), xy(2.51 * d, 0));
    }
  }
  for (const [x, z, w] of [[...BURN, 1.58], [...BOARD, 1.03]]) {
    for (let j = 0; j < 4; j++) {
      const edge = k => [x + Math.cos(.74 + k * Math.PI / 2) * w * .71, z + Math.sin(.74 + k * Math.PI / 2) * w * .71];
      fence(edge(j), edge(j + 1));
    }
  }
  fence([9.83, -.29], [11.81, -.29]);
  for (const [x, z] of urns) fence([x - .56, z], [x + .56, z], .72);
  fence([MARKET[0] - .76, MARKET[1] - .75], [MARKET[0] + .14, MARKET[1] - .75], 1.1);
  for (const [x, z] of [...FLAGS, POLE, SIGNAL, ...posts]) fence([x - .08, z], [x + .08, z], 9.8);
  return [decks, fences];
}

export function historyCenter(W, add) {
  const G = new Geo();
  customs(G);
  olderElevations(G);
  addition(G);
  pavilion(G);
  for (const e of ENTRIES) stair(G, W, e);
  for (const [x, z] of FLAGS) flag(G, W, x, z, x === FLAGS[1][0]);
  memorial(G, W);
  marketCorner(G, W);
  gaySignal(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'east_tennessee_history_center'; mesh.material = lit();
  mesh.userData.solidWalls = [
    [1.13, 1.8, 1.13, 36.08, 32.4, TOP], [1.13, 1.8, 21.08, 1.8, 32.4, TOP],
    [1.13, 36.08, 21.08, 36.08, 32.4, TOP], [37.69, 2.58, 37.69, 35.3, 32.4, TOP],
    [48.94, -.57, 71.09, -.57, 32, 51.61], [37.69, 24.27, EAST, 24.27, 32.4, 51.61],
    [EAST, 11.26, EAST, 24.27, 32, 55.18]
  ];
  signs(mesh, W);
}
