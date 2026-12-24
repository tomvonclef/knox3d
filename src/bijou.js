// The Lamar House faces Gay Street. Local x runs south along Gay and z
// west along Cumberland. The three roofs step up toward the stage house.
import * as T from 'three';
import { Geo, propMat, rng } from './common.js';
import { plank } from './crossover.js';
import { paintSign } from './signs.js';

const TURN = .424 - Math.PI / 2, X = 330.5, Z = 26.3;
const ivory = '#cbc6bb', wall = '#bcbaae', trim = '#c8c6bf', sash = '#373334';
const brick = '#784438', zinc = '#696463', roof = '#934136', iron = '#282427';
const blue = '#122955', gold = '#ffd898', white = '#fffaf0';
const front = [1.97, 4.93, 7.87, 10.96, 13.82, 16.74, 19.58], side = [2.08, 6.2, 8.71, 12.52];
const sills = [33.91, 37.64, 41.35], heads = [36.04, 39.74, 43.17];
const masonry = (G, color = wall) => G.set(color, .87);
const block = (G, a, b, d, e, low, high) => G.box((a + b) / 2, (low + high) / 2, (d + e) / 2, b - a, high - low, e - d);
const pane = (G, x, y, d, w, h) => G.quad(
  [x - w / 2, y - h / 2, d], [x - w / 2, y + h / 2, d],
  [x + w / 2, y + h / 2, d], [x + w / 2, y - h / 2, d]);

// The triangular and segmental hoods alternate along each row. Sweep
// the raised moulding along the outer edge of the tympanum.
function hood(G, x, y, round) {
  const n = round ? 10 : 2;
  const p = (i, z) => [x + (i / n - .5) * 1.51, y + .08 +
    (round ? .39 * Math.sin(i * Math.PI / n) : i % 2 * .39), z];
  G.set(trim).box(x, y - .005, -.065, 1.45, .17, .27);
  G.set(ivory).box(x, y + .066, -.134, 1.57, .065, .23);
  for (let i = 0; i < n; i++) {
    const a = p(i, -.088), b = p(i + 1, -.088);
    G.set(wall).tri(a, b, [x, y + .06, -.088]);
    G.set(trim).quad(a, p(i, .04), p(i + 1, .04), b)
      .bar(p(i, -.17), p(i + 1, -.17), .071, 4);
    G.set(ivory).bar(p(i, -.218), p(i + 1, -.218), .026, 4);
  }
}

function elevation(G, length, bays, random, nocturnal) {
  // y is absolute. Each reveal starts at local z = 0 and goes into the wall.
  const w = 1.13, band = (a, b) => block(masonry(G), 0, length, 0, .52, a, b);
  band(33.7, sills[0]);
  let x0 = 0;
  for (const [i, x] of bays.entries()) {
    block(masonry(G), x0, x - w / 2, 0, .52, sills[0], 44.79);
    x0 = x + w / 2;
    for (let j = 0; j < 3; j++) {
      const low = sills[j], top = heads[j], h = top - low, y = low + h / 2;
      block(masonry(G), x - w / 2, x0, 0, .52, top, sills[j + 1] || 44.79);
      G.set(sash, .55, .2);
      pane(G, x, y, .19, w, h);
      const on = j === 0 && nocturnal ? .14 : random() < .13 ? .06 : 0;
      for (const s of [-1, 1]) {
        G.set(on ? '#eab77b' : random() < .13 ? '#746f61' : '#29353b', .17, .4, -on);
        pane(G, x, y + s * h / 4, .168, .978, h / 2 - .087);
      }
      G.set(sash, .47, .3).box(x, y, .136, 1.03, .055, .09);
      G.set(trim).box(x, low - .018, -.006, 1.24, .083, .138);
      hood(G, x, top + .105, !!(i % 2));
    }
  }
  block(masonry(G), x0, length, 0, .52, sills[0], 44.79);
  for (const y of sills.slice(1)) G.set(ivory).box(length / 2, y - .032, -.009, length, .053, .063);
  for (const [y, n, size] of [[33.55, 2.2, .32], [44.78, 1.83, .68]]) {
    const depth = size + .11;
    G.set(ivory).box(length / 2, y + .16, -size / 2, length + size * 2, .15, depth)
      .box(length / 2, y + .244, -size / 2, length + depth * 2, .054, depth + .11);
    if (size > .5) G.set(trim).box(length / 2, y + .343, -.22, length + 1.45, .16, 1.06);
    const count = Math.round(length * n);
    for (let i = 0; i < count; i++) {
      G.set(trim).box((i + .5) * length / count, y - .016, -.43 * size, .177, .212, size * .94);
    }
  }
}

