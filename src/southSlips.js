// The south bank dock just downstream of the railroad. u runs southwest
// along the inside float, v up the gangways. See references/riverfront.md.
const s = .56, c = Math.sqrt(1 - s*s);
const at = (u,v) => [112.5 - s*u + c*v, 929.4 + c*u + s*v];
const deck = .75, center = u => -.28 - .017*u;
const xyz = ([x,z], y = deck) => [x,y,z];
const ramps = [
  [-2.03,-12.3,16.8,2.64,2.1],
  [50.65,-.06,17.2,2.65,1.53]
];
const walks = [];
// The two longer rows at the western end have different berth sizes.
// Distance along the outside rail and reach inland are in metres.
function arm(x,z,endX,endZ,inner,outer,stations,reach,width) {
  const fingers = [];
  const a = Math.atan2(endZ-z,endX-x), C = Math.cos(a), S = Math.sin(a);
  const point = (u,v) => [x+C*u-S*v,z+S*u+C*v];
  const mid = t => xyz(point(t,(inner(t)+outer(t))/2));
  const length = Math.hypot(endX-x,endZ-z);
  walks.push([...mid(0),...mid(length),Math.min(inner(0)-outer(0),inner(length)-outer(length))]);
  for (const t of stations) {
    const tip = point(t,reach(t));
    fingers.push([point(t-width/2,inner(t-width/2)),point(t-width/2,reach(t)),
      point(t+width/2,reach(t)),point(t+width/2,inner(t+width/2))]);
    walks.push([...mid(t),...xyz(tip),width]);
  }
  return { point, fingers: fingers.flat() };
}
const spaced = (n,step,start) => Array.from({length:n},(_,i) => start+i*step);
const west = arm(-85.6,1076.4,10.5,995.5,t=>8.85-.037*t,t=>3.16-.016*t,
  [-.82,5,10.65,16.5,22.3,28.1,33.92,39.8,45.9,52,58,64.28,70.38,...spaced(12,4.45,74.9)],
  t=>t<73 ? 20.95-.027*t : 16.7-.026*t,1.08);
const bend = arm(10.5,995.5,43.4,947.7,()=>2.95,()=>0,[-.3,...spaced(12,4.44,4.51)],t=>13+.009*t,.93);
const east = arm(43.4,947.7,95.2,915.3,()=>3.1,()=>0,spaced(6,4.44,4.83),()=>11.6,.93);
walks.push([...xyz(at(-2.03,-20.5)),...xyz(at(-2.03,-12.3)),2.7],
  [...xyz(at(.06,-13.3)),...xyz(at(.06,center(0))),1.98],
  [...xyz(at(.06,center(0))),...xyz(at(53.7,center(53.7))),2.05]);
const innerFingers = [4.67,9.35];
for (const u of innerFingers) walks.push([...xyz(at(u,center(u))),...xyz(at(u,-10.55)),1.06]);

export function southPier(r) {
  return r.length === 44 && r[0] === 964 && r[1] === 9153;
}

export function southSlipsWalk() {
  const decks = walks.slice(), rails = [];
  for (const [u,a,b,h,w] of ramps) {
    decks.push([...xyz(at(u,a)),...xyz(at(u,b),h),w]);
    for (const sign of [-1,1]) {
      const x = u+sign*w/2;
      for (let j=0; j<6; j++) rails.push([...at(x,a+(b-a)*j/6), ...at(x,a+(b-a)*(j+1)/6),
        deck+(h-deck)*j/6, 1.04+(h-deck)/6]);
    }
  }
  return [decks,rails];
}

export function southSlips(g,P,flat) {
  // Follow the mapped breakwater up to the new slips. Trace the
  // walkway and its fingers as one surface with no overlapping ends.
  const edge = [...P.slice(0,5),west.point(-1.55,3.18),west.point(-1.55,8.91),
    ...west.fingers, bend.point(-.84,4.16), ...bend.fingers,
    [45.32,950.15], ...east.fingers,[95.61,918.69],at(1.05,-16.8),at(1.05,-1.32)];
  // The inside float has two fingers in October 2025.
  for (const u of innerFingers) {
    const left = u-.53, right = u+.53;
    edge.push(at(left,center(left)-1.025),at(left,-10.55),at(right,-10.55),at(right,center(right)-1.025));
  }
  edge.push(at(53.7,center(53.7)-1.025),at(53.7,center(53.7)+1.025),
    at(-.98,center(-.98)+1.025),at(-.98,-12.3),at(-3.08,-12.3),at(-3.08,-20.5));
  g.set('#c8b397',.86,0,0,3).add(flat(edge,deck).toNonIndexed());
  g.set('#584c42',.9);
  edge.forEach(([x,z],i)=>{
    const [a,b]=edge[(i+1)%edge.length];
    g.quad([x,deck,z],[x,.08,z],[a,.08,b],[a,deck,b]);
  });
  for (const [u,a,b,h,w] of ramps) {
    const side = k=>[xyz(at(u+k*w/2,a)),xyz(at(u+k*w/2,b),h)];
    const [[x,y,z],[X,Y,Z]] = side(-1), [l,r] = side(1);
    g.set('#b9b7ad',.8).quad([x,y,z],l,r,[X,Y,Z]);
    for(const k of [-1,1]){
      const [[a0,y0,b0],[a1,y1,b1]]=side(k);
      g.set('#716f68',.9).quad([a0,y0,b0],[a1,y1,b1],[a1,y1-.18,b1],[a0,y0-.18,b0]);
      const p=(t,d)=>[a0+(a1-a0)*t,y0+(y1-y0)*t+d,b0+(b1-b0)*t];
      g.set('#b3b9b7',.53,.42);
      for(const d of [.14,.58,1.04]) g.bar(p(0,d),p(1,d),.033,5,1,true);
      const count=Math.ceil((b-a)/2);
      for(let i=0;i<=count;i++)g.bar(p(i/count,0),p(i/count,1.04),.039,5,1,true);
    }
  }
}
