// I-40 west over Blackstock. Offsets from the mapped centre to the
// outsides of the two parapets (USGS cross sections, references/stripes.md).
// Ease into the mapped widths at either end. The north shoulder opens
// into the exit ramp before the nose of the barrier.
import { deckShapes } from './decks.js';

const westbound = ([p, width, road]) => road === 0 && width === 126 && p.length === 81 &&
  p[0] === -4974 && p[1] === -7902 && p.at(-3) === -6483;
const south = [8.3, 9.4, 10.4, 10.65, 10.65, 10.7, 10.7, 10.8, 10.8, 10.8, 10.8, 10.85, 10.85, 10.95, 11, 11, 11, 9.5];
const north = [8.2, 9.3, 10.6, 11.8, 12, 12, 11.9, 11.8, 11.6, 11.6, 11.3, 11.2, 10.9, 10.7, 9.3];

export function westboundShoulders(decks) {
  const deck = decks.find(d => westbound(d.src));
  if (!deck) return;
  south.forEach((w, i) => { deck.lo[i + 8] = -w; });
  north.forEach((w, i) => { deck.hi[i + 11] = w; });
  return deck;
}

export const solidBarrier = (i, side) => i >= (side < 0 ? 8 : 15);

// The upright outside continues the fascia. A broad sloped foot faces
// traffic. Close only the exposed ends, sharing each section at a bend.
export function westboundBarriers(g, deck, lift) {
  for (const s of [-1, 1]) {
    let prev;
    g.set('#b6b1a6', .9, 0, 0, 5);
    for (let i = 0; i < deck.P.length; i++) {
      if (!solidBarrier(i, s)) continue;
      const [x, y, z] = deck.P[i], [dx, dz] = deck.side[i];
      const at = (inset, h) => {
        const d = (s < 0 ? deck.lo[i] : deck.hi[i]) - s * inset;
        return [x + d * dx, y + h, z + d * dz];
      };
      const row = [at(0, .05), at(0, .84), at(.26, .84), at(.36, .33), at(.62, .11), at(.62, lift)];
      if (prev) {
        const [a, b] = s > 0 ? [prev, row] : [row, prev];
        for (let j = 0; j + 1 < a.length; j++) g.quad(a[j], b[j], b[j + 1], a[j + 1]);
      }
      if (!prev || i === deck.P.length - 1) {
        // Keep the fan at the outside heel. From the toe it would
        // cross the concave break between the two sloping faces.
        const forward = s > 0 ? !prev : !!prev;
        for (let j = 1; j + 1 < row.length; j++) {
          if (forward) g.tri(row[0], row[j], row[j + 1]);
          else g.tri(row[0], row[j + 1], row[j]);
        }
      }
      prev = row;
    }
  }
}

// Update only the 2 m top surface. The 4 m walking grid carries the
// street below the interstate and must stay down on Blackstock.
export function westboundSurface(W) {
  const src = W.city.decks.find(westbound);
  if (!src) return;
  const { P, lo, hi, side } = westboundShoulders(deckShapes([src]).D);
  const edge = (i, row) => [P[i][0] + side[i][0] * row[i], P[i][1], P[i][2] + side[i][1] * row[i]];
  for (let i = 7; i + 1 < P.length; i++) {
    const a = edge(i, lo), b = edge(i, hi), c = edge(i + 1, hi), d = edge(i + 1, lo);
    for (const [p, q, r] of [[a, b, c], [a, c, d]]) {
      const u = q[0] - p[0], v = q[2] - p[2], w = r[0] - p[0], t = r[2] - p[2], det = u * t - v * w;
      const start = k => 2 * Math.floor(Math.min(p[k], q[k], r[k]) / 2) + 1;
      for (let z = start(2); z <= Math.max(p[2], q[2], r[2]); z += 2) {
        for (let x = start(0); x <= Math.max(p[0], q[0], r[0]); x += 2) {
          const s = ((x - p[0]) * t - (z - p[2]) * w) / det;
          const f = ((z - p[2]) * u - (x - p[0]) * v) / det;
          if (s < 0 || f < 0 || s + f > 1) continue;
          const k = ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
          W.surf[k] = Math.max(W.surf[k], p[1] + s * (q[1] - p[1]) + f * (r[1] - p[1]));
        }
      }
    }
  }
}
