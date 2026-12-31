// Roofs and fronts the footprints leave out, measured from photographs: the old L&N Station and the old City Hall on Summit Hill.
import * as T from 'three';
import { coveredDrive } from './hiltonDrive.js';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { ballCourts } from './ballCourts.js';
import { candyOutline, candyFront } from './candy.js';
import { paintSign, signArrow } from './signs.js';
const CREAM = '#d9ccb0', WHT = '#dcd8cc', TILE = '#84493a', TIN = '#7a3833', GLASS = '#1c2124';
// a hipped roof over a turned rectangle: center, half length, half width, turn, eave height, rise
function hip(G, x, y, z, a, b, ry, rise, col, pat = 8, trim = WHT) {
  const c = Math.cos(ry), s = Math.sin(ry), V = (u, v, h) => [x + u * c + v * s, y + h, z - u * s + v * c], r = Math.max(a - b, .01); G.set(col, .82, 0, 0, pat);
  const A = V(-a, -b, 0), B = V(a, -b, 0), C = V(a, b, 0), D = V(-a, b, 0), E = V(-r, 0, rise), F = V(r, 0, rise); G.quad(D, C, F, E).quad(B, A, E, F).tri(C, B, F).tri(A, D, E); G.set(trim, .8, 0, 0, 15).push(x, y, z, 0, ry).box(0, -.18, 0, a * 2 - .1, .36, b * 2 - .1).pop();
}
// L&N Station. Local u runs east along the forecourt and v south toward the
// park. The survey separates the tall tiled roofs, two office wings and the
// lower, pitched roofs over the glazed galleries.
const stationTurn = .334;
const stationAt = (u, v) => [-350 + u * Math.cos(stationTurn) + v * Math.sin(stationTurn), -210.4 - u * Math.sin(stationTurn) + v * Math.cos(stationTurn)];
function stationRails(W, segment) {
  // The court is below the sidewalk. Stone posts carry the ornamental railing.
  for (const ornate of [true, false]) {
    let prev;
    for (let i = 0; i <= (ornate ? 7 : 9); i++) {
      const u = ornate ? 3.25 - i * 4.12 : 11, v = ornate ? -23.28 + .412 * u : -18.5 + i * 2.55;
      const ground = W.groundAt(...stationAt(u, v)), y = ornate ? 26.37 + .044 * u : ground + .14;
      const p = [u, y, v, ground];
      if (prev) segment(prev, p, ornate, i === 1);
      prev = p;
    }
  }
}
export function stationWalk(W) {
  const fence = [];
  stationRails(W, ([u, y, v, g], [x, h, z, k], ornate) => {
    const base = ornate ? 23.3 : Math.min(g, k);
    fence.push([...stationAt(u, v), ...stationAt(x, z), base, Math.max(y, h) + 1.05 - base]);
  });
  return fence;
}

// L&N office roofs, in the station frame. The survey resolves groups of
// cabinets on both pitches. Their individual footprints follow the aerials.
export function stationRoofUnits(G) {
  for (const [u, v, w, d, top] of [
    [-24.47, .6, 1.02, 1.12, 37.27], [-24.47, 4.4, 1.02, 1.12, 37.05], [-22.13, 2.68, 1.42, 1.25, 37.15],
    [-19.02, -2.18, .79, .84, 36.77],
    [-17.55, -2.78, 1.72, 1.75, 37.05], [-15.68, .61, .88, 1.06, 36.77], [-12.12, -3.43, 1.08, 1.15, 37.14],
    [-9.47, -2.77, 1.6, 1.72, 36.91], [-12.04, .17, 1.12, 1.2, 37.07], [-10, .86, .88, .98, 36.73],
    [-11.64, 3.16, 1.12, 1.18, 37.02], [-13.34, 4.3, 1.6, 1.78, 36.61],
    [-7.08, -1.31, 1.07, 1.08, 37.29], [-7.08, .53, 1.07, 1.08, 37.14], [-7.12, 2, 1.07, 1.08, 37.14],
    [-7.23, 3.47, 1.07, 1.08, 37.1], [-7.46, 5.25, 1.07, 1.08, 36.97],

    [1.04, 8.78, 1.23, 1.09, 37.05], [3.25, 8.7, 1.23, 1.09, 37.15], [4.34, 10.28, .78, .84, 36.76],
    [6.25, 11.68, 1.42, 1.61, 37.03], [2.77, 12.21, 1.22, 1.21, 37.03], [3.09, 13.85, 1.08, 1.08, 37],
    [.9, 13.12, 1.18, 1.26, 36.74], [1.78, 15.14, 1.12, 1.12, 37], [1.74, 16.72, 1.65, 1.38, 36.68],
    [4.78, 13.57, .88, .94, 36.78], [3.13, 21.78, 1.36, 1.24, 36.61], [5.52, 21.35, 1.16, 1.05, 36.91],
    [4.32, 23.69, 1.27, 1.34, 37.33], [6.12, 23.78, 1.21, 1.27, 37.43], [6.14, 25.94, 1.56, 1.42, 36.94],
    [4.47, 30.09, 1.07, 1.04, 37.17], [3.15, 31.19, 1.14, 1.1, 37.14], [2.37, 29.92, 1.01, .88, 36.8],
    [1.95, 32.75, 1.44, 1.16, 36.64],
    // The three much lower covers are distinct on both flights.
    [3.45, 16.61, .68, .69, 36.59], [3.75, 28.18, .68, .69, 36.44], [3.67, 34.32, .68, .69, 36.59],
  ]) G.roofUnit(() => {
    // Level lids over vertical skirts. Each foot enters its sloped slab
    // by 25 mm so the uphill corners never show through the underside.
    const base = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => {
      const x = u + a * w / 2, z = v + b * d / 2;
      const y = u < 0 ? 36.09 + .07 / Math.cos(.05) - Math.tan(.05) * (z - 1.17)
        : 36.11 + .07 / Math.cos(.074) + Math.tan(.074) * (x - 3.29);
      return [x, y - .025, z];
    });
    const rim = base.map(([x, , z]) => [x, top - .06, z]);
    G.set('#969b9a', .74, .25).quad(base[3], base[2], base[1], base[0]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      G.quad(base[i], base[j], rim[j], rim[i]);
    }
    G.set('#d3d2c7', .68, .17).box(u, top - .04, v, w + .045, .08, d + .045);
  });
}

