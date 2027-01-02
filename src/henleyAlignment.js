import { deckShapes, sampleDeck } from './decks.js';

// USGS points on both parapets, in the frame of the chord between
// approaches. Keep both street joins, the grades and the pier stations.
// See J14 in references/riverfront/bridges.md.
const henley = ([p,,,name]) => name==='Henley Street' && p[0]===360 && p[1]===3914;
const paths = new Set(['283,4002','3129,8673','3111,8683','273,4007']);
const sideTrace = ([p,w]) => w===52 && paths.has(p[0]+','+p[1]);

export function alignHenley(W) {
  const {city} = W, deck = city.decks.find(henley), road = city.roads.find(henley);
  if (!deck || !road || deck[1]!==229) return;

  // Clear only heights sampled from these old strips. The two sidewalks
  // were each baked twice, one sagging all the way to the water. Allow
  // for the maximum of a 2 m pixel at the edges of the old raster.
  const old = city.decks.filter(d=>d===deck || sideTrace(d));
  for (const src of old) {
    const shape = deckShapes([src]).D[0];
    shape.lo.fill(-src[1]/20-1.2);
    shape.hi.fill(src[1]/20+1.2);
    // The steep false approach over open water changes by more than
    // a metre across a pixel. Allow its higher corner in the maximum.
    sampleDeck(shape,0,(i,h)=>{
      const x=(i%1024)*2-1023, z=(i>>10)*2-1023;
      const bed=W.groundAt(x,z);
      if (Math.abs(W.surf[i]-h)<(bed<0 ? 1.4 : .5)) W.surf[i]=bed;
    });
  }
  city.decks = city.decks.filter(d=>!sideTrace(d));

  const p=deck[0], dx=305.4-36, dz=876-391.4, length=Math.hypot(dx,dz);
  for (let i=3;i<p.length-3;i+=3) {
    const s=((p[i]/10-36)*dx+(p[i+1]/10-391.4)*dz)/length;
    const off=(.185+.00134*s)*Math.min(1,s/23,(length-s)/30);
    p[i]=10*(36+(s*dx-off*dz)/length);
    p[i+1]=10*(391.4+(s*dz+off*dx)/length);
  }
  // The deck builder adds 1.2 m at each edge to reach the parapet.
  deck[1]=236;
  road[0]=p.filter((_,i)=>i%3!==2);
  sampleDeck(deckShapes([deck]).D[0],0,(i,h)=>{ W.surf[i]=Math.max(W.surf[i],h); });
}

// Keep a separate path inside each parapet for Explore. The navigation
// grid stays on the streets and towpath below.
export function henleyWalk(W) {
  const deck=W.city.decks.find(henley), runs=[], rails=[];
  if (!deck) return [runs,rails];
  const {P,side}=deckShapes([deck]).D[0];
  for (const sign of [-1,1]) {
    const at=(i,w)=>[P[i][0]+sign*w*side[i][0],P[i][1]+.04,P[i][2]+sign*w*side[i][1]];
    for (let i=1;i<P.length;i++) {
      runs.push([...at(i-1,11.86),...at(i,11.86),1.68]);
      const [a,h,b]=at(i-1,12.81), [x,k,z]=at(i,12.81);
      rails.push([a,b,x,z,Math.min(h,k),1.14+Math.abs(h-k)]);
    }
  }
  return [runs,rails];
}
