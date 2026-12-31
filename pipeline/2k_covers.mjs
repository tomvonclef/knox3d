// What is set into the sidewalks: tree pits, gratings, vault lights and
// utility covers. Writes the list `covers` into city.dat.
//
//     node pipeline/2k_covers.mjs
//
// Run it after 2j_driveways.py and 2e_cars.py, and again when trees.dat,
// src/plants.js, src/sidewalks.js or src/curbs.js changes. It works on public/data directly
// and changes nothing on a second run.
//
// A cover is [x, z, angle, kind]: centimeters, whole degrees and the place in
// COVERS of src/covers.js. A smaller tree pit has its scale in percent after it.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { COVERS, coverKind } from '../src/covers.js';
import { sidewalk } from '../src/curbs.js';
import { cathedralTrees, marketTrees, planted, streetTrees } from '../src/plants.js';
import { paintSidewalks, pavingId, pavings } from '../src/sidewalks.js';
import { inTown, lampPlan, roadIndex, squareTrees } from '../src/street.js';

const DATA = new URL('../public/data/', import.meta.url);

// Seen in the photographs that references/sidewalks.md lists. Each is given
// by its street, a point near it, the side of the street, and the distance of
// its middle from the curb. Along the street it is good to a few meters.
const SEEN = [
  ['South Gay Street', 21, -644, 'east', 2.6, 'vault'],            // Emporium
  ['South Gay Street', 187, -322, 'east', 1.9, 'pair'],            // north of Union
  ['South Gay Street', 185.6, -325, 'east', 1.9, 'handhole'],
  ['Market Street Southwest', 173, -94, 'east', 2.5, 'grating'],   // Custom House
  ['Market Street Southwest', 188, -61, 'east', 2.2, 'handhole'],  // north of Church
  ['Market Street Southwest', 183, -71, 'west', 1.9, 'grating'],
  ['Clinch Avenue', -66, -23, 'north', 1.0, 'manhole'],            // YMCA
  ['Locust Street Southwest', -86.3, -143.9, 'west', .78, 'manhole'],  // Kendrick Place
  ['Locust Street Southwest', -85, -141, 'west', .78, 'manhole'],
  ['Locust Street Southwest', -86.5, -144.4, 'west', .85, 'channel'],
  ['South Central Street', 220.5, -811, 'east', 1.35, 'pair'],    // the row by 110 South Central
  ['South Central Street', 221.2, -809, 'east', 1.4, 'box'],
  ['South Central Street', 222, -806.5, 'east', 1.2, 'manhole'],
  ['South Central Street', 225, -797, 'east', 1.2, 'handhole'],
  ['West Jackson Avenue', 176, -829, 'south', 1.6, 'handhole'],    // The Daniel
  ['West Jackson Avenue', 172.5, -826, 'south', 1.5, 'handhole'],
  ['West Jackson Avenue', 168, -822.5, 'south', 1.7, 'pair']
];

// Everywhere else: meters between covers along one side of a street, by the
// paving in src/sidewalks.js. The photographs show about one every 8 to 10 m
// on the downtown blocks and few by the houses and the campus.
const EVERY = {
  clay: 9, salmon: 10, market: 10, marketNorth: 11, orange: 9, union: 12, pebble: 14, patched: 10, jackson: 9,
  paleWide: 14, darkWide: 13, plain: 15, brown: 14, tan: 18, small: 15, stoneCurb: 15, redBrick: 15, northGay: 15,
  slate: 26, vine: 24, narrow: 24, polygons: 22, fort: 28, fortNew: 28, hill: 30, campus: 30, worn: 34
};
// How often each kind turns up, downtown and on the other streets
const MIX = {
  town: [['handhole', .3], ['manhole', .22], ['valve', .2], ['pair', .16], ['box', .12]],
  out: [['box', .5], ['valve', .28], ['manhole', .14], ['handhole', .08]]
};
// Old commercial blocks with cellars under the walk, and the meters between
// the openings along the fronts. The courthouse on Gay Street is newer.
const CELLARS = { clay: 34, salmon: 30, patched: 30, jackson: 38, marketNorth: 36, market: 44, union: 48 };
const LENSES = new Set(['clay', 'salmon', 'patched']);
// Trees in the long pits
const LONG = new Set(['marketNorth']);

const W = await loadWorld(read), { city } = W;

