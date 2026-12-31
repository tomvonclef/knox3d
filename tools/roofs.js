// Compares the flat roofs that landmarks draw with the color that the map
// data has for them, sampled from the October 2025 aerial.
import * as T from 'three';
import { inside } from '../src/campusPlan.js';
import { roofTone } from '../src/roofColor.js';

const CELL = 4, STEP = 1.5;
export const lightness = ([r, g, b]) => .3 * r + .59 * g + .11 * b;

const srgb = v => v < .0031308 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - .055;

// How much lighter (above 0) or darker (below) a roof is drawn than its color
// in the aerial allows. A landmark may use the tone the rest of the city
// draws for that color, the aerial's own color or anything in between, give or
// take the slack.
export function offTone(drawn, sampled, slack = [30, 20]) {
  const tone = lightness(roofTone(sampled)[0].map(v => 255 * srgb(v))), own = lightness(sampled), is = lightness(drawn);
  return Math.round(Math.max(0, is - Math.max(tone, own) - slack[1]) + Math.min(0, is - Math.min(tone, own) + slack[0]));
}

// Rows of { part, seed, x, z, area, mesh, drawn, sampled }, both colors from 0
// to 255, for the parts whose top is at least half level landmark faces of one
// color. A face more than three meters below the top belongs to something under
// the roof, which city.js then draws.
export function flatRoofs(meshes, W) {
  const faces = [], cells = new Map(), v = new T.Vector3(), key = (a, b) => a * 1000 + b;
  for (const m of meshes) {
    m.updateWorldMatrix(true, false);
    const g = m.geometry, p = g.attributes.position, c = g.attributes.color, n = (g.index ?? p).count;
    for (let i = 0; i < n; i += 3) {
      const id = [0, 1, 2].map(k => g.index ? g.index.getX(i + k) : i + k);
      const q = id.map(e => v.fromBufferAttribute(p, e).applyMatrix4(m.matrixWorld).toArray());
      const u = [0, 1, 2].map(k => q[1][k] - q[0][k]), w = [0, 1, 2].map(k => q[2][k] - q[0][k]);
      const ny = u[2] * w[0] - u[0] * w[2], l = Math.hypot(u[1] * w[2] - u[2] * w[1], ny, u[0] * w[1] - u[1] * w[0]);
      if (Math.abs(ny) < .02) continue;
      const f = { q, m, e: id[0], c, flat: c && Math.abs(ny) > .98 * l };
      faces.push(f);
      const span = k => [Math.floor(Math.min(...q.map(a => a[k])) / CELL), Math.floor(Math.max(...q.map(a => a[k])) / CELL)];
      const [x0, x1] = span(0), [z0, z1] = span(2);
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) {
        const k = key(a, b);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(f);
      }
    }
  }
  const top = (x, z) => {
    let best = null, y = -Infinity;
    for (const f of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const [a, b, c] = f.q, d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      const s = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, t = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
      if (s < 0 || t < 0 || s + t > 1) continue;
      const h = s * a[1] + t * b[1] + (1 - s - t) * c[1];
      if (h > y) y = h, best = f;
    }
    return best && { y, f: best };
  };
  const rows = [];
  W.city.parts.forEach((part, i) => {
    const [ring, ...holes] = part[0], X = ring.filter((_, k) => !(k % 2)), Z = ring.filter((_, k) => k % 2);
    // city.js draws the decks of parking garages, in colors of their own.
    if (!ring.length || part[3][0] === 6) return;
    const hits = new Map(); let all = 0;
    for (let x = Math.min(...X) / 10 + .5; x < Math.max(...X) / 10; x += STEP) for (let z = Math.min(...Z) / 10 + .5; z < Math.max(...Z) / 10; z += STEP) {
      if (!inside(ring, x, z) || holes.some(h => inside(h, x, z))) continue;
      all++;
      const t = top(x, z);
      if (!t?.f.flat || t.y < part[2] / 10 - 3 || t.y > part[2] / 10 + 4) continue;
      const { f } = t, rgb = [0, 1, 2].map(k => Math.round(255 * srgb(f.c.getComponent(f.e, k))));
      const id = f.m.name + '|' + rgb;
      hits.set(id, (hits.get(id) ?? 0) + 1);
    }
    if (all < 25 || !hits.size) return;
    const [[id, count]] = [...hits].sort((a, b) => b[1] - a[1]), [mesh, rgb] = id.split('|');
    if (count < .5 * all) return;
    rows.push({ part: i, seed: part[4], x: Math.round(X.reduce((a, b) => a + b) / X.length / 10), z: Math.round(Z.reduce((a, b) => a + b) / Z.length / 10),
      area: Math.round(all * STEP * STEP), mesh, drawn: rgb.split(',').map(Number), sampled: part[5].map(v => Math.min(255, v)) });
  });
  return rows;
}
