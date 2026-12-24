// The narrow channel upstream of Krutch Park's lower pond is missing
// from the carved water mask. At the downstream footbridge the sampled
// path is higher than the streambed. Keep this cut inside the park,
// below the surveyed deck and both approaches in krutch.js.
export function lowerKrutchGround(W) {
  for (const [z, y] of [[-180, 35.91], [-176, 35.63], [-172, 35.54], [-168, 35.28]]) {
    const i = (z + 1024) / 4 * 513 + (172 + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], y);
  }
}
