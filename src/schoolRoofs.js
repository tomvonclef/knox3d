// Local metres from the northwest corners. See references/school-terrace.md.
import { Geo } from './common.js';

export function schoolPart([rings, , top, , seed]) {
  const x = rings[0][0];
  if (seed === 142) {
    if (x === -6516 && top === 375) return 'walters';
    if ((x === -6713 && top === 414) || (x === -6752 && top === 415)) return 'plant';
  }
  if (seed === 795) {
    if (x === 7678 && top === 678) return 'green';
    if (x === 7950 && top === 718) return 'upper';
  }
}

export function schoolRoofs(add) {
  const W = new Geo(), G = new Geo();
  // Walters. The darker base and folded lip are estimates. Leave daylight
  // between the individual casings, especially at the centre of the roof.
  function unit(a, b, c, d, top, duct = false) {
    const x = (a + b) / 2, z = (c + d) / 2, w = b - a, depth = d - c;
    W.set('#60625f', .8).box(x, 37.63, z, w - .18, .34, depth - .18);
    const casing = () => {
      W.set('#b2b0a8', .57, .22).box(x, (37.78 + top) / 2, z, w, top - 37.78, depth);
      W.set('#d2d1c9', .55, .2).box(x, top, z, w + .09, .09, depth + .09);
    };
    if (duct) casing();
    else W.roofUnit(casing);
  }
  for (const run of [
    [7, 10.6, 14, 22, 40.7], [11, 21.8, 16, 21, 41.45], [23, 29, 16, 21, 41.45],
    [14, 20, 12.5, 15, 40.65], [30, 39, 16, 19, 40.5], [32, 34.5, 10, 15.5, 40.6],
    [21, 25, 27.6, 32, 43.55], [29, 33, 27.6, 32, 43.55],
    [7.5, 11, 52, 58, 40.55], [12, 22, 49, 51.6, 41.46], [14, 21, 46.8, 48.8, 41.46],
    [12, 22, 54, 57, 41.46], [23, 32, 53, 55.5, 40.6], [36, 38.5, 51, 58, 40.6],
    [44, 53, 55, 57.6, 41.4], [47, 54, 47.5, 50, 40.6],
    [51, 57.5, 23.5, 25, 39.5], [52, 57.5, 27, 29, 39.5], [51, 57.5, 33, 37, 39.5],
    [39, 40.6, 25, 47, 38.7, true], [43.3, 44.7, 26, 47, 38.7, true]
  ]) unit(...run);
  add(W, -708.5, 0, 568.5, .4).name = 'walters_roof_plant';

  // Green Magnet. Two intermediate membranes between the low west
  // wing and the high L. The fascia returns down to the common roof.
  function tier(a, b, c, d, top) {
    const x = (a + b) / 2, z = (c + d) / 2;
    G.set('#aba89f', .87).box(x, (67.76 + top) / 2, z, b - a, top - 67.76, d - c);
    G.set('#d4d6d2', .93).box(x, top - .04, z, b - a + .08, .08, d - c + .08);
  }
  tier(70, 133, 25.35, 38.4, 68.57);
  tier(84.7, 121, 38.4, 53.45, 69.32);
  add(G, 748.3, 0, -675.6, .531).name = 'green_magnet_roof_tiers';
}
