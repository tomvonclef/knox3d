// Council Place Southeast at the bend beside the plant entrance.
// The outer paint is beyond the generic road ribbon. Share the US Department
// of Agriculture aerial outline with the pavement bake in 2h_widths.py.
import pavement from './councilPavement.json' with { type: 'json' };

export function onCouncil(x, z) {
  if (x < 812 || x > 859 || z < 624 || z > 656) return false;
  let inside = false;
  for (let i = 0, j = pavement.length - 1; i < pavement.length; j = i++) {
    const [a, b] = pavement[i], [c, d] = pavement[j];
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) inside = !inside;
  }
  return inside;
}

// Fit the distinct parallel streaks in the October 2025 flight. Keep
// the uncertain markings in the tree shadow and at the gate unpainted.
const stripes = [
  [[818.81, 627.96], [829.56, 636.95], [835.66, 642.13], [839.94, 645.18], [843.42, 647.18]],
  [[819.62, 627.07], [830.38, 636.06], [836.48, 641.24], [840.62, 644.18], [844.10, 646.18]],
  [[820.47, 626.14], [831.22, 635.13], [837.32, 640.31], [841.32, 643.15], [844.80, 645.15]]
];

export function councilPaint(vert, groundAt) {
  // Share the cross-section at each turn so adjacent paint never overlaps.
  const half = .075;
  for (const line of stripes) {
    let previous;
    for (let i = 0; i < line.length; i++) {
      const [x, z] = line[i], [ax, az] = line[Math.max(0, i - 1)];
      const [bx, bz] = line[Math.min(i + 1, line.length - 1)];
      const scale = half / Math.hypot(bx - ax, bz - az);
      const current = [-1, 1].map(t => [x - (bz - az) * scale * t, z + (bx - ax) * scale * t]);
      if (previous) {
        // The terrain is linear between x, z and x + z grid crossings.
        const cuts = new Set([0, 1]);
        for (const [start, end] of [[ax, x], [az, z], [ax + az, x + z]]) {
          for (let m = 4 * Math.ceil(start / 4); m < end; m += 4) {
            const t = (m - start) / (end - start);
            if (t > 0 && t < 1) cuts.add(t);
          }
        }
        const steps = [...cuts].sort((a, b) => a - b);
        for (let j = 1; j < steps.length; j++) for (const k of [0, 1, 3, 0, 3, 2]) {
          const side = k & 1, f = steps[j - 1 + (k >> 1)];
          const [u, v] = previous[side].map((a, m) => a + f * (current[side][m] - a));
          vert(u, groundAt(u, v) + .055, v, [side ? half : -half, 0, half, -1], [0, 0, 0, 0]);
        }
      }
      previous = current;
    }
  }
}
