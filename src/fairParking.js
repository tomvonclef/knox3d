// The back-to-back angled bays in the lot west of World's Fair Park
// Drive. See references/parking.md for the measured spine and pitch.
export function fairParking() {
  const lines = [];
  // Measured z stations in meters. Where cars hide the paint, split the
  // gap between adjacent parked vehicles in the same row.
  const dividers = [
    -92.8, -89.2, -85, -81.25, -77.8, -74.45, -70.9, -67.1,
    -63.65, -60, -56.45, -52.5, -49.7, -45.4, -41.9, -38.2,
    -34.85, -31, -26.8, -23.65, -20.65, -16.6, -12.35
  ];
  const center = z => -553.76 + .442 * (z + 106);
  const z0 = dividers[0], z1 = dividers.at(-1);
  lines.push([center(z0), z0, center(z1), z1]);
  for (const [i, z] of dividers.entries()) {
    const x = center(z), pitch = .06 + .055 * i / (dividers.length - 1);
    // The eastern row starts one space farther north.
    for (const side of i ? [-1, 1] : [1]) {
      const start = side * .09, end = side * 5.72;
      lines.push([x + start, z + start * pitch, x + end, z + end * pitch]);
    }
  }
  return lines;
}
