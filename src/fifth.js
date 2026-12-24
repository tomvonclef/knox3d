// West 5th Avenue over the rail corridor. Coordinates follow the
// October 2025 aerial, in metres on the city grid.
export function fifthPaint(bar) {
  const path = (points, width = .145, yellow = false) => {
    for (let i = 1; i < points.length; i++) bar(...points[i - 1], ...points[i], width, null, yellow ? 5 : 1);
  };
  // White chevrons at the service road, facing the painted median
  // across the carriageway. Neither is a pedestrian crossing.
  path([[-688.9, -928.6], [-674.6, -928.65]]);
  path([[-688.5, -926.8], [-676.23, -926.3]]);
  for (let j = 0; j < 5; j++) {
    const x = -675.06 - j * 2.75;
    path([[x, -928.6], [x - 1.38, -926.28 - j * .121]], .29);
  }
  path([[-688.9, -929.92], [-679.1, -929.96], [-674.28, -930.26]]);
  // Two white lines curve toward the north gutter. Only the inner
  // line reaches the bridge.
  path([[-686.8, -942.47], [-674.5, -942.04], [-665.7, -942.48], [-658.57, -943.7], [-651.3, -945.52]]);
  path([[-686.8, -940.68], [-676.9, -940.32], [-670.17, -940.42], [-663.4, -941.05],
    [-656.6, -942.28], [-650.1, -944.05], [-644.74, -946.54]]);
  path([[-647.4, -935.74], [-642.26, -938.06]]);
  path([[-716.1, -939.35], [-705.1, -938.03], [-693.56, -936.55], [-681.5, -935.93],
    [-674.7, -935.91], [-666.54, -936.56], [-658.72, -937.91], [-650.28, -940.15], [-643.54, -942.41]], .155, true);
  path([[-716.1, -938.96], [-705.5, -935.57], [-693.48, -934.03], [-684.03, -934.16],
    [-674.7, -935.57], [-666.54, -936.22], [-658.72, -937.57], [-650.28, -939.81], [-643.46, -942.12]], .155, true);
  for (let j = 0; j < 12; j++) {
    const x = -710 + j * 2.65;
    const a = x < -693.56 ? -936.55 + (x + 693.56) * .128 : -936.55 + (x + 693.56) * .045;
    const b = a + Math.min(2.37, .29 * (x + 716), .18 * (-676 - x));
    path([[x, a], [x + .8 * (b - a), b]], .204, true);
  }
}

// Follow the rounded tip and both visible kerbs. The grass and walk
// rise toward Van Street. Sample terrain along the long south edge.
export function fifthIsland(g, W) {
  const path = [[-638.15, -939.76], [-643.9, -937.02], [-647.33, -935.64],
    [-648.2, -935.12], [-648.46, -934.54], [-648.42, -933.93],
    [-648.1, -933.38], [-647.42, -932.97], [-646.71, -932.9],
    [-638.54, -932.12], [-628.24, -931.01], [-618.7, -929.93], [-609.6, -929.02]];
  let previous;
  for (let i = 0; i < path.length; i++) {
    const [x, z] = path[i], [a, b] = path[Math.max(i - 1, 0)], [u, v] = path[Math.min(i + 1, path.length - 1)];
    const l = Math.hypot(u - a, v - b);
    const pt = (o, h) => {
      const X = x + o * (v - b) / l, Z = z - o * (u - a) / l;
      return [X, W.groundAt(X, Z) + h, Z];
    };
    const row = [pt(0, -.11), pt(0, .139), pt(.186, .151), pt(.204, .121), pt(1.68, .126), pt(1.68, -.09)];
    if (previous) for (let k = 1; k < row.length; k++) {
      g.set(k === 4 ? '#c3bca8' : '#a69d8c', .91, 0, 0, 15)
        .quad(previous[k - 1], previous[k], row[k], row[k - 1]);
    }
    previous = row;
  }
}

// Surveyed crown height at each mapped deck station, east to west.
// Crossfall fitted separately from the two raised sidewalks.
const crown = [29.675, 29.863, 30.055, 30.203, 30.316, 30.38, 30.4, 30.381, 30.357,
  30.256, 30.125, 29.939, 29.743, 29.474, 29.193, 28.885, 28.607, 28.308, 28.025,
  27.727, 27.447, 27.161, 26.903, 26.609, 26.385, 26.238, 26.116];
