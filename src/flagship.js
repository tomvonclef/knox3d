// The hillside survey predates construction. A single pale roof covers
// the entire footprint in both NAIP flights. See references/riverfront/south-hills.md
// for the shadow-based elevation estimate.
const roof = 54, angle = Math.atan2(34.7, 68.9);
const c = Math.cos(angle), s = Math.sin(angle);
const main = ([[p], , , , seed]) => seed === 76 && p[0] === 6411 && p[1] === 10043;
const fixtures = [
  [16.5, 40.5, 2.7, 3.6, .8, '#f1efe8'],
  [10.6, 4.2, 1, 1.45, .35, '#ae806b']
];

export function flagshipRoof(part, g) {
  if (part[4] !== 76) return;
  const p = part[0][0];
  if (p[0] === 6470 && p[1] === 10010) return 'skip';
  if (!main(part)) return;
  g.push(675.8, roof, 935.4, 0, -angle);
  for (const [u, v, w, d, h, color] of fixtures) {
    g.set(color, .86).box(u, h / 2 - .01, v, w, h + .02, d);
  }
  g.pop();
  // Set the facade floor from the high parking side.
  return { lid: 1, bare: 1, y1: roof, fl: 38.4 };
}

export function flagshipLevels(W) {
  const part = W.city.parts.find(main);
  if (!part) return;
  const ring = part[0][0];
  for (let x = 641; x <= 695; x += 2) for (let z = 935; z <= 1015; z += 2) {
    let hit = false;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const a = ring[i + 1], b = ring[j + 1];
      if ((a > z * 10) !== (b > z * 10) && x * 10 < ring[i] + (ring[j] - ring[i]) * (z * 10 - a) / (b - a)) hit = !hit;
    }
    if (!hit) continue;
    const u = (x - 675.8) * c + (z - 935.4) * s, v = (z - 935.4) * c - (x - 675.8) * s;
    const unit = fixtures.find(([a, b, w, d]) => Math.abs(u - a) <= w / 2 && Math.abs(v - b) <= d / 2);
    W.surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2] = roof + (unit?.[4] ?? 0);
  }
}
