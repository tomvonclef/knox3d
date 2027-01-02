// Street furniture, lamps and parked cars are drawn from seeded sequences, and many
// hand corrections name the spot a draw landed on. The roof corrections in
// pipeline/aerial_roofs.json and the lower ground under bridges opened and
// closed a few spots. They keep their old
// answer while the draws are made, so that nothing else in the city moves.
// Spots are x, z in decimeters.
const key = (x, z) => Math.round(x * 10) + ',' + Math.round(z * 10), set = list => new Set(list.map(([x, z]) => x + ',' + z));

// Curb spots an old outline or mound covered. They stay empty.
const OPENED = set([
  [-6972, 900], [-6970, 899], [-4759, -10115], [-8036, -3691], [-9698, 4854], [-9612, 4819],
  [-7246, -1018], [-7223, -855], [8727, 669], [-6974, 895], [-1614, -4665], [821, 3700],
  [566, 3813], [481, 3851],
  [-4855, -2064], // beside the bed of a track (railBeds.js)
  // under a mound that is gone from the street
  [4059, -8253], [4056, -8364], [4067, -8381], [-5234, -2262], [-4575, -3796],
  [5096, -1889], [-2460, -2014], [-2470, -2147], [-4593, -1742], // under a bank that streetBeds.js moves
  // the same, for street lamps
  [-8563, -9509], [4086, -8158], [3598, -5850], [3970, -8303], [-8331, -6983],
  // round the Pryor Brown Garage, which is gone, and behind Lone Tree Pass
  [2265, 95], [2179, -97], [2093, -289], [2254, 79], [2228, 20], [2202, -38], [2175, -96],
  [2149, -155], [2123, -213], [2097, -272], [2141, -334], [2274, 105], [2236, 20],
  [2198, -64], [2160, -149], [2122, -234], [2184, -346], [2101, -306], [352, -5529],
]);
// Curb spots a new outline or a bridge covers. They are drawn, then left out.
const CLOSED = set([
  [-5895, 576], [992, 3623], [906, 3662], [-1788, -4080], [-1873, -4043], [974, 3635],
  [-1724, -4112], [-5725, 501],
  [-4760, -3420], [-4704, -3589], [5067, -1864], [5147, -1912], // on or beside a bank that streetBeds.js moves
  [624, -5659], // by the corner stair of Lone Tree Pass
  [-8463, -9591], // a mast on top of a mound, now under the ramp
]);
// Cars in the 2025 photograph that stood under an old roof. They are parked
// after the shuffle.
const CARS = set([
  [-3702, -5288], [368, -9922], [9178, 6102], [9198, 6178], [-7032, -852], [-3888, -5128],
  [-4118, -6772], [8318, 862], [-5272, 2778], [-7292, -398], [-7298, -812], [-3842, -6818],
  [-6688, 8362], [-8278, 2868], [4112, 8378], [-8238, 638], [948, -6438], [6958, 1218],
  [9228, 468], [-9222, -542], [672, 2848],
]);
export const curbDraw = (x, z, free) => CLOSED.has(key(x, z)) || free && !OPENED.has(key(x, z));
export const curbClosed = (x, z) => CLOSED.has(key(x, z));
export const uncoveredCar = (x, z) => CARS.has(key(x, z));
