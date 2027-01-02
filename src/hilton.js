import { frame, garage, point, rampHeight } from './hiltonPlan.js';

// Hilton Knoxville. All three roofs use the Church Avenue frame in
// hiltonPlan.js. See references/roof-layouts/downtown.md for registrations and levels.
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
const stall = i => -27.55 + i * 2.69;
export function hiltonParking() {
  const spots = [];
  for (const [v, occupied] of [[-49.3, [0, 1, 2, 3, 4, 5, 7, 8, 11, 13, 19]],
    [-37.2, [1, 2, 4, 5, 6, 10, 12, 16, 17]]]) {
    for (const i of occupied) spots.push([...point(stall(i + .5), v), frame[2] + (i % 3 ? 0 : Math.PI), garage.low]);
  }
  // Only the western end of the higher row shows a vehicle.
  spots.push([...point(stall(.5), -55.55), frame[2], 40.6]);
  return spots;
}

// The top two parking levels share a landing at each end. Slabs stop at
// the ramps so the lower lanes can pass under the Clinch Avenue deck.
export function hiltonGarage(G, put, y) {
  const { west, east, north, south, mouth, landing, edge, lanes } = garage;
  const left = lanes[0][2], right = lanes[1][2];
  const concrete = '#bbb9b2', light = '#d5d5cf', stripe = '#f5f4e6';
  const slab = (a, b, v, z, h, k = h) =>
    G.quad([a,h,v], [a,k,z], [b,k,z], [b,h,v]);
  G.set(light, .9, 0, 0, 5);
  slab(west, east, north, mouth, 40.68, 40.6);
  slab(left, right, mouth, edge, 40.6, 40.54);
  G.set(concrete, .94, 0, 0, 5);
  slab(west, east, landing, south, y);
  slab(left, right, edge, landing, y);

  // A divider closes the exposed difference in level and rises above
  // both lanes. Its sloped cap runs down to the shared turnaround.
  function divider(u, v, z, h, k, bottom) {
    const a = u - .1, b = u + .1;
    G.set('#aca9a1', .89);
    G.quad([a,bottom,v], [a,bottom,z], [a,k,z], [a,h,v]);
    G.quad([b,bottom,z], [b,bottom,v], [b,h,v], [b,k,z]);
    G.quad([a,bottom,z], [b,bottom,z], [b,k,z], [a,k,z]);
    G.quad([b,bottom,v], [a,bottom,v], [a,h,v], [b,h,v]);
    G.set(zinc, .71, .11);
    slab(a, b, v, z, h, k);
  }
  for (const [outer, split, inner] of lanes) {
    const lo = rampHeight(mouth, true), hi = rampHeight(mouth, false);
    G.set(light, .93, 0, 0, 5);
    slab(Math.min(inner, split), Math.max(inner, split), mouth, landing, hi, y);
    const a = Math.min(outer, split), b = Math.max(outer, split);
    G.set(concrete, .93, 0, 0, 5);
    slab(a, b, mouth, landing, lo, y);
    // Set the dark back well behind the lip, with a ceiling and paved floor.
    slab(a, b, mouth - 5, mouth, lo);
    G.set('#45484a', .96);
    slab(a, b, mouth, mouth - 5, hi - .28);
    G.set('#22252a', .98).quad([a,lo,mouth-5], [b,lo,mouth-5],
      [b,hi-.28,mouth-5], [a,hi-.28,mouth-5]);
    const side = split + Math.sign(outer - split) * .1;
    const [v0, v1] = outer < split ? [mouth - 5, mouth] : [mouth, mouth - 5];
    G.set('#696762', .92).quad([side,lo,v0], [side,lo,v1], [side,hi-.28,v1], [side,hi-.28,v0]);
    G.set(stucco, .88).quad([a,hi-.28,mouth], [b,hi-.28,mouth], [b,hi,mouth], [a,hi,mouth]);
    G.box((a+b)/2, hi + .53, mouth - .12, b-a, 1.08, .24);
    G.set('#e8dfc6', .44, .08, .48).box((a+b)/2, hi-.34, mouth-1.4, 1.35, .12, .21);
    divider(split, mouth, landing, 41.66, 40.12, lo);
    divider(inner, mouth, landing, 41.66, 40.12, y);
  }
  // Raised edge between the two rows of cars, with a separate coping.
  G.set(stucco, .88);
  G.quad([left+.1,y,edge], [right-.1,y,edge], [right-.1,41.53,edge], [left+.1,41.53,edge]);
  G.quad([right-.1,40.54,edge-.28], [left+.1,40.54,edge-.28],
    [left+.1,41.53,edge-.28], [right-.1,41.53,edge-.28]);
  G.set(zinc, .65, .16).box((left+right)/2, 41.58, edge-.14, right-left-.2, .1, .32);

  // Offset west stair head and the smaller, square east enclosure.
  enclosure(G, -39.48, -37.1, -31.8, -34.59, y, 42.93, 43.13, stucco, '#ada8a0');
  enclosure(G, -34.6, -38.85, -31.8, -37.12, y, 42.88, 43.06, stucco, '#ada8a0');
  enclosure(G, 45.3, -39.3, 49, -34.62, y, 42.9, 43.12, stucco, '#aeaaa2');
  // Paint follows the crossfall on both rows of the upper deck.
  G.set(stripe, .94);
  for (let i = 0; i <= 24; i++) {
    const u = stall(i);
    slab(u, u + .1, -52, -47.05, y + .025);
    slab(u, u + .1, -39.6, -34.65, y + .025);
    slab(u, u + .1, -70.1, -65.1, 40.702, 40.669);
    slab(u, u + .1, -57.9, -52.95, 40.619, 40.572);
  }
}
