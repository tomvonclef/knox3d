// John J. Duncan Federal Building at Cumberland and Locust. A quarter
// circle joins the west and south ranges. Measure s along the facade
// from the flagpole axis. The same radius governs the steps below it.
import * as T from 'three';
import { Geo, mix } from './common.js';
import { lit } from './crossover.js';
import { paintSign, signArrow } from './signs.js';
import { roofColor } from './roofColor.js';

const A = .429, C = Math.cos(A), S = Math.sin(A), Q = Math.PI / 2;
const X = 60.1 + 2.59 * C + .51 * S, Z = 108.8 - 2.59 * S + .51 * C;
const radius = 21.05, limit = radius * Q / 2, end = limit + 24.35;
const step = Math.PI * radius / 180, top = 63.03, landing = 32.54;
const world = ([x, y, z]) => [X + x * C + z * S, y, Z - x * S + z * C];
const point = (s, y, r = radius) => {
  if (s < -limit) return [-r, y, s + limit];
  if (s > limit) return [s - limit, y, r];
  const a = s / radius - Q / 2;
  return [Math.sin(a) * r, y, Math.cos(a) * r];
};
const sides = [-1, 1], frame = '#28242a', steel = '#8f9294', black = '#1c2024';
const stone = (G, h = 0) => G.set(['#9f8680', '#a28a84', '#a08781'][Math.abs(h) % 3], .55, .11, 0, 15);
const glass = G => G.set('#27364f', .28, .31, -.049);
const edge = G => G.set('#735d57', .66, .11);
const iron = G => G.set(black, .43, .51);
const belt = (G, a, b, y, r, q) =>
  G.quad(point(a, y, r), point(b, y, r), point(b, y, q), point(a, y, q));
const jamb = (G, s, y, h, r, q) =>
  G.quad(point(s, y, r), point(s, y, q), point(s, h, q), point(s, h, r));

// All curved wall courses and horizontal reveals share the same chords.
function span(a, b, emit) {
  let x = a;
  while (x < b - 1e-5) {
    const t = Math.min(b, x < -limit - 1e-5 ? -limit : x >= limit - 1e-5 ? b :
      (Math.floor(x / step + .00001) + 1) * step);
    emit(x, t);
    x = t;
  }
}

function band(G, a, b, y, h, r = radius) {
  span(a, b, (u, v) => G.quad(point(u, y, r), point(v, y, r), point(v, h, r), point(u, h, r)));
}

function slot(G, a, b, y, h, depth, n = 0, openTop = false) {
  const r = radius - depth;
  edge(G);
  for (const t of [a, b]) jamb(G, t, y, h, radius, r);
  span(a, b, (u, v) => {
    for (const k of openTop ? [y] : [y, h]) belt(G, u, v, k, radius, r);
  });
  glass(G);
  band(G, a, b, y, h, r);
  if (!n) return;
  G.set('#727980', .49, .39);
  const panels = Math.ceil((b - a) / 1.48);
  for (let j = 1; j < panels; j++) {
    const s = mix(a, b, j / panels);
    G.bar(point(s, y, r + .026), point(s, h, r + .026), .027, 4, 1, true);
  }
  for (let j = 1; j < n; j++) {
    const k = mix(y, h, j / n);
    band(G, a, b, k - .027, k + .027, r + .045);
  }
}

