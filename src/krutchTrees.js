// Trees and planting in Krutch Park. Tops and crown widths come from the
// 2016 survey, trunks from its low returns, and evergreen, red and white
// crowns from the April 2021 aerial. [u, v, top, crown radius, kind].
import { world } from './krutchGround.js';
import { footing } from './krutchBanks.js';
import { CREEK, roses } from './krutchFixtures.js';
import { rng } from './common.js';

const EVERGREEN = [.3, .34, .062], RED = [.985, .46, .085], OAK = [.262, .3, .098];
const crowns = [
  // By Union Avenue and along the raised bank
  [28.2, 19.8, 51.2, 5.2], [32.5, 41.1, 53.6, 6.6], [36.1, 37.3, 55.4, 5.2], [36, 44.6, 55.2, 6],
  [35.2, 27.3, 46.7, 4.2, EVERGREEN], [36.5, 48.4, 46.4, 2.9, EVERGREEN], [36.7, 52.4, 47.1, 3.1, EVERGREEN], [36.4, 56.4, 46, 2.8, EVERGREEN],
  // The parking lot, its south wall and the alley
  [55.1, 44.6, 56.5, 6.8], [58.9, 46.6, 56.9, 5.6], [58.6, 54.4, 56.2, 6.2], [41.3, 58.2, 54.6, 6],
  [43.9, 64, 56.4, 4.4], [50.1, 62.7, 56.2, 6.2], [47.2, 64.4, 54.6, 4.6], [58.9, 71.6, 52.9, 4.6],
  // Round the stream and toward Market Street
  [22.8, 62.9, 51.2, 5.4], [30.2, 72.2, 53.8, 3.9], [36.9, 71.6, 55.4, 5], [35.3, 79.9, 52.4, 5.2], [46.4, 77.9, 54.3, 6],
  [43.6, 102, 47.4, 2.6],
  // The lawn of the extension: two rows by the building on the north
  // side, one by the Holston. The last row has grown since the survey.
  [68.6, 51.4, 48.6, 3.6, OAK], [77, 51.6, 47.4, 3.4, OAK], [85.6, 51.6, 51, 4.4, OAK], [94.6, 52.4, 51.5, 4.4, OAK], [103.6, 52.2, 51.8, 4.2, OAK],
  [68, 62.2, 47.9, 3.4, OAK], [76.6, 61.6, 50.4, 4.2, OAK], [94.5, 61.6, 49.8, 4.6, OAK], [103.8, 61.2, 48.8, 3.5, OAK],
  [68, 90, 46.6, 2.9, OAK], [76.6, 90, 46.8, 2.9, OAK], [85, 90, 47.7, 2.9, OAK], [93.6, 90, 46.8, 2.9, OAK], [103.2, 90, 46.7, 2.8, OAK]
];

// Mapped crowns that the list replaces. trees.js drops them after their
// random draws, so no other tree in the city changes. Two of them leave
// mulch pits in the ground map: see fillKrutchPits in krutchGround.js.
const mapped = new Set(['165.4,-200.1', '184.9,-177.5', '175.4,-173.4', '164.5,-169.4', '207.6,-212.2', '193.5,-197.2', '164.6,-157.6', '178.7,-157.5']);
export const replacedInKrutch = (x, z) => mapped.has(x + ',' + z);
// Two mapped trees whose crowns lean over the paths. trees.js draws them
// with their roots in the beds along Market, at these map coordinates.
const rooted = { '135.4,-209.8': [130.97, -207.87], '144.8,-181.6': [143.15, -180.16] };
export const rootInKrutch = (x, z) => rooted[x + ',' + z];

export const krutchCrowns = W => crowns.map(([u, v, top, r, tint]) => {
  const [x, , z] = world(u, 0, v);
  return [x, z, top, r, footing(W, u, v), tint];
});

// Small trees with several leaning stems: crape myrtles round the lower
// pond, two dogwoods by Union and two red Japanese maples.
// [u, v, top, crown radius, height of the foliage, color]
export const ornamentals = [[31.4, 87.5, 42.9, 2.6, 38.1], [32.9, 84, 43.1, 2.5, 38.2], [33.4, 89.3, 42.4, 2, 38],
  [45.3, 86.3, 44.4, 2.5, 38.4], [41.9, 93, 43.4, 2.4, 38.3], [39.4, 94.7, 42.8, 2.1, 38.1],
  [27.4, 18.6, 42.2, 2.5, 38.6], [40, 21.9, 42.8, 2.7, 39.7], [31.7, 31.1, 42, 2.9, 38.9, RED], [37.8, 81.5, 42.4, 3.4, 37.7, RED]];
const branches = ([u, v, top, r, low], k) => {
  const rand = rng(510 + k), n = 4 + k % 2, turn = rand() * 6.283;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + i / n * 6.283 + (rand() - .5) * .5, q = r * (.44 + rand() * .16);
    return [u + Math.cos(a) * q, low + (top - low) * (.3 + rand() * .14), v + Math.sin(a) * q, a];
  });
};
export function krutchStems(W, g) {
  ornamentals.forEach((tree, k) => {
    const [u, v, top, r, low] = tree, y = footing(W, u, v) - .08;
    // smooth bark, without the seams of a tiled pattern
    g.set('#857565', .86, 0, 0, 5);
    for (const [a, h, b, angle] of branches(tree, k)) {
      const foot = [u + Math.cos(angle) * .13, y, v + Math.sin(angle) * .13];
      const knee = [u + (a - u) * .42, y + (h - y) * .56, v + (b - v) * .42];
      g.bar(foot, knee, .062, 7, .8).bar(knee, [a, h, b], .049, 6, .55);
      for (const s of [-1, 1]) g.bar(knee, [u + Math.cos(angle + s * .7) * r * .66, h + .5, v + Math.sin(angle + s * .7) * r * .66], .031, 5, .5);
    }
  });
}

