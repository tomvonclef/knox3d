// The photo water mask pushed the bed up the bank in several places.
// Heights at the 4 m grid vertices come from the 2016 ground returns.
// Each row follows one x coordinate, then heights every 4 m to the south.
const banks = [
  [328, 756, -0.42],
  [332, 752, -0.74, 0.35],
  [336, 752, -0.66, 1.49, 5.65],
  [340, 748, -0.58, 0.02, 2.2, 5.9],
  [344, 744, -0.56, -0.29, 1.25, 3.5, 5.48],
  [348, 744, -0.6, -0.21, 1.16, 4.12, 6.22],
  [352, 744, -0.57, -0.16, 1.81, 4.24],
  [356, 744, -0.45, -0.16, 2.12, 5.18],
  [360, 744, -0.48, -0.17, 3.08],
  [364, 744, -0.65, 0.3, 3.89],
  [368, 744, -0.52, 1.6, 5.0],
  [372, 740, -0.55, 0.11, 4.0],
  [376, 736, -0.52, -0.6, 2.41, 5.01],
  [380, 736, -0.65, 0.26, 3.88],
  [384, 732, -0.21, 0.52, 2.36],
  [388, 728, -0.37, 0.48, 2.88],
  [392, 724, -0.57, -0.17, 1.99],
  [396, 724, -0.6, 0.6, 3.94],
  [400, 720, -0.53, -0.27, 1.01],
  [404, 720, -0.35, 0.01, 1.53],
  [408, 720, -0.23, 1.0, 3.03],
  [412, 716, -0.65, -0.28, 2.17],
  [416, 716, -0.57, -0.09, 2.87],
  [420, 716, -0.65, 0.49, 3.67],
  [424, 716, -0.68, 1.84, 4.38],
  [428, 716, -0.08, 3.04, 5.0],
  [432, 712, -0.2, 1.35, 4.88],
  [436, 712, 0.01, 3.48, 6.19],
  [440, 708, -0.45, 1.42, 4.74],
  [444, 704, -0.63, 0.52, 2.9, 5.75],
  [448, 700, -0.54, -0.15, 1.51, 3.8],
  [452, 696, -0.57, -0.23, 0.61],
  [456, 696, -0.55, 0.1],
  [460, 696, -0.51, 0.73],
  [464, 692, -0.53, -0.29],
  [700, 508, -0.66, 1.25, 3.06],
  [704, 504, -0.14, 1.72, 3.15],
  [708, 500, -0.41, 1.63, 3.27],
  [712, 496, -0.65, 1.92, 3.15],
  [716, 492, -1.75, 0.91, 2.95],
  [720, 488, -1.4, 0.39, 2.52],
  [724, 488, -0.24, 2.35],
  [728, 484, -0.5, 0.95, 3.12],
  [732, 484, -0.88, 2.72],
  [736, 480, -0.69, 1.75],
  [740, 476, -2.22, 1.67],
  // Jones Street loading pier and the slope below the riverside pipes.
  [912, 356, -0.5, -0.39, 1.5, 3.16],
  [916, 352, -0.5, -0.73, 1.23, 2.81],
  [920, 348, -0.5, -0.53, -0.1, 2.08, 3.52],
  [924, 348, -0.5, -0.44, 1.45, 3.15],
  [928, 344, -0.5, -0.8, 0.87, 2.83, 3.44],
  [932, 340, -0.5, -0.67, 0.16, 2.29, 3.38],
  [936, 340, -0.5, -0.3, 1.66, 3.23],
  [940, 336, -0.5, -0.64, 1.21, 2.88, 3.36],
  [944, 332, -0.5, -0.8, 0.7, 2.47, 3.29],
  [948, 332, -0.5, 0.01, 1.94, 3.19, 3.33],
  [952, 328, -0.5, -0.36, 1.39, 2.98, 3.3],
  [956, 328, -0.8, 0.44, 2.53, 3.26],
  [960, 324, -0.58, -0.05, 1.87, 3.11, 3.35],
  [964, 320, -0.5, -0.56, 1.32, 2.78, 3.1],
  [968, 320, -0.8, 0.56, 2.38, 2.94],
  [972, 316, -0.53, -0.3, 1.78, 2.71, 3.02],
  [976, 312, -0.5, -0.8, 1.04, 2.54, 2.76],
  [980, 312, -0.73, 0.1, 2.04, 2.72],
  [984, 308, -0.5, -0.45, 1.18, 2.55, 2.84],
  [988, 304, -0.5, -0.78, 0.23, 2.0, 2.7],
  [992, 304, -0.5, -0.53, 1.3, 2.53, 2.93],
  [996, 300, -0.5, -0.61, 0.46, 2.17, 2.76],
  [1000, 300, -0.5, -0.48, 1.51, 2.67],
  [1004, 296, -0.5, -0.62, 0.56, 2.39, 2.96],
  [1008, 292, -0.5, -0.5, 0.09, 1.83, 2.96],
  [1012, 292, -0.5, -0.3, 1.42, 2.93],
  [1016, 296, 0.88, 2.59, 3.13],
  [1020, 296, 2.01],
  [1024, 296, 2.87],
];

