// Crosswalks, drawn the way each one is marked. pipeline/2i_crossings.py
// reads the look and the walking direction from the open map and from the
// aerials, and writes them into the crossings of city.dat.
// references/stripes.md says what was read and what is estimated.

export const LOOK = { none: 0, zebra: 1, lines: 2, brick: 3, ladder: 4, rose: 6, pale: 7, check: 8, stop: 9, slab: 10 };

// kinds of paint for bar() in roadPaint
export const PAINT = { white: 1, stall: 2, brick: 3, tactile: 4, yellow: 5, rose: 6, pale: 7, check: 8, plain: 9 };
const BARE = [1, 0, 0, 1];              // pavers without the white lines at their edges
const TAN = [2, 0, 0, 1];               // the same in a warm tan
const BED = [1, 0, 1, 1];               // pale pavers that stop at the curb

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
      const [X, Z] = at(o);
      if (taken.some(([u, v]) => Math.hypot(u - X, v - Z) < .95)) continue;
      taken.push([X, Z]);
      bar(X - dx * 1.45, Z - dz * 1.45, X + dx * 1.45, Z + dz * 1.45, .58, r, 1, c.s);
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
