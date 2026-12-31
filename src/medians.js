import { Geo } from './common.js';

// Raised medians on Howard Baker Jr. Avenue, East Blount and Neyland, measured
// from the aerials of October 2025 and April 2023 (references/stripes.md).
// Each row is [station, left edge, right edge]: meters along the roadway
// that starts at `from`, and meters to its right.
export const medians = [
  { name: 'Howard Baker Jr. Avenue', from: [694.2, -290.9], islands: [
    { rows: [[11, -5.3, -3.9], [54.5, -5.3, -3.9]] },
    { planted: true, rows: [[59, -5.3, -3.9], [63, -5.5, -3.9], [68, -6.6, -3.9], [75, -8.3, -3.9], [90, -8.5, -3.9],
      [97, -8.5, -4.6], [103, -8.5, -6.5], [109, -8.5, -7]] },
    { rows: [[114.5, -8.5, -7], [123.5, -8.5, -7]] },
    { planted: true, rows: [[151, -7.1, -5.9], [158, -8.3, -4.8], [166, -8.7, -4.4], [176, -8.7, -4.4], [182.3, -8.4, -4.7]] },
    { rows: [[187, -7.9, -5], [190.5, -7, -5.6]] },
    { rows: [[218.5, -9, -7.5], [261.5, -9, -7.5]] },
    { rows: [[265.5, -9, -7.5], [269.5, -9, -7.5]] },
    { rows: [[284.5, -9.2, -7.7], [292, -9.2, -7.2], [300, -8.6, -5], [306, -6.8, -4.9], [309, -6.2, -4.9]] },
    { rows: [[330, -5.8, -4.3], [410, -5.8, -4.3]] }
  ] },
  { name: 'East Blount Avenue', from: [338.5, 937.6], islands: [
    { planted: true, rows: [[23, -3.6, -1.1], [40, -3.8, -.9], [60, -3.8, -1.2], [75, -4.2, -2], [90, -5.4, -3.7], [115, -6, -4.5]] },
    { planted: true, rows: [[127, -5, -3.6], [130, -5.4, -2.3], [134, -5.3, -1.6], [141, -5.1, -1.5]] },
    { painted: true, rows: [[142, -5, -1.6], [156, -3.4, -1.6]] },
    { planted: true, rows: [[177, -2.9, -1.4], [205, -3, -1.5], [220, -3.6, -1.9], [232, -4.6, -2.4], [243, -5.3, -2.9],
      [256, -5.8, -3.5], [270.5, -5.8, -3.9]] },
    { painted: true, rows: [[289, -6.3, -4.1], [319, -6.3, -4.1]] },
    { rows: [[320, -6.2, -4.2], [326, -6.2, -4.2]] }
  ] },
  // The grassy divider and the low splitter at the entrance to
  // Volunteer Landing. Both stop short of the Walnut intersection.
  { name: 'Neyland Drive', from: [270.1,384.4], islands: [
    { planted: true, rows: [[12.35,-8.49,-5.51],[15,-8.47,-5.08],[20,-8.37,-4.56],
      [35,-8.17,-4.62],[55,-8.41,-4.83],[63,-8.92,-4.93],[71,-9.59,-4.94],
      [83,-10.72,-4.84],[91.5,-11.12,-4.68]] }
  ] },
  { name: 'Neyland Drive', from: [-31.3,611.7], islands: [
    { planted: true, rows: [[350.8,5.85,8.36],[354,5.7,9.16],[363,5.94,10.08],
      [368.3,6.01,10.59],[370.5,6.12,9.94],[372.25,6.78,8.55]] }
  ] }
];

// the roadway a set of stations runs along, as { at(s, v), L }
function roadway(city, from) {
  const r = city.roads.find(q => q[5] && q[0][0] === Math.round(from[0] * 10) && q[0][1] === Math.round(from[1] * 10));
  if (!r) return null;
  const p = [], s = [0];
  for (let k = 0; k < r[0].length; k += 2) p.push([r[0][k] / 10, r[0][k + 1] / 10]);
  for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  return { L: s.at(-1), at(d, v) {
    let k = 0;
    while (k < p.length - 2 && s[k + 1] < d) k++;
    const l = s[k + 1] - s[k], ux = (p[k + 1][0] - p[k][0]) / l, uz = (p[k + 1][1] - p[k][1]) / l, t = d - s[k];
    return [p[k][0] + ux * t - uz * v, p[k][1] + uz * t + ux * v];
  } };
}

