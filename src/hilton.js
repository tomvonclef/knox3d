import { frame, point } from './hiltonPlan.js';

// Hilton Knoxville. All three roofs use the Church Avenue frame in
// hiltonPlan.js. See references/roof-layouts.md for registrations and levels.
const zinc = '#c8c8bf', gravel = '#80736a', stucco = '#bbb5ae';

// Four walls with a recessed membrane, turned-up edges and metal coping.
// Keep the underside open where it meets the supporting roof.
function enclosure(G, x0, z0, x1, z1, base, roof, lip, wall, finish, fall = 0) {
  const corners = (d, y, drop = 0) => [[x0 + d, y, z0 + d], [x1 - d, y, z0 + d],
    [x1 - d, y - drop, z1 - d], [x0 + d, y - drop, z1 - d]];
  const foot = corners(0, base), edge = corners(0, lip - .1), cap = corners(0, lip);
  const inside = corners(.18, lip), bed = corners(.18, roof, fall);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    G.set(wall, .89, 0, 0, 15).quad(foot[i], edge[i], edge[j], foot[j]);
    G.set(zinc, .65, .16).quad(edge[i], cap[i], cap[j], edge[j])
      .quad(cap[i], inside[i], inside[j], cap[j]);
    G.set('#716e68', .87).quad(bed[j], inside[j], inside[i], bed[i]);
  }
  G.set(finish, .95, 0, 0, 5).quad(...bed.reverse());
}

export function hilton(G, put, y) {
  enclosure(G, -10.05, -7.1, -1.48, 1.25, y, 88.95, 89.4, '#ae9485', gravel, .15);
  // The outer three sides follow the projecting end bay, inside its coping.
  enclosure(G, 21.6, -.25, 26.87, 5.43, y, 86.85, 87.4, stucco, gravel);
  enclosure(G, -5.6, 3.7, -2.8, 8.55, y, 86.48, 86.61, stucco, '#dad9d0');
  for (let u = -5.2; u < -3; u += .4) G.set(zinc, .6, .2).box(u, 86.51, 6.12, .046, .06, 4.46);

  // Vented panels on the service side. Spacing and slat depth estimated.
  for (const x of [-8.2, -5.8, -3.4]) {
    G.set('#514f4a', .8).box(x, 86.4, 1.28, 1.83, 1.74, .06);
    G.set('#98948b', .65, .23);
    for (let i = 0; i < 9; i++) G.box(x, 85.64 + i * .185, 1.35, 1.77, .064, .14, .42);
  }
  // Low runs across the ballast and the short returns at the vent heads.
  G.set('#a6a69d', .73, .2);
  for (const [u, v, w, d] of [[-15.5, 2, 11.4, .24], [10, -2.15, 23, .27],
    [-9.92, 1.56, .24, .64], [10.6, 1, .22, 6.03], [18, -1.1, .23, 1.9], [-14, 3.03, .2, 1.87]]) {
    G.box(u, y + .1, v, w, .2, d);
  }
  for (const [u, v, k] of [[-21, 2, .86], [-14, 4, .91], [10.6, 4, .84], [18, 0, 1.2]]) put('mush', u, v, 0, k);
  for (const [u, v] of [[-10.4, 3.1], [-8.4, 3.1], [-.5, 5.4], [1.3, 5.4]]) put('cond', u, v, 0, 1.18, 1.24);
}

export function hiltonPodium(G, put, y) {
  // Pool sits below the pale coping. Leave a clear walking strip around it.
  const pool = [[-18.7, -30], [-18.1, -30.6], [-8, -30.6], [-7.4, -30],
    [-7.4, -26.1], [-8, -25.5], [-18.1, -25.5], [-18.7, -26.1]];
  const water = pool.map(([u, v]) => [u, y + .035, v]);
  for (let i = 0; i < pool.length; i++) {
    const j = (i + 1) % pool.length, [u, v] = pool[i], [x, z] = pool[j];
    if (i > 0 && j) G.set('#248fb7', .24, .12).tri(water[0], water[j], water[i]);
    G.set('#e6e1d4', .85).box((u + x) / 2, y + .075, (v + z) / 2,
      Math.hypot(x - u, z - v), .15, .28, 0, Math.atan2(v - z, x - u));
  }
  enclosure(G, -24.3, -33.7, -21.9, -24.5, y, 45.12, 45.55, stucco, zinc);
  enclosure(G, -4.9, -27.4, 29, -8.85, y, 43.45, 44.15, stucco, '#a5a39e');
  for (const [u, v, size] of [[-2.5, -14.8, 1.5], [11.4, -18.6, 1.24]]) put('rtuS', u, v, 0, size, size, 43.45);
  for (const u of [.8, 23.6]) for (const v of [-22, -12.8]) put('cond', u, v, 0, 1, 1.1, 43.45);
  for (const [u, v] of [[31.4, -11.6], [41, -18.3], [45, -9.6], [32, -29]]) put('mush', u, v);
}

// The 2025 aerial shows the densest groups on the west half. Leave
// both end turns free. Append after the city shuffle to preserve its seed.
const stall = i => -29 + i * 2.69;
export function hiltonParking() {
  const spots = [];
  for (const [v, occupied] of [[-49.5, [0, 1, 2, 3, 4, 5, 7, 8, 11, 13, 19]],
    [-37.2, [1, 2, 4, 5, 6, 10, 12, 16, 17]]]) {
    for (const i of occupied) spots.push([...point(stall(i + .5), v), frame[2] + (i % 3 ? 0 : Math.PI), 39.1]);
  }
  return spots;
}

export function hiltonGarage(G, put, y) {
  enclosure(G, -36.5, -70.1, 45.5, -52.5, y, 40.67, 40.9, stucco, '#d7d7d0', .13);
  enclosure(G, -39.3, -39.4, -31.8, -34.6, y, 42.7, 43, stucco, '#ada8a0');
  enclosure(G, 45.3, -42, 49, -34.7, y, 42.73, 43, stucco, '#aeaaa2');
  // Stall paint is a single face. The aisle and the end turns remain open.
  G.set('#dfdfd2', .94);
  for (const v of [-52.1, -39.6]) for (let i = 0; i <= 22; i++) {
    const u = stall(i), h = y + .025;
    G.quad([u, h, v], [u, h, v + 4.95], [u + .1, h, v + 4.95], [u + .1, h, v]);
  }
}
