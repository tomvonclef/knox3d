// Lawson McGhee Library, 500 West Church Avenue: a concrete frame of 1971
// with tall glazing, ribbed panels and drums of brown brick. The outline,
// roofs, drums and stair tower are measured on the 2016 survey, the north and
// east sides on photographs of 2019 and 2025. The south side is a guess.
// See references/locust-and-walnut.md for what is measured.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, roofTop, shade } from './crossover.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

// u runs from the west wall toward Walnut Street, v from the south wall. Church Avenue is at the north, v = -38.4.
const O = [77.5, 74.7], U = [.9092, -.4163];
export const place = (u, v) => [O[0] + u * U[0] - v * U[1], O[1] + u * U[1] + v * U[0]];
const EAST = 43.2, NORTH = -38.4, BAY = 6.35;

const CONCRETE = '#9d9080', RIBBED = '#a79b8a', BRICK = '#7a614c', COPING = '#968a7b', DARK = '#211f1d';
const GLASS = ['#1f2529', '#283036', '#323b41'], METAL = '#bcbab2', ROOF = '#a9a7a0';

// Heights in meters above the river
const TOP = 46.28, BEAM = 44.6, STRIP = 44.15, PANEL = 41.65, LOW = 41.3, FLOOR = 34.35, BASE = 32;
const TALL = 47.35, STAIR = 50.45;

// Brick masses that stand out from a wall: from and to along it, how far out, the corner's radius and the top
export const MASSES = {
  east: [[1.3, 5.8, 1.35, 1.3, LOW], [7.4, 11.9, 1.35, 1.3, LOW], [13.4, 17.9, 1.35, 1.3, LOW], [19.2, 24.9, 1.4, 1.35, TALL], [26.3, 35.7, 1.35, 1.3, LOW]],
  west: [[1.8, 5.8], [7, 11.2], [12.4, 16.6], [17.8, 22], [23.2, 27.4], [28.6, 32.8], [34, 37]].map(q => [...q, .9, .45, LOW]),
  south: Array.from({ length: 6 }, (_, k) => [k * BAY + 1.3, k * BAY + 5.6, .9, .45, LOW])
};
export const TOWER = { u: [13.3, 17.6], v: [-30.5, -39.7] };
// The entrance steps and the walls along the walk: x runs west along the north wall, z out from it
export const STEPS = { x: [30.6, 37.2], landing: 1.5, count: 6, rise: .175, tread: .34 };
const PLANTER = { z: 2.5, x: [.2, 25.2], top: 34.72 };

const box = (g, x0, x1, y0, y1, z0, z1) => g.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
const concrete = (g, k = 1) => g.set(shade(CONCRETE, k), .93, 0, 0, 15);
const brick = (g, k = 1) => g.set(shade(BRICK, k), .94, 0, 0, 16);
const SIDES = { north: [[EAST, NORTH], [0, NORTH]], east: [[EAST, 0], [EAST, NORTH]], west: [[0, NORTH], [0, 0]], south: [[0, 0], [EAST, 0]] };
const side = (g, name, draw) => face(g, ...SIDES[name].map(p => place(...p)), draw);

// A glazed opening: posts at the given shares of its width, rails at the given heights
function glazing(g, r, x0, x1, y0, y1, z, posts = [], rails = [], glow = .3) {
  const X = [0, ...posts, 1].map(t => x0 + (x1 - x0) * t), Y = [y0, ...rails, y1];
  for (let i = 1; i < X.length; i++) for (let j = 1; j < Y.length; j++) {
    const on = r() < glow ? -.24 : 0;
    g.set(on ? '#4a4032' : GLASS[Math.floor(r() * 3)], .08 + r() * .06, .5, on);
    g.quad([X[i - 1], Y[j - 1], z], [X[i], Y[j - 1], z], [X[i], Y[j], z], [X[i - 1], Y[j], z]);
  }
  g.set(DARK, .5, .3);
  X.forEach(x => box(g, Math.max(x0, x - .05), Math.min(x1, x + .05), y0, y1, z - .04, z + .07));
  Y.forEach(y => box(g, x0, x1, Math.max(y0, y - .045), Math.min(y1, y + .045), z - .04, z + .06));
}

