// Park-side exhibition roofs, services and sun collectors. The Henley
// frontage and glass spine remain in convention.js. Dimensions in metres.
import { Geo } from './common.js';
import { conventionAnchor, porticoColumns } from './roofSites.js';
import sites from './roofTiers.json' with { type: 'json' };

const { frame, base, rooms, coping, screen, screenWidth, cooler, skylight, panels, plant, dome, wing, fall, porches } = sites.convention;
const stoneColor = '#cec4af', cast = '#baa796', cap = '#e3dcca', flashing = '#867e71', zinc = '#b3b8b2', steel = '#717774';

// A precast wall, coping and counterflashing. Its outer face is at
// positive z in the wall frame. Returns meet at the edges of the panels.
function parapet(g, x, z, u, v, thickness, top) {
  const length = Math.hypot(u - x, v - z), h = top - base;
  g.push((x + u) / 2, 0, (z + v) / 2, 0, -Math.atan2(v - z, u - x));
  g.set(cast, .91, 0, 0, 15).box(0, base + h / 2 - .12, 0, length, h - .09, thickness);
  g.set(flashing, .7, .16).box(0, top - .256, 0, length, .18, thickness + .054);
  g.set(cap, .67, .09).box(0, top - .073, 0, length + .032, .146, thickness + .17);
  const count = Math.round(length / 3.05);
  for (let i = 1; i < count; i++) {
    g.set('#8d8072').box(length * (i / count - .5), base + h / 2 - .15, thickness / 2, .035, h - .28, .032);
  }
  g.pop();
}

// Roof sections end at the *inside* faces of the parapets. There is
// neither a through wall nor a strip of coping across the north bay.
function hall(g, key) {
  const [axis, start, end, line] = rooms[key];
  const [w, e, n, s, top] = coping[key];
  const [a, y0] = line[0], [b] = line.at(-1);
  const [left, right, front, back] = axis === 'u' ? [start, end, a, b] : [a, b, start, end];
  const point = ([x, y], z) => axis === 'u' ? [z, y, x] : [x, y, z];
  for (let i = 1; i < line.length; i++) {
    const A = point(line[i - 1], start), B = point(line[i], start);
    const C = point(line[i], end), D = point(line[i - 1], end);
    g.set(key === 'south' ? '#90766a' : '#806b60', .96, 0, 0, 5);
    if (axis === 'u') g.quad(A, B, C, D);
    else g.quad(A, D, C, B);
  }
  parapet(g, e, (front + n) / 2, w, (front + n) / 2, front - n, top);
  parapet(g, w, (back + s) / 2, e, (back + s) / 2, s - back, top);
  if (key !== 'bay') parapet(g, (e + right) / 2, back, (e + right) / 2, front, e - right, top);
  const west = (w + left) / 2;
  if (key === 'north') {
    const [, , p, q] = coping.bay, height = rooms.bay[3][1][1];
    parapet(g, west, front, west, p, left - w, top);
    parapet(g, west, q, west, back, left - w, top);
    g.set(flashing).box(left, (height + y0) / 2, (p + q) / 2, .093, height - y0, q - p);
  } else if (key === 'east') {
    // The low east membrane has three high sides and an open drainage edge.
    g.set(cast, .91, 0, 0, 15).box(left, (y0 + base) / 2, (front + back) / 2, .14, y0 - base, back - front);
    g.set(flashing).box(left, y0, (front + back) / 2, .24, .1, back - front);
  } else parapet(g, west, front, west, back, left - w, top);

  if (key !== 'south') return;
  // Shoulder below the high cap and the three narrow east-facing returns.
  const shoulder = top - 1.37;
  for (const x of [w - .16, e + .24]) {
    g.set(cast, .92, 0, 0, 15).box(x, (shoulder + base) / 2, (n + s) / 2, x < w ? .34 : .52, shoulder - base, s - n);
    g.set(stoneColor).box(x, shoulder, (n + s) / 2, x < w ? .4 : .6, .1, s - n);
  }
  for (const z of [n - .24, s + .24]) {
    g.set(cast, .92, 0, 0, 15).box((w + e) / 2, (shoulder + base) / 2, z, e - w + 1.01, shoulder - base, .52);
    g.set(stoneColor).box((w + e) / 2, shoulder, z, e - w + 1.1, .1, .6);
  }
  for (const z of [87.96, 97.34, 106.65]) {
    g.set('#817870', .74, .08).box(-2.41, 33.16, z, 9.52, 2.92, 5.59);
    for (let i = 0; i < 4; i++) {
      const v = z + (i - 1.5) * 1.34;
      g.set(zinc, .65, .25).box(-2.41, 34.73, v, 9.59, .34, 1.13);
    }
    g.set('#4e5656', .69, .19, 0, 17).box(2.41, 33.21, z, .16, 2.36, 5.18);
  }
}

