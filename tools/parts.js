// The map stores a building as one or more parts, each a footprint with a base and a top. Parts of one building share a seed and touch.
// The number given to a building here is its name everywhere: in buildings.geojson and in the exported scenes.
// An empty outline only holds the number of a building that no longer stands, so it is left out: every part returned has a home.
export function groupParts(city) {
  const bySeed = new Map(), groups = [], parts = city.parts.map((p, i) => { const r = p[0][0], n = r.length / 2; let x = 0, z = 0, a = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < r.length; k += 2) { const X = r[k] / 10, Z = r[k + 1] / 10; x += X / n; z += Z / n; a = [Math.min(a[0], X), Math.min(a[1], Z), Math.max(a[2], X), Math.max(a[3], Z)]; } return { p, i, x: +x.toFixed(1), z: +z.toFixed(1), a, ring: r, seed: p[4] }; }).filter(q => q.ring.length);
  const touch = (q, o) => q.a[0] < o.a[2] + 3 && q.a[2] > o.a[0] - 3 && q.a[1] < o.a[3] + 3 && q.a[3] > o.a[1] - 3;
  for (const q of parts) { if (!bySeed.has(q.seed)) bySeed.set(q.seed, []); const G = bySeed.get(q.seed); let g = G.find(g => g.parts.some(o => touch(q, o))); if (!g) { g = { id: 'b' + String(q.i).padStart(4, '0'), parts: [] }; G.push(g); groups.push(g); } g.parts.push(q); q.home = g; }
  for (const g of groups) { let A = 0, x = 0, z = 0; for (const q of g.parts) { const w = (q.a[2] - q.a[0]) * (q.a[3] - q.a[1]) + .01; A += w; x += q.x * w; z += q.z * w; } g.at = [x / A, z / A]; }
  for (const [name, x, z] of city.named || []) { let b = null, best = 30; for (const q of parts) { const d = within(q.ring, x, z) ? 0 : Math.hypot(q.x - x, q.z - z); if (d < best) { best = d; b = q; } } if (b && !b.home.name) b.home.name = name; }
  return { parts, groups, bySeed };
}
export function within(r, x, z) { let c = false; for (let i = 0, n = r.length, j = n - 2; i < n; j = i, i += 2) { const az = r[i + 1] / 10, bz = r[j + 1] / 10; if ((az > z) !== (bz > z) && x < (r[j] / 10 - r[i] / 10) * (z - az) / (bz - az) + r[i] / 10) c = !c; } return c; }
