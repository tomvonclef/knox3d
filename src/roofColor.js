// Roof colors. `city.dat` holds one for every part, sampled from the October
// 2025 aerial. Generic buildings and landmarks both draw it through roofTone,
// so that neighbors with the same roof look the same.
import * as T from 'three';

// An aerial's color as light the surface reflects: bright haze taken off, a
// little grayer, and dark tones pulled down.
export function albedo(q, saturation = .75) {
  const P = [0, 1, 2].map(i => Math.max(.012, Math.pow(q[i] / 255, 2.2) - [.022, .036, .05][i]));
  const Y = P[0] * .3 + P[1] * .59 + P[2] * .11, K = Math.pow(Y, .36) * .91;
  return P.map(v => (v * saturation + Y * (1 - saturation)) * K);
}

// Painted green or teal metal, as on the boathouses. Haze has washed out its
// color in the aerial. Lawns and trees over a roof have less blue than red,
// and gray shingles are less green.
export const greenMetal = ([r, g, b]) => g > r * 1.11 && g >= b && b >= r && r + g + b > 420;
const green = q => albedo(q, 1.5).map(v => v * 1.1);

// The same for a pitched roof, whose covering is 1 asphalt shingles, 2
// standing-seam metal or 3 clay tile. `fitted` marks a color taken from the
// roof's own planes: there even a slight green means metal.
export function pitchedTone(q, fitted = false) {
  const [r, g, b] = q, painted = greenMetal(q), cover = painted || fitted && g > r * 1.045 && g > 105 ? 2 : r > b * 1.24 && r > 150 ? 3 : 1;
  return [painted ? green(q) : albedo(q).map(v => v * (cover > 1 ? .85 : .8) + .01), cover];
}

// Samples in `city.dat` that mix a roof with its shade, its equipment or the
// yard around it, by seed. These are the roof alone, read from the same aerial.
const alone = {
  // The pale strip behind (131, -378). The band beside it holds the units.
  753: [239, 243, 239],
  // Houses whose outlines take in lawn and trees: (887, 817), (−961, −59) and
  // (943, 793).
  575: [155, 150, 147], 895: [160, 167, 167], 290: [192, 179, 167],
  // Pitched roofs with one side in shade: the sunny side.
  270: [192, 190, 182], // (850, 107)
  42: [193, 191, 182], // (879, 78)
  982: [190, 187, 179], // (958, 34)
  318: [163, 162, 160] // (866, 822)
};
export const aerialColor = (sample, seed) => alone[seed] || sample;

// [linear color, covering]: 0 white membrane, 1 gravel, 2 black membrane and
// 3 brown gravel. Bluish dark roofs are black membrane under a blue sky, not
// blue metal. `shade` varies light roofs a little from one to the next.
export function roofTone([a, b, c], shade = 1) {
  const l = (a + b + c) / 3, w = (a - c) / (l + 1), D = albedo([a, b, c]);
  if (greenMetal([a, b, c])) return [green([a, b, c]), 0];
  if (l > 158) return [D.map(v => v * shade), 0];
  if (w > .2) return [D.map(v => v * 1.5), 3];
  return [D.map(v => v * 1.75 + .012), b > a * 1.04 || l < 112 ? 2 : 1];
}

// The color for a landmark's flat roof, by the seed of its part. Parts can
// share a seed: `x`, the first number of the outline, then tells them apart.
export function roofColor(W, seed, x) {
  const part = W.city.parts.find(([[ring], , , , s]) => s === seed && ring.length && (x === undefined || ring[0] === x));
  if (!part) throw new Error(`No part with seed ${seed}${x === undefined ? '' : ` starting at ${x}`}`);
  return new T.Color(...roofTone(aerialColor(part[5], seed))[0]);
}