function upper(G) {
  // Seven levels. The dark glazing increases in width in three steps.
  // A deep slot breaks the ordinary windows toward each far corner.
  const well = 29.68, width = 3.59;
  for (const d of sides) {
    const s = d * well;
    slot(G, s - width / 2, s + width / 2, 42.67, 59.19, 1.78);
    for (const [y, h] of [[41.62, 42.67], [59.19, top]]) {
      stone(G); band(G, s - width / 2, s + width / 2, y, h);
    }
  }
  for (let j = 0; j < 4; j++) {
    const [a, b, y, h, w] = [
      [41.62, 47.75, 43.92, 45.41, 0],
      [47.75, 50.78, 48.33, 49.91, 6.5],
      [50.78, 55.35, 52.99, 54.49, 14.8],
      [55.35, 59.19, 57.4, 58.91, 40.12]
    ][j];
    if (w) slot(G, -w * step, w * step, a, b, .153, j === 1 ? 3 : 4, j < 3);
    for (const d of sides) {
      const panel = (l, r, low, high, n) => {
        stone(G, n);
        band(G, d < 0 ? -r : l, d < 0 ? -l : r, low, high);
      };
      for (const [first, last, centers] of [
        [w * step, well - width / 2, Array.from({ length: 9 }, (_, i) => (i + .5) * 3.066)],
        [well + width / 2, end, [33.03, 36.1, 39.15]]
      ]) {
        let left = first;
        for (const x of centers) {
          const l = x - .785, r = x + .785;
          if (l < first || r > last) continue;
          const n = Math.round(x / 3.066) + j;
          panel(left, l, a, b, n);
          panel(l, r, a, y, n + 1);
          panel(l, r, h, b, n + 1);
          slot(G, x * d - .785, x * d + .785, y, h, .203);
          left = r;
        }
        panel(left, last, a, b, 1);
      }
    }
  }
  stone(G);
  band(G, -end, end, 59.19, top);
  G.set('#8c7467');
  span(-end, end, (a, b) => {
    belt(G, a, b, top, radius, radius - .38);
    band(G, a, b, 61.6, top, radius - .38);
  });
  G.set(frame).box(...point(0, 62.65, radius + .022), .587, .517, .082, 0, -Q / 2);
}

// Two stories open below the curved offices. The outer pillars and
// soffits return to a second line of glazing at the recessed doors.
function arcade(G) {
  const back = 16.05, portal = 14.85 * step;
  G.set('#d4c8ae', .9);
  span(-end, end, (a, b) => belt(G, a, b, 41.62, radius, back - .12));
  for (const d of sides) {
    const panel = (a, b, low, h, r) => band(G, d < 0 ? -b : a, d < 0 ? -a : b, low, h, r);
    stone(G);
    panel(portal, end, 36.67, 37.99);
    span(portal, end, (a, b) => {
      for (const k of [36.67, 37.99]) belt(G, a * d, b * d, k, radius, back);
    });
    for (const [a, b] of [[portal, 18.95 * step], [34.48 * step, 38.34 * step],
      [17.18, 18.45], [23.26, 24.54], [29.84, 30.86], [35.54, 36.76], [39.91, end]]) {
      for (const [low, h] of [[a < 15 ? landing : 28, 36.67], [37.99, 41.62]]) {
        stone(G); panel(a, b, low, h);
        edge(G);
        for (const s of [a, b]) jamb(G, d * s, low, h, radius, back);
      }
    }
    for (const [a, b] of [[38.34 * step, 17.18], [18.45, 23.26], [24.54, 29.84], [30.86, 35.54], [36.76, 39.91]]) {
      glass(G); panel(a, b, 38, 41.61, radius - .27);
      for (const y of [38.3, 39.62, 40.91]) {
        G.set(frame); panel(a, b, y, y + .055, radius - .23);
      }
    }
    glass(G); panel(portal - .4, end, 28, 41.62, back);
    for (let t = 6.04; t < end; t += 1.49) {
      G.set(frame).bar(point(t * d, 29.02, back + .024), point(t * d, 41.62, back + .024), .057, 4, 1, true);
    }
  }
  G.push(0, 0, 0, 0, -Q / 2);
  glass(G).box(0, 36.83, 15.34, 8.77, 9.57, .276);
  for (let i = -4; i <= 4; i++) G.set(frame).box(i * 1.063, 36.93, 15.506, .069, 9.37, .089);
  for (let i = 1; i < 6; i++) G.set(frame).box(0, landing + i * 1.46, 15.54, 8.74, .063, .129);
  for (const d of sides) {
    stone(G).box(4.51 * d, 36.96, 16.1, .53, 9.28, 1.76);
    G.set('#dbdadd', .57).box(3.32 * d, 34.89, 15.99, .551, 4.7, 1.08);
    for (let k = 0; k < 2; k++) {
      const x = d * (.567 + k * 1.094);
      glass(G).box(x, 33.91, 16.37, 1.07, 2.77, .153);
      G.set(frame).box(x, 33.27, 16.453, 1.09, .048, .029)
        .box(x, 34.09, 16.454, 1.081, .098, .029)
        .box(x + .54, 33.93, 16.447, .054, 2.8, .047);
      G.set(steel, .44, .5).box(d * (1.094 + (k ? .092 : -.092)), 33.68, 16.534, .028, .495, .056);
    }
  }
  G.set(frame).box(0, 35.28, 16.29, 6.08, .099, .412);
  G.set('#dfddda').box(0, 38.0, 15.983, 7.212, 1.54, 1.09);
  G.pop();
}

