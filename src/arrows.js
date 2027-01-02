// Turn arrows, read from the aerial of October 2025, and turn:lanes tags in
// OpenStreetMap where a car or a shadow hides the paint. Each street is found
// by its first point in tenths of a meter,
// and by its last where two start there. An arrow is written as the meter
// along the street, its lane and its shape: lane 0 is the leftmost, B is the
// turn bay beside it (turnBay in stripes.js) and - faces against the street's
// own direction. Lanes, not measured offsets, put the arrow where the model
// paints that lane.
const L = 'L', R = 'R', T = 'T';        // left, right, through
export const arrows = [
  ['Broadway Viaduct', '-3396,-4534', '275 1 L'],
  ['North Broadway', '-3082,-7551', '28 1 -L, 220 1 L, 228 1 -L'],
  ['South Broadway', '-3406,-4467', '34 0 -R, 34 1 -L, 87 0 -R'],
  ['Hall of Fame Drive', '5267,-6122 to 4745,-7531', '71 0 L, 93 0 L'],
  ['Hall of Fame Drive', '8133,-780', '20 2 L'],
  ['Hall of Fame Drive', '8147,-748 to 7997,472', '38 1 -T, 73 3 R, 96 3 R'],
  ['Henley Street', '-1632,-648', '65 B L'],
  ['Henley Street', '-1325,45', '41 2 SR, 41 3 SR'],
  ['Henley Street', '323,3847 to -77,2852', '42 2 R, 74 2 R'],
  ['Henley Street', '360,3914', '511 3 L'],
  ['Chapman Highway', '3054,8760', '15 2 L'],
  ['Chapman Highway', '3336,9271', '47 2 -L, 60 2 -L, 76 2 -L'],
  ['Neyland Drive', '-313,6117', '297 B L, 320 B L, 346 B L'],
  ['Neyland Drive', '4650,2971', '142 0 L, 164 0 L, 185 0 L'],
  ['Western Avenue', '-4165,-2516', '20 0 L, 44 0 L, 44 1 TL, 44 3 R'],
  ['Western Avenue', '-9451,-2677', '33 3 R'],
  ['Western Avenue', '-5746,-2179', '13 3 L'],
  ['Cumberland Avenue', '-690,2023', '168 B L'],
  ['Cumberland Avenue', '-9020,5706', '41 2 L'],
  ['Main Street', '-2111,3378', '128 0 L, 128 1 TL, 128 2 T'],
  ['East Blount Avenue', '6162,7436', '281 0 L, 281 1 TL, 281 2 R, 302 0 L, 302 1 TL'],
  ['West Blount Avenue', '3336,9271', '36 1 R'],
  ['Sevier Avenue Southeast', '6225,7546', '212 1 T, 253 0 L, 253 1 T'],
  ['East Hill Avenue', '7147,608', '50 2 L'],
  ['East Hill Avenue', '7997,472', '32 1 -L, 48 1 -L'],
  ['East Summit Hill Drive', '3322,-7047', '9 0 L, 9 1 L'],
  ['West Summit Hill Drive', '413,-4666', '20 0 L'],
  ['West Summit Hill Drive', '-1617,-3006', '115 0 L, 130 0 L'],
  ['South Gay Street', '3366,175', '29 1 -L, 75 1 L'],
  ['South Gay Street', '3794,1133', '24 0 -R, 24 1 -T, 26 2 L, 72 2 L'],
  ['11th Street', '-6240,-2054', '39 0 -R'],
  ['11th Street', '-6068,-1576', '325 1 L'],
  ['16th Street', '-9449,4677', '79 1 L'],
  ['Blackstock Avenue Southwest', '-7732,-9515', '36 0 -TR, 37 1 -L'],
  ['Clinch Avenue', '-3900,1252', '61 1 L'],
  ['Clinch Avenue', '-1503,146 to -1819,291', '17 1 -L'],
  ['Howard Baker Jr. Avenue', '8672,-3969', '151 0 L, 151 1 T, 151 2 R, 171 0 L, 171 2 R'],
  ['Locust Street Southwest', '-768,-1301', '80 0 TL, 80 1 TR'],
  ['Locust Street Southwest', '922,2430', '88 0 L, 88 1 TR'],
  ['Locust Street Southwest', '16,526', '91 1 R, 164 0 L, 164 1 TL'],
  ['South Central Street', '2666,-6645', '272 1 R, 295 1 R, 357 1 R, 387 1 R'],
  ['State Street', '4334,-255', '75 0 TL, 75 1 R'],
  ['Volunteer Boulevard', '-7847,8269', '248 0 L'],
  ['Walnut Street', '195,-1742', '220 1 TL, 220 2 R'],
  ['West Church Avenue', '2962,-765', '32 0 -TR, 32 1 -L'],
  ['West Church Avenue', '3926,-1179', '73 1 L, 73 2 TR'],
  ['West Church Avenue', '4497,-1461', '48 2 R'],
  // unnamed ramps and slip roads
  ['', '8233,6920', '33 0 L, 33 1 T'],
  ['', '-1632,-648', '11 0 SR, 11 1 SR'],
  ['', '-6582,-2992', '8 0 L, 36 2 R, 66 0 L, 66 1 TL, 66 2 R'],
  ['', '3867,-9434', '172 0 L, 172 1 R']
];

