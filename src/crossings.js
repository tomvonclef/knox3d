import { summitCrossing } from './summitBridge.js';
import { locustApproach } from './locustApproach.js';
import daleOutline from './dalePavement.json' with { type: 'json' };
import hallSlipOutline from './hallSlip.json' with { type: 'json' };
import melrose from './melroseApron.json' with { type: 'json' };
import { inside } from './campusPlan.js';
import { cooperCrossing } from './cooper.js';
import { henleyCrossing } from './henleyCrossing.js';
// Crosswalks, drawn the way each one is marked. pipeline/2i_crossings.py
// reads the look and the walking direction from the open map and from the
// aerials, and writes them into the crossings of city.dat.
// references/stripes.md says what was read and what is estimated.

// Keep cars and street furniture clear of the crossing through the
// parking cut on Melrose Avenue.
const melroseCut = melrose.flat().map(v => Math.round(v * 10));
export function onMelrose(x, z) {
  return x > -963 && x < -934 && z > 824 && z < 848 && inside(melroseCut, x, z);
}

// Override the mapped turn lanes where their old edges cover the island.
const [apron, island] = hallSlipOutline.map(p => p.flat().map(x => Math.round(x * 10)));
export function hallSlipTraffic(x, z) {
  if (x > 617 && x < 648 && z > -388 && z < -359 && inside(apron, x, z)) return !inside(island, x, z);
}

// Measured mouths of the ramp and Dale Avenue at Western.
const [daleRamp, daleMouth, daleIsland] = daleOutline.map(p => p.flat().map(x => Math.round(x * 10)));
export function daleTraffic(x, z) {
  if (x <= -1018 || x >= -986 || z <= -353 || z >= -279) return;
  if (inside(daleIsland, x, z)) return false;
  if (inside(daleRamp, x, z) || inside(daleMouth, x, z)) return true;
}

export const LOOK = { none: 0, zebra: 1, lines: 2, brick: 3, ladder: 4, rose: 6, pale: 7, check: 8, stop: 9, slab: 10 };

// kinds of paint for bar() in roadPaint
export const PAINT = { white: 1, stall: 2, brick: 3, tactile: 4, yellow: 5, rose: 6, pale: 7, check: 8, plain: 9 };
const BARE = [1, 0, 0, 1];              // pavers without the white lines at their edges
const TAN = [2, 0, 0, 1];               // the same in a warm tan
const BED = [1, 0, 1, 1];               // pale pavers that stop at the curb

// October 2025 NAIP, see references/stripes.md. The two skew walks on
// 13th follow the curb ramps rather than a perpendicular to the street.
// Center in decimeters, half-span and half-bar in meters, stripe count.
// The stop lines on the approaches are independent of the crossing angle.
const alongForest = [1.39, -.55], along13th = [.53, 1.4], alongAgee = [.55, 1.39];
const estabrook = { at: [-2704, 6014], span: [3.46, -1.83], bar: [.43, .81], count: 14 };
const alongBaker = [1.28, -.74];
// At Commerce the walk across South Central has two long edge lines.
const southCentral = { at: [3029, -5715], span: [3.44, -1.26], bar: [.37, 1.01], count: 13, look: LOOK.ladder, mapped: [3025, -5721] };
// Town View ladder. The east and west stripes flank short rungs every
// 60 cm. Continue that spacing beneath the trees on the south side.
const townView = { at: [7988, -5748], span: [.6, 6], bar: [1.16, -.116], count: 21, look: LOOK.ladder, mapped: [7980, -5753] };
// Beside Neyland Stadium. See the two measured patterns and the
// shorter checkerboard on Peyton Manning Pass in references/stripes/campus.md.
const peytonCheck = { at: [-5490, 9291], span: [2.21, 2.73], look: LOOK.check };
const fulmer = { at: [-5268, 9029], span: [3.16, -2.38], bar: [.9, 1.2], count: 14,
  mapped: [-5275, 9020], stop: [-534.78, 898.72, -531.8, 896.66] };
// 12th at White. The north walk has continuous edges around its rungs.
// Shorten the stop on east White to leave the modeled double yellow clear.
const twelfthNorth = { at: [-5101, 2721], span: [3.3, -1.54], bar: [.497, 1.065], count: 13,
  look: LOOK.ladder, mapped: [-5095, 2710], stop: [-514.16, 270.58, -511.65, 269.3] };
// 14th Street ends at Highland. Only the incoming lane has a stop.
const fourteenth = { at: [-7993, 901], span: [3.17, -1.94], bar: [.63, 1.34], count: 13,
  mapped: [-8003, 896], stop: [-799.15, 93.14, -795.91, 91.52] };
