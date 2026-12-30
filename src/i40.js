// I-40 west over Blackstock. Offsets from the mapped centre to the
// outsides of the two parapets (USGS cross sections, references/stripes.md).
// Ease into the mapped widths at either end. The north shoulder opens
// into the exit ramp before the nose of the barrier.
import { deckShapes, sampleDeck } from './decks.js';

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

// The curved ramp above Oak Avenue carries one lane between broad
// shoulders. USGS cross sections locate the west face at each 6 m
// station. Ease both edges back into the unmeasured ends.
const oakRamp = ([p, w, cl]) => cl === 0 && w === 56 && p.length === 120 &&
  p[0] === -5914 && p[1] === -5243 && p.at(-3) === -5188;
const westEdge = [3.25,3.5,3.45,3.25,3.2,3.35,3.25,3.05,2.95,3.45,
  3.6,3.65,3.45,3.05,3.65,4.2,4.55,4.45,4.3,4.25,4.8,5.05,5.15];

export function oakShoulders(decks) {
  const d = decks.find(deck => oakRamp(deck.src));
  if (!d) return;
  westEdge.forEach((v, j) => {
    d.lo[j + 2] = -v;
    d.hi[j + 2] = 10.2 - v;
  });
  for (const i of [1, 25]) {
    for (const edge of [d.lo, d.hi]) edge[i] = (edge[i - 1] + edge[i + 1]) / 2;
  }
  return d;
}
const lastOak = westEdge.length + 2;
export const oakBarrier = i => i >= 1 && i < lastOak;

// Keep the pier cap inside the fascia as the west edge moves inward.
export function oakPier(d, i) {
  const [x, y, z] = d.P[i], [sx, sz] = d.side[i], offset = (d.hi[i] + d.lo[i]) / 2;
  return [x + sx * offset, y, z + sz * offset];
}

// The upright outside continues the fascia. A broad sloped foot faces
// traffic. Close only the exposed ends, sharing each section at a bend.
export function westboundBarriers(g, deck, lift) {
  parapets(g, deck, lift, solidBarrier, deck.P.length - 1);
}

export function oakBarriers(g, deck, lift) {
  parapets(g, deck, lift, i => i >= 1, lastOak);
}

function parapets(g, deck, lift, include, last) {
  for (const s of [-1, 1]) {
    let prev;
    g.set('#b6b1a6', .9, 0, 0, 5);
    for (let i = 0; i <= last; i++) {
      if (!include(i, s)) continue;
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
      if (!prev || i === last) {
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
  sampleDeck(westboundShoulders(deckShapes([src]).D), 7, (k, h) => { W.surf[k] = Math.max(W.surf[k], h); });
}

// The lower walking grid remains on Oak and Blackstock. Clear the
// former west overhang only where the old surface belongs to the ramp.
export function oakSurface(W) {
  const src = W.city.decks.find(oakRamp);
  if (!src) return;
  const decks = deckShapes([src]).D, ramp = decks[0];
  ramp.P = ramp.P.slice(0, lastOak + 2);
  sampleDeck(ramp, 0, (k, h) => {
    if (Math.abs(W.surf[k] - h) < .35) {
      W.surf[k] = W.groundAt((k % 1024) * 2 - 1023, (k >> 10) * 2 - 1023);
    }
  });
  sampleDeck(oakShoulders(decks), 0, (k, h) => { W.surf[k] = Math.max(W.surf[k], h); });
}