// The land maps, as land.js reads them
const raw = async name => { const { data, info } = await sharp(new URL(name, DATA).pathname).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { px: data, w: info.width, h: info.height }; };
const [curb, ground, overlay, kinds] = await Promise.all(['kerb.webp', 'land.webp', 'land-overlay.webp', 'kind.webp'].map(raw));
if (overlay.w > 1) {
  const tile = 32;
  for (let y = 0; y < overlay.h; y += tile + 1) for (let x = 0; x < overlay.w; x += tile) {
    const i = (y * overlay.w + x) * 4;
    if (!overlay.px[i + 3]) continue;
    for (let r = 0; r < tile; r++) {
      const from = ((y + 1 + r) * overlay.w + x) * 4;
      const to = ((tile * overlay.px[i + 1] + r) * ground.w + tile * overlay.px[i]) * 4;
      // a clear pixel is one that 2f_ground.py left as it was
      for (let c = 0; c < tile * 4; c += 4) if (overlay.px[from + c + 3]) overlay.px.copy(ground.px, to + c, from + c, from + c + 4);
    }
  }
}
paintSidewalks(kinds.px, city.roads);
const names = ['', ...Object.keys(pavings)];
const sample = ({ px, w }, channel, x, z) => {
  const c = Math.max(0, Math.min(w - 1.001, (x + 1024) * 2 - .5)), r = Math.max(0, Math.min(w - 1.001, (z + 1024) * 2 - .5));
  const i = Math.floor(r), j = Math.floor(c), f = c - j, g = r - i, at = (a, b) => px[((i + a) * w + j + b) * 4 + channel];
  return (((at(0, 0) * (1 - f) + at(0, 1) * f) * (1 - g) + (at(1, 0) * (1 - f) + at(1, 1) * f) * g) - 128) * 3 / 127;
};

// The walls that stand on the ground, in cells of 8 m
const walls = new Map(), CELL = 8, plans = [];
for (const [rings, base] of city.parts) {
  const xs = rings[0].filter((_, i) => i % 2 < 1).map(v => v / 10), zs = rings[0].filter((_, i) => i % 2).map(v => v / 10);
  if (base / 10 < W.groundAt(xs[0], zs[0]) + 2.5) plans.push({ rings, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] });
}
const inside = (x, z) => plans.some(({ rings, box }) => {
  if (x < box[0] || x > box[1] || z < box[2] || z > box[3]) return false;
  let odd = false;
  for (const g of rings) for (let i = 0, j = g.length - 2; i < g.length; j = i, i += 2) {
    if ((g[i + 1] / 10 > z) !== (g[j + 1] / 10 > z) && x < (g[j] - g[i]) / 10 * (z - g[i + 1] / 10) / ((g[j + 1] - g[i + 1]) / 10) + g[i] / 10) odd = !odd;
  }
  return odd;
});
for (const [rings, base] of city.parts) for (const ring of rings) for (let i = 0; i < ring.length; i += 2) {
  const j = (i + 2) % ring.length, a = [ring[i] / 10, ring[i + 1] / 10, ring[j] / 10, ring[j + 1] / 10];
  if (base / 10 > W.groundAt(a[0], a[1]) + 2.5) continue;
  const steps = Math.ceil(Math.hypot(a[2] - a[0], a[3] - a[1]) / 4) + 1, seen = new Set();
  for (let k = 0; k <= steps; k++) for (const o of [-4, 0, 4]) for (const p of [-4, 0, 4]) {
    seen.add(`${Math.floor((a[0] + (a[2] - a[0]) * k / steps + o) / CELL)},${Math.floor((a[1] + (a[3] - a[1]) * k / steps + p) / CELL)}`);
  }
  for (const k of seen) { if (!walls.has(k)) walls.set(k, []); walls.get(k).push(a); }
}
const segment = (x, z, [ax, az, bx, bz]) => {
  const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
  return Math.hypot(ax + ex * t - x, az + ez * t - z);
};
const toWall = (x, z) => Math.min(9, ...(walls.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []).map(s => segment(x, z, s)));

// ground() in land.js plants the medians on Volunteer, which the maps have as paving
const planting = (x, z) => x > -719 && x < -675 && z > 920 &&
  Math.abs(x - (z < 950 ? -716.5 + .81 * (z - 921) : z < 965 ? -693 + .56 * (z - 950) : z < 988 ? -684.59 + .24 * (z - 965) : -680.55 - .3 * (z - 1009))) < 4.8;