function station(W, add) {
  const G = new Geo(), brick = ['#8b473d', .91, 0, 0, 16], stone = ['#e5d9bf', .85, 0, 0, 15];
  const slate = ['#44484c', .76, .16], tile = ['#81382c', .87, 0, 0, 8], dark = '#343532';
  G.push(-350, 0, -210.4, 0, stationTurn);
  const block = (u0, u1, v0, v1, top) => G.set(...brick).box((u0 + u1) / 2, (15 + top) / 2, (v0 + v1) / 2, u1 - u0, top - 15, v1 - v0);
  // Facing out along -z in each wall's frame.
  function window(x, y, w, h, panes = 2, door = false) {
    if (door) G.push(0, 0, -.26);
    G.set(dark, .7).box(x, y, -.036, w + .14, h + .14, .09);
    G.set(door ? '#253935' : '#566266', .22, .3, .035).box(x, y, -.089, w, h, .03);
    const tint = door ? '#42524c' : WHT;
    G.set(tint, .7);
    for (let i = 0; i <= panes; i++) G.box(x + (i / panes - .5) * w, y, -.12, .078, h, .08);
    for (const k of [-.5, .5]) G.box(x, y + k * h, -.126, w + .085, .095, .08);
    if (h > 1.55) G.set(door ? tint : dark, .6).box(x, y + (door ? -.17 : .02) * h, -.14, w, .058, .065);
    if (h > 3.2) G.set(WHT, .75).box(x, y + h / 2 - .77, -.14, w, .115, .09);
    if (door) {
      G.set('#31463f', .72).box(x, y - h / 2 + .35, -.11, w, .69, .09).box(x, y, .13, w + .17, h + .18, .27);
      for (const s of [-1, 1]) G.set('#ae8e55', .45, .7).box(x + s * .12, y - .92, -.19, .048, .31, .08);
      G.pop();
    } else G.set(...stone).box(x, y - h / 2 - .11, -.12, w + .33, .14, .31);
  }
  // Carved pale stone surrounds, with a raised center over the paired lights.
  function surround(x, y, w, h) {
    for (const s of [-1, 1]) G.set(...stone).box(x + s * (w / 2 + .13), y, -.105, .19, h + .2, .29);
    G.box(x, y + h / 2 + .18, -.15, w + .62, .23, .38).box(x, y + h / 2 + .42, -.17, .34, .37, .34);
    for (const s of [-1, 1]) G.bar([x, y + h / 2 + .48, -.2], [x + s * w * .51, y + h / 2 + .28, -.2], .082);
  }
  const band = (width, y, h, d) => G.set(...stone).box(0, y, -.04, width + d, h, d);
  function courses(w) {
    band(w, 23.92, .98, .21); band(w, 24.46, .12, .37);
    band(w, 29.82, .42, .32); band(w, 30.09, .15, .55); band(w, 30.68, .11, .25); band(w, 34.68, .135, .24);
  }
  function quoins(r) {
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
      const w = i % 2 ? .39 : .68;
      G.set(...stone).box(s * (r - w / 2 + .06), 30.38 + i * .382, -.05, w, .36, .14);
    }
  }
  function gable() {
    G.set(...brick).box(0, 37.44, .5, 5.94, 5.38, 1.08);
    for (const s of [-1, 1]) {
      G.set(...tile).quad([3.03 * s, 37.1, 0], [0, 43.16, 0], [0, 43.16, 5], [3.03 * s, 37.1, 5]);
      for (let k = 0; k < 6; k++) G.set(...stone).box(2.91 * s, 37.16 + k * .47, -.07, k % 2 ? .34 : .55, .457, .18);
    }
    const edge = [[3.55, 37.04], [3.12, 37.72], [2.89, 39.08], [2.55, 39.25], [2.55, 39.76], [2.1, 39.76], [2.1, 40.5], [1.61, 40.7], [1.61, 41.33], [.99, 41.98], [.8, 42.75], [.55, 42.95], [.38, 43.78], [0, 44.29]];
    for (const s of [-1, 1]) for (let k = 1; k < edge.length; k++) {
      const [a, y] = edge[k - 1], [b, h] = edge[k];
      G.set('#b9ac97', .84).bar([s * a, y, -.21], [s * b, h, -.21], .145, 5);
      if (h === y) continue;
      const p = [s * a, y, -.14], q = [s * b, h, -.14];
      G.set(...(h <= 39.76 ? brick : stone)).tri([0, y, -.14], p, q);
      if (b) G.tri([0, y, -.14], q, [0, h, -.14]);
      G.set(...stone).quad(p, q, [s * b, h, .16], [s * a, y, .16]);
    }
    G.set('#b7a991', .87).tor(0, 41.95, -.26, .5, .11, 4, 12, 0).box(0, 40.12, -.24, 4.66, .21, .28);
    G.push(0, 0, -.16); window(0, 36.44, 2.04, 2.91); surround(0, 36.44, 2.04, 2.91); G.pop();
  }

  // Northeast pavilion. A stepped gable faces each street. Both are in front of
  // the same pyramidal roof. The ridge at the opposite end is over 12 m long.
  const U = 1.66, V = .34, r = 7.1;
  block(U - r, U + r, V - r, V + r, 36.85);
  hip(G, U, 37, V, 7.21, 7.21, 0, 9.68, tile[0]);
  G.set(...stone).box(U, 36.89, V + 7.28, 15.2, .18, .68).box(U - 7.28, 36.89, V, .68, .18, 14.29);
  G.set('#b8b5ab', .46, .55).cyl(U, 46.88, V, .65, 1.99, 8, .21).sph(U, 47.99, V, .29, 8, 5).cyl(U, 48.46, V, .17, 1.04, 7, .2);
  G.set(...brick).box(3.83, 40.07, 7.33, .92, 6.89, .96);
  G.set('#705045', .86).box(3.83, 43.58, 7.33, 1.04, .2, 1.05);
  for (let face = 0; face < 2; face++) {
    G.push(U, 0, V, 0, -face * Math.PI / 2).push(0, 0, -r);
    courses(2 * r); quoins(r);
    for (let k = -1; k <= 1; k++) {
      const x = 4.47 * k, door = face ? !k : k !== 1;
      window(x, door ? 25.92 : 26.56, 2.12, door ? 4.28 : 3.38, 2, door);
      G.set(...stone).box(x, 28.95, -.14, .35, .98, .27).box(x, 29.45, -.17, .53, .27, .36);
      window(x, 32.26, 2.04, 2.96); surround(x, 32.26, 2.04, 2.96);
    }
    for (const s of [-1, 1]) {
      // The projecting cornice stops at the dormer jambs.
      G.set(...stone).box(s * 5.35, 36.9, -.23, 4.51, .18, .58);
      window(s * 4.86, 35.54, 1.98, .83);
      for (const x of [3.57, 6.15, 6.83]) {
        G.set(...stone).bar([s * x, 35.16, -.15], [s * x, 36.55, -.49], .13, 5, 1.42);
        G.box(s * x, 36.52, -.3, .37, .22, .72);
      }
    }
    gable(); G.pop().pop();
  }
  // Low hip with a long ridge, and a single broad four-light opening on each floor.
  block(-35.54, -25.34, -8.15, 13.31, 36.12);
  hip(G, -30.44, 36.19, 2.58, 11.62, 5.36, Math.PI / 2, 5.21, tile[0]);
  G.set(...brick).box(-34.43, 38.09, -3, .76, 4, .77);
  G.push(-30.44, 0, -8.15);
  courses(10.2); quoins(5.1); window(0, 25.97, 4.38, 4.37, 4, true); surround(0, 25.97, 4.38, 4.37);
  window(0, 32.24, 4.64, 2.93, 4); surround(0, 32.24, 4.64, 2.93); window(0, 35.39, 4.13, .76, 4); G.pop();

  // Main entrance and the returning wall on Henley Street.
  function offices(w, n, entry) {
    courses(w); band(w, 33.01, .15, .21); band(w, 35.92, .16, .42);
    band(w, 36.36, .72, .21); band(w, 36.77, .11, .34);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * w / n;
      if (!entry) window(x, 26.54, 1.14, 3.36, 1);
      else if (i !== 2) window(x, 26.54, 1.91, 3.36);
      const count = entry ? 2 : 1;
      for (let j = 0; j < count; j++) window(x + (j - (count - 1) / 2) * 1.07, 32.1, .85, 2.74, 1);
      G.set(...stone).box(x, 36.51, -.16, .68, .75, .23).box(x, 36.94, -.16, .82, .15, .32);
    }
    if (!entry) return;
    window(0, 25.94, 2.04, 4.38, 2, true);
    G.push(0, 0, -.22); surround(0, 26.32, 2.23, 5.52); G.pop();
    for (const s of [-1, 1]) {
      G.set(...stone).box(1.29 * s, 26.68, -.16, .36, 5.98, .51);
      G.set('#3b3330', .5, .32).box(1.31 * s, 25.93, -.5, .21, .52, .25);
      G.set('#e8c883', .44, .1, .42).box(1.31 * s, 25.94, -.61, .14, .36, .08);
    }
    G.set(...stone).box(0, 29.89, -.42, 3.16, .42, 1.01).box(0, 30.91, -.84, 3.03, .14, .23);
    for (let i = -2; i <= 2; i++) G.cyl(i * .66, 30.47, -.84, Math.abs(i) === 2 ? .21 : .074, .87, 6);
  }
  block(-25.34, -5.44, -5.96, 8.3, 35.71);
  block(-5.44, -1.52, 7.44, 8.3, 35.71);
  block(-1.52, 8.19, 7.44, 21.24, 35.71);
  block(-1.52, 8.85, 21.24, 38.8, 35.71);
  G.push(-15.39, 0, -5.96); offices(19.9, 5, true); G.pop();
  G.push(8.19, 0, 14.34, 0, -Math.PI / 2); offices(13.8, 5, false); G.pop();
  G.push(8.85, 0, 30.02, 0, -Math.PI / 2); offices(17.56, 6, false); G.pop();
  G.set(...slate).box(10.5, 27.61, 29.98, 3.43, .17, 17.7, 0, 0, -.27);
  for (let i = 0; i <= 6; i++) G.set(dark, .62, .3).bar([8.8, 25.65, 21.35 + 2.88 * i], [12.1, 27.12, 21.35 + 2.88 * i], .061);
  G.set(...slate).box(-15.39, 36.09, 1.17, 19.86, .14, 14.28, .05).box(3.29, 36.11, 23.16, 9.5, .14, 31.2, 0, 0, .074);
  G.set(...brick).box(-15.39, 36.04, -5.84, 19.86, .69, .21).box(8.08, 36.04, 14.34, .19, .68, 13.8)
    .box(8.44, 36.04, 30.02, .78, .68, 17.56);
  stationRoofUnits(G);

  // The park elevation is a story lower. A two-level veranda wraps around the corner.
  const back = (u, v, turn, w, n, full = true) => {
    G.push(u, 0, v, 0, turn);
    if (full) {
      courses(w); band(w, 35.88, .22, .37);
      for (let i = 0; i < n; i++) window((i - (n - 1) / 2) * w / n, 32.1, 1.65, 2.8);
    } else {
      band(w, 29.85, .38, .45);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * w / n;
        window(x, 20.12, 1.58, 3.87); window(x, 26.43, 1.69, 3.44);
      }
    }
    G.pop();
  };
  back(-13.43, 8.3, Math.PI, 23.82, 7); back(-1.52, 23.55, Math.PI / 2, 30.5, 9);
  back(3.67, 38.8, Math.PI, 10.38, 3); back(3.67, 38.8, Math.PI, 10.38, 3, false);
  back(-30.44, 13.31, Math.PI, 10.2, 3); back(-30.44, 13.31, Math.PI, 10.2, 3, false);
  back(-35.54, 2.58, Math.PI / 2, 21.46, 5); back(-35.54, 2.58, Math.PI / 2, 21.46, 5, false);
  const glass = (u, v, turn, w, y, h) => {
    G.push(u, 0, v, 0, turn);
    G.set(GLASS, .16, .27, .03).box(0, y, 0, w, h, .17);
    for (const t of [y - h / 2, y + h / 2 - .9, y + h / 2]) G.set(WHT, .72).box(0, t, -.05, w, .13, .21);
    const n = Math.round(w / 1.14);
    for (let i = 0; i <= n; i++) G.box((i / n - .5) * w, y, -.06, i % 4 ? .08 : .21, h, .22);
    G.pop();
  };
  block(-35.36, -9.95, 13.31, 15.8, 23.26); block(-9.95, -1.52, 8.31, 38.77, 23.27);
  block(-25.34, -9.96, 8.3, 13.31, 23.27);
  glass(-22.65, 15.83, Math.PI, 25.4, 20.13, 5.96);
  glass(-9.98, 27.26, Math.PI / 2, 22.96, 20.13, 5.96);
  glass(-5.75, 38.8, Math.PI, 8.46, 20.13, 5.96);
  glass(-17.65, 15.81, Math.PI, 15.4, 25.9, 5.05);
  glass(-9.97, 27.3, Math.PI / 2, 23, 25.9, 5.05);
  glass(-5.74, 38.82, Math.PI, 8.45, 25.9, 5.05);
  G.set(...slate).box(-17.64, 29.05, 12.32, 15.4, .2, 8.55, .175)
    .box(-5.74, 29.17, 23.6, 8.66, .19, 31.6, 0, 0, .193)
    .box(-27.31, 22.61, 21.45, 22.5, .21, 4.51, .14)
    .box(-27.31, 28.33, 16.4, 22.5, .21, 6.36, .177);
  hip(G, -6.12, 30.23, 29.3, 3.74, 3.7, 0, 3.16, tile[0]);
  G.set(...stone).box(-6.12, 29.14, 29.3, 6.72, 2, 6.8);
  for (const side of [0, 1]) {
    G.push(side ? -34.91 : -27.27, 0, side ? 3.87 : 15.98, 0, -side * Math.PI / 2);
    const w = side ? 22.66 : 21.88;
    G.set(...stone).box(side ? 0 : -.1, 23.4, 1.36, side ? w : w + .2, .35, 4.28)
      .box(0, side ? 28.2 : 27.78, 3.37, w, .29, .38);
    if (side) G.set(...slate).box(-.94, 28.55, 2.05, w - 1.88, .21, 3.67, .172);
    for (let i = 0; i <= 6; i++) {
      const x = (i / 6 - .5) * w;
      G.set('#813d35', .59, .4).cyl(x, 21.94, 3.3, .103, side ? 12.48 : 11.68, 6);
      for (const y of [22.89, side ? 27.86 : 27.48]) G.set(...stone).cyl(x, y, 3.3, .12, .48, 7, 2.3);
      G.box(x, 24.17, 3.29, .15, 1.18, .15);
    }
    G.box(0, 24.78, 3.3, w, .095, .11);
    for (let i = 0; i < 45; i++) G.box(((i + .5) / 45 - .5) * w, 24.16, 3.3, .046, 1.18, .046);
    G.pop();
  }
  // Close the return between the last side post and the corner of the front rail.
  G.set(...stone).box(-38.21, 24.78, 17.24, .11, .095, 4.08).box(-38.21, 27.78, 17.24, .38, .29, 4.08);
  for (let i = 1; i < 9; i++) G.box(-38.21, 24.16, 15.2 + i * 4.08 / 9, .046, 1.18, .046);
  // Cast-iron veranda supports also carry the lower platform canopy.
  for (let k = 0; k <= 6; k++) {
    const u = -38.21 + k * 3.65;
    G.set(...stone).cyl(u, 19.25, 23.18, .094, 6.35, 6);
    for (const s of [-1, 1]) G.bar([u, 21.55, 23.18], [u + .7 * s, 22.36, 23.18], .055);
  }
  stationRails(W, (a, b, ornate, start) => {
    const [u, y, v] = a, [x, h, z] = b, l = Math.hypot(x - u, z - v), slope = (h - y) / l;
    G.push(u, y, v, 0, Math.atan2(v - z, x - u));
    const at = (t, dh) => [t, t * slope + dh, 0];
    if (ornate) {
      const base = 23.18 - y;
      G.set(...stone).box(l / 2, base / 2 + (h - y) / 4 - .055, 0, l, -base + (h - y) / 2, .53);
      G.box(l / 2, (h - y) / 2 - .04, 0, l + .04, .32, .66, 0, 0, Math.atan(slope));
      for (const t of start ? [0, l] : [l]) {
        G.push(t, t * slope, 0).set('#afa89d', .85, 0, 0, 15).box(0, .48, 0, .47, 1.18, .55)
          .box(0, 1.09, 0, .65, .18, .65).box(0, .11, 0, .62, .35, .62).sph(0, 1.29, 0, .145, 8, 5).pop();
      }
      G.set('#dcd5c6', .62, .37);
      for (let j = 0; j < 7; j++) {
        const t = .3 + (j + .5) * (l - .6) / 7;
        G.tor(t, t * slope + .57, 0, .249, .024, 4, 10, 0)
          .bar(at(t - .19, .19), at(t + .19, .97), .019, 4).bar(at(t + .19, .19), at(t - .19, .97), .019, 4);
      }
    } else {
      G.set('#a89e8c', .86, 0, 0, 15).box(l / 2, (h - y) / 2 - .26, 0, l, .5, .42, 0, 0, Math.atan(slope));
      G.set('#252e39', .57, .41);
      for (const t of start ? [0, l] : [l]) G.bar(at(t, -.15), at(t, 1.06), .066, 6);
    }
    for (const dh of ornate ? [.19, .97] : [.27, .66, 1.03]) G.bar(at(0, dh), at(l, dh), ornate ? .036 : .063, 6, 1, true);
    G.pop();
  });
  // The blade hangs diagonally off the quoins between the two street faces.
  const yaw = .74, u = 9.69, v = -7.61, w = 2.31, h = 1.18, red = '#c51837';
  G.push(u, 31.85, v, 0, yaw).set(red, .46, .18).box(0, 0, 0, w, h, .28);
  G.set('#793e2b', .55, .4).bar([-1.55, .91, 0], [1.4, .91, 0], .046, 6);
  for (const s of [-1, 1]) G.set('#454342', .47, .56).bar([s * .99, .91, 0], [s * .99, .58, 0], .022, 4)
    .bar([-1.77, 1.41, s * .33], [1.23, .91, 0], .015, 4);
  G.pop().pop();
  const m = add(G, 0, 0, 0);
  m.name = 'l_and_n_station';
  if (typeof document === 'undefined') return;
  const face = paintSign(640, 328, red, p => {
    p.fillStyle = p.strokeStyle = '#fff3d8'; p.lineWidth = 6;
    p.strokeRect(17, 17, 606, 294);
    p.font = 'bold 286px Georgia, serif';
    p.fillText('L', 166, 183, 184); p.fillText('N', 467, 183, 188);
    p.font = 'italic 236px Georgia, serif'; p.fillText('&', 314, 174, 113);
    for (const x of [52, 588]) {
      p.beginPath(); p.moveTo(x - 17, 164); p.lineTo(x + 17, 164); p.stroke();
      for (const y of [146, 182]) { p.beginPath(); p.arc(x, y, 6, 0, Math.PI * 2); p.fill(); }
    }
  }, 1.45);
  const [x, z] = stationAt(u, v), angle = stationTurn + yaw;
  for (const s of [-1, 1]) {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), face);
    sign.position.set(x + s * .149 * Math.sin(angle), 31.85, z + s * .149 * Math.cos(angle));
    sign.rotation.y = angle + (s < 0 ? Math.PI : 0); sign.name = 'l_and_n_sign'; m.add(sign);
  }
  const letters = paintSign(960, 56, brick[0], p => {
    p.fillStyle = '#d6b88f'; p.font = 'bold 43px Georgia, serif';
    [...'LOUISVILLE & NASHVILLE'].forEach((ch, i) => p.fillText(ch, 39 + i * 42, 31));
  }, .03);
  const name = new T.Mesh(new T.PlaneGeometry(8.15, .475), letters);
  const [a, b] = stationAt(-15.39, -6.03);
  name.position.set(a, 34.06, b); name.rotation.y = Math.PI + stationTurn;
  name.name = 'louisville_nashville'; m.add(name);
}
function cityHall(W, add) {
  const G = new Geo(), ry = -.122, y0 = 49;
  hip(G, -228.8, y0 + .3, -293.4, 16.6, 9.6, ry, 4.6, TIN); hip(G, -239.6, y0 + .3, -336.6, 10.6, 9.4, ry + Math.PI / 2, 4.6, TIN);
  // Close the gap above the flat membrane at the inner faces of the hips.
  G.set('#804639', .94, 0, 0, 16)
    .box(-228.8, 48.42, -293.4, 30.8, 1.12, 17.88, 0, ry)
    .box(-239.6, 48.42, -336.6, 16.23, 1.12, 19.81, 0, ry);
  // The east wing has two separate ridges and a lower link to the west.
  G.push(-222.3, 0, -315.5, 0, ry);
  hip(G, 13.28, 52.32, -14.14, 10.16, 6.72, 0, 3.26, TIN);
  hip(G, 34.03, 52.72, -14.14, 10.9, 6.81, 0, 3.78, TIN);
  G.set('#804639', .94, 0, 0, 16).box(13.28, 50.06, -14.14, 19.56, 4.43, 12.58)
    .box(34.03, 50.25, -14.14, 20.9, 4.84, 12.55);
  G.set('#938f85').box(-4.16, 50.2, -10.21, 14.96, 4.66, 4.32);
  G.pop();
  hip(G, -288, 50.2, -333, 11.8, 8.7, ry, 5, TIN);
  // the west block's cupola, chimneys
  G.push(-288, 0, -333, 0, ry); G.set(WHT, .8).box(0, 53.6, 7, 3, 2.6, 3.4).set(GLASS, .15, .3).box(0, 53.8, 8.74, 1.8, 1.4, .1).set(TIN, .82, 0, 0, 8).lathe([[2.5, 54.9], [.05, 56.4]], 4, 0, 0, 7); G.pop();
  // the south wing: pale stone skin, antae, six columns under a pediment, and a broad stair
  G.push(-229.6, 0, -284.7, 0, ry); const g = Math.min(W.groundAt(-230, -278), W.groundAt(-222, -277), W.groundAt(-238, -279)) - .6; G.set('#b9b1a0', .9, 0, 0, 15).box(0, (y0 + g) / 2, .16, 31.4, y0 - g, .34);
  G.set(WHT, .82, 0, 0, 15).box(0, 48, .5, 32.6, 2.2, 1.5).box(0, 36.6, .5, 32.6, .8, 1.2); for (const x of [-15.4, -11.6, 11.6, 15.4]) G.box(x, 42, .7, 1.5, 11, 1); for (const x of [-13.5, -8.6, -4.4, 0, 4.4, 8.6, 13.5]) for (const [y, h] of [[39.2, 3], [44.2, 2.6]]) G.set('#8f8674', .85).box(x, y, .34, 2, h + .5, .2).set(GLASS, .12, .3).box(x, y, .4, 1.5, h, .2);
  G.set(WHT, .82, 0, 0, 15).box(0, 48, 2.6, 21, 2.2, 5.4).box(0, 36.3, 2.8, 21, 1, 5.8); for (let i = 0; i < 6; i++) { const x = -9.4 + i * 3.76; G.set(WHT, .8, 0, 0, 15).cyl(x, 41.8, 4.5, .52, 10, 12, .84).box(x, 46.7, 4.5, 1.4, .4, 1.4).box(x, 37, 4.5, 1.4, .4, 1.4); }
  G.tri([-10.6, 49.1, 5.3], [10.6, 49.1, 5.3], [0, 52, 5.3]).set(TIN, .82, 0, 0, 8).quad([-11, 49, 5.5], [0, 52.2, 5.5], [0, 52.2, -5], [-11, 49, -5]).quad([0, 52.2, 5.5], [11, 49, 5.5], [11, 49, -5], [0, 52.2, -5]);
  const n = 10, st = (36.7 - g) / n; for (let i = 0; i < n; i++) G.set(i & 1 ? '#cfcabd' : '#c5bfb1', .92, 0, 0, 15).box(0, g + (36.7 - g - i * st) / 2, 5.9 + i * .42, 9, 36.7 - g - i * st, .43); for (const x of [-5, 5]) G.set(WHT, .85, 0, 0, 15).box(x, g + (37 - g) / 2, 7.6, 1, 37 - g, 4.2); G.pop();
  add(G, 0, 0, 0).name = 'old_city_hall';
}
// the Candy Factory: balconies up both long sides, the stone doorway on Clinch, two stair heads, a fire wall and a field of condensers
function candy(W, add) {
  const G = new Geo(), top = 43.5, IRON = '#1d1c1b', R = rng(396), SW = candyOutline[0], SE = candyOutline[1], NW = candyOutline[9], NE = candyOutline[8], ry = .416;
  const face = (a, b, f) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); G.push((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, 0, Math.atan2(a[1] - b[1], b[0] - a[0])); f(l); G.pop(); };
  const balcony = (x, y, w) => { const d = 1.35, a = x - w / 2, b = x + w / 2; G.set(IRON, .6, .4).box(x, y - .06, d / 2 + .05, w, .1, d).bar([a, y + 1.05, d], [b, y + 1.05, d], .03, 4).bar([a, y + .1, d], [b, y + .1, d], .02, 3); for (const e of [a, b]) G.bar([e, y + 1.05, 0], [e, y + 1.05, d], .03, 4).bar([e, y - .1, d * .85], [e, y - 1, .05], .035, 3).box(e, y + .5, d, .05, 1.1, .05); const n = Math.round(w / .19); for (let i = 1; i < n; i++) G.bar([a + w * i / n, y + .1, d], [a + w * i / n, y + 1.05, d], .011, 3); for (const e of [a, b]) for (let i = 1; i < 6; i++) G.bar([e, y, d * i / 6], [e, y + 1.05, d * i / 6], .011, 3);
    if (R() < .45) G.set(['#7d4a32', '#3c4a44', '#8c8577'][R() * 3 | 0], .85).cyl(x + (R() - .5) * w * .7, y + .2, d * .7, .2, .4, 7, 1.25).set(R() < .5 ? '#4f6b2e' : '#6c7434', .95).sph(x + (R() - .5) * w * .7, y + .62, d * .7, .3, 6, 4); if (R() < .5) { const c = x + (R() - .5) * w * .5; G.set(['#5b5a55', '#2f3f4a', '#a79f8c'][R() * 3 | 0], .7).box(c, y + .42, .7, .5, .05, .5).box(c, y + .7, .45, .5, .5, .05); for (const q of [-.2, .2]) G.box(c + q, y + .2, .72, .04, .42, .45); } };
  face(NW, SW, L => {
    const s = L / 7;
    for (let k = 0; k < 3; k++) {
      const y = top - 3.05 - 3.81 * k;
      for (const i of [0, 2, 4, 6]) {
        if (R() < .06) continue;
        balcony(-L / 2 + (i + (i === 4 ? 1 : .5)) * s, y, i === 4 ? s + 3 : i === 2 ? 3.6 : 2.9);
      }
    }
    G.set('#23211f', .6, .3);
    for (const i of [1, 3, 4, 6]) {
      const x = -L / 2 + i * s + .35;
      G.bar([x, top - .3, .1], [x, top - 19, .1], .06, 5).box(x, top - 3.4, .12, .26, .3, .2);
    }
  });
  candyFront(G, face);
  face(SW, SE, L => { G.set('#23211f', .6, .3); for (const x of [-9, 9.2]) G.bar([x, top - .3, .1], [x, top - 20.4, .1], .07, 5).box(x, top - 3.5, .13, .3, .34, .22);
    const y = Math.max(W.walkAt(-387.2, 113), 22.2); G.set('#b7ae9b', .88, 0, 0, 15).box(-1.72, y + 1.5, .3, .5, 3, .55).box(1.72, y + 1.5, .3, .5, 3, .55).box(0, y + 3.25, .32, 4.9, .55, .66).box(-1.15, y + 4, .22, .3, 1, .4).box(1.15, y + 4, .22, .3, 1, .4).box(-2.05, y + 4, .22, .4, 1, .42).box(2.05, y + 4, .22, .4, 1, .42).box(0, y + 4, .16, .3, 1, .3).box(0, y + 4.62, .3, 5.1, .28, .64).tri([-2.55, y + 4.76, .6], [2.55, y + 4.76, .6], [0, y + 5.5, .6]).quad([-2.6, y + 4.76, .66], [0, y + 5.56, .66], [0, y + 5.56, 0], [-2.6, y + 4.76, 0]).quad([0, y + 5.56, .66], [2.6, y + 4.76, .66], [2.6, y + 4.76, 0], [0, y + 5.56, 0]);
    G.set('#5c6d72', .15, .3).box(0, y + 1.45, .06, 2.95, 2.9, .1).box(-.65, y + 4, .06, .75, .8, .1).box(.65, y + 4, .06, .75, .8, .1).set('#2b2a28', .5, .3).box(0, y + 1.45, .13, .07, 2.9, .06).box(-.75, y + 1.45, .13, .05, 2.9, .05).box(.75, y + 1.45, .13, .05, 2.9, .05).box(0, y + 2.35, .13, 2.95, .07, .06).set('#a7a092', .92, 0, 0, 15).box(0, y + .03, .9, 4.4, .16, 1.5); });
  G.set('#1f1f1f', .9, 0, 0, 14); { const a = [-408.6, 90.2], b = [-384.8, 80]; face(a, b, l => G.box(0, top - .225, 0, l, 1.85, .35)); } face(NW, NE, l => G.box(0, top - .225, -.2, l, 1.85, .35));
  G.push(-406.6, 42.65, 77.6, 0, ry); G.set('#a08c70', .75, 0, 0, 17).box(.4, 2, 0, 5.6, 4.8, 5.4).set('#7a4a3a', .92, 0, 0, 16).box(-2.9, 1.6, 0, 1.4, 4, 5).set('#2a2826', .7).box(.2, 4.45, 0, 6.6, .16, 5.8).set('#c9c4b8', .6).box(1.9, 1, 2.74, 1, 2.1, .06).pop();
  G.push(-391.4, 42.84, 93, 0, ry); G.set('#7a4034', .92, 0, 0, 16).box(0, 1.7, 0, 4, 4.6, 3.8).set('#2a2826', .7).box(0, 4.05, 0, 4.2, .14, 4).set('#8f8a80', .7).box(1.1, 1.8, 1.93, 1, 1.2, .06).set('#cfcabd', .8).box(-1.2, 2.2, 1.93, .5, 2.4, .05).set('#8b8f90', .4, .5).lathe([[.02, 0], [.3, .08], [.45, .24]], 12, -2.3, 3, 1.6).pop();
  // condensers in rows on sleepers, as the aerial shows them
  for (const [x, z, n, m] of [[-399.5, 76.8, 7, 0], [-398.2, 79.8, 5, 0], [-407.5, 84.4, 3, 1], [-396.8, 89.2, 4, 1], [-393.6, 96.6, 5, 1], [-388.2, 98.4, 5, 1], [-386.6, 103.4, 3, 0], [-393.8, 104.6, 4, 1], [-390.4, 110.2, 5, 0], [-397.4, 111.2, 6, 0]]) {
    G.push(x, top - 1.11, z, 0, ry + (m ? Math.PI / 2 : 0));
    G.set('#4b3a2b', .95).box((n - 1) * .56, .08, 0, n * 1.12, .14, .5);
    for (let i = 0; i < n; i++) {
      if (R() < .1) continue;
      const q = i * 1.12 + (R() - .5) * .14, h = .78 + R() * .26, c = ['#3a3d3e', '#4a4d4c', '#2f3233', '#8b8f8c'][R() * R() * 4 | 0];
      G.roofUnit(() => {
        G.set(c, .6, .3, 0, 17).cyl(q, .15 + h / 2, (R() - .5) * .1, .42, h, 10)
          .set('#1c1d1d', .7, .2).cyl(q, .17 + h, 0, .36, .04, 10);
      });
    }
    G.pop();
  }
  const m = add(G, 0, 0, 0); m.name = 'candy_factory'; m.material = lit();
}
// Old courthouse. The coping on Main is level, but the stone courses
// along Gay descend with the street. Heights include the small clearance
// needed above the gridded ground at the lip of the retaining wall.
const courtPoint = (x, z) => [352 + Math.cos(.416) * x + Math.sin(.416) * z,
  184.8 - Math.sin(.416) * x + Math.cos(.416) * z];
