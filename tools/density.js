// Pixels to a meter of a surface in an export. density: the block's own. kind: building, deck or prop, as in bake.js.
// style, side and glass: aS of a wall in src/facade.js.
export function pixelsPerMeter(kind, density, { style = 0, side = 0, glass = 0 } = {}) {
  if (kind === 'deck') return Math.max(density * .6, Math.min(16, density * 2)); // two 12 cm center stripes need more than one pixel each
  if (kind !== 'building') return density * .8;
  const wall = density * (style > 19 ? .42 : side === 2 ? .36 : side ? .75 : 1);
  // The old courthouse uses the paired arches in facade.js (st 0, gt 1) even on the returns. Keep the thin cream surrounds sharp
  // without increasing the resolution of the rest of the block.
  return style === 0 && side !== 2 && glass === 1 ? Math.max(wall, Math.min(24, density * 3)) : wall;
}
