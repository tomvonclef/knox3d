// Low fork in the south grove. The crown centre used by T7 is west
// of the trunk. Shift it and its pit after the city's seeded placement.
const C = Math.cos(.423), S = Math.sin(.423);
const point = (u, h, v) => [100 + C * u + S * v, h, -223 - S * u + C * v];
export const groveTrunk = point(22.15, 36.8, -16.86);
export const atGroveCrown = (x, z) => x === 110.9 && z === -242.7;

// The two lower forks are visible against Four Market Square. Use the
// 2016 survey for depth and the April 2025 street view for the spans.
const fork = [22.17, 39.12, -16.82, .31];
const bend = [24.18, 40.76, -17.41, .193];
const joint = [26.49, 42.89, -17.93, .135];
const arch = [28.05, 44.03, -18.12, .095];
const shoots = [
  [23.17, 45.92, -14.73], [26.15, 45.28, -14.13],
  [26.53, 47.71, -13.25], [29.94, 46.28, -16.89],
  [31.22, 46.25, -14.94], [22.93, 42.84, -18.12]
];
export const groveFoliage = shoots.map(([u, h, v], i) => {
  const [x, , z] = point(u, h, v);
  return [x, z, h + 1.48, i === 4 ? 1.44 : 2.04, h - 1.48];
});
export function marketOak(g) {
  function branch(...points) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], r = b[3] ?? .018;
      g.bar(point(...a), point(...b), a[3], a[3] > .13 ? 8 : 5, r / a[3], true);
    }
  }
  g.set('#493a2e', .91);
  branch(fork, [23.31, 40.06, -17.34, .224], bend, joint, arch,
    [29.94, 44.67, -18.2, .052], [30.52, 45.28, -17.48, .034], shoots[4]);
  branch(arch, [29.16, 44.92, -17.4, .054], shoots[3]);
  branch(arch, [28.82, 44.07, -17.4, .057], [30.29, 43.25, -15, .034], shoots[4]);
  branch(bend, [23.55, 41.81, -17.84, .11], shoots[5]);
  branch(fork, [22.48, 41.18, -16.2, .17], [23.02, 42.21, -16.34, .085],
    [23.83, 43.89, -14.34, .072], shoots[0]);
  branch(joint, [26.92, 43.6, -16.04, .085], shoots[1]);
  branch(joint, [26.78, 44.21, -16.98, .084], [26.58, 45.54, -15.24, .046], shoots[2]);
}
