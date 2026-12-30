// North side of Wall Avenue near Strong Street. The upper room turns
// along the west side. Its east end surrounds a lower equipment well.
// Distances east and north along the building from its southwest corner.
import { inside } from './campusPlan.js';

export const wallFrame = [106.5, -386.2, Math.atan2(14.8, 33.3)];
const [x0, z0, angle] = wallFrame, c = Math.cos(angle), s = Math.sin(angle);
const room = 54.87, deck = 49.5;
const roof = '#796c63', coping = '#b9ae98', metal = '#98968c', dark = '#565557';

// Rectangles are west, east, south, north. The three narrow strips
// at the end return around the well, leaving its middle open.
const slabs = [
  [.03, 6.96, 6.05, 30], [6.96, 25.04, 13.74, 22.39],
  [25.04, 30.55, 13.74, 14.77], [25.04, 30.55, 21.28, 22.39],
  [29.79, 30.55, 14.77, 21.28]
];
const perimeter = [
  [.03, 6.05], [6.96, 6.05], [6.96, 13.74], [30.55, 13.74],
  [30.55, 22.39], [6.96, 22.39], [6.96, 30], [.03, 30]
];
const well = [[25.04, 14.77], [25.04, 21.28], [29.79, 21.28], [29.79, 14.77]];
const plant = [
  // Top elevation, finish and support elevation follow each rectangle.
  [1.09, 5.22, 13.95, 22.19, 56.55, roof, room],
  [25.16, 28.52, 14.86, 21.23, 52.39, metal, deck, eastPanels],
  [28.63, 29.71, 14.94, 21.12, 50.67, dark, deck],
  [14.52, 16.14, 24.79, 28.47, 52.53, metal, deck],
  [13.73, 16.52, 29.01, 34.82, 51.23, metal, deck, northPanels],
  [12.53, 13.65, 29.02, 31.4, 51.03, dark, deck],
  [.84, 3.72, 3.91, 5.8, 50.35, roof, deck]
];

// The October flight resolves two bright bands across the north unit
// and three lengthwise panels in the well. The survey gives a single
// level for each unit, including returns on the dark joins.
const panel = '#afada3', join = '#7e7971', end = '#686765';
function northPanels(top, a, b, d, e) {
  top(a, b, d, 30.15, end);
  top(a, b, 30.15, 31.56, panel);
  top(a, b, 31.56, 32.18, join);
  top(a, b, 32.18, 33.66, panel);
  top(a, b, 33.66, e, end);
}
function eastPanels(top, a, b, d, e) {
  top(a, b, d, 16.95, metal);
  top(a, b, 16.95, 18.27, panel);
  top(a, 26.19, 18.27, e, panel);
  top(26.19, 26.53, 18.27, e, join);
  top(26.53, 27.36, 18.27, e, panel);
  top(27.36, 27.70, 18.27, e, join);
  top(27.70, b, 18.27, e, panel);
}

// The pale edge and cap outlines are visible in October 2025.
// The finish, widths of the strips and details of the units are estimates.
const strips = [
  [.03, 6.96, 6.05, 6.27], [6.74, 6.96, 6.27, 13.74],
  [.03, .25, 6.27, 29.78], [.03, 6.96, 29.78, 30],
  [6.74, 6.96, 22.39, 29.78], [6.74, 30.55, 13.74, 13.96],
  [6.74, 30.55, 22.17, 22.39], [30.33, 30.55, 13.96, 22.17],
  [24.82, 25.04, 13.96, 22.17], [25.04, 29.79, 14.57, 14.77],
  [25.04, 29.79, 21.28, 21.48], [29.79, 29.99, 14.57, 21.48]
];
const caps = [
  [14.62, 18.1, 1, room, 56.06], [9.04, 17.95, .37, room, 55.3],
  [2.45, 2.19, .7, deck, 50.06]
];

export function wallAvenueRoof(g) {
  // The local frame in drawLayout uses positive z toward Wall Avenue.
  for (const [a, b, d, e] of slabs) {
    g.set(roof, .88).quad([a, room, -d], [b, room, -d], [b, room, -e], [a, room, -e]);
  }
  for (const ring of [perimeter, well]) {
    for (let i = 0; i < ring.length; i++) {
      const [x, v] = ring[i], [u, w] = ring[(i + 1) % ring.length];
      const edge = (low, high) => g.quad([x, low, -v], [u, low, -w], [u, high, -w], [x, high, -v]);
      g.set('#765046', .9, 0, 0, 16);
      edge(deck, room - .17);
      g.set(coping, .8);
      edge(room - .17, room);
    }
  }
  for (const [a, b, d, e, y, finish, bottom, panels] of plant) {
    g.set(finish, .75, .12);
    if (!panels) {
      g.box((a + b) / 2, (bottom + y) / 2, -(d + e) / 2, b - a, y - bottom, e - d);
      continue;
    }
    // Replace the lid with abutting faces. The deck closes the bottom.
    const side = (x, v, u, w) =>
      g.quad([x, bottom, -v], [u, bottom, -w], [u, y, -w], [x, y, -v]);
    side(a, d, b, d);
    side(b, d, b, e);
    side(b, e, a, e);
    side(a, e, a, d);
    panels((x, u, v, w, color) =>
      g.set(color, .75, .12).quad([x, y, -v], [u, y, -v], [u, y, -w], [x, y, -w]), a, b, d, e);
  }
  g.set(coping, .69, .17);
  for (const [a, b, d, e] of strips) {
    g.box((a + b) / 2, room + .015, -(d + e) / 2, b - a, .03, e - d);
  }
  for (const [u, v, r, bottom, y] of caps) g.cyl(u, (bottom + y) / 2, -v, r, y - bottom, 16);
}

export function wallAvenueLevels(W) {
  const part = W.city.parts.find(([[r], , top, , seed]) =>
    seed === 26 && top === 500 && r[0] === x0 * 10 && r[1] === z0 * 10);
  if (!part) return;
  for (let x = 91; x <= 139; x += 2) for (let z = -435; z <= -387; z += 2) {
    if (!inside(part[0][0], x, z)) continue;
    const u = (x - x0) * c - (z - z0) * s, v = -(x - x0) * s - (z - z0) * c;
    const covers = ([a, b, d, e]) => u >= a && u <= b && v >= d && v <= e;
    const edge = Math.min(v, 38.44 - v, u + .008 * v, 36.44 - .008 * v - u);
    let y = edge < .32 ? 50.05 : deck;
    if (slabs.some(covers)) y = room;
    const item = plant.find(covers);
    if (item) y = item[4];
    if (strips.some(covers)) y = room + .03;
    for (const [a, b, r, , top] of caps) if (Math.hypot(u - a, v - b) < r) y = top;
    W.surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2] = y;
  }
}