// The walk at x, z: { name of its paving, o: meters behind the curb }, or null
// on a road, a lot, a lawn, a stair or a roof
function walkAt(x, z) {
  if (Math.abs(x) > 1015 || Math.abs(z) > 1015 || planting(x, z)) return null;
  const o = Math.max(-sample(curb, 0, x, z), sidewalk(x, z));
  if (o < .04 || sample(ground, 2, x, z) > -.05) return null;
  // the height maps are too coarse to use right beside a wall
  if (toWall(x, z) > 2.9 && W.surfAt(x, z) - W.groundAt(x, z) > 2.2 || Math.abs(W.walkAt(x, z) - W.groundAt(x, z)) > .06) return null;
  const i = (Math.floor(z + 1024) * 2048 + Math.floor(x + 1024)) * 4, name = names[kinds.px[i + 3]];
  if (kinds.px[i] > 128 && kinds.px[i + 1] % 16 > 2.5) return null;       // gravel, tracks, a pitch
  if (inside(x, z)) return null;
  if (sample(ground, 1, x, z) > -.05 && !(name && o < pavings[name].lot)) return null;
  return { name, o };
}

// Trees that src/street.js already gives a modeled bed, grate or fence
const bedded = [...cathedralTrees, ...marketTrees, ...squareTrees(W), ...streetTrees.map(t => [t.x, t.z]), [346.65, 53.9], [349.95, 61.13], [194.67, -851.21], [186.60, -844.25]];
const hasBed = (x, z) => bedded.some(t => Math.hypot(t[0] - x, t[1] - z) < 1.6);
// Parked cars, which city.js draws from the same list
const cars = [];
for (let i = 0, c = W.cars.cars; i < c.length; i += 6) {
  const x = c[i] / 10, z = c[i + 1] / 10, a = c[i + 2] / 57.2958;
  if (!W.parkingArtifact(x, z) && !W.inTraffic(x, z)) cars.push({ x, z, s: Math.sin(a), c: Math.cos(a) });
}
const underCar = (x, z) => cars.some(q => Math.abs((x - q.x) * q.c + (z - q.z) * q.s) < 2.3 && Math.abs((z - q.z) * q.c - (x - q.x) * q.s) < .95);
const near = roadIndex(W);
const placed = [], trees = [], crossings = (city.cross ?? []).map(c => [c[0] / 10, c[1] / 10]);
const lamps = lampPlan(W, near).map(l => [l[0], l[2]]);
const corners = (x, z, ux, uz, a, b) => [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([i, j]) => [x + ux * a * i - uz * b * j, z + uz * a * i + ux * b * j]);

// Whether a cover of this size lies on the walk, clear of everything else
function fits(x, z, ux, uz, along, across, { wall = .2, trunk = .5, lamp = .35, crossing = 3.5, edge = .14, parked = false, channel = false } = {}) {
  const a = along / 2, b = across / 2, reach = Math.hypot(a, b);
  const local = (px, pz) => [Math.abs((px - x) * ux + (pz - z) * uz) - a, Math.abs((pz - z) * ux - (px - x) * uz) - b];
  const clear = (px, pz, d) => Math.max(...local(px, pz)) > d;
  // The curb map is wrong here and there, such as at Magnolia, so ask the road as well. A curb
  // extension reaches up to a meter into the width the map gives a road.
  return near.edge(x, z) > -1.2 &&
    corners(x, z, ux, uz, a + edge, b + edge).every(([px, pz]) => walkAt(px, pz) && toWall(px, pz) > wall && !W.driveway(px, pz, 1) && (parked || !underCar(px, pz))) &&
    crossings.every(([px, pz]) => Math.hypot(px - x, pz - z) > crossing) &&
    lamps.every(([px, pz]) => clear(px, pz, lamp)) && trees.every(([px, pz]) => clear(px, pz, trunk)) &&
    bedded.every(([px, pz]) => clear(px, pz, 1.6)) &&
    placed.every(p => {
      // The Kendrick Place channel passes close to a round lid. Check the
      // distance to the strip itself instead of its bounding circle.
      if (channel && p.kind === 'manhole') {
        const [u, v] = local(p.x, p.z);
        return Math.hypot(Math.max(0, u), Math.max(0, v)) > p.along / 2 + .05;
      }
      return Math.hypot(p.x - x, p.z - z) > reach + Math.hypot(p.along, p.across) / 2 + .25;
    });
}
const put = (x, z, ux, uz, kind, scale = 100) => {
  const [along, across] = COVERS[coverKind(kind)].size.map(v => v * scale / 100);
  placed.push({ x, z, ux, uz, kind, scale, along, across });
};
const half = a => (Math.round(a * 180 / Math.PI) % 180 + 180) % 180;
const chance = (x, z, n) => { const v = Math.sin(Math.round(x * 2) * 12.9898 + Math.round(z * 2) * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); };