const lantern = [-2.81, -40], courtBench = [13.26, -43.26];
const [lampX, lampZ] = courtPoint(...lantern);
export const COURT_LAMP = [lampX, 39.02, lampZ];
const COURT_GATE = -.21, COURT_LINE = -42.47;
const courtWall = [
  [-20.8, COURT_LINE, -1.84, COURT_LINE, 33.07],
  [1.42, COURT_LINE, 20.3, COURT_LINE, 33.07],
  [20.3, COURT_LINE, 40.43, COURT_LINE, 33.02],
  [-20.8, COURT_LINE, -20.8, -37.5, 33.07],
  [43.36, -39.24, 43.47, -25.63, 32.81, true],
  [43.47, -25.63, 43.55, -15.1, 32.63, true],
  [43.55, -15.1, 43.64, -4.5, 32.38, true],
  [43.64, -4.5, 43.72, 5.2, 32.04, true],
  [43.72, 5.2, 43.79, 13.6, 31.77, true],
  [43.79, 13.6, 43.87, 22.56, 31.34, true]
];
const courtPath = [
  [COURT_GATE, 32.43, -42.99, 2.72], [COURT_GATE, 33.66, -39.59, 2.72],
  [-.32, 34.22, -34, 2.72], [-.5, 34.92, -26.92, 2.72],
  [-.5, 34.94, -26.55, 4.2], [-.5, 36.06, -24.08, 4.2], [-.5, 36.06, -23.6, 4.2]
];
const courtMarkers = [
  [-5.91, -38, 36.04, 'OLD KNOX COUNTY COURTHOUSE'],
  [-14.19, -38, 35.84, 'TREATY OF THE HOLSTON']
];
const cornerArch = [40.98, -39.87, -.701];
const archPoint = (x, z) => [cornerArch[0] + Math.cos(cornerArch[2]) * x + Math.sin(cornerArch[2]) * z,
  cornerArch[1] - Math.sin(cornerArch[2]) * x + Math.cos(cornerArch[2]) * z];
export function courtLawnWalk(W) {
  const decks = [], fences = [];
  const fence = (a, b, h = 2) => {
    const p = courtPoint(...a), q = courtPoint(...b);
    fences.push([...p, ...q, Math.min(W.groundAt(...p), W.groundAt(...q)) - .2, h + .2]);
  };
  for (const [x, z, u, v] of courtWall) fence([x, z], [u, v], 2.8);
  for (let i = 1; i < courtPath.length; i++) {
    const [x, h, z] = courtPath[i - 1], [u, y, v, w] = courtPath[i];
    const p = courtPoint(x, z), q = courtPoint(u, v);
    decks.push([p[0], h, p[1], q[0], y, q[1], w]);
    if (i === 1 || i === 5) fence([x, z], [u, v], 2.35);
  }
  for (const s of [-1, 1]) {
    const x = COURT_GATE + s * 1.63;
    fence([x, -42.79], [x, -39.52], 2.6);
    fence([-.5 + s * 2.36, -26.82], [-.5 + s * 2.36, -23.66]);
    fence([-.5 + s * 4.9, -29.8], [-.5 + s * 4.9, -27.4], 2);
    fence([34.36 + s * 1.31, -24.66], [34.36 + s * 1.31, -22.06], 7);
    fence([33.05, -23.36 + s * 1.31], [35.67, -23.36 + s * 1.31], 7);
    for (const t of [-1, 1]) fence(archPoint(1.32 * s, t * .84), archPoint(1.32 * s, t * 1.25), 4.4);
  }
  const [u, v] = courtBench;
  fence([u - .92, v], [u + .92, v], .89);
  for (const [x, z] of [...courtMarkers, paidParking, lantern]) fence([x - .09, z], [x + .09, z], 3);
  for (const d of [-1, 1]) fence(archPoint(-.04, d * 1.14), archPoint(.04, d * 1.14), 2.7);
  fence([30.76, -37.12], [33.68, -38.08], 3.5);
  return [decks, fences];
}

function lawnWalls(G, r) {
  for (const [x, z, u, v, y, ashlar] of courtWall) {
    const l = Math.hypot(u - x, v - z);
    G.push((x + u) / 2, y, (z + v) / 2, 0, Math.atan2(z - v, u - x));
    if (ashlar) {
      G.set('#60503e', .96, 0, 0, 13).box(0, -.84, 0, l, 1.51, .437);
      for (let j = 0; j < 3; j++) {
        const n = Math.round(l / 1.26) + (j % 2);
        let prev = -l / 2;
        for (let i = 1; i <= n; i++) {
          const next = i === n ? l / 2 : -l / 2 + l * i / n + .46 * (r() - .5);
          G.set(['#75604d', '#695949', '#84705b', '#766853'][r() * 4 | 0], .95, 0, 0, 13)
            .box((prev + next) / 2, -.337 - .466 * j, 0, next - prev - .019, .451, .514 + .042 * r(), 0, (r() - .5) * .017);
          prev = next;
        }
      }
    } else G.set('#8a412d', .92, 0, 0, 16).box(0, -.895, 0, l, 1.61, .42);
    const n = Math.round(l / 1.62);
    for (let i = 0; i < n; i++) G.set(ashlar ? '#73624e' : '#938a7b', .93, 0, 0, 15)
      .box(-l / 2 + l * (i + .5) / n, -.049, 0, l / n - .012, .163, ashlar ? .62 : .55);
    const top = ashlar ? .83 : 1.12;
    G.set('#17191d', .57, .51);
    for (const h of [.18, top - .19]) G.box(0, h, 0, l, .037, .036);
    const count = Math.round(l / .158);
    for (let i = 0; i < count; i++) {
      const t = -l / 2 + l * (i + .5) / count, post = !(i % 13);
      G.bar([t, post ? .017 : .072, 0], [t, top - .1, 0], post ? .028 : .013, post ? 4 : 3, 1, true);
      G.bar([t, top - .1, 0], [t, top + (post ? .06 : .018), 0], post ? .047 : .03, 4, .09, true);
    }
    G.pop();
  }
}

// The pale pavilion is independent of the soldier. Its four openings,
// projecting caps and stepped gable are visible in the long Gay Street view.
function lawnPavilion(G) {
  const color = '#c7bca6', light = '#d7cbb5', Q = Math.PI / 2;
  const stone = (c = color) => G.set(c, .85, 0, 0, 15);
  const [x, z, turn] = cornerArch;
  G.push(x, 0, z, 0, turn);
  stone('#978a77').box(0, 32.11, 0, 3.39, .43, 2.62);
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    G.push(i * 1.286, 0, j * 1.045);
    stone().box(0, 33.27, 0, .686, 2.14, .411);
    stone(light).box(0, 32.4, 0, .786, .23, .507).box(0, 34.249, 0, .731, .062, .463)
      .box(0, 34.32, 0, .785, .081, .512);
    G.pop();
  }
  for (let k = 0; k < 4; k++) {
    const end = !(k % 2), w = end ? 1.63 : 1.25, r = end ? .943 : .839;
    const d = end ? 1.25 : 1.63, t = end ? .41 : .687;
    G.push(0, 0, 0, 0, k * Q);
    // Soffits turn through the thickness of each wall.
    for (let n = 0; n < 16; n++) {
      const p = (i, z, flat) => {
        const a = i * Math.PI / 16;
        return [Math.cos(a) * r, flat ? 35.204 : 34.34 + .61 * Math.sin(a), z];
      };
      stone(n % 3 ? color : '#c3b8a4');
      for (const v of [d, d - t]) G.quad(p(n, v), p(n, v, true), p(n + 1, v, true), p(n + 1, v));
      stone('#bfb29a').quad(p(n, d), p(n + 1, d), p(n + 1, d - t), p(n, d - t));
    }
    if (end) for (const s of [-1, 1]) {
      stone().box(1.286 * s, 34.772, 1.045, .686, .866, .411);
      stone(light).box(1.286 * s, 35.105, 1.045, .735, .072, .467)
        .box(1.286 * s, 35.176, 1.045, .815, .078, .524);
    }
    stone(light).box(0, 35.08, d, .096, .234, .048);
    if (end) {
      const p = (x, h, v = 0) => [x, h, d + v];
      stone(light).tri(p(-w, 36.06), p(w, 36.06), p(0, 36.48));
      for (const s of [-1, 1]) stone(light)
        .bar(p(0, 36.467, .02), p(s * 1.08, 36.193, .02), .059, 4);
      G.set('#493e33', .74, .33).bar(p(0, 32.47, -.11), p(0, 34.95, -.11), .019, 6);
      for (const s of [-1, 1]) G.bar(p(0, 34.67, -.11), p(s * .18, 34.89, -.11), .014, 5);
    }
    G.pop();
  }
  stone().box(0, 35.465, 0, 3.26, .528, 2.5).box(0, 35.918, 0, 3.259, .368, 2.499);
  stone('#a79881').box(0, 35.73, 0, 3.219, .025, 2.482);
  for (const s of [-1, 1]) stone('#968b7b').quad([0, 36.48, -1.25], [s * 1.63, 36.10, -1.25],
    [s * 1.63, 36.10, 1.25], [0, 36.48, 1.25]);
  stone('#b5ab98').box(0, 36.46, 0, .155, .089, 2.57);
  G.pop();
}

function gateSteps(G) {
  const Q = Math.PI / 2, stone = c => G.set(c, .93, 0, 0, 15);
  for (const d of [-1, 1]) {
    const x = COURT_GATE + d * 1.63, z = COURT_LINE;
    stone('#786d61').box(x, 33.19, z, .43, 2.39, .47);
    for (let i = 0; i < 9; i++) G.set(['#918677', '#a69b8c', '#8c8276'][i % 3], .91, 0, 0, 13)
      .box(x, 32.272 + .218 * i, z, .51 + .023 * Math.sin(i), .199, .551 + .028 * Math.cos(i));
    stone('#a9a192').box(x, 34.225, z, .46, .224, .483).box(x, 34.39, z, .56, .125, .56)
      .cyl(x, 34.53, z, .388, .168, 4, .12, 0, Q / 2);
    stone('#968877').box(x, 32.96, -41, .23, 1.41, 2.98);
    stone('#c9beab').box(-.5 + d * 2.32, 35.29, -25.08, .33, 1.63, 3)
      .box(-.5 + d * 2.32, 36.117, -24.83, .43, .14, 2.44);
  }
  for (let i = 1; i < courtPath.length; i++) {
    const [x, h, z] = courtPath[i - 1], [u, y, v, w] = courtPath[i];
    if (i === 1 || i === 5) {
      const n = i === 1 ? 9 : 7, run = (v - z) / n;
      for (let k = 0; k < n; k++) stone(k % 3 ? '#a09785' : '#938677')
        .box(x, h + (y - h) * (k + 1) / n - .32, z + (k + .5) * run, w, .64, run + .015);
      G.set('#292824', .55, .52).bar([x, h, z], [x, h + 1, z], .028, 6)
        .bar([x, h + 1, z], [u, y + 1, v], .029, 6)
        .bar([u, y + 1, v], [u, y, v], .028, 6);
    } else {
      const p = w / 2;
      stone('#a79d8b').quad([x + p, h, z], [x - p, h, z], [u - p, y, v], [u + p, y, v]);
      for (const s of [-1, 1]) stone('#928571').quad([x + s * p, h, z], [x + s * p, h - .8, z],
        [u + s * p, y - .8, v], [u + s * p, y, v]);
    }
  }
}

const paidParking = [-2.35, -46.36, 34.68], entryArrow = [-4.04, COURT_LINE, 33.61];
function markerPosts(G, gy) {
  for (const [x, z, y] of courtMarkers) {
    const base = gy(x, z);
    G.set('#848581', .51, .42).cyl(x, (base + y - .35) / 2, z, .049, y - .35 - base, 7)
      .box(x, y, z, 1.171, .91, .08).cyl(x, y + .542, z, .159, .08, 14, 1, Math.PI / 2);
    G.set('#383c39', .53, .33).box(x, y, z - .012, 1.15, .891, .081)
      .cyl(x, y + .545, z - .034, .132, .056, 14, 1, Math.PI / 2);
  }
  // The street sign is in front of a taller lantern on the lawn.
  G.push(lantern[0], 0, lantern[1]);
  G.set('#36342d', .61, .38).cyl(0, 35.94, 0, .091, 5.69, 9, .72)
    .cyl(0, 33.62, 0, .152, .83, 9, .73).cyl(0, 38.74, 0, .098, .158, 9, 1.55)
    .cyl(0, 39.294, 0, .242, .139, 9, .51).cyl(0, 39.39, 0, .093, .092, 8, .47)
    .sph(0, 39.47, 0, .048, 7, 5);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4;
    G.bar([.125 * Math.cos(a), 38.784, .125 * Math.sin(a)], [.177 * Math.cos(a), 39.25, .177 * Math.sin(a)], .018, 4);
  }
  G.set('#bdb6a3', .32, .09, -.64).cyl(0, COURT_LAMP[1], 0, .111, .47, 9, 1.43);
  G.pop();
  const [x, z, y] = paidParking, base = gy(x, z);
  G.set('#858e8e', .53, .39).box(x, (base + y) / 2 + .074, z, .047, y - base + .41, .055)
    .box(x, y, z - .04, .343, .956, .035).box(x, y - .843, z - .04, .433, .74, .035);
  G.set('#cbccbf').box(entryArrow[0], entryArrow[2], entryArrow[1] - .03, .4, .58, .042);
}

function courtSigns(mesh) {
  const plate = (name, at, w, h, shift, texture) => {
    const [x, z, y] = at, [a, b] = courtPoint(x, z - shift);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), texture);
    m.name = name; m.position.set(a, y, b); m.rotation.y = Math.PI + .416; mesh.add(m);
  };
  for (const [i, info] of courtMarkers.entries()) {
    const mat = paintSign(640, 472, '#aeb0aa', p => {
      p.fillStyle = '#222622'; p.font = 'bold 35px serif';
      if (i === 0) p.fillText('OLD', 320, 43);
      p.fillText(info[3].replace(/^OLD /, ''), 320, i ? 69 : 90, 592);
      // The dates and body copy are too soft to transcribe.
      p.fillStyle = '#4d4f48';
      const r = rng(7 + i);
      for (let k = 0; k < 8; k++) {
        for (let x = 32; x < 560;) {
          const w = 31 + r() * 80;
          p.fillRect(x, 139 + 38 * k, Math.min(w, 606 - x), 13);
          x += w + 12;
        }
      }
    }, 0);
    plate(i ? 'treaty_of_the_holston' : 'old_knox_county_courthouse', info, 1.093, .813, .061, mat);
  }
  const name = paintSign(420, 98, '#99907f', p => {
    p.font = 'bold 63px serif'; p.fillStyle = '#c8bcaa'; p.fillText('SEVIER', 211, 54);
    p.fillStyle = '#494338'; p.fillText('SEVIER', 210, 49);
  }, 0);
  plate('sevier_obelisk', [34.36, -23.36, 35.36], 1.08, .242, .809, name);
  function access(p, x, y, size) {
    p.save();
    p.translate(x, y); p.scale(size, size);
    p.fillStyle = '#204680'; p.fillRect(-.5, -.5, 1, 1);
    p.fillStyle = p.strokeStyle = '#fcfaff'; p.lineWidth = .078;
    p.beginPath(); p.arc(-.123, -.311, .084, 0, 2 * Math.PI); p.fill();
    p.beginPath(); p.arc(-.111, .119, .249, .21, 1.32 * Math.PI); p.stroke();
    p.beginPath(); p.moveTo(-.09, -.24); p.lineTo(-.05, .046); p.lineTo(.183, .046);
    p.lineTo(.29, .28); p.lineTo(.383, .244); p.moveTo(-.074, -.096); p.lineTo(.128, -.096); p.stroke();
    p.restore();
  }
  const reserved = paintSign(206, 576, '#e6e7da', p => {
    p.fillStyle = '#33736b'; p.font = 'bold 27px sans-serif';
    p.fillText('RESERVED', 103, 51, 181); p.fillText('PARKING', 103, 98);
    access(p, 103, 201, 135); signArrow(p, 103, 320, 84, 'right');
    p.fillRect(6, 365, 194, 3); p.fillRect(6, 467, 194, 3);
    p.font = 'bold 65px sans-serif'; p.fillText('2', 49, 522);
    p.font = 'bold 31px sans-serif'; p.fillText('HOUR', 131, 502); p.fillText('LIMIT', 131, 542);
  }, 0);
  plate('reserved_parking', paidParking, .337, .947, .066, reserved);
  const paid = paintSign(220, 376, '#304899', p => {
    p.fillStyle = '#ef9235'; p.fillRect(80, 28, 60, 67); p.fillRect(6, 181, 208, 161);
    p.fillStyle = '#edeee4'; p.font = 'bold 42px sans-serif'; p.fillText('P', 110, 63);
    p.font = 'bold 26px sans-serif'; p.fillText('PAID PARKING', 110, 132, 196);
    p.fillRect(7, 181, 206, 159); p.fillStyle = '#28423e'; p.font = '29px sans-serif';
    p.fillText('ParkMobile', 110, 223);
  }, 0);
  plate('paid_parking_gate', [paidParking[0], paidParking[1], paidParking[2] - .843], .423, .733, .066, paid);
  const way = paintSign(212, 311, '#eceae1', p => {
    access(p, 106, 68, 103); p.fillStyle = '#203b63'; p.font = 'bold 22px sans-serif';
    p.fillText('ENTRANCE TO', 106, 158); p.fillText('OLD COURTHOUSE', 106, 196, 199);
    signArrow(p, 106, 260, 112, 'right');
  }, 0);
  plate('accessible_courthouse_entrance', entryArrow, .391, .572, .059, way);
}

