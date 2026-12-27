// The industrial row between Broadway and North Gay, including the
// showroom at 517. The two street lines aren't parallel.
import { Geo } from './common.js';
import { claytons, showroomAwning, showroomInterior } from './claytons.js';
import { northGayAnchor } from './roofSites.js';
import sites from './roofTiers.json' with { type: 'json' };

const { frame, bays, west, returnWest, notch, east, plant, housing, copings, setbacks, lightMembrane } = sites.northGay;
const front = z => east[0] + east[1] * z;
const brick = '#894e38', stone = '#c6b99f', steel = '#64615b', pane = '#455253';
const roof = { return: '#cdc9bf', north: '#c2bdb4', middle: '#525555', showroom: '#646464', south: '#656763' };
const floor = 26.2;

// The five light patches recur in the 2021, 2023 and 2025 aerials.
// Subdivide the sloping skin so there is no second coplanar surface.
function southMembrane(g) {
  const [[n, a], [s, b]] = bays.south;
  const stops = [...new Set([n, s, ...lightMembrane.flatMap(p => p.slice(2))])].sort((a, b) => a - b);
  const point = (x, z) => [x, a + (b - a) * (z - n) / (s - n), z];
  for (let i = 1; i < stops.length; i++) {
    const z = stops[i - 1], v = stops[i];
    let left = west;
    const strip = (right, colour) => {
      if (right === left) return;
      g.set(colour, .94, 0, 0, 5).quad(point(left, z), point(left, v),
        point(right ?? front(v), v), point(right ?? front(z), z));
      left = right;
    };
    for (const [x, u, start, end] of lightMembrane) {
      if (z < start || v > end) continue;
      strip(x, roof.south);
      strip(u, '#c7c7bd');
    }
    strip(null, roof.south);
  }
}

// The last stretch of the north return narrows at its west wall.
// Its roof pitches across the bay rather than along the street.
function returnEnd(g) {
  const { north, left, low, pitch } = notch;
  const end = bays.return[0][0];
  const at = (u, v) => [u, low + pitch * (u - left), v];
  const a = at(left, north), b = at(left, end), c = at(front(end), end), d = at(front(north), north);
  const base = ([u, , v]) => [u, floor, v];
  g.set('#57595b', .94, 0, 0, 5).quad(a, b, c, d);
  g.set(brick, .93, 0, 0, 28)
    .quad(base(a), base(b), b, a)
    .quad(base(d), base(a), a, d)
    .quad(base(c), base(d), d, c);
  // The transverse cap closes the change in pitch at the south end.
  g.set('#bfb8aa', .64, .1).bar(c, d, .125);
  const n = north + .47, s = end - .3;
  g.set(steel).box(left + .19, 40.02, (n + s) / 2, .39, .73, s - n);
  g.set(stone).box(left + .19, 40.41, (n + s) / 2, .49, .086, s - n);
  for (let v = north + 1.3; v < end - .4; v += 1.85) {
    const e = front(v);
    g.set('#757576', .78).quad(
      [left, low + .013, v], [left, low + .013, v + .04],
      [e, at(e, v)[1] + .013, v + .04], [e, at(e, v)[1] + .013, v]);
  }
}

// Contiguous skins. Close only the exposed step at a party wall. In
// particular the white bay projects west beyond the narrow north return.
function shell(g) {
  returnEnd(g);
  let last;
  for (const [key, line] of Object.entries(bays)) {
    const left = key === 'return' ? returnWest : west;
    const [north, height] = line[0], [south, high] = line.at(-1);
    const wall = (x, u, z, bottom, top) => {
      if (bottom === top) return;
      g.set(brick, .94, 0, 0, 28).quad([x, bottom, z], [x, top, z], [u, top, z], [u, bottom, z]);
    };
    if (last) {
      if (last.left > left) {
        wall(left, last.left, north, floor, height);
        // Narrow flashing on the exposed lip below the sloping cap.
        g.set(steel).box((left + last.left) / 2, height, north, last.left - left, .13, .22);
      }
      wall(last.left, front(north), north, last.y, height);
    } else wall(left, notch.left, north, floor, height);
    if (key === 'south') wall(left, front(south), south, high, floor);
    last = { y: high, left };
    for (let i = 1; i < line.length; i++) {
      const [z, a] = line[i - 1], [v, b] = line[i];
      const A = [left, a, z], B = [left, b, v], C = [front(v), b, v], D = [front(z), a, z];
      if (key === 'south') southMembrane(g);
      else g.set(roof[key], .94, 0, 0, 5).quad(A, B, C, D);
      g.set(brick, .93, 0, 0, 28).quad([left, floor, z], [left, floor, v], B, A);
      const eastWall = (base, d, c) => g.quad([front(v), base, v], [front(z), base, z], d, c);
      if (key === 'showroom') {
        eastWall(floor, [front(z), 33.84, z], [front(v), 33.84, v]);
        eastWall(36.51, D, C);
      } else eastWall(floor, D, C);
      g.set('#bfb8aa', .64, .1).bar(A, B, .125).bar(C, D, .125);
      if (i < line.length - 1 && a < b && b > line[i + 1][1]) {
        g.set('#827e73', .68, .12).bar(B, C, .069);
      }
      // Subtle standing laps follow the fall, in the plane of each bay.
      for (let x = left + 1.2; x < Math.min(front(z), front(v)) - .3; x += 1.85) {
        g.set(key === 'north' ? '#aca9a2' : '#555453', .78)
          .quad([x, a + .013, z], [x, b + .013, v], [x + .04, b + .013, v], [x + .04, a + .013, z]);
      }
    }
  }
}

