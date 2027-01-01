// Things the aerial photo showed lying on the ground, built: railway tracks and freight cars, the marina, piers, pools, fountains, playgrounds, picnic tables, game-day tents.
import { playPlacement } from './ballCourts.js';
import * as T from 'three';
import { patch, propMat, Geo, rng, clamp } from './common.js';
import { theatreFountain } from './theatreFountain.js';
import { JETS } from './market.js';
import { heldSiding, lostTrack } from './depot.js';
import { clearTrack, crossingSpans } from './depotPlan.js';
import { HALF } from './world.js';
import { yardStock, freightBody } from './freight.js';
import { shoreWalls } from './shore.js';
import { neylandSignals, neylandTrack } from './neylandCrossing.js';
import { baslerFleet } from './baslerFleet.js';
import { baslerDecks } from './baslerDecks.js';
import { jonesPier } from './jonesPier.js';
import { neylandLanding, pavilionPier } from './neylandLanding.js';
import { riverLookout } from './riverLookout.js';
import { southPier, southSlips, southSlipBoats } from './southSlips.js';
import { landingDock, landingPier } from './landingDock.js';
import { cruiser, midriverCruiser, openRiverBoat } from './flotilla.js';

const ring = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i] / 10, r[i + 1] / 10]); return o; };
const mid = P => P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]);
const wall = (g, P, y0, y1, t) => { let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } const s = A > 0 ? 1 : -1; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const nx = (b[1] - a[1]) / L * s, nz = -(b[0] - a[0]) / L * s, ya = y1(a[0], a[1]), yb = y1(b[0], b[1]), o = [a[0] + nx * t, a[1] + nz * t], q = [b[0] + nx * t, b[1] + nz * t]; g.quad([a[0], y0, a[1]], [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], y0, b[1]]); g.quad([a[0], ya, a[1]], [o[0], ya, o[1]], [q[0], yb, q[1]], [b[0], yb, b[1]]); g.quad([o[0], ya, o[1]], [o[0], ya - 2, o[1]], [q[0], yb - 2, q[1]], [q[0], yb, q[1]]); } };
const flat = (P, y) => { const s = new T.Shape(P.map(p => new T.Vector2(p[0], -p[1]))), g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };

// World's Fair Park's jet court: flush paving in rings and spokes, slots that spray, no basin
function court(W, G, cx, cz, R0, jets) {
  let y = -99; for (let i = 0; i < 16; i++) y = Math.max(y, W.walkAt(cx + Math.cos(i * .3927) * R0, cz + Math.sin(i * .3927) * R0)); y += .05;
  const N = 32, ringBand = (r0, r1, f) => {
    const P = (r, t) => [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r];
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.2832, b = (i + 1) / N * 6.2832;
      f(i);
      // At the center both inner corners coincide. Emit only the visible triangle.
      if (r0 === 0) G.tri([cx, y, cz], P(r1, b), P(r1, a));
      else G.quad(P(r0, b), P(r1, b), P(r1, a), P(r0, a));
    }
  };
  const TAN = ['#8f7f67', '#a3947b', '#85765f', '#9b8d76'], GR = ['#6f695f', '#8a8478']; ringBand(R0 - .5, R0, () => G.set('#b3ab9c', .9, 0, 0, 15)); ringBand(R0 * .62, R0 - .5, i => G.set(i % 4 ? TAN[i * 7 % 4] : GR[0], .9, 0, 0, 15)); ringBand(R0 * .56, R0 * .62, () => G.set('#6f6a61', .7, 0, 0, 15)); ringBand(R0 * .3, R0 * .56, i => G.set(i % 2 ? GR[1] : TAN[2], .45, 0, 0, 15)); ringBand(0, R0 * .3, i => G.set(GR[i % 2], .3, 0, 0, 15));
  G.set('#b3ab9c', .9, 0, 0, 15).cyl(cx, y - .4, cz, R0, .8, 32, 1, 0, 0, 0, true); G.set('#2c2c2a', .6, .4); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, x = cx + Math.cos(a) * R0 * .76, z = cz + Math.sin(a) * R0 * .76; G.box(x, y + .008, z, .5, .012, .12, -a); jets.push([x, y, z, a, [.28, .75, .28]]); }
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = R0 * .3 * Math.sqrt((i + .5) / 14); jets.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, a, [.42, 1.3 + (i * 7 % 5) * .3, .42]]); }
}

