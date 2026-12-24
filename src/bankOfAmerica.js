// Main and Locust. The radius is fitted to the returns from the seven
// projecting ledges. Coordinates are in the Post Office frame, v south.
import * as T from 'three';
import { Geo, mix, rng } from './common.js';
import { face, lit, roofTop } from './crossover.js';
import { paintSign } from './signs.js';

const A = .421, X = 118.34, Z = 180.02;
const west = -41.84, east = -2.76, core = -15.34;
const stone = '#c8bdae', reveal = '#897e71', bronze = '#393633', seam = '#1d2a3a';
const masonry = (G, c = stone) => G.set(c, .82, 0, 0, 5);
const arc = angle => [-31.71 + 21.62 * Math.sin(angle), 89.73 - 21.62 * Math.cos(angle)];
const plan = [
  [west, 70.62], [west, 111.9], [-21.66, 111.9], [-21.66, 110.16],
  [east, 110.16], [east, 83.6], [-9.18, 83.6], [-9.18, 80.51],
  [core, 80.51], [core, 77.45], [-21.58, 77.45], [-21.58, 70.62],
  ...Array.from({ length: 8 }, (_, i) => arc(.488 * (7 - 2 * i) / 9)),
];

// Keep the ends of the projecting bands flush, including at the inside
// corners of the three recesses facing Main.
function offices(G) {
  const random = rng(611), n = plan.length;
  const normals = plan.map(([x, z], i) => {
    const [u, v] = plan[(i + 1) % n], len = Math.hypot(u - x, v - z);
    return [(z - v) / len, (u - x) / len];
  });
  const corners = plan.map(([x, z], i) => {
    const [a, b] = normals[(i + n - 1) % n], [c, d] = normals[i];
    return (y, offset) => {
      const f = offset / (1 + a * c + b * d);
      return [x + f * (a + c), y, z + f * (b + d)];
    };
  });
  const colors = ['#43669a', '#40639a', '#41679f', '#486ca1'];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = corners[i], b = corners[j];
    const lift = i === 9 || i === 10;
    const L = Math.hypot(plan[i][0] - plan[j][0], plan[i][1] - plan[j][1]);
    const m = Math.max(1, Math.round(L / 1.54));
    const strip = (y, h, o = 0, p = o) => G.quad(a(y, o), b(y, o), b(h, p), a(h, p));
    const panes = (y, h, o) => {
      const point = (t, Y) => a(Y, o).map((x, k) => mix(x, b(Y, o)[k], t));
      for (let k = 0; k < m; k++) {
        const s = k / m, t = (k + 1) / m, joint = t - .026 / L;
        const color = lift ? '#284468' : colors[Math.floor(random() * colors.length)];
        G.set(color, .115, .68, random() < .093 ? -.16 : 0)
          .quad(point(s, y), point(joint, y), point(joint, h), point(s, h));
        G.set(lift ? seam : '#345078', .22, .56).quad(point(joint, y), point(t, y), point(t, h), point(joint, h));
      }
    };
    if (lift) {
      // The glass slot runs uninterrupted from the lobby to the cap
      // of the penthouse.
      for (let f = 0; f < 15; f++) {
        const y = 33.15 + f * 2.8;
        panes(y, y + 2.74, 0);
        G.set(seam); strip(y + 2.74, y + 2.8);
      }
    } else {
      masonry(G); strip(41.48, 44.4);
      masonry(G, '#a69a88'); strip(44.4, 46.02);
      for (let k = 0; k < 5; k++) {
        const y = 44.62 + .31 * k;
        G.set(reveal); strip(y, y + .041, .011);
      }
      face(G, plan[i], plan[j], length => {
        const n = Math.round(length / 2.32);
        for (let k = 0; k < n; k++) {
          const x = (k + .5) * length / n;
          G.set('#293a49', .21, .63).box(x, 45.21, .017, .84, 1.58, .036);
          for (let q = 0; q < 2; q++) for (const d of [-1, 1]) {
            const y = 44.42 + q * .79;
            G.set('#767773', .56, .42).bar([x - .41 * d, y, .053], [x + .41 * d, y + .79, .053], .039, 4, 1, true);
          }
        }
      });
      for (let floor = 0; floor < 7; floor++) {
        const y = 47.58 + floor * 4.105;
        masonry(G); strip(y - 1.56, y - .16);
        masonry(G, reveal); strip(y - .16, y, 0, -.11);
        panes(y, y + 2.545, -.11);
        masonry(G, reveal); strip(y + 2.545, y + 2.545, -.11, 0);
      }
    }
    const bottom = lift ? 75.15 : 74.755, top = i === 9 ? 81.1 : 77.7;
    masonry(G, reveal); strip(bottom, bottom + .26);
    masonry(G); strip(bottom + .26, top - .115);
    G.set('#5d5a55', .56, .45); strip(top - .115, top);
    strip(top, top, 0, -.36);
    G.set('#7a7671'); strip(top, 76.45, -.36);
  }
  roofTop(G, plan, 76.48, '#817d75');
  masonry(G).box(-19.16, 78.52, 92.74, 7.64, 4.6, 30.36);
  G.set('#66645f', .6, .4);
  for (const d of [-1, 1]) {
    G.box(-19.16 + d * 3.69, 80.96, 92.74, .26, .3, 30.36);
    G.box(-19.16, 80.96, 92.74 + d * 15.05, 7.12, .3, .26);
  }
  G.set('#827e76', .91, 0, 0, 15).box(-19.16, 80.8, 92.74, 7.14, .09, 29.86);
}

