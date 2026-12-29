import { deckShapes, hallNorth, sampleDeck } from './decks.js';

// The first 12 m of the northbound bridge are level. At the south
// abutment the old navigation threshold put feet on the bank below.
// Stay clear of the overlapping, higher southbound deck to the west.
export function hallLanding(W) {
  const span = deckShapes(W.city.decks.filter(d => d[3]==='Hall of Fame Drive')).D.find(d => hallNorth(d.src));
  if (!span) return () => undefined;
  const P = span.P.slice(0,3);
  const lo = [-1.5,-1.5,-1.5];
  sampleDeck({...span,P,lo},0,(k,h) => { W.surf[k] = Math.max(W.surf[k],h); });
  const edge = (i,d) => [P[i][0]+span.side[i][0]*d,P[i][2]+span.side[i][1]*d];
  const ring = [0,1,2].map(i => edge(i,lo[i])).concat([2,1,0].map(i => edge(i,span.hi[i])));
  return (x,z) => {
    if (x<453 || x>467 || z< -827 || z> -812) return;
    let on = false;
    for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
      const [a,b] = ring[i], [c,d] = ring[j];
      if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) on = !on;
    }
    if (on) return P[0][1];
  };
}