// The raised strips run across the roof and miss the pier lines below.
// At the light roof the strip also skews and falls towards North Gay.
// Each section gives west and east v, west and east top, width and foot.
function crossCaps(g) {
  for (const [key, rows] of Object.entries(copings)) {
    for (const [v0, v1, y0, y1, width, foot] of rows) {
      const start = key !== 'return' ? west : v0 < bays.return[0][0] ? notch.left : returnWest;
      const ring = (half, drop, overhang) => {
        const a = start - overhang;
        const p = drop === null ? foot : y0 - drop;
        const q = drop === null ? foot : y1 - drop;
        return [[a, p, v0 - half], [a, p, v0 + half],
          [front(v1 + half) + overhang, q, v1 + half],
          [front(v1 - half) + overhang, q, v1 - half]];
      };
      const d = width / 2;
      let lower = ring(d, null, -.04);
      const course = upper => {
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          g.quad(lower[i], lower[j], upper[j], upper[i]);
        }
        lower = upper;
      };
      g.set(steel, .8).quad(...lower.slice().reverse());
      course(ring(d - .07, .13, -.04));
      g.set('#97938a', .61, .16);
      course(ring(d - .02, .085, .036));
      g.set(stone, .72, .09);
      course(ring(d - .02, 0, .036));
      g.quad(...lower);
    }
  }
}

// Draw the masonry at the face of the piers, with the glazing and its
// mullions recessed into the pockets between them. Positive z faces out.
function opening(g, x, bottom, width, height, cols, rows) {
  const y = bottom + height / 2;
  g.set('#373b39', .7).box(x, y, .044, width, height, .11);
  g.set(pane, .25, .32).box(x, y, .103, width - .12, height - .13, .05);
  g.set('#9c9b8f', .47, .38);
  for (let i = 0; i <= cols; i++) g.box(x - width / 2 + i * width / cols, y, .159, .049, height, .086);
  for (let i = 0; i <= rows; i++) g.box(x, bottom + i * height / rows, .155, width, .044, .08);
  g.set(stone).box(x, bottom - .07, .238, width + .14, .14, .51);
  g.box(x, bottom + height + .11, .208, width + .22, .202, .44);
}

function showroom(g, w) {
  const base = 33.84;
  for (const x of [-w / 2 + .29, -2.82, 2.82, w / 2 - .29]) {
    g.set('#272427', .91, 0, 0, 28).box(x, 34.38, .195, .58, 4.86, .49);
    g.set('#343033').box(x, 33.01, .245, .64, 1.57, .54);
  }
  for (const x of [-5.59, 0]) g.set('#29282a', .92, 0, 0, 28).box(x, 33.22, .14, 5.05, 1.77, .39);
  showroomInterior(g, base);
  g.set(stone).box(5.59, base - .12, .42, 5.08, .22, .89);
  // Narrow ribs carry the cutouts. Both slopes are visible from the street.
  g.set('#d7cfb7', .78, .05, .19).box(0, 38.48, .201, w - .14, 3.85, .475);
  const ribs = Math.round((w - .14) / .041);
  for (let i = 1; i < ribs; i++) {
    const x = (w - .14) * (i / ribs - .5);
    g.set('#cec6b1', .75, .08, .13)
      .quad([x - .014, 37.2, .437], [x, 37.2, .443], [x, 40.39, .443], [x - .014, 40.39, .437])
      .quad([x, 37.2, .443], [x + .014, 37.2, .437], [x + .014, 40.39, .437], [x, 40.39, .443]);
  }
  g.set('#b6afa0', .53, .25).box(0, 40.425, .211, w, .107, .59);
  for (const x of [-5.6, 0, 5.6]) {
    g.set(steel).box(x, 40.49, .56, .087, .094, .87).box(x, 40.39, .98, .55, .191, .26);
    g.set('#fcebbe', .65, 0, .54).box(x, 40.29, .98, .46, .042, .21);
  }
  claytons(g);
  const a = w - .26;
  showroomAwning(g, a);
  for (const x of [-a / 2 + .065, -2.82, 2.82, a / 2 - .065]) {
    g.set(steel).bar([x, 36.58, .29], [x, 36.62, 1.6], .043).bar([x, 37.21, .4], [x, 36.62, 1.6], .043);
  }
}

