// What carries the mapped tracks: wooden ties as solid pieces, the rails on
// them, and rails set flush in the pavement wherever a track crosses a street
// or a paved drive. Exports leave out anything see-through, so the ties may
// not be a painted ribbon. tools/rails.mjs lists what this lays.
import { clamp } from './common.js';
import { DRIVE, DRIVES, offLine } from './railDrives.js';
import { roadIndex } from './street.js';

// Center to center, width along the track, half the length, and the height of
// the top above the ground. Rail heads stand at HEAD, as on the bridges and
// at Central, in two lines GAUGE either side of the middle.
export const TIE = { step: .62, width: .25, half: 1.27, top: .13 };
const GAUGE = .75, HEAD = .325, FACE = .035, FLUSH = .018, EASE = 4, STEP = .25;
const WOOD = ['#473d34', '#54483e', '#5f5246'];

// How far a point is outside the nearest pavement. Negative on it.
export function pavement(W) {
  const streets = roadIndex(W, r => !r[4] && r[2] <= 4), drives = Object.values(DRIVES).map(P => [P, ...[0, 1].flatMap(k => [Math.min(...P.map(p => p[k])) - 9, Math.max(...P.map(p => p[k])) + 9])]);
  return (x, z) => { let d = streets.mappedEdge(x, z); for (const [P, x0, x1, z0, z1] of drives) if (x > x0 && x < x1 && z > z0 && z < z1) d = Math.min(d, offLine(P, x, z) - DRIVE); return d; };
}

// A number from 0 to 1 that stays with its tie, whatever else is drawn.
const chance = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const quad = (g, a, b, c, d) => g.quad(a, b, c, d);

