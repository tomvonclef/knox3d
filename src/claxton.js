// Claxton and the adjoining education wings. The parallel dormer rows
// belong only to the lower, pitched wing. See references/university/cumberland-and-west.md.
import { Geo } from './common.js';
import { face } from './crossover.js';
import sections from './roofSections.json' with { type: 'json' };
import { section } from './roofSections.js';

const { frame, sections: roofs, dormers, units } = sections.claxton;
const brick = '#a75838',
  tile = '#a84f35',
  stone = '#d6c5a6',
  zinc = '#796b61';
const sash = '#b4aca0',
  pane = '#3b4446';

function windowBay(g, x, y, width, height, lights) {
  g.set(stone).box(x, y, 0.035, width + 0.24, height + 0.24, 0.118);
  g.set(pane, 0.35, 0.24).box(x, y, 0.108, width, height, 0.072);
  g.set(sash).box(x, y + 0.14, 0.163, width, 0.047, 0.06);
  for (let j = 1; j < lights; j++) g.box(x + width * (j / lights - 0.5), y, 0.167, 0.068, height, 0.073);
  g.set(stone).box(x, y - height / 2 - 0.09, 0.11, width + 0.36, 0.14, 0.29);
}

// The lower storeys are simplified. Keep the sills above the sloping
// grade, especially along the north court.
function bays(g, a, b, rows, n, w = 1.81, lights = 3) {
  face(g, a, b, (length) => {
    for (let i = 0; i < n; i++)
      for (const y of rows) windowBay(g, ((i + 0.5) * length) / n, y, w, 1.85, lights);
  });
}

function dormer(g, start, end, v) {
  const front = start < 0 ? start : end;
  // Bury the cheeks in the roof. The gable returns into the slope.
  section(
    g,
    [
      'u',
      start,
      end,
      [
        [v - 1.31, 39.14],
        [v, 40.22],
        [v + 1.31, 39.14],
      ],
    ],
    36.8,
    brick,
    tile,
    zinc
  );
  g.push(front, 0, v, 0, (Math.sign(front) * Math.PI) / 2);
  windowBay(g, 0, 38.23, 1.66, 1.45, 2);
  for (const s of [-1, 1]) g.set(stone).bar([s * 1.36, 39.13, 0.038], [0, 40.29, 0.038], 0.083);
  g.pop();
}

function college(g) {
  const [, north, south, line] = roofs.college;
  const [left, eave] = line[0],
    [ridge] = line[1],
    [right] = line[2];
  for (const [start, end, row] of dormers) for (const v of row) dormer(g, start, end, v);
  for (const x of [left, right]) {
    g.set(zinc).box(x, eave - 0.1, (north + south) / 2, 0.26, 0.23, south - north);
    for (const v of [north + 0.3, south - 0.3]) g.cyl(x, 30.29, v, 0.074, 12.1, 8);
  }
  for (const [z, angle] of [
    [north, Math.PI],
    [south, 0],
  ]) {
    g.push(ridge, 0, z, 0, angle);
    for (const s of [-1, 1]) {
      g.set(stone).bar([s * 5.83, 36.49, 0], [0, 41.37, 0], 0.163, 4);
      g.set(brick, 0.92, 0, 0, 16).box(s * 5.47, 30.11, 0.077, 0.49, 12.71, 0.39);
      g.set(stone).box(s * 5.47, 36.4, 0.1, 0.64, 0.22, 0.49);
    }
    windowBay(g, 0, 39.19, 0.49, 1.09, 1);
    windowBay(g, 0, 36.86, 1.89, 1.93, 3);
    windowBay(g, 0, 33.19, 1.92, 1.94, 3);
    for (const x of [-3.51, 3.51]) for (const y of [30.52, 33.25]) windowBay(g, x, y, 0.71, 1.79, 1);
    windowBay(g, 0, 30.41, 2.41, 1.9, 3);
    g.pop();
  }
  // The lower run of glazing sits in a continuous limestone surround.
  g.set(stone).box(left, 30.63, -30.62, 0.26, 3.24, 17.69);
  g.set(stone).box(left, 32.25, -30.62, 0.39, 0.16, 17.92);
  bays(g, [left, -40.43], [left, -20.32], [34.14], 5, 1.72);
  face(g, [left, -39.35], [left, -21.89], () => {
    g.push(0, 0, 0.14);
    for (let i = 0; i < 4; i++) windowBay(g, 2.18 + i * 4.36, 30.59, 3.01, 2.47, 3);
    g.pop();
  });
  bays(g, [left, -6.05], [left, -0.2], [27.23, 30.94, 34.45], 1);
  bays(g, [right, -32.47], [right, -43.06], [27.96, 31.11, 34.51], 3);
  bays(g, [right, -0.1], [right, -24.67], [34.51], 6);
  bays(g, [10.7, -0.3], [10.7, -24.43], [27.3, 30.57], 6, 2.69, 3);
  g.set(stone).box(10.7, 32.82, -12.4, 0.33, 0.28, 24.55);
  // Projecting cross gable over the low side terrace.
  g.push(10.55, 0, -28.55, 0, Math.PI / 2);
  for (const y of [27.3, 30.64, 34.12, 37.22]) windowBay(g, 0, y, 2.71, 1.82, 3);
  for (const s of [-1, 1]) g.set(stone).bar([s * 3.95, 38.16, 0], [0, 41.51, 0], 0.14);
  g.pop();
}