function roof(G, W, walls) {
  // The visible membrane is below the surveyed top of the parapet.
  const height = 61.69, far = end - limit;
  G.set(roofColor(W, 966), .96, 0, 0, 15);
  const center = [0, height, 0];
  span(-limit, limit, (a, b) => G.tri(center, point(a, height), point(b, height)));
  G.quad([-radius, height, 0], [-radius, height, -far], [far, height, -far], [far, height, 0])
    .quad(center, [far, height, 0], [far, height, radius], [0, height, radius]);
  for (const rot of [Math.PI, Q]) {
    const middle = (far - radius) / 2, length = far + radius;
    G.push(0, 0, 0, 0, rot).push(rot === Q ? middle : -middle, 0, far);
    // Only the two straight rear walls extend to ground level.
    const wallHeight = 35, depth = .55;
    stone(G).box(0, top - wallHeight / 2, -depth / 2, length, wallHeight, depth);
    G.recordWall(walls, -length / 2, -depth / 2, length / 2, -depth / 2, top - wallHeight, top);
    for (let j = 0; j < 6; j++) {
      const y = 35.57 + j * 4.42;
      for (let i = -6; i <= 6; i++) {
        const x = i * 3.11;
        glass(G).box(x, y, .026, 1.62, 1.487, .049);
      }
    }
    G.pop().pop();
  }
  for (const [x, z, w, d, h] of [[.88, .61, 16.03, 12.88, 65.55], [9.2, -9.63, 3.8, 6.61, 66.18],
    [14.83, 16.54, 6.88, 5.12, 64.52]]) {
    G.set('#807b74', .91).box(x, (height + h) / 2, z, w, h - height, d);
    G.set(roofColor(W, 966)).box(x, h, z, w + .18, .16, d + .18);
  }
  // Lower annex against the east wall.
  const p = [[24.34, -18.3], [26.24, -18.3], [33.14, -7.01], [33.14, 4.23],
    [31.64, 6.27], [29.88, 7.49], [24.34, 7.49]];
  for (let i = 0; i + 1 < p.length; i++) {
    const [x, z] = p[i], [a, b] = p[i + 1];
    stone(G).quad([x, 29, z], [a, 29, b], [a, 38.99, b], [x, 38.99, z]);
    G.set('#87817b').tri([24.34, 38.97, -2.41], [x, 38.99, z], [a, 38.99, b]);
  }
}

const first = 23.94, risers = 9, toe = 27.31, low = 30.966, outer = 39;
const stairHeight = t => mix(landing, low, t);
const stairRadius = t => mix(first, toe, t);
function steps(G) {
  // The paving climbs away from the flagpole in both directions. The
  // outer treads consequently run out into the sidewalk at either end.
  span(-limit, limit, (a, b) => belt(G.set('#cdc9c3'), a, b, landing, 14.96, first));
  for (let j = 0; j < risers; j++) {
    const f = j / risers, t = (j + 1) / risers;
    const h = stairHeight(f), r = stairRadius(t);
    G.set(j % 2 ? '#e0e0dc' : '#e2e2de', .93, 0, 0, 15);
    span(-outer * step, outer * step, (a, b) => belt(G, a, b, h, stairRadius(f), r));
    G.set('#c4c0b9', .88);
    band(G, -outer * step, outer * step, stairHeight(t), h - .032, r);
    G.set('#939395');
    band(G, -outer * step, outer * step, h - .032, h, r);
  }
  for (const d of sides) {
    // The platforms continue along the two straight elevations.
    const a = limit * d, b = end * d;
    G.set('#d5d1cb', .89, 0, 0, 15);
    belt(G, a, b, landing, 15.88, first);
    band(G, Math.min(a, b), Math.max(a, b), 29, landing, first);
    jamb(G, b, 29, landing, 15.88, first);
    const i = outer * step * d;
    span(Math.min(a, i), Math.max(a, i), (l, r) => {
      stone(G); band(G, l, r, 29, 32.72, toe);
      belt(G, l, r, 32.72, first, toe);
      band(G, l, r, landing, 32.72, first);
    });
    jamb(G, i, 30.82, 32.72, first, toe);
    jamb(G, a, 29.06, 32.72, first, toe);
  }
  rails(G);
}