// Concrete cast against corrugated forms
function ribbed(g, x0, x1, y0, y1, z, back) {
  g.set(shade(RIBBED, .86), .94, 0, 0, 0); box(g, x0, x1, y0, y1, back, z);
  g.set(RIBBED, .94);
  const n = Math.round((x1 - x0) / .155);
  for (let i = 0; i < n; i++) {
    const a = x0 + (i + .24) * (x1 - x0) / n, b = x0 + (i + .76) * (x1 - x0) / n, o = z + .035;
    g.quad([a, y0, o], [b, y0, o], [b, y1, o], [a, y1, o]);
    g.quad([a - .02, y0, z], [a, y0, o], [a, y1, o], [a - .02, y1, z]).quad([b, y0, o], [b + .02, y0, z], [b + .02, y1, z], [b, y1, o]);
  }
}

// A brick mass from a wall outward with rounded corners. inner: how far it runs back into the building
function mass(g, [x0, x1, out, R, top], inner = -.35, cap = true) {
  const r = Math.min(R, out - inner, (x1 - x0) / 2), n = 10, plan = [[x0, inner]];
  for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI / 2; plan.push([x0 + r + Math.cos(a) * r, out - r + Math.sin(a) * r]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - i / n * Math.PI / 2; plan.push([x1 - r + Math.cos(a) * r, out - r + Math.sin(a) * r]); }
  plan.push([x1, inner]);
  // flat walls between two open cylinders, whose own normals keep the corners smooth
  const wall = (points, y0, y1, grow = 0) => {
    const corner = p => Math.abs(p[0] - x0 - r) < r + grow - .001 && p[0] < x0 + r - .001 || Math.abs(p[0] - x1 + r) < r + grow - .001 && p[0] > x1 - r + .001;
    for (let i = 0; i < points.length; i++) {
      const p = points[i], q = points[(i + 1) % points.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < .001 || corner(p) || corner(q)) continue;
      g.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]);
    }
    for (const x of [x0 + r, x1 - r]) g.cyl(x, (y0 + y1) / 2, out - r, r + grow, y1 - y0, 40, 1, 0, 0, 0, true);
  };
  brick(g); wall(plan, BASE, top - (cap ? .28 : 0));
  if (cap) {
    const m = (x0 + x1) / 2, big = plan.map(([x, z]) => [x + Math.sign(x - m) * .04, z > inner ? z + .04 : z]);
    g.set(COPING, .93, 0, 0, 15); wall(big, top - .3, top, .04); roofTop(g, big, top, shade(COPING, 1.05));
  } else roofTop(g, plan, top, ROOF);
}

// The upper wall of the sides with brick below: a beam, a strip of windows and ribbed panels between columns
function upper(g, r, L, openings, masses) {
  concrete(g); box(g, 0, L, 44.87, TOP, -.7, 0);
  let x = 0;
  for (const [a, b] of [...openings, [L, L]]) { concrete(g, .98); if (a - x > .05) box(g, x, a, LOW - .3, 44.9, -.7, -.01); x = b; }
  for (const [a, b] of openings) {
    glazing(g, r, a, b, 44.3, 44.87, -.32, Array.from({ length: Math.round((b - a) / 2.2) - 1 }, (_, i, l = Math.round((b - a) / 2.2)) => (i + 1) / l));
    ribbed(g, a, b, PANEL - .1, 44.3, -.2, -.7);
  }
  concrete(g, .95); box(g, 0, L, 41.1, PANEL - .1, -.7, -.03);
  // behind the brick: concrete, with a slit window and a slim post in each gap
  concrete(g, .72); box(g, 0, L, BASE, 41.12, -.75, -.4);
  const low = masses.filter(m => m[4] === LOW);
  masses.slice(1).forEach((m, i) => {
    const a = masses[i][1], b = m[0];
    if (b - a < .8) return;
    glazing(g, r, a + .06, b - .06, 33.9, 41.1, -.3, [], [37.4], .15);
    concrete(g); box(g, (a + b) / 2 - .16, (a + b) / 2 + .16, BASE, 41.12, -.32, -.02);
  });
  for (const e of [[0, masses[0][0]], [masses.at(-1)[1], L]]) {
    concrete(g); const w = Math.min(1.2, e[1] - e[0]);
    if (e[0] === 0) box(g, 0, w, BASE, 41.12, -.7, 0); else box(g, L - w, L, BASE, 41.12, -.7, 0);
  }
  return low;
}

