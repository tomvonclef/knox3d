// West Summit Hill Drive from Henley Street to Central Street: seven planted
// islands and the two roadways beside them, measured in the 2016 survey and
// checked against the aerial of October 2025 (references/summit-hill-median.md).
// The islands are part of the curb map: pipeline/2h_widths.py cuts them out.
// Each row crosses the street: the north-west and the south-east edge of the
// island, then the outer curb on either side, or null where the mapped one stays.
import islands from './summitMedian.json' with { type: 'json' };

const rows = islands.flat();
// the rounded tips, which the lanes don't follow
const tips = new Set(islands.flatMap(l => l.filter(r => [l[0], l.at(-1)].some(q => Math.hypot(r[0] - q[0], r[1] - q[1]) < 3))));
// Lanes on the south side beside the ramp from Locust and the fork at
// Fire Street, where the outer curb has not been measured.
const LANES = [11.2, 7.4];
const halves = [0, 1].map(k => {
  const inner = rows.map(r => r.slice(k * 2, k * 2 + 2));
  const outer = rows.map((r, i) => {
    if (r[4 + k * 2] != null) return r.slice(4 + k * 2, 6 + k * 2);
    const dx = r[2] - r[0], dz = r[3] - r[1], d = LANES[+(i > rows.length / 2)] / Math.hypot(dx, dz);
    return [r[2] + dx * d, r[3] + dz * d];
  });
  return { inner, outer, sure: rows.map(r => r[4 + k * 2] != null), middle: inner.map(([x, z], i) => [(x + outer[i][0]) / 2, (z + outer[i][1]) / 2]) };
});
export const islandCount = islands.length;

// the foot of x, z on a line: [distance, meters along it, x, z, number of the next point]
function foot(line, x, z) {
  let best = [1e9], s = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], ex = line[i][0] - ax, ez = line[i][1] - az, l = Math.hypot(ex, ez) || 1e-6;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (l * l))), d = Math.hypot(ax + ex * t - x, az + ez * t - z);
    if (d < best[0]) best = [d, s + l * t, ax + ex * t, az + ez * t, i];
    s += l;
  }
  return best;
}
// how far to the right of x, z a line crosses the street there, or null
function across(line, x, z, dx, dz) {
  let best = null;
  for (let i = 1; i < line.length; i++) {
    const a = (line[i - 1][0] - x) * dx + (line[i - 1][1] - z) * dz, b = (line[i][0] - x) * dx + (line[i][1] - z) * dz;
    if (a * b > 0 || a === b) continue;
    const t = a / (a - b), px = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t - x, pz = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t - z;
    const v = px * -dz + pz * dx;
    if (Math.abs(v) < 16 && (best === null || Math.abs(v) < Math.abs(best))) best = v;
  }
  return best;
}

// Which half a row of city.roads is: 0 north-west, 1 south-east, or -1
function half(road) {
  if (!/Summit Hill Drive$/.test(road[3]) || road[2] !== 2 || road[4] || !road[5]) return -1;
  const p = road[0], last = p.length - 2, x = (p[0] + p[last]) / 20;
  if (x < -310 || x > 255) return -1;
  const q = last > 2 ? [p[last / 2 - last / 2 % 2] / 10, p[last / 2 - last / 2 % 2 + 1] / 10] : [x, (p[1] + p[last + 1]) / 20];
  const [a, b] = halves.map(h => foot(h.middle, ...q)[0]);
  return Math.min(a, b) > 8 ? -1 : +(b < a);
}

// The mapped centerlines lie over a meter too close to the median. Paint
// follows the middle between the measured curbs, and the map keeps its points
// for the spacing of street furniture, as in cooper.js.
export function hillRibbon(road) {
  const k = half(road);
  if (k < 0) return road;
  const p = [];
  for (let i = 0; i < road[0].length; i += 2) p.push([road[0][i] / 10, road[0][i + 1] / 10]);
  const line = halves[k].middle.filter((q, i) => !tips.has(rows[i])), end = foot(p, ...p.at(-1))[1];
  const on = line.map(q => [foot(p, ...q)[1], q]).filter(([s]) => s > 3 && s < end - 3).sort((a, b) => a[0] - b[0]);
  if (!on.length) return road;
  const from = on[0][0] > 9 ? on[0][0] : 0, to = on.at(-1)[0] < end - 9 ? on.at(-1)[0] : end;
  const kept = p.filter((q, i) => { const s = foot(p, ...q)[1]; return !i || i === p.length - 1 || s < from - 3 || s > to + 3; })
    .map(q => [foot(p, ...q)[1], q]);
  const list = [...on, ...kept].sort((a, b) => a[0] - b[0]);
  return [list.flatMap(([, [x, z]]) => [x * 10, z * 10]), 124, ...road.slice(2)];
}

// The edges of the pavement in meters to the right of x, z on that half:
// [left, right], or null beyond the measured stretch.
export function hillEdges(road, x, z, dx, dz) {
  const k = half(road);
  if (k < 0) return null;
  const a = across(halves[k].inner, x, z, dx, dz), b = across(halves[k].outer, x, z, dx, dz);
  return a === null || b === null ? null : [Math.min(a, b), Math.max(a, b)];
}

const box = [0, 1].map(k => [Math.min, Math.max].map((f, i) => f(...halves.flatMap(h => h.outer.map(q => q[k]))) + (i ? 9 : -9)));
// Posts and furniture are drawn from the mapped roads, so they also line both
// sides of the median. Leaves out what stands between the two outer curbs and
// brings the rest up to the measured curb: false, or where it stands and whether
// that is beside the street.
export function besideHill(x, z, gap = .9) {
  if (x < box[0][0] || x > box[0][1] || z < box[1][0] || z > box[1][1]) return [x, z];
  const feet = halves.map(h => foot(h.outer, x, z)), lanes = halves.map(h => foot(h.inner, x, z));
  const k = +(feet[1][0] < feet[0][0]), [d, s, px, pz, i] = feet[k], line = halves[k].outer;
  if (s < .01 || s > foot(line, ...line.at(-1))[1] - .01) return [x, z];
  // nearer to the median than its curb is
  const width = Math.hypot(lanes[k][2] - px, lanes[k][3] - pz);
  if (lanes[k][0] < width || lanes[1 - k][0] < 8) return false;
  if (d > 6) return [x, z];
  const t = d > gap && halves[k].sure[i] ? gap / d : 1;
  return [px + (x - px) * t, pz + (z - pz) * t, true];
}
