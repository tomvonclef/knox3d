// Cumberland Avenue through the UT entrances. Work in meters east of
// James Agee Street along the straight section to Circle Drive. Positive
// offsets face campus. The yellow pair separates the two directions,
// while a white line opens a westbound turn lane beside it.
const length = Math.hypot(82.2, 31.5);
const c = 82.2 / length, s = 31.5 / length;
export const campusPoint = (a, b) => [-745.1 + a * c + b * s, 502.5 - a * s + b * c];

export const campusCrossing = (x, z) => [
  [-745.1, 502.5], [-748.3, 494], [-738.2, 500.2], [-753.1, 506],
  [-740.8, 517.3], [-650.5, 476.3], [-636.4, 470.4], [-658.7, 469.3],
  [-635.8, 460], [-662.9, 471], [-629.6, 457.5], [-635, 473.6]
].some(([a, b]) => a === x && b === z);

export function campusPaint(bar) {
  const mark = (a, b, u, v, w = .156, kind = 1) => bar(...campusPoint(a, b), ...campusPoint(u, v), w, null, kind);
  const line = (a, b, u, v, yellow = false) => {
    if (!yellow) return mark(a, b, u, v);
    for (const d of [-.166, .166]) mark(a, b + d, u, v + d, .141, 5);
  };
  const dash = (a, b, u, v, n) => {
    for (let j = 0; j < n; j++) {
      const x = a + (u - a) * j / (n - 1), y = b + (v - b) * j / (n - 1);
      const r = 1.71, h = r * (v - b) / (u - a);
      mark(x - r, y - h, x + r, y + h);
    }
  };
  // From the stop at 16th the double yellow follows the westbound
  // left pocket, then shifts one lane as the Agee pocket opens.
  line(-156, 8.57, -89, 6.65, true);
  line(-89, 6.65, -84, 6.31, true);
  line(-84, 6.31, -38.5, 1.91, true);
  line(-38.5, 1.91, -12.35, 1.42, true);
  mark(-156.37, .22, -156.51, 8.17, .5);
  line(-156, 5.38, -113.34, 4.16);
  line(-39.22, 5.61, -12.35, 5.01);
  dash(-147.88, 1.69, -23.1, -1.85, 11);
  dash(-153.97, 11.94, -16.62, 8.3, 12);

  line(11.34, 4.16, 89.52, 2.23, true);
  line(11.34, .42, 89.52, -1.31);
  dash(12.61, 7.62, 87.72, 5.72, 7);
  dash(13.86, -3.13, 89.33, -4.75, 7);
  // Short continuation on the pedestrian island alignment between
  // the one-way entrance and exit. Leave both junction mouths open.
  line(99.86, 1.94, 106.45, 1.78, true);
  line(99.86, -1.62, 106.45, -1.7);
  dash(102.28, -5.08, 114.62, -5.41, 2);
  line(121.68, 1.44, 139.38, 1.05, true);
  line(121.68, -1.97, 135.24, -2.28);
  dash(123.59, 4.97, 136.12, 4.66, 2);
  dash(126.7, -5.61, 139.41, -5.87, 2);

  // Brick walks framed by white paint across the side streets,
  // instead of zebra stripes extending across the through lanes.
  mark(-4.72, 12.91, 10.23, 12.84, 3.17, 3);
  mark(-3.71, -9.69, 5.82, -9.84, 3.37, 3);
  mark(92.97, 10.31, 101.95, 10.02, 3.21, 3);
  mark(111.98, 9.92, 119.42, 9.64, 3.16, 3);
  for (let j = 0; j < 6; j++) mark(111.73 + j * .98, 13.52, 112.12 + j * .98, 16.83, .445);
}

// High returns across the eastbound lanes at Agee and westbound lanes
// at Circle Drive. Heads face the approaching traffic. The arm tapers
// from the curb toward the innermost lane.
export const campusMasts = [
  { a: 9.07, curb: 12.61, end: 4.19, y: 34.48, heads: [9.86, 6.65] },
  { a: 91.08, curb: -9.88, end: .48, y: 33.93, heads: [-6.07, -2.65, -.23] }
];

export function campusSignals(g, W) {
  const dark = '#272828', grey = '#848886', q = Math.PI / 2;
  g.push(-745.1, 0, 502.5, 0, Math.atan2(s, c));
  for (const { a, curb, end, y, heads } of campusMasts) {
    const h = W.groundAt(...campusPoint(a, curb));
    g.set(grey, .6, .5).cyl(a, (h + y) / 2, curb, .166, y - h + .61, 10, .64)
      .cyl(a, h + .159, curb, .298, .35, 8, .72)
      .bar([a, y - .186, curb], [a, y, end], .123, 8, .43);
    for (const v of heads) {
      const top = y - .186 * (v - end) / (curb - end);
      g.push(a, top, v, 0, -Math.sign(curb) * q);
      g.set(dark, .71, .26).box(0, -.096, 0, .079, .262, .082)
        .box(0, -.647, 0, .453, 1.12, .182);
      for (let i = 0; i < 3; i++) {
        const level = -.295 - i * .35;
        g.set(dark).cyl(0, level, .218, .15, .266, 12, 1, q, 0, 0, true);
        g.set(i ? '#222422' : '#db281e', .38, .21, i ? 0 : .86)
          .cyl(0, level, .121, .131, .052, 12, 1, q);
      }
      g.pop();
    }
  }
  g.pop();
}
