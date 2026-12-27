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
  // The perimeter stands above the membrane. Follow the two narrow
  // projections and the east step, keeping the coping out of roofUnit.
  const outline = [
    [0, 0], [38, 0], [38, -2.5], [44.7, -2.5], [44.7, 0], [54.6, 0],
    [54.6, 16.9], [59.9, 16.9], [59.9, 54.2], [54.6, 54.2], [54.6, 71.3],
    [45, 71.3], [45, 74.1], [37.8, 74.1], [37.8, 71.3], [0, 71.3]
  ];
  // Mitre the right-angle corners. Widths and finishes are estimates.
  const rim = (offset, y) => outline.map(([x, z], i) => {
    const [px, pz] = outline.at(i - 1), [nx, nz] = outline[(i + 1) % outline.length];
    return [x - offset * Math.sign(nz - pz), y, z + offset * Math.sign(nx - px)];
  });
  const outside = rim(.14, 37.47), inside = rim(.48, 37.47);
  const outerTop = rim(.14, 38.34), innerTop = rim(.48, 38.34);
  const outerCap = rim(.14, 38.41), innerCap = rim(.48, 38.41);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    W.set('#aa9588').quad(outside[i], outerTop[i], outerTop[j], outside[j]);
    W.set('#b6b4ad').quad(inside[j], innerTop[j], innerTop[i], inside[i])
      .quad(outside[i], outside[j], inside[j], inside[i]);
    W.set('#dad9d2').quad(outerTop[i], outerCap[i], outerCap[j], outerTop[j])
      .quad(innerTop[j], innerCap[j], innerCap[i], innerTop[i])
      .quad(outerCap[i], innerCap[i], innerCap[j], outerCap[j]);
  }
  add(W, -708.5, 0, 568.5, .4).name = 'walters_roof_plant';

  // Green Magnet. Both intermediate membranes rise towards the south.
  // Keep the fascia vertical and leave the courtyard notch clear.
  function tier(ring, level) {
    const bottom = ring.map(([x, z]) => [x, 67.76, z]);
    const top = ring.map(([x, z]) => [x, level(z), z]);
    G.set('#aba89f', .87);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      G.quad(bottom[i], top[i], top[j], bottom[j]);
      if (i >= 2) G.tri(bottom[0], bottom[i - 1], bottom[i]);
    }
    G.set('#d4d6d2', .93);
    // Both outlines are visible from the first corner.
    for (let i = 2; i < top.length; i++) G.tri(top[0], top[i], top[i - 1]);
  }
  tier([[133, 25.35], [133, 38.4], [72.1, 38.4],
    [72.1, 35.35], [67, 35.35], [67, 25.35]], z => 68.57 + .01 * (z - 31.5));
  tier([[84.7, 38.38], [121.2, 38.38], [121.2, 53.55], [84.7, 53.55]],
    z => 69.32 + .02 * (z - 46.25));
  add(G, 748.3, 0, -675.6, .531).name = 'green_magnet_roof_tiers';
}