function lantern(g) {
  const [w, e, n, s, ridge] = skylight, mid = (w + e) / 2, foot = 32.1;
  g.set(flashing).box(mid, (base + foot) / 2, (n + s) / 2, e - w, foot - base, s - n);
  const b = [w, foot, n], c = [mid, ridge, n], d = [e, foot, n];
  const end = ([x, y]) => [x, y, s];
  g.set('#657f82', .18, .32).quad(b, end(b), end(c), c).quad(c, end(c), end(d), d);
  g.tri(b, c, d).tri(end(d), end(c), end(b));
  for (let i = 0; i <= 21; i++) {
    const z = n + (s - n) * i / 21;
    g.set(cap, .4, .44).bar([w, foot, z], [mid, ridge, z], .087).bar([mid, ridge, z], [e, foot, z], .087);
  }
  for (const p of [b, c, d]) g.bar(p, end(p), .082);
}

function fan(g, x, z, top, r) {
  const at = top - .18 * r;
  g.set(zinc, .55, .21).cyl(x, at, z, r, .33 * r, 24, 1, 0, 0, 0, true);
  g.set('#343939').cyl(x, at, z, r * .98, .07 * r, 24);
  g.set('#b6b6ab', .55, .23).cyl(x, top - .083 * r, z, .18 * r, .14 * r, 12);
  for (let j = 0; j < 6; j++) {
    g.push(x, top - r * .077, z, 0, Math.PI * j / 3);
    g.set('#939795', .48, .32).box(.57 * r, 0, 0, .74 * r, .035 * r, .204 * r, .25);
    g.set('#bdbfb9').box(.56 * r, .071 * r, 0, .91 * r, .03 * r, .041 * r);
    g.pop();
  }
  g.set(cap).tor(x, top, z, .985 * r, .043 * r, 5, 24);
}

function well(g) {
  const [w, e, n, s, h] = screen;
  // Three sides only. Leave the service floor visible around the plant.
  const t = screenWidth;
  parapet(g, w + t / 2, n, w + t / 2, s, t, h);
  parapet(g, e, n + t / 2, w + t, n + t / 2, t, h);
  parapet(g, w + t, s - t / 2, e, s - t / 2, t, h);
  for (const x of [w + 1, e - 1.25]) {
    g.set(steel).box(x, base + .76, (n + s) / 2, .24, 1.55, s - n - .72);
    for (let i = 0; i < 3; i++) g.set(zinc).cyl(x, base + 2.26, n + 2 + i * 5.3, .13, 2.84, 8);
  }
  const [a, b, z, v, top] = cooler;
  const x = (a + b) / 2, mid = (z + v) / 2, width = b - a, length = v - z;
  g.set('#777a77').box(x, base + .85, mid, width + .62, 1.7, length + .62);
  g.roofUnit(() => {
    g.set('#b9b8ad', .64, .12).box(x, (base + top) / 2 + .48, mid, width, top - base - 2.3, length);
    for (const dir of [-1, 1]) {
      g.set('#515856', .76, .18, 0, 17).box(x, top - 2.36, mid + dir * length / 2, width - .4, 2.9, .14);
      g.set(zinc).box(x, top - .6, mid + dir * length / 2, width + .17, .31, .21);
      fan(g, x + dir * width / 4, mid, top, 1.96);
    }
    // Short service platforms flank the north end. Leave the gaps
    // around the rest of the cooler open down to the podium.
    for (const [p, first, last] of [[a - .48, 94.2, 98.7], [b + .48, 95, 97.5]]) {
      g.set(zinc).box(p, 37.29, (first + last) / 2, 1.02, .19, last - first);
      const rail = p + (p < a ? -.4 : .4);
      for (const k of [first, (first + last) / 2, last]) {
        g.set(steel).cyl(rail, 37.8, k, .04, 1.03, 7);
        g.bar([p < a ? a : b, 36.4, k], [rail, 37.28, k], .056);
      }
      for (const y of [37.85, 38.3]) g.bar([rail, y, first], [rail, y, last], .039);
    }
    for (const [p, y] of [[93.54, 33.4], [104.35, 34.84]]) {
      g.set(zinc).bar([a + .4, y, p], [b - .28, y, p], .15, 10);
      for (const end of [a + .4, b - .28])
        g.bar([end, y, p], [end, y, mid], .15, 10);
    }
    for (let j = 0; j < 5; j++) {
      const p = a + j * width / 4;
      g.set(zinc).box(p, top - 2.46, mid, .126, 3.48, length + .22);
    }
  });
}

