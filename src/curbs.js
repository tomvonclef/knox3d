// Where the map includes part of the sidewalk in the carriageway, keep
// pavement, road paint and street furniture on the same measured edge.
// Each rectangle is [u0, u1, v0, v1] in the adjoining building's axes.
function area(x, z, angle, rectangles) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const corners = rectangles.flatMap(([a, b, d, e]) => [[a, d], [a, e], [b, d], [b, e]]);
  const radius = Math.ceil(Math.max(...corners.map(([u, v]) => Math.hypot(u, v)))) + 3;
  return { x, z, c, s, radius, rectangles };
}

const areas = [
  // Market Street, north of Church. Both paved walks extend well
  // into the mapped road. Leave the lane and both crossings open.
  area(191.111, -35.514, 1.98955, [
    [1.1, 40, -.6, 4.73], [40, 76, -.6, 4.85],
    [1.1, 40, 10.58, 14.3], [40, 88, 10.95, 14.3]
  ]),
  // Gay and Union. The 2016 ground returns put the Kennedy sidewalk
  // over three metres inside the mapped road. Narrow the approach on
  // both sides and step back from the two rounded corners.
  area(215.3, -282.8, -1.153, [
    [-12.2, -7.49, -46.96, 2.7], [-48, -8.58, -.8, 3.94],
    [-9, -7.84, 2.49, 3.54], [-.72, 4.5, -46.96, 2.7],
    [.37, 27.5, -.6, 3.91], [-.36, 1, 2.49, 3.57]
  ]),
  // Gay at Cumberland. The marquee lamps are set 43 cm inside the curb.
  area(330.5, 26.3, .424 - Math.PI / 2, [[.75, 22.9, -3.43, 1], [27.7, 44.1, -4.73, 1]]),
  // Market and Clinch. The west curb is at u=-13.0 beside the sign.
  // In front of the memorial the opposite corner widens to u=-7.
  area(171.9, -122.8, .415, [[-19, -13.06, -1.8, 14], [-7, .4, -.75, 3.6]]),
  // The edge of the brick paving on Church Avenue.
  area(171.9, -122.8, .415, [[44.35, 84.47, 73.72, 87.16]]),
  // The pedestrian signal stands on the far curb of the Summit Hill
  // crossing. The diagonal stripes stop a metre before the post.
  area(111.01, -525.86, .413, [[-5.4, 2.55, -5.3, .93]]),
  // The north curb projects towards Jackson on the east side of
  // the driveway, with two tree beds and two shepherd's crooks.
  area(189.355, -846.648, .714, [[-9.38, 10.54, -2.73, .74]]),
  // No parking in the wider tree bed on Jackson in front of the
  // Carhart Building. Keep the entrance to the lot beside it open.
  area(111, -736, .659, [[62.24, 72.98, -37.9, -32.11], [72.98, 73.57, -37.8, -32.73]]),
  // State beside Jackson Ateliers. The step up from the parking lane is
  // at u=9.7 and the far curb at 15.3 (2016 survey tile 2570597NE).
  area(111, -736, .659, [[6.4, 9.7, -20, 20.8], [15.3, 20.8, -20, 20.8]])
];

// Positive on a sidewalk. Negative distances are only needed for the
// two metres of shading and blending outside it.
export function sidewalk(x, z) {
  let edge = -3;
  for (const a of areas) {
    const dx = x - a.x, dz = z - a.z;
    if (Math.abs(dx) > a.radius || Math.abs(dz) > a.radius) continue;
    const u = a.c * dx - a.s * dz, v = a.s * dx + a.c * dz;
    for (const [l, r, f, b] of a.rectangles) edge = Math.max(edge, Math.min(u - l, r - u, v - f, b - v));
  }
  return edge;
}

const vec = (x, z) => 'vec2(' + x.toFixed(7) + ',' + z.toFixed(7) + ')';
export const sidewalkShader = `
float sidewalk(vec2 w) {
  float edge = -3.;
  ${areas.map(({ x, z, c, s, radius, rectangles }) => `
  if (all(lessThan(abs(w - ${vec(x, z)}), vec2(${radius}.)))) {
    vec2 p = w - ${vec(x, z)};
    vec2 q = vec2(dot(p, ${vec(c, -s)}), dot(p, ${vec(s, c)}));
    vec2 d;
    ${rectangles.map(([l, r, f, b]) => `
    d = min(q - ${vec(l, f)}, ${vec(r, b)} - q);
    edge = max(edge, min(d.x, d.y));`).join('')}
  }`).join('')}
  return edge;
}`;
