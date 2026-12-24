// Candy Factory, park side. In this frame u points north along the tracks,
// v east. The two brick fronts are skewed relative to the rear wall.
// Dimensions from the 2570597SE roof, wall and balcony returns.
import { rng } from './common.js';

const turn = .416, east = u => 13.47 + .069 * u;
const south = -24.05, north = 21.02, left = -7.58, right = 5.86, joint = -4.44;
const toMap = ([u, v]) => [-396 - Math.sin(turn) * u + Math.cos(turn) * v,
  91 - Math.cos(turn) * u - Math.sin(turn) * v];
const front = u => [u, east(u)];

// The glass link steps back from both wings. The narrow brick pier on
// its south side is set further back still. Keep this notch in the roof.
export const candyOutline = [
  [south, -13.65], front(south), front(left), [left, 9.52],
  [joint, 9.75], [joint, 10.87], [right, 11.56], front(right), front(north), [north, -13.78]
].map(toMap);

const iron = '#22272b', steel = '#343333', trim = '#d4b67f';
const floors = [39.12, 35.31, 31.50, 27.69, 23.88, 20.07, 16.26];

// Dark metal sash. Keep the transom high in a door and the two
// sidelights narrow on the big living-room windows.
function sash(G, x, y, w, h, door, r) {
  const g = r(), pane = g < .28 ? '#6d7775' : g < .65 ? '#35434c' : '#45494a';
  const z = .066, sill = door ? .04 : .64, bottom = y + sill, middle = bottom + h / 2;
  G.set('#302a28').box(x, middle, .032, w + .17, h + .18, .08);
  G.set(pane, .22, .39, g < .24 ? -.12 : -.013).box(x, middle, .09, w, h, .04);
  G.set(steel, .54, .4).box(x, bottom + h * (door ? .76 : .72), .129, w, .052, z);
  if (!door) {
    for (const d of [-1, 1]) G.box(x + d * w * .28, middle, .13, .055, h, z);
    G.set('#cdc1a5', .88).box(x, bottom - .072, .115, w + .22, .106, .235);
  } else {
    G.set('#aba687', .44, .64).box(x + .42, y + .98, .164, .135, .034, .067);
    G.set('#d1bd87', .55, .25, -.16).sph(x + .89, y + 1.97, .165, .077, 6, 4, 1.3);
  }
}

function balcony(G, x, y, width, depth, r) {
  const b = width / 2, n = Math.ceil(width / .158);
  G.push(x, y, 0).set(iron, .58, .45)
    .box(0, -.091, depth * .5, width + .06, .182, depth)
    .box(0, 1.052, depth, width, .054, .055)
    .box(0, .102, depth, width, .043, .04);
  for (let i = 1; i < n; i++) {
    const u = -b + width * i / n;
    G.bar([u, .1, depth], [u, 1.04, depth], .014, 4, 1, true);
  }
  for (const u of [-b, b]) {
    G.box(u, .52, depth, .055, 1.07, .055).box(u, 1.052, depth / 2, .058, .055, depth)
      .box(u, .095, depth / 2, .04, .04, depth);
    for (let j = 1; j < 9; j++) G.bar([u, .1, j * depth / 9], [u, 1.04, j * depth / 9], .014, 4, 1, true);
  }
  // Pots and chairs vary between balconies. Their positions are estimates.
  if (r() < .68) {
    const u = (r() < .5 ? -1 : 1) * (b - .39);
    G.set('#805743').cyl(u, .2, depth - .38, .156, .4, 7, 1.3)
      .set('#506c37').sph(u, .544, depth - .38, .251, 7, 4, 1.1);
  }
  if (r() < .62) {
    const u = (r() - .5) * 1.2;
    G.set(r() < .5 ? '#608489' : '#b7b29d').box(u, .45, .67, .51, .06, .49)
      .box(u, .72, .435, .51, .54, .058, -.13);
    for (const sign of [-1, 1]) G.set(iron).box(u + .21 * sign, .218, .66, .04, .44, .46);
  }
  G.pop();
}

export function candyFront(G, face) {
  const r = rng(764);
  for (const [a, b] of [[1, 2], [7, 8]]) face(candyOutline[a], candyOutline[b], w => {
    // Four bays on each wing, with paired brick pilasters around the
    // windows and a buff frame running across the shorter top storey.
    const pitch = w / 4;
    G.set(trim, .87).box(0, 42.97, .066, w, .47, .16).box(0, 39.92, .072, w, .43, .17)
      .set('#393835', .68, .36).box(0, 43.4, .074, w + .16, .171, .25);
    for (let i = -2; i <= 2; i++) {
      const x = i * (pitch - .1);
      G.set(trim, .89).box(x, 41.43, .072, .38, 3.43, .16);
      if (Math.abs(i) === 2) continue;
      for (const side of [-1, 1]) {
        const u = i * pitch + side * .48;
        G.set('#733e32', .95, 0, 0, 16).box(u, 31.76, .065, .17, 15.5, .145);
        for (let j = 0; j < 23; j++) G.box(u, 24.43 + j * .655, .14, .18, .22, .095);
      }
    }
    for (let j = 0; j < floors.length; j++) {
      const y = floors[j];
      for (let i = 0; i < 4; i++) {
        const door = (i === 0 || i === 3) && j < 4, x = (i - 1.5) * pitch;
        sash(G, x, y, door ? 1.17 : pitch * .66, door ? 2.97 : j ? 2.31 : 1.67, door, r);
        if (door) balcony(G, x, y, pitch - .39, 1.48, r);
      }
    }
  });

  // Recessed gallery with three bands of glazing, a projecting coping
  // and a continuous vertical mullion at each side of the balcony doors.
  face(candyOutline[5], candyOutline[6], w => {
    G.set('#363a3a', .62, .43).box(0, 28.87, .028, w, 29.74, .096);
    G.set('#777c77', .68, .27).box(0, 43.62, -.5, w + .08, 1.04, 1.33)
      .set('#494f4c', .53, .28).box(0, 44.18, -.48, w + .17, .134, 1.48);
    for (const [j, y] of floors.entries()) {
      const h = j ? 2.98 : 3.32, pitch = (w - .46) / 8;
      for (let k = 0; k < 8; k++) {
        const x = (k - 3.5) * pitch, b = y + .064;
        G.set(r() < .3 ? '#62737b' : '#394e5a', .16, .52, j % 3 === 0 ? -.056 : -.012)
          .quad([x - pitch / 2, b, .101], [x + pitch / 2, b, .101],
            [x + pitch / 2, b + h, .101], [x - pitch / 2, b + h, .101]);
        G.set(iron, .56, .43).box(x - pitch / 2, b + h / 2, .121, .069, h, .075);
      }
      for (const dy of [1, 2.16]) G.box(0, y + dy, .12, w - .44, .068, .07);
      if (j < 4) balcony(G, 1, y, 3.75, 1.36, r);
    }
    // One open parasol in the September 2022 view.
    G.set('#726755').cyl(1.42, 40.34, .92, .023, 2.4, 6)
      .set('#883d45', .94).cyl(1.42, 41.34, .92, 1, .48, 8, .055);
  });
}