// The banks are grouped by visible rows. The module breaks and tilt
// approximate the pattern in the orthophoto, not an electrical schedule.
function collectors(g) {
  // At the park edge the short rows step around the three fans.
  // Each pair gives the first bay and the number of bays in the row.
  const step = 1.54;
  sites.convention.westRows.forEach(([start, count], i) => {
    const x = -99.34 + start * step, z = 28.45 + i * 1.74, w = step * count;
    g.set(steel, .5, .28)
      .box(x + w/2, base + .135, z + .47, w - .14, .27, .075)
      .box(x + w/2, base + .25, z - .47, w - .14, .5, .075);
    g.push(x + w/2, base + .425, z, .23);
    g.set('#c3c6c2', .45, .38).box(0, 0, 0, w - .04, .08, 1.26);
    for (let j = 0; j < count; j++) {
      const u = step * (j - (count - 1)/2);
      g.set((i+j)%3 ? '#788996' : '#8192a1', .24, .35);
      g.quad([u-.72,.042,-.59],[u-.72,.042,.59],[u+.72,.042,.59],[u+.72,.042,-.59]);
    }
    g.pop();
  });
  for (const [x, z, nx, nz] of panels) {
    const width = 1.92 * nx;
    for (let row = 0; row < nz; row++) {
      const y = base + .49, v = z + 2 * row + 1;
      g.set(steel, .5, .28).box(x + width / 2, base + .15, v + .65, width - .16, .32, .089)
        .box(x + width / 2, base + .3, v - .65, width - .16, .6, .089);
      g.push(x + width / 2, y, v, .184);
      g.set('#adb1ac', .45, .38).box(0, 0, 0, width - .05, .083, 1.89);
      for (let i = 0; i < nx; i++) {
        const u = 1.92 * (i - (nx - 1) / 2);
        g.set((i + row) % 3 === 0 ? '#496473' : '#435c6b', .24, .35);
        for (const sign of [-1, 1]) {
          const a = u + sign * .47;
          g.quad([a - .445, .059, -.9], [a - .445, .059, .9], [a + .445, .059, .9], [a + .445, .059, -.9]);
        }
      }
      g.pop();
    }
  }
}

function services(g) {
  // Two low covers north of the skylight. A narrow cabinet and darker
  // duct occupy the former transverse pair south of the high hall.
  const [west, east, cabinet, duct] = sites.convention.westFittings;
  function cover([x, z, w, d, top], color) {
    const h = top - base - .11;
    g.set(steel).box(x, base + h/2, z, w - .11, h, d - .11);
    g.set(color, .52, .18).box(x, top - .055, z, w, .11, d);
  }
  cover(west, cap);
  cover(east, cap);
  g.set(steel).cyl(west[0]+.18, 32.78, west[1], .38, .46, 12);
  g.roofUnit(() => {
    cover(cabinet, '#d7d7cc');
    cover(duct, steel);
  });
  for (const [x, z, w, d, top, foot] of plant) {
    const h = top - foot;
    g.set(flashing, .74, .15).box(x, foot + .085, z, w + .21, .48, d + .21);
    g.roofUnit(() => {
      g.set('#aead9f', .59, .18).box(x, (foot + top) / 2, z, w, h - .48, d);
      const lid = foot > 37 && x === -63.9;
      const depth = lid ? .335 : .13;
      g.set('#d7d7cc', .57, .19).box(x, top - .335 + depth/2, z, w + .07, depth, d + .07);
      for (const sign of [-1, 1]) {
        g.set('#545c59', .77, .1, 0, 17).box(x, (top + foot) / 2, z + sign * d / 2, w - .36, h - .84, .084);
      }
      // The upper hall has a plain light lid in both aerials.
      if (lid) return;
      const pair = d > 4 && w > 4;
      if (pair) {
        for (const a of [-1, 1]) for (const b of [-1, 1]) fan(g, x + a * w / 4, z + b * d / 4, top, .69);
      } else if (w > d * 1.8) {
        for (const sign of [-1, 1]) fan(g, x + sign * w * .22, z, top, .62);
      } else fan(g, x, z, top, .56);
    });
  }
}