// The rear street drops a storey below the showroom. Window divisions
// and the service openings are estimates, not a measured interior plan.
function street(g, key, w, rear) {
  const line = bays[key];
  const high = Math.min(line[0][1], line.at(-1)[1]);
  const grade = (rear
    ? { north: 32.36, middle: 31.51, showroom: 30.73, south: 29.88 }
    : { return: 34.95, north: 34.52, middle: 34.05, south: 32.94 })[key];
  const count = key === 'return' ? 6 : 3, pitch = w / count;
  const light = key === 'north' || key === 'south';
  const color = light && !rear ? '#ad9273' : key === 'showroom' ? '#82503b' : brick;
  const top = high - .38;
  for (let i = 0; i <= count; i++) {
    const x = i * pitch - w / 2;
    // Each end owns half the pier on the adjoining party line.
    const edge = i === 0 || i === count;
    const p = x + (i === 0 ? .145 : i === count ? -.145 : 0);
    g.set(color, .92, 0, 0, 28).box(p, (top + floor) / 2, .16, edge ? .288 : .52, top - floor, .46);
    g.set(stone).box(p, top - .12, .208, edge ? .29 : .64, .26, .55);
    if (i === count) continue;
    const center = x + pitch / 2;
    const base = rear || key === 'south' ? high - 3.98 : grade;
    opening(g, center, base + .53, pitch - .99, high - base - 1.38, rear ? 5 : 3, rear ? 3 : 2);
    if (base > grade + 2.8) {
      const head = base - .29;
      g.set(stone).box(center, base, .114, pitch, .22, .34);
      if (rear && i === 1) {
        const w = pitch - 1.07;
        g.set('#555852', .7, .18, 0, 17).box(center, (head + grade) / 2, .091, w, head - grade, .16);
        g.set(steel).box(center, head, .17, w + .26, .23, .39);
        g.set('#999284').box(center, grade - .6, .14, w, 1.2, .47);
        for (const sign of [-1, 1]) g.box(center + sign * w / 2, (head + grade) / 2, .16, .13, head - grade, .38);
      } else opening(g, center, grade + .67, pitch - 1.02, head - grade - .9, 4, 3);
    }
  }
  for (const x of [-w / 2 + .39, w / 2 - .39]) {
    g.set('#827d72', .57, .3).cyl(x, (grade + top) / 2 - .29, .33, .072, top - grade + 1.13, 8);
    g.bar([x, top + .25, .33], [x, high, -.24], .072, 8);
  }
}

function elevations(g) {
  for (const [key, line] of Object.entries(bays)) {
    const start = key === 'return' ? notch.north : line[0][0];
    const end = line.at(-1)[0], mid = (start + end) / 2;
    const w = Math.hypot(front(end) - front(start), end - start);
    g.push(front(mid), 0, mid, 0, Math.atan2(1, -east[1]));
    if (key === 'showroom') showroom(g, w);
    else street(g, key, w, false);
    g.pop();
    // The return stops well short of Broadway.
    if (key === 'return') continue;
    g.push(west, 0, mid, 0, -Math.PI / 2);
    street(g, key, end - start, true);
    g.pop();
  }
}

// Short lower roofs on the alley side. The wider one sits on the
// adjoining building. The other projects over a recessed service bay.
function alley(g) {
  const edge = bays.south.at(-1)[0];
  for (const [i, [w, e, end, y, base]] of setbacks.entries()) {
    const x = (w + e) / 2, z = (edge + end) / 2, width = e - w, d = end - edge;
    if (i === 1) {
      g.set(brick, .94, 0, 0, 28).box(x + .41, (base + floor) / 2, z - .4, width - 1.16, base - floor, d - .76);
      g.set(steel).box(x, base - .1, z, width, .21, d);
      for (const side of [w + .24, e - .24]) {
        g.set(stone).box(side, (base + floor) / 2, end - .22, .33, base - floor, .36);
      }
    }
    g.set(brick, .9, 0, 0, 28).box(x, (base + y) / 2 - .1, z, width, y - base - .1, d);
    g.set('#8c908c', .89, .06, 0, 5).box(x, y - .093, z, width + .13, .186, d + .09);
    for (const p of [w, e]) g.set(stone).box(p, y + .061, z, .16, .15, d);
    g.set(steel).box(x, y - .14, end + .1, width + .14, .158, .17);
    for (const p of [w + .23, e - .23])
      g.cyl(p, (y + base) / 2, end + .135, .064, y - base, 8);
  }
}