function lamar(G) {
  const random = rng(1817), start = .29, end = 21.59, depth = 14.98;
  G.push(start, 0, .38);
  elevation(G, end - start, front.map(x => x - start), random, true);
  G.pop();
  G.push(start, 0, depth, 0, Math.PI / 2);
  elevation(G, depth - .38, side.map(d => depth - d).reverse(), random, false);
  G.pop();
  G.push(end, 0, .38, 0, -Math.PI / 2);
  elevation(G, depth - .38, side.map(d => d - .38), random, false);
  G.pop();
  // Sloped membrane inside the high cornice. The back wall meets the
  // first brick gable, leaving the two narrow returns visible.
  block(masonry(G), start + .41, end - .41, .9, depth - .19, 33.51, 44.24);
  block(masonry(G), start, end, depth - .24, depth, 29, 44.81);
  G.set('#66615e', .94);
  plank(G, [.53, 45.06, .31], [21.38, 45.06, .31], [21.38, 44.4, depth], [.53, 44.4, depth], .15);
  for (const x of [7.21, 14.37]) {
    G.set(zinc).box(x, 44.84, 6.4, 1.28, .58, 1.37)
      .set('#423d3d').cyl(x, 45.17, 6.4, .41, .086);
  }

  // Deep ticket lobby under the marquee, two restaurant windows to
  // the south and display windows on the Cumberland corner.
  block(masonry(G), .87, end, 2.66, depth, 28, 33.74);
  block(masonry(G), start, .94, 3.4, 11, 28, 33.7);
  block(masonry(G), start, end, 12.16, depth, 28, 33.72);
  for (const [a, b] of [[start, 1.03], [2.19, 2.84], [7.24, 8.01], [9.2, 10.06], [14.56, 15.54],
    [19.96, end]]) block(masonry(G), a, b, .38, 2.9, 29, 33.71);
  for (const [a, b] of [[.38, .99], [2, 3.54], [10.96, 11.2]]) block(masonry(G), start, 1.03, a, b, 29, 33.68);
  for (const [a, b, d, n] of [[1.03, 2.19, .64, 1], [2.84, 7.24, .57, 3], [8.01, 9.2, .68, 1],
    [10.06, 14.56, 2.51, 4], [15.54, 19.96, .78, 1]]) {
    const step = (b - a) / n, door = n === 4 || n === 1, lo = door ? 30.59 : 31.01;
    block(G.set('#40433e'), a, b, d, 2.77, 29, 33.59);
    for (let j = 0; j < n; j++) {
      const x = a + (j + .5) * step;
      pane(G.set(door ? '#473a33' : '#21262b', .17, .41, -.073), x, (lo + 33.06) / 2, d - .023, step - .116, 33.06 - lo);
      pane(G.set('#2e302d', .23, .2), x, 33.28, d - .024, step - .08, .29);
      if (door) G.set('#978669', .36, .54).box(x + .33, 31.61, d - .082, .035, .38, .087);
    }
  }
  G.set('#49413a').box(.61, 31.84, 1.5, .17, 3.38, 1.21).box(.53, 32.2, 11.71, .2, 3.93, 1.23);
  G.set('#15181a').box(.5, 31.93, 1.49, .1, 2.87, .93).box(.36, 32.16, 11.65, .16, 3.4, 1.06);
  for (const x of [9.61, 15.11]) {
    G.set(iron).box(x, 32.04, .234, .72, 1.46, .28).box(x, 32.81, .206, .82, .09, .37);
    G.set('#c2b097', .35, .3, -.055).box(x, 32.08, .083, .58, 1.16, .036);
    G.set(iron).tri([x - .42, 32.86, .09], [x, 33.07, .09], [x + .42, 32.86, .09]);
  }
  // Fluted canopy anchors and paired braces.
  for (const x of [9.42, 15.6]) {
    G.set(trim).box(x, 35.49, .24, .48, 3.29, .27);
    for (let j = -1; j <= 1; j++) G.box(x + j * .18, 35.53, .098, .075, 3.37, .084);
    for (const h of [36.38, 37.12]) G.set(zinc).bar([x, h, .14], [x, 34.97, -2.26], .028, 5);
  }
  // The Bistro has one continuous display to the left of its door
  // and a deeper sash recessed in the short south wing.
  block(masonry(G), 21.56, 25.76, .81, 14.68, 28, 36.08);
  block(masonry(G), 21.56, 25.76, .36, .82, 33.2, 36.08);
  block(masonry(G), 24.94, 25.76, .36, .82, 28, 33.21);
  block(masonry(G), 20.05, 21.64, .38, 2.75, 28, 33.7);
  block(masonry(G), 21.58, 24.96, .36, .81, 28, 31.25);
  for (const [l, r, d, lo, hi] of [[21.58, 24.94, .698, 31.25, 33.2], [15.7, 18.95, .54, 31.11, 32.98]]) {
    G.set('#263531', .75).box((l + r) / 2, 32.09, d + .112, r - l, 2.46, .21);
    pane(G.set('#19181a', .21, .37), (l + r) / 2, (lo + hi) / 2, d, r - l - .12, hi - lo);
    G.set('#354541', .66).box((l + r) / 2, lo, d - .02, r - l, .075, .097);
    for (const x of [l + .21, r - .21]) {
      for (let i = -1; i < 2; i++) {
        G.set(i ? '#593a3a' : '#432b31').box(x + i * .093, (lo + hi) / 2, d - .013 - .009 * Math.abs(i),
          .092, hi - lo - .05, .013);
      }
    }
  }
  G.set('#282e2d').box(19.52, 31.99, .548, 1.12, 2.98, .09);
  pane(G.set('#171918', .27, .27), 19.51, 31.89, .497, .87, 2.14);
  G.set('#94826b', .33, .6).box(19.18, 31.74, .42, .045, .46, .115);
  for (const [y, l] of [[33.65, 21.58], [36.15, 21.17]]) {
    block(masonry(G, trim), l, 25.87, -.07, .79, y, y + .13);
    for (let x = l + .07; x < 25.87; x += .4) G.box(x, y - .092, .214, .16, .186, .34);
  }
  block(masonry(G, trim), 21.42, 25.84, .53, 14.78, 35.99, 36.23);
  block(G.set('#514c46'), 21.79, 25.63, .72, 14.67, 36.15, 36.26);
  G.set('#756f63').box(23.74, 33.97, .228, .49, .38, .33);
}

