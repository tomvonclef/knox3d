import { deckShapes, hallNorth, sampleDeck } from './decks.js';
import { hallSection } from './hallMedian.js';

// Through the southbound bend the baked center rose above the survey
// and buried the median. Allow for the deck's render offset. The same
// stations drive the bridge and the paint ribbon. Keep the joint at
// z = -804.6 and the separate northbound landing unchanged.
function hallBend(W) {
  const decks = W.city.decks.filter(d => d[3] === 'Hall of Fame Drive');
  const south = decks.find(([p]) => p[0] === 4147 && p[1] === -11373);
  if (!south) return;
  const profile = new Map([
    [-8948,36.46], [-8887,36.46], [-8827,36.46], [-8766,36.46], [-8706,36.44],
    [-8645,36.41], [-8585,36.37], [-8525,36.33], [-8465,36.28], [-8404,36.24],
    [-8344,36.2], [-8284,36.15], [-8225,36.11], [-8165,36.07], [-8105,36.07]
  ]);
  const p = south[0];
  for (let i = 0; i < p.length; i += 3) if (profile.has(p[i+1])) p[i+2] = 10 * profile.get(p[i+1]);

  const surface = new Map();
  const spans = deckShapes(decks).D;
  // Replace only cells covered by the changed southbound span. In
  // the overlap keep whichever of the two decks stands higher.
  sampleDeck(spans.find(d => d.src === south), 0, (k,h) => {
    const z = (k>>10)*2 - 1023;
    if (z > -904 && z < -803) surface.set(k, h);
  });
  for (const d of spans) if (hallNorth(d.src)) sampleDeck(d, 0, (k,h) => {
    if (surface.has(k)) surface.set(k, Math.max(h,surface.get(k)));
  });
  for (const [k,h] of surface) W.surf[k] = h;
  for (let z = -902; z <= -806; z += 4) for (let x = 422; x <= 458; x += 4) {
    const i = W.cell(x,z), k = (z+1022)/2*1024+(x+1022)/2;
    if (W.navH[i] < 35) continue;
    const samples = [k,k+1,k+1024,k+1025].map(j => surface.get(j));
    if (samples.every(Number.isFinite)) W.navH[i] = samples.reduce((a,b) => a+b)/4;
  }
  for (let z = -1023; z < -778; z += 2) {
    const [west,east,h] = hallSection(z);
    for (let x = 2*Math.floor(west/2)+1; x <= east; x += 2) {
      if (x >= west) W.surf[(z+1023)/2*1024+(x+1023)/2] = h;
    }
  }
}

// The first 12 m of the northbound bridge are level. At the south
// abutment the old navigation threshold put feet on the bank below.
// Stay clear of the overlapping, higher southbound deck to the west.
export function hallLanding(W) {
  hallBend(W);
  const span = deckShapes(W.city.decks.filter(d => d[3]==='Hall of Fame Drive')).D.find(d => hallNorth(d.src));
  if (!span) return () => undefined;
  const P = span.P.slice(0,3);
  const lo = [-1.5,-1.5,-1.5];
  sampleDeck({...span,P,lo},0,(k,h) => { W.surf[k] = Math.max(W.surf[k],h); });
  const edge = (i,d) => [P[i][0]+span.side[i][0]*d,P[i][2]+span.side[i][1]*d];
  const ring = [0,1,2].map(i => edge(i,lo[i])).concat([2,1,0].map(i => edge(i,span.hi[i])));
  return (x,z) => {
    if (x >= 427 && x <= 463 && z <= -778.95 && z >= -1024) {
      const [west,east,h] = hallSection(z);
      if (x >= west && x <= east) return h;
    }
    if (x<453 || x>467 || z< -827 || z> -812) return;
    let on = false;
    for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
      const [a,b] = ring[i], [c,d] = ring[j];
      if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) on = !on;
    }
    if (on) return P[0][1];
  };
}