const streets = city.roads.filter(r => r[2] <= 4 && r[2] > 1 && !r[4] && r[3]);
const SIDES = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] };

// The point nearest to x, z on the curb of a street
function curbside(name, x, z, side) {
  let best = null;
  for (const r of streets) if (r[3] === name) for (let i = 0; i + 3 < r[0].length; i += 2) {
    const [ax, az, bx, bz] = r[0].slice(i, i + 4).map(v => v / 10), l = Math.hypot(bx - ax, bz - az);
    if (!l) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l, t = Math.max(0, Math.min(l, (x - ax) * ux + (z - az) * uz)), d = Math.hypot(ax + ux * t - x, az + uz * t - z);
    if (best && d >= best.d) continue;
    const s = -uz * SIDES[side][0] + ux * SIDES[side][1] > 0 ? 1 : -1;
    best = { d, x: ax + ux * t, z: az + uz * t, ux, uz, nx: -uz * s, nz: ux * s, half: r[1] / 20 };
  }
  return best;
}
// Meters from the middle of the street to its curb. Null in a junction.
function toCurb(q) {
  let last = null;
  for (let d = Math.max(1, q.half - 4); d < q.half + 3; d += .05) {
    const x = q.x + q.nx * d, z = q.z + q.nz * d, o = Math.max(-sample(curb, 0, x, z), sidewalk(x, z));
    if (o > 0) { last = d; break; }
  }
  return last;
}

// 1. The trees, because nothing else may lie on one
const P = planted(W);
let street = 0;                      // how many can have a pit. Those that fill the woods stand on open ground
for (let i = 0; i < P.nTrees; i++) if (P.trees.h[i] && !(P.trees.on[i] > -99)) {
  trees.push([P.trees.x[i] / 10, P.trees.z[i] / 10]); if (i < P.nFill) street = trees.length;
}
const pits = [];
for (const [x, z] of trees.slice(0, street)) {
  const here = walkAt(x, z), i = (Math.floor(z + 1024) * 2048 + Math.floor(x + 1024)) * 4;
  if (!here || hasBed(x, z) || W.driveway(x, z, .3)) continue;
  const edge = near.mappedEdge(x, z);
  const angle = edge < 12 ? -near.along(x, z) : kinds.px[i + 2] / 255 * 3.2044, ux = Math.cos(angle), uz = Math.sin(angle);
  const post = (px, pz, a, b) => lamps.some(([u, v]) => Math.abs((u - px) * ux + (v - pz) * uz) < a + .25 && Math.abs((v - pz) * ux - (u - px) * uz) < b + .25);
  const alone = (px, pz) => trees.every(([a, b]) => a === x && b === z || Math.hypot(a - px, b - pz) > 1.1);
  const tries = LONG.has(here.name) ? [['mulch', 100], ['mulch', 80]] : [];
  let done = false;
  for (const [k, scale] of [...tries, ['soil', 100], ['soil', 80], ['soil', 65]]) {
    const [a, b] = COVERS[coverKind(k)].size.map(v => v * scale / 200);
    // the soil may lie to one side of the trunk
    for (const d of [0, .15, -.15, .3, -.3, .45, -.45].filter(d => Math.abs(d) < b - .15)) {
      const px = x - uz * d, pz = z + ux * d;
      if (!alone(px, pz) || post(px, pz, a, b) || !corners(px, pz, ux, uz, a + .04, b + .04).every(([u, v]) => walkAt(u, v) && toWall(u, v) > .1 && !W.driveway(u, v, .1))) continue;
      pits.push([px, pz, ux, uz, k, scale]); done = true; break;
    }
    if (done) break;
  }
}
for (const p of pits) put(...p);
const count = { pits: placed.length };

