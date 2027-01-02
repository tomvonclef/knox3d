// The lines on each street: centerline, lanes and marked parking.
// references/stripes.md lists the aerials behind this table and says which
// entries are estimates. roadPaint() in land.js draws the result.

import { highlandClear, highlandFrame, highlandProfile } from './highlandCurbs.js';
import { hallSection } from './hallMedian.js';
import { sidewalk } from './curbs.js';
import { drivewayFinder } from './driveways.js';

// center  Y double yellow, D dashed yellow, T two-way left-turn lane, N none
// lanes   moving lanes, a turn lane included. Y3/2 puts the yellow line to
//         the right of the second lane from the left instead of midway
// L, R    marked parking along the left and right curb
// Left and right are as seen along the street's own points. A street whose
// marking changes partway lists each stretch with the meter where it ends.
// A key can narrow a name to one segment by its first or its last point (in
// tenths), to a road class, or to the two-way, wide or narrow parts of a street.
const markings = {
  'Historic Preservation Drive': 'N2',
  'South Gay Street': 'Y2LR',
  'South Gay Street@5924,6884': 'Y3/1',
  'South Gay Street@3794,1133': 'Y4',
  'South Gay Street@3366,175': 'Y3/2L:52 Y3/1L',
  'North Gay Street': 'Y2',
  'North Gay Street@-1117,-8066': 'Y2LR',
  'Henley Street@to 360,3914': 'Y5/2',
  'Chapman Highway@3054,8760': 'Y5/2',
  'Chapman Highway@3336,9271': 'Y6/3', 'Chapman Highway@3729,9976': 'Y4:42 T5',
  'Main Street@-2111,3378': 'N2:105 N3',
  'West Summit Hill Drive@3511,-6995': 'N4',
  'East Summit Hill Drive@4374,-7492': 'N2',
  'West Summit Hill Drive@413,-4666': 'N3',
  'Sevier Avenue Southeast@6225,7546': 'N2L:125 N2',

  // Fort Sanders
  '11th Street': 'Y2', '11th Street@-6240,-2054': 'Y3/2', '11th Street@-6068,-1576': 'T3',
  '12th Street@to -6050,571': 'N1R:75 N1LR', '12th Street': 'N1LR', '12th Street@two-way': 'N2R',
  '12th Street@to -5077,2771': 'N2R:66 N2',
  '13th Street': 'N1LR', '13th Street@two-way': 'Y2LR',
  '14th Street': 'N1LR',
  '16th Street': 'Y2LR', '16th Street@-9449,4677': 'Y3/1',
  'Bridge Avenue Southwest': 'N1LR',
  'Forest Avenue': 'N2R',
  'Grand Avenue': 'Y2', 'Grand Avenue@3': 'Y2LR',
  'Highland Avenue': 'N1LR', 'Highland Avenue@two-way': 'Y2LR',
  'James Agee Street': 'N1LR', 'James Agee Street@two-way': 'Y2',
  'Laurel Avenue': 'N1LR', 'Laurel Avenue@two-way': 'N2R',
  'White Avenue': 'N1LR', 'White Avenue@two-way': 'Y2',
  'Clinch Avenue@-4683,1593': 'Y2LR', 'Clinch Avenue@-8084,3055': 'Y2R',

  // Downtown
  'Clinch Avenue@625,-818': 'Y2LR',
  'Clinch Avenue@1591,-1254': 'N1LR',
  'Clinch Avenue@4404,-2544': 'Y2',
  'Clinch Avenue@-3900,1252': 'Y3/1', 'Clinch Avenue@to -1819,291': 'Y3/2',
  'Commerce Avenue Southwest': 'Y2L',
  'Locust Street Southwest@-768,-1301': 'N2R', 'Locust Street Southwest@16,526': 'N2R',
  'Market Street Southwest': 'N1L', 'Market Street Southwest@narrow': 'N1',
  'State Street@3926,-1179': 'N2LR',
  'Union Avenue@-1507,-1351': 'N2LR', 'Union Avenue@195,-1742': 'Y2LR', 'Union Avenue@narrow': 'N1',
  'Walnut Street@1849,2020': 'N2L', 'Walnut Street@195,-1742': 'Y2:195 Y3/1',
  'West Church Avenue': 'T3', 'West Church Avenue@2962,-765': 'Y3/2:105 T3', 'West Church Avenue@16,526': 'Y2', 'West Church Avenue@3926,-1179': 'T3:55 Y3/1',
  'West Hill Avenue@323,3847': 'N2L', 'West Hill Avenue@1342,3384': 'Y2R',

  // Old City and the streets north of the tracks
  'South Central Street': 'N2LR', 'South Central Street@2666,-6645': 'N2LR:240 N2:332 N2L:475 N2LR', 'South Central Street@two-way': 'Y2LR',
  'North Central Street': 'Y2LR',
  'East Jackson Avenue': 'Y2LR',
  'West Jackson Avenue': 'Y2', 'West Jackson Avenue@2074,-8556': 'Y2L', 'West Jackson Avenue@-910,-6164': 'Y2R',
  'Willow Avenue': 'N2', 'Willow Avenue@2382,-7563': 'Y2R',
  'West Depot Avenue': 'Y2LR:296 Y2', 'East Depot Avenue': 'Y2',
  'West Magnolia Avenue': 'N1', 'West Magnolia Avenue@two-way': 'Y2',
  'Broadway Viaduct@-3396,-4534': 'Y3/2:235 Y3/1',
  'Broadway Viaduct@-3106,-7290': 'Y3/1',
  'South Broadway Street': 'Y2',
  'Cooper Street': 'Y2', 'Morgan Street': 'Y2', 'Arthur Street': 'Y2', 'Marion Street': 'Y2',
  'Oak Avenue@two-way': 'Y2', 'Jones Street': 'N2', 'Jones Street@9997,6140': 'Y2',
  'West Vine Avenue': 'N1R', 'West Vine Avenue@two-way': 'N2',
  'Williams Street Northwest': 'N2', 'Williams Street Northwest@74,-8988': 'Y2R',
  'Town View Drive': 'Y4', 'Howard Baker Jr. Avenue': 'N2', 'Howard Baker Jr. Avenue@two-way': 'Y2',
  'Howard Baker Jr. Avenue@8672,-3969': 'N2:140 N3', 'Blackstock Avenue Southwest': 'Y2', 'Blackstock Avenue Southwest@-7732,-9515': 'Y3/2:50 Y2',

  // The park, the campus and the south bank
  'Worlds Fair Park Drive': 'Y2', 'Worlds Fair Park Drive@to -6294,-1379': 'Y2R',
  'L & N Station Drive': 'Y2',
  'Main Street West@two-way': 'Y2',
  'Phillip Fulmer Way': 'Y2', 'Peyton Manning Pass': 'Y2', 'Circle Park Drive': 'N2', 'Circle Park Drive@-6305,9966': 'Y2',
  'Volunteer Boulevard@wide': 'N1R', 'Volunteer Boulevard@narrow': 'N1',
  'Estabrook Road': 'N1R', 'Patton Street': 'Y2', 'Kay Street Southeast': 'Y2R',
  'Mimosa Avenue Southeast': 'Y2', 'Mimosa Avenue Southeast@7517,8689': 'N2'
};