// The surveyed chamfers belong to the tall court entrance, not the
// end of the dormer wing. Its central doorway is flush with the court.
function courtBay(g) {
  const { outline, cap } = sections.claxton.bay;
  const main = outline[2][1];
  const mid = (outline[2][0] + outline[3][0]) / 2;
  const top = [mid, cap, main + 1.4];
  for (let i = 1; i <= outline.length; i++) {
    const a = outline[i - 1],
      b = outline[i % outline.length];
    g.set('#99958e').tri(top, [a[0], cap, a[1]], [b[0], cap, b[1]]);
    if (i === outline.length) continue;
    face(g, a, b, (L) => {
      const center = i === 3,
        w = center ? 2.93 : 1.26;
      g.push(L / 2, 0, 0);
      g.set(stone, 0.89, 0, 0, 15)
        .box(0, 33.94, -0.21, L + 0.13, 11.56, 0.42)
        .box(0, cap + 0.18, 0, L + 0.16, 0.48, 0.38);
      for (const y of [29.21, 32.38, 34.39, 36.06, 38.48, 39.43])
        g.set('#c3b397').box(0, y, 0.038, L + 0.16, 0.106, 0.166);
      if (i > 1 && i < 5) {
        const n = center ? 3 : 2,
          slot = w / n;
        g.set(pane, 0.38, 0.24).box(0, 37.27, 0.035, w, 2.01, 0.09).box(0, 31.71, 0.05, w, 5.11, 0.11);
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5 - n / 2) * slot;
          g.set(brick, 0.92, 0, 0, 16).box(x, 35.23, 0.034, slot - 0.133, 1.31, 0.096);
          // Metal grille over the transom.
          const pts = [
            [-0.34, -0.44],
            [-0.34, 0.44],
            [-0.18, 0.68],
            [0.18, 0.68],
            [0.34, 0.44],
            [0.34, -0.44],
            [0.18, -0.68],
            [-0.18, -0.68],
          ];
          const p = ([dx, dy]) => [x + dx * slot, 33.38 + dy, 0.164];
          for (let k = 0; k < 8; k++) g.set('#8a8374').bar(p(pts[k]), p(pts[(k + 1) % 8]), 0.025);
        }
        for (let j = 0; j <= n; j++) {
          const x = (j - n / 2) * slot;
          g.set(stone).box(x, 37.23, 0.12, 0.099, 2.22, 0.17).box(x, 33.37, 0.14, 0.096, 1.79, 0.146);
        }
        for (const s of [-1, 1]) {
          g.set(stone).box(s * (w / 2 + 0.136), 34.17, 0.084, 0.27, 10.42, 0.24);
          if (center) {
            g.set('#ada695').box(s * 0.516, 30.34, 0.12, 1.01, 2.39, 0.13);
            g.set('#293132').box(s * 0.516, 30.42, 0.205, 0.8, 1.87, 0.08);
            g.set(sash, 0.45, 0.46).box(s * 0.19, 30.23, 0.28, 0.042, 0.48, 0.076);
          }
        }
        g.set(stone).box(0, 31.61, 0.135, w, 0.155, 0.175);
      }
      g.pop();
    });
  }
  g.push(mid, 0, roofs.porch[1], 0, Math.PI);
  windowBay(g, 0, 41.44, 0.49, 1.19, 1);
  g.pop();
  g.push(-11.95, 0, roofs.gables[1], 0, Math.PI);
  windowBay(g, 0, 41.25, 0.49, 1.19, 1);
  g.pop();
}