function lobby(G) {
  // Three open bays on the curve, six on Locust. The shadowed glazing
  // inside the perimeter arcade and on the garage side is approximate.
  const pier = (x, v, angle = 0) => {
    G.push(x, 0, v, 0, angle);
    masonry(G).box(0, 38.44, 0, 1.58, 6.23, 1.54);
    masonry(G, '#756752').box(0, 34.34, 0, 1.59, 2.04, 1.55);
    for (let k = 0; k < 6; k++) G.set('#54493b').box(0, 34.24 + k * .2, 0, 1.61, .039, 1.57);
    G.pop();
  };
  for (let i = 0; i <= 3; i++) {
    const a = .467 * (i * 2 / 3 - 1);
    pier(-31.71 + 20.85 * Math.sin(a), 89.73 - 20.85 * Math.cos(a), -a);
  }
  for (let i = 1; i <= 5; i++) pier(west + .77, 71.25 + i * 6.76);
  for (let i = 0; i <= 3; i++) pier(east - .77, 84.38 + i * 6.51);
  const walls = [[-38.23, 74.65], [-38.23, 109.6], [-6.26, 109.6], [-6.26, 86.61],
    [-12.17, 86.61], [-12.17, 82.23], [-21.65, 82.23], [-24.82, 74.65],
    [-28.74, 73.22], [-34.63, 73.22]];
  for (let i = 0; i < walls.length; i++) face(G, walls[i], walls[(i + 1) % walls.length], L => {
    const n = Math.round(L / 1.42);
    G.set('#263846', .18, .59).box(L / 2, 37.23, -.096, L, 8.66, .19);
    G.set(bronze, .56, .48);
    for (let j = 0; j < n; j++) G.box(j * L / n, 37.54, 0, .075, 8.07, .18);
    for (const y of [36.88, 39.33]) G.box(L / 2, y, .03, L, .09, .16);
  });
  roofTop(G, plan, 41.48, '#938b7f');
  const apron = [[west, 70.62], [west, 109.2], [east, 109.2], [east, 83.6],
    [-9.18, 83.6], [-9.18, 77.24], [-21.58, 77.24], ...plan.slice(11)];
  roofTop(G, apron, 34.43, '#a49988');
  for (let i = 0; i < apron.length; i++) face(G, apron[i], apron[(i + 1) % apron.length], L => {
    masonry(G, reveal).quad([0, 33.05, 0], [L, 33.05, 0], [L, 34.43, 0], [0, 34.43, 0]);
  });
  // Low glazed projection on Main. The survey gives the canopy at 46.06.
  G.push(-12.31, 0, 77.28);
  masonry(G).box(0, 45.81, 1.64, 6.06, .52, 3.54);
  for (const d of [-1, 1]) {
    masonry(G).box(d * 2.5, 39.94, .58, 1, 11.25, 1.15);
    G.set('#29415b', .14, .66).box(d * 2.69, 39.84, 2.17, .1, 11.44, 2.32);
  }
  G.set('#2b4357', .16, .62).box(0, 39.85, 1.22, 4.14, 11.47, .12);
  G.set(bronze, .39, .49);
  for (let i = -2; i <= 2; i++) G.box(i * 1.01, 39.86, 1.13, .078, 11.54, .12);
  for (let i = 0; i < 4; i++) G.box(0, 36.85 + i * 2.2, 1.12, 4.11, .084, .1);
  for (const d of [-1, 1]) G.box(d * .14, 35.59, 1.05, .056, .74, .1);
  G.pop();
}

// The two low walls stop either side of the Main Street steps. The
// paving angles slightly towards the lobby, which is offset by a metre.
const C = Math.cos(A), S = Math.sin(A);
const at = (x, z) => [X + x * C + z * S, Z - x * S + z * C];
const entry = -13.35, radius = 2.24;
const wall = [[-42.1, entry - radius], [entry + radius, -9.8]];
function walk(W) {
  let toe = 32.9;
  for (let x = -2; x <= 2; x++) toe = Math.max(toe, W.groundAt(...at(entry + x, 58.48)));
  return [[entry, toe, 58.48], [entry, 33.64, 61.07], [entry, 33.73, 63.54],
    [entry, 33.89, 65.57], [-12.31, 34.43, 77.24], [-12.31, 34.43, 78.42]];
}