const walks = [
  fourteenth,
  peytonCheck, fulmer,
  // Stadium crossing where the two mapped lengths of Fulmer meet.
  { at: [-5883, 8161], mapped: [-5890, 8152], span: [3.27, -2.23], bar: [.92, 1.29], count: 14 },
  twelfthNorth,
  { at: [-5061, 2831], span: [3.07, -1.34], bar: [.49, 1.14], count: 12, mapped: [-5058, 2824],
    stop: [-504.55, 285.55, -501.5, 284.2] },
  { at: [-5034, 2744], span: [1.42, 3.36], bar: [1.27, -.54], count: 13, mapped: [-5031, 2749],
    stop: [-501.72, 270.72, -500.45, 273.36] },
  { at: [-5127, 2799], span: [1.63, 3.61], bar: [1.32, -.6], count: 14, mapped: [-5127, 2792],
    stop: [-517, 278.53, -515.46, 282.16] },
  // Hall of Fame Drive. Twelve stripes across the flared slip road.
  { at: [6311, -3702], span: [2.71, 6.2], bar: [1.36, -.6], count: 12, width: .60, mapped: [6304, -3707] },
  // 13th at Highland. The northern crossing runs diagonally between
  // the ramp openings. Shorten the west stop at the modeled south curb.
  { at: [-7240, 431], span: [3.30, -3.99], bar: [.54, 1.38], count: 16, mapped: [-7247, 416],
    stop: [-728.1, 39.6, -723.7, 37.9] },
  { at: [-7268, 539], span: [1.45, 3.36], bar: [1.38, -.55], count: 13, mapped: [-7272, 536],
    stop: [-729.05, 55.8, -728.14, 58.53] },
  { at: [-7166, 421], span: [1.38, 3.7], bar: [1.35, -.58], count: 14, mapped: [-7172, 421],
    stop: [-715.55, 38.5, -714.2, 41.74] },
  // Clinch at World's Fair Park Drive. Only the two approaches from
  // the park drive have stop bars. Leave the through lanes clear.
  { at: [-4318, 1434], span: [.68, 4.89], bar: [1.36, -.6], count: 13, width: .54, mapped: [-4320, 1438] },
  { at: [-4265, 1319], span: [3.42, -1.47], bar: [.33, 1.44], count: 9, width: .54, mapped: [-4270, 1306],
    stop: [-430.98, 129.56, -428.16, 128.95] },
  { at: [-4130, 1352], span: [.28, 5], bar: [1.36, -.6], count: 13, width: .54, mapped: [-4130, 1355] },
  { at: [-4214, 1490], span: [3, -1.56], bar: [.6, 1.36], count: 8, width: .54, mapped: [-4217, 1487],
    stop: [-420.27, 151.48, -417.42, 149.99] },
  townView,
  southCentral,
  { at: [2952, -5768], span: [1.43, 3.39], bar: [1.26, -.53], count: 13, stop: [291.45, -575.6, 292.63, -572.95], mapped: [2939, -5776] },
  // Howard Baker Jr. Avenue. Each pair of marked approaches lines up
  // with one gap in the raised median. The old diagonals are faded.
  { at: [8504, -3885], span: [1.54, 2.29], bar: alongBaker, count: 10, mapped: [8748, -4027] },
  { at: [8564, -3777], span: [1.8, 3.41], bar: alongBaker, count: 14, mapped: [8683, -3850] },
  { at: [9182, -4280], span: [1.29, 2.49], bar: alongBaker, count: 10, mapped: [9329, -4359] },
  { at: [9232, -4183], span: [2.59, 5.14], bar: alongBaker, count: 20, mapped: [9276, -4191] },
  { at: [-7647, -616], span: [2.9, -4.4], bar: along13th, count: 17, stop: [-770.4, -65.8, -766, -67.4] },
  { at: [-7591, -484], span: [2.9, -4.4], bar: along13th, count: 17 },
  { at: [-7675, -490], span: [1, 3.2], bar: alongForest, count: 12 },
  // James Agee Street. The south and east arms already have map points.
  { at: [-9212, 23], span: [4.37, -1.75], bar: alongAgee, count: 16, stop: [-925.2, .44, -919.4, -1.63] },
  { at: [-9169, 143], span: [4.25, -1.7], bar: alongAgee, count: 17, mapped: [-9181, 136] },
  { at: [-9256, 108], span: [1.25, 3.15], bar: alongForest, count: 12 },
  { at: [-9127, 57], span: [1.25, 3.15], bar: alongForest, count: 12, mapped: [-9137, 53],
    stop: [-910.38, 2.94, -909.31, 5.81] },
  // James Agee at Clinch. Stop lines on all four approaches. Shorten
  // the south ends of the walks across Clinch to clear the modeled curb.
  { at: [-8032, 2990], span: [3.07, -1.34], bar: [.59, 1.37], count: 12, mapped: [-8046, 2972],
    stop: [-808.09, 297.76, -801.69, 294.98] },
  { at: [-7984, 3106], span: [3.07, -1.34], bar: [.59, 1.37], count: 12, mapped: [-7990, 3101],
    stop: [-796.08, 313.96, -793.63, 312.9] },
  { at: [-8072, 3063], span: [1.21, 2.78], bar: [1.37, -.59], count: 11, mapped: [-8084, 3055],
    stop: [-810.45, 307.68, -809.22, 310.51] },
  { at: [-7962, 3023], span: [1.57, 3.61], bar: [1.37, -.59], count: 14, mapped: [-7968, 3022],
    stop: [-794.08, 296.34, -792.6, 299.75] },
  // 16th at Laurel. Only the eastbound one-way approach stops here.
  { at: [-10125, 3059], span: [4.24, -1.71], bar: [.55, 1.37], count: 11, width: .45, mapped: [-10130, 3051] },
  { at: [-10080, 3161], span: [4.24, -1.71], bar: [.55, 1.37], count: 11, width: .45, mapped: [-10091, 3152] },
  { at: [-10175, 3137], span: [1.2, 2.97], bar: [1.37, -.55], count: 8, width: .45, mapped: [-10186, 3128],
    stop: [-1021.29, 312.04, -1018.92, 317.93] },
  { at: [-10031, 3077], span: [1.2, 2.97], bar: [1.37, -.55], count: 8, width: .45, mapped: [-10035, 3070] },
  // Short dashes from the parking row on one-way Melrose Avenue.
  { at: [-9480, 8384], mapped: [-9485, 8380], span: [3.1, 3.4], bar: [.41, -.37], width: .44, count: 11 },
  // Middle Drive beside the stairs below Ayres Hall.
  { at: [-5330, 4579], mapped: [-5335, 4568], span: [2.45, 1.83], bar: [-.69, .77], count: 11 },
  estabrook
];
const hedge = (x, z) => x === -7744 && z === -1059;
const hallSlip = (x, z) => x === 5095 && z === -6165 || x === 5164 && z === -6070;
export const unsignalizedWalk = (x, z) => hedge(x, z) || hallSlip(x, z) || walks.some(({ at }) => at[0] === x && at[1] === z);