// ---- railway: rails as steel, sleepers cut into a ribbon, freight standing in the yard
function buildRailways(W, R, X, add, inst, out) {
  const g = new Geo(), p = [], uv = [], cars = [[], [], []], used = [], freight = new Map();
  // The ground grid slopes into Second Creek at both abutments beside the
  // boathouse. Meet the rail centers from railbridge.js at the survey heights.
  const creek = X.railbridges?.find(b => b[0][0] === -1564 && b[0][1] === 7898);
  function meetCreekBridge(row) {
    if (!creek) return;
    for (const i of [0, creek.length - 1]) {
      const [x, z, y] = creek[i];
      if (Math.hypot(row[0] - x / 10, row[1] - z / 10) > .01) continue;
      const q = creek[i ? i - 1 : 1], dx = q[0] - x, dz = q[1] - z;
      const l = Math.hypot(dx, dz) * (dx * row[2] + dz * row[3] < 0 ? -1 : 1);
      row[2] = dx / l; row[3] = dz / l;
      row.h = () => y / 10 - .02 - .26;
      row.joint = true;
    }
  }
  function fillBallast(a, b) {
    const edge = (r, o, base) => {
      const x = r[0] - r[3] * o, z = r[1] + r[2] * o;
      return [x, base ? Math.min(r.h(o), W.groundAt(x, z)) - .08 : r.h(o) + .06, z];
    };
    g.set('#685e51', .98, 0, 0, 15).quad(edge(a, -1.36), edge(a, 1.36), edge(b, 1.36), edge(b, -1.36));
    for (const o of [-1.36, 1.36]) {
      const [p0, q0] = o < 0 ? [a, b] : [b, a];
      g.quad(edge(p0, o), edge(q0, o), edge(q0, o, true), edge(p0, o, true));
    }
  }
  for (const [pts, dead, yard] of X.rails) { const P = ring(pts), s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = s[s.length - 1], at = d => { let k = 0; while (k < s.length - 2 && s[k + 1] < d) k++; const l = s[k + 1] - s[k] || 1, t = (d - s[k]) / l; return [P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t, (P[k + 1][0] - P[k][0]) / l, (P[k + 1][1] - P[k][1]) / l]; };
    const n = Math.max(1, Math.ceil(L / 6)), south = creek && pts.at(-2) === creek[0][0] && pts.at(-1) === creek[0][1];
    if (south) neylandSignals(g, W.groundAt);
    let last = null;
    for (let i = 0; i <= n + (south ? 1 : 0); i++) {
      // Keep the last 2.6 m below the corner of the adjacent footbridge.
      const d = south && i >= n ? (i === n ? L - 2.6 : L) : L * i / n;
      const [x, z, dx, dz] = at(d), row = [x, z, dx, dz, d];
      row.h = o => W.groundAt(x - dz * o, z + dx * o);
      if (south && i === n) row.h = () => 3.05;
      else if (i === 0 || i >= n) meetCreekBridge(row);
      // The paved crossing on Central draws its own rails between two cuts.
      const cut = k => { if (k <= 0) return last; if (k >= 1) return row; const e = last[4] + (d - last[4]) * k, [a, b, c, f] = at(e), r = [a, b, c, f, e]; r.h = o => W.groundAt(a - f * o, b + c * o); return r; };
      if (last && !lostTrack(x, z) && !(south && neylandTrack(g, last, row, W.groundAt))) for (const [from, to] of crossingSpans(last, row).map(k => k.map(cut))) {
        const v = (r, o) => { const y = r.h(o) + .1; p.push(r[0] - r[3] * o, y, r[1] + r[2] * o); uv.push(o, r[4]); };
        v(from, -1.4); v(from, 1.4); v(to, 1.4); v(from, -1.4); v(to, 1.4); v(to, -1.4);
        g.set(dead ? '#6b4a35' : '#8d8a84', dead ? .8 : .32, dead ? .3 : .85);
        for (const o of [-.75, .75]) {
          const a = [from[0] - from[3] * o, from.h(o) + .26, from[1] + from[2] * o], b = [to[0] - to[3] * o, to.h(o) + .26, to[1] + to[2] * o];
          g.bar(a, b, .065);
        }
        if (from.joint || to.joint) fillBallast(from, to);
      }
      last = row;
    }
    if (yard && L > 70) { const road = q => { const [x, z] = at(Math.max(0, Math.min(L, q))), c = W.cell(x, z); return c >= 0 && W.cost0[c] && W.cost0[c] < 13; }; /* no car stands across a street */ let d = 12 + R() * 40; while (d < L - 20) { const run = 3 + (R() * 11 | 0), kind = (R() * 3) | 0; for (let k = 0; k < run && d < L - 14; k++, d += 16.6) { const a = at(d), b = at(d + 11); const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, c = W.cell(x, z); if (c < 0 || W.surfAt(x, z) - W.groundAt(x, z) > 2.5 || (W.cost0[c] && W.cost0[c] < 13) || [-3, 1, 9, 14].some(q => road(d + q)) || Math.hypot(x - 80, z + 322) < 260 || used.some(u => Math.hypot(u[0] - x, u[1] - z) < 4)) continue; used.push([x, z]); const held = heldSiding(x, z) || clearTrack(x, z), y = W.groundAt(x, z), t = R() < .8 ? kind : (R() * 3) | 0;
            // Draw the original tint even when replacing a car so the
            // rest of the yard and the marina retain their seeded layout.
            const tint = t === 2 ? ['#1d1e20', '#d9d6cc', '#2c2a28'][R() * 3 | 0] : t ? ['#8d8f8c', '#a39b8a', '#6d7173', '#b8b2a2'][R() * 4 | 0] : ['#54291f', '#613225', '#33473c', '#94703a', '#34435a', '#642d23'][R() * 6 | 0];
            if (held) continue;
            const kindAtSite = yardStock(x, z);
            if (kindAtSite === null) continue;
            const pose = [x, y + .3, z, Math.atan2(b[0] - a[0], b[1] - a[1]), 1];
            if (kindAtSite) {
              if (!freight.has(kindAtSite)) freight.set(kindAtSite, []);
              freight.get(kindAtSite).push(pose);
            } else cars[t].push([...pose, tint]);
            const ux = b[0] - a[0], uz = b[1] - a[1], l = Math.hypot(ux, uz); for (let q = -7; q <= 7; q += 1) for (const o of [-1.2, 0, 1.2]) { const i = (x + ux / l * q - uz / l * o + HALF) >> 1, j = (z + uz / l * q + ux / l * o + HALF) >> 1; if (i >= 0 && j >= 0 && i < 1024 && j < 1024) W.surf[j * 1024 + i] = Math.max(W.surf[j * 1024 + i], y + (kindAtSite ? 4.8 : 4.2)); } } d += 30 + R() * 120; } } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aT', new T.Float32BufferAttribute(uv, 2)); const nn = new Float32Array(p.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; G.setAttribute('normal', new T.BufferAttribute(nn, 3)); const m = new T.Mesh(G, patch(new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .4, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), { vpars: 'attribute vec2 aT; varying vec2 vT;', v: { begin_vertex: 'vT=aT;' }, fpars: 'varying vec2 vT;', f: { color_fragment: 'float i=floor(vT.y/.62); float h=h21(vec2(i,3.)); float e=fwidth(vT.y); float a=(1.-smoothstep(.12,.135+e,abs(mod(vT.y,.62)-.31)))*step(abs(vT.x+(h-.5)*.12),1.27); a=mix(a,.42,smoothstep(.12,.4,e)); diffuseColor.rgb=vec3(.085,.062,.046)*(.6+.9*h)*(.7+.6*vn(vT*vec2(9.,30.))); diffuseColor.a=a*(1.-.8*smoothstep(.93,1.,h)*step(e,.2));' } })); m.receiveShadow = true; m.renderOrder = 1; out.add(m); add(g);
  const truck = g2 => { for (const z of [-5, 5]) { g2.set('#2a2624', .8, .4).box(0, .55, z, 1.9, .3, 2.6); for (const d of [-.85, .85]) for (const x of [-.75, .75]) g2.set('#4b3a2e', .6, .6).cyl(x, .48, z + d, .46, .12, 12, 1, 0, 0, Math.PI / 2); } return g2.set('#2a2624', .8, .4).box(0, .95, 0, 1.1, .3, 14.6).box(0, .9, 7.7, .3, .25, .9).box(0, .9, -7.7, .3, .25, .9); };
  const bx = truck(new Geo()); bx.set('#ffffff', .78, .15, 0, 5).box(0, 2.65, 0, 2.9, 3.1, 14.4).set('#cfcfcf', .7, .3, 0, 5); for (let i = -9; i <= 9; i++) if (Math.abs(i) > 1) for (const s of [-1, 1]) bx.box(s * 1.48, 2.65, i * .76, .08, 2.9, .1); for (const s of [-1, 1]) bx.set('#e6e6e6', .75, .2, 0, 5).box(s * 1.5, 2.55, 0, .1, 2.7, 2.3).set('#bbbbbb', .5, .7).box(s * 1.57, 2.55, .9, .05, 2.5, .08); bx.set('#b7b7b7', .6, .5, 0, 5).box(0, 4.24, 0, 3, .1, 14.5); inst(bx, cars[0]);
  const hp = truck(new Geo()); for (const s of [-1, 1]) hp.set('#ffffff', .75, .2, 0, 5).box(s * 1.35, 2.9, 0, .16, 2.4, 13.6); hp.set('#dddddd', .8, .2, 0, 5).box(0, 2.9, 6.7, 2.7, 2.3, .16).box(0, 2.9, -6.7, 2.7, 2.3, .16).box(0, 1.5, 0, 1.6, .9, 11).set('#1c1a18', 1, 0, 0, 5).box(0, 3.75, 0, 2.6, .5, 13.2); for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) hp.set('#cccccc', .7, .3).box(s * 1.47, 2.9, i * 1.25, .1, 2.3, .14); inst(hp, cars[1]);
  const tk = truck(new Geo()); tk.set('#ffffff', .78, .1, 0, 5).cyl(0, 2.6, 0, 1.42, 12.4, 18, 1, Math.PI / 2).sph(0, 2.6, 6.2, 1.42, 16, 8, 1).sph(0, 2.6, -6.2, 1.42, 16, 8, 1).set('#9a9a9a', .5, .6).cyl(0, 4.1, 0, .55, .5, 10).box(0, 4.05, 0, 1.1, .06, 3.2); inst(tk, cars[2]);
  for (const [kind, poses] of freight) inst(freightBody(truck(new Geo()), kind), poses);
}

