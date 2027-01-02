// Street trees missing from trees.dat: crowns measured beside the curbs in the 2025 NAIP aerial (public domain), heights from the LiDAR.
import { Geo } from './common.js'; import { busTrees } from './busstation.js';
// x, z, height and crown radius in decimeters, the crown's color as 4-bit RGB, and 1 where it stands in grass
const T6 = [-28,-6678,71,31,2456,0,-518,-3248,58,25,1655,0,-342,-1442,70,25,2166,0,-78,-542,62,21,2199,0,-572,2432,72,43,1926,0,-508,2558,76,35,2182,0,-398,2752,59,34,2726,0,1322,-7958,66,23,2457,0,58,-6748,72,31,3001,0,158,-6618,75,31,2729,0,70,-6553,76,35,2455,0,258,-6492,76,32,2711,0,168,-6428,80,37,2455,0,344,-6376,75,35,2183,0,272,-6298,70,35,2455,0,454,-6241,76,35,2199,0,1668,-6178,61,40,2183,0,368,-6172,73,37,2183,0,548,-6124,75,35,2455,0,458,-6042,73,37,2456,0,1538,-6012,66,23,2729,0,642,-5998,71,34,2455,0,1728,-5972,83,35,2183,0,562,-5922,72,33,2728,0,742,-5859,73,35,2199,0,642,-5798,74,40,2455,0,1392,-5642,59,30,2183,0,750,-5634,79,35,2167,0,862,-5632,64,30,2183,0,952,-5502,71,37,2455,1,987,-5357,78,35,2455,0,228,-4892,75,27,1926,0,708,-4762,70,25,1910,0,1122,-3852,66,23,2728,0,772,-3612,57,27,1909,0,352,-1838,70,25,2456,0,278,-1808,70,25,2439,0,1098,-992,70,25,1654,0,858,-878,81,30,1126,0,748,-838,96,37,1382,0,562,-722,70,25,1927,0,2112,-132,81,30,2711,0,138,662,150,63,1654,0,2108,662,89,34,2199,0,208,712,134,55,1654,0,1438,808,100,39,2198,0,1468,902,70,25,2455,0,1362,912,154,65,2198,0,1452,962,100,39,3000,0,1352,1118,75,27,2728,0,1562,1248,57,25,2455,1,1572,1662,41,26,2712,0,1778,1688,70,25,2712,0,2008,2168,75,27,2199,1,2522,3312,76,43,2198,1,5072,-7848,62,21,2729,1,4362,-7588,74,35,2199,1,3118,-7072,66,23,2200,1,2942,-5692,87,33,2730,0,3178,-5608,62,21,2184,1,3328,-5218,92,35,1943,1,3388,-4992,134,55,1654,0,2698,-4108,89,34,2729,0,2732,-4052,73,26,2456,0,2748,-4018,73,26,2472,0,3992,-3688,81,30,2728,0,4692,-2458,66,23,2472,1,4802,-2058,59,23,2729,1,4882,-1782,89,21,1637,1,3732,-1762,127,52,2711,1,4908,-1608,100,39,1927,0,4498,-1568,54,37,2455,1,5108,-1162,75,27,2728,0,3312,-142,66,23,2728,0,5108,538,36,23,2167,0,3818,932,62,21,2456,0,4188,1768,78,23,1927,0,4032,1962,102,40,1654,1,5028,2658,73,26,3001,1,5148,-7558,110,44,2729,1,5172,508,59,19,1366,0];
// Market Square: the oaks of the south grove, at the crowns the LiDAR measured, and the big four by the stage. Along the square, across it, height, crown radius, color, 1 in grass
const T7 = [[98, -15.6, 18.7, 7.8, 0x896, 1], [100, -4.4, 16.4, 6.4, 0x895, 1], [86, -14, 18.4, 7.4, 0x9a6, 1], [89.5, -4.2, 18.7, 7.8, 0x996, 1], [72.5, -13.6, 17.6, 6.8, 0x9a6, 1], [74.5, -4, 18.8, 7.6, 0x896, 1]];
// the beds between the stage and the fountain: two columns, square with the Square
const BEDS = [
  [-1.02, -14.08, 7.5, 4.35, 0x8a5, 0], [13.38, -14.11, 7.7, 4.53, 0x895, 0],
  [26.91, -14.29, 8.85, 4.12, 0x8a5, 0], [13.25, -1.08, 8.1, 4.67, 0x895, 0],
  [26.66, -.89, 8.75, 3.96, 0x9a6, 0]
], sqm = ([u, v, h, r, c, g]) => [Math.round((78 + .41 * u + .912 * v) * 10), Math.round((-326 + .912 * u - .41 * v) * 10), h * 10, r * 10, c, g];
// Henley Street by the Crossover: the medians, the verges, the paved strip under the store's canopy and the convention center's plaza
T6.push(...[-1320,290,98,65,2457,1,-1275,360,98,65,2456,1,-1222,455,42,16,2454,1,-1170,540,126,60,2201,1,-1125,650,88,55,2455,1,-1100,740,61,26,2455,1,-1110,100,144,45,2455,0,-1130,220,126,30,2455,0,-1030,330,33,22,2455,0,-1050,385,39,14,2455,0,-1083,330,27,10,2454,0,-1082,415,29,11,2455,0,-1042,500,27,12,2455,0,-1010,575,27,12,2455,0,-945,545,33,22,2456,0,-972,650,26,9,2455,0,-950,690,30,12,2455,0,-830,740,107,45,1945,0,-770,790,142,35,2456,0,-1590,450,38,25,2456,0,-1540,490,63,42,2455,0,-1545,430,61,26,2456,0,-480,2180,61,26,2457,1,-455,2240,50,20,2456,1,-448,2290,39,14,2456,1,-405,2365,33,11,2455,1,-360,2450,27,8,2455,1,-280,2570,88,40,2457,1,-250,2630,69,30,2455,1,-1925,-540,42,28,1945,1,-1880,-430,48,32,1945,1,-1850,-360,38,25,2455,1,-1800,-250,54,36,1689,1,-1755,-150,58,25,2200,1,-1710,-50,54,22,2201,1,-1680,20,61,26,2201,1,-1605,-860,45,30,2457,1,-1565,-750,34,22,2457,1,-1495,-595,39,26,2201,1,-1520,-660,31,16,2456,1,-1455,-540,30,20,2457,1,-1400,-390,37,13,2456,1,-1380,-340,42,16,2456,1,-1335,-275,52,30,2456,1,-1775,-720,42,22,2201,1,-1742,-635,46,24,2201,1,-1702,-563,56,23,2201,1,-1672,-490,44,26,2201,1,-1638,-420,48,26,1945,1,-1568,-260,48,32,2201,1,-1540,-185,39,12,2456,1,-1865,-885,27,8,2455,1,-1805,-780,27,8,2455,1]);
T6.push(...T7.concat(BEDS).flatMap(sqm)); const pitted = T6.length / 6 - BEDS.length, oaks = pitted - T7.length;
export const bedSpots = BEDS.map(([u, v]) => [u, v]).concat([[52.6, -14.9]]);
// tall grasses in rows, in the beds round the hotel on Clinch: [x, z, height, ground, 2 for a dry gold]
export const grasses = (() => { const o = [], B = [[[-206.4, 2.4], [-203.5, .4], [-196, 5], [-190.8, 16.4], [-192.4, 23], [-199.6, 26]], [[-181.6, 1.4], [-172.4, -3.4], [-168.2, 3.6], [-166.2, 8.4], [-172.9, 15.7], [-181.2, 9]], [[-192.1, 7.8], [-187.9, 10.7], [-188.2, 16.2]], [[-183.4, 15.3], [-176.8, 18.4], [-184.8, 21.9]], [[-231, 61.6], [-227, 59], [-213.4, 53.4], [-212.8, 55.6], [-222, 62], [-228, 63.6]]], inn = (p, x, z) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
  for (let i = -62; i < 24; i++) for (let j = -26; j < 62; j++) { const f = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1, x = -186 + (.92 * i + .39 * j) * 1.1 + (f - .5) * .4, z = 10 + (.92 * j - .39 * i) * 1.1 + (f * 7 % 1 - .5) * .4; if (f > .07 && B.some(p => inn(p, x, z) && inn(p, x + .4, z) && inn(p, x - .4, z))) o.push([x, z, .5 + f * .45, null, 2]); } return o; })();