export function krutchShrubs(W) {
  const rand = rng(77), out = [];
  const put = (u, v, h, r, tint, y = footing(W, u, v), more) => { const [x, , z] = world(u, 0, v); out.push([x, z, y + h, r, y, tint, more]); };
  // Beds at Union and by the measured lamp, from the survey's low returns
  for (const [x, z, top, r] of [[129.11, -208.34, 37.67, .81],
    [130.2, -209.15, 37.42, .71], [132.17, -206.65, 37.39, .61], [132.07, -215.67, 37.82, .84], [132.44, -216.64, 37.56, .76],
    [132.66, -217.25, 37.62, .71], [134.45, -217.63, 37.48, .83], [144.34, -180.55, 37.06, .49], [144.32, -175.92, 36.99, .47]]) {
    const y = W.groundAt(x, z);
    out.push([x, z, top, r, y]);
  }
  // Foliage of the small trees. All of them are bare in winter.
  const falls = { falls: true };
  ornamentals.forEach((tree, k) => {
    const [u, v, top, r, low, tint] = tree;
    put(u, v, top - low - .7, r * .74, tint, low + .7, falls);
    for (const [a, h, b] of branches(tree, k)) put(a, b, (top - low) * (.62 + rand() * .16), r * .62, tint, Math.max(low, h - 1.05), falls);
  });
  // Clipped hedges between the alley and the lawn, flat at 37.72
  for (const [a, b, c, d] of [[63.7, 47.6, 65.3, 61.4], [63.7, 87.5, 65.2, 92.9]])
    for (let u = a; u <= c + .01; u += .8) for (let v = b; v <= d; v += .84) {
      const w = u + (rand() - .5) * .16, y = footing(W, w, v);
      put(w, v, 37.72 - y, .66, [.27, .36, .07]);
    }
  // Evergreens in the east bed at Clinch, lower shrubs in the west one
  for (const [u, v] of [[40.7, 99.2], [40.7, 100.1], [41.9, 100.9], [43.1, 101.6], [42.7, 102.9], [43.7, 103.4], [44.6, 103.1], [44.3, 104.6], [43.8, 105.2], [44.8, 104.7]])
    put(u, v, .95 + rand() * .25, .82, [.29, .33, .068]);
  for (const [u, v] of [[34.1, 98.9], [33.4, 99.4], [34.7, 99.9], [33.2, 100.8], [31.2, 101], [32.1, 101.7], [30.5, 102.2], [31.5, 103], [30, 103.6], [31, 104.4], [30.1, 104.5], [30.8, 105]])
    put(u, v, .7 + rand() * .25, .72);
  for (const [u, v, h, r] of roses) put(u, v, h, r, [.25, .32, .085]);
  // Azaleas and liriope in the straw beside the water
  for (const [u, v, h, r, y] of [[28.4, 43.4, .95, .8], [29.75, 46.75, .6, .55], [30.3, 31.6, .8, .7], [31.3, 30.9, .7, .6], [33.6, 30.2, .9, .8],
    [31.75, 51.2, .5, .36, 36.6], [30.95, 55, .5, .36, 36.68], [34.7, 72.4, .7, .7], [39.2, 71.3, .75, .8], [40.6, 70.9, .7, .7], [38.3, 72.4, .65, .7],
    [48.9, 78.6, .7, .7], [49.6, 80.6, .75, .75], [48.9, 84.6, .7, .7], [49.7, 88.6, .75, .75], [53.6, 95.4, .8, .8], [51.8, 99.8, .75, .8], [50.2, 103.2, .8, .8],
    [51.6, 77.1, .55, .6], [54.6, 72.8, .6, .6],
    // Hydrangeas, grasses and low shrubs in the five beds along Market, from the September 2026 photographs
    [20.6, 24.2, .9, .7], [20, 26.7, .8, .6], [23.4, 28.1, .8, .6], [24, 27, .7, .6], [23, 24.3, .8, .6], [24.2, 25.3, .7, .6],
    [20.6, 36.4, 1.05, .7], [20.6, 40.2, 1.1, .7], [20.6, 41.8, .95, .7], [20.7, 33.9, .9, .7], [22.3, 33.6, .8, .7], [23.4, 34.9, .8, .7],
    [20.6, 58.4, .95, .7], [20.6, 62, .95, .7], [20.6, 56.9, .8, .7], [21.7, 54.9, .8, .7], [23.3, 54.6, .7, .6],
    [21.5, 73.6, .7, .7], [23.2, 73.8, .65, .65], [20.6, 70, .8, .7], [20.6, 75.6, .85, .7], [25, 76, .8, .7], [22.2, 77.8, .85, .7], [23.9, 78.6, .7, .65],
    [20.6, 87.8, .8, .7], [20.6, 89.6, .85, .7], [25.6, 83.7, .75, .65], [21.8, 84.2, .75, .65]])
    put(u, v, h, r, undefined, y);
  // Daylilies and liriope along the dry creek
  for (let i = 0; i < 16; i++) {
    const t = i / 15 * (CREEK.length - 1), k = Math.min(CREEK.length - 2, Math.floor(t)), [a, b] = CREEK[k], [c, d] = CREEK[k + 1], s = i % 2 ? 1 : -1, L = Math.hypot(c - a, d - b), o = s * (.8 + rand() * .35);
    put(a + (c - a) * (t - k) - (d - b) / L * o, b + (d - b) * (t - k) + (c - a) / L * o, .34 + rand() * .16, .28 + rand() * .1, [.24, .42, .1]);
  }
  return out;
}