// The shallow shelf west of Gay Street Bridge. Water returns bound the
// dry slope at this bend, where a deep cut in the mask hid the rocks.
const shelf = [
  [468, 692, -0.65, 0.24, 2.99],
  [472, 692, -0.65, 1.23, 3.73],
  [476, 688, -0.65, -0.63, 2.76],
  [480, 688, -0.55, -0.08, 3.78],
  [484, 688, -0.65, 0.5, 3.95],
  [488, 688, -0.64, 1.19],
  [492, 684, -0.43, -0.28, 3.08],
  [496, 680, -0.61, -0.6, 1.07],
  [500, 680, -0.51, 0.24, 3.54],
  [504, 668, -0.56, -0.56, -0.62, -0.35, 1.83],
  [508, 664, -0.5, -0.22, -0.16, -0.05],
  [512, 660, -0.49, 0.55, 0.67],
  [516, 656, -0.28, 0.86, 1.14],
];

// Between the railroad bridge and Henley the crowns project far
// beyond the ground. Use the wet and dry returns under the canopy.
const henleyCove = [
  [148, 892, -0.62, -0.13, 0.65],
  [152, 892, -0.64, -0.14],
  [156, 888, -0.17, -0.39, 1.36],
  [160, 884, -0.15, -0.51, 0.31],
  [164, 880, -0.31, -0.55, -0.18, 1.64],
  [168, 868, -0.41, -0.12, -0.33, -0.45, -0.22, 1.3],
  [172, 864, -0.35, -0.61, -0.58, -0.56, -0.2, 0.85],
  [176, 848, -0.62, -0.62, -0.52, -0.5, -0.6, -0.46, -0.19, 0.37],
  [180, 844, -0.62, -0.62, -0.34, -0.64, -0.44, -0.38, -0.05, 0.72],
  [184, 844, -0.61, -0.59, -0.46, -0.21, 1.11, 2.12],
  [188, 840, -0.61, -0.63, 0.39, 0.69],
  [192, 836, -0.62, -0.54, -0.24, 1.07],
  [196, 840, 0.1],
];

// The procedural scrub is seeded in a single pass along the river.
// Sample the old slope for placement and the new one for root heights.
function preservePlanting(W, tri, x0, z0, size) {
  const grade = W.bankSeedGround, top = W.bankSeedSurface;
  const stride = size / 4 + 1, cols = size / 2;
  const heights = new Float32Array(stride * stride);
  const roofs = new Float32Array(cols * cols);
  for (let j = 0; j < stride; j++) for (let i = 0; i < stride; i++)
    heights[stride * j + i] = W.groundAt(x0 + i * 4, z0 + j * 4);
  for (let j = 0; j < cols; j++) for (let i = 0; i < cols; i++)
    roofs[cols * j + i] = W.surfAt(x0 + 1 + i * 2, z0 + 1 + j * 2);
  const inside = (x,z) => x >= x0 && x < x0 + size && z >= z0 && z < z0 + size;
  W.bankSeedGround = (x,z) => inside(x,z)
    ? tri(heights, stride, (x - x0) / 4, (z - z0) / 4) : grade(x,z);
  W.bankSeedSurface = (x,z) => inside(x,z)
    ? roofs[((z - z0) >> 1) * cols + ((x - x0) >> 1)] : top(x,z);
}