const NONE = 0, DOUBLE = 1, DASHED = 2, TURN = 3;
const centers = { N: NONE, Y: DOUBLE, D: DASHED, T: TURN };

function parse(text) {
  return text.split(' ').map(part => {
    const m = /^([NYDT])(\d+)(?:\/(\d))?(L?)(R?)(?::(\d+))?$/.exec(part);
    if (!m) throw new Error(`Unreadable marking: ${part}`);
    const lanes = +m[2], center = centers[m[1]];
    return { center, lanes, left: !!m[4], right: !!m[5], until: m[6] ? +m[6] : Infinity,
      split: m[3] ? +m[3] : lanes >> 1 };
  });
}

// a road as city.dat stores it, in meters
export function readRoad(r, i) {
  const p = [];
  for (let k = 0; k < r[0].length; k += 2) p.push([r[0][k] / 10, r[0][k + 1] / 10]);
  return { i, p, w: r[1] / 10, cl: r[2], name: r[3], bridge: !!r[4], one: !!r[5], nl: Math.max(r[5] ? 1 : 2, r[6] || Math.round(r[1] / 34)) };
}

// the entry in the table for a road, if it has one
function listed(road) {
  const { name, p, w, cl, one } = road;
  const [first, last] = [p[0], p.at(-1)].map(q => q.map(v => Math.round(v * 10)).join());
  return markings[`${name}@${w < 7 ? 'narrow' : 'wide'}`] ?? markings[`${name}@to ${last}`] ??
    markings[`${name}@${first}`] ??
    markings[`${name}@${cl}`] ?? (one ? undefined : markings[`${name}@two-way`]) ?? markings[name];
}