function north(g, r, W) {
  side(g, 'north', (L, at) => {
    const ground = (x, z) => W.groundAt(...at(x, z)), tower = [EAST - TOWER.u[1], EAST - TOWER.u[0]];
    concrete(g); box(g, 0, tower[0] + .1, BEAM, TOP, -1.5, 0); box(g, tower[1] - .1, L, BEAM, TOP, -1.5, 0);
    // four tall bays
    const post = k => k === 0 ? [0, 1] : k === 4 ? [24.4, 25.45] : [k * BAY - .5, k * BAY + .5];
    for (let k = 0; k <= 4; k++) { concrete(g, .97 + r() * .06); box(g, ...post(k), BASE, BEAM, -1.5, k ? -.02 : 0); }
    for (let k = 0; k < 4; k++) {
      const a = post(k)[1], b = post(k + 1)[0], w = b - a;
      glazing(g, r, a, b, STRIP, BEAM, -1.02, [.25, .5, .75]);
      ribbed(g, a, b, PANEL, STRIP, -.42, -1.45);
      concrete(g); box(g, a, b, PANEL - .14, PANEL, -1.45, -.4);
      concrete(g, .6); box(g, a, b, PANEL - .3, PANEL - .12, -1.5, -.95);
      glazing(g, r, a, b, 34.95, PANEL - .14, -1.32, [.4, .8], [36.1, 37.6], .45);
      concrete(g); box(g, a + w * .8 - .09, a + w * .8 + .09, 34.95, PANEL - .14, -1.32, -1.02); box(g, a, b, BASE, 34.95, -1.5, -.95);
    }
    // beside the stair tower: a sliver of wall to the east and a tall slit of glass to the west
    concrete(g, .9); box(g, 25.4, tower[0] + .1, BASE, BEAM, -1.5, -.3);
    glazing(g, r, tower[1] - .05, 30.55, 34.4, BEAM, -.9, [], [37.4, 40.9], .15); concrete(g, .9); box(g, tower[1] - .05, 30.55, BASE, 34.4, -1.5, -.6);
    // two shorter bays, the first over the entrance
    const pillars = [[30.5, 31.55], [36.4, 37.3], [L - 1, L]];
    for (const p of pillars) { concrete(g, .98 + r() * .04); box(g, ...p, BASE, BEAM, -1.5, p[1] === L ? 0 : -.02); }
    for (const [k, [a, b]] of [[31.55, 36.4], [37.3, L - 1]].entries()) {
      glazing(g, r, a, b, STRIP - .05, BEAM, -.72, [.5]);
      glazing(g, r, a, a + .38, 41.9, STRIP, -.72); glazing(g, r, b - .38, b, 41.9, STRIP, -.72);
      ribbed(g, a + .38, b - .38, 41.9, STRIP - .05, -.38, -.9);
      concrete(g); box(g, a, b, 40.9, 41.9, -1.45, -.2); box(g, a, b, 36.8, 38, -1.45, -.2);
      glazing(g, r, a, b, 38, 40.9, -.95, [.12, .5, .88], [], .5);
      concrete(g); for (const t of [.12, .88]) box(g, a + (b - a) * t - .07, a + (b - a) * t + .07, 38, 40.9, -.95, -.7);
      if (k) { glazing(g, r, a, b, 35.05, 36.8, -.95, [.12, .5, .88], [], .4); concrete(g); box(g, a, b, BASE, 35.05, -1.45, -.6); continue; }
      // the glass doors, under a canopy with the name
      glazing(g, r, a, b, FLOOR, 36.8, -1.05, [.12, .3, .5, .7, .88], [36.5], .6);
      g.set(METAL, .4, .6); for (const s of [-1, 1]) { const x = a + (b - a) * .5 + s * .16; box(g, x - .02, x + .02, FLOOR + .85, FLOOR + 1.3, -.98, -.9); }
      concrete(g, 1.02); box(g, a - .75, b + .1, 36.72, 37.32, -.3, 1.45); box(g, a - .75, a - .4, 37.3, 37.52, -.3, 1.45); box(g, b - .25, b + .1, 37.3, 37.52, -.3, 1.45);
      g.set('#dcd3bd', .5, 0, -.7); for (const t of [.2, .5, .8]) g.cyl(a - .7 + (b - a + .8) * t, 36.71, .7, .09, .03, 12);
    }
    // steps, their side walls, and the terrace beside them
    const { x: [s0, s1], landing, count, rise, tread } = STEPS, foot = landing + count * tread;
    concrete(g, .9); box(g, s0, s1, BASE, FLOOR, -1.5, landing);
    for (let i = 1; i < count; i++) { concrete(g, .88 + i % 2 * .05); box(g, s0, s1, BASE, FLOOR - i * rise, landing + (i - 1) * tread, landing + i * tread); }
    for (const [a, b] of [[s0 - .3, s0], [s1, s1 + .3]]) {
      concrete(g);
      for (let i = 0; i < 6; i++) box(g, a, b, BASE, FLOOR + .42 - i * rise * .95, i ? landing + (i - 1) * .42 : -.1, landing + i * .42);
      g.set(DARK, .5, .4).bar([(a + b) / 2, FLOOR + .92, landing - .3], [(a + b) / 2, FLOOR - .1, foot + .1], .025, 6);
      for (const t of [0, 1]) g.bar([(a + b) / 2, FLOOR + .3 - t * .85, landing - .3 + t * (foot + .4 - landing)], [(a + b) / 2, FLOOR + .92 - t * 1.02, landing - .3 + t * (foot + .4 - landing)], .02, 6);
    }
    concrete(g, .94); box(g, s1 + .3, L + .2, BASE, 34.55, 2.35, 2.65); box(g, L - .1, L + .2, BASE, 34.55, 0, 2.65); g.set('#7b7365', .95, 0, 0, 15); box(g, s1 + .3, L - .1, BASE, 34.1, -1, 2.4);
    concrete(g); for (let i = 0; i < 4; i++) { const x = s1 + .5 + i * (L - s1 - .6) / 3; box(g, x - .17, x + .17, 34.5, 35.5, 2.33, 2.67); }
    g.set(DARK, .5, .4); for (const y of [34.75, 34.98, 35.2, 35.38]) box(g, s1 + .5, L - .1, y - .018, y + .018, 2.48, 2.52);
    // the low wall along Church Avenue
    concrete(g, .92);
    for (let x = PLANTER.x[0]; x < PLANTER.x[1] - .1; x += 5) box(g, x, x + 4.97, BASE, PLANTER.top, PLANTER.z - .17, PLANTER.z + .17);
    for (const x of [PLANTER.x[0], PLANTER.x[1] - .34]) box(g, x, x + .34, BASE, PLANTER.top, 0, PLANTER.z); g.set('#3b2f24', 1); box(g, .5, 24.9, BASE, 34.3, -1, PLANTER.z - .1);
    g.set(METAL, .4, .5).bar([5.2, ground(5.2, 3), 1.9], [5.2, 43, 1.9], .045, 8, .6);
  });
  // the stair tower, round at the street
  const [u0, u1] = TOWER.u, [v0, v1] = TOWER.v;
  side(g, 'north', () => mass(g, [EAST - u1, EAST - u0, NORTH - v1, 2.1, STAIR], NORTH - v0, false));
}