// 2. What the photographs show
for (const [name, x, z, side, o, kind] of SEEN) {
  const q = curbside(name, x, z, side), [along, across] = COVERS[coverKind(kind)].size;
  let found = false;
  for (let k = 0; k < 41 && !found; k++) {
    const by = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2, at = { ...q, x: q.x + q.ux * by, z: q.z + q.uz * by }, c = toCurb(at);
    if (c === null) continue;
    for (const inward of [0, .2, -.2, .4, -.4]) {
      const px = at.x + q.nx * (c + o + inward), pz = at.z + q.nz * (c + o + inward);
      if (!fits(px, pz, q.ux, q.uz, along, across, { wall: .06, crossing: 1.5, edge: .06, parked: true, channel: kind === 'channel' })) continue;
      if (underCar(px, pz)) console.log('A parked car hides the', kind, 'at', px.toFixed(1), pz.toFixed(1));
      put(px, pz, q.ux, q.uz, kind); found = true; break;
    }
  }
  if (!found) throw new Error(`No room for the ${kind} on ${name} near ${x}, ${z}`);
}
count.seen = placed.length - count.pits;

// 3. The rest of each street, one side at a time
const walkSide = (step, f) => {
  for (const r of streets) for (const s of [1, -1]) {
    const p = r[0]; let to = 0, at = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4).map(v => v / 10), l = Math.hypot(bx - ax, bz - az);
      if (!l) continue;
      const ux = (bx - ax) / l, uz = (bz - az) / l;
      for (; to < at + l; ) {
        const t = to - at, q = { x: ax + ux * t, z: az + uz * t, ux, uz, nx: -uz * s, nz: ux * s, half: r[1] / 20 };
        const c = toCurb(q), here = c === null ? null : walkAt(q.x + q.nx * (c + .8), q.z + q.nz * (c + .8));
        const every = here?.name && step[here.name];
        if (!every) { to += 3; continue; }
        // no walk on the far side of a narrow median
        let open = true;
        for (let o = 1; o < 6; o += .5) if (sample(curb, 0, q.x + q.nx * (c + o), q.z + q.nz * (c + o)) > .1) open = false;
        if (open) f(q, c, here.name);
        to += every * (.55 + .9 * chance(q.x, q.z, s));
      }
      at += l;
    }
  }
};
// the openings to the cellars lie against the fronts
walkSide(CELLARS, (q, c, name) => {
  if (q.x > 330 && q.z > 20) return;
  const kind = LENSES.has(name) && chance(q.x, q.z, 5) < .4 ? 'vault' : 'grating', [along, across] = COVERS[coverKind(kind)].size;
  let front = null;
  for (let o = 1.5; o < 7 && front === null; o += .05) if (toWall(q.x + q.nx * (c + o), q.z + q.nz * (c + o)) < .08) front = o;
  if (!front || front < across + 1.9) return;
  const o = c + front - across / 2 - .75, x = q.x + q.nx * o, z = q.z + q.nz * o;
  if (fits(x, z, q.ux, q.uz, along, across)) put(x, z, q.ux, q.uz, kind);
});
count.cellars = placed.length - count.pits - count.seen;
walkSide(EVERY, (q, c, name) => {
  const mix = MIX[inTown(q.x, q.z) || EVERY[name] < 16 ? 'town' : 'out'];
  let r = chance(q.x, q.z, 11), kind = mix.at(-1)[0];
  for (const [k, share] of mix) { if (r < share) { kind = k; break; } r -= share; }
  const [along, across] = COVERS[coverKind(kind)].size, first = across / 2 + pavings[name].width + pavings[name].strip + .15;
  // near the curb, or out in the middle where the walk is wide enough
  for (const o of [first + 2.4 * chance(q.x, q.z, 12), first + .9 * chance(q.x, q.z, 13), first]) {
    const x = q.x + q.nx * (c + o), z = q.z + q.nz * (c + o);
    if (fits(x, z, q.ux, q.uz, along, across)) { put(x, z, q.ux, q.uz, kind); return; }
  }
});

const covers = placed.map(({ x, z, ux, uz, kind, scale }) =>
  [Math.round(x * 100), Math.round(z * 100), half(Math.atan2(uz, ux)), coverKind(kind), ...scale === 100 ? [] : [scale]])
  .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const file = new URL('city.dat', DATA), stored = JSON.parse(gunzipSync(readFileSync(file)));
if (JSON.stringify(stored.covers) !== JSON.stringify(covers)) {
  stored.covers = covers;
  const text = JSON.stringify(stored).replace(/[\u0080-\uffff]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  writeFileSync(file, gzipSync(text, { level: 9 }));
}
count.streets = placed.length - count.pits - count.seen - count.cellars;
const of = {};
for (const p of placed) of[p.kind] = (of[p.kind] ?? 0) + 1;
console.log('covers', covers.length, count, of);