// The large housing rises to a ridge across its full width. Keep it
// in the equipment layer and retain the curb when that layer is hidden.
function pitchedHousing(g) {
  const { bounds: [w, e], profile } = housing;
  const [north, ridge, south] = profile;
  const base = 40.38;
  const x = (w + e) / 2, z = (north[0] + south[0]) / 2;
  const width = e - w, depth = south[0] - north[0];
  g.set('#655f56', .64, .15).box(x, base - .16, z, width + .18, .39, depth + .18);
  g.roofUnit(() => {
    const at = (u, [v, y]) => [u, y, v];
    const end = (u, v) => [u, base, v];
    const [a, b, c] = profile.map(p => at(w, p));
    const [d, f, h] = profile.map(p => at(e, p));
    g.set('#abaea8', .68, .18)
      .quad(end(w, north[0]), end(w, south[0]), c, a).tri(a, c, b)
      .quad(end(e, south[0]), end(e, north[0]), d, h).tri(h, d, f)
      .quad(end(e, north[0]), end(w, north[0]), a, d)
      .quad(end(w, south[0]), end(e, south[0]), h, c);
    g.set('#777d7b', .48, .25).quad(a, b, f, d).quad(b, c, h, f);
    g.set('#c1c1b9', .55, .23).bar(b, f, .074);
    for (const u of [w, x, e]) {
      g.bar(at(u, north), at(u, ridge), .052).bar(at(u, ridge), at(u, south), .052);
    }
  });
}

function vents(g) {
  for (const [x, z, w, d, y] of plant) {
    const line = Object.values(bays).find(p => p[0][0] <= z && z <= p.at(-1)[0]);
    const i = line.findIndex(([v]) => v > z);
    const [a, low] = line[i - 1], [b, high] = line[i];
    const base = low + (z - a) * (high - low) / (b - a);
    const depth = y - base;
    // The low caps along the ridges are distinguishable from the taller
    // housings. Flashing belongs to the roof in both export variants.
    g.set('#655f56', .64, .15).box(x, base - .056, z, w + .16, .37, d + .16);
    if (depth < .7) {
      g.set('#aba99d', .53, .27).box(x, base + depth / 2, z, w, depth - .058, d);
      g.set('#d6d6c9').box(x, y - .042, z, w + .073, .084, d + .073);
      g.set('#7d8883', .33, .31).box(x, y + .012, z, w - .21, .036, d - .19);
      for (let j = 1; j < 3; j++) g.set(stone).box(x - w / 2 + j * w / 3, y + .039, z, .049, .04, d);
      continue;
    }
    g.roofUnit(() => {
      g.set('#bcbbb0', .65, .18).box(x, (base + y) / 2 - .045, z, w, depth - .09, d);
      g.set('#dee0d4').box(x, y - .14, z, w + .053, .126, d + .053);
      for (const sign of [-1, 1]) {
        g.set('#414543', .77, .12, 0, 17).box(x, (base + y) / 2, z + sign * d / 2, w - .39, depth - .53, .059);
      }
      const n = w > 3 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const t = x + w * ((j + .5) / n - .5), r = Math.min(w / n, d) * .31;
        g.set(steel).cyl(t, y - .071, z, r, .142, 16);
        g.set('#383f40').cyl(t, y - .027, z, r - .069, .072, 16);
        for (let k = 0; k < 3; k++) g.set('#aaa89f').box(t, y + .02, z, r * 1.92, .031, .034, 0, k * Math.PI / 3);
      }
    });
  }
}

export function northGayGeometry() {
  const g = new Geo();
  shell(g);
  crossCaps(g);
  elevations(g);
  alley(g);
  vents(g);
  pitchedHousing(g);
  return g;
}

export function northGayRow(add) {
  const [x, z, yaw] = frame;
  const m = add(northGayGeometry(), x, 0, z, yaw);
  m.name = 'north_gay_517_and_adjoining_roofs';
  // The bounds center is north of the map. Keep the whole row with 517.
  m.userData.exportAnchor = northGayAnchor;
}