// Match the parking strip in the road shader in land.js.
const parkingWidth = half => half < 4.3 ? 1.95 : half < 4.8 ? 2.1 : 2.35;

// Reject detections on crossings, driveways and measured sidewalks.
// On roads with known traffic lanes, allow marked parking only at the curb.
export function trafficLanes(city) {
  const CELL = 32, grid = new Map(), crossings = new Map(), { beside } = sideLanes(city);
  for (const [x, z, , look = 1] of city.cross ?? []) {
    if (!look || look === 9) continue;
    const key = `${Math.floor(x / 10 / CELL)},${Math.floor(z / 10 / CELL)}`;
    if (!crossings.has(key)) crossings.set(key, []);
    crossings.get(key).push([x / 10, z / 10]);
  }
  const onCrossing = (x, z) => {
    const u = Math.floor(x / CELL), v = Math.floor(z / CELL);
    for (let i = u - 1; i <= u + 1; i++) for (let k = v - 1; k <= v + 1; k++) {
      if (crossings.get(`${i},${k}`)?.some(c => Math.hypot(c[0] - x, c[1] - z) < 3)) return true;
    }
    return false;
  };
  city.roads.forEach((r, i) => {
    const road = readRoad(r, i);
    if (road.cl > 4 || road.bridge) return;
    const { p, w, cl, one } = road, marks = streetMarks(road), over = cl === 0 && one ? 3.5 : 1.3, reach = w / 2 + over + 4;
    const strict = cl < 3 || (listed(road) && (one || marks[0].center !== NONE));
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const [ax, az] = p[k - 1], [bx, bz] = p[k], l = Math.hypot(bx - ax, bz - az);
      if (l < .01) continue;
      const seg = { profile: highlandProfile(road), ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, l, s, w, marks, strict, over, road };
      for (let u = Math.floor((Math.min(ax, bx) - reach) / CELL); u <= Math.floor((Math.max(ax, bx) + reach) / CELL); u++) {
        for (let v = Math.floor((Math.min(az, bz) - reach) / CELL); v <= Math.floor((Math.max(az, bz) + reach) / CELL); v++) {
          const key = `${u},${v}`;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(seg);
        }
      }
      s += l;
    }
  });
  const driveway = drivewayFinder(city);
  return (x, z) => {
    if (onCrossing(x, z) || driveway(x, z, -.5) || sidewalk(x, z) > 0) return true;
    let found = false;
    for (const q of grid.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []) {
      const t = (x - q.ax) * q.dx + (z - q.az) * q.dz, v = (x - q.ax) * -q.dz + (z - q.az) * q.dx;
      if (t < 0 || t > q.l) continue;
      const section = highlandFrame(q.profile, q.s+t);
      if (section) {
        const lateral = Math.abs(v-section.center), inner = section.half * (1-2*parkingWidth(q.w/2)/q.w);
        if (lateral > section.half + q.over) continue;
        // Leave room for the body of a car on both sides of its center.
        if (highlandClear(q.profile, q.s+t) || lateral < inner + .8 || lateral > section.half - .8) found = true;
        else return false;
        continue;
      }
      if (Math.abs(v) > q.w / 2 + q.over + beside(q.road, q.s + t, Math.sign(v))) continue;
      const m = q.marks.find(m => q.s + t < m.until) ?? q.marks.at(-1);
      const half = q.w / 2;
      const inBay = (v < 0 ? m.left : m.right) && Math.abs(v) >= half - parkingWidth(half) && Math.abs(v) < half;
      if (q.strict && !inBay) found = true;
      else if (Math.abs(v) < half) return false;
    }
    return found;
  };
}

