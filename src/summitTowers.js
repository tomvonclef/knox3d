// Summit Towers Apartments. Local survey coordinates in metres, with
// the positive v axis down the long side. See references/roof-layouts/downtown.md.
export const towerFrame = [-226, -387, .403];
const [x0, z0, angle] = towerFrame, c = Math.cos(angle), s = Math.sin(angle);
const membrane = 73.92;
const vents = [
  [-14.04, -28.86], [-5.15, -30.82], [-2.92, -22.10], [-5.00, -15.73],
  [-2.50, -9.36], [-4.38, -2.67], [6.05, 3.62], [3.88, 10.26],
  [6.12, 16.94], [3.95, 23.08], [15.2, 29.57], [6.75, 31.78]
];
// West and east walls and the sequence of roof levels heading south.
const rooms = [
  [-9.32, -4.31, [[-27.78, -25.43, 75.31], [-25.43, -21.71, 76.44]]],
  [-3.04, 3.03, [[-2.24, 4.22, 79.31]]],
  [5.74, 10.98, [[22.34, 26.22, 76.45], [26.22, 28.88, 75.33]]]
];

export function towerPlant(g, put, y) {
  for (const [a, b, tiers] of rooms) {
    for (let i = 0; i < tiers.length; i++) {
      const [v, w, top] = tiers[i];
      const p = (u, h, t) => [u, h, t];
      g.set(top > 76 ? '#373d44' : '#bcbdb9', .86)
        .quad(p(a, top, v), p(a, top, w), p(b, top, w), p(b, top, v));
      // The two halves of each stair head share only the exposed riser.
      g.set('#aea192', .92, 0, 0, 5)
        .quad(p(a, y, w), p(a, top, w), p(a, top, v), p(a, y, v))
        .quad(p(b, y, v), p(b, top, v), p(b, top, w), p(b, y, w));
      const north = tiers[i - 1]?.[2] ?? y, south = tiers[i + 1]?.[2] ?? y;
      if (north < top) g.quad(p(a, north, v), p(a, top, v), p(b, top, v), p(b, north, v));
      if (south < top) g.quad(p(b, south, w), p(b, top, w), p(a, top, w), p(a, south, w));
    }
  }
  for (const [u, v] of vents) put('mush', u, v, 0, 1.06, 1.4);
}

// The old roof pixels include a fringe beyond the mapped walls.
// Use the same outside overhang and setback as the coping in city.js.
function roofHeight(ring, x, z) {
  let inside = false, nearest = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[i] / 10, b = ring[i + 1] / 10, dx = ring[j] / 10 - a, dz = ring[j + 1] / 10 - b;
    if ((b > z) !== (b + dz > z) && x < a + dx * (z - b) / dz) inside = !inside;
    const f = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    nearest = Math.min(nearest, Math.hypot(a + f * dx - x, b + f * dz - z));
  }
  if (!inside && nearest > .05) return;
  return nearest < .32 ? 74.35 : membrane;
}

export function towerLevels(W) {
  const part = W.city.parts.find(([[p], , h, , seed]) => seed === 819 && h === 735 && p[0] === -2596 && p[1] === -4121);
  if (!part) return;
  part[2] = 743;
  // Both mapped outlines contributed pixels, including the former
  // 10 m square enclosing the central room. Leave the street below alone.
  for (let x = -259; x <= -191; x += 2) for (let z = -423; z <= -351; z += 2) {
    const k = (z + 1023) / 2 * 1024 + (x + 1023) / 2;
    const y = roofHeight(part[0][0], x, z);
    if (y === undefined) {
      if (Math.abs(W.surf[k] - 73.52) < .01 || Math.abs(W.surf[k] - 79.33) < .01) W.surf[k] = W.groundAt(x, z);
      continue;
    }
    const u = (x - x0) * c - (z - z0) * s, v = (x - x0) * s + (z - z0) * c;
    W.surf[k] = y;
    for (const [a, b, tiers] of rooms) if (u >= a && u <= b) {
      for (const [lo, hi, y] of tiers) if (v >= lo && v <= hi) W.surf[k] = y;
    }
    for (const [a, b] of vents) {
      const r = Math.hypot(u - a, v - b);
      if (r < .49) W.surf[k] = membrane + .98 - Math.max(0, r - .24) * 1.25;
    }
  }
}
