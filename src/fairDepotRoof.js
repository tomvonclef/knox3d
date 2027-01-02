// L&N freight depot on World's Fair Park Drive. Keep the existing parapet
// and facade. See references/roof-layouts/campus.md for the survey and photographs.
export const depotFrame = [-441.1, -182.4, .334];
const [x0, z0, angle] = depotFrame, c = Math.cos(angle), s = Math.sin(angle);
const slope = u => 25.74 + .0534 * u;
const plant = [
  [6.84, 3.9, 27.38], [6.87, 7.45, 27.39], [8.65, 11.95, 27.62],
  [7.12, 15.06, 27.68], [8.69, 18.25, 27.5], [7.11, 21.48, 27.36],
  [7.14, 27.27, 27.66], [8.57, 31.51, 27.48], [7.13, 35.22, 27.4],
  [7.13, 41.46, 27.67], [5.52, 45.2, 27.28], [8.86, 45.1, 27.48], [8.9, 48.42, 27.48]
];
const panels = [];
for (const u of [2.08, 3.48, 4.88]) {
  for (const v of [24.7, 26.7, 28.7, 30.7]) {
    if (u < 4 || v === 26.7 || v === 28.7) panels.push([u, v]);
  }
}

// Clip the stack at the recessed parapet corner. The uppermost returns
// project a little farther southeast than the building footprint.
const stack = [[12.58, 8.46], [14.47, 8.46], [14.47, 9.42], [13.22, 9.68], [13.22, 10.28], [12.58, 10.28]];
const membrane = [[.2, .21], [15.35, .21], [15.35, 8.9], [13.1, 9.3], [13.1, 52.4], [.2, 52.09]];

export function fairDepot(G, put, base) {
  // Both polygons can be fanned from their first vertex.
  function shell(points, bottom, top, wall, cap) {
    const at = ([u, v], h) => [u, h(u), v];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      G.set(wall, .85).quad(at(a, bottom), at(a, top), at(b, top), at(b, bottom));
      if (i && i < points.length - 1) G.set(cap, .82).tri(at(points[0], top), at(b, top), at(a, top));
    }
  }
  shell(membrane, () => base, slope, '#696c6d', '#64696b');
  G.set('#9b9b94', .65, .14).box(10.23, 26.4, 24.5, .38, .32, 43.2);
  shell(stack, () => base, () => 35.12, '#84483d', '#84483d');
  shell(stack, () => 35.12, () => 35.32, '#c9bd9e', '#d9ccb0');
  for (const [u, v] of panels) {
    const y = slope(u);
    G.set('#9ba5aa', .58, .25).box(u, y + .07, v, 1.35, .26, 1.94);
    G.set('#354b61', .38, .25).quad([u - .55, y + .21, v - .84], [u - .55, y + .21, v + .84],
      [u + .55, y + .21, v + .84], [u + .55, y + .21, v - .84]);
  }
  for (const [u, v, top] of plant) {
    // A level curb spans the fall across each unit.
    const y = slope(u) + .07;
    G.set('#515254', .9).box(u, y - .075, v, 1.64, .15, 2.65);
    put('rtuM', u, v, Math.PI / 2, .92, (top - y) / 1.63, y);
  }
}

export function fairDepotLevels(W) {
  if (!W.city.parts.some(([[p], , top, , seed]) =>
    seed === 594 && top === 266 && p[0] === x0 * 10 && p[1] === z0 * 10)) return;
  for (let x = -441; x <= -411; x += 2) for (let z = -187; z <= -133; z += 2) {
    const u = (x - x0) * c - (z - z0) * s, v = (x - x0) * s + (z - z0) * c;
    const k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    if (u >= 12.58 && u <= 14.47 && v >= 8.46 && v <= 9.4) W.surf[k] = 35.32;
    else if (u > .4 && u < (v < 8.8 ? 15.27 : 12.91) && v > .4 && v < 52.17) {
      let y = Math.abs(u - 10.23) <= .19 && v >= 2.9 && v <= 46.1 ? 26.56 : slope(u);
      for (const [a, b, h] of plant) {
        if (Math.abs(u - a) <= .74 && Math.abs(v - b) <= 1.24) y = h;
        // The intake hood of the rtuM prototype slopes toward positive v.
        const t = ((v - b) / .92 - 1.35) / .5;
        if (Math.abs(u - a) <= .59 && t >= 0 && t <= 1) {
          const curb = slope(a) + .07;
          y = curb + (h - curb) * (.28 + 1.35 * (.85 - .43 * t)) / 1.63;
        }
      }
      for (const [a, b] of panels) if (Math.abs(u - a) <= .67 && Math.abs(v - b) <= .97) y = slope(a) + .21;
      W.surf[k] = y;
    }
  }
}