// road: { name, p, w, cl, one, nl }
export function streetMarks(road) {
  const { w, cl, one, nl } = road, text = listed(road);
  if (text) return parse(text);
  if (cl < 3) return [{ center: one ? NONE : nl % 2 ? TURN : DOUBLE, lanes: nl, left: false, right: false, until: Infinity, split: nl >> 1 }];
  // Without a clear view: the streets that carry traffic have a double
  // yellow line, and the back streets carry no paint at all.
  const lanes = one ? w > 8.9 ? 2 : 1 : 2;
  return [{ center: cl === 3 && !one ? DOUBLE : NONE, lanes, left: false, right: false, until: Infinity, split: 1 }];
}

// The white divider on Historic Preservation Drive sits south of the
// mapped centre until it turns into a solid line beside the Coliseum.
// Metres along the road and lateral offsets from the October 2025 NAIP.
export function preservationPaint(r, at, bar, vert, groundAt) {
  const point = (s, v) => {
    const [x, z, dx, dz] = at(r, s);
    return [x - dz * v, z + dx * v];
  };
  for (let i = 0; i < 17; i++) {
    // One dash under the covered footbridge is interpolated.
    const s = 13.7 + 11.87 * i, v = i < 2 ? -.95 : i < 10 ? -.83 : -1;
    bar(...point(s - 1.5, v), ...point(s + 1.5, v), .15, null);
  }
  const solid = [[219, -1.05], [230, -.97], [237, -.72], [246.1, -.2],
    [256, -.15], [265, 0], [276, .29], [281, .42]];
  // Share each cross section at the bend. Independent rectangles
  // would overlap along the inside edge and open up on the outside.
  const edge = (s, v) => [-.075, .075].map(offset => {
    const [x, z] = point(s, v + offset);
    return [x, groundAt(x, z) + .055, z, [offset, 0, .075, -1], [0, 0, 0, 0]];
  });
  let prev = edge(...solid[0]);
  for (let i = 1; i < solid.length; i++) {
    const [a, v] = solid[i - 1], [b, w] = solid[i], n = Math.ceil((b - a) / 3);
    for (let j = 1; j <= n; j++) {
      const next = edge(a + (b - a) * j / n, v + (w - v) * j / n);
      for (const p of [prev[0], prev[1], next[1], prev[0], next[1], next[0]]) vert(...p);
      prev = next;
    }
  }
}

// How far right of the road's line the middle of a lane lies, counted from
// the left, the way road() in land.js divides the pavement from lo to hi. The
// lane 'bay' is the one beside the roadway.
export function laneMiddle(m, lane, lo, hi, bay, s) {
  if (lane === 'bay') return bay.side * ((hi - lo) / 2 - .75 + bay.width(s) / 2) + (lo + hi) / 2;
  const park = parkingWidth((hi - lo) / 2);
  const left = lo + (m.left ? park : 0), right = hi - (m.right ? park : 0);
  return left + (right - left) * (Math.min(lane, m.lanes - 1) + .5) / m.lanes;
}

// One number for the shader, unpacked in road() in land.js.
// Edge lines: 0 none, 1 white, 2 yellow on the left and lane dashes on the
// right, 3 white and dotted. own is a line between two lanes that is not
// dashed like the others: { k, style }, counted from the left. bare leaves out
// all the lines, on a crosswalk.
export const packMarks = (m, left, right, own, bare) => m.center + 4 * m.left + 8 * m.right +
  16 * left + 64 * right + 256 * m.lanes + 4096 * m.split +
  (own ? 32768 * own.k + 262144 * (own.style === BAY.solid) : 0) + (bare ? 524288 : 0);

