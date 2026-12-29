// Krutch Park's own frame, and the terrain under it. This file is read
// by world.js, so it stays plain numbers without three.js.
// u runs east along Union Avenue and v south along Market Street.
export const X = 100, Z = -223, A = .423, C = Math.cos(A), S = Math.sin(A);
export const world = (u, y, v) => [X + C * u + S * v, y, Z - S * u + C * v];
export const local = (x, z) => [C * (x - X) - S * (z - Z), S * (x - X) + C * (z - Z)];
export const grade = (W, u, v) => W.groundAt(X + C * u + S * v, Z - S * u + C * v);

// The narrow channel upstream of Krutch Park's lower pond is missing
// from the carved water mask. At the downstream footbridge the sampled
// path is higher than the streambed. Keep this cut inside the park,
// below the surveyed deck and both approaches in krutch.js.
//
// A concrete wall holds the planted bank 2.2 m above the parking lot.
// Four-meter samples smooth that step into a ramp across the stalls.
// Set the samples behind and beside the wall to the lot's own level.
// krutchBanks.js draws the bank that covers them.
export function lowerKrutchGround(W) {
  const lower = (x, z, y) => {
    const i = (z + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], y);
  };
  for (const [z, y] of [[-180, 35.91], [-176, 35.63], [-172, 35.54], [-168, 35.28]]) lower(172, z, y);
  for (let x = 128; x <= 172; x += 4) for (let z = -236; z <= -176; z += 4) {
    const [u, v] = local(x, z);
    if (u > 33.6 && u < 42.6 && v > 25 && v < 56.5) lower(x, z, v < 31 ? 35.68 : 35.52);
    if (u > 36.8 && u < 44.2 && v > 20.9 && v <= 25) lower(x, z, 35.75);
  }
}