// Red standing seams cover only the steep slopes around the dark roof membranes.
// Eaves rise by just over three metres at the fly tower.
function hall(G, a, b, eave, peak, nose) {
  const left = .91, right = 24.72;
  block(G.set(brick, .85, 0, 0, 16), left, right, a, b, 27, eave - .04);
  const ridge = (left + right) / 2, bend = eave + 2.89;
  const section = [[left - .16, eave], [left + 3.6, bend], [ridge, peak], [right - 3.6, bend], [right + .16, eave]];
  for (let i = 0; i < section.length - 1; i++) {
    const [x, y] = section[i], [u, h] = section[i + 1];
    const pitched = !i || i === 3;
    G.set(pitched ? roof : '#514e4c', pitched ? .62 : .94, pitched ? .22 : 0);
    plank(G, [x, y, a], [u, h, a], [u, h, b], [x, y, b], .16);
    for (let j = 0, count = pitched ? Math.round((b - a) / .51) : 0; j < count; j++) {
      const d = a + j * (b - a) / count;
      G.set('#78342a', .53, .38).bar([x, y + .017, d], [u, h + .017, d], .036, 4);
    }
    for (const z of [a, b]) G.set(brick, .88, 0, 0, 16)
      .quad([x, eave - .19, z], [x, y, z], [u, h, z], [u, eave - .19, z]);
  }
  for (const x of [left, right]) {
    G.set(roof, .66, .26).box(x, eave - .077, (a + b) / 2, .46, .22, b - a + .09)
      .box(x, (eave + 30) / 2, a + .26, .24, eave - 30, .19);
    G.set('#613330', .9, 0, 0, 16).box(x, eave - 1.05, (a + b) / 2, .22, .26, b - a);
  }
  if (nose) {
    // Stepped parapet at the junction with the older hotel.
    for (let i = 0; i < 6; i++) {
      const d = a + 5.13 + .6 * i, top = 47.86 - i * .38;
      block(G.set(brick, .87, 0, 0, 16), .98, 1.41, d, d + .6, 44.08, top);
      G.set(zinc).box(1.19, top + .048, d + .31, .52, .096, .67);
    }
    for (const x of [.96, right - .42]) block(G.set(brick, .87, 0, 0, 16), x, x + .42, a, a + 5.13, eave - .09, 47.86);
    G.set(zinc).box(1.15, 47.96, a + 2.56, .56, .2, 5.16);
    G.set(brick, .88, 0, 0, 16).box(12.77, 47.33, a, 23.42, 2.17, .38);
    G.set(zinc).box(12.77, 48.42, a, 23.48, .14, .44);
  } else {
    G.set(brick, .9, 0, 0, 16).box(1.91, 48.73, a + .52, 1.26, 4.78, 1.14);
    G.set('#736567').box(1.91, 51.11, a + .52, 1.41, .14, 1.32);
    G.set('#563631', .9, 0, 0, 16).box(12.81, 50.36, a + .17, 17.31, 1.32, .35);
    G.set(zinc).box(12.81, 51.06, a + .17, 17.42, .13, .42);
  }
}