// Correct the crossings before building the traffic index so parking and
// road ribbons respect the same locations as the painted bars.
export function measuredCrossings(city) {
  // The old Baker walks each had an extra intermediate point. Leaving
  // those points would place signal posts beside the erased markings.
  city.cross = city.cross.filter(([x, z]) => !(x === 8741 && z === -4010 || x === 9316 && z === -4320));
  const alley = city.cross.find(([x, z]) => hedge(x, z));
  if (alley) alley[3] = LOOK.none;
  for (const { at: [x, z], span: [dx, dz], mapped, look = LOOK.zebra } of walks) {
    const scale = 100 / Math.hypot(dx, dz);
    const row = [x, z, 1, look, Math.round(dx * scale), Math.round(dz * scale)];
    const existing = mapped ? city.cross.findIndex(([u, v]) => u === mapped[0] && v === mapped[1]) : -1;
    if (existing >= 0) city.cross[existing] = row;
    else if (!city.cross.some(([u, v]) => Math.hypot(u - x, v - z) < 15)) city.cross.push(row);
  }
}

// Both mapped crossings belong to a single bending zebra on the slip
// lane west of Hall of Fame Drive. Centres and half-lengths in metres.
// The bars stay parallel as the path turns. Shorten the ends at the curbs.
const hallBars = [
  [509.46, -615.66, .98], [510.04, -614.58, 1.30], [511.54, -614.06, 1.66],
  [512.58, -613.16, 1.68], [514, -612.51, 1.77], [515, -611.65, 1.55],
  [515.77, -610.71, 1.75], [516.41, -609.62, 1.70], [517.01, -608.53, 1.52],
  // Ease the last three bars back from the modeled south curb.
  [517.46, -607.57, 1.45], [517.94, -606.82, 1.36], [518.42, -605.94, 1.05]
];

