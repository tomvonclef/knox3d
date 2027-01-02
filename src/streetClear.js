// Generated posts that stand in a traffic lane or a crosswalk. Many got there
// when measured pavement replaced the mapped width, or when that moved the
// seeded choices along a street. They are filtered after their random draws,
// so nothing else in the city moves. tools/lanes.mjs finds them; see references/stripes.md.
const off = [
  // Roadway masts on the northwest tracks and service lane, and at Neyland.
  [-658.38, -276.97], [-668.55, -317.76], [-280.08, 988.96],
  // Twin globe bases overlapping signal plinths.
  [-110.64, -817.08], [5.40, -444.07], [-46.70, -40.27],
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
  [483.85, 61.92], [468.4, 70.88], [489.81, 60.24], [-785.62, 835.1],
  // In the lanes of the Summit Hill Drive viaduct east of Broadway
  [286.85, -677.23], [306.16, -685.5], [288.03, -677.75], [290.85, -679.32],
  [305.67, -685.32], [308.5, -686.88], [311.55, -687.84], [314.38, -689.4],
  [326.15, -694.44], [332.03, -696.96], [325.46, -693.76],
  // In the lanes or median of the Hall of Fame Drive, James White
  // Parkway and I-40 bridges. The masts along their edges stay.
  [436.44, -980.15], [430.42, -969.34], [389.3, -928.46], [382.77, -908.85],
  [441.88, -908.21], [435.86, -897.54], [449.84, -837.62], [445.2, -825.09],
  [-416.3, -801.2], [-492.78, -395.02],
  // In the lanes and crosswalks of Henley Street
  [-340.28, -326.35], [-334.75, -285.06], [-328.61, -267.1],
  [-323.28, -263.16], [-299.97, -246.58], [-293.48, -224.72],
  [-287.32, -231.68], [-285.88, -218.12], [-269.92, -198.88],
  [-248.77, -183.44], [-222.82, -151.1], [-108.84, 86.7],
  // Signals in a crosswalk or a lane, with no surveyed pole nearby
  [-938.28, 471.27], [-631.95, 468.35], [-607.03, -139.78], [-472.33, -213],
  [-169.24, -891.03], [-81.13, -393.19], [87.2, 250.34], [137.8, 114.51],
  [170.99, -563.34], [689.53, -281.02], [811.78, 41.61], [-616.66, -593.24],
  // Lamps, meters, a planter, a sign and masts in the road
  [307.73, -322.49], [307.72, -321.82], [45.75, 156.14], [484.95, 75.46],
  [620.33, 733.79], [498.39, 56.65], [801.73, -353.28], [814.22, -115.8],
  [476.56, -775.28], [511.42, 272], [850.46, -136.52], [922.7, -179.39],
  [958.61, -201.1], [241.3, -762.26],
  // The dog park's fence and its entrance on Central, where the March 2018
  // photograph shows none of them: a lamp, two meters, a planter, a bench
  [306.6, -578.91], [303.31, -586.05], [305.6, -580.33], [308.21, -576.18],
  [319.26, -550.56],
  // Between the walls of the two tunnels' trenches, paved from side to side
  [-193.77, -166.12], [-220.15, -200.4], [-388.1, -283.64], [-278.7, -176.9],
  [-381.6, -318.59],
  // Signals and lamps in the crossings and lanes of West Summit Hill Drive,
  // where neither the survey nor an aerial shows a pole. Those on the tips
  // of the median stay.
  [-286.34, -241.72], [-149.5, -296.2], [-1.12, -459.7], [1.02, -454.05],
  [96.38, -499.48], [144.16, -551.44], [277.14, -674.02],
  [102.89, -491.13], [170.84, -567.47], [276.29, -673.1],
  // Meters and a hydrant in its crossings and turn lanes
  [277, -673.76], [254.1, -664.93], [260.44, -667.52], [272.46, -671.9],
  [278.48, -674.09], [284.49, -676.28], [-284.27, -244.72]
];

// Posts that the October 2025 aerial or the 2016 survey shows close by.
const moved = [
  // A lamp on Central in the line of the dog park's fence
  [314.91, -559.63, 314.2, -559.95],
  // Signals at West Hill and at the Blackstock ramp
  [429.65, 197.55, 429.3, 195.6], [416.79, 216.58, 416, 217],
  [-994.61, -316.23, -993.3, -319.4],
  // Two masts along the guardrail on Neyland Drive
  [161.22, 484.28, 172.8, 478.6], [195.47, 459.59, 202.2, 458.1],
  // Signals and masts with something tall in the 2016 survey behind the
  // curb or on the median. The second is only about 3.5 m high there.
  [-948.32, 475.53, -948.1, 477.9], [-642.99, 240.18, -642.2, 242.4],
  [-147.94, .14, -145.2, .8], [264.11, -684.44, 266, -688.9],
  [338.87, 377.05, 338.9, 381.2],
  // By the ramps at the tunnels: the first three from the aerial, the others
  // just off the pavement beside them
  [-420.63, -310.22, -415.7, -298.8], [-415.83, -342.93, -410.2, -342.5],
  [-308.87, -206.12, -307.4, -199.9], [-448.98, -342.03, -446.8, -344.8],
  [-250.88, -146.14, -253.8, -143.6], [-300.01, -749.12, -299.8, -745.1],
  // On the tips of the West Summit Hill median. The October 2025 aerial shows
  // the second pole's shadow.
  [94.08, -505.15, 94, -502.9], [154.06, -568.94, 157.5, -567.8]
];

const at = (rows, x, z) => rows.find(([a, b]) => Math.abs(a - x) < .06 && Math.abs(b - z) < .06);

// False for a post to leave out, otherwise where it stands.
export function clearSpot(x, z) {
  if (at(off, x, z)) return false;
  const to = at(moved, x, z);
  return to ? to.slice(2) : [x, z];
}
