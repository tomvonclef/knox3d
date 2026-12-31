// Generated posts that ended up in a traffic lane when measured pavement
// replaced the mapped width, or when that moved the seeded choices along a
// street. They are filtered after their random draws, so nothing else in
// the city moves. tools/lanes.mjs finds them; see references/stripes.md.
const off = [
  // West Hill Avenue at Gay and at Broadway
  [426.49, 198.55], [430.99, 212.65], [423.15, 215.15], [440.89, 208.7],
  [428.12, 213.2], [420.08, 214.89], [418.99, 216.11],
  // Council Place, Cooper Street under I-40, and the Blackstock ramp
  [827.39, 633.27], [-387.95, -848.51], [-1002.28, -336.37],
  // The paved shoulder of James White Parkway
  [603.23, -153.21], [630.08, -119.32], [664.64, -93.85],
  // Circle Park at Volunteer has a raised walk without signals.
  [-665.91, 1001.45], [-665.89, 992.15], [-668.23, 1001.35],
  // The slip lane at Hall of Fame, and one on the East Hill Avenue bridge
  [623.9, -372.25], [641.41, 92.58],
  // Reshuffled choices
  [146.19, 444.63], [-890.39, -262.9], [-472.38, 166.46],
  [367.55, -985.87], [358.77, -979.09], [-697.63, -108.49], [-285.92, -230.65],
  [388.46, 113.87], [286.6, -80.66], [-434.58, 1014.64], [290.72, -329.21],
  [108.52, 1.3], [-212.2, -443.13], [-436.99, 242.08], [-166.99, 304.75],
  [-196.53, 329.16], [-197.26, 331.7], [445.81, -24.44], [454.97, -28.99],
  [999.05, -228.32], [777.55, -339.36], [1002.95, -469.64], [825.73, -366.4],
  [483.85, 61.92], [468.4, 70.88], [489.81, 60.24], [-785.62, 835.1]
];

// Posts that the October 2025 aerial shows close by, behind the curb.
const moved = [
  // Signals at West Hill and at the Blackstock ramp
  [429.65, 197.55, 429.3, 195.6], [416.79, 216.58, 416, 217],
  [-994.61, -316.23, -993.3, -319.4],
  // Two masts along the guardrail on Neyland Drive
  [161.22, 484.28, 172.8, 478.6], [195.47, 459.59, 202.2, 458.1]
];

const at = (rows, x, z) => rows.find(([a, b]) => Math.abs(a - x) < .06 && Math.abs(b - z) < .06);

// False for a post to leave out, otherwise where it stands.
export function clearSpot(x, z) {
  if (at(off, x, z)) return false;
  const to = at(moved, x, z);
  return to ? to.slice(2) : [x, z];
}