// Western Avenue at Broadway. A single zebra crosses the two mapped
// carriageways on each arm. Centers of the first and last bars, half
// bar vector, count and width, measured on the October 2025 aerial.
// Keep the last north bar back from the east curb in the terrain mesh.
const western = [
  { keys: [[-336.1, -257.1], [-327.2, -242.5]], start: [-338.85, -262.4], end: [-323.7, -236.4],
    half: [1.39, -.86], count: 26, width: .59, stop: [-346.8, -248, -347.75, -238.45] },
  { keys: [[-332.9, -265.3], [-319.6, -266]], start: [-336.5, -264.15], end: [-315.8, -265.1],
    half: [.13, 1.6], count: 18, width: .6, stop: [-340.8, -282.2, -333.25, -284.8] },
  { keys: [[-299.4, -252], [-286.9, -236.3]], start: [-302.4, -255.5], end: [-280.8, -229.6],
    half: [1.1, -.91], count: 38, width: .42, stop: [-280.98, -251.72, -281.8, -242.4], split: -256 },
  { keys: [[-310, -231.8], [-290.4, -228.2]], start: [-315.7, -231.6], end: [-283.1, -227.1],
    half: [.2, -1.35], count: 28, width: .6 },
  { keys: [[-358.3, -282.4]], start: [-359.45, -283], end: [-356.6, -280.7],
    half: [.9, -1], count: 4, width: .6 },
  // At Dale Avenue the closer-spaced bars form five distinct walks.
  // End the north run before its corners meet the east and west bars.
  { keys: [[-1005, -321.9]], start: [-1010.07, -323.01], end: [-996.84, -316.87],
    half: [.68, -1.28], count: 25, width: .31 },
  { keys: [[-1014.5, -319.3], [-1018.8, -308.7]], start: [-1012.32, -323.31], end: [-1019.16, -305.1],
    half: [1.3, .47], count: 32, width: .31 },
  { keys: [[-999.5, -309.4], [-1004.4, -300.8]], start: [-995.83, -314.61], end: [-1005.24, -296.03],
    half: [1.24, .66], count: 35, width: .31, stop: [-984.42, -294.1, -980, -300.509, -978.02, -303.38] },
  { keys: [[-1014.2, -299.5]], start: [-1017.51, -301.4], end: [-1007.68, -295.17],
    half: [.7, -1.23], count: 20, width: .31 },
  { keys: [[-1003.4, -280.8]], start: [-1003.67, -282.59], end: [-1002.1, -277.99],
    half: [1.24, -.42], count: 9, width: .31 }
];

function westernCrossing(c, bar) {
  for (const { keys, start, end, half, count, width, stop, split } of western) {
    const arm = keys.findIndex(([x, z]) => c.x === x && c.z === z);
    if (arm < 0) continue;
    const [u, v] = half;
    // An odd number of bars gives the second carriageway one more.
    const first = Math.floor(arm * count / keys.length);
    const limit = Math.floor((arm + 1) * count / keys.length);
    for (let i = first; i < limit; i++) {
      const t = i / (count - 1);
      const [x, z] = start.map((a, k) => a + t * (end[k] - a));
      // The first east bar crosses a break in grade at z = −256.
      if (!i && split !== undefined) {
        const mid = x + u * (split - z) / v;
        bar(x - u, z - v, mid, split, width, null);
        bar(mid, split, x + u, z + v, width, null);
      } else bar(x - u, z - v, x + u, z + v, width, null);
    }
    // The long stop at Dale follows two grades meeting at x = −980.
    if (!arm && stop) for (let i = 0; i + 3 < stop.length; i += 2)
      bar(stop[i], stop[i + 1], stop[i + 2], stop[i + 3], .59, null);
    return true;
  }
  return false;
}

// Five approaches at the south end of Broadway Viaduct. The Oak and
// World's Fair Park crossings are separate. Follow the diagonal cycle
// crossing through their junction, switching levels at the bridge end.
// The outer stripes are trimmed to the modelled sidewalks.
function broadwayJunction(c, bar) {
  const { x, z, r, s } = c;
  const zebra = (a, b, u, v, n, dx, dz) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), X = a + t * (u - a), Z = b + t * (v - b);
      bar(X - dx, Z - dz, X + dx, Z + dz, .59, r, PAINT.white, s);
    }
  };
  const green = [.18, .45, .2, 1];
  if (x === -352.5 && z === -453.3) {
    zebra(-351.02, -456.59, -352.87, -448.94, 7, 1.22, .73);
    bar(-356.82, -450.93, -353.45, -455.9, .58, r, PAINT.white, s);
    // Broadway's stop bar is 10 cm lower than the crossing end of
    // the deck. The first three green dashes sit on Broadway as well.
    bar(-344.5, -469.62, -337.9, -468.88, .58, { br: true, height: () => 31.58 });
    const deck = { br: true, height: () => 31.68 };
    const path = [[-343.27, -460.64, .93, .12], [-343.83, -458.26, .92, .21],
      [-344.87, -456.02, .88, .31], [-345.37, -453.35, .83, .38],
      [-346.3, -451.67, .83, .43], [-347.32, -449.54, .79, .49],
      [-348.68, -447.6, .74, .57], [-350.16, -445.71, .67, .64]];
    path.forEach(([a, b, u, v], i) =>
      bar(a - u, b - v, a + u, b + v, .65, i < 3 ? deck : null, PAINT.plain, 0, green));
  } else if (x === -354 && z === -438.8) {
    zebra(-352.84, -442.54, -352.21, -434.42, 8, 1.19, -.78);
    bar(-358.55, -435, -356.6, -432.31, .58, null);
    for (const [a, b] of [[-354.46, -441.61], [-356.74, -440.35], [-358.78, -439.01], [-360.67, -437.56]])
      bar(a - .35, b - .55, a + .35, b + .55, .65, null, PAINT.plain, 0, green);
  } else if (x === -341.5 && z === -431) {
    zebra(-348.14, -427.22, -334.78, -433.97, 13, .045, 1.46);
    bar(-341.45, -426.81, -334.4, -430.25, .58, null);
  } else if (x === -323.7 && z === -455.1) {
    zebra(-323.6, -458.48, -322.43, -452.03, 7, 1.18, -.76);
    bar(-320.4, -459.98, -319, -458.9, .58, null);
  } else return false;
  return true;
}