function auditorium(G) {
  hall(G, 14.93, 39.62, 44.43, 47.79, true);
  hall(G, 39.62, 50.7, 47.5, 50.89, false);
  for (const [a, b, top] of [[15.04, 20.83, 37.32], [20.83, 25.1, 38.54], [25.1, 29.99, 41.35]]) {
    block(G.set(brick, .9, 0, 0, 16), 24.45, 26.6, a, b, 28, top - .07);
    block(G.set(zinc), 24.39, 26.72, a, b, top - .1, top);
  }
  // Visible doors in the brick wall along Cumberland.
  for (const [z, y, w, h] of [[15.91, 32.57, 1.32, 2.67], [16.11, 35.87, 1, 1.82],
    [16.11, 38.73, 1, 1.77], [23.85, 32.67, 1.24, 2.56], [26.25, 32.48, 1.46, 2],
    [26.72, 40.18, 1.25, 2.47], [30.13, 35.89, 1.5, 2.69], [47.91, 33.47, 3, 3.51]]) {
    G.set('#3a3030').box(.865, y, z, .14, h + .12, w + .2);
    G.set('#26282b', .52, .13).box(.772, y, z, .07, h, w);
    if (w === 1) G.set(trim).box(.8, y - h / 2, z, .31, .11, w + .11);
  }
  // Frames and gooseneck lights on the two billboards.
  for (const [z, y, w, h] of posters) {
    G.set(iron).box(.732, y, z, .31, h + .24, w + .21);
    for (const s of [-1, 1]) {
      G.set('#747370').bar([.9, y + h / 2 + .59, z + s * w * .23], [.06, y + h / 2 + .59, z + s * w * .23], .046);
      G.set(iron).cyl(.06, y + h / 2 + .49, z + s * w * .23, .19, .17, 8, .42);
    }
  }
  fireEscape(G);
}

const posters = [[19.46, 39.35, 4.05, 8.51], [43.57, 41.62, 6.65, 7.85]];

// Two parallel flights return to the street at different points. Only
// the bottom flight reaches the pavement. Keep the cane-green canvas
// above the long flight in short curved panels as it descends.
const flights = [[26.39, 32.03, 39.05, 35.32, 21], [33.06, 38.12, 35.32, 32.03, 19],
  [29.71, 34.58, 34.84, 31.62, 18]];
function fireEscape(G) {
  const left = -.36, right = .96;
  const rail = (a, b, y, h, x = left) => {
    const n = Math.ceil((b - a) / .24);
    G.set(iron, .64, .45).bar([x, y + 1.03, a], [x, h + 1.03, b], .031, 5);
    for (let j = 0; j <= n; j++) G.box(x, y + (h - y) * j / n + .5, a + (b - a) * j / n, .028, 1, .031);
  };
  for (const [a, b, y, h, count] of flights) {
    const dz = (b - a) / count, dy = (h - y) / count;
    G.set(iron, .61, .5);
    for (let j = 0; j < count; j++) {
      G.box(.3, y + (j + .5) * dy, a + (j + .5) * dz, 1.29, .045, dz + .036);
    }
    for (const x of [left, right]) {
      G.bar([x, y - .06, a], [x, h - .06, b], .13, 4);
      rail(a, b, y, h, x);
    }
  }
  const awning = [[24.97, 39.05], [26.39, 39.05], [32.03, 35.32], [33.06, 35.32], [38.12, 32.03], [39.56, 32.03]];
  for (let j = 1; j < awning.length; j++) {
    const [a, y] = awning[j - 1], [b, h] = awning[j];
    if (y === h) {
      G.set(iron).box(.3, h - .11, (a + b) / 2, 1.38, .22, b - a);
      rail(a + .04, b - .04, h, h);
    }
    const profile = [[-.61, 2.02], [-.61, 2.38], [-.54, 2.6], [-.36, 2.79], [-.11, 2.91], [.13, 2.94], [1, 2.94]];
    for (let k = 1; k < profile.length; k++) {
      const [x, u] = profile[k - 1], [X, U] = profile[k];
      G.set('#174236', .91).quad([x, u + y, a], [x, u + h, b], [X, U + h, b], [X, U + y, a]);
    }
    if (j < awning.length - 1) G.set(iron).box(left, h + 1.21, b, .066, 2.43, .065);
  }
  for (const z of [25.55, 29.69, 38.77]) G.set(iron).box(-.31, 34.11, z, .095, 6.1, .095);
  G.set(iron).box(.4, 34.74, 29.1, 1.29, .19, 1.22);
  rail(28.52, 29.64, 34.84, 34.84);
}

