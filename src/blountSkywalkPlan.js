// Fit of the two roof slopes to the USGS Eastern TN 2016 point cloud.
export const skywalk = {
  x: 548.197, z: 782.919, yaw: .474632, north: -26.25, south: 34.06,
  ridge: 41.43, eave: 40.75, edge: 2.04
};
const { x, z, yaw, north, south, ridge, eave, edge } = skywalk;
const c = Math.cos(yaw), s = Math.sin(yaw);

export function skywalkRoof(X, Z) {
  if (X < 534 || X > 566 || Z < 758 || Z > 815) return;
  const station = (X - x) * s + (Z - z) * c;
  const offset = Math.abs((X - x) * c - (Z - z) * s);
  if (station >= north && station <= south && offset <= edge)
    return ridge - (ridge - eave) * offset / edge;
}