// Retain the jogs around the glazed park frontage. The main shell
// supplies the membrane itself. Give it a narrow raised edge only.
function perimeter(g, ring) {
  const [x, z, yaw] = frame, c = Math.cos(yaw), s = Math.sin(yaw);
  const pt = i => {
    const u = ring[i] / 10 - x, v = ring[i + 1] / 10 - z;
    return [c * u - s * v, s * u + c * v];
  };
  for (let i = 0; i < ring.length; i += 2) {
    const [a, b] = pt(i), [u, v] = pt((i + 2) % ring.length);
    if (Math.min(b, v) < 3 || Math.max(a, u) > -8) continue;
    const length = Math.hypot(u - a, v - b);
    if (length < .12) continue;
    g.push((a + u) / 2, base, (b + v) / 2, 0, -Math.atan2(v - b, u - a));
    g.set('#aca599', .83, 0, 0, 15).box(0, .19, 0, length + .05, .54, .29);
    g.set('#c6beb0', .62, .21).box(0, .49, 0, length + .13, .1, .41);
    g.pop();
  }
}

export function conventionRoofGeometry(ring) {
  const g = new Geo();
  for (const key of Object.keys(rooms)) hall(g, key);
  lantern(g);
  collectors(g);
  well(g);
  services(g);
  perimeter(g, ring);
  pavilion(g);
  portico(g);
  return g;
}

export function conventionRoofs(W, add) {
  const [x, z, yaw] = frame;
  const podium = W.city.parts.find(p => p[4] === sites.convention.seed && p[2] === 10 * base);
  const m = add(conventionRoofGeometry(podium[0][0]), x, 0, z, yaw);
  m.name = 'knoxville_convention_center_roofs';
  m.userData.exportAnchor = conventionAnchor;
  add(conventionDomeGeometry(), x, 0, z, yaw).name = 'convention_center_dome';
}

// The high roof stops above a lower pavilion with a clipped southwest
// corner. Its membrane drops 43 cm toward Cumberland Avenue.
function pavilion(g) {
  const start = wing[0][1], end = wing[4][1];
  const roof = ([x, z]) => [x, fall[0] + (fall[1] - fall[0]) * (z - start) / (end - start), z];
  const foot = 16.4;
  for (let i = 0; i < wing.length; i++) {
    const a = wing[i], b = wing[(i + 1) % wing.length];
    const [x, z] = a, [u, v] = b, len = Math.hypot(u - x, v - z);
    g.set('#8e604a', .91, 0, 0, 16)
      .quad([x, foot, z], roof(a), roof(b), [u, foot, v]);
    if (!i) continue;
    g.push((x + u) / 2, 0, (z + v) / 2, 0, Math.atan2(v - z, x - u));
    const height = 29.22;
    g.set('#af927c', .85, 0, 0, 15).box(0, height - .36, 0, len + .04, .72, .24);
    g.set(cap).box(0, height, 0, len + .18, .14, .43);
    g.set('#b3a691').box(0, 18.12, .05, len, 1.9, .23);
    if (len > 8) {
      const n = Math.round(len / 3.45);
      for (let j = 0; j < n; j++) {
        const mid = len * ((j + .5) / n - .5);
        g.set('#718486', .16, .35).box(mid, 24.65, .026, len / n - .18, 4.26, .082);
        g.set(zinc).box(mid, 24.43, .099, len / n - .15, .068, .14);
        g.box(mid, 24.65, .104, .066, 4.25, .15);
        if (i === wing.length - 1) {
          g.set('#42545a', .26, .23).box(mid, 20.34, .055, len / n - .19, 3.78, .08);
          g.set(zinc).box(mid, 20.35, .112, .07, 3.78, .13);
          g.box(mid, 20.93, .13, len / n - .12, .1, .16);
        }
      }
    }
    g.pop();
  }
  g.set('#71787d', .89, 0, 0, 5);
  // Keep the last triangle inside the clipped return.
  for (const [a, b, c] of [[0, 2, 1], [0, 3, 2], [0, 5, 3], [0, 6, 5], [3, 5, 4]]) {
    g.tri(roof(wing[a]), roof(wing[b]), roof(wing[c]));
  }
}

