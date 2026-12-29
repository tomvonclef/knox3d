import { deckShapes, sampleDeck } from './decks.js';

const western = ([, , , name]) => name === 'Western Avenue';

// Grand Avenue and the railroad pass below the same 27 m deck.
// The north parapet gets farther from the mapped centerline toward
// the eastern approach. See the cross sections in references/stripes.md.
export function westernSpans(decks) {
  const east = decks.find(d => western(d.src) && d.P.length === 20);
  const west = decks.find(d => western(d.src) && d.P.length === 3);
  if (!east || !west) return [];
  const joint = east.P.at(-1);
  if (joint[0] !== west.P[0][0] || joint[2] !== west.P[0][2]) return [];
  // Share one transverse section at the mapped split.
  west.side[0] = east.side.at(-1);
  west.P[0][1] = joint[1];
  for (const d of [east, west]) {
    d.P.forEach(([x], i) => {
      const north = 12.94 + .007 * (x - east.P[0][0]);
      d.hi[i] = north;
      d.lo[i] = north - 27;
    });
  }
  return [east, west];
}

export function westernLevels(W) {
  const spans = westernSpans(deckShapes(W.city.decks.filter(western)).D);
  if (!spans.length) return;
  // Lane paint reads the decimeter heights from the original points.
  spans[1].src[0][2] = spans[0].src[0].at(-1);
  // Replace the separate sidewalk heights as well as the roadway.
  for (const span of spans) sampleDeck(span, 0, (k, h) => { W.surf[k] = h; });
}