// Hall of Fame Drive at the eastbound James White Parkway ramp.
// Bridge stations run north from the south joint. The stripes sit on
// the deck, well above the terrain at the north side of the crossing.
export function hallBridgePaint(deck, bar) {
  const r = Math.hypot(2.5, 5.5), s = 2.5 / r, c = 5.5 / r;
  const at = (u, v) => [813.3 - s * u + c * v, -78 - c * u - s * v];
  for (let i = 0; i < 26; i++) {
    const v = -6.67 + i * .61;
    bar(...at(3.34, v), ...at(6.24, v), .31, deck);
  }
  // Stop line on the south approach, ending at the modeled east curb.
  bar(816.45, -66.18, 824.72, -68.24, .56, null);
}

export function measuredPaint(c, bar) {
  if (summitCrossing(c, bar)) return true;
  if (c.x === -1.5 && c.z === 45.3) {
    locustApproach(bar);
    return true;
  }
  // State south of Union. Preserve the mapped signal locations.
  // Split the west bars at the crown to keep them on the pavement.
  if (c.x === 302.9 && c.z === -318.5) {
    for (let i = 0; i < 16; i++) {
      const t = i/7.5 - 1, x = 303.3 + 4.19*t, z = -317.6 - 1.88*t;
      if (i < 3) {
        bar(x-.64, z-1.35, x, z, .3, null);
        bar(x, z, x+.64, z+1.35, .3, null);
      } else bar(x-.64, z-1.35, x+.64, z+1.35, .3, null);
    }
    bar(302.78, -313.68, 308.81, -316.43, .5, null);
    return true;
  }
  // At Poplar the diagonal west walk is in tree and vehicle shadow
  // in the 2025 flight. Use the 2023 frame for its south landing.
  if (c.x === -220.9 && c.z === 340.9) {
    for (let i = 0; i < 22; i++) {
      const x = -227.1 + .578 * i, z = 336.4 + .499 * i;
      bar(x - 1.33, z + .36, x + 1.33, z - .36, .31, null);
    }
    bar(-228.75, 343.59, -226.7, 350.38, .5, null);
    // Stop on westbound Cumberland, across the left turn lane as well.
    bar(-206, 325.33, -201, 333.55, .6, null);
    return true;
  }
  if (c.x === -206 && c.z === 347.5) {
    for (let i = 0; i < 10; i++) {
      const x = -209.55 + .59 * i, z = 348.45 - .15 * i;
      // Each bar crosses the terrain edge at z = 348.
      const mid = x + .54 * (348 - z) / 1.19;
      bar(x - .54, z - 1.19, mid, 348, .31, null);
      bar(mid, 348, x + .54, z + 1.19, .31, null);
    }
    bar(-203.8, 351, -200.88, 349.47, .5, null);
    return true;
  }
  // Keep the ramp crossing clear of the bridge abutment. The south
  // curb is several meters north of its photographed position.
  if (c.x === 804.3 && c.z === -72) {
    for (let i = 0; i < 9; i++) {
      const x = 804.27 + .17 * i, z = -73.08 + .587 * i;
      bar(x - 1.34, z + .39, x + 1.34, z - .39, .31, null);
    }
    return true;
  }
  // Main and Walnut, from the Baker courthouse corner photograph.
  // Keep the custom signals and the south walk outside the frame.
  if (c.x === 181.9 && c.z === 195.6) {
    for (const x of [178.37,179.24,179.95,180.74,181.56,182.23,183.04,
                     183.68,184.25,184.86,185.43,186.02,186.62]) {
      const z = 195.68 - .112*(x - 178.37);
      bar(x - .68, z - 1.26, x + .68, z + 1.26, .31, null);
    }
    return true;
  }
  if (c.x === 190.1 && c.z === 199.6) {
    for (let i = 0; i < 11; i++) {
      const x = 189.47 + .398*i, z = 195.96 + .54*i;
      bar(x - 1.3, z + .54, x + 1.3, z - .54, .31, null);
    }
    return true;
  }
  if (c.x === 180.2 && c.z === 204) {
    // A wider break after the first six stripes, then continue the
    // visible spacing to the far side of the modeled lane.
    for (let i = 0; i < 13; i++) {
      const x = 178.29 + .302*i + (i >= 6 ? .12 : 0);
      const z = 197.99 + .581*i + (i >= 6 ? .18 : 0);
      bar(x - 1.26, z + .56, x + 1.26, z - .56, .31, null);
    }
    bar(175.92, 202.34, 178.55, 208.28, .5, null);
    return true;
  }
  // Locust and Clinch. Keep the original signal points. The skywalk
  // hides the south walk, so leave its mapped layout in place.
  if (c.x === -40.3 && c.z === -43.4) {
    for (let i = 0; i < 20; i++) {
      const x = -45.61 + .631*i, z = -41.47 - .077*i;
      bar(x - .594, z - 1.35, x + .594, z + 1.35, .31, null);
    }
    bar(-46, -45.75, -36.78, -49.9, .56, null);
    return true;
  }
  if (c.x === -44 && c.z === -33.2 || c.x === -29.9 && c.z === -39.3) {
    const west = c.x === -44;
    for (let i = 0; i < (west ? 15 : 14); i++) {
      const x = west ? -45.64 + .292*i : -31.51 + .272*i;
      const z = west ? -37.32 + .533*i : -42.81 + .548*i;
      bar(x - 1.35, z + .58, x + 1.35, z - .58, .31, null);
    }
    if (west) bar(-47.24, -31.5, -45.77, -28.05, .5, null);
    else bar(-27.05, -40.94, -28.62, -44.35, .5, null);
    return true;
  }
  // From Cradle of Country Music Park to the tip of the Summit Hill median.
  // The photograph shows the first eight. The rest follow the 2025 aerial.
  if (c.x === 109.5 && c.z === -520.8) {
    for (let i = 0; i < 13; i++) {
      // The first one ends at the curb.
      const x = 107.12 + .602*i, z = -522.42 + .663*i, t = i ? 1 : .12;
      bar(x - 1.33, z + .72, x + 1.33*t, z - .72*t, .31, null);
    }
    bar(110.65, -522.99, 116.05, -515.95, .57, null);
    return true;
  }
  // West Summit Hill turn lane. The narrow stripes follow the skew
  // between the ramps. Shorten the first at the modeled west curb.
  if (c.x === -249.2 && c.z === -221.8) {
    for (let i = 0; i < 10; i++) {
      const x = -252.23 + .62*i, z = -222.36 + .19*i;
      const t = i === 0 ? .51 : 1;
      bar(x + .88, z - 1.15, x - .88*t, z + 1.15*t, .3, null);
    }
    return true;
  }
  if (broadwayJunction(c, bar)) return true;
  if (cooperCrossing(c.x, c.z, bar)) return true;
  if (henleyCrossing(c, bar)) return true;
  if (westernCrossing(c, bar)) return true;
  if (hallSlip(c.x * 10, c.z * 10)) {
    const north = c.x === 509.5;
    for (const [x, z, h] of north ? hallBars.slice(0, 5) : hallBars.slice(5)) {
      const u = .885 * h, v = .466 * h;
      bar(x - u, z + v, x + u, z - v, .56, c.r, PAINT.white, c.s);
    }
    if (north) {
      // Faint broken line across the entry and the two narrow side lines.
      for (let i = 0; i < 4; i++) {
        const x = 508.51 + .99 * i, z = -620.55 - .22 * i;
        bar(x, z, x + .44, z - .1, .39, null);
      }
      bar(508.30, -620.18, 508.17, -615.63, .18, null);
      bar(513.05, -620.14, 512.63, -615.55, .18, null);
    } else {
      bar(512.59, -622.04, 518.1, -611.75, .57, null);
      bar(511.9, -611.85, 511.08, -609.22, .21, null);
    }
    return true;
  }
  const row = walks.find(({ at }) => at[0] / 10 === c.x && at[1] / 10 === c.z);
  if (!row) return false;
  if (row === peytonCheck) {
    // Keep each square on the local grade. The ends are shortened
    // slightly to leave the modeled curbs clear.
    const [dx, dz] = row.span, white = [.76, .74, .69, 1], orange = [.72, .23, .03, 1];
    const at = (i, j) => [c.x + dx * (i - 4) / 4 - .707 * j, c.z + dz * (i - 4) / 4 + .573 * j];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
      bar(...at(i, j - 1.5), ...at(i + 1, j - 1.5), .91, null, PAINT.plain, 0, (i+j)%2 ? orange : white);
    }
    return true;
  }
  const { span: [dx, dz], bar: [u, v], count, width = .3, stop } = row;
  for (let i = 0; i < count; i++) {
    const t = 2 * i / (count - 1) - 1, x = row.at[0] / 10 + t * dx, z = row.at[1] / 10 + t * dz;
    // The two eastern bars on Estabrook change grade at a diagonal
    // terrain edge (x + z = 332) and then at the z = 600 grid line.
    const cuts = row === fulmer || row === fourteenth ? [-1, 0, 1] : row === estabrook && i >= count - 2 ?
      [-1, (332 - x - z) / (u + v), (600 - z) / v, 1] : [-1, 1];
    for (let j = 1; j < cuts.length; j++) {
      const a = cuts[j - 1], b = cuts[j];
      bar(x + a * u, z + a * v, x + b * u, z + b * v, width, c.r, PAINT.white, c.s);
    }
  }
  if (row === twelfthNorth) {
    const k = width / (2 * Math.hypot(dx, dz));
    for (const side of [-1, 1]) {
      const x = c.x + (u - dz*k) * side, z = c.z + (v + dx*k) * side;
      bar(x - dx*(1+k), z - dz*(1+k), x + dx*(1+k), z + dz*(1+k), width, null);
    }
  }
  if (row === southCentral) {
    for (const side of [-1, 1]) {
      const x = c.x + .44 * side, z = c.z + 1.2 * side;
      bar(x - 3.58, z + 1.31, x + 3.58, z - 1.31, .31, null);
    }
  }
  if (row === townView) {
    for (const side of [-1, 1]) {
      const edge = t => [c.x + 1.35*side + .1*t, c.z - .135*side + t];
      for (let i = 0; i < 7; i++) {
        bar(...edge(-6.16 + 1.76*i), ...edge(-6.16 + 1.76*(i+1)), .32, c.r, PAINT.white, c.s);
      }
    }
  }
  if (stop) bar(...stop, .5, c.r, PAINT.white, c.s);
  if (row === estabrook) {
    // Split the yellow approach band at x = -264 to clear the crown.
    const z = 614.45 - 2.7 * 2.86 / 5.12;
    bar(-266.86, 614.45, -264, z, 1.9, null, PAINT.yellow);
    bar(-264, z, -261.74, 611.75, 1.9, null, PAINT.yellow);
  }
  return true;
}