// ---- marina: the white hulls the photo caught, and the piers they lie at
function buildMarina(W, R, X, add, inst, two) {
  const L = [[], []];
  function pontoon(cover) {
    const pt = new Geo();
    for (const x of [-.95, .95]) {
      pt.set('#aeb4b8', .3, .85).cyl(x, .03, 0, .38, 6.55, 10, 1, Math.PI / 2)
        .cyl(x, .12, 3.48, .38, .61, 10, .22, Math.PI / 2 + .32);
    }
    pt.set('#d8d3c6', .8).box(0, .48, 0, 2.6, .18, 7.2);
    for (const d of [-1, 1]) {
      pt.set('#6b8188', .55, .3).box(d * 1.24, .94, 0, .08, .74, 6.4);
      pt.set('#c9ccd0', .35, .8).box(d * 1.24, 1.31, 0, .12, .08, 6.45);
      for (const z of [-1.65, 1.93]) pt.box(d * .79, .84, z, .81, .55, 2.07);
      for (const z of [-1, 1]) pt.bar([d * 1.21, 1.29, z * 1.76 - .5], [d * 1.14, 2.61, z * 1.23 - .5], .066);
      pt.set(cover, .8).quad([0, 2.82, -2.46], [0, 2.82, 1.46], [d * 1.34, 2.57, 1.46], [d * 1.34, 2.57, -2.46]);
    }
    return pt;
  }
  // Bright patches checked against the 2025-10-11 NAIP image. Key by the baked
  // decimeter centers so a boat tied up next to a pier can still be drawn.
  const fixedStructures = new Set([
    '-45,7833', '507,8381', '617,8425', '1144,9028', // rail bridge
    '5584,5696', '5653,5892', '5698,6015', '2589,7567', '2648,7669', // Gay & Henley
    '3939,4345', '4096,4271', '4379,4145', // Volunteer Landing dock
    '7557,2483', '8076,2299', '8152,2270', '8959,1795', '9165,1890', // marina slips & roof
    '6335,3145', '6271,3144', '6206,3175', // landing and gangway
    '-744,7253', '-972,7484', '-1062,7573', // riverside boardwalk
    '-1456,8141', '-1553,8288', '-1673,8417', // boathouse & dock
    '9515,3233', '432,9639', '-143,10217', // south bank pier and slips
  ]);
  const underway = [], open = [], slips = X.piers.some(southPier);
  for (const [x, z, a, l, w] of X.boats) {
    const len = clamp(l / 10, 5.5, 17), wd = clamp(w / 10, 1.9, 5.2), t = len < 8.5 && R() < .55 ? 1 : 0;
    if (w > 70) continue;
    const an = Math.PI / 2 - a / 100 + (R() < .5 ? Math.PI : 0), k = len / (t ? 7.2 : 10.4);
    const tint = ['#ffe6cf', '#ffffff', '#ffffff', '#b8c8d6', '#f2e6d9', '#e9e4d6'][R() * 6 | 0];
    // Filter after the random draws to keep the rest of the scenery stable.
    if (fixedStructures.has(x + ',' + z)) continue;
    // One detection runs across a finger. Place it in the measured berth below.
    if (slips && x === -66 && z === 10230) continue;
    if (x === -1611 && z === 9431) {
      open.push([-160.84, 0, 943.10, Math.PI - .588, 1]);
      continue;
    }
    if (x === -936 && z === 8733) {
      underway.push([-93.37, 0, 872.03, Math.PI - .245, 1, '#ffffff']);
      continue;
    }
    L[t].push([x / 10, 0, z / 10, an, [clamp(wd / (t ? 2.6 : 3.3), .74, 1.35), t ? 1 : clamp(k, .8, 1.35), k], tint]);
  }
  if (slips) {
    const [cabins, pontoons] = southSlipBoats();
    L[0].push(...cabins);
    inst(pontoon('#bac1c0'), pontoons, two);
  }
  add(baslerFleet(), two);
  inst(cruiser(0, false), L[0], two);
  inst(pontoon('#405a65'), L[1], two);
  if (underway.length) inst(midriverCruiser(), underway, two);
  if (open.length) inst(openRiverBoat(), open, two);
  const g = new Geo();
  riverLookout(g, W);
  jonesPier(g, W);
  neylandLanding(g);
  baslerDecks(g);
  for (const r of X.piers) {
    const P = ring(r);
    if (P.length < 3) continue;
    if (southPier(r)) { southSlips(g, P, flat); continue; }
    if (landingPier(r)) { landingDock(g, P, flat); continue; }
    const [cx, cz] = mid(P), y = W.groundAt(cx, cz) > 2.5 ? W.groundAt(cx, cz) + .15 : 1.05, f = flat(P, y); g.set('#8f7a5f', .85, 0, 0, 3).add(f.toNonIndexed()); g.set('#5d4b3a', .9); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); g.quad([a[0], y, a[1]], [a[0], y - .5, a[1]], [b[0], y - .5, b[1]], [b[0], y, b[1]]); for (let d = 1.5; d < l; d += 5) { if (pavilionPier(r) && (l < 4 || (i === 0 ? l - d : d) < 3.4)) continue; const t = d / l; g.cyl(a[0] + (b[0] - a[0]) * t, y - .4, a[1] + (b[1] - a[1]) * t, .16, 3, 7); } } }
  add(g, two);
}

