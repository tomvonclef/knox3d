import { deckShapes, sampleDeck } from './decks.js';

const western = ([, , , name]) => name === 'Western Avenue';

// Grand Avenue and the railroad pass below the same 27 m deck.
// The north parapet gets farther from the mapped centerline toward
// the eastern approach. See the cross sections in references/stripes.md.
function eastCrossing(decks) {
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

// The next crossing west, over World's Fair Park Drive, has narrower
// walks. The north parapet moves about 1.7 m across the mapped axis.
// Survey stations along the 51-point deck, with offsets north and south.
// Meet the existing landings without changing their width.
const sections = [
  [0,10.45,10.45], [2,11.95,11.85], [7,11.42,11.94], [11,11.20,11.62],
  [14,11.59,11.17], [16,12.10,11.13], [21,12.16,11.02], [27,12.49,10.75],
  [33,12.74,10.56], [41,12.86,10.45], [48,12.90,10.45], [50,10.45,10.45]
];

export const westernViaduct = d => western(d.src) && d.P.length === 51;

export function westernSpans(decks) {
  const spans = eastCrossing(decks);
  const long = decks.find(westernViaduct);
  if (long) {
    for (let k=1; k<sections.length; k++) {
      const [a,n,s] = sections[k-1], [b,u,v] = sections[k];
      for (let i=a; i<=b; i++) {
        const f = (i-a)/(b-a);
        long.hi[i] = n + f*(u-n);
        long.lo[i] = -(s + f*(v-s));
      }
    }
    spans.push(long);
  }
  return spans;
}

export function westernLevels(W) {
  const spans = westernSpans(deckShapes(W.city.decks.filter(western)).D);
  // Lane paint reads the decimeter heights from the original points.
  if (spans.length >= 2) spans[1].src[0][2] = spans[0].src[0].at(-1);
  // Replace the separate sidewalk heights as well as the roadway.
  for (const span of spans) sampleDeck(span, 0, (k, h) => { W.surf[k] = h; });
}

// Keep the five existing caps. Offsets along each cap are positive
// toward Ramsey Street. The first column formerly stood on Grand and
// the next south column met a rail. Estimate both from clearances.
export function westernPiers(g, deck, groundAt) {
  const v = .6*deck.w;
  g.set('#a39c8f', .9, 0, 0, 5);
  for (const [i, offsets] of [[13,[0]], [20,[-3.5,v]], [27,[-v,v]], [34,[-v,v]], [41,[-v,v]]]) {
    const [x,y,z] = deck.P[i], [dx,dz] = deck.side[i];
    g.push(x,0,z,0,Math.atan2(-dz,dx));
    g.box(0,y-1.97,0,deck.w*1.9,1,1.7);
    for (const u of offsets) {
      let low = Infinity;
      for (const a of [u-.7,u+.7]) for (const b of [-.7,.7]) {
        low = Math.min(low, groundAt(x+dx*a-dz*b,z+dz*a+dx*b));
      }
      const base = low-.15, top = y-1.7;
      g.box(u,(base+top)/2,0,1.4,top-base,1.4);
    }
    g.pop();
  }
}