const bladeX = 12.15, bladeD = -1.04;
function marquee(G) {
  // A pair of spokes supports the double-sided blue blade above the canopy.
  for (const y of [39.27, 42.31]) {
    G.set(ivory, .57, .13).box(bladeX, y, -.14, .073, .091, 1.2);
    for (const s of [-1, 1]) G.bar([bladeX, y, -.72], [bladeX + s * .88, y + .38, .39], .026);
  }
  G.set(blue, .43, .28).box(bladeX, 40.86, bladeD, .265, 3.91, .83)
    .box(bladeX, 42.38, bladeD, .34, .29, .96)
    .cyl(bladeX, 38.88, bladeD, .187, .34, 16, 1, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    G.set('#bfcfda', .49, .39, -.14).box(bladeX, 40.79, bladeD + s * .419, .268, 3.72, .034);
  }
  // Returns turn into a short diagonal on each corner.
  const a = 9.14, b = 15.32;
  G.set(blue, .51, .19).box(12.23, 34.31, -1.03, b - a, 1.31, 2.85)
    .box(12.23, 34.31, -.712, 7.04, 1.28, 2.15);
  for (const s of [-1, 1]) {
    const u = 12.23 + s * 3.31;
    G.push(u, 34.31, -2.061, 0, -s * Math.PI / 4).set(blue).box(0, 0, 0, .77, 1.32, .32);
    for (const k of [-1, 1]) G.set(white, .62, .11, -.23).box(.329 * k, 0, -.17, .024, 1.14, .019);
    G.pop();
  }
  // Lit soffit and warm lamps above the ticket doors.
  G.set('#d4c7a5', .68, .1, -.087).box(12.23, 33.629, -.817, 6.67, .046, 2.47);
  for (const z of [-2.33, -.77, .16, 1.36]) {
    for (let j = 0; j < 18; j++) G.set(gold, .37, .1, -.69)
      .box(10.22 + j * .239, z > .5 ? 33.493 : 33.587, z, .09, .085, .092);
  }
  crown(G, bladeX, 42.79, bladeD, .748, true);
  crown(G, 12.23, 34.94, -2.324, 1.13, false);
  for (const s of [-1, 1]) crown(G, 12.23 + s * 3.415, 34.93, -.84, .692, true);
}

// Half-round fan, light bulbs and a matching edge strip on each face.
function crown(G, x, y, z, r, transverse) {
  G.push(x, y, z, 0, transverse ? Math.PI / 2 : 0);
  const h = r > .96 ? .77 : r, n = 24;
  const v = (k, scale, d) => [Math.cos(k * Math.PI / n) * scale * r, Math.sin(k * Math.PI / n) * scale * h, d];
  G.set(blue);
  for (let i = 0; i < n; i++) {
    G.set(blue).quad(v(i, 1, -.122), v(i + 1, 1, -.122), v(i + 1, 1, .122), v(i, 1, .122));
    for (const d of [-.122, .122]) {
      G.set(blue, .49, .25, -.034).tri([0, 0, d], v(i, 1, d), v(i + 1, 1, d));
      G.set('#cadfff', .3, .3, -.28).bar(v(i, .79, d), v(i + 1, .79, d), .012, 4, 1, true);
      if (!(i % 4)) G.bar(v(i, .32, d), v(i, .79, d), .014, 4, 1, true);
      const [a, b] = v(i + .5, .919, d);
      G.set('#e3f3ff', .41, .21, -.53).box(a, b, d * 1.05, .039, .038, .034);
    }
  }
  G.pop();
}