export function library(g, W) {
  const r = rng(1971);
  north(g, r, W);
  side(g, 'east', L => {
    upper(g, r, L, [[1.3, 6.2], [7.1, 12.6], [13.5, 18.9], [25.4, 36.4]], MASSES.east);
    for (const m of MASSES.east) mass(g, m, m[4] === TALL ? -5.4 : -.35, m[4] !== TALL);
    g.set('#a99a80', .6); box(g, 21.2, 23, BASE, 36.15, 1.3, 1.44); g.set(DARK, .6); box(g, 22.09, 22.11, 33.9, 36.1, 1.42, 1.45);
  });
  for (const name of ['west', 'south']) side(g, name, L => {
    const n = name === 'west' ? 6 : 7, w = L / n;
    upper(g, r, L, Array.from({ length: n }, (_, k) => [k * w + (k ? .45 : 1.3), (k + 1) * w - (k === n - 1 ? 1.3 : .45)]), MASSES[name]);
    for (const m of MASSES[name]) mass(g, m);
  });
  // roof, its metal edge, the plant room and the stepped rooflight
  g.push(O[0], 0, O[1], 0, Math.atan2(-U[1], U[0]));
  g.set(roofColor(W, 511, 1167), .95, 0, 0, 15).quad([.4, 46.1, NORTH + .4], [.4, 46.1, -.4], [EAST - .4, 46.1, -.4], [EAST - .4, 46.1, NORTH + .4]);
  g.set(METAL, .45, .4);
  const edge = (a, b, c, d) => box(g, a, b, TOP - .02, TOP + .06, c, d);
  edge(-.03, TOWER.u[0], NORTH - .03, NORTH + .25); edge(TOWER.u[1], EAST + .03, NORTH - .03, NORTH + .25); edge(-.03, EAST + .03, -.25, .03); edge(-.03, .25, NORTH, 0); edge(EAST - .25, EAST + .03, -19.2, 0); edge(EAST - .25, EAST + .03, NORTH, -24.9);
  concrete(g, .95); box(g, 6.9, 12, 46, 47.55, -12.8, -.5);
  concrete(g, .95); box(g, 20.2, 30.8, 46, 48.5, -19, -12); g.set('#6d7678', .25, .4); box(g, 22.6, 28.2, 48.5, 49.7, -18.4, -14.2); g.set(METAL, .5, .4); box(g, 22.4, 28.4, 49.7, 50, -18.6, -14);
  g.pop();
  return g;
}

