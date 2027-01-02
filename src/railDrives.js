// Paving beside the mapped streets that a track runs through, as lines along
// that track, read off the October 2025 NAIP photograph. The same strips are
// stamped as asphalt in the ground (pipeline/traced.json), which has ballast
// under every other track.
export const DRIVE = 3.2;
export const DRIVES = {
  'Drive under the Broadway viaduct': [[-292, -687.8], [-288.6, -687.6], [-284.2, -687.7]],
  'Service drive on World’s Fair Park Drive': [[-405.4, -2], [-400.4, 12]],
  'Drive into the riverside lot': [[339.2, 398.7], [345.7, 395.8], [351.6, 393.1]],
  'Lot at Basler Boathouse': [[-189.3, 842], [-187.8, 839.6], [-159.9, 795.4]],
  'Jones Street and its crossing of Sevier Avenue': [[912.6, 452], [913.6, 465.8], [918, 479.8], [923.7, 494.1], [935.8, 521.2], [958.9, 572], [969.4, 592.6], [982.3, 613.3], [989.3, 622.5], [1001, 637.6], [1016, 650.9], [1024, 659]]
};
// How far a point is from a line. Past either end counts as far off.
export function offLine(P, x, z) {
  let least = 99;
  for (let i = 1; i < P.length; i++) {
    const [[a, b], [c, d]] = [P[i - 1], P[i]], p = c - a, q = d - b;
    const t = ((x - a) * p + (z - b) * q) / (p * p + q * q);
    if (i === 1 && t < 0 || i === P.length - 1 && t > 1) continue;
    const k = Math.min(1, Math.max(0, t));
    least = Math.min(least, Math.hypot(a + p * k - x, b + q * k - z));
  }
  return least;
}