function courtLawn(G, W) {
  const Q = Math.PI / 2, r = rng(19), gy = (x, z) => W.groundAt(...courtPoint(x, z));
  const con = (c = '#b3aa9a') => G.set(c, .93, 0, 0, 15), X0 = -.5;
  lawnWalls(G, r);
  lawnPavilion(G);
  gateSteps(G);
  markerPosts(G, gy);
  // The slatted iron bench faces Main Street, just outside the wall.
  const [u, v] = courtBench;
  G.push(u, gy(u, v), v, 0, Math.PI);
  G.set('#252525', .64, .52);
  for (const x of [-.8, .8]) {
    G.bar([x, -.13, .23], [x, .61, .21], .021, 6)
      .bar([x, -.13, -.24], [x, .46, -.18], .021, 6)
      .bar([x, .62, .21], [x, .66, -.25], .022, 6);
  }
  for (const [y, z] of [[.425, -.18], [.412, .22], [.864, -.35]]) {
    G.bar([-.92, y, z], [.92, y, z], .024, 6);
  }
  for (let i = -16; i <= 16; i++) {
    const x = i * .054;
    G.box(x, .438, .018, .03, .033, .442)
      .bar([x, .438, -.197], [x, .859, -.343], .016, 5);
  }
  G.pop();
  // the door under the tower: a deep round arch of brick, a half-round balcony over it on a white corbel, three lights above
  const F = -23.55; G.set('#0e0c0b', .9).box(X0, 37.45, F, 3.1, 2.8, .08).cyl(X0, 38.85, F, 1.55, .08, 20, 1, Q); G.set('#33211a', .7, 0, 0, 3).box(X0 - .62, 37.3, F - .03, 1.16, 2.5, .06).box(X0 + .62, 37.3, F - .03, 1.16, 2.5, .06).set('#3f2a20', .6).box(X0, 38.62, F - .03, 2.6, .1, .08); G.set('#96432f', .92, 0, 0, 16).tor(X0, 38.85, F - .02, 1.78, .22, 5, 18, 0, 0, 0, Math.PI).tor(X0, 38.85, F, 2.12, .13, 5, 18, 0, 0, 0, Math.PI); for (const s of [-1, 1]) G.set(TRM, .82, 0, 0, 15).box(X0 + s * 2.35, 38.8, F - .06, 1.5, .24, .22).box(X0 + s * 2.35, 36.2, F - .06, 1.6, .26, .24);
  G.push(X0, 0, F + .25); G.set('#ddd8cb', .75, 0, 0, 15).lathe([[.5, 41.05], [.9, 41.3], [1.5, 41.55], [1.75, 41.75], [1.78, 41.95]], 18).set('#9c4630', .92, 0, 0, 16).lathe([[1.78, 41.95], [1.95, 42.1], [1.9, 42.25], [1.72, 42.35], [1.72, 43], [1.9, 43.1], [1.92, 43.26]], 18).set(TRM, .82, 0, 0, 15).lathe([[1.96, 43.24], [1.96, 43.36]], 18).cyl(0, 43.36, 0, 1.957, .08, 18); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + .5) * Math.PI / 9; G.set('#7f3626', .92).box(Math.cos(a) * 1.74, 42.68, Math.sin(a) * 1.74, .34, .44, .06, 0, Q - a); } G.pop();
  for (const x of [-1.25, 0, 1.25]) { G.set(TRM, .8).box(X0 + x, 44.9, F, 1.1, 2.7, .1); G.set(GLASS, .12, .3).box(X0 + x, 44.9, F - .03, .86, 2.45, .1); G.set(TRM, .8).box(X0 + x, 45.05, F - .08, .86, .07, .05); } G.set(TRM, .82, 0, 0, 15).box(X0, 46.4, F - .02, 4.3, .24, .2);
  // blind arches either side, a panel of cut brick under each
  for (const x of [-5.3, 4.6]) { G.set('#96432f', .92, 0, 0, 16).tor(x, 40.9, -22.52, 1.5, .15, 5, 16, 0, 0, 0, Math.PI); G.set('#a34a30', .9, 0, 0, 16).box(x, 37.3, -22.55, 2.6, .7, .12); for (let k = 0; k < 9; k++) G.set('#7a3322', .92).box(x - 1.12 + k * .28, 37.3, -22.62, .07, .56, .05, 0, 0, k % 2 ? .6 : -.6); for (const s of [-1, 1]) { G.set(TRM, .8).box(x + s * .62, 39.4, -22.52, 1.02, 3.1, .12); G.set(GLASS, .12, .3).box(x + s * .62, 39.4, -22.56, .8, 2.85, .12); G.set(TRM, .8).box(x + s * .62, 39.5, -22.63, .8, .07, .05); } G.set('#15110f', .9).box(x, 35.5, -22.5, 1.5, .7, .1).cyl(x, 35.8, -22.5, .75, .1, 12, 1, Q); }
  // two old cannon on stone blocks
  for (const s of [-1, 1]) { const x = X0 + s * 4.9, z = -28.6, y = gy(x, z); G.set('#7d776b', .97, 0, 0, 13).box(x, y + .15, z, 1.9, .7, 2.5).box(x, y + .75, z + .25, 1.1, .7, 1.3).box(x, y + 1.15, z + .55, .8, .5, .7); G.push(x, y + 1.42, z + .3, .26); G.set('#1c1f20', .5, .55, 0, 5); G.push(0, 0, 0, -Q).cyl(0, -1.239, 0, .049, .027, 14).lathe([[.041, -1.25], [.1, -1.2], [.13, -1.08], [.08, -1], [.3, -.95], [.34, -.8], [.33, .1], [.27, .15], [.24, 1.05], [.29, 1.1], [.3, 1.22], [.26, 1.27], [.15, 1.27], [.14, .9]], 14).pop(); G.cyl(0, 0, .1, .1, 1, 8, 1, 0, 0, Q).pop(); }
  // Sevier obelisk
  { const x = 34.36, z = -23.36, y = 33.73, g = (c = '#9a9384') => G.set(c, .9, 0, 0, 15), b = (y0, h, w, w2 = w) => G.cyl(x, y + y0 + h / 2, z, w * .7071, h, 4, w2 / w, 0, Q / 2); g('#b0a797').box(x, y + .05, z, 4.6, .2, 4.6); G.set('#8a8375', .97, 0, 0, 13).box(x, y + .3, z, 2.75, .5, 2.75); g(); b(.55, .1, 2.8, 2.5); b(.65, .6, 1.95); b(1.24, .13, 1.95, 1.65); b(1.35, .6, 1.55, 1.5); b(1.95, .14, 1.62, 1.3); b(2.05, 1.1, 1.18, 1.1); b(3.15, .12, 1.25); b(3.25, .5, 1.1, .92); b(3.72, .12, .98, .8); g('#a59e90'); b(3.84, 4.91, .72, .43); b(8.74, .5, .43, .01); g('#857e70').box(x, y + 2.6, z - .59, .7, .8, .03).box(x, y + 1.65, z - .78, 1, .22, .03); }
  // Uneven stone plinth north of the obelisk. The row of high returns
  // here (rather than at the corner pavilion) is the top of the boulder.
  {
    G.push(32.31, 34.67, -37.52, 0, .32);
    const ring = [[-1.58, -.38, -.47], [-1.17, -.78, -.26], [-.77, -.71, -.05],
      [.39, -.68, 0], [1.18, -.59, -.07], [1.36, .24, -.13], [.49, .71, -.11],
      [-.71, .81, -.17], [-1.39, .33, -.48]];
    const stone = (i, top) => {
      const [a, b, h] = ring[i % ring.length];
      return top ? [a, h, b] : [a * .94, -1.58, b * .94];
    };
    for (let i = 0; i < ring.length; i++) {
      G.set(i % 2 ? '#6c6356' : '#736859', .95, 0, 0, 13)
        .quad(stone(i, true), stone(i + 1, true), stone(i + 1, false), stone(i, false))
        .tri([0, 0, 0], stone(i + 1, true), stone(i, true));
    }
    G.set('#3a342b', .5, .7).box(.21, -.56, -.715, .60, .66, .061);
    G.push(0, -.03, 0, 0, 0, 0, 1.22);
    G.set('#323029', .54, .71, 0, 5);
    for (const s of [-1, 1]) {
      G.bar([s * .143, 0, s * .057], [s * .121, .48, s * .02], .076, 7, 1.19)
        .bar([s * .121, .48, s * .02], [s * .083, .98, 0], .095, 7, 1.15)
        .box(s * .145, .038, s * .06 - .062, .162, .116, .278);
      for (const h of [.14, .21, .28, .35, .42]) G.cyl(s * (.143 - h * .045), h, s * (.058 - h * .08), .088, .046, 7);
    }
    G.cyl(0, .985, 0, .201, .186, 9, 1.04).cyl(0, 1.058, 0, .23, .04, 10)
      .cyl(0, 1.313, 0, .201, .49, 9, 1.14).bar([0, 1.51, 0], [0, 1.742, 0], .086, 6)
      .sph(0, 1.796, -.034, .133, 10, 7, 1.26).cyl(0, 1.903, -.053, .233, .036, 14)
      .cyl(0, 1.96, -.054, .147, .136, 10, .81);
    for (const s of [-1, 1]) {
      const elbow = [s * .324, 1.24, .008], grip = [s * .278, 1.07 - s * .077, -.27];
      G.sph(s * .185, 1.496, 0, .104, 7, 5)
        .bar([s * .208, 1.506, 0], elbow, .098, 7, .81)
        .sph(...elbow, .081, 6, 4).bar(elbow, grip, .081, 7, .77).sph(...grip, .071, 6, 4);
    }
    G.bar([.6, .9, -.27], [-.62, 1.24, -.27], .028, 5)
      .bar([.6, .9, -.27], [.28, .99, -.27], .05, 4)
      .bar([.39, .95, -.27], [.17, .91, -.266], .012, 4)
      .bar([.17, .91, -.266], [-.41, 1.183, -.27], .012, 4);
    G.pop().pop();
  }
  // West side steps and curb wall under the hollies. The switchback
  // across the walk belongs to the City County Building in mainSteps.js.
  { const flight = (x0, y0, n, z, w, run) => { for (let i = 0; i < n; i++) con(i % 4 ? '#a59c8d' : '#b0a797').box(x0 + (i + .5) * run, y0 + .16 * (i + 1) - .35, z, run + .04, .7, w); const a = [x0 - .2, y0 + .05], b = [x0 + n * run + .3, y0 + n * .16]; for (const s of [-1, 1]) { con('#978e80'); G.quad([a[0], a[1] + .12, z + s * (w / 2 + .16)], [b[0], b[1] + .12, z + s * (w / 2 + .16)], [b[0], b[1] - 1, z + s * (w / 2 + .16)], [a[0], a[1] - 1, z + s * (w / 2 + .16)]).quad([a[0], a[1] + .12, z + s * (w / 2)], [b[0], b[1] + .12, z + s * (w / 2)], [b[0], b[1] + .12, z + s * (w / 2 + .16)], [a[0], a[1] + .12, z + s * (w / 2 + .16)]); G.set('#8f9493', .4, .6).bar([a[0], a[1] + .95, z + s * (w / 2 + .05)], [b[0], b[1] + .95, z + s * (w / 2 + .05)], .025, 5).bar([a[0], a[1], z + s * (w / 2 + .05)], [a[0], a[1] + .95, z + s * (w / 2 + .05)], .025, 5).bar([b[0], b[1], z + s * (w / 2 + .05)], [b[0], b[1] + .95, z + s * (w / 2 + .05)], .025, 5); } }; flight(-23.2, 32.7, 10, -26.4, 4, .36); }
  con('#aaa192'); for (const [a, b, y] of [[-37.5, -30, 32.05], [-30, -21, 32.2], [-21, -12.9, 32.42]]) G.box(-37.6, y - .6, (a + b) / 2, .28, 1.2, b - a); G.box(-34.4, 31.55, -37.6, 6.6, 1.1, .28);
}
// the old Knox County courthouse: copper roofs over brick, set out from the LiDAR, and its white clock tower from a photograph. Local axes: x along the building, z toward the river
const COP = '#8da39a', BRK = '#8f4936', TRM = '#ddd8cb';
// flat-sided stack of rings: [half width, height] up the wall, n sides
function prism(G, pts, n, ph = Math.PI / n) { const k = 1 / Math.cos(Math.PI / n), P = (r, y, i) => { const a = ph + i * Math.PI * 2 / n; return [Math.cos(a) * r * k, y, Math.sin(a) * r * k]; }; for (let j = 0; j + 1 < pts.length; j++) for (let i = 0; i < n; i++) { const [r0, y0] = pts[j], [r1, y1] = pts[j + 1]; if (r0 > .01) G.tri(P(r0, y0, i + 1), P(r0, y0, i), P(r1, y1, i)); if (r1 > .01) G.tri(P(r0, y0, i + 1), P(r1, y1, i), P(r1, y1, i + 1)); } }
// ridge roof: half length, half width, eave, rise; brick gables with raking trim at the ends asked for
function ridge(G, x, z, a, b, ry, y, rise, ends = [1, 1]) {
  const A = a + .4, B = b + .5, lo = y - .5 * rise / b, T = y + rise; G.push(x, 0, z, 0, ry); G.set(COP, .72, .1, 0, 19).quad([-A, lo, B], [A, lo, B], [A, T, 0], [-A, T, 0]).quad([A, lo, -B], [-A, lo, -B], [-A, T, 0], [A, T, 0]);
  for (const s of [-1, 1]) G.set(TRM, .82, 0, 0, 15).box(0, lo - .14, s * B, A * 2, .3, .16).box(0, lo - .42, s * (b + .16), a * 2 + .3, .34, .5);
  [-1, 1].forEach((s, i) => { if (!ends[i]) return; G.set(BRK, .92, 0, 0, 16); const p = [[s * a, y - .2, b], [s * a, y - .2, -b], [s * a, T - .1, 0]]; G.tri(...(s > 0 ? p : [p[1], p[0], p[2]])); G.set(TRM, .82, 0, 0, 15).bar([s * A, lo - .1, B], [s * A, T - .1, 0], .2).bar([s * A, lo - .1, -B], [s * A, T - .1, 0], .2); if (b > 4) for (const q of [-1.3, 0, 1.3]) G.set(TRM, .8).box(s * a, y + 1.15, q, .1, 1.75, .92).set(GLASS, .15, .3).box(s * (a + .03), y + 1.15, q, .1, 1.45, .66); }); G.pop();
}
function courthouse(W, add) {
  const G = new Geo(), Q = Math.PI / 2; G.push(352, 0, 184.8, 0, .416); courtLawn(G, W);
  ridge(G, 0, 0, 12.6, 14.6, Q, 48.3, 6.3, [0, 0]); ridge(G, -.2, -14.8, 28.2, 5.4, 0, 48.3, 3.9); ridge(G, 0, 14, 28.4, 6.8, 0, 48.3, 3.8); ridge(G, 24, -12.4, 7.6, 4.1, Q, 48.3, 2.8, [0, 1]); ridge(G, 24.4, 13.6, 7.1, 3.9, Q, 48.3, 2.8); ridge(G, -20.5, 1, 6.4, 3.45, 0, 47.6, 2, [1, 0]); hip(G, 0, 48.3, 15.6, 11, 9.5, Q, 4, COP, 19);
  // the raised middle, lit from its own windows
  G.set(BRK, .92, 0, 0, 16).box(0, 52, 0, 12, 6.2, 26).set(TRM, .82, 0, 0, 15).box(0, 54.8, 0, 12.5, .5, 26.5).box(0, 52.6, 0, 12.12, .16, 26.12); for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) G.set(TRM, .8).box(s * 6, 53.7, i * 2.7, .12, 1.3, 1.1).set(GLASS, .15, .3).box(s * 6.04, 53.7, i * 2.7, .12, 1.05, .8); hip(G, 0, 55.2, 0, 13.6, 6.6, Q, 3, COP, 19);
  // gablets over the wall, a round light in each
  for (const [x, z, s] of [[-10, -20.2, -1], [9.2, -20.2, -1], [-17, 20.9, 1], [17, 20.9, 1]]) { G.push(x, 0, z, 0, s < 0 ? Math.PI : 0); G.set(BRK, .92, 0, 0, 16).tri([-2.6, 47.9, .24], [2.6, 47.9, .24], [0, 50.5, .24]).box(0, 40.6, .1, 5.1, 14.8, .26).set(COP, .72, .1, 0, 19).quad([-3, 47.75, .5], [0, 50.75, .5], [0, 50.75, -5], [-3, 47.75, -5]).quad([0, 50.75, .5], [3, 47.75, .5], [3, 47.75, -5], [0, 50.75, -5]).set(TRM, .82, 0, 0, 15).bar([-3, 47.7, .5], [0, 50.7, .5], .17).bar([3, 47.7, .5], [0, 50.7, .5], .17).box(0, 47.9, .3, 5.4, .22, .3).cyl(0, 49.1, .22, .56, .12, 14, 1, Q).set(GLASS, .15, .3).cyl(0, 49.1, .27, .4, .12, 14, 1, Q); for (const [y, h] of [[44.4, 3.6], [38.75, 3]]) for (const q of [-.8, .8]) { G.set(TRM, .8).box(q, y - h / 2 - .1, .28, 1.4, .18, .16).cyl(q, y + h / 2 - .6, .2, .72, .16, 12, 1, Q).box(q, y - .3, .2, 1.24, h - .6, .14).set(GLASS, .12, .3).cyl(q, y + h / 2 - .6, .23, .56, .16, 12, 1, Q).box(q, y - .3, .24, 1.1, h - .6, .14).set(TRM, .8).box(q, y - .2, .3, 1.1, .08, .06).box(q, y - .1, .3, .05, h - .3, .05); } G.pop(); }
  for (const [x, w] of [[-5.3, 4], [4.6, 4.2]]) G.set(BRK, .92, 0, 0, 16).box(x, 36.4, -21.2, w, 13, 2.6).set(TRM, .82, 0, 0, 15).box(x, 43, -21.3, w + .3, .34, 2.9).box(x, 37, -21.2, w + .14, .26, 2.74);
  for (const [x, z, h] of [[-13.6, -4, 55], [13, 4, 55.4], [16, 9, 54]]) G.set('#7a4335', .92, 0, 0, 16).box(x, h - 4, z, 1.5, 8, 1).set(TRM, .85, 0, 0, 15).box(x, h, z, 1.75, .25, 1.25);
  // the tower: brick shaft, white cornice, a clock on each face, louvered arches at the corners, a bell of old shingles
  G.push(-.5, 0, -20.2); G.set(BRK, .92, 0, 0, 16).box(0, 42, 0, 6.6, 24, 6.6); for (const [y, h, d] of [[37, .28, .16], [42.4, .28, .16], [47, .26, .2], [50, .24, .2], [52.9, .2, .16]]) G.set(TRM, .82, 0, 0, 15).box(0, y, 0, 6.6 + d, h, 6.6 + d);
  G.set(WHT, .72, 0, 0, 15); prism(G, [[3.3, 53.3], [3.46, 53.5], [3.5, 53.9], [3.85, 54.2], [3.9, 54.5], [3.5, 54.6], [3.44, 55.7], [3.56, 55.9], [3.92, 56.2], [3.96, 56.5], [2.7, 56.62]], 4); for (let i = 0; i < 4; i++) { G.push(0, 0, 0, 0, i * Q); for (const x of [-3.1, -1, 1, 3.1]) G.set(WHT, .72).box(x, 55.15, 3.5, .3, 1, .12); G.pop(); }
  G.set(WHT, .7, 0, 0, 15); prism(G, [[2.75, 56.5], [2.3, 57.3], [2.25, 60.1], [2.75, 60.25], [2.95, 60.45], [2.95, 60.6], [2.5, 60.7], [2.46, 61.5], [2.7, 61.7], [3, 61.95], [3.05, 62.15], [2.6, 62.3]], 8);
  for (let i = 0; i < 4; i++) { G.push(0, 0, 0, 0, i * Q); G.set(TRM, .85, 0, 0, 16); for (const x of [-1.05, 1.05]) G.set('#d8cfba', .8).box(x, 48.4, 3.3, 1.3, 2.4, .12).set(GLASS, .12, .3).box(x, 48.4, 3.34, .98, 2.1, .12).set(TRM, .8).box(x, 48.5, 3.4, .98, .07, .05); G.set('#7d3f2e', .92, 0, 0, 16).tor(0, 50.4, 3.3, 1.85, .16, 4, 14, 0, 0, 0, Math.PI).box(0, 50.75, 3.3, .3, .9, .2);
    G.set(WHT, .7, 0, 0, 15).box(0, 57.9, 2.55, 2.3, 2.7, .8).tri([-1.5, 59.4, 3.1], [1.5, 59.4, 3.1], [0, 60.25, 3.1]).quad([-1.75, 59.32, 3.4], [0, 60.4, 3.4], [0, 60.4, 2.1], [-1.75, 59.32, 2.1]).quad([0, 60.4, 3.4], [1.75, 59.32, 3.4], [1.75, 59.32, 2.1], [0, 60.4, 2.1]).bar([-1.75, 59.3, 3.36], [0, 60.36, 3.36], .11).bar([1.75, 59.3, 3.36], [0, 60.36, 3.36], .11).box(0, 59.28, 2.75, 3.4, .2, 1.3); for (const x of [-1.14, 1.14]) G.box(x, 57.9, 3, .3, 2.7, .28).box(x, 56.75, 3, .42, .4, .42);
    clock(G, 57.8, 2.96, .81);
    G.push(0, 0, 0, 0, Q / 2); G.set('#2b2d2b', .9, 0, 0, 17).box(0, 58.2, 2.28, .95, 1.5, .1).set('#2b2d2b', .9).cyl(0, 58.95, 2.28, .475, .1, 12, 1, Q).set(WHT, .7).tor(0, 58.95, 2.32, .55, .08, 4, 10, 0, 0, 0, Math.PI).cyl(0, 60, 2.26, .3, .1, 10, 1, Q).set('#6e6f68', .8).cyl(0, 60, 2.3, .2, .1, 10, 1, Q).pop(); G.pop(); }
  G.set('#68675f', .85, 0, 0, 8); prism(G, [[3.2, 62.1], [2.75, 62.6], [2.4, 63.4], [2.16, 64.6], [1.92, 65.7], [1.5, 66.7], [.95, 67.5], [.5, 68.2], [.3, 69], [.22, 69.7]], 8); G.set('#4c4a3f', .7, .2); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, k = 1 / Math.cos(Math.PI / 8), P = (r, y) => [Math.cos(a) * r * k, y, Math.sin(a) * r * k]; [[2.75, 62.6], [2.4, 63.4], [2.16, 64.6], [1.92, 65.7], [1.5, 66.7], [.95, 67.5]].reduce((p, q) => (G.bar(P(...p), P(...q), .06, 3), q)); }
  G.set('#5b5f56', .5, .6).sph(0, 69.9, 0, .42, 10, 6, .75).bar([0, 69.8, 0], [0, 72.6, 0], .045, 5).set('#4a4d4a', .5, .6).box(0, 72.1, 0, 2, .07, .05, 0, .6).push(0, 72.1, 0, 0, .6).tri([.9, .28, 0], [1.5, 0, 0], [.9, -.28, 0]).box(-.85, 0, 0, .5, .42, .04).pop(); G.pop();
  G.pop();
  const mesh = add(G, 0, 0, 0);
  mesh.name = 'knox_county_courthouse';
  courtSigns(mesh);
}
// a clock face on a wall that looks along +z: rim, dial, twelve strokes, hands
function clock(G, y, z, r, rim = '#3a3d3a') { const Q = Math.PI / 2; G.set(rim, .6, .1).cyl(0, y, z, r * 1.1, .1, 20, 1, Q).set('#efeadb', .5, 0, .12).cyl(0, y, z + .02, r, .1, 20, 1, Q).set('#1d1f1e', .6); for (let h = 0; h < 12; h++) { const a = h * Math.PI / 6; G.box(Math.sin(a) * r * .8, y + Math.cos(a) * r * .8, z + .075, r * .07, r * .21, .02, 0, 0, -a); } G.bar([0, y, z + .09], [r * .44, y + r * .4, z + .09], r * .043).bar([0, y, z + .09], [-r * .25, y + r * .77, z + .09], r * .035); }
// the federal courthouse's clock tower: brick piers, columns in threes, a clock under a round arch, two octagons, a ring of columns and a slate-blue dome
function federal(W, add) {
  const G = new Geo(), Q = Math.PI / 2, BR = '#8c3a2b', ST = '#d9d0bd', br = () => G.set(BR, .92, 0, 0, 16), st = () => G.set(ST, .82, 0, 0, 15); G.push(252.5, 0, 82.5, 0, .416);
  br().box(0, 52.5, 0, 8, 13, 8); for (const x of [-1, 1]) for (const z of [-1, 1]) { br().box(x * 3.2, 51, z * 3.2, 2.7, 12.4, 2.7); G.push(x * 3.2, 0, z * 3.2); prism(G, [[1.4, 57.3], [.75, 58.9]], 4); G.pop(); st().box(x * 3.2, 57.35, z * 3.2, 3, .5, 3); }
  st().box(0, 59.3, 0, 8.5, .5, 8.5).box(0, 59.62, 0, 8.1, .3, 8.1); br().box(0, 63, 0, 6.4, 7, 6.4); prism(G, [[3, 65.6], [3, 68.7]], 8); st(); prism(G, [[3, 68.55], [3.12, 68.7], [3.3, 68.95], [3.32, 69.1], [2.8, 69.2]], 8); br(); prism(G, [[2.88, 69.1], [2.88, 70.3]], 8); st(); prism(G, [[2.88, 70.15], [3.1, 70.4], [3.18, 70.65], [2.5, 70.8]], 8); br(); prism(G, [[2.54, 70.7], [2.54, 71.6]], 8); st(); prism(G, [[2.54, 71.5], [2.66, 71.62], [2.3, 72.05], [0, 72.1]], 8);
  for (let i = 0; i < 4; i++) { G.push(0, 0, 0, 0, i * Q); br().box(0, 62.6, 3.25, 3.2, 6, .5).cyl(0, 65.6, 3.25, 1.6, .5, 18, 1, Q); st().tor(0, 65.65, 3.5, 1.62, .17, 4, 16, 0, 0, 0, Math.PI).cyl(0, 65.7, 3.48, 1.2, .12, 20, 1, Q); clock(G, 65.7, 3.52, .8, ST);
    st().box(0, 61.5, 3.52, 2, 3.4, .12).cyl(0, 63.1, 3.52, 1, .12, 14, 1, Q).set('#1f262b', .1, .4).box(0, 61.4, 3.56, 1.36, 3.2, .12).cyl(0, 63, 3.56, .68, .12, 14, 1, Q); G.set('#e6e1d3', .7); for (const x of [-.34, 0, .34]) G.box(x, 61.5, 3.63, .05, 3.6, .03); for (let y = 60.3; y < 63.2; y += .55) G.box(0, y, 3.63, 1.36, .05, .03);
    for (const s of [-1, 1]) { st().box(s * 2.7, 66.05, 3.55, 2.5, .28, 1.2).box(s * 2.7, 65.75, 3.5, 2.2, .4, .9).box(s * 2.7, 60.3, 3.5, 2.3, .95, .85); for (const x of [1.85, 2.7]) G.cyl(s * x, 63.1, 3.6, .3, 4.7, 10, .84).box(s * x, 65.45, 3.6, .72, .22, .72); } st().cyl(3.6, 63.1, 3.6, .3, 4.7, 10, .84).box(3.6, 65.45, 3.6, .72, .22, .72).box(3.6, 60.3, 3.6, .8, .95, .8); G.pop(); }
  // The coping returns behind the four clock faces at radius 3.52.
  G.set('#4b545c', .6, .3).box(0, 66.28, 0, 6.65, .12, 6.65);
  br(); prism(G, [[1.6, 72], [1.6, 75.7]], 8); for (let i = 0; i < 8; i++) { G.push(0, 0, 0, 0, i * Q / 2); G.set('#15191c', .6).box(0, 73.4, 1.58, .5, 2.2, .1).cyl(0, 74.5, 1.58, .25, .1, 10, 1, Q).cyl(0, 75.25, 1.58, .22, .1, 10, 1, Q); G.push(0, 0, 0, 0, Q / 4); st().cyl(0, 73.8, 1.9, .22, 3.4, 9, .86).box(0, 72.2, 1.9, .52, .28, .52).box(0, 75.5, 1.9, .5, .2, .5); G.pop(); G.pop(); }
  st(); prism(G, [[2.1, 75.6], [2.12, 76.1], [2.36, 76.35], [2.4, 76.8], [2.2, 77.1], [1.75, 77.25]], 8); G.set('#5b6d7c', .45, .5, 0, 5).lathe([[1.75, 77.2], [1.62, 78], [1.32, 78.7], [.85, 79.2], [.3, 79.5], [.16, 79.7], [.24, 80], [.05, 80.4]], 20); G.set('#3f4c57', .5, .4); for (let i = 0; i < 8; i++) { const a = i * Q / 2, P = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; [[1.75, 77.2], [1.62, 78], [1.32, 78.7], [.85, 79.2], [.3, 79.5]].reduce((p, q) => (G.bar(P(...p), P(...q), .05, 3), q)); } G.set('#c9ccca', .4, .6).bar([0, 80.2, 0], [0, 85.3, 0], .05, 5);
  G.pop(); const m = add(G, 0, 0, 0); m.name = 'federal_courthouse';
  // the tower alone falls just inside the next block: export it with the courthouse under it, baker.js
  m.userData.exportAnchor = [271, 126.5];
}
// the hall on Henley with one white roof sloping toward the street, a ribbed fascia and a strip of dark glass
function shed(W, add) {
  const G = new Geo(), A = [-35.6, 196.1], B = [-18.9, 234.5], C = [1.5, 225.5], D = [-15.1, 187.3], lo = 37.1, hi = 44.7, n = [-.917, .399], P = (p, y, o = 0) => [p[0] + n[0] * o, y, p[1] + n[1] * o]; G.set('#eceeec', .5, .1, 0, 19).quad(P(B, lo - .35, .8), P(C, hi), P(D, hi), P(A, lo - .35, .8));
  G.set('#c3a071', .75, .1, 0, 5).quad(P(D, hi - .1), P(C, hi - .1), P(C, 36), P(D, 36)).tri(P(A, 36.4), P(D, 36.4), P(D, hi)).tri(P(C, 36.4), P(B, 36.4), P(C, hi)).tri(P(A, lo), P(A, 36.4), P(D, hi)).tri(P(B, 36.4), P(B, lo), P(C, hi));
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); G.push((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2, 0, Math.atan2(-(B[1] - A[1]), B[0] - A[0])); const s = -1; G.set('#b8966a', .7, .15, 0, 5).box(0, 36, s * -.5 , L + 1, 1.5, .3); for (let x = -L / 2; x <= L / 2; x += .55) G.box(x, 36, .72, .07, 1.5, .1); G.set('#151b1c', .1, .5).box(0, 33.3, .06, L - 3, 3.7, .14).set('#2a2c2b', .5, .4); for (let x = -L / 2 + 1.5; x <= L / 2 - 1.4; x += 1.62) G.box(x, 33.3, .12, .07, 3.7, .12); G.box(0, 34.2, .12, L - 3, .07, .12); G.pop();
  // louvered skylight let into the slope
  const at = (u, v, h) => { const x = A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v, z = A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v; return [x, lo + (hi - lo) * v + h, z]; }; G.set('#3f4746', .3, .5).quad(at(.88, .3, .1), at(.88, .78, .1), at(.58, .78, .1), at(.58, .3, .1)); G.set('#8f8a7a', .6, .3); for (let i = 0; i <= 8; i++) { const u = .58 + .3 * i / 8; G.bar(at(u, .3, .16), at(u, .78, .16), .06, 3); } for (let i = 0; i <= 5; i++) { const v = .3 + .48 * i / 5; G.bar(at(.58, v, .16), at(.88, v, .16), .06, 3); }
  add(G, 0, 0, 0).name = 'henley_street_hall';
}
// ---- Volunteer Landing: everything is set out along the river, u meters downstream and v meters toward the water, as the LiDAR and a photograph from the walk show it
const VL = { x: 313.3, z: 438.5, ry: .4353 }, PAT = '#82a596', STL = '#a3beac', RBR = '#9c4a3c', STN = '#b3a48e', ALU = '#c9cbc6', WALK = 3.34, LOW = 3.55, UP = 3.92;
export const landingBridge = d => d[1] < 60 && Math.hypot(d[0].at(-3) / 10 - 312.9, d[0].at(-2) / 10 - 438.1) < 3;
// a flat paved shape, with a skirt hanging from its edge
function slab(G, P, y, drop, top, side) { G.set(...top); for (const t of T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(p[0], p[1])), [])) { const [a, b, c] = t.map(i => P[i]), s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, [d, e] = s ? [c, b] : [b, c]; G.tri([a[0], y, a[1]], [d[0], y, d[1]], [e[0], y, e[1]]); } G.set(...side); const w = P.reduce((k, p, i) => { const q = P[(i + 1) % P.length]; return k + p[0] * q[1] - q[0] * p[1]; }, 0) > 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], [a, b] = w ? [q, p] : [p, q]; G.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y - drop, b[1]], [a[0], y - drop, a[1]]); }); }
// a broken limestone boulder: a ball cut by random planes, with a stained foot
function rock(G, x, y, z, k, r) { const g = new T.IcosahedronGeometry(1, 5), p = g.attributes.position, C = [...Array(11)].map(() => { const a = r() * 6.283, h = r() * 1.7 - .7, l = Math.hypot(1, h); return [Math.cos(a) / l, h / l, Math.sin(a) / l, .55 + r() * .3]; }), ry = r() * 6; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; let m = 1; for (const c of C) { const d = v[0] * c[0] + v[1] * c[1] + v[2] * c[2]; if (d > c[3]) m = Math.min(m, c[3] / d); } m *= 1 + .035 * Math.sin(v[0] * 9 + v[1] * 13) * Math.cos(v[2] * 11 - v[1] * 5); p.setXYZ(i, v[0] * m, v[1] * m, v[2] * m); } const N = new Map(), n = p.count, kv = i => (p.getX(i) * 500 | 0) + ',' + (p.getY(i) * 500 | 0) + ',' + (p.getZ(i) * 500 | 0); g.computeVertexNormals(); const F = g.attributes.normal; for (let i = 0; i < n; i++) { const e = N.get(kv(i)) || N.set(kv(i), [0, 0, 0]).get(kv(i)); e[0] += F.getX(i); e[1] += F.getY(i); e[2] += F.getZ(i); } for (let i = 0; i < n; i++) { const e = N.get(kv(i)), l = Math.hypot(...e) || 1; F.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } const M = G.tf(x, y + k * .3, z, k, k * .72, k * .8, 0, ry); G.set(['#a3927a', '#8f877b', '#a89a83'][r() * 3 | 0], .95, 0, 0, 5).add(g, M); const c = G.c, i0 = c.length - n * 3; for (let i = 0; i < n; i++) { const h = G.p[G.p.length - (n - i) * 3 + 1] - y, w = .5 + .5 * Math.min(1, Math.max(0, h / (k * .45))); for (let j = 0; j < 3; j++) c[i0 + i * 3 + j] *= w; } }
// the footbridge that lands on it, as [v, height], and how far across its middle is at v
const SPAN = [[-91.6, 13.6], [-84, 13.95], [-78, 14.15], [-72, 14.28], [-66, 14.31], [-60, 14.31], [-54, 14.29], [-48, 14.19], [-42, 13.95], [-36, 13.7], [-30, 13.46], [-24, 13.27], [-18, 13.09], [-12, 12.8], [-6, 12.55], [-2.4, 12.45]], SMID = v => .3 - v * .0095;
// where a person can walk on the footbridge, the deck it lands on and the two stair towers: read by pipeline/2g_walk.mjs
const vl = (u, v) => { const c = Math.cos(VL.ry), s = Math.sin(VL.ry); return [VL.x + u * c + v * s, VL.z - u * s + v * c]; };
// Each tower's stair, measured from the tower's middle: a runs away from the other tower, b toward the river. Flights [foot, head, which side, 1 when it climbs away from the other tower];
// half landings at the far end, and two floors that leave a well for the flight coming up
const TV = .55, FLIGHTS = [[UP, 5.87, -.95, 1], [5.87, 8.22, .95, -1], [8.22, 10.17, -.95, 1], [10.17, 12.57, .95, -1]], HALVES = [5.87, 10.17], FLOORS = [8.22, 12.57];
// the railings along the water: the walk, and the quay on either side of its steps
const west = [[-37, 6.42], [-37, 9.3], [-31, 9.3], [-31, 12.6], [-27.2, 12.6], [-27.2, 15.6], [-24.6, 15.6], [-24.6, 18.9], [-20.2, 18.9]], east = [[20.4, 19.2], [24.7, 19.2], [24.7, 16], [27.3, 16], [27.3, 13.1], [31.2, 13.1], [31.2, 9.9], [37, 9.9], [37, 5]], arc = (u, v, r, a, b, n) => [...Array(n + 1)].map((_, i) => { const t = a + (b - a) * i / n; return [u + Math.cos(t) * r, v + Math.sin(t) * r]; });
const QUAY = [[WALK, [[-130, 5.23], [-40.6, 6.19]]], [LOW, [[-40.6, 6.19], [-36.8, 6.22], ...west.slice(1).map(([u, v]) => [u + .2, v - .2]), ...arc(-16, 20.5, 4.25, Math.PI + .25, .3, 14)]], [LOW, [...arc(16.2, 20.7, 4.25, Math.PI - .3, -.25, 14), ...east.slice(0, -1).map(([u, v]) => [u - .2, v - .2]), [36.8, 5]]]];
export function landingWalk() {
  const D = [], put = (u0, y0, v0, u1, y1, v1, w) => { const [a, b] = [vl(u0, v0), vl(u1, v1)]; D.push([a[0], y0, a[1], b[0], y1, b[1], w]); };
  for (let i = 0; i + 1 < SPAN.length; i++) put(SMID(SPAN[i][0]), SPAN[i][1], SPAN[i][0], SMID(SPAN[i + 1][0]), SPAN[i + 1][1], SPAN[i + 1][0], 3.9); put(-5.7, 12.44, .6, 5.7, 12.44, .6, 6); put(-24.4, UP, .9, 24.4, UP, .9, 11.2); put(0, UP, 6.4, 0, UP, 11, 18);
  for (const k of [-1, 1]) { const t = (a0, y0, b0, a1, y1, b1, w) => put(k * (8.4 + a0), y0, TV + b0, k * (8.4 + a1), y1, TV + b1, w); for (const y of HALVES) t(2.05, y, -1.4, 2.05, y, 1.4, 1.1); for (const y of FLOORS) { t(-2.2, y, -1.2, 1.15, y, -1.2, 2.9); t(-2, y, .2, -2, y, 2.35, 1); t(-1.6, y, 2.17, 1.3, y, 2.17, 1.05); } for (const [y0, y1, b, e] of FLIGHTS) t(-1.5 * e, y0, b, 1.5 * e, y1, b, 1.3); }
  return D;
}
// what stops a person here: x, z, x, z, height of the foot, how tall
export function landingFence() {
  const F = [], put = (u0, v0, u1, v1, lo, h) => F.push([...vl(u0, v0), ...vl(u1, v1), lo, h]);
  for (const k of [-1, 1]) {
    const t = (a0, b0, a1, b1, lo, h) => put(k * (8.4 + a0), TV + b0, k * (8.4 + a1), TV + b1, lo, h), q = .6; for (const a of [-2.24, 2.24]) for (const b of [-2.24, 2.24]) for (const [c, d, e, f] of [[-q, -q, q, -q], [q, -q, q, q], [q, q, -q, q], [-q, q, -q, -q]]) t(a + c, b + d, a + e, b + f, 3.4, 14);
    for (const b of [-1.75, .75]) t(-2.2, b, -2.2, b + 1, 3.4, 11.6); for (const [y, h] of [[3.45, 2.9], [7.55, 1.5], [10.15, 2.3]]) t(-2.2, -.75, -2.2, .75, y, h);
    for (const [y0, y1, b] of FLIGHTS) for (const o of [.28, 1.66]) t(-1, Math.sign(b) * o, 1.2, Math.sign(b) * o, y0 + .35, y1 - y0 + .75);
    for (const y of HALVES) t(2.62, -1.65, 2.62, 1.65, y, 1.08); for (const y of FLOORS) for (const b of [-2.62, 2.62]) t(-1.65, b, 1.65, b, y, 1.08); t(1.5, -1.6, 1.5, .28, 12.57, 1.08);
  }
  put(-5.6, 1.6, 5.6, 1.6, 3.9, 4); put(-5.6, -2.3, 5.6, -2.3, 3.8, 4.2); put(-5.6, 3.45, 5.6, 3.45, 12.45, 1.08); put(-5.6, -2.32, -1.75, -2.32, 12.45, 1.08); put(2.4, -2.32, 5.6, -2.32, 12.45, 1.08);
  for (const o of [-2.05, 2.05]) put(SMID(-91.6) + o, -91.6, SMID(-2.4) + o, -2.4, 12.4, 3.1);
  for (const [y, P] of QUAY) for (let i = 0; i + 1 < P.length; i++) put(...P[i], ...P[i + 1], y, 1.08); return F;
}
// white aluminium railing along [u, y, v] points, on a low coping where it edges the quay
function rail(G, P, h = 1.08, gap = .15, cope = 0) { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 2.2)), k = Math.max(2, Math.round(L / gap)), at = (t, y) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t]; if (cope) G.set('#a59a8b', .92, 0, 0, 15).bar(at(0, .02), at(1, .02), .19, 4, 1, true); G.set(ALU, .42, .55, 0, 5).bar(at(0, h), at(1, h), .05, 5, 1, true).bar(at(0, h - .14), at(1, h - .14), .022, 4, 1, true).bar(at(0, .16), at(1, .16), .025, 4, 1, true); for (let j = 0; j <= n; j++) G.bar(at(j / n, -.12), at(j / n, h), .038, 4, 1, true); for (let j = 1; j < k; j++) G.bar(at(j / k, .16), at(j / k, h - .14), .013, 3, 1, true); } }
function landing(W, add) {
  const G = new Geo(), Q = Math.PI / 2, con = (c = '#bdb2a6') => G.set(c, .9, 0, 0, 15), pave = ['#c4b9ac', .92, 0, 0, 20], brick = () => G.set(RBR, .92, 0, 0, 16), grn = () => G.set(STL, .6, .25, 0, 5), loc = (u, v) => [VL.x + u * Math.cos(VL.ry) + v * Math.sin(VL.ry), VL.z - u * Math.sin(VL.ry) + v * Math.cos(VL.ry)], gnd = (u, v) => W.groundAt(...loc(u, v));
  G.push(VL.x, 0, VL.z, 0, VL.ry);
  // the quay in its steps, the raised terrace in front of the pavilions, and the walk going west along the bank
  const bw = arc(-16, 20.5, 4.5, Math.PI + .2, .35, 14), be = arc(16.2, 20.7, 4.5, Math.PI - .35, -.2, 14), fas = ['#958c83', .92, 0, 0, 15];
  slab(G, [[-37, 0], ...west, ...bw, [-12, 19.6], [12.2, 19.6], ...be, ...east, [37, 0]], LOW, .62, pave, fas); slab(G, [[-37, 0], [-40.5, 0], [-40.5, 6.39], [-37, 6.42]], WALK + .09, .6, pave, fas); slab(G, [[-40.5, 1.6], [-131, 1.6], [-131, 5.43], [-40.5, 6.39]], WALK, .6, pave, fas);
  // the broad apron beside the walk, traced from the aerial photo round its circular lawn: one paving slab at a time, so that it lies on the ground
  { const A = [[-131, 1.7], [-131, -4.5], [-126.8, -5.5], [-118.6, -6.6], [-111.7, -9.5], [-104.7, -10.4], [-97, -8], [-93.3, -6.4], [-91, -12], [-89, -14.4], [-83.8, -14.9], [-79.8, -11.7], [-76, -8], [-70.6, -8.6], ...arc(-62.1, -4.6, 7.2, Math.PI + .3, -.35, 14), [-54, -9], [-51.4, -7], [-49.5, -1], [-44, 1.7]], cut = (P, k, c, s) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[k] - c) * s, b = (q[k] - c) * s; if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; }, y = p => [p[0], gnd(...p) + .07, p[1]];
    const [cu, cv] = [VL.x * .9067 - VL.z * .4217, VL.x * .4217 + VL.z * .9067], SU = 3.05, SV = 2.44; G.set(...pave); for (let i = Math.floor((cu - 131) / SU); i * SU < cu - 44; i++) for (let j = Math.floor((cv - 15) / SV); j * SV < cv + 1.7; j++) { let P = A; for (const [k, c, s] of [[0, i * SU - cu, 1], [0, i * SU - cu + SU, -1], [1, j * SV - cv, 1], [1, j * SV - cv + SV, -1]]) P = P.length ? cut(P, k, c, s) : P; for (let t = 1; t + 1 < P.length; t++) G.tri(y(P[0]), y(P[t + 1]), y(P[t])); } }
  const ring = arc(0, -3, 16.7, Q + .97, Q - .97, 26).filter(p => Math.abs(p[0]) < 13.3); for (const [y, e] of [[UP, 0], [UP - .18, 1.25]]) slab(G, [[-24.8, -4.7], [-24.8, 6.5 + e], [-13.3 - e, 6.5 + e], ...ring.map(p => [p[0] * (1 + e / 16.7), -3 + (p[1] + 3) * (1 + e / 16.7)]), [13.3 + e, 6.5 + e], [24.8, 6.5 + e], [24.8, -4.7]], y, .5, pave, fas);
  G.set('#b98d7e', .92, 0, 0, 5); for (const [a, b] of [[3.3, 4.1], [5.9, 6.3]]) { const A = arc(0, 7.9, a, -.25, Math.PI + .25, 28), B = arc(0, 7.9, b, -.25, Math.PI + .25, 28); for (let i = 0; i < 28; i++) if (Math.max(B[i][1], B[i + 1][1]) < 13.4) G.quad([A[i][0], UP + .03, A[i][1]], [A[i + 1][0], UP + .03, A[i + 1][1]], [B[i + 1][0], UP + .03, B[i + 1][1]], [B[i][0], UP + .03, B[i][1]]); }
  // its edge stands out on beams and piles; the wall behind them is in shadow, down into the river
  for (const [E, k] of [[west, 1], [east, -1]]) { E.slice(0, -1).forEach((p, i) => { const q = E[i + 1], f = ([u, v], y) => [u + k * 1.3, y, v - 1.3]; G.set('#5a544a', .95, 0, 0, 15).quad(f(p, 3.1), f(q, 3.1), f(q, -1.6), f(p, -1.6)); con('#6f675b').box(p[0] + k * .5, 2.62, p[1] - 3.2, .5, .6, 6.2).cyl(p[0] + k * .5, .9, p[1] - .5, .3, 5, 9); }); }
  for (let i = 0; i < 7; i++) con(i % 2 ? '#aba093' : '#b7ac9f').box(0, LOW - .38 * (i + 1) - .71, (i ? 20.45 : 20.1) + i * .52, 24.2, 1.42, i ? .54 : 1.24); con('#988c7c').box(0, -.43, 24.4, 24.4, 2.1, 1.7); for (const s of [-1, 1]) con().box(s * 12.55, .9, 22, 1.5, 5.22, 5.2);
  // round bastions on corrugated steel cells, rusty to the waterline, each with a brick light mast
  for (const [u, v] of [[-16, 20.5], [16.2, 20.7]]) {
    const n = 88; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = i & 1 ? 4.12 : 3.98, q = [u + Math.cos(a) * r, v + Math.sin(a) * r]; if (p) for (const [c, y0, y1] of [['#93b39c', .72, 2.95], ['#7d7440', .5, .72], ['#54412a', -1, .5]]) G.set(c, .55, .3, 0, 5).quad([p[0], y1, p[1]], [q[0], y1, q[1]], [q[0], y0, q[1]], [p[0], y0, p[1]]); p = q; }
    for (const a of [.2, 1.3, 2.4]) G.set('#4a4d4b', .5, .6).tor(u + Math.cos(a) * 4.2, 1.8, v + Math.sin(a) * 4.2, .2, .03, 4, 10, 0, Q - a);
    G.push(u + .1, 0, v); con('#8b7c66').box(0, 4.15, 0, 1.75, 1.5, 1.75).box(0, 4.95, 0, 1.5, .14, 1.5); brick().box(0, 7.6, 0, 1.18, 5.2, 1.18); con('#b7ac9f').box(0, 10.28, 0, 1.42, .18, 1.42); grn();
    const L = (r, y, i) => [(i & 2 ? 1 : -1) * r, y, ((i + 1) & 2 ? 1 : -1) * r]; for (let i = 0; i < 4; i++) { const j = i + 1; G.bar(L(.5, 10.3, i), L(.42, 12.5, i), .055).bar(L(.5, 10.35, i), L(.42, 12.4, j), .028).bar(L(.5, 10.35, j), L(.42, 12.4, i), .028).bar(L(.44, 12.2, i), L(.44, 12.2, j), .04).bar(L(.36, 12.5, i), L(.6, 14.35, i), .05).bar(L(.42, 13.1, i), L(.42, 13.1, j), .035); G.tri(L(.9, 12.35, i), L(.9, 12.35, j), [0, 13.1, 0]); }
    for (const y of [14.4, 14.15]) G.tor(0, y, 0, .82, .035, 4, 16); G.set('#2c3532', .5, .4).box(0, 13.7, 0, .5, .75, .5).set('#fff0cf', .3, 0, .9, 9).box(0, 13.28, 0, .36, .06, .36); G.pop();
  }
  const y3 = y => p => [p[0], y, p[1]]; for (const [y, P] of QUAY) rail(G, P.map(y3(y)), 1.08, .15, 1);
  // the two low pavilions: brick on stone, a green string course, a pale clerestory and a hipped metal roof; open bays to the river
  for (const s of [-1, 1]) { G.push(s * 17.75, 0, 0); const w = 11.8, d = 5.2;
    con(STN).box(0, 4, -d / 2, w, 1.3, .4).box(-w / 2, 4, 0, .4, 1.3, d).box(w / 2, 4, 0, .4, 1.3, d); brick().box(0, 5.4, -d / 2, w - .1, 1.8, .34).box(-w / 2, 5.4, 0, .34, 1.8, d - .1).box(w / 2, 5.4, 0, .34, 1.8, d - .1); G.set('#23302d', .8).box(0, 5.2, .2, w - .5, 3, .16); con('#8a8176').box(0, UP + .02, .8, w - .3, .06, d - .8);
    for (let i = 0; i < 5; i++) { const x = -w / 2 + w * i / 4; con(STN).box(x, 4.35, d / 2, .72, .95, .72); brick().box(x, 5.5, d / 2, .56, 1.5, .56); if (i < 4) { const c = x + w / 8, k = (i + (s > 0)) % 3; if (k) G.set(k > 1 ? '#5f7f72' : '#8b8f8a', .5, .4, 0, 17).box(c, 5.35, .34, 2, 1.7, .1); else G.set('#6a5a47', .8, 0, 0, 3).box(c, 4.95, .34, .95, 2.05, .1); con('#a79c8e').box(c, 4.92, .55, 2.1, .1, .6); } }
    G.set('#7fae97', .6, .2, 0, 5).box(0, 6.42, 0, w + .16, .3, d + .16); con('#cfc6b6').box(0, 7, 0, w - .1, .9, d - .1); for (let i = 0; i < 8; i++) for (const z of [-1, 1]) G.set('#242a2a', .2, .3).box(-w / 2 + w * (i + .5) / 8, 7, z * (d / 2 - .02), .62, .36, .1); hip(G, 0, 7.5, 0, 6.85, 3.5, 0, 1.62, PAT, 19, '#7fae97'); G.set('#7fae97', .6, .2).box(0, 9.12, 0, 6.9, .1, .3); G.pop(); }
  // the stair towers: brick piers, landings with rails, green pyramid roofs with a ball and spike
  for (const s of [-1, 1]) { G.push(s * 8.4, 0, .55);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { con(STN).box(a * 2.24, 4.05, b * 2.24, 1.34, 1.4, 1.34); brick().box(a * 2.24, 10.8, b * 2.24, 1.16, 12.3, 1.16); }
    for (let k = 0; k < 4; k++) { G.push(0, 0, 0, 0, k * Q); brick().box(0, 16, 2.56, 3.5, 1.86, .52); con('#7e766a').box(0, 15.02, 2.5, 3.4, .1, .7); G.pop(); }
    // the inner wall toward the other tower, with one small opening on each landing
    brick(); for (const [y, h] of [[4.9, 2.9], [8.3, 1.5], [11.3, 2.3], [14.92, .36]]) G.box(-s * 2.2, y, 0, .3, h, 3.5); for (const z of [-1.25, 1.25]) G.box(-s * 2.2, 9.5, z, .3, 11, 1);
    const slabAt = (a0, a1, b0, b1, y) => { grn().box(s * (a0 + a1) / 2, y - .2, (b0 + b1) / 2, a1 - a0, .28, b1 - b0); con('#aca396').box(s * (a0 + a1) / 2, y - .03, (b0 + b1) / 2, a1 - a0 + .04, .06, b1 - b0 + .04); }, R = (P, h) => rail(G, P.map(([a, y, b]) => [s * a, y, b]), h);
    for (const y of HALVES) { slabAt(1.5, 2.7, -1.9, 1.9, y); R([[2.62, y, -1.65], [2.62, y, 1.65]]); }
    for (const y of FLOORS) { slabAt(-2.5, 1.5, -2.7, .25, y); slabAt(-2.5, -1.5, .25, 2.7, y); slabAt(-1.5, 1.66, 1.65, 2.7, y); for (const b of [-2.62, 2.62]) R([[-1.65, y, b], [1.65, y, b]]); } R([[1.45, 12.57, -1.6], [1.45, 12.57, .28], [-1.2, 12.57, .28]]); R([[1.45, 12.57, 1.66], [-1.2, 12.57, 1.66]]);
    // treads and risers on a sloping slab, with a rail up either side
    for (const [y0, y1, b, e] of FLIGHTS) { const n = Math.round((y1 - y0) / .172), h = (y1 - y0) / n, g = 3 / n, w = Math.sign(b), t = Math.atan2(y1 - y0, 3) * e * s; for (let i = 0; i < n; i++) con(i & 1 ? '#a59c8f' : '#a0978a').box(s * e * (-1.5 + g * (i + .5)), y0 + h * (i + .5), b, g + .02, h, 1.3); grn().box(0, (y0 + y1) / 2 - .16, b, Math.hypot(3, y1 - y0), .2, 1.34, 0, 0, t); for (const o of [.28, 1.63]) R([[-1.5 * e, y0 + .06, w * o], [1.5 * e, y1 + .06, w * o]], .98); }
    G.set('#74a08d', .55, .3, 0, 5).box(0, 16.98, 0, 5.95, .2, 5.95).set(PAT, .55, .3, 0, 19).box(0, 17.4, 0, 4.4, .72, 4.4).set('#74a08d', .55, .3).box(0, 17.76, 0, 4.66, .1, 4.66); hip(G, 0, 17.8, 0, 2.3, 2.3, 0, 2.95, PAT, 19, '#74a08d'); G.set('#74a08d', .55, .3).box(0, 20.72, 0, .42, .3, .42).bar([0, 20.7, 0], [0, 22.7, 0], .035, 5).sph(0, 21.55, 0, .15, 8, 6); G.pop(); }
  // between them: a glazed ground floor, the balcony, the upper deck where the footbridge lands, and a bowed canopy
  G.set('#1f4a45', .5, .3, 0, 5).box(0, 5.9, 1.6, 11.2, 4, .16).set('#14201f', .12, .4).box(-2.9, 5.6, 1.7, 3.6, 2.6, .08).box(2.9, 5.6, 1.7, 3.6, 2.6, .08).box(0, 5.2, 1.7, 1.7, 2.6, .08); grn(); for (const x of [-4.7, -2.9, -1.1, -.03, 1.1, 2.9, 4.7]) G.box(x, 5.5, 1.75, .08, 3.1, .08); brick().box(0, 5.9, -2.3, 11.2, 4.2, .35);
  const bal = [[5.5, 1.6], ...arc(0, 1.9, 5.8, .55, Math.PI - .55, 12).map(p => [p[0] * 1.02, p[1]]), [-5.5, 1.6]], ins = bal.slice(1, -1).map(([u, v]) => [u * .97, v - .1]); slab(G, bal, 8.17, .46, ['#aca396', .9, 0, 0, 15], [STL, .6, .25, 0, 5]); slab(G, bal, 7.72, .02, ['#5d6660', .8], [STL, .6]); rail(G, ins.map(y3(8.17)));
  for (const [u, v] of [[-4.6, 5.2], [0, 7.2], [4.6, 5.2]]) grn().cyl(u, 5.8, v, .16, 3.9, 10); for (const u of [-5.2, 0, 5.2]) grn().cyl(u, 14, 3.2, .1, 3.4, 8).cyl(u, 14, -2, .1, 3.4, 8).cyl(u, 10.2, 3.2, .13, 4.1, 8);
  con('#aca396').box(0, 12.36, .6, 11.86, .16, 6); grn().box(0, 12.12, 3.55, 11.4, .5, .14).box(0, 12.12, -2.35, 11.4, .5, .14); G.set('#5d6660', .8).box(0, 12.2, .6, 11.2, .1, 5.7); for (const [a, b, v] of [[-5.6, 5.6, 3.45], [-5.6, -1.75, -2.32], [2.4, 5.6, -2.32]]) rail(G, [[a, 12.45, v], [b, 12.45, v]]);
  { let p = null; for (let i = 0; i <= 10; i++) { const t = i / 10 * 2 - 1, q = [.55 + t * 3, 15.72 + .85 * Math.cos(t * 1.35)]; if (p) { G.set(PAT, .5, .35, 0, 5).quad([-5.9, p[1], p[0]], [-5.9, q[1], q[0]], [5.9, q[1], q[0]], [5.9, p[1], p[0]]).set('#5f7a6c', .7, .1).quad([5.9, p[1] - .12, p[0]], [5.9, q[1] - .12, q[0]], [-5.9, q[1] - .12, q[0]], [-5.9, p[1] - .12, p[0]]); grn(); for (const u of [-5.85, -2.9, 0, 2.9, 5.85]) G.bar([u, p[1] - .14, p[0]], [u, q[1] - .14, q[0]], .09); } p = q; } }
  // the cable-stayed footbridge from the hill, over the parkway and the railway
  const B = SPAN, mid = SMID, hw = 2.05, P = (i, o, y = 0) => [mid(B[i][0]) + o, B[i][1] + y, B[i][0]];
  for (let i = 0; i + 1 < B.length; i++) { con('#b3a99c').quad(P(i, -hw), P(i + 1, -hw), P(i + 1, hw), P(i, hw)); G.set('#59655e', .8).quad(P(i, hw, -.3), P(i + 1, hw, -.3), P(i + 1, -hw, -.3), P(i, -hw, -.3)); for (const s of [-1, 1]) { grn().bar(P(i, s * hw, .02), P(i + 1, s * hw, .02), .15).bar(P(i, s * hw, -1.05), P(i + 1, s * hw, -1.05), .13); for (let k = 0; k < 3; k++) { const m = (t, y) => P(i, s * hw, y).map((c, j) => c + (P(i + 1, s * hw, y)[j] - c) * t); G.bar(m(k / 3, 0), m(k / 3, -1.05), .07).bar(m(k / 3, k & 1 ? 0 : -1.05), m((k + 1) / 3, k & 1 ? -1.05 : 0), .05); } rail(G, [P(i, s * hw, .1), P(i + 1, s * hw, .1)], 1.1, .3); } grn().bar(P(i, -hw, -1.05), P(i, hw, -1.05), .1); }
  for (const [v, top] of [[-56.5, 23.4], [-39.3, 23], [-16.8, 22.4]]) { const c = mid(v), dk = u => { let i = 0; while (i < B.length - 2 && B[i + 1][0] < u) i++; const t = (u - B[i][0]) / (B[i + 1][0] - B[i][0]); return B[i][1] + (B[i + 1][1] - B[i][1]) * t; };
    for (const s of [-1, 1]) { const u = c + s * 1.95, g = gnd(u, v); con('#a2988a').box(u, g + .3, v, 1.1, 1.2, 1.1); grn().box(u, (g + top) / 2, v, .4, top - g, .4).box(u, top, v, .56, .24, .56).bar([u, top, v], [u, top + 3, v], .04, 5); G.set('#f26a1e', .9).tri([u, top + 2.95, v], [u, top + 2.5, v], [u + .1, top + 2.7, v + .75]); G.set('#b9c6bd', .4, .5); for (const e of [-1, 1]) for (const o of [0, .5]) { const w = Math.min(-2.5, Math.max(-91, v + e * (10.4 - o * 3))); G.bar([u, top - .15 - o, v], [u, dk(w) + .1, w], .035, 4, 1, true); } } grn(); for (const y of [top - 3.2, top - 4.2, dk(v) - 1.25]) G.box(c, y, v, 3.9, .3, .3); }
  // beside the walk: swings hung between brick piers, boulders, round planters, a floodlight, plain pennants
  for (const [u, v] of [[-71.5, -4], [-86, -9.5]]) { const g = gnd(u, v); G.push(u, g, v, 0, .3); for (const s of [-1, 1]) { brick().box(s * 1.35, 1.15, 0, .62, 2.4, .62); con('#b7ac9f').box(s * 1.35, 2.42, 0, .78, .2, .78); } grn().box(0, 2.72, 0, 3.6, .3, .22); G.set('#6d5a44', .85, 0, 0, 3).box(0, .55, 0, 1.7, .06, .5).box(0, .85, -.26, 1.7, .5, .05).set('#4a4d4b', .5, .6); for (const s of [-.8, .8]) G.bar([s, .55, .2], [s, 2.6, 0], .015, 3).bar([s, .55, -.2], [s, 2.6, 0], .015, 3); G.pop(); }
  const r = rng(77); for (const [u, v, k] of [[-94, .3, 1.5], [-95.6, -.5, 1.1], [-92.6, -.4, .9], [-66, -1.4, 1.2], [-48, .4, 1.3], [-46.6, -.2, .8]]) rock(G, u, gnd(u, v), v, k, r);
  for (const [u, v] of [[-98, -1], [-79.5, -.9], [-54, -.6], [-30, 4.6], [30, 4.4]]) { const g = Math.max(gnd(u, v), Math.abs(u) < 37 ? LOW : 0); con('#a89c8d').lathe([[1.42, 0], [1.42, .34], [1.12, .34], [1.12, .2]], 20, u, g, v); G.set('#4a3c2c', 1).cyl(u, g + .12, v, 1.13, .2, 16).set('#8d7a66', .9, 0, 0, 5); for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(), e = [u + Math.cos(a) * .55, g + 1.7 + r() * .5, v + Math.sin(a) * .55]; G.bar([u + Math.cos(a) * .1, g + .2, v + Math.sin(a) * .1], e, .035, 5, .7, true); for (let j = 0; j < 4; j++) { const b = a + (r() - .5) * 2.2, f = [e[0] + Math.cos(b) * (.3 + r() * .5), e[1] + .5 + r() * .8, e[2] + Math.sin(b) * (.3 + r() * .5)]; G.bar(e, f, .018, 4, .4, true).bar(f, [f[0] + (r() - .5) * .5, f[1] + .4 + r() * .4, f[2] + (r() - .5) * .5], .008, 3, .3, true); } } }
  { const g = gnd(-94, 1.1); G.set('#2b2f36', .5, .5).cyl(-94, g + 4.6, .9, .13, 9.2, 8, .7); for (const [y, s] of [[8.9, -1], [8.9, 1], [7.7, 1]]) G.box(-94, g + y, .9 + s * .3, .42, .3, .34, s * .5); }
  // The white pennant below the bridge folds outward twice, ending in
  // a narrow curl. The adjacent orange fabric hangs down against its post.
  LAMPS.forEach(([u, v], i) => {
    if (i === 9 || i > 10 && i % 2) return;
    const white = i < 8 ? i % 2 === 0 : i % 4 === 2;
    const y = landingLevel(u, v) + 3.987;
    const folds = white ?
      [[.078, .01, 0, .662], [.219, -.063, -.105, .53], [.382, .021, -.197, .468],
        [.694, -.045, -.298, .269], [.942, .033, -.486, .142], [1.127, .033, -.705, .125],
        [1.238, -.08, -.804, .067], [1.375, -.136, -.691, 0]] :
      [[.072, 0, 0, .71], [.123, .051, -.181, .718], [.186, .109, -.417, .442],
        [.141, .144, -.679, .372], [.219, .124, -.991, .26], [.202, .225, -1.24, .136], [.312, .226, -1.448, 0]];
    const pt = ([x, depth, h, width], t) => [u - x, y + h - width * t, v - depth - .075 * Math.sin(t * Math.PI)];
    G.set('#625c52', .55, .57);
    for (const dy of [0, -.63]) G.cyl(u, y + dy, v, .079, .025, 8);
    G.set(white ? '#f0ede6' : '#f67912', .86);
    for (let j = 1; j < folds.length; j++) for (const t of [0, .5]) {
      const a = folds[j - 1], b = folds[j];
      if (b[3] === 0) G.tri(pt(a, t), pt(a, t + .5), pt(b, 0));
      else G.quad(pt(a, t), pt(a, t + .5), pt(b, t + .5), pt(b, t));
    }
  });
  // the washrooms by the lawn, with the same roof
  G.push(-43.9, 0, -11.5); con(STN).box(0, 3.6, 0, 9.4, 1.4, 9.4); brick().box(0, 4.8, 0, 9.2, 1.4, 9.2); G.set('#7fae97', .6, .2, 0, 5).box(0, 5.5, 0, 9.4, .26, 9.4); con('#cfc6b6').box(0, 5.9, 0, 9.1, .8, 9.1); for (let k = 0; k < 4; k++) { G.push(0, 0, 0, 0, k * Q); for (const x of [-3.2, 0, 3.2]) G.set('#242a2a', .2, .3).box(x, 5.95, 4.55, .8, .36, .08); if (k % 2 === 0) G.set('#4d6a5f', .6, .2, 0, 5).box(1.6, 4.2, 4.64, 1, 2.1, .1); G.pop(); } hip(G, 0, 6.35, 0, 5.7, 5.7, 0, 2.1, PAT, 19, '#7fae97'); G.set('#7fae97', .6, .2).lathe([[.5, 8.3], [.05, 8.6]], 4); G.pop();
  G.pop(); add(G, 0, 0, 0).name = 'volunteer_landing';
}
// the riverside lamps: along the walk, then on the quay where the LiDAR has them. street.js stands the posts
// The 2016 survey resolves individual lamp heads at −80, −44,
// −35 and −25.5 m. Interpolate obscured posts along the railing.
const LAMPS = [[-117, 4.99], [-105, 5.11], [-92.7, 5.25], [-80.43, 5.39],
  [-68.72, 5.48], [-56.24, 5.62], [-44.04, 5.76], [-34.92, 5.77],
  [-25.5, 12.13], [-20.6, 17.6], [-29.15, 8.89], [14.4, 10.2], [20.2, 17.6],
  [26, 12.2], [-14.4, 10.2], [33, 8.6], [-9.5, 18.6], [9.5, 18.6]];
