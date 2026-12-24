// One-off buildings and structures measured from photographs and the LiDAR: the Tennessee Amphitheater, the Clinch Avenue viaduct's arches, church towers.
import { cityCountyPortico } from './portico.js';
import { henley } from './bridge.js';
import { railBridges } from './railbridge.js';
import { courtyard, cityCountyArc, cityCountyTower } from './courtyard.js';
import { civic } from './civic.js';
import { crossover } from './crossover.js'; import { plaza } from './plaza.js'; import { convention } from './convention.js'; import { courtBlock } from './courtblock.js'; import { gayStreet } from './gaystreet.js'; import { hillFlats } from './hillflats.js'; import { church } from './church.js'; import { depot } from './depot.js'; import { garages } from './garages.js'; import { busStation } from './busstation.js';
import { SUMMIT } from './park.js';
import * as T from 'three';
import { Geo, clamp } from './common.js';

// a white lattice girder with three chords, tapered to its ends
function girder(G, a, b, w, n, t = .09) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A).normalize(), s = new T.Vector3(0, 1, 0).cross(d).normalize(), u = d.clone().cross(s), C = [[-1, -.55], [1, -.55], [0, 1]];
  const P = (k, i) => { const f = i / n, r = w * (.25 + .75 * Math.sin(Math.PI * clamp(f, .04, .96)) ** .6), c = C[k % 3]; return A.clone().lerp(B, f).addScaledVector(s, c[0] * r).addScaledVector(u, c[1] * r).toArray(); };
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { G.bar(P(k, i), P(k, i + 1), t, 4); if (i) G.bar(P(k, i), P(k + 1, i), t * .55, 3); G.bar(P(k + (i & 1), i), P(k + 1 - (i & 1), i + 1), t * .55, 3); }
}

// Tennessee Amphitheater. The local x axis runs down the stage towards the pond, z along
// the line between the two masts. Heights below are in map metres, measured on the 2016 LiDAR.
const theater = { ox: -308.375, oz: 160.15, az: Math.atan2(9.9, 21.85) };
const lip = s => s > 0 ? [[12.7, 20.5], [15, 17], [20, 17.95], [25, 18.1], [31, 17.5], [36, 15.5], [41, 12.4]]
  : [[12.7, 20.5], [15, 20.8], [18.7, 17.1], [22, 19.35], [26, 22.1], [31, 24.8], [36, 26.8], [40, 28.1]];

// The paving carries on out over sloping ground. Give pipeline/2g_walk.mjs the
// walk and its two low treads, and the side walls and piers of the stage.
export function amphitheaterWalk() {
  const { ox, oz, az } = theater, c = Math.cos(az), q = Math.sin(az), decks = [], walls = [];
  const at = (u, v) => [ox + u * c + v * q, oz - u * q + v * c];
  for (const s of [-1, 1]) {
    const shore = lip(s);
    for (let i = 1; i < shore.length; i++) {
      const [v0, u0] = shore[i - 1], [v1, u1] = shore[i], length = Math.hypot(v1 - v0, u1 - u0);
      const dx = (u1 - u0) / length, dz = (v1 - v0) / length;
      // The measured offset is along local x. Project it onto the line
      // normal to this stretch of shoreline. Overlap the edges by a centimetre
      // so rounding in walk.js won't leave gaps.
      const strip = (lo, hi, y) => {
        const d = (lo + hi) / 2, e = Math.abs(dx) * (hi - lo) / 2 + .01;
        const p = at(u0 - d - dx * e, s * (v0 - dz * e)), r = at(u1 - d + dx * e, s * (v1 + dz * e));
        decks.push([p[0], y, p[1], r[0], y, r[1], (hi - lo) * dz + .02]);
      };
      strip(0, .42, 14.77); strip(.42, .85, 14.94); strip(.85, 7.5, 15.11);
    }
    walls.push([...at(8.07, s * 13.15), ...at(18.15, s * 13.15), 13.35, 2.3],
      [...at(18.15, s * 13.35), ...at(20.75, s * 13.35), 12.9, 4.7]);
  }
  return [decks, walls];
}