export function bankOfAmericaWalk(W) {
  const nodes = walk(W), decks = [], fences = [];
  const point = ([x, h, z]) => [X + x * C + z * S, h, Z - x * S + z * C];
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i];
    // Extend the angled section 23 cm under the straight paving at
    // each end so the deck corners do not leave a gap in the turn.
    const end = f => point(a.map((x, k) => mix(x, b[k], f)));
    const lap = a[0] === b[0] ? 0 : .02;
    decks.push([...end(-lap), ...end(1 + lap), radius * 2]);
  }
  const barrier = (a, b, c, d, y, h) => fences.push([...at(a, b), ...at(c, d), y, h]);
  barrier(entry, 58.48, entry, 61.07, nodes[0][1], 1.74);
  for (const [a, b] of wall) {
    barrier(a, 58.3, b, 58.3, 32.7, .72);
    barrier(a, 60.59, b, 60.59, 32.9, .92);
  }
  for (const d of [-1, 1]) {
    const x = entry + d * (radius + .2);
    barrier(x, 58.3, x, 61.24, 32.9, .95);
  }
  return [decks, fences];
}

function approach(G, W) {
  const route = walk(W);
  for (let i = 1; i < route.length - 1; i++) {
    const [x, h, v] = route[i - 1], [u, k, z] = route[i];
    const n = i === 1 ? 6 : Math.ceil((z - v) / 1.95);
    for (let j = 0; j < n; j++) {
      const a = mix(x, u, j / n), b = mix(x, u, (j + 1) / n);
      const lo = mix(h, k, j / n), hi = mix(h, k, (j + 1) / n), y = i === 1 ? hi : lo;
      const l = mix(v, z, j / n), r = mix(v, z, (j + 1) / n);
      masonry(G, j % 2 ? '#b6aa98' : '#bbae9c');
      G.quad([a - radius, y, l], [b - radius, hi, r], [b + radius, hi, r], [a + radius, y, l]);
      if (i === 1) G.quad([a - radius, lo - (j ? 0 : .25), l], [a - radius, y, l],
        [a + radius, y, l], [a + radius, lo - (j ? 0 : .25), l]);
      for (const d of [-radius, radius])
        G.quad([a + d, y, l], [b + d, hi, r], [b + d, hi - .54, r], [a + d, y - .54, l]);
    }
  }
  for (const [a, b] of wall) {
    const x = (a + b) / 2;
    for (const [z, t] of [[58.3, 33.33], [60.59, 33.76]]) {
      masonry(G, '#9f9381').box(x, t - .44, z, b - a, .88, .34);
      masonry(G).box(x, t + .05, z, b - a, .1, .405);
    }
    const count = Math.round((b - a) / 1.12);
    for (let i = 0; i < count; i++) G.set(i % 3 ? '#46502d' : '#526039')
      .sph(mix(a, b, (i + .54) / count), 33.36, 59.44, .8, 7, 4, .78);
  }
  for (const d of [-1, 1]) {
    const x = entry + d * (radius + .182);
    masonry(G).box(x, 33.36, 59.91, .4, .9, 2.51);
  }
  G.set('#514f48', .47, .45);
  for (const dz of [0, .91, 1.82, 2.59]) {
    const y = mix(route[0][1], 33.64, dz / 2.59);
    G.bar([entry, y, 58.48 + dz], [entry, y + .87, 58.48 + dz], .033, 6);
  }
  G.bar([entry, route[0][1] + .87, 58.48], [entry, 34.51, 61.07], .043, 8);
}

function signs(mesh) {
  const material = paintSign(1600, 188, 'transparent', p => {
    p.font = 'bold 158px sans-serif';
    for (let j = 9; j >= 0; j--) {
      p.fillStyle = j ? '#343a45' : '#1959aa';
      p.fillText('Bank of America', 667 + j * .53, 96 + j, 1306);
    }
    const stripe = (x, y, w, rise) => {
      p.beginPath(); p.moveTo(x, y); p.lineTo(x + w, y + rise);
      p.lineTo(x + w, y + rise + 23); p.lineTo(x, y + 23); p.fill();
    };
    p.fillStyle = '#164783';
    for (const y of [80, 109]) stripe(1348, y, 80, -31);
    p.fillStyle = '#c62e45';
    for (const y of [20, 49]) stripe(1437, y, 133, 34);
    for (const y of [84, 113]) stripe(1437, y, 133, 34);
  }, .24);
  material.alphaTest = .4;
  for (const d of [-1, 1]) {
    const sign = new T.Mesh(new T.PlaneGeometry(12.91, 1.52), material);
    sign.position.set(d > 0 ? east + .15 : west - .15, 76.29, d > 0 ? 92.04 : 79.86);
    sign.rotation.y = d * Math.PI / 2;
    sign.name = d > 0 ? 'bank_of_america_east' : 'bank_of_america_west';
    sign.receiveShadow = true;
    mesh.add(sign);
  }
}

export function bankOfAmerica(W, add) {
  const G = new Geo();
  offices(G);
  lobby(G);
  approach(G, W);
  const mesh = add(G, X, 0, Z, A);
  mesh.material = lit();
  mesh.name = 'bank_of_america';
  signs(mesh);
}