// Turn and merge lanes beside the mapped roadway, and lane lines of their own
// style, as pipeline/2h_widths.py measured them.
export const BAY = { dotted: 1, solid: 2, dashed: 3 };
export function sideLanes(city) {
  const bays = new Map(), lines = new Map();
  for (const [i, side, shape, parts] of city.bays ?? []) {
    const S = [], w = [];
    for (let k = 0; k < shape.length; k += 2) { S.push(shape[k] / 10); w.push(shape[k + 1] / 10); }
    bays.set(i, { side, from: S[0], to: S.at(-1), width(s) {
      if (s < S[0] || s > S.at(-1)) return 0;
      let k = 0;
      while (k < S.length - 2 && S[k + 1] < s) k++;
      return w[k] + (w[k + 1] - w[k]) * (s - S[k]) / (S[k + 1] - S[k]);
    }, style(s) {
      for (let k = 0; k < parts.length; k += 3) if (s >= parts[k] && s < parts[k + 1]) return parts[k + 2];
      return 0;
    } });
  }
  for (const [i, k, from, to, style] of city.lines ?? []) {
    if (!lines.has(i)) lines.set(i, []);
    lines.get(i).push({ k, from, to, style });
  }
  // pavement of a bay beside the road r at s, on its right (1) or left (-1)
  const beside = (r, s, side) => { const b = bays.get(r.i); return b?.side === side ? b.width(s) : 0; };
  const line = (r, s) => lines.get(r.i)?.find(q => s >= q.from && s < q.to);
  return { bays, beside, line };
}

const EDGE = .75;                 // edge line to the edge of the pavement
const MEDIAN = .7;                // bare strip between two opposite roadways

