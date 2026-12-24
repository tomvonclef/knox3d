// Public lot on the north side of West Jackson. Same frame as the
// warehouse entrances and ticket boards in railwarehouses.js.
const c = Math.cos(.659), s = Math.sin(.659);
export const lotPoint = (u, v) => [111 + c * u + s * v, -736 - s * u + c * v];

export function jacksonStall(x, z) {
  const u = (x - 111) * c - (z + 736) * s;
  const v = (x - 111) * s + (z + 736) * c;
  return u > 76 && u < 124 && v < -40.5 && v > -86;
}

export function jacksonLotPaint(bar) {
  const line = (u, v, x, z, width = .112) => bar(...lotPoint(u, v), ...lotPoint(x, z), width, null, 2);
  for (const d of [-.153, .153]) {
    bar(...lotPoint(79.78, -30.67 + d), ...lotPoint(136.97, -37.22 + d), .136, null, 5);
  }
  // The left and right rows have different angles and pitches. Cross
  // stripes meet the centre seam, leaving the driveway open between them.
  for (let j = 0; j <= 10; j++) {
    const y = -71.62 + j * 2.94;
    line(82.36, y + 3.26, 87.53, y);
    if (j) line(87.53, y, 92.7, y - 3.26);
  }
  line(87.53, -71.62, 87.53, -42.22);
  line(87.53, -71.62, 92.7, -71.94);
  for (let j = 0; j <= 11; j++) {
    const y = -73.18 + j * 2.802;
    line(99.96, y - 2.04, 104.93, y);
    if (j < 11) line(104.93, y, 109.9, y + 2.04);
  }
  line(104.93, -73.18, 104.93, -42.36);
  line(104.93, -42.36, 109.9, -42.7);
  // Perpendicular row along the warehouse, with a clear strip by the doors.
  for (let j = 0; j <= 14; j++) {
    const y = -79.42 + j * 2.604;
    line(118, y, 123.41, y);
  }
  // The railway boundary runs at an angle to both sides of the lot.
  // Two opposing fans leave a hatched area around the third light.
  const track = u => -81.22 - .111 * (u - 78.53);
  for (let i = 0; i < 6; i++) {
    const x = 82.27 + 2.84 * i;
    line(x, track(x), x - 1.89, track(x) + 5.09);
  }
  for (let i = 0; i < 5; i++) {
    const x = 100.15 + 2.81 * i;
    line(x, track(x), x + 3.02, track(x) + 4.53);
  }
  line(94.58, -78.32, 103.2, -79.24);
  for (let i = 0; i < 3; i++) line(95.3 + i * .59, -79.45 - i * 1.23, 102.5 - i * .76, -80.23 - i * 1.11);
  for (let i = 0; i < 4; i++) line(114.1 + i * .51, -84.82 + i * 1.08, 119.81 - i * .89, -85.43 + i * 1.22);
  // Small white threshold marks at the two sides of the drive.
  for (const x of [94.76, 97.12]) line(x, -43.18, x, -40.48, .256);
}

export const lotLights = [[87.53, -63.82, 32.22], [105.29, -64.9, 32.14], [96.65, -82.06, 32.74]];

export function lotFixtures(g, W) {
  g.push(111, 0, -736, 0, .659);
  planters(g, W);
  for (const [u, v, h] of lotLights) {
    const floor = W.groundAt(...lotPoint(u, v));
    g.set('#918d80', .83, .11).cyl(u, floor + .188, v, .327, .664, 10);
    g.set('#43413b', .49, .43).cyl(u, (floor + h) / 2, v, .106, h - floor, 10, .61)
      .box(u, h - .142, v, 1.91, .083, .076);
    for (const d of [-1, 1]) {
      g.set('#403f3d', .5, .32).box(u + d * .989, h - .096, v, .562, .211, .463);
      g.set('#eae2ce', .44, .15, -.91).box(u + d * .989, h - .212, v, .487, .028, .365);
    }
  }
  g.pop();
}

// Col919's view shows four slatted planters in front of the low wall.
// Leave the entrance between the two rows of cars completely open.
function planters(g, W) {
  const grade = (u, v) => W.groundAt(...lotPoint(u, v));
  const h = grade(102.69, -39.94);
  g.push(102.69, h, -39.94, 0, .106);
  g.set('#8a4936', .84, .04, 0, 16).box(0, .234, 0, 5.08, .603, .371);
  g.set('#c6bca7', .8, .04, 0, 15).box(0, .57, 0, 5.16, .091, .448);
  g.pop();
  for (let j = 0; j < 4; j++) {
    const u = 100.48 + 1.27 * j, v = -39.05 - .14 * j;
    g.push(u, grade(u, v), v, 0, .11);
    g.set('#362d22', .94).box(0, .228, 0, .843, .464, .591);
    for (const d of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        g.set('#564033', .82).box(0, .103 + k * .111, d * .306, .877, .09, .035)
          .box(d * .433, .103 + k * .111, 0, .036, .09, .604);
      }
    }
    for (let k = 0; k < 28; k++) {
      const a = k * 2.4, x = Math.cos(a), z = Math.sin(a), y = .69 + .115 * Math.sin(k * 4.6);
      g.set(k % 3 ? '#59672c' : '#92a344', .86)
        .tri([x * .173, .422, z * .09], [x * .35, y, z * .264], [x * .173 + .092, .422, z * .09])
        .tri([x * .35, y, z * .264], [x * .41, y - .164, z * .345], [x * .35 + .059, y - .02, z * .264]);
    }
    g.pop();
  }
}

export const lotBulbs = lotLights.flatMap(([u, v, h]) =>
  [-1, 1].map(d => {
    const [x, z] = lotPoint(u + d * .989, v);
    return [x, h - .251, z];
  }));
