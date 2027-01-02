// Hall of Fame Drive beside Patton Street. [z, west x, east x, top].
// The survey fixes both edges and the crown. Over the bend the existing
// deck flattens the crossfall, so keep a low curb above the higher slab.
// See references/east-side/summit-hill-and-hall-of-fame.md.
const rows = [
  [-1030, 427.57, 431.89, 37.28], [-970, 432.21, 436.53, 36.98],
  [-943, 434.32, 438.64, 36.84], [-915, 436.45, 440.77, 36.74],
  [-900, 437.61, 441.93, 36.68], [-887, 438.68, 443, 36.65],
  [-881, 439.14, 443.46, 36.63], [-870, 440.35, 444.62, 36.59],
  [-863, 441.72, 445.41, 36.54], [-841, 446.41, 448.67, 36.39],
  [-835, 447.93, 449.69, 36.34], [-828, 449.5, 450.9, 36.29],
  [-820, 451.03, 452.39, 36.24], [-813, 452.86, 454.19, 36.22],
  [-806, 454.39, 455.74, 36.225], [-802, 455.13, 456.49, 36.16],
  [-796, 456.61, 457.98, 36.15], [-790, 458.16, 459.56, 36.12],
  [-783, 460.1, 461.45, 36.06], [-779.6, 461.17, 462.47, 36.03],
  [-779.28, 461.34, 462.48, 36.03], [-779.04, 461.66, 462.31, 36.03],
  [-778.95, 461.98, 462.02, 36.03]
];

export function hallSection(z) {
  if (z < rows[0][0] || z > rows.at(-1)[0]) return;
  const i = rows.findIndex(r => r[0] >= z);
  const [a, x, u, h] = rows[Math.max(0, i-1)], [b, y, v, k] = rows[i];
  const t = i ? (z-a)/(b-a) : 0;
  return [x+t*(y-x), u+t*(v-u), h+t*(k-h)];
}

export function hallMedian(g) {
  let last;
  for (const [z, west, east, h] of rows) {
    const lip = Math.min(.165, (east-west)/4);
    const row = [[west,h-.48,z], [west,h-.014,z], [west+lip,h,z],
      [east-lip,h,z], [east,h-.014,z], [east,h-.48,z]];
    if (last) for (let i = 0; i < 5; i++) {
      g.set(i===2 ? '#b6aa96' : i%2 ? '#dbd4c3' : '#999184', .9)
        .quad(last[i],row[i],row[i+1],last[i+1]);
    }
    last = row;
  }
  g.quad(last[0],last[5],last[4],last[1]);
}