const edge = 8.16, kerb = 6.06, rail = 7.88;
export function fifthProfile(src) {
  const d = src[0], rows = [];
  if (d.length !== crown.length * 3 || d[0] !== -5072) throw Error('Refit West 5th Avenue to the new deck stations');
  let s = 0;
  for (let i = 0; i < crown.length; i++) {
    const j = 3 * i, x = d[j] / 10, z = d[j + 1] / 10;
    if (j) s += Math.hypot(x - d[j - 3] / 10, z - d[j - 2] / 10);
    const prev = Math.max(j - 3, 0), next = Math.min(j + 3, d.length - 3);
    const dx = d[next] - d[prev], dz = d[next + 1] - d[prev + 1], len = Math.hypot(dx, dz);
    const offset = (.85 + .002 * s) * Math.min(1, Math.max(0, (157.8 - s) / 14));
    const point = (u, h = 0) => [x - dz / len * (u + offset), crown[i] + h, z + dx / len * (u + offset)];
    rows.push({ s, point });
  }
  return rows;
}

export function fifthWalk(W) {
  const src = W.city.decks.find(d => d[3] === 'West 5th Avenue');
  const decks = [], rails = [];
  if (!src) return [decks, rails];
  const rows = fifthProfile(src);
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1].point, b = rows[i].point;
    decks.push([...a(0, -.04), ...b(0, -.04), 2 * kerb]);
    for (const side of [-1, 1]) {
      const u = side * (kerb + edge) / 2;
      decks.push([...a(u, .075), ...b(u, .075), edge - kerb]);
      if (rows[i].s > 140) continue;
      const p = a(side * rail), q = b(side * rail);
      rails.push([p[0], p[2], q[0], q[2], Math.min(p[1], q[1]), 1.24 + Math.abs(p[1] - q[1])]);
    }
  }
  return [decks, rails];
}

export function fifthDeck(src, g, top) {
  const rows = fifthProfile(src);
  for (let i = 1; i < rows.length; i++) {
    const { point: a, s } = rows[i - 1], { point: b, s: end } = rows[i];
    for (const side of [-1, 1]) {
      const u = side * kerb, v = side * edge, r = side * rail;
      const strip = (l, lo, k, hi) => g.quad(a(l, lo), a(k, hi), b(k, hi), b(l, lo));
      const pavement = (l, lo, k, hi) => {
        const A = [a(l, lo), l, s], B = [a(k, hi), k, s], C = [b(k, hi), k, end], D = [b(l, lo), l, end];
        if (side > 0) top(A, B, C, A, C, D);
        else top(A, C, B, A, D, C);
      };
      pavement(0, 0, u, -.014 * kerb);
      pavement(u, .067, v, .093);
      g.set('#bdb5a5', .9, 0, 0, 5);
      strip(u, -.014 * kerb, u, .067);
      strip(v, .093, v, -1.5);
      if (end > 140) continue;
      // Concrete parapets along both edges, with a projecting cap.
      const inside = r - side * .226;
      strip(inside, .07, inside, 1.09);
      strip(inside, 1.09, v, 1.09);
      strip(v, .093, v, 1.09);
      strip(inside - side * .045, 1.09, inside - side * .045, 1.212);
      strip(inside - side * .045, 1.212, v, 1.212);
      strip(v, 1.212, v, 1.09);
      if (i === 1 || rows[i + 1].s > 140) {
        const p = i === 1 ? a : b;
        g.quad(p(inside, .07), p(v, .07), p(v, 1.212), p(inside, 1.212));
      }
    }
    g.set('#726d62', .96).quad(a(-edge, -1.5), a(edge, -1.5), b(edge, -1.5), b(-edge, -1.5));
  }
}

// Mast heads form three separate clusters above the 2016 deck.
// Measure each station from the east end, with the arm over traffic.
const lights = [[3.7, 1, 39.08, 6.28], [61.3, -1, 38.55, 5.62], [110, 1, 36.57, 8.11]];
export function fifthBulbs(W, g) {
  const src = W.city.decks.find(d => d[3] === 'West 5th Avenue');
  if (!src) return [];
  const rows = fifthProfile(src);
  return lights.map(([s, side, y, reach]) => {
    const i = rows.findIndex(row => row.s > s), l = rows[i - 1], r = rows[i];
    const t = (s - l.s) / (r.s - l.s);
    const at = u => l.point(u).map((v, k) => v + t * (r.point(u)[k] - v));
    const [x, base, z] = at(side * rail), [a, , b] = at(side * reach - (.85 + .002 * s));
    if (g) {
      const angle = Math.atan2(a - x, b - z), len = Math.hypot(a - x, b - z);
      g.push(x, base, z, 0, angle);
      const h = y - base;
      g.set('#939795', .59, .48).cyl(0, (1.19 + h) / 2, 0, .107, h - 1.19, 9, .62)
        .cyl(0, 1.29, 0, .184, .18, 8)
        .bar([0, h - .54, 0], [0, h + .073, len * .6], .051, 6)
        .bar([0, h + .073, len * .6], [0, h + .073, len], .051, 6)
        .box(0, h + .086, len, .312, .134, .66);
      g.set('#fff3d1', .42, .06, -.95).box(0, h, len, .264, .064, .452);
      g.pop();
    }
    return [a, y, b];
  });
}