// Slope east of Gay Street Bridge, below the row of trailers. The
// shaded shore had been mapped as part of the river.
const trailerBank = [
  [580, 604, -0.4, 1.37, 2.38],
  [584, 600, -0.65, 1.34, 2.33],
  [588, 596, -0.65, 0.36, 2.22],
  [592, 592, -0.62, -0.52, 1.41, 2.2],
  [596, 592, -0.65, 0.85, 1.9],
  [600, 588, -0.65, 0.84, 2.16],
  [604, 584, -0.65, -0.32, 1.77, 2.27],
  [608, 584, -0.65, 1.23, 2.07],
  [612, 580, -0.65, 0.41, 2.2],
  [616, 576, -0.6, -0.27, 1.86],
  [620, 572, -0.59, -0.38, 1.65],
  [624, 572, -0.37, 1.4, 2.18],
  [628, 564, -0.56, -0.47, 1.77, 2.16],
  [632, 560, -0.65, -0.64, 1.26, 2.33],
  [636, 560, -0.65, 1.13, 2.32],
  [640, 556, -0.65, 0.94, 2.26],
  [644, 552, -0.65, 0.79, 2.12],
  [648, 548, -0.65, 0.95, 1.85],
  [652, 544, -0.65, 0.74, 2.19],
  [656, 540, -0.63, -0.35, 2.23, 2.47],
  [660, 540, -0.65, 0.89, 2.69],
  [664, 536, -0.62, 0.05, 2.46],
];

export function gradeRiverBanks(W, half, groundCells, tri) {
  gradeHenleyBank(W, half, groundCells, tri);
  preservePlanting(W, tri, 140, 828, 80);
  gradeSlopes(W, half, groundCells, henleyCove);
  // Jones Street loading pier and pipes.
  preservePlanting(W, tri, 896, 276, 128);
  gradeSlopes(W, half, groundCells, banks);
  // Take this snapshot after grading the shared edge at x = 464.
  preservePlanting(W, tri, 464, 652, 56);
  gradeSlopes(W, half, groundCells, shelf);
  // The Basler apron stands above the bank. The waterline runs under
  // its diagonal rail near the narrow end, then turns downstream.
  preservePlanting(W, tri, -196, 700, 160);
  gradeSlopes(W, half, groundCells, basler);
  preservePlanting(W, tri, 532, 308, 76);
  gradeSlopes(W, half, groundCells, quayBank);
  preservePlanting(W, tri, 576, 532, 96);
  gradeSlopes(W, half, groundCells, trailerBank);
}

// North bank downstream of the riverboat. Stop one grid column
// before the previously fitted lower walkway and gangways.
const quayBank = [
  [540, 352, .36], [544, 348, 2, -1.69], [548, 348, .9, -4.17],
  [552, 344, 1.94, -.4], [556, 344, 1.14, -2.06],
  [560, 340, 2.05, -.19], [564, 340, .91, -1.56], [568, 340, .53],
  [572, 336, 2.02, -.4], [576, 336, 1.44, -4.22],
  [580, 332, 2.05, -.74], [584, 332, 1.5, -2.12],
  [588, 328, 1.93, .45, -2.8], [592, 328, 1.86, -.3],
  [596, 328, 1.62, -.78], [600, 324, 2.18, .2]
];

const basler = [
  // Water returns around the race dock give an upper bound on the bed.
  [-104,744,-.55], [-100,740,-.55,-.55], [-96,736,-.55,-.55,-.55],
  [-92,732,-.55,-.55,-.55], [-88,728,-.55,-.55,-.55],
  [-84,724,-.55,-.55,-.55], [-80,720,-.55,-.55,-.55], [-76,716,-.55,-.55],
  // The narrow channel continues inland of the float under the brace.
  [-104,740,.08], [-100,736,-.24], [-96,732,-.41], [-92,728,-.30],
  // Lower path across the mouth of Second Creek and its shore seat.
  [-148,776,-.37,.33], [-144,776,-.35,.34,.48], [-140,780,.48],
  [-180,836,3.56,2.98,.84,-.40],
  [-176,832,3.43,3.45,1.3,-.68],
  [-172,840,-.57]
];

function gradeSlopes(W, half, groundCells, rows) {
  // These stretches have no bridge decks. Keep the walking surface on the slope beside the water.
  const cells = new Set();
  for (const [x, start, ...levels] of rows) {
    for (let n = 0; n < levels.length; n++) {
      const z = start + n * 4;
      const index=(z + half) / 4 * 513 + (x + half) / 4;
      W.ground[index]=rows===basler && z<750 ? Math.min(W.ground[index],levels[n]) : levels[n];
      for (const a of [x - 2, x + 2]) for (const b of [z - 2, z + 2]) cells.add(W.cell(a,b));
    }
  }
  for (const k of cells) {
    if (k<0) continue; // The last Jones Street vertex lies on the grid boundary.
    const x = (k % 512) * 4 - half + 2, z = Math.floor(k / 512) * 4 - half + 2;
    groundCells.add(k);
    W.navH[k] = W.groundAt(x,z);
    if ((rows === shelf || rows === basler || rows === henleyCove || rows === quayBank || rows === trailerBank) && W.navH[k] <= .15) W.cost0[k] = 0;
    for (const a of [x - 1, x + 1]) for (const b of [z - 1, z + 1]) {
      const index = ((b + half) >> 1) * 1024 + ((a + half) >> 1);
      const y=W.groundAt(a,b);
      W.surf[index] = rows === henleyCove || ((rows === basler || rows === quayBank) && W.surf[index] < 4) ? y : Math.max(W.surf[index], y);
    }
  }
}