// The paved tables on Volunteer Boulevard and World's Fair Park Drive, by
// position: meters along the street, 0 where another table covers it.
const tables = { '-794.4,832.6': 44, '-784.7,826.9': 44, '-461.8,29.8': 12.5, '-856.6,689': 14, '-851.3,686.8': 14 };

// Gay Street's paver junctions, between the crossings on either side. The
// middle of two of them is tan. [x, z, along Gay, across, side of the tan square]
const junctions = [
  [336.6, 17.3, 13.4, 13.4, 5.8],       // Cumberland
  [296.2, -76.2, 9.8, 13.4, 5],         // Church
  [255.2, -167.8, 5.8, 12, 0]           // Clinch
];

// c: a crossing from city.dat with its road r, the direction dx, dz along the
// road and d, its distance to the middle of the road
export function crossingPath(c, look, ex, ez) {
  // right of the road counts as positive, and people walk to the right
  const nx = -c.dz, nz = c.dx;
  const l = Math.hypot(ex, ez);
  let wx = nx, wz = nz;
  if (l > 0) {
    const s = Math.sign(ex * nx + ez * nz) || 1;
    wx = s * ex / l; wz = s * ez / l;
  }
  // a path that runs along the street says nothing about the crossing
  const across = wx * nx + wz * nz;
  if (across < .5) { wx = nx; wz = nz; }
  c.look = look; c.wx = wx; c.wz = wz;
  c.across = Math.max(wx * nx + wz * nz, .5);
  c.slant = (wx * c.dx + wz * c.dz) / c.across;     // meters along the road for each meter across it
  return c;
}

