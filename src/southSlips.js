// The south bank dock just downstream of the railroad. u runs southwest
// along the inside float, v up the gangways. See references/riverfront/south-bank.md.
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
  g.set('#d2bd9d',.86,0,0,3).add(flat(edge,deck).toNonIndexed());
  g.set('#584c42',.9);
  edge.forEach(([x,z],i)=>{
    const [a,b]=edge[(i+1)%edge.length];
    g.quad([x,deck,z],[x,.08,z],[a,.08,b],[a,deck,b]);
  });
  // The October view shows an orange square with a shadow on the
  // western float. Model a temporary shade clear of the walking strip.
  const shade = (u,v,h) => xyz(west.point(95.7+u,3.48+v),deck+h);
  const corners = [[-1.55,-1.55],[-1.55,1.55],[1.55,1.55],[1.55,-1.55]];
  for (const [i,[u,v]] of corners.entries()) {
    const [a,b] = corners[(i+1)%4];
    g.set('#c5c1b9',.63,.35).bar(shade(u,v,0),shade(u,v,2.24),.033);
    g.set(i%2 ? '#e99850' : '#f2a766',.89)
      .tri(shade(u,v,2.24),shade(a,b,2.24),shade(0,0,3))
      .quad(shade(u,v,2.24),shade(u,v,2.08),shade(a,b,2.08),shade(a,b,2.24));
  }
  // The pale transoms break up the three dark covers.
  for (const [x,,z,angle,scale,tint] of southSlipBoats()[0]) {
    if (tint !== '#687786') continue;
    g.push(x,0,z,0,angle,0).set('#d7d4cc',.68)
      .box(0,.54,-5.03*scale[2],1.95,.16,.54).pop();
  }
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

// Moored hulls in the October 2025 frame. Use the same axes as the
// walkways so every boat stays between adjacent fingers. The station
// is the center of the berth. The second coordinate is reach inland.
export function southSlipBoats() {
  const boats = [[],[]];
  function berth(arm, station, reach, length, tint, pontoon = false) {
    const [x,z] = arm.point(station,reach), [a,b] = arm.point(station,reach-1);
    const scale = length / (pontoon ? 7.2 : 10.4);
    boats[+pontoon].push([x,0,z,Math.atan2(a-x,b-z),
      [pontoon ? .95 : .8, pontoon ? .9 : .85, scale], tint]);
  }
  const pale = '#fffdf1', blue = '#687786';
  berth(west,94.93,10.23,7.6,'#d8d3bb');
  berth(west,103.83,10.17,7.5,blue);
  berth(west,108.28,9.5,7.1,pale);
  berth(west,112.73,8.57,7.7,'#aeabb2');
  berth(bend,2.1,8.81,7.05,pale,true);
  berth(bend,11.17,8.91,8.8,blue);
  berth(bend,15.61,9.41,9.08,pale);
  berth(bend,20.05,8.58,5.9,'#f0e8d4',true);
  berth(bend,24.49,8.91,8.25,'#c0c1c0',true);
  berth(bend,28.93,8.43,7.48,'#fff1cc');
  berth(bend,33.37,8.94,7.55,blue);
  berth(bend,37.81,8.73,6.55,pale);
  return boats;
}
