// Finds holes in the ground, places where someone on foot sees through to
// what lies under the city. gaps() reads the shapes and needs no browser.
// tools/holes.mjs also looks at the finished picture.
import * as T from 'three';
import { read } from '../src/read-node.js';
import { loadWorld, HALF } from '../src/world.js';
import { withoutBrowser } from './level.js';

// How far away an eye is from a gap, how high to look for a roof over it, and
// how low a step in the ground may be before it counts, in meters.
const ROOM = 2.5, SKY = 400, STEP = .03;
// Directions toward an eye: level with the gap or above it.
const VIEWS = [.04, .25, .6, 1.1].flatMap(up => Array.from({ length: 16 }, (_, i) => { const a = (i + up) * Math.PI / 8; return [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)]; }));
// Fewer free sight lines than this are slits at the foot of a wall.
const LEAST = 3;

// Everything that the viewer draws, built without a browser. The ground is
// kept apart from the solid things that can stand in front of a gap in it.
export async function drawnCity() {
  return withoutBrowser(async () => {
    // Loaded here because they paint while they load.
    const [{ buildCity }, { buildLandmarks }] = await Promise.all([import('../src/city.js'), import('../src/landmarks.js')]);
    const W = await loadWorld(read), tex = async () => new T.Texture({ width: 2048, height: 2048, close() {} });
    const city = await buildCity(W, tex, { aniso: 1, leaves: 1, treeR: 1, cars: 0, parts: 0, far: 3600 }), land = buildLandmarks(W), ground = [], solid = [];
    for (const g of [city.scene, land.g]) g.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh || m.userData.water) return;
      if (m.geometry.userData.ground) ground.push(m);
      else if (![m.material].flat().some(q => q.transparent || q.polygonOffset || !q.depthWrite)) solid.push(m);
    });
    return { W, ground, solid };
  });
}

// Triangles of the meshes as nine numbers each, a list for each box they touch.
function triangles(meshes, boxes) {
  const out = boxes.map(() => []), v = new T.Vector3(), t = new Array(9), whole = new T.Box3(), touches = b => [0, 1, 2].every(k => Math.min(t[k], t[k + 3], t[k + 6]) <= b.max.getComponent(k) && Math.max(t[k], t[k + 3], t[k + 6]) >= b.min.getComponent(k));
  for (const m of meshes) {
    m.updateWorldMatrix(true, false); const g = m.geometry, p = g.attributes.position, n = (g.index ?? p).count;
    if (!g.boundingBox) g.computeBoundingBox(); whole.copy(g.boundingBox).applyMatrix4(m.matrixWorld);
    const near = boxes.flatMap((b, i) => b.intersectsBox(whole) ? [i] : []); if (!near.length) continue;
    for (let i = 0; i + 2 < n; i += 3) {
      for (let j = 0; j < 3; j++) v.fromBufferAttribute(p, g.index ? g.index.getX(i + j) : i + j).applyMatrix4(m.matrixWorld).toArray(t, j * 3);
      for (const b of near) if (touches(boxes[b])) out[b].push(...t);
    }
  }
  return out.map(l => new Float64Array(l));
}

// Sides that only one triangle of the ground has. Where the ground is whole,
// every side is shared by two. inside() says which sides to look at.
export function openSides(ground, inside = () => true) {
  const sides = new Map(), v = new T.Vector3(), key = a => a.map(w => Math.round(w * 500)).join();
  for (const m of ground) {
    m.updateWorldMatrix(true, false); const g = m.geometry, p = g.attributes.position, n = (g.index ?? p).count, ids = new Map();
    const at = i => { let e = ids.get(i); if (!e) { const a = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(); ids.set(i, e = [a, key(a)]); } return e; };
    for (let i = 0; i + 2 < n; i += 3) {
      const t = [0, 1, 2].map(j => at(g.index ? g.index.getX(i + j) : i + j)); if (new Set(t.map(e => e[1])).size < 3) continue;
      for (let j = 0; j < 3; j++) { const [a, A] = t[j], [b, B] = t[(j + 1) % 3]; if (!inside(a, b)) continue; const back = `${B};${A}`; if (sides.has(back)) sides.delete(back); else sides.set(`${A};${B}`, [a, b]); }
    }
  }
  return [...sides.values()];
}