export function trackBed(W) {
  const paved = pavement(W), wood = [];
  return {
    // One track: its length L and the point and direction at a distance.
    track(L, at, dead, id) {
      const n = Math.max(1, Math.ceil(L / STEP)), side = o => {
        const on = Array.from({ length: n + 1 }, (_, i) => { const [x, z, dx, dz] = at(L * i / n); return paved(x - dz * o, z + dx * o) < 0; });
        const off = on.map(v => v ? 0 : 1e9); for (let i = 1; i <= n; i++) off[i] = Math.min(off[i], off[i - 1] + L / n); for (let i = n - 1; i >= 0; i--) off[i] = Math.min(off[i], off[i + 1] + L / n);
        return d => off[clamp(Math.round(d / L * n), 0, n)];
      };
      const sides = [-GAUGE, GAUGE].map(o => [o, side(o)]);
      // 0 at the pavement's edge, 1 where the track stands clear of it.
      const rise = d => Math.min(1, ...sides.map(([, off]) => off(d) / EASE));
      return (g, from, to) => {
        const a = from[4], b = to[4], mix = (o, d) => { const t = (d - a) / (b - a || 1); return [from[0] - from[3] * o + (to[0] - to[3] * o - from[0] + from[3] * o) * t, from.h(o) + (to.h(o) - from.h(o)) * t, from[1] + from[2] * o + (to[1] + to[2] * o - from[1] - from[2] * o) * t]; };
        // Follow the ground where the straight line between two rows leaves it.
        const level = (o, d) => { const p = mix(o, d); if (!from.joint && !to.joint) p[1] = W.groundAt(p[0], p[2]); return p; };
        for (const [o, off] of sides) {
          const cuts = [a, b]; for (let d = (Math.floor(a / STEP) + 1) * STEP; d < b; d += STEP) if ((off(d) > 0) !== (off(d - STEP) > 0)) cuts.push(d);
          const split = (p, q) => { const m = (p + q) / 2; if (q - p < 1.3) return; const near = Math.min(off(p), off(q), off(m)) < EASE, P = level(o, p), Q = level(o, q); if (near || [.25, .5, .75].some(t => Math.abs(level(o, p + (q - p) * t)[1] - P[1] - (Q[1] - P[1]) * t) > .03)) { cuts.push(m); split(p, m); split(m, q); } };
          cuts.sort((p, q) => p - q); for (const [p, q] of cuts.slice(1).map((q, i) => [cuts[i], q])) split(p, q);
          cuts.sort((p, q) => p - q);
          for (let i = 1; i < cuts.length; i++) {
            const p = cuts[i - 1], q = cuts[i]; if (q - p < .02) continue;
            const line = (e, h) => [p, q].map(d => { const v = level(o + e, d); return [v[0], v[1] + h(d), v[2]]; }), strip = (A, B) => quad(g, A[0], B[0], B[1], A[1]);
            const steel = () => dead ? g.set('#6b4a35', .8, .3) : g.set('#8d8a84', .32, .85);
            if (off((p + q) / 2) < STEP / 2) { // in the pavement: a worn head and the dark flangeway on its inner side
              const s = Math.sign(o), e = [.61, .71, .79].map(v => line(s * v - o, () => v < .7 ? FLUSH / 2 : FLUSH)); if (s < 0) e.reverse();
              const dark = () => g.set('#33302b', .94); (s > 0 ? dark : steel)(); strip(e[0], e[1]); (s > 0 ? steel : dark)(); strip(e[1], e[2]); continue;
            }
            const k = d => Math.min(1, off(d) / EASE), head = d => .045 + (HEAD - .045) * k(d), foot = d => .03 + (TIE.top - .03) * k(d), [l, r] = [-FACE, FACE].map(e => line(e, head)), [u, v] = [-FACE, FACE].map(e => line(e, foot));
            steel(); strip(u, l); strip(l, r); strip(r, v);
          }
        }
        for (let i = Math.ceil(a / TIE.step - .5); (i + .5) * TIE.step < b; i++) {
          const d = (i + .5) * TIE.step, h = chance(i, id); if (dead && h > .93) continue; // a few have rotted away
          const [dx, dz] = [to[0] - from[0], to[1] - from[1]], l = Math.hypot(dx, dz) || 1, shift = (h - .5) * .12;
          wood.push({ x: dx / l, z: dz / l, dead, shade: WOOD[chance(id, i) * 3 | 0], point: o => { const p = level(o + shift, d); p[1] += .03 + (TIE.top - .03) * rise(d); return p; } });
        }
      };
    },
    // Where tracks meet, a tie gives way to those already lying there, so that
    // no two share a spot. Live tracks come first.
    ties(g) {
      const cells = new Map(), key = (x, z) => Math.round(x / 2) * 4096 + Math.round(z / 2), PARTS = 8, size = TIE.half * 2 / PARTS, laid = [];
      const taken = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of cells.get(key(x + i * 2, z + j * 2)) || []) { const p = x - t.c[0], q = z - t.c[1]; if (Math.abs(p * t.x + q * t.z) < TIE.width / 2 + .03 && Math.abs(-p * t.z + q * t.x) < t.half + .03) return true; } return false; };
      for (const t of wood.sort((a, b) => a.dead - b.dead)) {
        let best = null, run = null; const w = TIE.width / 2;
        for (let i = 0; i <= PARTS; i++) {
          const o = -TIE.half + i * size, free = i < PARTS && [o + .02, o + size / 2, o + size - .02].every(e => { const p = t.point(e); return [-w, 0, w].every(s => { const x = p[0] + t.x * s, z = p[2] + t.z * s; return paved(x, z) > .35 && !taken(x, z); }); });
          if (free) run ? run[1] = o + size : run = [o, o + size]; else { if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run; run = null; }
        }
        if (!best || best[1] - best[0] < .6) continue;
        const [A, B] = best.map(t.point), e = (p, s, y = 0) => [p[0] + t.x * s, p[1] - y, p[2] + t.z * s];
        t.half = (best[1] - best[0]) / 2; t.c = [(A[0] + B[0]) / 2, (A[2] + B[2]) / 2]; const k = key(...t.c); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(t); laid.push(t);
        g.set(t.shade, .95); quad(g, e(A, -w), e(B, -w), e(B, w), e(A, w)); quad(g, e(A, w), e(B, w), e(B, w, .15), e(A, w, .15)); quad(g, e(A, -w, .15), e(B, -w, .15), e(B, -w), e(A, -w));
      }
      return laid;
    }
  };
}
