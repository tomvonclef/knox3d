import { paintChevrons } from './henleyGores.js';

// The Gay Street Bridge crosses the eastbound hatching. In April the
// bridge shadow falls east of the span, exposing more of the diagonals.
const merge = [
  [491.15,282.83], [499,278.75], [513,271.85], [525,264.62],
  [535,257.88], [543,252.08], [544.25,248.25], [545.3,245.6], [549.01,242.7]
];
const west = [
  [482.82,286.01], [491.15,282.83], [505,277.25], [519,271.12],
  [531,265.62], [545,258.12], [546.93,256.56]
];
const east = [
  [396.74,346.57], [404.65,341.96], [419,336.05], [438,327.45],
  [455,320.51], [466,316.01], [477,311.75], [486,308.75],
  [495,305.62], [505,302.1], [511.08,300.76]
];
const exit = [
  [404.65,341.96], [417,339.5], [432,335.62], [444,332.38],
  [450,329.72], [456,326.62], [465,322.2], [478,315.49], [492,309.88], [506,304.08], [517.87,302.33]
];

// Terminate each stripe on the measured edge lines.
function at(line, x) {
  const i = line.findIndex(([u]) => u >= x);
  const [a,b] = line[i-1], [c,d] = line[i];
  return [x, b + (d - b) * (x - a) / (c - a)];
}
const westPoints = [
  [512.6,514,272.45,513.65], [517.65,519.45,269.35,518.9],
  [522.65,524.65,267,524], [527.2,529.9,263.94,529.25],
  [531.5,535.1,260.82,534.3], [536.2,540.1,257.93,539.25],
  [541,545.15,254.5,544.2]
].map(([a,x,z,b]) => [...at(merge,a), x,z, ...at(west,b)]);
const eastPoints = [
  [415.5,414.65,338.85,416.15], [421.9,420.7,336.93,423.05],
  [428.1,426.6,334.93,429.64], [434.1,432.4,332.53,436.15],
  [439.8,438,330.65,442.5], [445.8,443.8,328.85,448.65]
].map(([a,x,z,b]) => [...at(east,a), x,z, ...at(exit,b)]);
const hatching = [
  [452.3,449.7], [457.6,455.1], [463.15,460.85], [468.65,466.4],
  [474.35,472], [480.15,477.95], [485.7,483.55], [491.3,489.45],
  [496.95,495.2], [503.2,501.55]
];

export function neylandGores(roads, wedges) {
  const link = (x,z,u,v) => roads.find(r => r.one && !r.br && r.cl === 0 &&
    r.p[0][0] === x && r.p[0][1] === z && r.p.at(-1)[0] === u && r.p.at(-1)[1] === v);
  const w = link(525.8,-180.8,465,297.1), m = link(600.8,93.4,465,297.1);
  const e = link(395.3,343.6,586.5,248.9), t = link(395.3,343.6,611.3,252);
  if (!w || !m || !e || !t) return;
  wedges.bars = wedges.bars.filter(([x,z,,,r]) =>
    !((r === w || r === m) && x > 480 && x < 519 && z > 260 && z < 289) &&
    !((r === e || r === t) && x > 410 && x < 440 && z > 326 && z < 344));
  return {
    // Use the existing sampled joins on the approaches, leaving the
    // off-ramp outside edges and through-lane markings intact.
    edge: (r, side, s) => side ? r === w && s > 485.54 && s < 556.59 || r === e && s < 92
      : r === m && s > 164.62 || r === t && s < 130.54,
    bay: e,
    paint(bar, vertex, groundAt) {
      for (const line of [merge, west, east, exit]) {
        for (let i = 1; i < line.length; i++) bar(...line[i-1], ...line[i], .2, null);
      }
      paintChevrons(new Set([westPoints,eastPoints]), vertex, groundAt);
      for (const [a,b] of hatching) bar(...at(east,a), ...at(exit,b), .38, null);
    }
  };
}