// South shore at Henley's last river pier. Deck returns labeled ground
// or water had filled the gap under the arch. See references/riverfront/bridges.md.
const henleyBank = [
  [220, 812, -5, -5, -3.06, 0.55, 6.22, 8.35],
  [224, 808, -5, -5, -3.4, 1.45, 4.47, 8.35],
  [228, 804, -5, -5, -3.38, 2.14, 4.11, 8.35],
  [232, 804, -5, -3.43, 3.24, 6.01, 8.35],
  [236, 800, -5, -4.51, 1.33, 5.97, 7.2],
  [240, 772, -5, -5, -5, -5, -5, -5, -5, -4.85, 0.05, 5.04, 6.75],
  [244, 768, -5, -5, -5, -5, -5, -5, -5, -5, -2.02, 2.76, 7.05],
  [248, 768, -5, -5, -5, -5, -5, -5, -5, -4.06, 0.5, 4.75, 7.91],
  [252, 764, -5, -5, -5, -5, -5, -5, -5, -4.85, -2.04, 2.28, 6.47],
  [256, 764, -5, -5, -5, -5, -5, -5, -5, -2.3, 2.3, 6.9],
  [260, 764, -5, -5, -5, -5, -5, -5, -2.71, 1.84, 6.44],
  [264, 768, -5, -5, -5, -5, -3.51, 0.27, 5.37, 10.35],
  [268, 768, -5, -5, -5, -3.91, 1.63, 4.87, 8.59],
  [272, 772, -5, -4.6, -0.63, 3.72, 8.2],
  [276, 772, -4.85, -1.84, 3.26, 7.2],
  [280, 772, -4.14, 1.04, 7.3],
  [284, 768, -4.85, -2.26, 2.06],
  [288, 768, -4.07, -0.11, 6.05],
  [292, 768, -1.69, 3.28],
  [296, 764, -4.59, 0.15, 4.24],
  [300, 764, -2.14, 1.7, 7.05],
  [304, 760, -4.85, -1.84, 5.38],
  [308, 760, -4.72, -0.35, 6.06],
  [312, 760, -4.85, 1.35],
];

function gradeHenleyBank(W, half, groundCells, tri) {
  // Preserve the river shrub selection and its downstream random sequence.
  // Only placement decisions use this small copy of the old slope. Roots
  // still follow the corrected terrain.
  const heights = new Float32Array(26 * 26), oldSurface = new Map();
  for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) {
    heights[26 * j + i] = W.groundAt(216 + 4 * i, 748 + 4 * j);
  }
  W.bankSeedGround = (x,z) => x > 216 && x < 316 && z > 748 && z < 848
    ? tri(heights, 26, (x - 216) / 4, (z - 748) / 4) : W.groundAt(x,z);
  const index = (x,z) => ((z + half) >> 1) * 1024 + ((x + half) >> 1);
  W.bankSeedSurface = (x,z) => oldSurface.get(index(x,z)) ?? W.surfAt(x,z);

  const cells = new Set();
  for (const [x, start, ...levels] of henleyBank) {
    for (let i = 0; i < levels.length; i++) {
      const z = start + 4 * i;
      W.ground[(z + half) / 4 * 513 + (x + half) / 4] = levels[i];
      for (const a of [x - 2, x + 2]) for (const b of [z - 2, z + 2]) cells.add(W.cell(a,b));
    }
  }
  // The deck is above 27 m here. Only the underwater land and lower
  // slope change. Keep the deck's own surface and any elevated walk.
  for (const k of cells) {
    const x = (k % 512) * 4 - half + 2, z = Math.floor(k / 512) * 4 - half + 2;
    if (W.navH[k] < 24) {
      W.navH[k] = W.groundAt(x,z);
      if (W.navH[k] <= .15) W.cost0[k] = 0;
      groundCells.add(k);
    }
    for (const a of [x - 1, x + 1]) for (const b of [z - 1, z + 1]) {
      const i = index(a,b);
      if (W.surf[i] >= 24) continue;
      oldSurface.set(i, W.surf[i]);
      W.surf[i] = W.groundAt(a,b);
    }
  }
}