// ---- pools and fountains
function buildPoolsAndFountains(W, R, X, add, two, out, M, Q, up) {
  const g = new Geo(), pools = [], basins = [], jets = [];
  for (const r of X.pools) { const P = ring(r), [cx, cz] = mid(P), y = Math.max(W.groundAt(cx, cz), W.surfAt(cx, cz) < 100 ? W.surfAt(cx, cz) : 0) + .08; pools.push(flat(P, y)); g.set('#d9d2c3', .8, 0, 0, 5); wall(g, P, y - .1, () => y + .1, .6); for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = 7 + R() * 5, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (Math.abs(W.surfAt(x, z) + .08 - y) > .8) continue; g.push(x, y, z, 0, R() * 6.28, 0).set(R() < .4 ? '#ff7a1f' : '#f1ede2', .8).box(0, .32, 0, .6, .07, 1.7).box(0, .6, -.75, .6, .07, .7, .8).pop(); } }
  theatreFountain(g);
  for (const r of X.fountains) { const P = ring(r), [cx, cz] = mid(P), y = W.groundAt(cx, cz) + .25, rad = Math.max(...P.map(p => Math.hypot(p[0] - cx, p[1] - cz))), is = (x, z) => Math.hypot(cx - x, cz - z) < 9;
    if (is(-269, 236)) { jets.push([cx, y - .1, cz, 0, [2.2, 4.2, 2.2]]); for (let i = 0; i < 5; i++) jets.push([cx + Math.cos(i * 1.26) * .7, y - .1, cz + Math.sin(i * 1.26) * .7, i, [1.3, 2.6, 1.3]]); continue; } // a plume out in the pond
    if (is(-308, 65)) { basins.push(flat(P, y - .2)); continue; } // the pond's rounded end, not a fountain
    if (is(JETS[0], JETS[1])) continue; // jets out of the paving: in market.js
    if (is(226.5, -196.8)) continue; // Krutch Park's play fountain: in krutchFixtures.js
    if (is(-365, -63)) { court(W, g, cx, cz, rad, jets); continue; }
    basins.push(flat(P, y)); g.set('#b8ad9a', .85, 0, 0, 5); wall(g, P, y - .4, () => y + .35, .4); const n = clamp(Math.round(rad * 1.2), 3, 9); for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = rad * .55; jets.push([cx + Math.cos(a) * d, y, cz + Math.sin(a) * d, a, [.7, clamp(rad * .35, 1.6, 3.4), .7]]); } jets.push([cx, y, cz, 0, [1.1, clamp(rad * .6, 2.6, 6), 1.1]]); }
  const pm = patch(new T.MeshStandardMaterial({ roughness: .12, color: '#ffffff' }), { vpars: 'varying vec2 vXZ;', v: { begin_vertex: 'vXZ=position.xz;' }, fpars: 'varying vec2 vXZ;', f: { color_fragment: 'float a=vn(vXZ*2.1+vec2(uTime*.5,0.)),b=vn(vXZ*2.1-vec2(0.,uTime*.6)+9.); float c=1.-smoothstep(0.,.14,abs(a-b)); diffuseColor.rgb=mix(vec3(.03,.24,.29),vec3(.09,.42,.46),a)+c*.16; totalEmissiveRadiance+=vec3(.02,.3,.36)*uNight*(.7+c);' } });
  for (const f of pools) { const m = new T.Mesh(f, pm); m.receiveShadow = true; out.add(m); }
  // fountain basins hold shallow, clouded water over pale stone, nothing like a painted swimming pool
  const bm = patch(new T.MeshStandardMaterial({ roughness: .1, color: '#ffffff' }), { vpars: 'varying vec2 vXZ;', v: { begin_vertex: 'vXZ=position.xz;' }, fpars: 'varying vec2 vXZ;', f: { color_fragment: 'float a=vn(vXZ*2.6+vec2(uTime*.6,0.)),b=vn(vXZ*2.6-vec2(0.,uTime*.7)+9.); diffuseColor.rgb=mix(vec3(.075,.105,.092),vec3(.17,.21,.185),fbm(vXZ*.8))+(1.-smoothstep(0.,.1,abs(a-b)))*.045; totalEmissiveRadiance+=vec3(.16,.13,.08)*uNight*(.3+.5*a);' } });
  for (const f of basins) { const m = new T.Mesh(f, bm); m.receiveShadow = true; out.add(m); }
  add(g, two);
  const jg = new T.CylinderGeometry(.75, .1, 1, 9, 6, true); jg.translate(0, .5, 0);
  { const p = jg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > .99 ? 1.25 : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (y > .99) p.setY(i, .82); } }
  const jm = patch(new T.MeshStandardMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .4 }), { vpars: 'varying vec3 vO;', v: { begin_vertex: 'vO=position;' }, fpars: 'varying vec3 vO;', f: { color_fragment: 'float a=atan(vO.z,vO.x); float s=vn(vec2(a*3.,vO.y*3.-uTime*3.2)); diffuseColor.rgb=vec3(.8,.86,.9); diffuseColor.a=smoothstep(.35,.8,s)*.6*(1.-vO.y*.5);' } });
  if (jets.length) { const I = new T.InstancedMesh(jg, jm, jets.length); jets.forEach(([x, y, z, a, s], i) => I.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(up, a), new T.Vector3(...s)))); out.add(I); }
}

