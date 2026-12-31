// Lot between Nelson Avenue and East Summit Hill Drive. See references/parking.md.
// u increases east along the rows and v south toward the high grass bank.
export function nelsonParking() {
  const at = (u, v) => [u + .052 * v, -858 - .052 * (u - 850) + v];
  const spine = u => 1.02 - .008 * (u - 850);
  const lines = [];
  // The lamp base interrupts the double row. Leave the short section
  // hidden beneath the parked cars open, clear of their bumpers.
  for (const [a, b] of [[849.15, 852.1], [857.55, 876.6], [882.08, 898.52]])
    lines.push([...at(a, spine(a)), ...at(b, spine(b))]);
  for (const u of [849.15, 851.98, 854.8, 857.46, 860.16, 862.9, 865.64, 868.38, 871.12, 873.86, 876.6]) {
    const v = spine(u);
    lines.push([...at(u, v + .08), ...at(u, v + 4.98)], [...at(u, v - .08), ...at(u, v - 4.57)]);
  }
  // Only the southern row continues beside the curved entrance.
  for (let i = 0; i < 7; i++) {
    const u = 882.08 + i * 2.74, v = spine(u);
    lines.push([...at(u, v + .08), ...at(u, v + 4.98)]);
  }
  // Leave breaks for the trees and stop before the bank at the east
  // end. Short spans keep the tips on the rising terrain.
  for (const u of [841.2, 843.94, 846.68, 849.42, 852.16, 855.15, 857.64, 860.48, 863.2,
    ...Array.from({ length: 14 }, (_, i) => 868.8 + i * 2.74)]) {
    lines.push([...at(u, 13.35), ...at(u, 15.35)]);
    const step = u < 884 ? .5 : .37;
    for (let j = 0; j < 6; j++) lines.push([...at(u, 15.35 + step * j), ...at(u, 15.35 + step * (j + 1))]);
  }
  return lines;
}