const landingLevel = (u, v) => u < -40.5 ? WALK : Math.hypot(u, v + 3) < 16.7 && v > 6 ? UP : LOW;
export const landingLamps = LAMPS.map(([u, v]) => {
  const [x, z] = vl(u, v);
  return [x, landingLevel(u, v), z, VL.ry, 5];
});
// shrubs round Laurel Terrace's porches: [x, z, size, ground]
export const terraceBeds = [[-13.2, -1.5, 1.2], [-13, .2, .8], [-12.9, 3.4, 1.5], [-13.1, 5.2, 1], [-11.4, 6.6, 1.3], [-10.4, 7.8, .9], [-9.4, 8.7, 1.1], [-8.3, 9.7, .8], [-7.8, 11.2, 1.2], [-6.6, 12.7, .9], [-5, 12.9, 1.1], [-3.4, 12.6, 1.6], [-2, 13, .8], [3.4, 12.8, 1.2], [4.8, 12.6, .8], [6.4, 12.4, 1.4], [7.4, 10.8, .9], [7.6, 8.8, 1.2], [-12, -4, 1.4], [-10.6, -6.4, 1.1], [8.6, -1, .9], [8.4, 2.6, 1.1]].map(([u, v, s]) => [-819.7 + u * .9179 + v * .3968, 191.5 - u * .3968 + v * .9179, s, null])
  // and the hollies and laurels on the old courthouse's lawn
  .concat([[-34.6, -33.5, 3.4], [-31.4, -31.6, 4.6], [-34.2, -28.8, 3.9], [-30.8, -27, 3], [-34.8, -24.6, 3.2], [-32.6, -21.4, 2.6], [-35.2, -18.6, 2.1], [-33, -16.4, 1.7], [-35.4, -14.4, 1.3], [-36.2, -30.8, 1.4], [-36.4, -26.6, 1.2], [-17, -23, 1.1], [-14.6, -22.8, .9], [-10.4, -23.4, 1.2], [9.6, -23.8, 1.3], [12.2, -23.3, 1], [15, -23.6, 1.2], [18.4, -23.2, .9], [22, -23.4, 1.1]].map(([u, v, s]) => [352 + u * .9147 + v * .4041, 184.8 - u * .4041 + v * .9147, s, null]));
