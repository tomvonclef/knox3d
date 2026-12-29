import { bayAngle, bayHeight, bayPoint } from './northBay.js';

// Extrude a cross section between two stations along local +z. Cap the ends
// only at exposed edges, so adjoining spans share a clean seam.
export function span(G, l, r, a, b, low, high, base, roof, wall, front, back, pattern = 0) {
  const A = [l,low,a], B = [r,low,a], C = [r,high,b], D = [l,high,b];
  const foot = p => [p[0],base,p[2]];
  G.set(roof,.8,0,0,pattern).quad(A,D,C,B).set(wall)
    .quad(foot(A),foot(D),D,A).quad(foot(C),foot(B),B,C);
  if (front) G.quad(foot(B),foot(A),A,B);
  if (back) G.quad(foot(D),foot(C),C,D);
}

// Retain the original outline outside the cut, including both taller wings.
export function dabneyBay(G, ring) {
  const point = (u,t) => ring[0].clone().set(...bayPoint(u,t));
  // Vertices 29–32 include the small projecting shaft. Rebuild it separately.
  ring.splice(29, 4, point(-12.9,38.5), point(12.3,38.5));
  G.push(-454,0,439,0,bayAngle);
  G.set('#b4a695').box(-11.15,33.15,5.6,3.5,24.3,3.4);
  G.set('#895647').box(-.3,26,22.85,25.2,10.2,31.3);
  span(G,-8,8,7.25,25.7,bayHeight(7.25),bayHeight(25.7),31.05,'#a85e4d','#804637',true,true);
  for (let u=-7.5; u<8; u+=.75)
    G.set('#8b5146').bar([u,bayHeight(7.25),7.25],[u,bayHeight(25.7),25.7],.035,4);
  G.pop();
}

export function vision(G) {
  const stone = '#d7cdbc', glass = '#384d58';
  G.push(961,0,-143.7,0,Math.atan2(.484,.875));
  // Two inclines interrupted by a shelf and the level southeast roof.
  const stations = [[0,37.91],[13,50],[15.5,50],[40,73.1],[40.8,74.4],[52,74.4],[57,49]];
  for (let i=1; i<stations.length; i++) {
    const [a,low] = stations[i-1], [b,high] = stations[i];
    span(G,-43,43,a,b,low,high,29.3,low===high ? '#bab9b1' : glass,stone,i===1,i===stations.length-1);
    if (low===high || b-a<1) continue;
    const y = t => low + (high-low)*(t-a)/(b-a);
    for (let u=-42; u<=42; u+=7)
      G.set(stone).bar([u,low,a],[u,high,b],.26,4);
    const count = Math.round(Math.abs(high-low)/3.15);
    for (let j=0; j<count; j++) {
      const t = a+(b-a)*(j+.5)/count;
      G.set(stone).box(0,y(t),t,86,.55,.85);
      // Recessed glazing under a projecting concrete sill.
      const side = high > low ? -1 : 1;
      G.set('#273a48').box(0,y(t)-.45,t+side*.3,85.8,.5,.12);
    }
  }
  for (const u of [-37,37]) G.set(stone).box(u,65,28,8,30,9)
    .set(glass).box(u,65,23.47,3.4,27,.12);
  for (let u=-40; u<=40; u+=4)
    for (let y=34; y<49; y+=3.2) G.set(glass).box(u,y,57,3.65,2.65,.08);
  G.pop();
}

// North end in city coordinates. Offset the opposed grades by one story
// at alternating ends. The lower repetitions and support spacing are estimates.
export function northRamp(G, ground) {
  const point = (t,d,y) => [t-450,y,706.7-.097*t+.00326*t*t+d];
  const concrete = '#ada798', rail = '#9c6748';
  function deck(a,b,l,r,y,h) {
    const A=point(a,l,y), B=point(b,l,h), C=point(b,r,h), D=point(a,r,y);
    const down = ([x,v,z]) => [x,v-.32,z];
    G.set(concrete).quad(A,D,C,B).quad(down(A),down(B),down(C),down(D));
    for (const [p,q] of [[A,B],[B,C],[C,D],[D,A]]) G.quad(p,q,down(q),down(p));
  }
  function guard(p,q) {
    const up = ([x,y,z],v) => [x,y+v,z];
    G.set(rail).bar(p,up(p,1.1),.06,4);
    for (const v of [.45,.8,1.1]) G.bar(up(p,v),up(q,v),.047,4);
  }
  const rise = 3.22;
  for (let level=0; level<4; level++) {
    const top = 41.55-level*rise, low = top-rise;
    for (let a=-36; a<32; a+=2) {
      const b=a+2;
      for (const d of [0,7]) {
        const height = t => low+rise*(d ? 22-t : t+28)/50;
        const turn = a < -28 || a >= 22;
        const y = turn ? top : height(a), h = turn ? top : height(b);
        deck(a,b,d,d+7,y,h);
        const edge = d ? 14 : 0;
        guard(point(a,edge,y),point(b,edge,h));
        if (!turn) guard(point(a,7,y),point(b,7,h));
      }
      if (!level && (a%8===0 || a===-36 || a===30)) for (const d of [.4,7.1,13.6]) {
        const [x,,z] = point(a,d,0), base = ground(x,z)-.3;
        const ceiling = a < -28 || a >= 22 ? top : top-rise*(d<7 ? 22-a : a+28)/50;
        G.set(concrete).box(x,(base+ceiling)/2,z,.55,ceiling-base,.55);
      }
    }
    for (const t of [-36,32]) for (let d=0; d<14; d+=2) guard(point(t,d,top),point(t,d+2,top));
  }
}