// The return at (2.39, -3.19) is on the arm with the street plate.
// A second arm runs out above Cumberland and carries the turn warning.
function crossing(G) {
  const black = '#171919';
  G.set(black, .56, .38).lathe([[.27, 30.28], [.27, 30.7], [.2, 30.79],
    [.18, 30.91], [.12, 31], [.095, 36.86], [.15, 36.91], [.15, 36.98], [.02, 37]], 10, 2.39, 0, -2.56);
  G.bar([2.39, 36.73, -2.56], [2.39, 36.79, -5.13], .09, 8, .65)
    .bar([2.39, 36.73, -2.56], [-1.43, 36.85, -2.56], .09, 8, .65)
    .box(2.26, 36.72, -3.77, .04, .45, 1.87)
    .box(-.47, 36.81, -2.68, .71, .91, .04);
  for (const [x, z, turn, red] of [[2.39, -5, -Math.PI / 2, true], [-1.28, -2.56, Math.PI, false]]) {
    G.push(x, 36.18, z, 0, turn);
    G.set(black, .62, .31).box(0, 0, 0, .34, 1.06, .245).cyl(0, .58, 0, .062, .16, 8);
    for (const [i, color] of ['#ff1426', '#ffb91b', '#10fabc'].entries()) {
      const lit = i === (red ? 0 : 2), y = .34 - .34 * i;
      G.set(black, .62, .31).cyl(0, y, .172, .149, .088, 12, 1, Math.PI / 2, 0, 0, true)
        .set(lit ? color : ['#4b1816', '#392c17', '#0b3029'][i], .31, 0, lit ? 4.4 : 0)
        .cyl(0, y, .135, .142, .02, 12, 1, Math.PI / 2);
    }
    G.pop();
    G.push(2.39, 33.02, -2.56, 0, turn).set(black, .6, .24).box(0, 0, .235, .4, .405, .2);
    if (red) {
      G.set('#fb642d', .47, 0, 1.4).box(0, -.02, .342, .103, .131, .008);
      for (let j = 0; j < 4; j++) G.box((j - 1.5) * .03, .068, .342, .021, .091, .01);
    } else {
      G.set(white, .47, 0, 1.4).sph(0, .087, .342, .03, 6, 4).box(0, .01, .342, .055, .09, .01);
      for (const s of [-1, 1]) G.bar([0, -.014, .343], [.078 * s, -.11, .343], .014);
    }
    G.pop();
  }
}

function cornerSigns(panel) {
  const street = paintSign(768, 186, '#106240', p => {
    p.fillStyle = p.strokeStyle = white; p.lineWidth = 6; p.strokeRect(5, 5, 758, 176);
    p.font = 'bold 112px Arial, sans-serif'; p.fillText('Cumberland', 270, 101, 485);
    p.font = 'bold 54px Arial, sans-serif'; p.fillText('AVE', 573, 55);
    p.fillText('SW', 687, 55); p.fillText('300', 573, 130);
    p.font = 'bold 71px Arial, sans-serif'; p.fillText('➜', 687, 126);
  }, .08);
  panel('cumberland_avenue_sw', street, 2.233, 36.72, -3.77, 1.87, .45, -Math.PI / 2);
  const yieldToPedestrians = paintSign(356, 456, '#eff0e6', p => {
    p.fillStyle = '#eca71a'; p.fillRect(0, 0, 356, 202);
    p.fillStyle = p.strokeStyle = '#181917'; p.lineWidth = 8; p.strokeRect(6, 6, 344, 444);
    p.fillRect(6, 198, 344, 6);
    p.font = 'bold 58px Arial, sans-serif';
    p.fillText('TURNING', 178, 65, 300); p.fillText('VEHICLES', 178, 145, 300);
    p.font = 'bold 39px Arial, sans-serif'; p.fillText('TO', 181, 326);
    p.beginPath(); p.arc(275, 253, 18, 0, Math.PI * 2); p.fill();
    p.lineCap = 'round'; p.lineWidth = 19;
    p.beginPath(); p.moveTo(224, 329); p.lineTo(266, 286); p.lineTo(317, 326);
    p.moveTo(266, 286); p.lineTo(270, 338);
    p.lineTo(233, 401); p.moveTo(270, 338); p.lineTo(310, 401); p.stroke();
    p.strokeStyle = '#ab241a'; p.lineWidth = 16; p.lineJoin = 'round';
    p.beginPath(); p.moveTo(29, 279); p.lineTo(140, 279); p.lineTo(85, 382); p.closePath(); p.stroke();
  }, .07);
  panel('cumberland_turning_vehicles', yieldToPedestrians, -.47, 36.81, -2.707, .71, .91);
}