// roads: as in city.dat. Returns the index of each row's street, or -1
export const arrowRoads = roads => arrows.map(([name, place]) => {
  const [start, end] = place.split(' to ');
  return roads.findIndex(r => (r[3] ?? '') === name && r[0].slice(0, 2).join() === start && (!end || r[0].slice(-2).join() === end));
});

export const parseArrows = text => text.split(', ').map(part => {
  const m = /^(\d+) (\d|B) (-?)(S?)([TLR]{1,2})$/.exec(part);
  if (!m) throw new Error(`Unreadable arrow: ${part}`);
  return { s: +m[1], lane: m[2] === 'B' ? 'bay' : +m[2], way: m[3] ? -1 : 1, slight: !!m[4], shape: m[5] };
});

// Triangles in meters: u ahead, v to the right. Sizes follow the standard
// pavement arrows: 2.4 m for a turn, 2.9 m ahead and 3.9 m for both.
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
const STEM = .15;
function turn(u, v, r, side, head) {
  // a stem at v bends toward `side`, then a head points that way
  const out = [], n = 4, cu = u, cv = v + side * r;
  const ring = (f, q) => [cu + (r + q) * Math.sin(f), cv - side * (r + q) * Math.cos(f)];
  for (let k = 0; k < n; k++) {
    const a = Math.PI / 2 * k / n, b = Math.PI / 2 * (k + 1) / n;
    out.push(...quad(ring(a, -STEM), ring(a, STEM), ring(b, STEM), ring(b, -STEM)));
  }
  const tip = u + r;
  out.push([[tip - head * .5, cv], [tip + head * .5, cv], [tip, cv + side * head * .85]]);
  return out;
}
const stem = (a, b, v = 0) => quad([a, v - STEM], [a, v + STEM], [b, v + STEM], [b, v - STEM]);
export function arrowShape(shape, slight = false) {
  let out;
  if (shape === T || slight) out = [...stem(-1.45, .5), [[.4, -.42], [.4, .42], [1.45, 0]]];
  else if (shape.length === 1) {
    const side = shape === R ? 1 : -1;
    out = [...stem(-1.25, .1, -side * .4), ...turn(.1, -side * .4, .5, side, 1.25)];
  } else {
    const side = shape.includes(R) ? 1 : -1;
    out = [...stem(-1.95, 1), [[.9, -.42], [.9, .42], [1.95, 0]], ...turn(-.75, 0, .5, side, 1)];
  }
  // every triangle faces up
  out = out.map(([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c]);
  if (!slight) return out;
  const f = shape === L ? -.44 : .44, c = Math.cos(f), s = Math.sin(f);
  return out.map(t => t.map(([u, v]) => [u * c - v * s, u * s + v * c]));
}
