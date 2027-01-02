// Measures the railroad tracks on what is drawn and exported: where wooden
// ties lie under the rails, and whether any lies on a street.
// tools/rails.mjs prints it.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import * as T from 'three';
import { toCorner, crossingSpans, ROADS, TRACK } from '../src/depotPlan.js';
import { lostTrack } from '../src/depot.js';
import { DRIVES, DRIVE, offLine } from '../src/railDrives.js';

const raw = async name => { const { data, info } = await sharp(fileURLToPath(new URL(`../public/data/${name}.webp`, import.meta.url))).raw().toBuffer({ resolveWithObject: true }); return { data, n: info.channels, w: info.width, h: info.height }; };
const inside = (x, z, P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length], k = (c - a) * (z - b) - (d - b) * (x - a); if (k * s < 0) return false; s ||= Math.sign(k); } return true; };

// (x, z) => 'street', 'paving' or null, from the ground's pictures as they are
// painted. Asphalt is what the curb map calls a street, the drives that a track
// crosses, where the land map has asphalt in place of ballast, and the modeled
// crossing at Central.
export async function asphalt() {
  const [kerb, land, sheet, kind] = await Promise.all(['kerb', 'land', 'land-overlay', 'kind'].map(raw));
  for (let b = 0; b + 32 < sheet.h; b += 33) for (let a = 0; a + 31 < sheet.w; a += 32) { const at = (x, y) => (y * sheet.w + x) * sheet.n, [i, j, , on] = sheet.data.subarray(at(a, b)); if (on) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const s = at(a + x, b + 1 + y); if (sheet.data[s + 3]) for (let c = 0; c < 3; c++) land.data[((j * 32 + y) * land.w + i * 32 + x) * land.n + c] = sheet.data[s + c]; } }
  const px = (m, x, z, c) => { const k = m.w / 2048, i = Math.min(m.w - 1, Math.max(0, (x + 1024) * k | 0)), j = Math.min(m.h - 1, Math.max(0, (z + 1024) * k | 0)); return m.data[(j * m.w + i) * m.n + c]; };
  return (x, z) => {
    const [s, t] = toCorner(x, z); if (s > -40 && s < 22 && t > 53 && t < 69) return ROADS.some(R => R.slice(1).some((b, i) => inside(x, z, [R[i][0], R[i][1], b[1], b[0]]))) || t > TRACK.start && s > TRACK.west(t) && s < TRACK.east(t) ? 'street' : null;
    if (px(kerb, x, z, 0) > 128) return 'street';
    return Object.values(DRIVES).some(P => offLine(P, x, z) < DRIVE + 1) && px(land, x, z, 1) > 128 && !(px(kind, x, z, 0) > 128 && (px(kind, x, z, 1) & 15) === 4) ? 'paving' : null;
  };
}

