// Parking east of Dawson Street at Sevier. U runs across the lot
// from Dawson, V heads uphill along it. See references/parking.md.
const span = Math.hypot(108.2, 48.2), c = 108.2 / span, s = 48.2 / span;
const point = (u, v) => [799.6 + c*u + s*v, 702.2 - s*u + c*v];

export function dawsonParking() {
  const lines = [];
  const stripe = (u, v, a, b) => lines.push([...point(u,v), ...point(a,b)]);
  // Each row starts slightly farther from the curb. Two shared
  // lines join the paired rows, leaving the drive aisles open.
  const divider = (u, v, a, b) => stripe(u+.026*(a-v), a, u+.026*(b-v), b);
  for (let j = 0; j < 7; j++) divider(7.43 + 2.72*j, 11.5, 9.12, 13.98);
  for (const [v, start, pitch, stop] of [[26.71, 7.89, 2.72, 29.26], [44.58, 8.44, 2.70, 49.31]]) {
    const edge = start - 2.45;
    stripe(edge, v, start + 6*pitch, v);
    for (let j = -1; j < 7; j++) {
      const u = j < 0 ? edge : start + pitch*j;
      divider(u, v, v-5.17, v-.07);
      // The outer dividers stop short of the two driveway openings.
      divider(u, v, v+.07, j < 0 ? stop : v+5.01);
    }
  }
  // Only the east end of the last row is visible through tree cover.
  for (let j = 0; j < 4; j++) divider(16.89+2.72*j, 60, 57.42, 61.74);
  for (let j = 0; j < 5; j++) {
    const v = 47.19 + 2.75*j;
    stripe(30.38+.06*j, v, 34.62+.05*j, v-.1);
  }
  return lines;
}