// What hides the city behind it: a box well inside the glass
export const solidWalls = [[[1.7, -36.6], [41.5, -36.6]], [[41.5, -36.6], [41.5, -1.2]], [[1.2, -1.2], [41.5, -1.2]], [[1.2, -36.6], [1.2, -1.2]]]
  .map(([a, b]) => [...place(...a), ...place(...b), 34.5, 45.9]);

export function mcGhee(W, add) {
  const mesh = add(library(new Geo(), W), 0, 0, 0);
  mesh.name = 'lawson_mcghee_library'; mesh.material = lit();
  mesh.userData.solidWalls = solidWalls;
  const material = paintSign(1180, 116, '#978a7a', p => {
    p.fillStyle = '#e9e6dc'; p.textAlign = 'left'; p.font = '600 64px "Gill Sans", "Helvetica Neue", Arial, sans-serif';
    // small capitals for the letter after the M, and wide spacing, as on the canopy
    let x = 34;
    for (const ch of 'LAWSON McGHEE LIBRARY') {
      const small = ch === 'c';
      p.font = `600 ${small ? 44 : 64}px "Gill Sans", "Helvetica Neue", Arial, sans-serif`;
      p.fillText(small ? 'C' : ch, x, small ? 68 : 60); x += p.measureText(small ? 'C' : ch).width + 13;
    }
  }, 0);
  const name = new T.Mesh(new T.PlaneGeometry(4.6, .452), material), [x, z] = place(EAST - 33.65, NORTH - 1.472);
  name.position.set(x, 37.03, z); name.rotation.y = Math.atan2(-U[1], U[0]) + Math.PI;
  mesh.add(name);
}

// The steps and landing, and what stands beyond the mapped outline
export function mcGheeWalk() {
  const p = (x, z, y) => { const [X, Z] = place(EAST - x, NORTH - z); return [X, y, Z]; }, { x: [a, b], landing, count, rise, tread } = STEPS;
  const m = (a + b) / 2, foot = landing + count * tread;
  const decks = [[...p(m, foot, FLOOR - count * rise), ...p(m, landing, FLOOR), b - a], [...p(m, landing, FLOOR), ...p(m, -.9, FLOOR), b - a]];
  const rows = [], line = (q, s, y, h) => rows.push([...place(...q), ...place(...s), y, h]);
  const north = (x0, z0, x1, z1, y, h) => line([EAST - x0, NORTH - z0], [EAST - x1, NORTH - z1], y, h);
  north(a, -.2, a, foot, 33, 2.2); north(b, -.2, b, foot, 33, 2.2); north(b + .3, 2.5, EAST + .2, 2.5, 33, 2.5); north(EAST + .2, 0, EAST + .2, 2.5, 33, 2.5);
  north(PLANTER.x[0], PLANTER.z, PLANTER.x[1], PLANTER.z, 33, 1.75); north(PLANTER.x[0], 0, PLANTER.x[0], PLANTER.z, 33, 1.75);
  north(a, -1.05, b, -1.05, FLOOR, 2.4);
  const [t0, t1] = TOWER.u, end = TOWER.v[1];
  line([t1, NORTH], [t1, end + 1.6], 33, 16); line([t1, end + 1.6], [t1 - 1.4, end], 33, 16); line([t1 - 1.4, end], [t0 + 1.4, end], 33, 16); line([t0 + 1.4, end], [t0, end + 1.6], 33, 16); line([t0, end + 1.6], [t0, NORTH], 33, 16);
  for (const [x0, x1, out] of MASSES.east) {
    line([EAST + out, -x0 - .6], [EAST + out, -x1 + .6], 33, 8); line([EAST, -x0], [EAST + out, -x0 - .6], 33, 8); line([EAST + out, -x1 + .6], [EAST, -x1], 33, 8);
  }
  line([-.9, NORTH + 1.8], [-.9, -1.4], 32, 9); line([1.3, .9], [BAY * 6 - .75, .9], 32, 9);
  return [decks, rows];
}
