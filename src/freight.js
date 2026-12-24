// Parked stock seen from the Gay Street viaduct, August 2018. Apply
// the observed order to existing rail centres, never across a turnout.
// Local +Z follows the car. Stations here run northeast from the camera.
export function yardStock(x, z) {
  const u = (x + 42) * .785 - (z + 735) * .62;
  const v = (x + 42) * .62 + (z + 735) * .785;
  if (u < 8 || u > 171) return;
  // Leave the track to the left clear of standing cars.
  if (v > -11 && v < -6) return null;
  if (v > -4 && v < .6) {
    if (u > 89 && u < 140) return null;
    if (u < 29) return 'round';
    return u < 55 ? 'grey' : 'oxide';
  }
  if (v > 4 && v < 8) return u < 41 ? 'black' : u < 76 ? 'cream' : null;
  if (v >= 8 && v < 13) return u < 65 ? 'oxide' : null;
}

const steel = '#757675', rust = '#814730', dark = '#393333';
const metal = (g, color = steel) => g.set(color, .64, .38, 0, 5);

function hopper(g, kind) {
  const body = kind === 'oxide' ? '#794137' : kind === 'round' ? '#d3cab3' : '#979494';
  metal(g, body).box(0, 2.79, 0, 2.85, 2.37, 13.96);
  for (const side of [-1, 1]) {
    // Shallow pitched shoulders below the two raised running boards.
    metal(g, body).box(side * .72, 4.025, 0, 1.49, .31, 13.97, 0, 0, -side * .153);
    for (const z of [-6.89, -4.6, -2.3, 0, 2.3, 4.6, 6.89]) {
      metal(g, kind === 'round' ? steel : rust)
        .box(side * 1.44, 2.805, z, .067, 2.42, .074)
        .box(side * .968, 4.183, z, .74, .319, .069);
    }
    metal(g).box(side * .966, 4.36, 0, .692, .078, 13.98);
    for (let i = -3; i <= 3; i++) {
      metal(g, '#505355').box(side * .966 + i * .091, 4.411, 0, .024, .026, 13.88);
    }
    for (const z of [-6.92, 6.92]) {
      metal(g).box(side * .321, 4.363, z, .641, .085, .264);
    }
    // End ladders, with the two sides staggered along the train.
    for (const x of [.72, 1.258]) metal(g, body).box(side * x, 2.655, side * 7.13, .056, 3.29, .057);
    for (let j = 0; j < 10; j++) g.box(side * .989, 1.22 + j * .325, side * 7.13, .579, .029, .04);
    metal(g, body).box(0, 2.58, side * 7.02, 2.89, .158, .117);
    for (const h of [1.133, 4.212]) g.box(0, h, side * 7.091, 2.89, .114, .192);
    for (const x of [-1.323, -.48, .48, 1.323]) g.box(x, 2.678, side * 7, .074, 3.08, .103);
  }
  // The hand brake sits on the ladder end below the top rail.
  metal(g, dark).box(.21, 2.38, 7.084, .249, .42, .224)
    .tor(.21, 2.58, 7.246, .218, .021, 5, 16, 0);
  for (let i = 0; i < 3; i++) {
    const x = .218 * Math.cos(i * Math.PI / 3), y = .218 * Math.sin(i * Math.PI / 3);
    g.bar([.21 - x, 2.58 - y, 7.246], [.21 + x, 2.58 + y, 7.246], .014, 4);
  }
  g.cyl(.21, 2.58, 7.192, .047, .181, 8, 1, Math.PI / 2);
  // Three sloped discharge bays above the centre sill.
  for (const z of [-3.8, 0, 3.8]) {
    for (const side of [-1, 1]) {
      metal(g, body).box(side * .925, 1.217, z, 1.366, .112, 3.568, 0, 0, side * .714);
      g.box(0, 1.215, z + side * 1.25, 1.57, .114, 1.53, -side * .68);
    }
    metal(g, dark).box(0, .766, z, .984, .226, 1.391);
  }
  if (kind === 'round') {
    for (let i = -2; i <= 2; i++) {
      metal(g, '#7b817d').cyl(0, 4.281, i * 2.53, .36, .166, 14);
      metal(g, '#4e687e').cyl(0, 4.378, i * 2.53, .407, .068, 14);
      metal(g, '#ddd5bc').cyl(0, 4.416, i * 2.53, .322, .058, 14);
      metal(g).box(0, 4.456, i * 2.53, .915, .054, .072);
    }
  } else {
    metal(g, dark).box(0, 4.283, 0, .885, .138, 13.32);
    for (let i = 0; i < 7; i++) {
      const z = (i - 3) * 1.895;
      metal(g, kind === 'oxide' ? '#a79d91' : '#78655a').box(0, 4.369, z, .873, .087, 1.842);
      for (const d of [-.78, .78]) {
        metal(g).box(0, 4.439, z + d, 1.083, .069, .078);
        metal(g, rust).box(.496, 4.356, z + d, .093, .21, .102);
      }
    }
  }
}

function tanker(g, kind) {
  const body = kind === 'black' ? '#343335' : '#ccc4b7';
  // Dished heads are shallower than a full hemisphere. Stop short
  // of the end platforms and leave the couplers exposed.
  metal(g, body).cyl(0, 2.56, 0, 1.425, 12.62, 24, 1, Math.PI / 2, 0, 0, true);
  for (const s of [-1, 1]) {
    g.push(0, 2.56, s * 6.31, Math.PI / 2);
    metal(g, body).sph(0, 0, 0, 1.425, 24, 10, .38);
    g.pop();
    metal(g, dark).box(0, 1.06, s * 7.04, 2.713, .107, .622);
    for (const z of [1.96, 5.94]) {
      metal(g, kind === 'black' ? '#543c32' : '#938274')
        .cyl(0, 2.56, s * z, 1.447, .067, 24, 1, Math.PI / 2, 0, 0, true);
    }
    for (const z of [-1.32, 0, 1.32]) metal(g, body).box(s * .841, 4.341, z, .053, .924, .053);
    for (const h of [4.422, 4.804]) {
      g.box(s * .841, h, 0, .055, .052, 2.68);
      g.box(0, h, s * 1.32, 1.688, .052, .054);
    }
    for (const z of [-.232, .232]) {
      metal(g, body).box(s * 1.49, 2.426, z, .056, 2.46, .051);
      g.bar([s * 1.49, 3.636, z], [s * .841, 4.07, z], .029, 5);
    }
    for (let i = 0; i < 9; i++) g.box(s * 1.49, 1.285 + i * .29, 0, .051, .035, .491);
  }
  metal(g, body).box(0, 4.012, 0, 1.837, .076, 2.765);
  for (const z of [-.59, .59]) {
    metal(g, body).cyl(0, 4.178, z, .406, .32, 14);
    metal(g, kind === 'black' ? '#56382f' : '#ae9a86').cyl(0, 4.351, z, .453, .062, 14);
  }
}

export function freightBody(g, kind) {
  if (kind === 'black' || kind === 'cream') tanker(g, kind);
  else hopper(g, kind);
  return g;
}