function amphitheater(W, add) {
  const G = new Geo(), C = new Geo(), { az, ox, oz } = theater;
  const ground = (x, z) => W.groundAt(ox + x * Math.cos(az) + z * Math.sin(az), oz - x * Math.sin(az) + z * Math.cos(az));
  const cloth = ['#faf9f6', .72, 0, .135, 14], steel = ['#e9e7df', .5, .25], stone = ['#aba698', .92, 0, 0, 15], wet = ['#4e5552', .66, 0, 0, 15];
  G.push(ox, 0, oz, 0, az); C.push(ox, 0, oz, 0, az);
  // Cloth is smooth between supports. Keep separate normals either side of the tension cables.
  function skin(n, m, point) {
    const pos = [], idx = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      pos.push(...point(i, j / m));
      if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const B = new T.BufferGeometry(); B.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); B.setIndex(idx); B.computeVertexNormals();
    C.set(...cloth).add(B.toNonIndexed());
  }

  // Radial sections of one tent. Each row gives the edge (x, z, height) and the
  // heights a quarter, half and three quarters of the way out from its collar.
  const edge = [
    [8.2, 0, 28.7, 32, 30.8, 29.6], [9.2, 2.8, 28.5, 32.4, 30.8, 29.6], [10.5, 4.3, 28.1, 32.4, 30.7, 29.5],
    [12.1, 6.1, 27.5, 32.1, 30.4, 29], [15.2, 8.3, 26.7, 31.4, 29.4, 27.8], [19.7, 10.1, 25.3, 30.5, 28.1, 26.5],
    [23.2, 11.4, 24.6, 29.8, 27.1, 25.5], [26.8, 12.3, 24, 29.4, 26.5, 24.8],
    [21, 13.7, 24.3, 29.7, 27, 25], [16, 15.6, 24.5, 30, 27.5, 25.5], [12.5, 17.8, 24.4, 30, 27.5, 25.7],
    [9.5, 20.6, 23.5, 29.9, 27, 25], [7, 24, 22, 29, 26, 23.8], [5.1, 28, 20.5, 28, 25, 22.7],
    [2.3, 25.7, 21.7, 28.7, 25.8, 23.5], [0, 24.5, 22.3, 29.1, 26.2, 23.8], [-3.2, 23.6, 22.8, 29.5, 26.5, 24.1],
    [-6.5, 23.2, 22.9, 29.4, 26.3, 24.2], [-11, 23.6, 22.4, 28.8, 25.6, 23.5], [-15.3, 25, 21.8, 27.8, 24.6, 22.9],
    [-12.5, 19.5, 23.3, 29.6, 26.8, 24.7], [-12, 15.5, 24.1, 30.5, 27.8, 25.7], [-12.2, 12, 24.8, 30.9, 28.3, 26.2],
    [-13, 9, 24.8, 31, 28.6, 26.8], [-15.8, 5.8, 24.1, 30.8, 28.1, 25.6], [-19.5, 1.8, 22.4, 29.9, 27, 24.8],
    [-18.7, 0, 22.8, 29.9, 27, 24.6], [-14, 0, 24.8, 30.7, 28.2, 26.4], [-10, 0, 26.6, 31.5, 29.5, 27.7],
    [-6, 0, 28.3, 31.9, 30.5, 29.2], [-1, 0, 29.8, 32.5, 31.2, 30.2], [4, 0, 29.7, 32.5, 31.1, 30.2]
  ];
  for (const s of [-1, 1]) {
    const z = s * 11.75, apex = [0, 38.45, z], ring = 1.48;
    const sections = edge.map(([x, v, y, h1, h2, h3]) => {
      const d = Math.hypot(x, v - 11.75), r = ring / d;
      const section = [35.25, h1, h2, h3, y].map((h, j) => { const t = r + (1 - r) * j / 4; return new T.Vector3(x * t, h, z + (s * v - z) * t); });
      return new T.CatmullRomCurve3(section);
    });
    skin(edge.length, 12, (i, t) => sections[i % edge.length].getPoint(t).toArray());
    for (let i = 0; i < sections.length; i++) {
      const p = sections[i].getPoint(1), q = sections[(i + 1) % sections.length].getPoint(1);
      if (s > 0 || p.z || q.z) G.set('#bcbab3', .6, .2).bar(p.toArray(), q.toArray(), .07, 4, 1, true);
    }
    G.set('#dcd9cf', .5, .2).tor(0, 35.23, z, ring, .09, 5, 24).cyl(0, 35.4, z, ring + .05, .32, 24);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      G.set('#6c6a65', .4, .7).bar([Math.cos(a) * ring * .75, 35.5, z + Math.sin(a) * ring * .75], apex, .035, 4);
    }
    for (const [x, v] of [[5.9, 31.5], [-22.35, .95]]) {
      const y = ground(x, v * s), foot = [x, y + 1.1, v * s];
      const along = t => foot.map((p, i) => p + (apex[i] - p) * t);
      girder(G.set(...steel), foot, apex, .68, 17, .085);
      G.bar(foot, along(.15), .34, 3, 1.95).bar(apex, along(.85), .31, 3, 2.1);
      G.set(...stone).box(x, y + .35, v * s, 1.65, 2, 1.5);
    }
    G.set('#c9c7bf', .45, .4).box(0, 38.45, z, .5, .35, .45);
    // The lake poles stand on separate concrete pads. Two stays from each run out into the water.
    const pole = [26.8, 24, s * 12.3];
    G.set(...wet).box(26.8, 13.62, pole[2], 1.44, .92, 1.44).set(...stone).box(26.8, 14.31, pole[2], 1, .53, 1);
    G.set(...steel).box(26.8, 14.6, pole[2], .5, .08, .5).bar([26.8, 14.6, pole[2]], pole, .145, 8);
    for (const v of [7.6, 16.4]) {
      const foot = [35, 14.72, v * s], stay = t => foot.map((p, i) => p + (pole[i] - p) * t);
      G.set(...stone).cyl(35, 13.98, v * s, .68, 1.78, 10, .65);
      G.set('#929796', .4, .7).bar(pole, foot, .026, 4).bar(foot, stay(.05), .11, 6).bar(stay(.07), stay(.112), .09, 6);
      G.set(...steel).bar(pole, stay(.945), .075, 5);
    }
    const back = [-15.3, 21.8, s * 25];
    G.set(...steel).bar([-15.3, ground(-15.3, s * 25), s * 25], back, .12, 6);
  }
  // The stage is open to the lake. A second, lower membrane stretches between
  // the inclined arch and the curved white fascia above the water steps.
  const N = 36, arc = (i, t, dy = 0) => {
    const a = Math.PI * (i / N - .5), c = Math.cos(a);
    const x = 18.9 - 12.4 * c + t * (1.2 + 17.5 * c);
    const y = 17.55 + c * (9.4 - 4.25 * t - 6.1 * t * (1 - t));
    return [x, y + dy, 12.65 * Math.sin(a)];
  };
  skin(N, 14, arc);
  // The arch's outer chord stands clear of the cloth, also where it turns down at each end.
  const outside = k => {
    const [x, y, z] = arc(k, 0), a = Math.PI * (k / N - .5);
    return [x - .25, y + .53 * Math.cos(a), z + .54 * Math.sin(a)];
  };
  for (let i = 0; i < N; i++) {
    const a = arc(i, 1), b = arc(i + 1, 1), d = arc(i, 1, -1.04), e = arc(i + 1, 1, -1.04);
    C.set(...cloth).quad(a, b, e, d);
    G.set(...steel).bar(a, b, .06, 4, 1, true).bar(d, e, .06, 4, 1, true);
    if (i % 3 === 0 && i > 0) {
      const k = 14.59 / Math.hypot(d[0] - 10.73, d[2]), foot = [10.73 + (d[0] - 10.73) * k, 15.65, d[2] * k];
      G.set('#69665c', .55, .45).bar(d, foot, .012, 3).cyl(foot[0], 15.68, foot[2], .085, .06, 6);
    }
    const p = arc(i, 0), q = arc(i + 1, 0), r = outside(i), t = outside(i + 1);
    G.set('#6f6d64', .55, .45).bar(p, q, .115, 5, 1, true).bar(r, t, .095, 5, 1, true).bar(i & 1 ? r : p, i & 1 ? q : t, .055, 4);
  }
  for (const s of [-1, 1]) {
    G.set(...stone).box(19.45, 15.25, 12.65 * s, 2.6, 4.7, 1.4);
    G.set(...cloth).box(20.3, 16.63, 12.3 * s, .5, 2.15, 1);
  }
  // The lighting bridge hangs behind the stage arch.
  G.set('#4c4942', .62, .4);
  for (const y of [26.4, 27.65]) G.box(5.4, y, 0, .16, .12, 17.6);
  for (let k = -8; k <= 8; k++) {
    G.box(5.4, 27, k * 1.09, .11, 1.3, .09);
    if (!(k % 4)) G.bar([5.4, 27.65, k * 1.09], [5.4, [29.37, 30.27, 31.09][Math.abs(k) / 4], k * 1.09], .045);
    if (k < 8) G.cyl(5.4, 26.98, (k + .5) * 1.09, .15, .47, 6, 1, 0, 0, 1.1);
  }

  // The apron and its five concentric steps share a centre. At y=15.5
  // the measured radius is 14.97 m and each 17 cm drop adds about 32 cm.
  const edgeOf = (r, a, y) => [10.73 + r * Math.cos(a), y, r * Math.sin(a)];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40 - .5) * 2.1, b = ((i + 1) / 40 - .5) * 2.1;
    G.set('#8b6c4b', .88, 0, 0, 5).tri([10.73, 15.65, 0], edgeOf(14.72, b, 15.65), edgeOf(14.72, a, 15.65));
    for (let k = 0; k < 6; k++) {
      const y = 15.65 - .175 * k, h = k === 5 ? 12.8 : y - .175, r = 14.72 + .33 * k;
      G.set(...(k === 5 ? wet : stone)).quad(edgeOf(r, a, y), edgeOf(r, b, y), edgeOf(r, b, h), edgeOf(r, a, h));
      if (k < 5) G.quad(edgeOf(r, a, h), edgeOf(r, b, h), edgeOf(r + .33, b, h), edgeOf(r + .33, a, h));
    }
  }
  const xb = 10.73 + 14.72 * Math.cos(1.05), zb = 14.72 * Math.sin(1.05);
  G.set('#8b6c4b', .88, 0, 0, 5).box(9.4, 15.2, 0, 2.66, .9, 2 * zb);
  for (const s of [-1, 1]) {
    G.tri([10.73, 15.65, 0], [10.73, 15.65, s * zb], [xb, 15.65, s * zb]);
    G.set(...stone).box((xb + 8.07) / 2, 14.5, s * (zb + .2), xb - 8.07, 2.3, .4).set('#8b6c4b', .88, 0, 0, 5);
  }

  // Level paths either side of the stage. The terrain grid slopes into the
  // pond here. Carry the paving out to the surveyed lip with two shallow steps.
  for (const s of [-1, 1]) {
    const shore = lip(s);
    const pt = (i, d, y) => [shore[i][1] - d, y, s * shore[i][0]];
    for (let i = 1; i < shore.length; i++) {
      const strip = (d, y, u, h) => G.quad(pt(i - 1, d, y), pt(i, d, y), pt(i, u, h), pt(i - 1, u, h));
      G.set(...wet); strip(0, 12.8, 0, 14.77); G.set(...stone); strip(0, 14.77, .42, 14.77);
      strip(.42, 14.77, .42, 14.94); strip(.42, 14.94, .85, 14.94); strip(.85, 14.94, .85, 15.11);
      G.set('#b6ac9c', .91, 0, 0, 15); strip(.85, 15.11, 7.5, 15.11); strip(7.5, 15.11, 7.5, 13);
      if (i === shore.length - 1 || i === 1) {
        const k = i === 1 ? 0 : i;
        G.quad(pt(k, .85, 13), pt(k, .85, 15.11), pt(k, 7.5, 15.11), pt(k, 7.5, 13));
      }
      if (i < shore.length - 1) {
        const [x, y, z] = pt(i, 1.36, 15.11);
        G.set('#272a27', .5, .4).cyl(x, y + .41, z, .115, .82, 6).dome(x, y + .9, z, .11, 6, 3);
        G.set('#deded6', .42, 0, .18).cyl(x, y + .86, z, .1, .08, 6);
      }
    }
  }

  // Curved dark seat banks with four radial aisles. The membrane hides the exact
  // layout from the survey, so the rows follow the rise between the pit and rim.
  const rows = 15, seat = (r, a, y) => [10.73 - r * Math.cos(a), y, r * Math.sin(a)];
  for (let k = 0; k < rows; k++) {
    const r = 10.1 + k * .93, y = 15.2 + k * .34;
    for (let j = 0; j < 30; j++) {
      const a = (j - 15) * .076, b = a + .076;
      G.set(...stone).quad(seat(r, a, y), seat(r + .93, a, y), seat(r + .93, b, y), seat(r, b, y))
        .quad(seat(r, a, y - .4), seat(r, a, y), seat(r, b, y), seat(r, b, y - .4));
      if (k === rows - 1) G.quad(seat(r + .93, a, y), seat(r + .93, a, y - 3), seat(r + .93, b, y - 3), seat(r + .93, b, y));
      if (j === 0 || j === 29) {
        const e = j === 0 ? a : b;
        G.quad(seat(r, e, y), seat(r + .93, e, y), seat(r + .93, e, y - 3), seat(r, e, y - 3));
      }
    }
    for (let j = 0; j < 5; j++) {
      const lo = (j - 2.5) * .456 + .66 / r, hi = (j - 1.5) * .456 - .66 / r;
      const count = Math.round(r * (hi - lo) / .53), step = (hi - lo) / count;
      G.set('#282f31', .6, .15);
      for (let i = 0; i < count; i++) {
        const a = lo + step * i, b = a + .94 * step;
        G.quad(seat(r + .62, a, y), seat(r + .76, a, y + .86), seat(r + .76, b, y + .86), seat(r + .62, b, y))
          .quad(seat(r + .3, a, y + .42), seat(r + .7, a, y + .42), seat(r + .7, b, y + .42), seat(r + .3, b, y + .42));
      }
      if (j && !(k % 2)) {
        const a = lo - .66 / r;
        G.set('#414449', .5, .6).bar(seat(r, a, y), seat(r, a, y + .95), .038);
        if (k + 2 < rows) G.bar(seat(r, a, y + .95), seat(r + 1.86, a, y + 1.63), .04, 4, 1, true);
      }
    }
  }
  G.pop(); C.pop();
  add(C, 0, 0, 0).name = 'tennessee_amphitheater_canopy';
  add(G, 0, 0, 0).name = 'tennessee_amphitheater';
}