export const painted = c => c.look !== LOOK.none && c.look !== LOOK.stop;

// how far a crossing reaches along the road from its middle
export const reach = c => !painted(c) ? 0 : c.look === LOOK.slab ? length(c) / 2 - 1.9 : Math.min(6, Math.abs(c.slant) * c.r.w / 2);
const length = c => tables[`${c.x},${c.z}`] ?? 12.5;

// taken: the middles of the bars painted so far, because the two halves of a
// divided street can overlap
export function drawCrossing(c, bar, taken = []) {
  const { r, x, z, dx, dz, look } = c, hw = r.w / 2;
  if (!painted(c)) return;
  // v meters right of the middle of the road, on the line people walk
  const at = v => { const t = (v - c.v) / c.across; return [x + c.wx * t, z + c.wz * t]; };
  const strip = (width, kind, extra, a = -hw + .1, b = hw - .1) => bar(...at(a), ...at(b), width, r, kind, c.s, extra);
  if (look === LOOK.zebra || look === LOOK.ladder) {
    for (let o = -hw + .55; o < hw - .2; o += 1.2) {
      // The last bar on Peyton Manning Pass met the raised curb.
      const end = x === -530.8 && z === 914.5 && o > 3.5;
      const [X, Z] = at(end ? o - .18 : o);
      if (taken.some(([u, v]) => Math.hypot(u - X, v - Z) < .95)) continue;
      taken.push([X, Z]);
      // The east landing on Fulmer changes grade within the bars.
      if (x === -520 && z === 913.5 && o < -2) {
        bar(X - dx * 1.45, Z - dz * 1.45, X, Z, .58, r, 1, c.s);
        bar(X, Z, X + dx * 1.45, Z + dz * 1.45, .58, r, 1, c.s);
      } else bar(X - dx * 1.45, Z - dz * 1.45, X + dx * 1.45, Z + dz * 1.45, .58, r, 1, c.s);
    }
  }
  if (look === LOOK.lines || look === LOOK.ladder) {
    for (const o of [-1.5, 1.5]) {
      const [[ax, az], [bx, bz]] = [at(-hw + .3), at(hw - .3)];
      bar(ax + dx * o, az + dz * o, bx + dx * o, bz + dz * o, .3, r, 1, c.s);
    }
  }
  if (look === LOOK.brick) strip(3.6, PAINT.brick);
  if (look === LOOK.rose) strip(3.6, PAINT.rose);
  if (look === LOOK.pale) strip(3.8, PAINT.pale);
  if (look === LOOK.check) strip(4.8, PAINT.check);
  if (look === LOOK.slab) {
    strip(length(c), PAINT.pale, BED, -hw - .2, hw + .2);
    // the walkway to the Sunsphere carries on across the table in colors
    if (x === -461.8) {
      for (const [a, b, color] of [[-hw, -hw * .45, [.56, .27, .29, 1]], [-hw * .45, hw * .45, [.42, .56, .6, 1]], [hw * .45, hw, [.56, .27, .29, 1]]]) {
        strip(3.3, PAINT.plain, color, a, b);
      }
    }
  }
}

