// Parking north of West Hill, just east of Poplar. The two central
// rows share a diagonal spine but the stall ends are staggered.
export function hillParking() {
  const xAt = z => -150.95 + .458 * (z - 411);
  const lines = [[xAt(420), 420, xAt(449.35), 449.35]];
  for (const z of [424.7, 428.1, 430.8, 433.7, 436.5, 439.45, 442.3, 445.2, 448.1]) {
    const x = xAt(z);
    lines.push([x - .09, z, x - 6.35, z]);
  }
  for (const z of [424.2, 426.85, 429.55, 432.25, 435.05, 437.95, 440.75, 443.55, 446.4]) {
    const x = xAt(z);
    if (z === 437.95) {
      // Only the ends of this 2023 divider are clear of the vehicle
      // centered over it in the 2025 photo.
      lines.push([x + .09, z, x + .75, z], [x + 5.55, z, x + 6.35, z]);
    } else lines.push([x + .09, z, x + 6.35, z]);
  }
  // Six visible dividers on the far side of the entry aisle.
  for (let i = 0; i < 6; i++) {
    const x = -152.65 + 1.4 * i, z = 434.05 + 3.225 * i;
    // Short spans keep the lower ends above the slope along Poplar.
    const at = k => [x - 3.75 * k / 12, z + 4.45 * k / 12];
    for (let k = 0; k < 12; k++) lines.push([...at(k), ...at(k + 1)]);
  }
  return lines;
}
