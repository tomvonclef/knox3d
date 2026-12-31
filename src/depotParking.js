// The rail-side lot on West Depot Avenue, west of the detected row.
// First divider midpoint, pitch vector, dx/dz of a stripe and count.
// Follow the two faces of the island and the diagonal by the tracks
// independently. Leave the obscured ends and the drive aisles blank.
const banks = [
  [-267.54, -738.86, 2.722, .183, -.079, 9],
  [-227.15, -735.5, 2.759, .145, -.038, 13],
  // A tree shadow obscures one interval on both flights.
  [-268.48, -726.65, 2.73, .18, -.061, 7],
  [-246.64, -725.21, 2.73, .18, -.061, 4],
  [-274.61, -714.12, 2.727, -.14, .058, 12],
  [-227.67, -703.94, 2.733, -.436, .158, 10]
];

export function depotParking() {
  const lines = [];
  for (const [x, z, dx, dz, lean, count] of banks) {
    for (let i = 0; i < count; i++) {
      const a = x + i * dx, b = z + i * dz;
      lines.push([a - 2.24 * lean, b - 2.24, a + 2.24 * lean, b + 2.24]);
    }
  }
  return lines;
}