// ---- Laurel Terrace, the brick house of 1894 on Laurel Avenue: set out from the LiDAR and a photograph, u meters along the avenue and v toward it. facade.js paints its walls
function terrace(W, add) {
  const G = new Geo(), Q = Math.PI / 2, F = 48.95, E = 57.5, RF = '#474b52', CR = '#e4dfd2', STO = '#cbbfae', BR = '#762c22', rf = () => G.set(RF, .93, 0, 0, 21), wh = (c = CR) => G.set(c, .8, 0, 0, 5), br = () => G.set(BR, .92, 0, 0, 16), sto = () => G.set(STO, .95, 0, 0, 15);
  const up = (...p) => { const [a, b, c] = p, y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (y < 0) p.reverse(); G.tri(p[0], p[1], p[2]); if (p[3]) G.tri(p[0], p[2], p[3]); };
  G.push(-819.7, 0, 191.5, 0, .408);
  // a hipped roof over u0..u1, v0..v1 whose ridge runs along u or v; hips 'ends' lists which ends slope
  const roofU = (u0, u1, v0, v1, y0, y1, h0, h1) => { const m = (v0 + v1) / 2, d = (v1 - v0) / 2; rf(); const A = [u0, y0, v0], B = [u1, y0, v0], C = [u1, y0, v1], D = [u0, y0, v1], R0 = [u0 + (h0 ? d * h0 : 0), y1, m], R1 = [u1 - (h1 ? d * h1 : 0), y1, m]; up(A, B, R1, R0); up(D, C, R1, R0); if (h0) up(A, D, R0); if (h1) up(B, C, R1); }, roofV = (u0, u1, v0, v1, y0, y1, h0, h1) => { const m = (u0 + u1) / 2, d = (u1 - u0) / 2; rf(); const A = [u0, y0, v0], B = [u1, y0, v0], C = [u1, y0, v1], D = [u0, y0, v1], R0 = [m, y1, v0 + (h0 ? d * h0 : 0)], R1 = [m, y1, v1 - (h1 ? d * h1 : 0)]; up(A, D, R1, R0); up(B, C, R1, R0); if (h0) up(A, B, R0); if (h1) up(D, C, R1); };
  const pk = [-.4, 65.9, -.4], c4 = [[-8.4, -8.4], [7.6, -8.4], [7.6, 7.6], [-8.4, 7.6]].map(p => [p[0], 57.1, p[1]]); rf(); c4.forEach((p, i) => up(p, c4[(i + 1) % 4], pk));
  roofV(-3.98, 6.72, -.5, 8.75, E - .38, 62.62, 0, 0); roofV(-1.95, 5.25, -13.45, -4, E - .3, 60.3, 1, 0); roofU(-10.7, -4, -6.2, 3, E - .3, 61.4, 1, 0); roofU(3, 8, -5.3, 1.9, E - .3, 60.4, 0, .8); roofU(-9.2, -.8, -9, -2.6, E - .3, 60.2, .9, 0);
  // gutters, and the dentilled band that runs round below them
  const ring = [[-8.8, -8.5], [-1.5, -8.5], [-1.5, -13], [4.8, -13], [4.8, -7.4], [6.3, -7.4], [6.3, -4.8], [7.5, -3.6], [7.5, 0], [6.3, 1.4], [6.3, 8.2], [-3.6, 8.2], [-3.6, 5.2], [-4.2, 5.2]], ring2 = [[-9.6, 3.8], [-9, 2.6], [-10.2, 2.6], [-10.2, -1.9], [-8.7, -5.5], [-8.8, -8.5]], band = (R, y, h, d, e, c) => { wh(c); for (let i = 0; i + 1 < R.length; i++) { const [a, b] = [R[i], R[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); G.push((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, 0, t).box(0, 0, 0, L + e * 2, h, d * 2); if (h < .2) for (let k = .15; k < L; k += .3) G.box(k - L / 2, -.14, 0, .13, .12, d * 1.7); G.pop(); } };
  for (const R of [ring.filter((p, i) => i < 11), ring.slice(11), ring2]) { band(R, E - .2, .24, .34, .3, '#d6d0c2'); band(R, 56.92, .16, .11, .08); } band([[6.3, 8.2], [-3.6, 8.2]], 56.92, .16, .11, .08);
  // the street gable: brick, stepped white panelling at the top, three arches with rough stone hoods
  const g0 = 8.22, half = y => 4.95 * (62.45 - y) / (62.45 - E); br().tri([1.37 - 4.95, E, g0], [1.37 + 4.95, E, g0], [1.37, 62.45, g0]); wh().tri([1.37 - half(60.4), 60.4, g0 + .05], [1.37 + half(60.4), 60.4, g0 + .05], [1.37, 62.45, g0 + .05]); wh('#c9c4b6'); for (let y = 60.4; y < 62.2; y += .42) G.box(1.37, y, g0 + .06, half(y) * 2, .05, .05); for (let u = -1.6; u <= 1.61; u += .4) { const t = 62.45 - Math.abs(u) / 4.95 * (62.45 - E); if (t > 60.5) G.box(1.37 + u, (60.4 + t) / 2, g0 + .06, .05, t - 60.4, .05); }
  for (const s of [-1, 1]) wh().bar([1.37 + s * 5.35, E - .5, 8.72], [1.37, 62.56, 8.72], .15).bar([1.37 + s * 5.2, E - .5, 8.45], [1.37, 62.42, 8.45], .12);
  for (let i = -1; i < 2; i++) { const x = 1.62 + i * 1.24, s = i ? 58.95 : 59.3; G.set('#15181a', .35).box(x, (57.45 + s) / 2, g0 + .03, .84, s - 57.45, .05).cyl(x, s, g0 + .03, .42, .05, 18, 1, Q); sto().tor(x, s, g0 + .07, .6, .19, 5, 14, 0, 0, 0, Math.PI); wh().box(x, 57.8, g0 + .1, .86, .08, .1).box(x, 57.38, g0 + .1, .86, .08, .1); for (let k = -2; k < 3; k++) G.box(x + k * .17, 57.6, g0 + .1, .05, .4, .05); } for (const x of [1, 2.24]) sto().cyl(x, 58.35, g0 + .14, .11, 1.1, 8).box(x, 59.02, g0 + .12, .42, .26, .3); for (const x of [-.2, 3.44]) sto().box(x, 58.9, g0 + .08, .3, .22, .18); sto().box(1.62, 57.24, g0 + .1, 3.9, .14, .22);
  // a recessed upper porch beside the tower, and the doors under the big one
  G.set('#181a1a', .6).box(-1.5, 54.55, g0 + .02, 2.1, 3, .06); sto().box(-1.5, 56.25, g0 + .08, 2.5, .42, .2); wh().cyl(-.6, 54.5, g0 + .12, .09, 2.9, 8).cyl(-2.4, 54.5, g0 + .12, .09, 2.9, 8); G.set('#2b2119', .7).box(1.4, 50.2, g0 + .03, 1.9, 2.5, .08); wh().box(1.4, 51.5, g0 + .06, 2.2, .12, .12).box(.38, 50.2, g0 + .06, .12, 2.6, .12).box(2.42, 50.2, g0 + .06, .12, 2.6, .12).box(1.4, 50.2, g0 + .08, .06, 2.4, .08);
  // the corner tower above the eaves: a band of brick diaper, a white frieze, and a slated spire
  const T8 = (r, y, k) => { const t = Q / 4 + k * Q / 2; return [-6.9 + Math.cos(t) * r, y, 4.9 + Math.sin(t) * r]; }, facets = (r0, y0, r1, y1) => { for (let k = 0; k < 8; k++) G.quad(T8(r0, y0, k + 1), T8(r0, y0, k), T8(r1, y1, k), T8(r1, y1, k + 1)); }; br(); facets(2.92, E - .4, 2.92, 58.05); G.set('#5a251c', .92); for (let k = 0; k < 8; k++) { const a = T8(2.95, 0, k), b = T8(2.95, 0, k + 1); for (let j = 0; j < 9; j++) { const m = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]; G.bar(m(j / 9, 57.25), m((j + 1) / 9, 57.65), .035, 3).bar(m(j / 9, 57.65), m((j + 1) / 9, 57.25), .035, 3); } }
  wh('#d6d0c2'); facets(3, 57.06, 3, 57.2); facets(3.05, 58, 3.05, 58.16); wh(); facets(2.98, 58.1, 3.14, 59.2); wh('#d6d0c2'); facets(3.2, 59.16, 3.42, 59.36); facets(3.42, 59.36, 3.36, 59.46); wh('#c9c4b6'); for (let k = 0; k < 8; k++) { const a = T8(3.05, 0, k), b = T8(3.05, 0, k + 1), m = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]; for (let j = 0; j < 5; j++) G.bar(m(j / 5, 58.25), m((j + 1) / 5, 59), .03, 3).bar(m(j / 5, 59), m((j + 1) / 5, 58.25), .03, 3); }
  rf(); for (let k = 0; k < 8; k++) up(T8(3.42, 59.42, k), T8(3.42, 59.42, k + 1), [-6.9, 64, 4.9]);
  // dormers: [u, v, y, turn, width, height, depth, gabled]
  for (const [u, v, y, t, w, h, d, g] of [[-9.22, 7.22, 59.2, -Q / 2, 1, 1.2, 2, 1], [-10, 4.1, 59.55, -Q * 1.1, .98, 1.4, 2.2, 0], [-6.1, 8, 59.55, .12, .98, 1.4, 2.2, 0], [-9.75, 1.3, 58, -Q, 1.1, 1.6, 2.6, 0], [-9.9, -3.6, 58, -Q * 1.18, 1.8, 1.65, 2.8, 0]]) { G.push(u, y, v, 0, t); G.set('#6f726f', .9, 0, 0, 21).box(0, h / 2, -d / 2, w - .06, h, d); wh().box(0, h / 2, 0, w, h, .1).box(0, h, 0, w + .22, .12, .3); const n = w > 1.4 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i - .5) * w * .46 : 0, a = w / n - .3; G.set('#22292b', .15, .3).box(x, h * .5, .06, a, h - .34, .04); wh().box(x, h * .5, .09, a, .05, .03); }
    if (g) { wh().tri([-w / 2 - .16, h + .05, .1], [w / 2 + .16, h + .05, .1], [0, h + .75, .1]); rf(); up([-w / 2 - .2, h, .16], [0, h + .8, .16], [0, h + .8, -d], [-w / 2 - .2, h, -d]); up([w / 2 + .2, h, .16], [0, h + .8, .16], [0, h + .8, -d], [w / 2 + .2, h, -d]); } else { rf(); const a = [-w / 2 - .15, h + .05, .2], b = [w / 2 + .15, h + .05, .2], c = [w / 2 + .15, h + .05, -d], e = [-w / 2 - .15, h + .05, -d], p = [0, h + .75, -w * .45], q = [0, h + .75, -d]; up(a, b, p); up(b, c, q, p); up(e, a, p, q); } G.pop(); }
  for (const [u, v, a, b, y] of [[-5.6, -4.6, 1.35, 1, 64], [3.4, -6.6, .9, .7, 62.6]]) { br().box(u, y - 2.8, v, a, 5.6, b).box(u, y - .25, v, a + .12, .22, b + .12); G.set('#6d655c', .95, 0, 0, 5).box(u, y + .03, v, a - .1, .08, b - .1); } G.set('#4a4d50', .5, .5).cyl(1, 65, -.9, .16, 1, 8);
  // porches: brick pedestals, paired columns, an entablature with dentils, white balusters
  const cols = (P, y0, y1) => { for (const [u, v, du, dv] of P) { br().box(u, (47.6 + y0 + .95) / 2, v, .3 + Math.abs(du) * 2, y0 + .95 - 47.6, .3 + Math.abs(dv) * 2 + .1); wh().box(u, y0 + 1, v, .4 + Math.abs(du) * 2, .1, .4 + Math.abs(dv) * 2 + .1); for (const s of [-1, 1]) G.cyl(u + s * du, (y0 + 1.05 + y1) / 2, v + s * dv, .13, y1 - y0 - 1.05, 10, .86).box(u + s * du, y1 - .07, v + s * dv, .34, .14, .34).cyl(u + s * du, y0 + 1.1, v + s * dv, .16, .12, 10); } };
  const rails = (P, y, h = .85) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (!a || !b) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / .2); wh().bar([a[0], y + h, a[1]], [b[0], y + h, b[1]], .07).bar([a[0], y + .12, a[1]], [b[0], y + .12, b[1]], .05); for (let k = 1; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; G.bar([x, y + .12, z], [x, y + h * .5, z], .028, 4, 1.5, true).bar([x, y + h * .5, z], [x, y + h, z], .042, 4, .65, true); } } };
  const posts = (P, y) => { for (const [u, v] of P) wh().box(u, y + .5, v, .24, 1, .24).box(u, y + 1.04, v, .3, .08, .3).sph(u, y + 1.14, v, .1, 8, 6); };
  G.set('#8d8a83', .9, 0, 0, 5).box(-.4, F - .12, 9.85, 13.4, .24, 3.5); br().box(-.4, 47.9, 9.8, 13.1, 1.9, 3.3); wh().box(-.4, 52.66, 11.45, 13.2, .72, .42).box(-6.8, 52.66, 9.7, .42, .72, 3.5).box(6, 52.66, 9.85, .42, .72, 3.3).box(-.4, 52.98, 9.95, 13.7, .12, 3.9); G.set('#b9c4c0', .9).box(-.4, 52.88, 9.8, 13, .06, 3.2); wh('#d6d0c2'); for (let u = -6.9; u < 6.3; u += .3) G.box(u, 52.84, 11.7, .14, .13, .1); for (let v = 8.4; v < 11.6; v += .3) G.box(-7.05, 52.84, v, .1, .13, .14).box(6.25, 52.84, v, .1, .13, .14);
  cols([[-6.35, 11.25, .22, 0], [-1, 11.25, .22, 0], [2.2, 11.25, .22, 0], [5.7, 11.25, .22, 0]], F, 52.32); const top = [[-6.75, 7.9], [-6.75, 11.5], [-3.8, 11.5], [-.4, 11.5], [2.9, 11.5], [6, 11.5], [6, 8.4]]; rails(top, 53.04); posts(top.slice(1), 53.04); rails([[-6.6, 8], [-6.6, 11]], F); rails([[-5.9, 11.3], [-1.4, 11.3]], F); rails([[2.6, 11.3], [5.3, 11.3]], F); rails([[5.9, 11.1], [5.9, 8.4]], F); for (let i = 0; i < 6; i++) G.set('#a79f92', .92, 0, 0, 15).box(.6, F - .17 * (i + 1) - .5, 11.75 + i * .32, 2.7, 1, .34);
  G.set('#8d8a83', .9, 0, 0, 5).box(-10.7, F - .12, 2, 2.9, .24, 6.6); br().box(-10.7, 47.9, 2, 2.7, 1.9, 6.3); wh().box(-11.95, 52.6, 2, .42, .66, 6.9).box(-10.7, 52.6, -1.25, 2.9, .66, .42).box(-10.7, 52.6, 5.25, 2.9, .66, .42); wh('#d6d0c2').box(-10.8, 52.96, 2, 3.2, .1, 7.2); cols([[-11.85, -.95, 0, .22], [-11.85, 4.95, 0, .22]], F, 52.28); rails([[-11.9, 1.2], [-11.9, 4.5]], F); rails([[-11.5, 5.2], [-9.7, 5.2]], F); rails([[-11.5, -1.2], [-10.2, -1.2]], F);
  roofU(-12.5, -7.6, -1.75, 5.75, 52.98, 54.55, 0, 0); wh().tri([-12.2, 53, -1.5], [-12.2, 53, 5.5], [-12.2, 54.42, 2]); wh('#c9c4b6'); for (let v = -.6; v < 4.9; v += .42) { const t = 54.42 - Math.abs(v - 2) / 3.5 * 1.42; if (t > 53.15) G.box(-12.22, (53 + t) / 2, v, .05, t - 53, .05); } for (const y of [53.35, 53.72, 54.05]) G.box(-12.22, y, 2, .05, .05, (54.42 - y) / 1.42 * 7); for (const s of [-1, 1]) wh().bar([-12.42, 52.96, 2 + s * 3.75], [-12.42, 54.56, 2], .1);
  for (const [u, v] of [[-8.85, -1.98], [-3.72, 5.35], [6.42, 7.9], [-8.95, 2.45]]) wh('#d9d5ca').cyl(u, (47.9 + E) / 2, v, .055, E - 47.9, 6); G.pop(); add(G, 0, 0, 0).name = 'laurel_terrace';
}
// Hotel tower on Church Avenue, from photographs taken across World's Fair Park:
// a deep concrete grid down both long sides (matching window type 7 in facade.js) and blank ends.
// Colors follow the 2024 repaint: pink west end, pale gray beside it, light ledges over dark window bands.
function gridTower(W, add) {
  const G = new Geo(), r = rng(41), Y0 = 30.3, Y1 = 83.6, H = Y1 - Y0, P = [[24.6, 31.2], [23.1, 27.9], [19.1, 29.6], [13.4, 16.9], [59.4, -3.3], [62.8, 4.3], [65.3, 3.3], [67.7, 8.6], [65.8, 9.4], [67.2, 12.5]], GREY = '#b9b6b0', LEDGE = '#c6b9b4', FIN = '#5b504d';
  // wall from corner i to corner j: a point t meters along, y up, o out
  const wall = (i, j) => { const [a, b] = [P[i], P[j]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; return { L, ry: Math.atan2(-dz, dx), at: (t, y, o) => [a[0] + dx * t - dz * o, y, a[1] + dz * t + dx * o] }; }, tone = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
  // stucco in courses with a thin joint between, from t0(y) to t1(y)
  const courses = (w, c, t0, t1, o, y1 = Y1 - .1, y0 = Y0 - 1, pat = 15) => { const n = Math.round((y1 - y0) / 1.6), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const a = y0 + k * h + .02, b = a + h - .04; G.set(tone(c, .95 + r() * .09), .93, 0, 0, pat).quad(w.at(t0(a), a, o), w.at(t1(a), a, o), w.at(t1(b), b, o), w.at(t0(b), b, o)); } };
  coveredDrive(G, W);
  for (const [i, j] of [[2, 1], [1, 0]]) { const w = wall(i, j); courses(w, GREY, () => 0, () => w.L, .08); }
  // fins and ledges
  { const w = wall(0, 9), n = Math.floor(w.L / 3.7 + .3), cw = w.L / n, nf = Math.floor((H - 4.4) / 3.2 + .5), f = (H - 4.4) / nf; for (let k = 0; k <= n; k++) { const e = k === 0 || k === n, [x, y, z] = w.at(k * cw + (k ? e ? -.3 : 0 : .3), (Y0 + Y1) / 2 - .4, .24); G.set(tone(e ? GREY : FIN, .9 + r() * .12), .92, 0, 0, 15).box(x, y, z, e ? .62 : .36, H + .8, e ? .56 : .3, 0, w.ry); } for (let k = 0; k <= nf + 1; k++) { const [x, y, z] = w.at(w.L / 2, k > nf ? Y1 - .5 : Y0 + 3.2 + k * f + .05, .16); G.set(k > nf ? '#6a6563' : tone(LEDGE, .9 + r() * .12), .92, 0, 0, 15).box(x, y, z, w.L, k > nf ? .9 : .66, .38, 0, w.ry); } }
  // The shaft continues above the coping in the roof frame in hilton.js.
  for (const [i, j] of [[8, 7], [7, 6], [6, 5]]) {
    const w = wall(i, j);
    courses(w, GREY, () => 0, () => w.L, .06, Y1 + 1.2);
  }
  { const w = wall(5, 4); courses(w, GREY, () => 4.4, () => w.L, .08); const [x, y, z] = w.at(2.2, (Y0 + Y1) / 2, .05); G.set('#141b26', .16, .5).box(x, y, z, 4.2, H - .6, .12, 0, w.ry); for (let k = 1; k < 16; k++) { const [a, b, c] = w.at(2.2, Y0 + k * H / 16, .12); G.set('#2b2f36', .5, .4).box(a, b, c, 4.2, .22, .08, 0, w.ry); } for (const t of [.12, 2.2, 4.28]) { const [a, b, c] = w.at(t, (Y0 + Y1) / 2, .12); G.box(a, b, c, .09, H - .6, .08, 0, w.ry); } courses(wall(9, 8), GREY, () => 0, () => wall(9, 8).L, .08); }
  add(G, 0, 0, 0).name = 'church_avenue_tower';
}
// TVA roof signs. The 2016 scan resolves the east cabinet. The west sign
// stands above the 103.6 m parapet in the 2025 photograph from Market Square.
// Raised metal letters on both panels stand out from the enamel.
function boards(add) {
  const G = new Geo(), t = 24.3 * Math.PI / 180;
  const letter = points => G.plate(points, .08, .015, 0, 0, .455);
  for (const [x, z, u] of [[-19.35, -357, 26.2], [58.45, -391.95, 16.8]]) {
    G.push(x, 0, z, 0, t).push(u, 101.38, -7.95);
    // The June 2025 fountain view puts orange UT initials on the east tower.
    const campus = x > 0;
    G.set('#cdcfcf', .5, .1).box(0, 0, 0, 6.8, 6.8, .7)
      .plate([[-.34, 3.38], [.32, 3.38], [.32, 3.87]], 6.7, .012, 0, 0, 0, 0, Math.PI / 2)
      .set(campus ? '#353d43' : '#142653', .51, .14, .08).box(0, 0, .36, 5.62, 5.62, .08)
      .set(campus ? '#ed781e' : '#eeeef2', .57, .04, .36);
    if (campus) {
      letter([[-2.24, 1.57], [-1.55, 1.57], [-1.55, -.38], [-1.31, -.6],
        [-.84, -.6], [-.64, -.38], [-.64, 1.57], [.05, 1.57],
        [.05, -.63], [-.54, -1.29], [-1.66, -1.29], [-2.24, -.63]]);
      letter([[.22, 1.57], [2.27, 1.57], [2.27, .87], [1.59, .87],
        [1.59, -1.29], [.9, -1.29], [.9, .87], [.22, .87]]);
    } else {
      letter([[-2.36, 2.32], [-.82, 2.32], [-.82, 2.02], [-1.16, 2.02],
        [-1.16, -2.26], [-1.9, -2.26], [-1.9, 2.02], [-2.36, 2.02]]);
      letter([[-.78, 2.32], [-.05, 2.32], [.18, .12], [.6, 2.32], [.88, 2.32],
        [.09, -2.26], [-.19, -2.26]]);
      letter([[.52, -2.26], [1.17, 2.32], [1.73, 2.32], [2.34, -2.26], [1.65, -2.26],
        [1.27, 1.05], [.85, -2.26]]);
    }
    G.pop().pop();
  }
  add(G, 0, 0, 0).name = 'tower_boards';
}
export function civic(W, add) { ballCourts(W, add); gridTower(W, add); boards(add); terrace(W, add); station(W, add); cityHall(W, add); candy(W, add); courthouse(W, add); federal(W, add); shed(W, add); landing(W, add); }