// left and right edge at any station of an island
function edges(rows, s) {
  let k = 0;
  while (k < rows.length - 2 && rows[k + 1][0] < s) k++;
  const a = rows[k], b = rows[k + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// The strip that divides the two roadways, in map coordinates, carried
// across the openings between islands: [[left x, z, right x, z], ...]
export function dividers(city) {
  return medians.map(({ from, islands }) => {
    const road = roadway(city, from);
    if (!road) return null;
    const rows = islands.flatMap(i => i.rows), list = [];
    for (let s = rows[0][0]; s < rows.at(-1)[0] + 2; s += 2) {
      const [l, r] = edges(rows, s);
      list.push([...road.at(s, l), ...road.at(s, r)]);
    }
    return list;
  }).filter(Boolean);
}

// one [geometry, x, z] per island, so that each can be left out from afar
export function raisedMedians(W) {
  const list = [];
  const gutter = '#aaa398', top = '#cfc6b4', paver = '#a2604e', earth = '#4a4538', grass = '#474c35';
  for (const { from, islands } of medians) {
    const road = roadway(W.city, from);
    if (!road) continue;
    for (const { rows, planted, painted } of islands) {
      if (painted) continue;
      const g = new Geo();
      const a = rows[0][0], b = rows.at(-1)[0], n = Math.ceil((b - a) / 1.5), S = new Set(rows.map(r => r[0]));
      for (let i = 1; i < n; i++) S.add(a + (b - a) * i / n);
      for (const u of [.04, .15, .35, .65, 1]) for (const s of [a + u, b - u]) S.add(s);
      let last;
      for (const s of [...S].sort((p, q) => p - q)) {
        const [l, r] = edges(rows, s), mid = (l + r) / 2, end = Math.min(s - a, b - s), R = Math.min(1, (r - l) / 2);
        // rounded noses
        const h = Math.max(.02, (r - l) / 2 - (end < R ? R - Math.sqrt(Math.max(0, R * R - (R - end) ** 2)) : 0));
        const lip = Math.min(.17, h * .5), crown = planted && h > .6 ? .05 : 0;
        const next = [[-h, -.08], [-h + Math.min(.03, h * .1), .15], [-h + lip, .155], [0, .155 + crown], [h - lip, .155], [h - Math.min(.03, h * .1), .15], [h, -.08]]
          .map(([v, y]) => { const [x, z] = road.at(s, mid + v); return [x, W.groundAt(x, z) + y, z]; });
        if (last) for (let k = 0; k < 6; k++) {
          const fill = k === 2 || k === 3;
          if (!fill) g.set(k === 0 || k === 5 ? gutter : top, .91);      // plain: the exporter bakes strips this thin badly with a pattern
          else if (!planted) g.set(paver, .91, 0, 0, 16);
          else g.set(h > 1.1 ? grass : earth, 1);
          g.quad(last[k], last[k + 1], next[k + 1], next[k]);
        }
        last = next;
      }
      list.push([g, ...road.at((a + b) / 2, rows[0][1])]);
    }
  }
  return list;
}

// Where the median is only paint: a yellow outline and yellow diagonals
export function medianPaint(bar, city) {
  for (const { from, islands } of medians) {
    const road = roadway(city, from);
    if (!road) continue;
    for (const { rows, painted } of islands) {
      if (!painted) continue;
      const line = (s, v, t, w, width) => bar(...road.at(s, v), ...road.at(t, w), width, null, 5);
      const a = rows[0][0], b = rows.at(-1)[0];
      for (let s = a; s < b - .1; s += 5) {
        const t = Math.min(b, s + 5), p = edges(rows, s), q = edges(rows, t);
        line(s, p[0], t, q[0], .13); line(s, p[1], t, q[1], .13);
      }
      for (const s of [a, b]) line(s, edges(rows, s)[0], s, edges(rows, s)[1], .13);
      for (let s = a + 2.4; s < b - .6; s += 2.5) line(s, edges(rows, s)[0], Math.max(a, s - 2), edges(rows, Math.max(a, s - 2))[1], .3);
    }
  }
}
