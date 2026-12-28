import { depotParking, depotPath, terminalPoint } from './terminalPlan.js';
// Metres in the overhead view. The origin is at u = 178 ft, 46 ft behind
// line A. Positive x heads toward Gay and positive z toward Magnolia.
export const blockAngle = Math.atan2(-.61795, -.78622);
const c = Math.cos(blockAngle), s = Math.sin(blockAngle);
export const blockPoint = (x, z) => [-62.273 + c*x + s*z, -879.338 - s*x + c*z];
const center = x => -27.34 + x * .009;
const bay = i => -38.1 + i * 6.4;

// All four arms at Gay, two at Williams and the striped exclusion at
// the start of the parking row. Bars run parallel to the traffic.
export function regasPaint(bar, bridge) {
  const stripe = (x, z, a, b, w = .4, kind = 1) => bar(...blockPoint(x, z), ...blockPoint(a, b), w, false, kind);
  // Keep the viaduct crossing on the last deck segment. The deck
  // material already has the stop bar at s = 146.3.
  if (bridge) for (let i = -12; i <= 12; i++) {
    const x = 83.3 + i * .7, z = -33.45 - i * .035;
    bar(...blockPoint(x, z - 1.39), ...blockPoint(x, z + 1.39), .36, bridge, 1, bridge.L - 2.05);
  }
  for (let i = -9; i <= 9; i++) {
    const x = 83.8 + i * .69;
    stripe(x, -21.9, x, -19.1, .36);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const x = 83.8 + side * (9 - i * .22), z = -31.5 + .7 * i;
      stripe(x - 1.3, z, x + 1.3, z, .38);
    }
  }
  for (const z of [-18.5, 71.9]) {
    const x = z < 0 ? -66.75 : -66.25;
    for (let i = -5; i <= 5; i++) stripe(x + i * .73, z - 1.46, x + i * .73, z + 1.46, .38);
  }
  stripe(71.9, -26.8, 71.9, -22.6, .35);
  stripe(95.9, -30.6, 95.9, -26.1, .35);
  for (let x = -56; x < -43; x += .94) stripe(x, center(x) + 4.1, x + 1.73, center(x) + 2.38, .11, 2);
  // The row against the wall at Williams and the lot off Common Avenue.
  for (let i = 0; i <= 9; i++) stripe(-62.4, -16 + 2.72*i, -57.5, -16 + 2.72*i, .1, 2);
  for (let i = 0; i <= 9; i++) {
    const z = 42 + i*2.83;
    stripe(19, z, 24.3, z, .1, 2);
    stripe(9.8, z, 15.1, z, .1, 2);
  }
  stripe(23.9, 42, 23.9, 67.47, .1, 2);
  // Pairs of parking rows between the station footbridge and the grass.
  for (const [a, b, z] of [[-70,-43,-47], [-29,6,-48], [14,63,-49], [17,65,-72.1]]) {
    for (let x = a; x < b; x += 2.63) stripe(x, z, x, z - 4.8, .098, 2);
  }
}

// The generated row runs through the aisle next to the marked stalls.
export function regasStall(x, z) {
  if (x < -142 || x > -80 || z < -962 || z > -884) return false;
  const a = x + 62.273, b = z + 879.338;
  const u = a*c - b*s, v = a*s + b*c;
  return u > 8 && u < 26 && v > 26 && v < 73;
}

export function regasParking() {
  const white = [230,231,227], blue = [29,92,133], grey = [126,131,132], red = [167,12,25], dark = [41,44,49];
  const spots = [], along = blockAngle + Math.PI / 2;
  // The lane pattern is anchored at s=14 m, in 6.4 m increments.
  for (const [i, color] of [white,white,grey,null,blue,null,white,white,blue,null,white,white,grey,null,red,grey].entries()) {
    const x = bay(i);
    if (color) spots.push([...blockPoint(x, center(x) + 3.29), along, undefined, color]);
  }
  // Across the street, center the three cars between the depot curb and the bay stripe.
  for (const i of [7, 5, 2]) {
    const u = depotParking.first + i * depotParking.pitch;
    spots.push([...terminalPoint(u, depotPath.curb - depotParking.width / 2), along + Math.PI, undefined, dark]);
  }
  for (const [x,z,color] of [[-59.95,-14.64,dark],[-59.95,-6.48,blue],[-59.95,1.68,white],
    [21.6,43.4,grey],[12.4,43.4,red],[21.6,60.4,white],[21.6,68.9,dark],
    [-86,31,red],[-92,31,white],[-95,31,dark],[-98,31,red]]) {
    spots.push([...blockPoint(x, z), along, undefined, color]);
  }
  for (const [x,z,color] of [[-60.8,-49.4,dark], [25,-74.6,blue]]) {
    spots.push([...blockPoint(x, z), blockAngle, undefined, color]);
  }
  return spots;
}

export function regasTrees(W) {
  // Fill gaps between the surveyed crowns. Radii are estimates from above.
  return [[-22.4,-21.1,5.1,1.18], [-4,-20.83,5.6,1.2], [32.7,-20.4,5.5,1.18],
    [40,-20.3,5.1,1.12], [53.4,-20.1,5.5,1.3], [66.7,-5.9,12.4,4.9],
    [66.1,3.3,11.7,4.7],[63.4,9.6,9.9,3.5]].map(([a,b,h,r]) => {
    const [x,z] = blockPoint(a,b);
    return [x,z,W.groundAt(x,z)+h,r];
  });
}