// Clinch Avenue viaduct: concrete arches along both sides, one of them open over the park road
function viaduct(W, add) {
  const d = W.city.decks.filter(q => /Clinch/.test(q[3] || '')).sort((a, b) => b[0].length - a[0].length)[0]; if (!d) return; const G = new Geo(), P = []; let L = 0; for (let i = 0; i < d[0].length; i += 3) { const q = [d[0][i] / 10, d[0][i + 2] / 10, d[0][i + 1] / 10]; if (i) { const p = P.at(-1); L += Math.hypot(q[0] - p[0], q[2] - p[2]); } P.push([...q, L]); }
  const at = s => { let i = 0; while (i < P.length - 2 && P[i + 1][3] < s) i++; const a = P[i], b = P[i + 1], t = (s - a[3]) / (b[3] - a[3]), l = b[3] - a[3]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (b[0] - a[0]) / l, (b[2] - a[2]) / l]; }, hw = d[1] / 20, CON = '#bdb29c', tint = ['#a8733a', '#4a7a74', '#b9ad93', '#9c5a3a', '#4a7a74', '#a8733a', '#b9ad93'];
  const V = (s, o, y, sd) => { const p = at(s); return [p[0] - p[4] * o * sd, y, p[2] + p[3] * o * sd]; }, piers = [50, 68, 86, 105.5, 141, 160.5, 180, 199.5], open = 3;
  for (const sd of [1, -1]) {
    const F = (a, b, c, e) => sd > 0 ? G.quad(a, b, c, e) : G.quad(e, c, b, a);
    piers.forEach((s, k) => { const p = at(s), y = p[1], o = hw + 1.35, q = V(s, o, 0, sd), gy = Math.min(W.groundAt(q[0], q[2]), W.groundAt(...[V(s, hw + 3.4, 0, sd)].flatMap(v => [v[0], v[2]]))) - .5, a = Math.atan2(-p[4], p[3]); if (y - gy < 3) return; G.set(CON, .93, 0, 0, 15).push(q[0], 0, q[2], 0, a).box(0, (gy + y - 1) / 2, 0, 2.1, y - 1 - gy, 3).box(0, gy + 1, sd * .15, 2.7, 1.9, 3.5).box(0, y - 1.5, sd * .1, 2.5, .45, 3.3).pop(); });
    for (let k = 0; k + 1 < piers.length; k++) { const a = piers[k], b = piers[k + 1], n = k === open ? 22 : 14, o1 = hw + 2.45, o0 = k === open ? 0 : hw + 1.05; let pv = null; for (let i = 0; i <= n; i++) { const t = i / n, s = a + (b - a) * t, y = at(s)[1], g = (q => W.groundAt(q[0], q[2]))(V(s, hw + 2.6, 0, sd)), sp = Math.max(k === open ? 16.2 : Math.min(g + 2.2, y - 4.2), 14), ya = sp + (y - 2.05 - sp) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) ** .9, c = [s, y, ya, g - .6]; if (pv) { const [s0, y0, a0, g1] = pv; G.set(CON, .93, 0, 0, 15); F(V(s0, o1, a0, sd), V(s, o1, ya, sd), V(s, o1, y - .7, sd), V(s0, o1, y0 - .7, sd)); G.set(tint[k], .88, 0, 0, 15); F(V(s0, o0, a0, sd), V(s, o0, ya, sd), V(s, o1, ya, sd), V(s0, o1, a0, sd)); if (k !== open) G.set('#6b6458', .95, 0, 0, 15), F(V(s0, o0, g1, sd), V(s, o0, c[3], sd), V(s, o0, ya, sd), V(s0, o0, a0, sd)); G.set('#cbc1ab', .9, 0, 0, 15).bar(V(s0, o1 + .05, a0, sd), V(s, o1 + .05, ya, sd), .2, 4); } pv = c; } }
    // walk, cornice and balustrade on top
    for (let s = 49; s < 200.5; s += 3.03) { const s1 = s + 3.03, p = at(s), q = at(s1), T4 = (o, h, s2) => V(s2, o, at(s2)[1] + h, sd); G.set('#b7ad99', .93, 0, 0, 15); F(T4(hw - .2, -.02, s1), T4(hw - .2, -.02, s), T4(hw + 2.75, -.02, s), T4(hw + 2.75, -.02, s1)); F(T4(hw + 2.75, -.72, s), T4(hw + 2.75, -.72, s1), T4(hw + 2.75, -.02, s1), T4(hw + 2.75, -.02, s)); F(T4(hw + 2.4, -.72, s), T4(hw + 2.4, -.72, s1), T4(hw + 2.75, -.72, s1), T4(hw + 2.75, -.72, s)); const m = T4(hw + 2.5, 0, s), a = Math.atan2(-p[4], p[3]); G.set('#c6bca7', .92, 0, 0, 15).bar(T4(hw + 2.5, 1.02, s), T4(hw + 2.5, 1.02, s1), .17, 4).bar(T4(hw + 2.5, .1, s), T4(hw + 2.5, .1, s1), .14, 4).push(m[0], m[1], m[2], 0, a).box(0, .55, 0, .42, 1.2, .42).pop(); for (let k = 1; k < 7; k++) { const b = T4(hw + 2.5, .55, s + k * 3.03 / 7); G.box(b[0], b[1], b[2], .15, .86, .15, 0, a, 0); } void q; }
  }
  add(G, 0, 0, 0).name = 'clinch_avenue_viaduct';
}