function rails(G) {
  const fences = [];
  for (const d of sides) {
    const s = d * 9.92 * step;
    const x = point(s, landing, first - .45), z = point(s, low, toe + .05);
    const [a, , b] = world(x), [c, , e] = world(z);
    fences.push([a, b, c, e, low - .11, landing + 1.16 - low]);
    if (!G) continue;
    iron(G);
    const p = f => point(s, stairHeight(f) + 1, stairRadius(f));
    for (const f of [0, .521, 1]) G.bar(point(s, stairHeight(f) - .165, stairRadius(f)), p(f), .029, 6);
    G.bar(p(0), p(1), .036, 6).bar(p(0), point(s, landing + 1, first - .45), .036, 6);
  }
  return fences;
}

export function duncanWalk() {
  const decks = [];
  // A series of short chords keeps the walking plane on the stair
  // noses. The lower steps disappear below grade near the flanks.
  for (let j = -13; j < 13; j++) {
    const s = (j + .5) * 3 * step;
    const run = (a, y, b, h) => decks.push([...world(point(s, y, a)), ...world(point(s, h, b)),
      2 * b * Math.tan(1.5 * Math.PI / 180)]);
    run(15.52, landing, first, landing);
    run(first, landing, toe, low);
  }
  for (const d of sides) {
    for (const [a, b, r] of [[limit, end, first], [39 * step, limit, first]]) {
      const h = (r + 16) / 2;
      decks.push([...world(point(d * a, landing, h)), ...world(point(d * b, landing, h)), r - 16]);
    }
  }
  return [decks, rails(null)];
}

const mast = [-20.95, 21.21], crook = [-25.28, 19.95], lamp = [-28.84, 40.08, 21.76];
export const DUNCAN_LAMPS = [world(lamp)];
const bus = [-15.5, 26.21], board = [-24.75, 20.15];
function fittings(G, W) {
  const foot = ([x, v]) => {
    const [a, , b] = world([x, 0, v]);
    return W.groundAt(a, b);
  };
  const pole = ([x, z], y, r) => {
    const h = foot([x, z]);
    G.set(steel, .39, .61).cyl(x, (h + y) / 2, z, r, y - h + .13, 8, .64);
  };
  pole(mast, 41.86, .086);
  G.push(mast[0], 0, mast[1], 0, -Q / 2);
  G.set('#b09962', .42, .44).sph(0, 41.97, 0, .104, 8, 4);
  G.set('#d4cebf').cyl(0, foot(mast) + .078, 0, .22, .227, 9, .73);
  // The flag hangs close to the pole, with the free end folded under.
  const flag = (s, t) => [-.079 - s * .55 - .103 * Math.sin(5 * t), 41.52 - s * 1.49 - t * .91,
    .12 * Math.sin(s * 8 + t * 4) + .095 * t];
  for (let j = 0; j < 13; j++) {
    const a = j / 13, b = (j + 1) / 13;
    for (let k = 0; k < 10; k++) {
      const s = k / 10, t = (k + 1) / 10;
      G.set(k < 4 && j < 7 ? '#273557' : j % 2 ? '#eee7d8' : '#8f2632')
        .quad(flag(s, a), flag(t, a), flag(t, b), flag(s, b));
    }
  }
  G.pop();
  const [x, z] = crook, h = foot(crook), angle = Math.atan2(lamp[0] - x, lamp[2] - z);
  iron(G).box(x, (h + 39.78) / 2, z, .129, 39.83 - h, .139)
    .bar([x, 39.71, z], [lamp[0], 40.16, lamp[2]], .081, 4, .72)
    .box(lamp[0], 40.17, lamp[2], .351, .113, .7, 0, angle)
    .box(x, h + .154, z, .219, .377, .217)
    .box(board[0], 33.94, board[1], .547, 1.093, .06, 0, -Q / 2)
    .bar([x, 33.95, z], [board[0], 33.95, board[1]], .034);
  G.set('#f2ddae', .48, .13, -.83).box(lamp[0], lamp[1], lamp[2], .29, .08, .537, 0, angle);
  const sign = foot(bus);
  G.push(bus[0], sign, bus[1], 0, -Q / 2);
  for (const d of sides) {
    G.set(steel, .53, .57).box(d * .113, 1.48, 0, .051, 3.03, .057);
    iron(G).box(d * .113, .21, 0, .065, .504, .066);
  }
  G.set('#b3c778').cyl(0, 2.77, .049, .172, .052, 15, 1, Q);
  G.set('#e1e0d5').box(0, 2.36, .046, .743, .358, .048);
  G.pop();
}

