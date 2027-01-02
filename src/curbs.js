// Where the map includes part of the sidewalk in the carriageway, keep
// pavement, road paint and street furniture on the same measured edge.
// Each rectangle is [u0, u1, v0, v1, joined, radius] in the adjoining building's axes.
// A radius rounds the corner at u1, v0, and a negative one the corner at u0, v0.
// The letters in joined name the sides that meet paving already on the map
// or the next rectangle, and so have no curb: l, r, f and b are the four
// numbers in order.
function area(x, z, angle, rectangles) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const corners = rectangles.flatMap(([a, b, d, e]) => [[a, d], [a, e], [b, d], [b, e]]);
  const radius = Math.ceil(Math.max(...corners.map(([u, v]) => Math.hypot(u, v)))) + 3;
  return { x, z, c, s, radius, rectangles };
}

const areas = [
  // Blackstock beside the playing field. The south curb runs about
  // a meter inside the mapped road. Round back into it at both ends.
  area(-950.85, -245.85, .3734, [[-28, 13.6, 4.48, 7.4, 'lb', 3.8]]),
  area(-950.85, -245.85, .3734 + Math.PI/2, [[-7.4, -4.48, -56, -24, 'lb', 4]]),
  // West walk on 12th from Laurel to the Clinch crossing. The gutter
  // bottom in the 2016 survey runs about 45 cm east of this edge.
  area(-592.6, 138.3, 23.8*Math.PI/180, [[14.8, 18.1, -1.65, 58.45, 'l', 2.65]]),
  // Market Street, north of Church. Both paved walks extend well
  // into the mapped road. Leave the lane and both crossings open.
  area(191.111, -35.514, 1.98955, [
    [1.1, 40, -.6, 4.73, 'rf'], [40, 76, -.6, 4.85, 'f'],
    [1.1, 40, 10.58, 14.3, 'b'], [40, 88, 10.95, 14.3, 'lb']
  ]),
  // Gay and Union. The 2016 ground returns put the Kennedy sidewalk
  // over three meters inside the mapped road. Narrow the approach on
  // both sides and step back from the two rounded corners.
  area(215.3, -282.8, -1.153, [
    [-12.2, -7.49, -46.96, 2.7, 'l', 3], [-48, -8.58, -.8, 3.94, 'lf'],
    [-9, -7.84, 2.49, 3.54, 'lf'], [-.72, 4.5, -54, 2.7, 'r', -4],
    [.37, 27.5, -.6, 3.91, 'rf'], [-.36, 1, 2.49, 3.57, 'rf']
  ]),
  // Union on to State. The 2016 survey has the north curb 2.85 m from the
  // center line of the map.
  area(299.7, -325.7, -2.731, [[15, 50, 2.85, 7, 'rb', -2.5]]),
  // Clinch from State to Gay, and Market from Cumberland to Church, one
  // curb at a time. The mapped roadway fills the whole width between the
  // buildings. The 2016 survey steps up 10 to 20 cm at these curbs.
  area(350.9, -211.5, -2.7175, [[9, 60, 2.65, 7, 'rb', -2.5], [55, 96, 2.65, 7, 'lb', 2.5]]),
  area(255, -168.2, .4241, [[9, 50, 4.25, 8, 'rb', -2.5], [45, 96, 4.25, 8, 'lb', 2.5]]),
  area(242.1, 60, 1.9917, [[6, 50, 2.45, 7.5, 'rb', -2.5], [45, 92, 2.45, 7.5, 'lb', 2.5]]),
  area(159.1, -125.4, -1.1499, [[111, 160, 2.85, 7.5, 'rb', -2.5], [155, 197, 2.85, 7.5, 'lb', 2.5]]),
  // Gay at Cumberland. The marquee lamps are set 43 cm inside the curb.
  area(330.5, 26.3, .424 - Math.PI / 2, [[.75, 22.9, -3.43, 1, 'b'], [27.7, 44.1, -4.73, 1, 'b']]),
  // Market and Clinch. The west curb is at u=-13.0 beside the sign.
  // In front of the memorial the opposite corner widens to u=-7.
  area(171.9, -122.8, .415, [[-19, -13.06, -1.8, 14, 'l'], [-7, .4, -.75, 3.6, 'r']]),
  // The edge of the brick paving on Church Avenue.
  area(171.9, -122.8, .415, [[44.35, 84.47, 73.72, 87.16, 'lrf']]),
  // The pedestrian signal stands on the far curb of the Summit Hill
  // crossing. The diagonal stripes stop a meter before the post.
  area(111.01, -525.86, .413, [[-5.4, 2.55, -5.3, .93, 'f']]),
  // The north curb projects toward Jackson on the east side of
  // the driveway, with two tree beds and two shepherd's crooks.
  area(189.355, -846.648, .714, [[-9.38, 10.54, -2.73, .74, 'f']]),
  // No parking in the wider tree bed on Jackson in front of the
  // Carhart Building. Keep the entrance to the lot beside it open.
  area(111, -736, .659, [[62.24, 72.98, -37.9, -32.11, 'f'], [72.98, 73.57, -37.8, -32.73, 'lf']]),
  // State beside Jackson Ateliers. The step up from the parking lane is
  // at u=9.7 and the far curb at 15.3 (2016 survey tile 2570597NE).
  area(111, -736, .659, [[6.4, 9.7, -20, 20.8, 'l'], [15.3, 20.8, -20, 20.8, 'r']]),
  // Kendrick Place, from the northeast corner of the building. The step up to
  // the brick walk is 1.8 m from the wall on Locust and 2.2 m from the
  // corner on Union (2016 survey tile 2570597SE).
  area(-91.7, -153.8, .4335, [[-50, 1.8, -2.2, 3, 'lb', 4], [-5, 1.8, -2.2, 23.2, 'l', 4]])
];

