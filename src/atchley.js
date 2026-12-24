import { Geo } from './common.js';
import { lit } from './crossover.js';
import { yaw, site, west, east, north, south, ridge, eaves, peak, dormers, wings } from './atchleyPlan.js';

const trim = '#d1c6b1', siding = '#a89b85';
const roof = g => g.set('#80766b', .91, 0, 0, 8);
function fascia(g, a, b) {
  const [x, y, z] = a, [u, h, v] = b;
  g.set(trim, .86).quad([x, y - .143, z], [u, h - .143, v], b, a);
}

function window(g, x, y, z, angle, w, h) {
  g.push(x, y, z, 0, angle);
  g.set(trim, .8).box(0, 0, .032, w, h, .11);
  g.set('#354142', .27, .32).box(0, 0, .094, w - .125, h - .132, .036);
  g.set(trim).box(0, 0, .12, w, .049, .048).box(0, -h / 2, .08, w + .108, .071, .19);
  g.pop();
}

// Three smaller hips project from the main slopes. Stop the cheeks
// inside the roof so the roof plane cuts their lower edges.
function dormer(g, angle, length, height) {
  g.push(-6.78, 0, ridge[2], 0, angle);
  const tip = [length - 1.47, height + .967, 0], high = [.39, height + .967, 0];
  const a = [length, height, -1.482], b = [length, height, 1.482];
  roof(g).tri(a, tip, b);
  fascia(g, a, b);
  for (const edge of [a, b]) {
    const back = [.39, height, edge[2]];
    roof(g).quad(back, high, tip, edge);
    fascia(g, back, edge);
  }
  g.set(siding, .89, 0, 0, 17).box(length / 2, height - 1.024, 0, length - .461, 1.965, 2.54);
  for (const z of [-.496, .496]) window(g, length - .23, height - .66, z, Math.PI / 2, .87, .874);
  g.pop();
}

export function atchleyRoof(g) {
  const a = [west, eaves, north], b = [east, eaves, north];
  const c = [east, eaves, south], d = [west, eaves, south];
  const l = [ridge[0], peak, ridge[2]], r = [ridge[1], peak, ridge[2]];
  roof(g).quad(a, l, r, b).tri(b, r, c).quad(c, r, l, d).tri(d, l, a);
  for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) fascia(g, p, q);
  g.set('#60594e').bar(l, r, .066, 6);
  for (const [p, q] of [[a, l], [b, r], [c, r], [d, l]]) g.bar(p, q, .046, 5);
  for (const spec of dormers) dormer(g, ...spec);
  // Inner edges extend into the main hip, closing the join.
  for (const [x, back, lo, hi, y, slope] of wings) {
    const h = y + slope * (back - x);
    const p = [x, y, lo], q = [x, y, hi], s = [back, h, lo], t = [back, h, hi];
    if (x > 0) {
      // Low hips on both ends of the porch. A single plane would
      // leave its corners about half a metre above the measured slope.
      const l = [back, h, lo + x - back], r = [back, h, hi - x + back];
      s[1] = t[1] = y;
      roof(g).quad(p, l, r, q).tri(p, s, l).tri(q, r, t);
    } else roof(g).quad(p, s, t, q);
    fascia(g, p, q); fascia(g, p, s); fascia(g, q, t);
  }
}

export function atchleyHouse(g) {
  atchleyRoof(g);
  for (const [x, z, w, d] of [[-6.84, -.505, 10.14, 9.57], [-13.245, 1.83, 2.67, 4.9]]) {
    g.set('#705644', .9, 0, 0, 16).box(x, 24.533, z, w, 3.036, d);
    g.set(siding, .9, 0, 0, 17).box(x, 27.218, z, w, 2.368, d);
    g.set(trim).box(x, 28.355, z, w + .54, .107, d + .552);
  }
  for (const z of [-4.89, -2.46, 1.65, 4.04]) {
    g.set(trim).box(.88, 27.212, z, .146, 2.37, .146)
      .box(.88, 26.281, z, .243, .618, .243);
  }
  g.set('#817465', .9).box(-.41, 25.962, -.405, 2.726, .166, 9.43);
  // Close the downhill gap between the porch deck and the sloping lot.
  g.set('#705644', .9, 0, 0, 16).box(-.45, 24.454, -.405, 2.64, 2.86, 9.26);
  g.set(trim).box(.912, 28.224, -.405, .203, .196, 9.25);
  for (const z of [-3.63, -2.48, 1.71, 2.86]) window(g, -1.77, 27.245, z, Math.PI / 2, .89, 1.429);
  for (const x of [-10.26, -7.42, -3.51]) {
    window(g, x, 27.245, -5.29, Math.PI, .934, 1.429);
    window(g, x, 27.245, 4.28, 0, .934, 1.429);
  }
  g.set(trim).box(-1.721, 27.114, -.41, .125, 2.137, 1.164);
  g.set('#54473b').box(-1.639, 27.06, -.41, .084, 2.052, .98);
  g.set('#394648', .28, .27).box(-1.582, 27.55, -.41, .045, .786, .716);
}

export function atchley(add) {
  const g = new Geo();
  atchleyHouse(g);
  const [x, z] = site(0, 0), mesh = add(g, x, 0, z, yaw);
  mesh.name = 'atchley_house';
  mesh.material = lit();
}
