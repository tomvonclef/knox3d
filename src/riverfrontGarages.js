// Detached garages opposite the Riverfront Way townhouses. Roof planes
// fitted to 2016 USGS returns, checked against 2025 NAIP. The city's
// pitched roofs add 42 cm past the walls on all sides.
const garages = [
  // x, z, ridge elevation, seed
  [909.13, 42.32, 34.1, 887],
  [946.25, 19.9, 34.6, 888]
];
const angle = 31 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
const halfLength = 6.05, halfWidth = 3.15;

export function riverfrontGarages(W) {
  const parts = W.city.parts;
  // Both the originally baked footprint and the corrected outline in
  // pipeline/aerial_roofs.json need the eastern garage and its grid cells.
  const old = parts.findIndex(([[p], , , , seed]) => seed === 887 &&
    ((p[0] === 9168 && p[1] === 415) || (p[0] === 9023 && p[1] === 427)));
  if (old < 0 || parts.some(([[p], , , , seed]) => seed === 888 && p[0] === 9394 && p[1] === 203)) return;
  // Remove only cells of the old 45° rectangle. Its southern corner
  // crossed the curb. Restore road or apron cost on the exposed ground.
  const inOld = (x, z) => Math.abs(x - z - 863.5) < 11.8 && Math.abs(x + z - 951.5) < 6.8;
  const surface = (x, z) => ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
  for (let z = 35; z <= 53; z += 2) for (let x = 899; x <= 917; x += 2) {
    if (inOld(x, z)) W.surf[surface(x, z)] = W.groundAt(x, z);
  }
  for (let z = 34; z <= 54; z += 4) for (let x = 898; x <= 918; x += 4) {
    if (inOld(x, z)) W.cost0[W.cell(x, z)] = .5 * (x - 890.95) + .866 * (z - 62.73) > -4.25 ? 10 : 13;
  }
  garages.forEach(([cx, cz, ridge, seed], i) => {
    const corner = (u, v) => [Math.round(10 * (cx + u*c + v*s)), Math.round(10 * (cz - u*s + v*c))];
    const ring = [...corner(-halfLength, -halfWidth), ...corner(halfLength, -halfWidth),
      ...corner(halfLength, halfWidth), ...corner(-halfLength, halfWidth)];
    const roof = [92, 99, 101];
    // Keep every existing part number. The second roof was never mapped.
    const peak = Math.round(ridge * 10);
    parts[i ? parts.length : old] = [[ring], peak - 60, peak - 31,
      [4, '#dbd5bd'], seed, roof, 31, [1, 149, 0, ...roof]];
    for (const step of [2, 4]) {
      const start = a => Math.floor((a - 8) / step) * step + step / 2;
      for (let z = start(cz); z < cz + 8; z += step) for (let x = start(cx); x < cx + 8; x += step) {
        const u = (x - cx)*c - (z - cz)*s, v = (x - cx)*s + (z - cz)*c;
        if (Math.abs(u) > halfLength || Math.abs(v) > halfWidth) continue;
        if (step === 4) W.cost0[W.cell(x, z)] = 0;
        else W.surf[surface(x, z)] = ridge - Math.abs(v) * 3.1 / halfWidth;
      }
    }
  });
}

// Closed door panels on the street side. The uninterrupted, opaque
// wall behind them still supplies the city's visibility spans.
export function riverfrontDoors(part, yard, beds) {
  const [[p], , , , seed] = part;
  if (seed !== 887 || p[0] !== 9023 || p[1] !== 427) return;
  for (const [cx, cz, ridge] of garages) {
    yard.push(cx, ridge - 6, cz, 0, angle);
    for (const u of [-3, 3]) {
      yard.set('#49443c').box(u, .97, halfWidth, 5.47, 2.69, .17);
      yard.set('#e1dbc9').box(u, 2.36, halfWidth + .06, 5.7, .14, .17);
      for (const side of [-1, 1]) yard.box(u + side * 2.76, .96, halfWidth + .06, .14, 2.66, .17);
      yard.set('#bbb6a8');
      for (let i = 0; i < 5; i++) yard.box(u, -.085 + i * .52, halfWidth + .095, 5.3, .497, .04);
    }
    yard.pop();
    // Move the old porch's ten shrubs to the planted bank, in the
    // same 256 m tile and order to preserve later seeded draws.
    for (const u of [-4.9, -2.3, .3, 2.5, 4.9])
      beds.push([cx + u*c - 4.9*s, cz - u*s - 4.9*c, .82, null]);
  }
}