// ---- playgrounds, picnic tables
function buildPlayAndTables(W, R, X, add, inst) {
  const g = new Geo(), cols = ['#ff7a1f', '#2f6ea3', '#e0b53a', '#3f8a58'];
  for (const r of X.play) { const [x, z, yaw] = playPlacement(...mid(ring(r)), R() * 6), y = W.groundAt(x, z); g.push(x, y, z, 0, yaw, 0); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.set('#4a5a66', .5, .5).cyl(i, 1.7, j, .07, 3.4, 7); g.set(cols[0], .7).box(0, 1.5, 0, 2.1, .1, 2.1).cyl(0, 3.8, 0, 1.75, 1, 4, .03, 0, Math.PI / 4).set(cols[1], .4).bar([1.1, 1.5, 0], [4, .25, 0], .3).set(cols[2], .6).box(-2.2, .8, 0, 1.6, .08, .7, 0, 0, .65).set('#4a5a66', .5, .5).bar([-1, 0, 4], [0, 2.6, 4], .06).bar([1, 0, 4], [0, 2.6, 4], .06).bar([-1, 0, 7.4], [0, 2.6, 7.4], .06).bar([1, 0, 7.4], [0, 2.6, 7.4], .06).bar([0, 2.6, 4], [0, 2.6, 7.4], .06); for (const d of [4.9, 6.4]) g.set('#777777', .5, .6).bar([0, 2.6, d - .25], [.3, .6, d - .25], .015).bar([0, 2.6, d + .25], [.3, .6, d + .25], .015).set(cols[3], .7).box(.3, .58, d, .25, .05, .6); g.pop(); }
  add(g);
  const t = new Geo(); t.set('#8a6f52', .85, 0, 0, 3).box(0, .75, 0, .85, .06, 1.8).box(.75, .45, 0, .3, .05, 1.8).box(-.75, .45, 0, .3, .05, 1.8).set('#5d5a55', .6, .5).bar([-.7, 0, .6], [.3, .75, .6], .035).bar([.7, 0, .6], [-.3, .75, .6], .035).bar([-.7, 0, -.6], [.3, .75, -.6], .035).bar([.7, 0, -.6], [-.3, .75, -.6], .035);
  inst(t, X.tables.map(([x, z]) => [x / 10, W.walkAt(x / 10, z / 10), z / 10, R() * 6.28, 1]));
}

