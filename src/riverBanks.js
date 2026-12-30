// The photo water mask pushed the bed up the bank in two places.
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
];

export function gradeRiverBanks(W, half, groundCells) {
  // These stretches have no bridge decks. Preserve the walking mask
  // and keep the walking surface on the slope beside the water.
  const cells = new Set();
  for (const [x, start, ...levels] of banks) {
    for (let n = 0; n < levels.length; n++) {
      const z = start + n * 4;
      W.ground[(z + half) / 4 * 513 + (x + half) / 4] = levels[n];
      for (const a of [x - 2, x + 2]) for (const b of [z - 2, z + 2]) cells.add(W.cell(a,b));
    }
  }
  for (const k of cells) {
    const x = (k % 512) * 4 - half + 2, z = Math.floor(k / 512) * 4 - half + 2;
    groundCells.add(k);
    W.navH[k] = W.groundAt(x,z);
    for (const a of [x - 1, x + 1]) for (const b of [z - 1, z + 1]) {
      const index = ((b + half) >> 1) * 1024 + ((a + half) >> 1);
      W.surf[index] = Math.max(W.surf[index], W.groundAt(a,b));
    }
  }
}
