// Cumberland and Locust meet below the fan of steps. The 4 m grid
// rounds their foot uphill. Continue the measured pavement under the
// treads, taking the grade from the scan at radius 27–28.5 m.
const pavement = [
  [44, 124, 31.39], [44, 128, 31.27], [48, 128, 31.14], [48, 132, 31.07],
  [52, 132, 30.96], [56, 132, 31.05], [60, 132, 31.28], [64, 132, 31.51],
  [68, 132, 31.7], [60, 136, 31.29]
];

export function lowerDuncanGround(W) {
  for (const [x, z, h] of pavement) {
    const i = (z + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], h);
  }
}