// Low glazed approach and taller shelter over the last drive bay.
// Neither gets a full-height wall under its eaves.
function portico(g) {
  for (const [i, [x, u, z, v, top]] of porches.entries()) {
    const mid = (x + u) / 2, length = v - z, w = u - x;
    const n = i ? 4 : 6;
    g.set(i ? '#868b88' : '#809b9c', i ? .77 : .27, .21).box(mid, top - .17, (z + v) / 2, w, .34, length);
    for (const p of [x, u]) {
      g.set(zinc).box(p, top - .11, (z + v) / 2, .22, .52, length);
      g.set(steel).box(p, top - .37, (z + v) / 2, .3, .1, length);
    }
    for (let j = 0; j <= n; j++) {
      const t = z + length * j / n;
      g.set(stoneColor).box(mid, top - .035, t, w, .28, .21);
      if (!i) {
        g.set(zinc).bar([x, top + .03, t], [u, top + .03, t], .079);
        if (j < n) g.bar([x, top + .027, t], [u, top + .027, t + length / n], .062);
      }
    }
  }
  porticoColumns((p, k, top) => {
    g.set(stoneColor).box(p, (top + 17) / 2, k, .47, top - 17.42, .49);
    g.set(cast).box(p, 18.55, k, .64, .73, .64);
    g.set(zinc).box(p, top - .4, k, .78, .24, .76);
  });
}

export function conventionDomeGeometry() {
  const [x, z, r, top, radius, cy] = dome;
  const g = new Geo();
  g.push(x, 0, z);
  // Set the octagonal base below a spherical cap. The cap and ribs use
  // the same fitted radius, including where they meet the spring line.
  const drum = (y, h, R) => g.cyl(0, y, 0, R, h, 8, 1, 0, Math.PI / 8);
  g.set('#a9957b', .89, 0, 0, 15);
  drum((top + 21) / 2, top - 21.16, r);
  g.set('#636765');
  drum(top - .25, .17, r + .06);
  g.set(cap, .76);
  drum(top - .09, .18, r + .13);
  const count = 48, rows = 12, spring = Math.asin((top - cy) / radius);
  const point = (i, j) => {
    const t = spring + i / rows * (Math.PI / 2 - spring), a = j * 2 * Math.PI / count;
    return [radius * Math.cos(t) * Math.cos(a), cy + radius * Math.sin(t), radius * Math.cos(t) * Math.sin(a)];
  };
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < rows; i++) {
      const a = point(i, j), b = point(i, j + 1), c = point(i + 1, j);
      g.set('#949e9c', .44, .52, 0, 5);
      if (i === rows - 1) g.tri(b, a, c);
      else g.quad(b, a, c, point(i + 1, j + 1));
      if (j % 4 === 0 && i < rows - 1) g.set('#727872', .53, .44).bar(a, c, .052);
    }
  }
  g.set('#697373', .58, .37).tor(0, top, 0, Math.sqrt(radius ** 2 - (top - cy) ** 2), .093, 6, count);
  g.cyl(0, cy + radius - .048, 0, .79, .19, 20);
  g.set('#b8c2bf', .42, .37).cyl(0, cy + radius + .037, 0, .64, .105, 20);
  return g.pop();
}