export const streetTrees = Array.from({ length: T6.length / 6 }, (_, i) => { const [x, z, h, r, c, g] = T6.slice(i * 6, i * 6 + 6); return { form: i >= pitted ? 2 : i >= oaks ? 1 : -1, pit: i < pitted, x: x / 10, z: z / 10, h: h / 10, r: r / 10, c: [(c >> 8) * 17 * (.8 + (i * .618 % 1) * .2), (c >> 4 & 15) * 17, (c & 15) * 15], grass: g }; }); // leaves are greener than the camera's flat light shows them
// Two of the mapped crowns are in traffic. Retain the original
// list for the seeded street layout, and replace both the pits and
// the trees at display time using the April 2025 views down Walnut.
export const replacedOnWalnut = (x, z) => x === 143.8 && z === 80.8 || x === 146.8 && z === 90.2 ||
  x === 136.2 && z === 91.2 || x === 145.2 && z === 96.2;
export const cathedralTrees = [
  [142.59, 78.96, 48.04, 3.65], [148.23, 90.48, 38.71, 1.15], [139.86, 72.14, 45.01, 2.02]
];
// The two extra pits are on the east side by the stage and the
// fountain. Add their trees separately, after the seeded ones.
export const marketTrees = [[76.86, -326.53, 44.65, 4.28], [99.6, -277.11, 45.19, 4.08]];
// Original planting centers used to seed the rest of the streets.
const clearances = streetTrees.filter(t => t.pit).concat([
  { x: 64.2, z: -322 }, { x: 68.9, z: -311.5 }, { x: 74.5, z: -299.2 },
  { x: 83, z: -313.4 }, { x: 87.1, z: -304.2 }
]);
const near = (x, z, d) => clearances.some(t => Math.abs(t.x - x) < d && Math.hypot(t.x - x, t.z - z) < d);
const grove = (x, z) => { const u = (x - 78) * .41 + (z + 326) * .912, v = (x - 78) * .912 - (z + 326) * .41; return u > -6 && u < 32 && v > -20 && v < 5 || u > 57 && u < 106 && v > -22 && v < 4 && !(u < 62 && v < -14); };
export const trunkNear = near;
// W as buildTrees reads it, with these trees in and any sapling trees.dat holds in the same spot out.
// The trees that fill the woods go last, from nFill on, so that all others keep their number and with it their look.
export function planted(W) {
  const all_ = streetTrees.concat(busTrees.map(([x, z, h, r, y]) => ({ form: -1, x, z, h, r, y, c: [122, 140, 78] }))); // the last ones stand on the bus station's bridge, at the height y
  const t = W.trees, keep = []; for (let i = 0; i < W.nTrees; i++) if (!near(t.x[i] / 10, t.z[i] / 10, 3.6) && !grove(t.x[i] / 10, t.z[i] / 10)) keep.push(i);
  const own = keep.findIndex(i => i >= W.nMapped), fill = own < 0 ? [] : keep.splice(own), at = keep.length + all_.length;
  const n = at + fill.length, all = (A, k, f) => { const o = new A.constructor(n * k); keep.forEach((id, i) => { for (let j = 0; j < k; j++) o[i * k + j] = A[id * k + j]; }); all_.forEach((s, i) => { for (let j = 0; j < k; j++) o[(keep.length + i) * k + j] = f(s, j); }); fill.forEach((id, i) => { for (let j = 0; j < k; j++) o[(at + i) * k + j] = A[id * k + j]; }); return o; };
  const out = Object.assign(Object.create(W), { nTrees: n, nFill: at, trees: { x: all(t.x, 1, s => s.x * 10), z: all(t.z, 1, s => s.z * 10), y: all(t.y, 1, () => 0), h: all(t.h, 1, s => s.h * 7), r: all(t.r, 1, s => s.r * 20), c: all(t.c, 3, (s, j) => s.c[j]), f: Int8Array.from({ length: n }, (_, i) => all_[i - keep.length]?.form ?? -1), on: Float32Array.from({ length: n }, (_, i) => all_[i - keep.length]?.y ?? NaN) } });
  // The trunk of one on the West Summit Hill median, mapped in the gutter.
  const { x, z } = out.trees;
  for (let i = 0; i < at; i++) if (x[i] === -1321 && z[i] === -3434) { x[i] = -1300; z[i] = -3424; }
  return out;
}
// what each stands in: a kerbed bed where it stands out among the parked cars, an iron grate on the sidewalk, a ring of mulch in grass
export const PITS = {
  bed: () => { const G = new Geo(), a = 1.55, b = 1.05; G.set('#c3bdb0', .92, 0, 0, 5); for (const s of [-1, 1]) G.box(0, .0, s * b, a * 2 + .3, .34, .16).box(s * a, .0, 0, .16, .34, b * 2 - .16); G.set('#8c5f50', .95, 0, 0, 16).box(-a + .42, .09, 0, .68, .16, b * 2 - .16).box(a - .42, .09, 0, .68, .16, b * 2 - .16).set('#33271c', 1, 0, 0, 5).box(0, .07, 0, a * 2 - 1.5, .16, b * 2 - .16); return grate(G, .17, .74); },
  square: () => { const G = new Geo(), a = .85, b = 1.5; G.set('#3b2b1e', 1, 0, 0, 5).push(0, 0, 0).box(0, .0, 0, a * 2, .07, b * 2).lathe([[.8, .03], [.4, .1], [0, .13]], 9).pop().set('#8d8778', .9, 0, 0, 15); for (const s of [-1, 1]) G.box(s * a, .01, 0, .09, .07, b * 2 + .09).box(0, .01, s * b, a * 2, .07, .09); return G; },
  grate: () => grate(new Geo(), .025, .76), mulch: () => { const G = new Geo(); G.set('#3b2b1e', 1, 0, 0, 5).lathe([[.95, -.02], [.8, .05], [.3, .11], [0, .12]], 9); return G; },
};
// an iron grate: a frame and slats, open round the trunk
function grate(G, y, a) {
  G.set('#0c0b0a', 1).box(0, y - .02, 0, a * 2, .02, a * 2).set('#26292a', .6, .5, 0, 5); for (const s of [-1, 1]) G.box(0, y, s * a, a * 2 + .06, .04, .06).box(s * a, y, 0, .06, .04, a * 2);
  for (let p = -a + .13; p < a - .08; p += .15) if (Math.abs(p) > .27) G.box(p, y, 0, .085, .035, a * 2 - .06); else for (const s of [-1, 1]) G.box(p, y, s * (a + .27) / 2, .085, .035, a - .3); return G;
}