// brick belfry with a slate spire
function spire(G, x, y, z, ry, w, h, sh, brick, slate, trim) {
  G.push(x, y, z, 0, ry); G.set(brick, .92, 0, 0, 16).box(0, h / 2, 0, w, h, w); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.box(a * w * .47, h * .42, b * w * .47, w * .24, h * .84, w * .24);
  for (let k = 0; k < 4; k++) { G.push(0, 0, 0, 0, k * Math.PI / 2); G.set(trim, .85, 0, 0, 15).box(0, h * .8, w * .5, w * .44, h * .27, .22).set('#2b2723', .9).box(-w * .1, h * .79, w * .5 + .06, w * .15, h * .22, .2).box(w * .1, h * .79, w * .5 + .06, w * .15, h * .22, .2).set('#2b2723', .6).box(0, h * .36, w * .5 + .03, w * .18, h * .2, .1); G.pop(); }
  G.set(trim, .85, 0, 0, 15).box(0, h * .62, 0, w * 1.05, .35, w * 1.05).box(0, h - .1, 0, w * 1.12, .55, w * 1.12); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.cyl(a * w * .47, h + 1.1, b * w * .47, w * .11, 2.2, 6, .15);
  G.set(slate, .8, 0, 0, 8).lathe([[w * .56, h], [w * .43, h + sh * .16], [w * .02, h + sh]], 8).set('#8f8a7c', .4, .7).bar([0, h + sh - .2, 0], [0, h + sh + 2.2, 0], .07, 4).bar([-.6, h + sh + 1.5, 0], [.6, h + sh + 1.5, 0], .06, 4); G.pop();
}
// a gabled nave roof over existing walls, ridge along its length
function gable(G, a, b, w, y, r, col) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, q = (p, o, h) => [p[0] - dz * o, y + h, p[1] + dx * o]; G.set(col, .85, 0, 0, 8); for (const s of [1, -1]) { const A = q(a, s * w, 0), B = q(b, s * w, 0), C = q(b, 0, r), D = q(a, 0, r); if (s > 0) G.quad(A, B, C, D); else G.quad(D, C, B, A); } G.set('#7d5546', .92, 0, 0, 16).tri(q(a, w * .96, 0), q(a, 0, r - .2), q(a, -w * .96, 0)).tri(q(b, -w * .96, 0), q(b, 0, r - .2), q(b, w * .96, 0)); }

