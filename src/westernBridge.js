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

// The masts stand on brackets outside both parapets, mostly in pairs 40 to
// 60 m apart. Positions are from the 2016 survey, except for the one at
// (-919.7, -241.5), which is from the 2025 aerial.
const masts = [
  [-479, -232.7], [-485.7, -256.4], [-519.2, -219], [-525.4, -242.5],
  [-573.5, -204.8], [-566.9, -230.4], [-687.6, -186.9], [-688, -209.5],
  [-753.1, -191.8], [-750.4, -211.4], [-812.9, -201.2], [-807.8, -221.8],
  [-868.5, -218.1], [-860.7, -237.9], [-909.2, -260.3], [-919.7, -241.5]
];

// Finds the deck beside a point: its section, offset and edges there.
function beside(spans, x, z) {
  let best = null;
  for (const { P, side, lo, hi } of spans) for (let i = 1; i < P.length; i++) {
    const a = P[i-1], b = P[i], ex = b[0]-a[0], ez = b[2]-a[2];
    const t = ((x-a[0])*ex + (z-a[2])*ez) / (ex*ex + ez*ez);
    if (!(t >= 0 && t <= 1)) continue;
    const mix = (p, q) => p + t*(q-p);
    const cx = mix(a[0],b[0]), cz = mix(a[2],b[2]);
    const l = Math.hypot(mix(side[i-1][0],side[i][0]), mix(side[i-1][1],side[i][1]));
    const dx = mix(side[i-1][0],side[i][0])/l, dz = mix(side[i-1][1],side[i][1])/l;
    const v = (x-cx)*dx + (z-cz)*dz, off = Math.abs(v);
    if (off < 16 && (!best || off < best.off)) {
      best = { off, v, cx, cz, dx, dz, y: mix(a[1],b[1]), lo: mix(lo[i-1],lo[i]), hi: mix(hi[i-1],hi[i]) };
    }
  }
  return best;
}

const westernDecks = W => westernSpans(deckShapes(W.city.decks.filter(western)).D);

// Rows for lampPlan: [x, y, z, bearing, kind].
export function westernMasts(W) {
  const spans = westernDecks(W);
  return masts.flatMap(([x, z]) => {
    const d = beside(spans, x, z);
    if (!d) return [];
    const v = d.v < 0 ? d.lo - .15 : d.hi + .15, s = -Math.sign(v);
    return [[d.cx + v*d.dx, d.y - .4, d.cz + v*d.dz, Math.atan2(s*d.dx, s*d.dz), 2]];
  });
}

// Whether a generated mast stands on one of the measured decks.
export function onWestern(W) {
  const spans = westernDecks(W);
  return (x, y, z) => {
    const d = beside(spans, x, z);
    return !!d && Math.abs(d.y - y) < 2 && d.v > d.lo - .5 && d.v < d.hi + .5;
  };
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