export function junctionPavers(bar) {
  // Gay Street's direction here, as in city.dat
  const l = Math.hypot(42.8, 95.8), gx = 42.8 / l, gz = 95.8 / l;
  for (const [x, z, long, wide, tan] of junctions) {
    const across = (length, width, kind, extra) => bar(x - gz * length / 2, z + gx * length / 2,
      x + gz * length / 2, z - gx * length / 2, width, null, kind, 0, extra);
    across(wide, long, PAINT.rose, BARE);
    if (tan) across(tan, tan, PAINT.pale, TAN);
  }
}

// October 2025 NAIP shows four stop lines around the triangular island.
// Fit the two on Mimosa between the modeled curb and double yellow.
// See references/riverfront/south-hills.md for the measured endpoints.
export function sherrodStops(bar) {
  // Split at the terrain breaks so a single strip cannot bridge the slope.
  const stop = (x, z, u, v, t, width = .66) => {
    const a = x + t * (u - x), b = z + t * (v - z);
    bar(x, z, a, b, width, null);
    bar(a, b, u, v, width, null);
  };
  stop(703.94, 873.25, 705.27, 876.66, .80645); // z = 876
  stop(723.03, 866.71, 723.13, 870.36, .35342); // z = 868
  stop(720.65, 880.05, 718.36, 881.44, .28384); // x = 720
  stop(740.48, 877.02, 744.54, 881.68, .74541, .70); // x + z = 1624
}

// Two junctions on Sevier. See references/stripes/riverfront.md.
export function sevierPaint(bar, vert, groundAt) {
  // The April 2023 flight shows the two white stripes obscured by
  // shadow in October 2025 on the approach to Atchley.
  bar(882.25,665.9,901.42,657.99,.15,null);
  for (const [x,z,u,v] of [
    [881.18,660.04,889.44,662.65],
    [885.96,658.32,892.42,661.43],
    [890.32,657.64,895.3,660.26],
    [894.11,657.18,898.21,659.03],
    [898.32,656.46,901.25,657.81]
  ]) bar(x,z,u,v,.45,null);

  // At Jones both flights show green across the south approach
  // and worn white dashes on the north.
  const c = Math.cos(.425), s = Math.sin(.425);
  const point = (u,v) => [999.7 + c*u + s*v, 614 - s*u + c*v];
  const green = [.18,.45,.2,1];
  // Narrow the west end where the modeled curb curves into the field.
  const edge = [[-8.42,4.04],[-7.45,4.26],[-6.06,4.93],[-3.78,4.93]];
  for (let j = 1; j < edge.length; j++) {
    const [a,b] = edge[j-1], [d,e] = edge[j];
    for (const [u,v] of [[a,3.55],[a,b],[d,e],[a,3.55],[d,e],[d,3.55]]) {
      const [x,z] = point(u,v);
      vert(x,groundAt(x,z)+.055,z,[0,0,0,-PAINT.plain],[0,0,0,0],green);
    }
  }
  for (let i = 0; i < 5; i++) {
    const u = -2.26 + 1.79*i, v = 4.26 + .022*i;
    bar(...point(u,v-.67),...point(u,v+.67),.62,null,PAINT.plain,0,green);
  }
  for (let i = 0; i < 9; i++) {
    const u = -16.65 + 1.79*i, v = -3.32 + .032*i;
    bar(...point(u,v-.29),...point(u,v+.29),.6,null);
  }
  // Join the white edge east of the north approach to the mapped line.
  bar(...point(.48,-3.04),...point(6.23,-3.8),.17,null);
  bar(...point(.78,9.36),...point(3.91,9.36),.62,null);
}
