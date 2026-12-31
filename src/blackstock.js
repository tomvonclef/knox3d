// Tulip Avenue at Blackstock. The 4 m grid spreads the crown into the
// turning lane. These are absolute XYZ levels, see references/sidewalks.md.
const rim = [
  [-684.78, 19.48, -436.95], [-678.71, 19.56, -434.55], [-677.08, 19.53, -433.85],
  [-676.80, 19.53, -432.87], [-676.69, 19.56, -431.64], [-676.81, 19.56, -430.95],
  [-680.99, 19.49, -424.39], [-681.51, 19.48, -424.25], [-681.69, 19.47, -425.98],
  [-681.88, 19.47, -427.48], [-682.21, 19.50, -431], [-682.90, 19.46, -433.55],
  [-684.92, 19.49, -436.56]
];
const crown = [-679.90, 19.60, -431.27];
const mix = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
const inset = rim.map((p, i) => mix(p, crown, i === 8 || i === 9 ? .25 : .18));
const panels = [1, 8];

// The same triangular facets support the pedestrian query and the mesh.
const faces = [];
for (let i = 0; i < rim.length; i++) {
  const j = (i + 1) % rim.length, warning = panels.includes(i);
  faces.push([rim[i], inset[i], inset[j], warning], [rim[i], inset[j], rim[j], warning],
    [inset[i], crown, inset[j], false]);
}

export function blackstockHeight(x, z) {
  if (x < -685 || x > -676 || z < -437 || z > -424) return;
  for (const [a, b, c] of faces) {
    const dx = x - a[0], dz = z - a[2], u = b[0] - a[0], v = b[2] - a[2];
    const p = c[0] - a[0], q = c[2] - a[2], det = u * q - v * p;
    const s = (dx * q - dz * p) / det, t = (dz * u - dx * v) / det;
    if (s >= -1e-8 && t >= -1e-8 && s + t <= 1 + 1e-8)
      return a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]);
  }
}

export function blackstockIsland(g) {
  for (const [a, b, c, warning] of faces) {
    if (warning) g.set('#ffca2d', .86);
    else g.set(b === crown ? '#a59c8a' : '#c7c1b4', .9, 0, 0, 15);
    g.tri(a, b, c);
  }
  const foot = rim.map(([x, , z]) => [x, 19.30, z]);
  g.set('#aaa49b', .91);
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    g.quad(foot[i], rim[i], rim[j], foot[j]);
  }
  // Each warning panel narrows toward the centre. Close the visible top
  // of each truncated stud and leave the embedded base open.
  g.set('#edaa1e', .81);
  for (const i of panels) for (let k = 0; k < 8; k++) {
    const t = (k + .5) / 8;
    const a = mix(rim[i], inset[i], t), b = mix(rim[i + 1], inset[i + 1], t);
    const n = Math.floor(Math.hypot(b[0] - a[0], b[2] - a[2]) / .065);
    for (let j = 0; j < n; j++) {
      const [x, y, z] = mix(a, b, (j + .5) / n);
      g.cyl(x, y + .002, z, .016, .009, 6, .65, 0, 0, 0, true);
      const h = y + .0065, r = .016 * .65, dx = r * Math.sqrt(.75);
      const p = [x, h, z + r], q = [x, h, z - r];
      g.quad(p, [x + dx, h, z + r / 2], [x + dx, h, z - r / 2], q);
      g.quad(q, [x - dx, h, z - r / 2], [x - dx, h, z + r / 2], p);
    }
  }
}