function highWings(g) {
  const rows = [30.95, 34.39, 37.81],
    downhill = [27.51, ...rows];
  bays(g, [-24.1, -20.3], [-24.1, 16.73], rows, 9, 2.34);
  bays(g, [-6.45, 12.19], [-6.45, -6.08], downhill, 4, 2.26);
  bays(g, [15.68, 12.2], [-6.44, 12.2], downhill, 5, 2.72);
  bays(g, [15.7, 18.85], [15.7, 12.21], downhill, 1);
  bays(g, [-7.55, 29.9], [15.65, 29.9], rows, 5, 2.54);
  bays(g, [21.3, 29.8], [21.3, 18.95], downhill, 2, 2.36);
  bays(g, [-23.76, 30.65], [-7.62, 30.65], rows, 4, 1.82);
  courtBay(g);
  bays(g, [-6.46, -20.3], [-14.18, -20.3], rows, 2, 2.32);
  bays(g, [-23.8, 16.76], [-23.8, 26.2], rows, 2);
  for (const y of [30.95, 34.39, 37.81]) {
    g.push(-15.1, 0, -20.3, 0, Math.PI);
    windowBay(g, 7.81, y, 0.82, 1.82, 1);
    g.pop();
  }
  // The long flat crowns are inset between the tiled slopes.
  for (const [axis, start, end, profile] of [roofs.west, roofs.south]) {
    const a = profile[1][0],
      b = profile[2][0],
      len = end - start;
    const across = axis === 'u';
    for (let i = 1; i < len / 2; i++) {
      const t = start + i * 2,
        mid = (a + b) / 2;
      g.set('#898985').box(
        across ? t : mid,
        44.065,
        across ? mid : t,
        across ? 0.037 : b - a,
        0.034,
        across ? b - a : 0.037
      );
    }
  }
  // Grouped metal housings on the two flat strips, visible from above.
  for (const [x, z, w, d] of units) {
    g.roofUnit(() => {
      g.set('#929592', 0.54, 0.26).box(x, 44.59, z, w, 1.1, d);
      g.set('#5e6566').box(x, 45.17, z, w * 0.75, 0.065, d * 0.74);
    });
  }
}

// A continuous ridge needs one length of metal. A shared gable edge
// between two sections is inside the roof and needs no flashing.
function connectedTrim(g) {
  const spans = new Map(), ends = new Map();
  const point = (axis, t, x, y) => axis === 'u' ? [t, y, x] : [x, y, t];
  function span(axis, x, y, start, end, radius) {
    const key = [axis, x, y, radius].join(',');
    if (!spans.has(key)) spans.set(key, { axis, x, y, radius, runs: [] });
    spans.get(key).runs.push([start, end]);
  }
  for (const [axis, start, end, profile] of Object.values(roofs)) {
    for (const [x, y] of profile) span(axis, x, y, start, end, 0.11);
    for (const t of [start, end]) {
      for (let i = 1; i < profile.length; i++) {
        const a = profile[i - 1], b = profile[i];
        const key = [axis, t, ...a, ...b].join(',');
        if (ends.has(key)) ends.delete(key);
        else ends.set(key, [axis, t, a, b]);
      }
    }
  }
  g.set(zinc);
  for (const [axis, t, [a, y], [b, h]] of ends.values()) {
    if (y === h) span(axis === 'u' ? 'v' : 'u', t, y, a, b, 0.085);
    else g.bar(point(axis, t, a, y), point(axis, t, b, h), 0.085);
  }
  for (const { axis, x, y, radius, runs } of spans.values()) {
    const draw = (a, b) => g.bar(point(axis, a, x, y), point(axis, b, x, y), radius);
    runs.sort(([a], [b]) => a - b);
    let [start, end] = runs[0];
    for (const [a, b] of runs.slice(1)) {
      if (a <= end) end = Math.max(end, b);
      else {
        draw(start, end);
        start = a;
        end = b;
      }
    }
    draw(start, end);
  }
}

export function claxtonGeometry() {
  const g = new Geo();
  for (const [name, run] of Object.entries(roofs)) {
    const flat = name === 'terrace' || name === 'well' || name === 'return' || name === 'ledge';
    section(g, run, 22.5, brick, tile, null, flat ? '#979287' : '#aaa7a1');
  }
  connectedTrim(g);
  college(g);
  highWings(g);
  return g;
}

export function claxton(add) {
  const [x, z, yaw] = frame;
  add(claxtonGeometry(), x, 0, z, yaw).name = 'claxton_hall';
}