// The brick plaza between the two white towers on Summit Hill: four round planters, a sunken stair behind a parapet, benches on the planters' rims
function summit(W, add) {
  const G = new Geo(), g = W.groundAt, con = (c = '#a89f90') => G.set(c, .92, 0, 0, 15);
  for (const [x, z, r] of SUMMIT) { const y = Math.min(g(x + r, z), g(x - r, z), g(x, z + r), g(x, z - r)) - .2, h = g(x, z) + .55 - y; con().cyl(x, y + h / 2, z, r, h, 28, 1.02); con('#b9b0a1').tor(x, y + h, z, r - .06, .11, 6, 28, Math.PI / 2); G.set('#2a2019', 1, 0, 0, 0).cyl(x, y + h - .02, z, r - .2, .08, 28); }
  // the stair down to the garage: a dark well, treads, and a parapet on three sides with a steel rail
  { const x = 34, z = -408.6, y = g(x, z), a = .42; G.push(x, 0, z, 0, a); const L = 14.6, w = 4.2; con(); G.box(0, y + .3, -w / 2, L, 1.3, .28).box(0, y + .3, w / 2, L, 1.3, .28).box(L / 2, y + .3, 0, .28, 1.3, w); G.set('#15130f', 1, 0, 0, 0).box(.6, y + .035, 0, L - 1.6, .05, w - .3); for (let i = 0; i < 5; i++) con(i & 1 ? '#8d8578' : '#99907f').box(-L / 2 + .3 + i * .34, y + .16 - i * .028, 0, .34, .05, w - .3); G.set('#3a3f42', .5, .6, 0, 5); for (const s of [-1, 1]) { G.bar([-L / 2, y + 1.35, s * w / 2], [L / 2, y + 1.35, s * w / 2], .045, 6); for (let k = 0; k <= 8; k++) G.bar([-L / 2 + k * L / 8, y + .9, s * w / 2], [-L / 2 + k * L / 8, y + 1.35, s * w / 2], .03, 5); } G.pop(); }
  add(G, 0, 0, 0).name = 'summit_hill_plaza';
}
export function buildPlaces(W, add) {
  amphitheater(W, add); viaduct(W, add); henley(W, add); railBridges(W, add); civic(W, add); courtyard(W, add); cityCountyArc(add); cityCountyPortico(add, W); cityCountyTower(add); summit(W, add); crossover(W, add); convention(W, add); courtBlock(W, add); gayStreet(W, add); hillFlats(W, add); church(W, add); depot(W, add); garages(W, add); busStation(W, add); plaza(W, add);
  { const G = new Geo(); gable(G, [-94, -488], [-79, -456], 9.6, 52, 8.5, '#68716f'); spire(G, -99, W.groundAt(-99, -486) - .5, -484, -.42, 7.6, 28, 17, '#644639', '#5d6668', '#cfc7b8'); add(G, 0, 0, 0).name = 'immaculate_conception_church'; }
}