// Two roadways can share pavement where the map draws them wider than the
// ground between their centers, and at every ramp. Work out how much each
// one paints. near() and at() come from roadPaint(), height(r, s) is the
// road surface at the middle of the road.
// dividers come from medians.js: measured strips between two roadways.
// narrowed(r) comes from curbs.js: { from, to, left or right } where a measured curb
// stands inside the mapped road.
// measured(r, x, z, dx, dz) comes from hillMedian.js: both edges of the pavement, in
// meters to the right of that point. The lanes there follow its width.
export function laneLayout(roads, { near, at, height, dividers = [], beside = () => 0, narrowed = () => null, measured = () => null }) {
  const rank = (a, b) => a.cl - b.cl || b.nl - a.nl || !a.name - !b.name || b.L - a.L || a.i - b.i;
  const level = (r, s, o, t) => Math.abs(height(r, s) - height(o, t)) < 2.2;
  const ends = r => [[r.p[0], at(r, 0).slice(2)], [r.p.at(-1), at(r, r.L).slice(2).map(v => -v)]];
  const follows = new Map();
  // the same road carrying on, cut in two by the map
  function continues(r, o) {
    const key = r.i * 65536 + o.i;
    if (!follows.has(key)) {
      follows.set(key, ends(r).some(([a, d]) => ends(o).some(([b, e]) =>
        Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.3 && d[0] * e[0] + d[1] * e[1] < -.5)));
    }
    return follows.get(key);
  }
  // the closest point of every other road at this level
  function others(r, s, x, z, reach) {
    const [, , dx, dz] = at(r, s), found = new Map();
    near(x, z, reach, (o, t, d, ex, ez) => {
      if (o !== r && !(found.get(o)?.d <= d)) found.set(o, { o, t, d, ex, ez, dot: dx * ex + dz * ez });
    });
    return [...found.values()].filter(h => level(r, s, h.o, h.t));
  }
  const opposite = (r, h) => r.one && h.o.one && h.dot < -.8;
  // distance outside the edge line of the other road, negative inside
  function outside({ o, t, ex, ez }, x, z) {
    const [qx, qz] = at(o, t), v = (x - qx) * -ez + (z - qz) * ex, across = Math.abs(v) - beside(o, t, Math.sign(v));
    const along = (x - qx) * ex + (z - qz) * ez, end = t < .01 || t > o.L - .01;
    return Math.max(across - (o.w / 2 - (o.cl < 3 ? EDGE - .06 : .1)), (end ? Math.abs(along) : -Math.min(t, o.L - t)) - .5);
  }

  // edges of the measured median beside x, z, in meters to the right of r
  function divider(x, z, dx, dz) {
    let best = null, d = 15;
    for (const rows of dividers) for (const [ax, az, bx, bz] of rows) {
      const cx = (ax + bx) / 2 - x, cz = (az + bz) / 2 - z, q = Math.hypot(cx, cz);
      if (q < d && Math.abs(cx * dx + cz * dz) < 3) { d = q; best = [ax, az, bx, bz]; }
    }
    if (!best) return null;
    const side = (px, pz) => (px - x) * -dz + (pz - z) * dx;
    return [side(best[0], best[1]), side(best[2], best[3])].sort((a, b) => a - b);
  }

  function frame(r) {
    const hw = (r.mapped ?? r.w) / 2, n = Math.max(2, Math.ceil(r.L / 3)), lo = [], hi = [];
    let divided = 0, surveyed = false;
    for (let k = 0; k <= n; k++) {
      const s = r.L * k / n, [x, z, dx, dz] = at(r, s);
      let a = -hw, b = hw;
      const curbs = measured(r, x, z, dx, dz), m = r.one && !curbs && divider(x, z, dx, dz);
      if (curbs) {
        surveyed = true;
        [a, b] = [Math.max(-r.w / 2, curbs[0]), Math.min(r.w / 2, curbs[1])];
      } else if (m && m[0] * m[1] > 0) {
        divided++;
        if (m[1] < 0) a = Math.max(a, m[1] + .15); else b = Math.min(b, m[0] - .15);
      } else if (r.one) for (const h of others(r, s, x, z, 16)) {
        if (!opposite(r, h) || h.t < .01 || h.t > h.o.L - .01) continue;
        const [qx, qz] = at(h.o, h.t), v = (qx - x) * -dz + (qz - z) * dx, gap = Math.abs(v);
        if (gap > (r.w + h.o.w) / 2 + MEDIAN) continue;
        const own = Math.max(0, gap * r.w / (r.w + h.o.w) - MEDIAN / 2);
        if (v < 0) a = Math.max(a, -own); else b = Math.min(b, own);
      }
      // Keep the bridge paint out of the surveyed median, including
      // where its western edge tapers to open up the turn pocket.
      if (r.name === 'Hall of Fame Drive' && (r.br || r.bridge) && z < -800) {
        const section = hallSection(z);
        if (section) {
          const edge = dz > 0 ? section[0] : section[1];
          a = Math.max(a, (x-edge)/dz + .15);
          divided++;
        }
      }
      const q = narrowed(r);
      if (q && (!q.oneWay || r.one) && s > q.from && s < q.to) {
        if (q.left != null) a = Math.max(a, -q.left);
        if (q.right != null) b = Math.min(b, q.right);
      }
      lo.push(a); hi.push(b);
    }
    // reach the narrow width before the other roadway starts, then ease
    const ease = (list, pick) => {
      const wide = list.map((_, k) => pick(...list.slice(Math.max(0, k - 2), k + 3)));
      return wide.map((_, k) => { const q = wide.slice(Math.max(0, k - 3), k + 4); return q.reduce((p, v) => p + v) / q.length; });
    };
    const L = ease(lo, Math.max), H = ease(hi, Math.min), width = L.map((v, k) => H[k] - v).sort((a, b) => a - b)[n >> 1];
    const marks = streetMarks(r);
    const read = (list, s) => { const f = Math.min(Math.max(s / r.L, 0), 1) * n, k = Math.min(n - 1, f | 0); return list[k] + (list[k + 1] - list[k]) * (f - k); };
    const low = s => read(L, s), high = s => read(H, s);
    return { lo: low, hi: high, marks(s) {
      const m = marks.find(q => s < q.until) ?? marks.at(-1);
      if (surveyed) return { ...m, lanes: high(s) - low(s) > 9.6 ? 3 : 2 };
      const w = divided > n / 4 ? high(s) - low(s) : width;
      return w < r.w - .6 ? { ...m, lanes: Math.max(1, Math.min(m.lanes, Math.round(w / 3.5))) } : m;
    } };
  }

  // how far this point of r lies outside the roads that r gives way to
  function clear(r, s, x, z) {
    let d = 3;
    for (const h of others(r, s, x, z, 16)) {
      if (Math.abs(h.dot) < .5 || opposite(r, h) || rank(r, h.o) < 0 || continues(r, h.o)) continue;
      d = Math.min(d, outside(h, x, z));
    }
    return Math.max(d, -3);
  }

  // is the edge line at x, z crossed by a ramp that joins here?
  const joined = (r, s, x, z) => others(r, s, x, z, 12).some(h => Math.abs(h.dot) > .5 && h.o.cl < 3 &&
    !opposite(r, h) && rank(r, h.o) < 0 && !continues(r, h.o) && outside(h, x, z) < 0);

  // White chevrons in the wedge between a ramp and the road it leaves or
  // joins, pointing against the traffic: [ax, az, bx, bz, road] for each arm.
  // Lanes that run on side by side without parting get none. faces(r, s, side)
  // tells whether an edge line borders such a wedge, where it is white
  function gores() {
    const list = [], edges = new Set(), key = (r, s, side) => `${r.i},${Math.round(s)},${side}`;
    for (const r of roads) {
      if (r.cl > 1 || r.L < 12) continue;
      const seen = new Map(), n = Math.floor(r.L);
      for (let s = 0; s <= n; s++) {
        const [x, z, dx, dz] = at(r, s);
        for (const h of others(r, s, x, z, 20)) {
          const { o } = h;
          if (o.cl > 1 || h.dot < .8 || rank(r, o) < 0 || h.t < .01 || h.t > o.L - .01) continue;
          const [mx, mz] = at(o, h.t), side = Math.sign((mx - x) * -dz + (mz - z) * dx) || 1;
          const v = side * (r.w / 2 - EDGE), qx = x - dz * v, qz = z + dx * v;
          const across = (qx - mx) * -h.ez + (qz - mz) * h.ex, own = Math.sign((x - mx) * -h.ez + (z - mz) * h.ex);
          const gap = across * own - (o.w / 2 - EDGE) - beside(o, h.t, own);
          if (!seen.has(o)) seen.set(o, []);
          seen.get(o)[s] = { gap, qx, qz, own, side, t: h.t, ex: h.ex, ez: h.ez, s };
        }
      }
      for (const [o, row] of seen) for (const way of [1, -1]) {
        // Volunteer Landing has a low splitter, not painted chevrons.
        if (r.p[0][0] === 217.1 && r.p[0][1] === 436 && o.p[0][0] === -31.3) continue;
        // Measured lane split under the I-40 gantry.
        if (r.p[0][0] === -955.3 && o.p[0][0] === -1054 && o.p[0][1] === -382.3) continue;
        // The Blackstock fork has its own traced chevrons.
        if (r.p[0][0] === -786.7 && r.p[0][1] === -735.6 && o.p[0][0] === -786.7 && o.p[0][1] === -735.6) continue;
        // Hall of Fame slip lane. A short divider meets the zebra here.
        if (r.p[0][0] === 526.7 && r.p[0][1] === -612.2 && o.p[0][0] === 509.1 && o.p[0][1] === -634.7) continue;
        // walk away from each point where the two edge lines meet
        for (let k = 0; k < row.length; k++) {
          if (!row[k] || row[k].gap > .4 || !row[k + way] || row[k + way].gap <= .4) continue;
          const bars = [], borders = [];
          let widest = 0;
          for (let j = 1; j < 80; j++) {
            const q = row[k + way * j];
            if (!q || q.gap > 5 || q.gap < .3) break;
            widest = Math.max(widest, q.gap);
            const near = row[k + way * (j - 8)] ?? q, far = row[k + way * (j + 8)] ?? q;
            for (const d of [-1, 0, 1]) borders.push(key(r, q.s + d, q.side), key(o, q.t + d, q.own));
            if (j % 6 || q.gap < 1 || far.gap - near.gap < .4) continue;
            const { qx, qz, own, ex, ez, gap } = q, back = gap * .55;
            const mx = qx + ez * own * gap / 2, mz = qz - ex * own * gap / 2, tip = [mx - ex * back, mz - ez * back];
            for (const [ax, az] of [[qx, qz], [2 * mx - qx, 2 * mz - qz]]) {
              const l = Math.hypot(tip[0] - ax, tip[1] - az), over = 1 + .16 / l;
              bars.push([ax, az, ax + (tip[0] - ax) * over, az + (tip[1] - az) * over, r]);
            }
          }
          if (widest > 2.6) { list.push(...bars); for (const b of borders) edges.add(b); }
        }
      }
    }
    return { bars: list, faces: (r, s, side) => edges.has(key(r, s, side)) };
  }
  return { frame, clear, joined, gores };
}