function lettering(m) {
  const panel = (name, mat, x, y, z, w, h, turn = Math.PI) => {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    p.name = name; p.position.set(x, y, z); p.rotation.y = turn;
    p.receiveShadow = true; m.add(p);
  };
  cornerSigns(panel);
  function vertical(p, blade = false) {
    p.strokeStyle = '#f2f9ff'; p.fillStyle = '#fffbef'; p.lineWidth = 4;
    p.strokeRect(8, 8, 204, 1008);
    p.font = '900 174px Arial, sans-serif';
    for (let i = 0; i < 5; i++) p.fillText('BIJOU'[i], 110, 120 + i * (blade ? 182 : 193), 148);
    if (blade) { p.font = 'italic 41px Georgia, serif'; p.fillText('Theatre', 110, 949, 160); }
    for (const x of [21, 199]) for (let i = 0; i < 44; i++) {
      p.beginPath(); p.arc(x, 25 + 22.6 * i, 3.7, 0, 2 * Math.PI); p.fill();
    }
  }
  const blade = paintSign(220, 1024, blue, p => vertical(p, true), 2.4);
  const corner = paintSign(220, 1024, blue, vertical, 1.35);
  function board(width, lines, size) {
    return paintSign(width, 256, '#f8f4e3', p => {
      p.fillStyle = '#beb8ae';
      for (let j = 1; j <= 4; j++) p.fillRect(0, j * 64 - 3, width, 1);
      p.font = 'bold ' + size + 'px Arial, sans-serif';
      p.fillStyle = '#17141e';
      for (const [i, text] of lines.entries()) {
        if (text === 'FOR 113 YEARS') {
          p.fillStyle = '#8c2333'; p.fillText('113', width / 2, 160);
          p.fillStyle = '#17141e'; p.fillText('FOR', width / 2 - 142, 160);
          p.fillText('YEARS', width / 2 + 171, 160);
          continue;
        }
        if (text === '6  23') p.fillStyle = '#8c2333';
        p.fillText(text, width / 2, 256 * (i + .5) / lines.length, width * .9);
      }
    }, 1.06);
  }
  // The programmes change. Keep the message and date together from
  // the June 23, 2022 concert, with the same act on both side panels.
  const face = board(1344, ["KNOXVILLE'S", 'CULTURAL JEWEL', 'FOR 113 YEARS', 'KNOXBIJOU.ORG'], 56);
  const end = board(422, ['THE', 'MELVINS', '6  23'], 65);
  panel('bijou_marquee', face, 12.23, 34.31, -2.481, 5.43, 1.12);
  for (const s of [-1, 1]) {
    const angle = s * Math.PI / 2;
    panel('bijou_blade', blade, bladeX + s * .19, 40.87, bladeD, .814, 3.77, angle);
    panel('bijou_marquee_end', end, 12.23 + s * 3.547, 34.31, -.73, 1.94, 1.09, angle);
    panel('bijou_corner', corner, 12.23 + s * 3.451, 34.31, -2.202, .39, 1.11, Math.PI - s * Math.PI / 4);
  }
  const bistro = paintSign(400, 126, '#1d161a', p => {
    p.fillStyle = '#fc3727'; p.font = 'bold italic 74px Georgia, serif';
    p.fillText('TheBistro', 200, 65, 369);
  }, 'totalEmissiveRadiance += diffuseColor.rgb * (.33 + 3.4 * uNight);');
  panel('the_bistro', bistro, 17.63, 32.52, .483, 1.23, .38);
  panel('the_bistro', bistro, 23.59, 32.49, .631, 1.23, .38);
  const screen = paintSign(800, 440, '#bf5730', p => {
    for (let i = 0; i < 12; i++) {
      p.fillStyle = ['#ffb659', '#823f60', '#ae4b26', '#c07944'][i % 4];
      p.beginPath(); p.moveTo(527, 231); p.lineTo(48 * i, 0); p.lineTo(12 * i, 440); p.fill();
    }
    p.fillStyle = white; p.font = 'bold 66px Georgia, serif'; p.fillText('BIJOU', 582, 220);
  }, .42);
  panel('bijou_display', screen, 5.04, 32.09, .503, 3.65, 1.84);

  for (const [j, [z, y, w, h]] of posters.entries()) {
    const poster = paintSign(624, j ? 732 : 1312, '#151b26', p => {
      p.strokeStyle = '#e3ded2'; p.lineWidth = 4;
      p.strokeRect(10, 10, 604, j ? 712 : 1292);
      p.fillStyle = '#d0dcea'; p.font = 'italic 155px Georgia, serif';
      p.fillText('Bijou', 312, 147);
      p.font = 'bold 35px Georgia, serif'; p.fillText('THEATRE', 415, 253);
      if (j) {
        p.font = '25px Georgia, serif';
        for (const [i, name] of ['Phyllis Diller', 'Henry Rollins', 'Jurassic 5 • Rhys Chatham', 'Chet Atkins • Calexico',
          'The Ramones • Tony Bennett', 'Keller Williams', 'Ray LaMontagne', 'The Wailers', 'Alison Krauss', 'Mel Tormé'].entries()) {
          p.fillText(name, 312, 313 + i * 41);
        }
      } else {
        p.fillStyle = '#d8af71'; p.font = 'bold 82px Georgia, serif';
        p.fillText('100', 396, 339);
        p.font = 'bold 39px Georgia, serif'; p.fillText('YEAR', 419, 392);
        p.font = 'bold 61px Georgia, serif'; p.fillText('JUBILEE!', 312, 461);
        p.fillStyle = white; p.font = 'bold 79px Georgia, serif';
        for (const [i, line] of ['Setting the', 'Stage for', 'the Next', '100 Years!'].entries()) {
          p.fillText(line, 312, 635 + i * 133, 554);
        }
        p.font = 'bold 45px Georgia, serif'; p.fillText('www.knoxbijou.com', 312, 1221, 558);
      }
    }, .046);
    panel(j ? 'bijou_performers' : 'bijou_jubilee', poster, .552, y, z, w, h, -Math.PI / 2);
  }
}