// ---- game day: tents in the lots by the stadium
function buildGameDayTents(W, R, spots, curbParking, inst, two) {
  const g = new Geo(); for (const [x, z] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) g.set('#cfd2d4', .4, .8).cyl(x, 1.1, z, .035, 2.2, 6);
  const cloth = new Geo(); cloth.set('#ffffff', .92, 0, 0, 14);
  for (let i = 0; i < 4; i++) { cloth.push(0, 0, 0, 0, i * Math.PI / 2, 0); for (const e of [-1, 1]) { const q = (x, y, z) => [x * e, y, z], t = (a, b, c) => e > 0 ? cloth.tri(a, b, c) : cloth.tri(a, c, b); t(q(0, 3.2, 0), q(0, 2.5, .95), q(.9, 2.56, .95)); t(q(0, 2.5, .95), q(0, 2.24, 1.53), q(.9, 2.56, .95)); t(q(.9, 2.56, .95), q(0, 2.24, 1.53), q(1.53, 2.29, 1.53)); t(q(0, 2.24, 1.53), q(0, 1.99, 1.55), q(1.53, 2.03, 1.55)); t(q(0, 2.24, 1.53), q(1.53, 2.03, 1.55), q(1.53, 2.29, 1.53)); } cloth.pop(); }
  g.set('#d9d3c4', .85).box(0, .74, .5, 1.9, .05, .75).set('#8a8a8a', .5, .6).bar([-.8, 0, .5], [-.8, .74, .5], .03).bar([.8, 0, .5], [.8, .74, .5], .03).set('#c94f1c', .6).box(-.5, .93, .5, .5, .32, .35).set('#f2efe6', .6).box(.35, .88, .55, .3, .22, .3);
  const L = [], st = W.city.stadium;
  // the orange ones stand where the photo, taken on a game day, shows them
  for (let i = 0; i < W.cars.tents.length; i += 3) { const [x, z, a] = W.cars.tents.slice(i, i + 3); if (W.surfAt(x, z) - W.walkAt(x, z) < 2) L.push([x, W.walkAt(x, z), z, -a, 1, R() < .85 ? '#ff7417' : '#ffffff']); }
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (s[3] !== undefined) continue;
    const [x, z] = s, d = Math.hypot(x - st.cx, z - st.cz);
    if (d < 560 && d > 90 && R() < .07) {
      const colour = R() < .5 ? '#ff7417' : R() < .75 ? '#ffffff' : '#8d9296';
      // Keep the parked car opposite Alumni Memorial. Restore it after
      // the shuffle so every other car keeps its paint and body type.
      if (x === -551.2 && z === 693.8) curbParking.push(s);
      else L.push([x, W.walkAt(x, z), z, s[2], 1, colour]);
      spots.splice(i, 1);
    }
  }
  // The bright patch across Middle Drive is a low utility roof.
  const kept = L.filter(([x, , z]) => !W.parkingArtifact(x, z) && !W.inTraffic(x, z) &&
    !(x === -538.43 && z === 689.55));
  inst(g, kept.map(l => l.slice(0, 5)), two); inst(cloth, kept, two);
}