// Open sides of the ground that someone could look through, as { at, seen,
// high }: the middle, the number of free sight lines and the height in meters.
export function gaps(ground, solid, { inside } = {}) {
  const sides = openSides(ground, inside), spots = [];
  // Points up the gap. The other lip is the open side above or below this one,
  // and with none the ground just ends: look a little way under it.
  for (const [a, b] of sides) {
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(long / .5)); if (long < .02) continue;
    for (let i = 0; i < n; i++) {
      const s = (i + .5) / n, x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s, z = a[2] + (b[2] - a[2]) * s, lips = [];
      for (const [c, d] of sides) {
        const X = d[0] - c[0], Z = d[2] - c[2], l = X * X + Z * Z; if (l < 1e-6) continue;
        const t = ((x - c[0]) * X + (z - c[2]) * Z) / l; if (t < -1e-3 || t > 1.001 || Math.hypot(c[0] + X * t - x, c[2] + Z * t - z) > .01) continue;
        const h = c[1] + (d[1] - c[1]) * t; if (Math.abs(h - y) > .001) lips.push(h);
      }
      const other = lips.length ? lips.reduce((p, q) => Math.abs(q - y) < Math.abs(p - y) ? q : p) : y - 1;
      if (other > y || y - other < STEP) continue;   // each pair once, from its upper lip
      // A wall can stand right at the edge. Start a centimeter behind it, under the ground.
      const X = x + (b[2] - a[2]) / long * .01, Z = z - (b[0] - a[0]) / long * .01;
      const high = y - other, m = Math.max(1, Math.ceil(high / .6)); for (let k = 0; k < m; k++) spots.push({ at: [X, other + high * (k + .5) / m, Z], high });
    }
  }
  if (!spots.length) return [];
  // Spots a few meters apart share the solid things within reach of them, and
  // all that stands above those. Long shores are taken in stretches.
  const v = new T.Vector3(), groups = []; for (const spot of spots) { const p = new T.Vector3(...spot.at), g = groups.find(g => g.box.distanceToPoint(p) < 2 && g.box.clone().expandByPoint(p).getSize(v).length() < 8); if (g) { g.box.expandByPoint(p); g.spots.push(spot); } else groups.push({ box: new T.Box3(p.clone(), p.clone()), spots: [spot] }); }
  for (const { box } of groups) { box.expandByScalar(ROOM); box.max.y += SKY; }
  const near = triangles([...ground, ...solid], groups.map(g => g.box)), found = [];
  groups.forEach(({ spots }, i) => {
    for (const spot of spots) {
      const close = within(near[i], spot.at, ROOM), seen = VIEWS.filter(d => !cross(close, spot.at, d, ROOM).first && outdoors(near[i], spot.at.map((v, k) => v + d[k] * ROOM))).length;
      if (seen >= LEAST) found.push({ ...spot, seen });
    }
  });
  return together(found);
}

// The triangles that reach into a box around a place.
function within(S, at, reach) {
  const out = []; for (let k = 0; k < S.length; k += 9) if ([0, 1, 2].every(j => Math.min(S[k + j], S[k + j + 3], S[k + j + 6]) <= at[j] + reach && Math.max(S[k + j], S[k + j + 3], S[k + j + 6]) >= at[j] - reach)) for (let j = 0; j < 9; j++) out.push(S[k + j]);
  return Float64Array.from(out);
}

// Straight up from inside a building or from under the ground, the first face
// shows its back, or the line leaves more solids than it enters.
function outdoors(S, at) { const { first, sum } = cross(S, at, [0, 1, 0], SKY); return first >= 0 && sum >= 0; }

// The faces that a line crosses. first is 1 if it meets the front of one, -1
// if the back and 0 if there is none. sum adds these up for all of them.
function cross(S, o, d, reach) {
  let near = reach, first = 0, sum = 0;
  for (let k = 0; k < S.length; k += 9) {
    const ax = S[k + 3] - S[k], ay = S[k + 4] - S[k + 1], az = S[k + 5] - S[k + 2], bx = S[k + 6] - S[k], by = S[k + 7] - S[k + 1], bz = S[k + 8] - S[k + 2], px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-12) continue;
    const tx = o[0] - S[k], ty = o[1] - S[k + 1], tz = o[2] - S[k + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
    const qx = ty * az - tz * ay, qy = tz * ax - tx * az, qz = tx * ay - ty * ax, w = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (w < 0 || u + w > 1) continue;
    const t = (bx * qx + by * qy + bz * qz) / det; if (t > 1e-3 && t < reach) { const side = Math.sign(det); sum += side; if (t < near) { near = t; first = side; } }
  }
  return { first, sum };
}

// Neighboring spots as one, the clearest first.
function together(l, reach = 3) {
  const out = [];
  for (const s of l.sort((a, b) => b.seen - a.seen)) { const o = out.find(o => o.all.some(a => Math.hypot(...a.map((v, k) => v - s.at[k])) < reach)); if (o) { o.all.push(s.at); o.high = Math.max(o.high, s.high); } else out.push({ ...s, all: [s.at] }); }
  return out.map(({ at, seen, high, all }) => ({ at: at.map(v => +v.toFixed(1)), seen, high: +high.toFixed(1), points: all.length }));
}

// The seam between the square and the land past it is part of the ground, but
// the outer land ends 4 km out.
export const onMap = (a, b) => Math.max(Math.abs(a[0]), Math.abs(a[2]), Math.abs(b[0]), Math.abs(b[2])) <= HALF + 8;

// Views of holes from tools/holesView.js, by place, the clearest first.
export function clusters(found, reach = 10) {
  const out = []; for (const f of found.toSorted((a, b) => b.points - a.points)) { const c = out.find(c => Math.hypot(c.at[0] - f.at[0], c.at[2] - f.at[2]) < reach); if (c) { c.views++; c.deep = Math.max(c.deep, f.deep); } else out.push({ ...f, views: 1 }); }
  return out;
}
// Whether a hole is near one in test/holes.json. The place shifts by a few
// meters with the view.
export const isKnown = (at, known, reach = 12) => known.some(k => Math.hypot(...k.map((v, i) => v - at[i])) < reach);