// Keep the sidewalk clear under the two high landings. The two lower
// flights meet the pavement beside a closed stage door.
export function bijouWalk(W) {
  const at = (x, d) => [X + Math.cos(TURN) * x + Math.sin(TURN) * d, Z - Math.sin(TURN) * x + Math.cos(TURN) * d];
  const fences = [];
  const wall = (x, a, u, b) => {
    const p = at(x, a), q = at(u, b);
    fences.push([...p, ...q, W.groundAt(...p) - .07, 2.35]);
  };
  for (const [a, b] of [[32.06, 34.64], [35.39, 39.6]]) {
    wall(-.43, a, -.43, b);
    for (const d of [a, b]) wall(-.43, d, .93, d);
  }
  for (const d of [25.55, 29.69]) wall(-.4, d, -.23, d);
  return [[], fences];
}

// Local distances to the vertical blade, marquee and lamps above the
// lobby doors give the plaster a cool highlight and a warm pool below.
function theatreLight() {
  return propMat({
    side: T.DoubleSide, fade: true,
    color: `if (vM.z < 0. && vM.y > .39) diffuseColor.rgb = mix(vec3(.026, .036, .047), diffuseColor.rgb, uNight);`,
    emis: `
      if (vM.z < 0.) totalEmissiveRadiance -= diffuseColor.rgb * vM.z * (1. + uNight * uNight * 6.);
      if (uNight > .01 && vOb.z < 15. && vOb.x + vOb.z < 30.) {
        vec3 d = vOb - vec3(12.15, clamp(vOb.y, 39., 43.), -1.04);
        vec3 f = vOb - vec3(clamp(vOb.x, 9.1, 15.3), 34.18, -1.6);
        vec3 g = vOb - vec3(clamp(vOb.x, 10.1, 14.6), 33.44, 1.3);
        vec3 side = vec3(vOb.x, vOb.y - 36., vOb.z - 3.4);
        vec3 glow = vec3(.85, .9, 1.) * 2.9 / (2.9 + dot(d,d))
                  + vec3(1., .73, .5) * 2.35 / (8. + dot(side,side))
                  + vec3(1., .82, .62) * .76 / (2. + dot(f,f))
                  + vec3(1., .58, .28) * .92 / (1.7 + dot(g,g));
        totalEmissiveRadiance += glow * diffuseColor.rgb * uNight * uNight;
      }`
  });
}

export function bijou(W, add) {
  const G = new Geo();
  lamar(G);
  auditorium(G);
  marquee(G);
  crossing(G);
  const m = add(G, X, 0, Z, TURN);
  m.name = 'bijou_theatre';
  m.material = theatreLight();
  m.userData.solidWalls = [[1.06, 14.99, 24.61, 14.99, 27.1, 44], [1.06, 14.99, 1.06, 50.61, 27.1, 44]];
  lettering(m);
}