// Brown, unlike stone, rust and the dark grooves beside a rail in a street
const wooden = (r, b) => r > .045 && r < .2 && r > b * 1.35 && r < b * 3;
const line = p => { const P = [], s = [0]; for (let i = 0; i < p.length; i += 2) { P.push([p[i] / 10, p[i + 1] / 10]); if (i) s.push(s.at(-1) + Math.hypot(P.at(-1)[0] - P.at(-2)[0], P.at(-1)[1] - P.at(-2)[1])); } return { L: s.at(-1), at: d => { let k = 0; while (k < s.length - 2 && s[k + 1] < d) k++; const l = s[k + 1] - s[k] || 1, t = (d - s[k]) / l, [a, b] = [P[k], P[k + 1]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }; };

// For each track its runs of 'ties', 'street' and 'paving' (rails set in the
// pavement), 'lifted' (the map has a track that is gone) and 'bare' (rails
// with no ties). Also the spots where a tie lies on pavement, and the height of
// the tops of the ties above the ground, and the spots where a tie covers
// a rail, apart from the modeled crossing at Central.
export function measure({ W, solid }, paved) {
  const cell = (x, z) => Math.floor(x / 2) * 4096 + Math.floor(z / 2), near = new Set(), ties = new Map(), onPavement = [], tops = [], wood = new Map(), steel = new Map(), covered = [], tracks = W.extra.rails.map(([p, dead]) => ({ ...line(p), dead: !!dead }));
  for (const t of tracks) for (let d = 0; d <= t.L; d++) { const [x, z] = t.at(d); for (const a of [-2, 0, 2]) for (const b of [-2, 0, 2]) near.add(cell(x + a, z + b)); }
  // In front of a bridge the ties lie on fill that stands above the ground.
  const ends = (W.extra.railbridges || []).flatMap(b => [b[0], b.at(-1)]), atBridge = (x, z) => ends.some(e => Math.hypot(e[0] / 10 - x, e[1] / 10 - z) < 7);
  const v = [0, 1, 2].map(() => new T.Vector3()), RAIL = ['#8d8a84', '#6b4a35'].map(c => new T.Color(c)), put = (m, P) => { const [x0, x1, z0, z1] = [0, 1].flatMap(k => [Math.min(...P.map(p => p[k])), Math.max(...P.map(p => p[k]))].map(e => Math.floor(e / 2))); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const h = i * 4096 + j; let l = m.get(h); if (!l) m.set(h, l = []); l.push(P); } };
  for (const m of solid) {
    const g = m.geometry, p = g.attributes.position, c = g.attributes.color, n = (g.index ?? p).count; if (!c) continue; m.updateWorldMatrix(true, false);
    for (let i = 0; i + 2 < n; i += 3) {
      const k = [0, 1, 2].map(j => g.index ? g.index.getX(i + j) : i + j); const rail = RAIL.some(q => Math.abs(c.getX(k[0]) - q.r) + Math.abs(c.getY(k[0]) - q.g) + Math.abs(c.getZ(k[0]) - q.b) < .004); if (!rail && !wooden(c.getX(k[0]), c.getZ(k[0]))) continue;
      k.forEach((q, j) => v[j].fromBufferAttribute(p, q).applyMatrix4(m.matrixWorld)); const [a, b, e] = v, x = (a.x + b.x + e.x) / 3, z = (a.z + b.z + e.z) / 3; if (!near.has(cell(x, z))) continue;
      const facesUp = (b.z - a.z) * (e.x - a.x) - (b.x - a.x) * (e.z - a.z) > .0001; const face = [a, b, e].map(q => [q.x, q.z, q.y]); if (rail) { if (facesUp) put(steel, face); continue; }
      const long = Math.max(a.distanceTo(b), b.distanceTo(e), e.distanceTo(a)), up = Math.abs((b.z - a.z) * (e.x - a.x) - (b.x - a.x) * (e.z - a.z)) / 2, y = (a.y + b.y + e.y) / 3 - W.groundAt(x, z); if (long > 4.5 || 2 * up / long < .15 || up > .5 || y < -.3 || y > (atBridge(x, z) ? 4 : .6)) continue;
      const P = [[a.x, a.z], [b.x, b.z], [e.x, e.z]]; if (y > .015) for (const q of [Math.min(a.x, b.x, e.x), x, Math.max(a.x, b.x, e.x)]) for (const r of [Math.min(a.z, b.z, e.z), z, Math.max(a.z, b.z, e.z)]) { const h = cell(q, r); let l = ties.get(h); if (!l) ties.set(h, l = []); if (l.at(-1) !== P) l.push(P); }
      // the top of a tie: how far its lowest and highest spots are above the ground
      if (long > .9 && long < 3 && facesUp) { put(wood, face); const over = [a, b, e, ...[[a, b], [b, e], [e, a]].map(([p, q]) => p.clone().lerp(q, .5))].map(q => q.y - W.groundAt(q.x, q.z)); tops.push({ at: [x, z], low: Math.min(...over), high: Math.max(...over) }); }
      if (y > -.02 && y < .6) for (const [q, r] of [...P, [x, z]]) if (paved(q, r)) { onPavement.push([q, r]); break; }
    }
  }
  const height = (m, x, z) => Math.max(-99, ...(m.get(cell(x, z)) || []).filter(P => inside(x, z, P)).map(([a, b, c]) => { const k = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / k, v = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / k; return a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v; }));
  for (const t of tracks) for (let d = .1; d < t.L; d += .2) { const [x, z, dx, dz] = t.at(d); const [s, u] = toCorner(x, z); if (s > TRACK.from && s < TRACK.to && u > 52 && u < 70) continue; for (const o of [-.75, .75]) { const q = [x - dz * o, z + dx * o], top = height(steel, ...q), over = height(wood, ...q) - top; if (top > -99 && over > 0) covered.push({ at: q, over }); } }
  // Every half meter: how much the rails lean (rise across over the distance),
  // how far their middle leaves a straight line fitted to 6 m either way, and
  // how high the two heads stand above the ground.
  const level = tracks.flatMap(({ L, at }) => {
    const list = Array.from({ length: Math.floor((L - .1) * 2) }, (_, i) => { const [x, z, dx, dz] = at(.1 + i / 2), [a, b] = [-.75, .75].map(o => height(steel, x - dz * o, z + dx * o)), over = [-.75, .75].map((o, k) => [a, b][k] - W.groundAt(x - dz * o, z + dx * o)); return { at: [x, z], y: Math.max(...over) < 4 && Math.min(a, b) > -40 ? (a + b) / 2 : null, lean: Math.abs(a - b) / 1.5, over }; }); // a post can stand over a rail
    for (const [i, p] of list.entries()) { let n = 0, a = 0, b = 0, aa = 0, ab = 0; for (let j = Math.max(0, i - 12); j <= Math.min(list.length - 1, i + 12); j++) if (list[j].y !== null) { const e = j - i; n++; a += e; b += list[j].y; aa += e * e; ab += e * list[j].y; } p.bump = n > 4 ? Math.abs(p.y - (b * aa - a * ab) / (n * aa - a * a)) : 0; }
    return list.filter(p => p.y !== null);
  });
  const tie = (x, z) => (ties.get(cell(x, z)) || []).some(P => inside(x, z, P)), STEP = .5;
  const runs = tracks.map(({ L, at, dead }, id) => {
    const list = [], n = Math.ceil(L / STEP);
    for (let i = 0; i < n; i++) {
      const d = (i + .5) * L / n, [x, z, dx, dz] = at(d);
      // Central has two tracks, modeled in depotGround.js. The map has a third.
      let what = lostTrack(x, z) || dead && !crossingSpans([x, z], [x + dx * .01, z + dz * .01]).length ? 'lifted' : paved(x, z);
      if (!what) { what = 'bare'; search: for (let e = -.5; e <= .5; e += .1) for (const o of [0, -.45, .45, -1, 1]) { const q = at(Math.max(0, Math.min(L, d + e))); if (tie(q[0] - dz * o, q[1] + dx * o)) { what = 'ties'; break search; } } }
      const last = list.at(-1); if (last?.what === what) { last.length += L / n; last.to = [x, z]; } else list.push({ what, length: L / n, from: [x, z], to: [x, z] });
    }
    return { id, dead, length: L, runs: list };
  });
  return { tracks: runs, onPavement, tops, covered, level };
}
