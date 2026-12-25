// Hesler Biology, UTM 17N tile 2570597SE. Coordinates relative to the
// north re-entrant corner. U follows the long wall and V goes out to the Hill.
const l = Math.hypot(37.1,13.3);
export const east = 37.1/l, south = 13.3/l;
export const heslerPoint = (u,v) => [-571.7+east*u+south*v,646.2+south*u-east*v];
// The sidewalk crosses the bridge obliquely. Use a common profile for
// the paved surface and walking strips, with a shorter run by the stair.
export const apronEnd = u => 21.5-1.35*(u-3.74)/5.09;
export const heslerHeight = (v,u=3.74) => {
  const t=Math.max(0,Math.min(1,(u-3.74)/5.09));
  const start=19.94-1.8*t, end=apronEnd(3.74+5.09*t);
  const pavement=41.93-.104*t;
  return v<=start ? 42.784-.032*v : (42.784-.032*start)+(pavement-(42.784-.032*start))*(v-start)/(end-start);
};
export const heslerBridge = ([p,w]) => w===52 && p[0]===-5589 && p[1]===6257;
// Rise from the lower entrance to Circle Drive. Landings and step count
// are inferred from the side photograph and the 2016 elevation profile.
export const stairRuns = [[3.4,38.92,9,40.55,10],[9,40.55,10.4,40.55,1],[10.4,40.55,16.2,42.23,10]];
export const landings = [[2,38.3,3.4,38.92],[16.2,42.23,20.6,41.95]];
export const stairCentre = 10.15;
export const eastHeight = v => 42.805-.019*v-.045*Math.max(0,v-15);
export const eastCentre = 38.46;
// Circle Drive approaches at an angle. The east parapet turns out beside
// the stair landing. The west parapet continues straight to the sidewalk.
export const parapets = [[[3.94,0],[3.94,19.94]],[[7.42,0],[7.42,16.26],[8.62,18.14]]];
export function heslerWalk() {
  const point = (u,v,height=heslerHeight(v,u)) => { const [x,z] = heslerPoint(u,v); return [x,height,z]; };
  const deck = [[...point(5.68,0),...point(5.68,16.26),3.04]], fences = [];
  for (const line of parapets) for(let i=1;i<line.length;i++) {
    const [x,a]=line[i-1], [u,b]=line[i], count=Math.ceil((b-a)/3);
    const at=t=>heslerPoint(x+(u-x)*t,a+(b-a)*t);
    for(let j=1;j<=count;j++) {
      fences.push([...at((j-1)/count),...at(j/count),heslerHeight(a+(b-a)*j/count)-.08,1.22]);
    }
  }
  for (const [a,y,b,h] of stairRuns) {
    deck.push([...point(stairCentre,a,y),...point(stairCentre,b,h),2.32]);
    for (const u of [stairCentre-1.16,stairCentre+1.16]) {
      fences.push([...heslerPoint(u,a),...heslerPoint(u,b),y-.12,h-y+1.12]);
    }
  }
  for(const [a,y,b,h] of landings) deck.push([...point(stairCentre,a,y),...point(stairCentre,b,h),2.38]);
  // Keep the transverse passage open underneath the bridge.
  for (const u of [3.94,7.42]) for (const [a,b] of [[0,1.28],[4.8,u===7.42?16.26:19.94]]) {
    fences.push([...heslerPoint(u,a),...heslerPoint(u,b),36,5.8]);
  }
  // Subdivide the widening apron for the constant-width walk strips.
  for(let j=0;j<4;j++) {
    const a=16.26+j*.47, b=a+.47, width=3.04+(j+.5)*.3;
    deck.push([...point(4.16+width/2,a),...point(4.16+width/2,b),width]);
  }
  for (let i=0; i<4; i++) {
    const u=4.69+i*1.06, turn=19.94-1.8*(u-3.74)/5.09;
    for(const [a,b] of [[18.14,turn],[turn,apronEnd(u)]]) deck.push([...point(u,a),...point(u,b),1.06]);
  }
  for (const [a,b] of [[0,15],[15,17]]) {
    deck.push([...point(eastCentre,a,eastHeight(a)),...point(eastCentre,b,eastHeight(b)),3.31]);
  }
  for (const u of [eastCentre-1.86,eastCentre+1.86]) {
    fences.push([...heslerPoint(u,0),...heslerPoint(u,12.8),36,7.8]);
  }
  return [deck,fences];
}

export function heslerLevels(city) {
  // Part 67 is the exposed lower storey of 68. Their separately
  // simplified rings left thin ledges near the downhill corner.
  const [lower,upper,wing] = city.parts.slice(67,70);
  if (wing?.[4]!==683 || lower?.[4]!==683 || upper?.[4]!==683 || upper[0][0][0]!==-5900) return;
  lower[0][0].splice(0,8,...upper[0][0].slice(6,14));
  lower[0][0].splice(-6,6,...upper[0][0].slice(-2),...upper[0][0].slice(0,6));
  // The taller east wing has its own eaves. The survey split its roof
  // off as a floating third part. Give the two wings a shared party wall
  // and use the ground footprint for their common north and east faces.
  const base=lower[0][0], west=upper[0][0];
  const seam=wing[0][0].slice(2,8);
  const junction=base.slice(8,10);
  wing[0][0]=[...base.slice(8,30),...west.slice(34,40),...seam];
  west.splice(14,26,...junction,...seam.slice(4),...seam.slice(2,4),...seam.slice(0,2));
  wing[1]=upper[1];
  wing[2]=543;
  wing[3]=[0,'#804334'];
  wing[6]=41;
  wing[7]=[4,0,46,151,94,77];
  lower[3] = [0,'#90523e'];
  upper[3] = [0,'#90523e'];
  upper[2] = 503;
  upper[6] = 39;
  upper[7] = [4,0,46,173,107,89];
}