function lettering(mesh, W) {
  const mount = (name, [x, h, z], w, d, material) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), material);
    m.name = name; m.position.set(x, h, z); m.rotation.y = -Q / 2; m.receiveShadow = true;
    mesh.add(m);
  };
  const name = paintSign(1440, 302, '#dfddda', p => {
    p.fillStyle = '#161b23'; p.font = 'bold 118px Georgia, serif';
    p.fillText('JOHN  J.  DUNCAN', 720, 102, 1077);
    p.font = 'bold 76px Georgia, serif'; p.fillText('FEDERAL BUILDING', 720, 192, 813);
    p.font = 'bold 32px Georgia, serif'; p.fillText('710  LOCUST', 720, 258, 340);
    p.fillStyle = '#b7b6b6';
    for (const j of [118, 511, 933, 1327]) p.fillRect(j, 0, 2, 302);
  }, 0);
  mount('john_j_duncan_710_locust', point(0, 38.0, 16.547), 7.184, 1.5, name);
  // The colored direction strips are clear, their text is too small
  // to read reliably in the 2025 view.
  const trail = paintSign(134, 280, '#437fac', p => {
    p.fillStyle = '#e7e6e5'; p.fillRect(0, 0, 134, 43); p.fillRect(0, 244, 134, 36);
    p.fillStyle = '#96b15a'; p.fillRect(0, 142, 134, 34);
    p.fillStyle = '#efede1';
    for (let i = 0; i < 6; i++) {
      p.fillRect(0, 42 + 34 * i, 134, 2);
      signArrow(p, i >= 4 ? 114 : 20, 60 + i * 34, 23, i < 3 ? 'up' : i === 3 ? 'left' : 'right');
    }
  }, 0);
  mount('locust_wayfinding', [board[0] - .027, 33.94, board[1] + .027], .54, 1.084, trail);
  const routes = paintSign(294, 140, '#e1e0d5', p => {
    p.fillStyle = '#739340'; p.font = 'bold 43px sans-serif';
    for (const [n, x, y] of [[10, 46, 42], [15, 147, 29], [12, 147, 96], [17, 248, 96]]) p.fillText(n, x, y);
  }, 0);
  const [a, , b] = world([bus[0], 0, bus[1]]);
  mount('kat_routes', [bus[0] - .055, W.groundAt(a, b) + 2.36, bus[1] + .055], .735, .347, routes);
}

export function duncan(W, add) {
  const G = new Geo(), walls = [];
  upper(G);
  arcade(G);
  roof(G, W, walls);
  steps(G);
  fittings(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'john_j_duncan_federal_building';
  mesh.userData.solidWalls = walls;
  mesh.material = lit();
  lettering(mesh, W);
}
