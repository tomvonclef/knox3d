// The two rows of lamps between the stage and the fountain. Local u
// points across the square to the east, v south along the square.
// Paired returns 5.5–5.65 m above the paving resolve the upper collars.
import * as T from 'three';
import { Geo } from './common.js';
import { paintSign } from './signs.js';

const angle = .4225, c = Math.cos(angle), s = Math.sin(angle);
const place = (u, v) => [78 + c * u + s * v, -326 - s * u + c * v];
const iron = g => g.set('#191c20', .53, .48);
const stations = [
  [-16.04, -7.12], [-16.28, 6.31], [-16.25, 20.08], [-16.08, 33.92], [-16.31, 47.34],
  [1.31, -7.12], [1.23, 6.31], [1.25, 20.08], [1.04, 33.91], [1.09, 47.56]
];

export function marketLamps(W) {
  return stations.map(([u, v]) => {
    const [x, z] = place(u, v);
    return [x, W.walkAt(x, z) + 5.84, z];
  });
}

// The original six single globes run through the planted strips.
export function inMarketRow(x, z) {
  const u = (x - 78) * c - (z + 326) * s, v = (x - 78) * s + (z + 326) * c;
  return Math.abs(u + 13) < .21 && v > -7 && v < 54;
}

// Cut the open rings and pickets out of the same double-sided strip.
// The outer posts stay on the four corners used by the walking fences.
export function marketFence() {
  const g = new Geo(), n = 20, step = 4.6 / n;
  for (let k = 0; k < 4; k++) {
    g.push(0, 0, 0, 0, k * Math.PI / 2).push(-2.3, 0, 2.3);
    iron(g).box(0, .39, 0, .06, .82, .06).sph(0, .813, 0, .048, 4, 3);
    for (const h of [.067, .567, .785]) g.bar([0, h, 0], [4.6, h, 0], .016, 3, 1, true);
    for (let j = 0; j < n; j++) {
      const x = j * step, r = Math.PI / 4;
      if (j) g.quad([x - .011, .067, 0], [x + .011, .067, 0], [x + .011, .785, 0], [x - .011, .785, 0]);
      // Keep a strip of daylight on each side of the ring. The iron
      // meets the rails above and below without crossing the pickets.
      const hoop = (i, a) => [x + step * .5 + a * Math.cos(i * r), .676 + a * 1.15 * Math.sin(i * r), 0];
      for (let i = 0; i < 8; i++) {
        g.quad(hoop(i, .09), hoop(i + 1, .09), hoop(i + 1, .076), hoop(i, .076));
      }
    }
    g.pop().pop();
  }
  return g.set('#3a2a1d', 1, 0, 0, 3).box(0, .02, 0, 4.5, .1, 4.5);
}

function standard(g) {
  iron(g).lathe([[.314, -.09], [.314, .135], [.167, .197], [.241, .266], [.091, .517],
    [.057, 5.29], [.11, 5.43], [.114, 5.57]], 8);
  g.set('#e1dfd0', .33, 0, .084, 9).lathe([[.113, 5.54], [.227, 5.72], [.215, 5.91], [.102, 6.09]], 8);
  iron(g).lathe([[.109, 6.07], [.073, 6.173], [.012, 6.22]], 7);
  // Hanging baskets face the centre of the square.
  g.bar([0, 3.48, 0], [.62, 3.48, 0], .021, 4, 1, true);
  for (const d of [-1, 1]) g.bar([.531, 3.48, 0], [.531 + .219 * d, 2.937, 0], .009, 3, 1, true);
  g.set('#967049', .91).lathe([[.04, 2.734], [.194, 2.795], [.267, 2.954]], 7, .531);
  g.set('#496230').dome(.531, 2.941, 0, .314, 7, 2, .56);
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4, x = .531 + Math.cos(a) * .157, z = Math.sin(a) * .157;
    g.set(j % 3 ? '#6d5876' : '#d8c9bf').dome(x, 3.046, z, .091, 4, 2, .81);
  }
  iron(g).box(-.674, .56, 0, .526, 1.154, .58).box(-.674, 1.166, 0, .513, .065, .542);
  for (const d of [-1, 1]) g.set('#0b0c0d').box(-.674, .999, .295 * d, .364, .109, .023);
}

const fountain = place(-6.89, 55.42);
export function marketFixtures(g, W) {
  for (const [u, v] of stations) {
    const [x, z] = place(u, v);
    g.push(x, W.walkAt(x, z), z, 0, angle + (u > 0 ? Math.PI : 0));
    standard(g);
    g.pop();
  }
  const [x, z] = fountain;
  g.push(x, W.walkAt(x, z), z, 0, angle);
  iron(g).box(0, .61, 0, 1.082, .488, .046);
  for (const d of [-1, 1]) g.box(d * .56, .49, 0, .046, 1.084, .048);
  for (const y of [.849, 1.009]) g.box(0, y, 0, 1.1, .026, .03);
  for (let k = -3; k <= 3; k++) g.tor(k * .151, .93, 0, .073, .009, 3, 8, 0);
  g.pop();
}

export function fountainLettering(mesh, W) {
  const [x, z] = fountain;
  // Most of the fine print is obscured by spray in the 2025 view.
  const ink = paintSign(790, 355, '#151619', p => {
    p.fillStyle = '#e8e6df'; p.font = 'bold 31px sans-serif';
    p.fillText('MARKET SQUARE INTERACTIVE FOUNTAIN', 395, 49, 743);
  }, .09);
  const panel = new T.Mesh(new T.PlaneGeometry(1.076, .482), ink);
  panel.name = 'market_square_interactive_fountain';
  panel.rotation.y = angle;
  panel.position.set(x + .027 * s, W.walkAt(x, z) + .61, z + .027 * c);
  panel.receiveShadow = true;
  mesh.add(panel);
}