export function buildScenery(W, spots, curbParking = []) {
  const out = new T.Group(), R = rng(311), X = W.extra, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), up = new T.Vector3(0, 1, 0), S1 = new T.Vector3(1, 1, 1), C = new T.Color(), std = propMat(), two = propMat({ side: T.DoubleSide });
  const add = (g, m = std, cast = true) => { if (!g.p.length) return; const o = new T.Mesh(g.done(), m); o.castShadow = cast; o.receiveShadow = true; out.add(o); };
  const inst = (g, L, m = std) => { if (!L.length) return; const I = new T.InstancedMesh(g.done(), m, L.length); L.forEach(([x, y, z, a, s, c, tilt], i) => { I.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(tilt || 0, a, 0, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : S1.clone().multiplyScalar(s || 1))); I.setColorAt(i, C.set(c || '#ffffff')); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); out.add(I); };

  // creeks and ponds: stone walls around the water that city.js draws
  { const g = new Geo(); shoreWalls(g, W); add(g); }
  // Keep sub-builder order fixed so the shared rng(311) stream stays bit-identical.
  buildRailways(W, R, X, add, inst, out);
  buildMarina(W, R, X, add, inst, two);
  buildPoolsAndFountains(W, R, X, add, two, out, M, Q, up);
  buildPlayAndTables(W, R, X, add, inst);
  buildGameDayTents(W, R, spots, curbParking, inst, two);
  return out;
}
