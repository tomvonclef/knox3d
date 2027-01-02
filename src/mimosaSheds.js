// South side of Mimosa between the street and the railway. Slopes
// and roof edges from USGS 2016, checked against 2023 and 2025 NAIP.
// The larger shed's ridge follows the street. The two offset roofs
// of the smaller building run across it. See references/riverfront/south-hills.md.
const angle = .4206, east = 510.23, south = 955.82;
const c = Math.cos(angle), s = Math.sin(angle);
const sheds = [
  // [left, right] along the ridge, then [distance across, elevation].
  { seed: 832, base: 28.2, ends: [8.35, 40.05], profile: [[13.17, 31.72], [18.7, 32.16], [23.61, 31.73]], parapet: 32.5 },
  { seed: 832, base: 28, ends: [32.4, 40.05], profile: [[23.61, 31.5], [26.25, 31.03]], open: true },
  { seed: 833, base: 25.2, ends: [-15.5, -7.55], profile: [[-33.65, 28.27], [-28, 30.13]], cross: true },
  { seed: 833, base: 25.2, ends: [-15.5, -7.55], profile: [[-28, 28.74], [-23.05, 27.73]], cross: true }
];

// Retain every existing part number. Use the same profiles for the
// rendered roofs and surface grid, leaving the rear awning walkable.
const measured = new WeakMap();
export function mimosaLevels(W) {
  for (const shed of sheds) {
    const { seed, base, ends: [a, b], profile, cross, open, parapet } = shed;
    const lo = profile[0][0], hi = profile.at(-1)[0];
    const X = cross ? -s : c, Z = cross ? c : s;
    const corner = (u, v) => [Math.round(10 * (east + X*u + Z*v)), Math.round(10 * (south - Z*u + X*v))];
    const ring = [...corner(a, lo), ...corner(b, lo), ...corner(b, hi), ...corner(a, hi)];
    const top = parapet ?? Math.max(...profile.map(p => p[1]));
    const part = [[ring], base * 10, Math.round(top * 10), [open ? 8 : 5, '#c5bdaa'], seed, [193, 190, 178], 0];
    W.city.parts.push(part);
    measured.set(part, shed);
    for (const step of open ? [2] : [2, 4]) {
      for (let z = 948 + step/2; z < 988; z += step) for (let x = 480 + step/2; x < 560; x += step) {
        const u = X*(x - east) - Z*(z - south), v = Z*(x - east) + X*(z - south);
        if (u < a || u > b || v < lo || v > hi) continue;
        if (step === 4) { W.cost0[W.cell(x, z)] = 0; continue; }
        const i = profile.findIndex(([d], j) => j && d >= v);
        const [d, h] = profile[i - 1], [e, k] = profile[i];
        W.surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)] =
          parapet && (v < lo + .45 || u < a + .4) ? parapet : h + (k - h) * (v - d) / (e - d);
      }
    }
  }
}

export function mimosaShed(part, g) {
  const shed = measured.get(part);
  if (!shed) return false;
  const { ends: [a, b], profile, cross, base, open, parapet } = shed;
  const x = (a + b) / 2, length = b - a, foot = base - 1.3;
  const [near, low] = profile[0], [far, high] = profile.at(-1);
  g.push(east, 0, south, 0, angle + (cross ? Math.PI / 2 : 0));
  const metal = () => g.set('#827e73', .54, .36, 0, 5);
  const wall = () => g.set('#b2aa98', .92, 0, 0, 15);
  for (let i = 1; i < profile.length; i++) {
    const [u, y] = profile[i - 1], [v, h] = profile[i];
    g.set(cross || open ? '#d6d2c7' : '#ada99c', .68, .23, 0, 19)
      .box(x, (y + h)/2 - .06, (u + v)/2, length + .17, .12, Math.hypot(v - u, h - y) + .05,
        Math.atan2(y - h, v - u));
    if (!open) {
      wall().quad([a,foot,u], [a,foot,v], [a,h-.04,v], [a,y-.04,u]);
      wall().quad([b,foot,v], [b,foot,u], [b,y-.04,u], [b,h-.04,v]);
    }
  }
  if (open) {
    for (const u of [a + .18, x, b - .18]) metal().box(u, (foot + high)/2, far - .17, .12, high - foot, .12);
  } else {
    // Only the taller wing closes the shared step.
    if (!cross || near !== -28)
      wall().quad([a,foot,near], [a,low-.04,near], [b,low-.04,near], [b,foot,near]);
    wall().quad([a,foot,far], [b,foot,far], [b,high-.04,far], [a,high-.04,far]);
    metal().box(x, high - .13, far + .05, length + .18, .15, .1);
    if (parapet) {
      // The raised rim turns along the full west end. The east end
      // drops to the roof immediately behind the front wall.
      const width = far - near, middle = (low + parapet)/2 - .09;
      wall().box(x, middle, near + .15, length + .16, parapet - low + .12, .49);
      metal().box(x, parapet - .035, near + .15, length + .24, .07, .6);
      wall().box(a + .13, middle, near + width/2 + .2, .44, parapet - low, width - .4);
      metal().box(a + .13, parapet - .075, near + width/2 + .25, .52, .07, width - .4);
      const [ridge, peak] = profile[1];
      metal().box(x, peak, ridge, length + .21, .055, .22);
    }
  }
  g.pop();
  return true;
}