// Where these walks affect lane placement, limit the distance in
// meters from center to the specified edge between the two stations.
export const narrowed = {
  'Clinch Avenue@4404,-2544': { from: 106, to: 197, left: 4.25, right: 2.65 },
  'Market Street Southwest@2421,600': { from: 4, to: 93, left: 2.85, right: 2.45 },
  'Union Avenue@2039,-2840': { from: 11, to: 90, left: 2.5, right: 4.7 },
  'Locust Street Southwest@-1239,-2313': { from: 84, to: 106, right: 2.9 },
  '12th Street@-5454,1910': { from: 9, to: 69, left: 3, oneWay: true }
};

// Positive on a sidewalk. Negative distances are only needed for the
// two meters of shading and blending outside it.
export function sidewalk(x, z) {
  let edge = -3;
  for (const a of areas) {
    const dx = x - a.x, dz = z - a.z;
    if (Math.abs(dx) > a.radius || Math.abs(dz) > a.radius) continue;
    const u = a.c * dx - a.s * dz, v = a.s * dx + a.c * dz;
    for (const [l, r, f, b, , round = 0] of a.rectangles) {
      let d = Math.min(u - l, r - u, v - f, b - v);
      const at = round < 0 ? l - u - round : u - r + round, turn = Math.abs(round);
      if (round && at > 0 && v < f + turn) d = Math.min(d, turn - Math.hypot(at, f + turn - v));
      edge = Math.max(edge, d);
    }
  }
  return edge;
}

const vec = (x, z) => 'vec2(' + x.toFixed(7) + ',' + z.toFixed(7) + ')';
const shader = (name, grow) => `
float ${name}(vec2 w) {
  float edge = -3.;
  ${areas.map(({ x, z, c, s, radius, rectangles }) => `
  if (all(lessThan(abs(w - ${vec(x, z)}), vec2(${radius + grow}.)))) {
    vec2 p = w - ${vec(x, z)};
    vec2 q = vec2(dot(p, ${vec(c, -s)}), dot(p, ${vec(s, c)}));
    vec2 d;
    ${rectangles.map(([l, r, f, b, joined, round]) => {
      const by = side => joined.includes(side) ? grow : 0;
      return `
    d = min(q - ${vec(l - by('l'), f - by('f'))}, ${vec(r + by('r'), b + by('b'))} - q);${round ? `
    if (q.x ${round < 0 ? '<' : '>'} ${((round < 0 ? l : r) - round).toFixed(4)} && q.y < ${(f + Math.abs(round)).toFixed(4)}) d.x = min(d.x, ${Math.abs(round).toFixed(4)} - length(q - ${vec((round < 0 ? l : r) - round, f + Math.abs(round))}));` : ''}
    edge = max(edge, min(d.x, d.y));`;
    }).join('')}
  }`).join('')}
  return edge;
}`;
// sidewalk() as above, and walkDepth(), the distance behind the new curb. The
// second carries on for 3 m past the joined sides, onto the paving there.
export const sidewalkShader = shader('sidewalk', 0) + shader('walkDepth', 3);
