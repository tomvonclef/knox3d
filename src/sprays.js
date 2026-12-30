// Leaves for trees that are modeled limb by limb from winter photographs.
// Their limbs stand all year. From spring to autumn, clusters of leaf sprays
// hang on the ends of their twigs (src/trees.js).

// Takes the place of a Geo when only the ends of the twigs are wanted.
export const noGeo = new Proxy({}, { get: (_, k, self) => k === 'tf' ? () => null : () => self });

// Rows for tile() in trees.js: n clusters spread over the twig ends, each as
// wide as the twigs it covers. turn, from 0 to 1, picks the color of the whole
// tree in spring and autumn: see seasonal() in seasons.js.
export function sprays(tips, turn, n, least = .6, most = 1.2) {
  const far = tips.map(() => Infinity), at = [];
  for (let k = tips.reduce((a, p, i) => p[1] > tips[a][1] ? i : a, 0); at.length < n; k = far.indexOf(Math.max(...far))) { at.push(tips[k]); tips.forEach((p, i) => { far[i] = Math.min(far[i], Math.hypot(p[0] - tips[k][0], p[1] - tips[k][1], p[2] - tips[k][2])); }); }
  const groups = at.map(() => []); for (const p of tips) { let b = 0, d = Infinity; at.forEach((c, i) => { const e = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); if (e < d) d = e, b = i; }); groups[b].push(p); }
  return groups.map(q => {
    const [x, y, z] = [0, 1, 2].map(k => q.reduce((s, p) => s + p[k], 0) / q.length), r = Math.min(most, Math.max(least, 1.5 * Math.sqrt(q.reduce((s, p) => s + (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2, 0) / q.length)));
    return [x, z, y + r * .9, r, y - r * .9, undefined, { crown: 0, turn }];
  });
}
