// I-40 west of the downtown interchange. Here u runs southeast across
// the sign truss and v southwest along the road. See references/stripes/interstates.md.
import apron from './interstateApron.json' with { type: 'json' };
import { terrainLine } from './parkwayBend.js';

const angle = .72542, c = Math.cos(angle), s = Math.sin(angle);
const X = -972.253, Z = -481.44;
const point = (u,v) => [X + c*u - s*v, Z + s*u + c*v];

export function onInterstate(x,z) {
  if (x < -1030 || x > -904 || z < -555 || z > -391) return false;
  let hit = false;
  for (let i=0, j=apron.length-1; i<apron.length; j=i++) {
    const [a,b] = apron[i], [d,e] = apron[j];
    if ((b>z) !== (e>z) && x < a + (d-a)*(z-b)/(e-b)) hit = !hit;
  }
  return hit;
}

// Top of the concrete in the laser scan, at ten-metre sections.
const sections = [
  [-70, 1.86, 25.74], [-60, 1.51, 25.77], [-50, 1.27, 25.82], [-40, .97, 25.85],
  [-30, .84, 25.91], [-20, .76, 25.94], [-10, .72, 25.97], [-5, .68, 25.81],
  [0, .65, 25.61], [5, .65, 25.91], [10, .61, 26.04], [20, .5, 26.11],
  [30, .48, 26.13], [40, .4, 26.16], [50, .18, 26.23], [60, -.06, 26.25],
  [70, -.39, 26.3], [77, -.57, 26.34]
];

export function interstateCap(x,z,top) {
  const u = (x-X)*c + (z-Z)*s, v = -(x-X)*s + (z-Z)*c;
  if (u < -1 || u > 2.1 || v < -70) return top;
  for (let i=1; i<sections.length; i++) {
    const [v1,u1,h1] = sections[i];
    if (v > v1) continue;
    const [v0,u0,h0] = sections[i-1], t = (v-v0)/(v1-v0);
    if (Math.abs(u - (u0 + t*(u1-u0))) <= .14) return Math.max(top,h0 + t*(h1-h0));
    break;
  }
  return top;
}

// The median and three pairs of legs share the walking exclusions.
// The laser resolves two chords and two groups of overhead panels.
export function interstateSign(W,g) {
  const fences = [];
  let prev;
  g?.push(X,0,Z,0,-angle);
  for (const [v,u,h] of sections) {
    const [x,z] = point(u,v), y = W.groundAt(x,z);
    const row = [[u-.38,y-.32,v], [u-.38,y+.11,v], [u-.19,y+.36,v], [u-.14,h,v],
      [u+.14,h,v], [u+.19,y+.36,v], [u+.38,y+.11,v], [u+.38,y-.32,v]];
    if (prev) {
      const low = Math.min(y,prev.y)-.32;
      fences.push([prev.x,prev.z,x,z,low,Math.max(h,prev.h)-low]);
      if (g) for (let j=0; j<7; j++)
        g.set(j===3 ? '#d3c5af' : '#b0a694',.89).quad(prev.row[j],row[j],row[j+1],prev.row[j+1]);
    }
    if (g && (!prev || v===77)) {
      const end = prev ? [...row].reverse() : row;
      for (let j=0; j<3; j++) g.set('#b0a694',.89).quad(end[j],end[j+1],end[6-j],end[7-j]);
    }
    prev = { x,z,y,h,row };
  }

  const steel = '#acb3b2', posts = [-30.35,.65,27.45], beam = u => 33.84 + .0023*u;
  for (const u of posts) {
    const y = W.groundAt(...point(u,0)), top = beam(u);
    fences.push([...point(u,-.72),...point(u,.72),y-.2,top-y+.2]);
    if (!g) continue;
    g.set('#bebbb0',.85).box(u,y+.15,0,.84,1.1,1.98);
    g.set(steel,.6,.45);
    for (const v of [-.55,.55]) g.cyl(u,(top+y+.55)/2,v,.17,top-y-.33,10);
    for (let h = top-.04; h>y+.8; h-=1.46) g.bar([u,h,-.55],[u,h,.55],.077,6,1,true);
  }
  if (!g) return fences;
  for (let i=1; i<posts.length; i++) {
    const a=posts[i-1], b=posts[i], count=i===1 ? 22 : 20;
    for (const v of [-.55,.55]) {
      for (const y of [0,-1.12]) g.bar([a,beam(a)+y,v],[b,beam(b)+y,v],.075,8,1,true);
      for (let j=0; j<count; j++) {
        const p=a+(b-a)*j/count, q=a+(b-a)*(j+1)/count;
        g.bar([p,beam(p)-(j%2)*1.12,v],[q,beam(q)-(1-j%2)*1.12,v],.049,6,1,true);
        if (v>0) g.bar([p,beam(p),-.55],[q,beam(q),.55],.043,5,1,true);
      }
    }
  }
  // Face the signs toward approaching vehicles. Small top tabs, brackets,
  // the maintenance platforms and the color of each face are estimates.
  for (const [a,b,top] of [[-24.1,-19.3,35.1],[-19,-13.7,35.54],[-13.5,-5.65,35.18],
    [6.18,10.26,34.76],[13.65,16.05,34.2],[16.12,19.66,34.78]]) {
    const u=(a+b)/2, k=Math.sign(u), h=top-31.95, w=b-a;
    g.set(steel,.56,.46).box(u,top-h/2,.87*k,w,h,.15);
    g.set('#235c4a',.7).box(u,top-h/2,.96*k,w-.14,h-.14,.045);
    g.set('#89908f',.6,.42).box(u,31.83,1.18*k,w,.09,.78);
    for (let p=a+.4; p<b; p+=1.55) {
      g.box(p,top-h/2,.69*k,.08,h,.26);
      g.bar([p,31.79,1.54*k],[p,32.72,.55*k],.055,5);
    }
  }
  g.set('#235c4a',.7).box(-22.6,35.35,-.87,2.9,.5,.15).box(-16.65,35.81,-.87,3.45,.54,.15);
  g.pop();
  return fences;
}

// Five lanes westbound, three through lanes and the dotted exit eastbound.
// The two pairs of centerlines meet too early to place the paint from
// them. Keep the mapped axes and join their original stripes at v = -80.
export function interstatePaint(vert,groundAt) {
  const line = terrainLine(vert,groundAt);
  // v, yellow edge, division between the westbound approaches, white edge,
  // eastbound yellow edge, lane next to exit, white edge
  const rows = [
    [-80,-5.1,-15.2,-19.65,5.55,15.63,20.3],
    [-76,-5.14,-15.43,-19.70,5.42,15.79,20.40],
    [-72,-5.14,-15.9,-20.83,5.31,15.95,20.44],
    [-62,-4.78,-16.38,-23.4,4.87,16.28,20.1],
    [-50,-4.4,-16,-23.48,4.52,16,19.77],
    [-40,-4.2,-15.7,-23.1,4.2,15.68,19.33],
    [-20,-3.9,-15.1,-22.6,4,15.4,19],
    [0,-3.5,-14.75,-22.1,3.8,15.17,18.9],
    [20,-3.3,-14.55,-21.9,3.5,15,18.7],
    [40,-3.3,-14.43,-21.9,3.23,14.75,18.5],
    [60,-3.46,-14.56,-21.98,2.98,14.46,18.2],
    [80,-3.85,-15,-22.43,2.6,14,17.75],
    [100,-4.4,-15.4,-22.86,2,13.4,17.15]
  ];
  const lane = (v,k) => {
    let j=1;
    while (j<rows.length-1 && rows[j][0]<v) j++;
    const a=rows[j-1], b=rows[j], t=(v-a[0])/(b[0]-a[0]);
    return a[k]*(1-t) + b[k]*t;
  };
  // Stop the stripe just inside the model's western edge.
  function stripe(path,width=.15,color=1) {
    const p=[];
    for (const [u,v] of path) {
      const [x,z]=point(u,v);
      if (x < -1023.9) {
        if (!p.length) return;
        const [a,b]=p.at(-1);
        p.push([-1023.9,b+(z-b)*(a+1023.9)/(a-x)]);
        break;
      }
      p.push([x,z]);
    }
    if (p.length>1) line(p,width,color);
  }
  for (const k of [1,3,4,6]) stripe(rows.map(r => [r[k],r[0]]),.15,k===1||k===4 ? 5 : 1);
  const solid = (k,end) => stripe([...rows.filter(r=>r[0]<end).map(r=>[r[k],r[0]]), [lane(end,k),end]]);
  solid(2,-17.6);
  solid(5,-41.5);
  // Other edge of the narrow gore where the exit starts.
  stripe([[17.21,-80.09],[17.04,-72],[16.9,-62],[16.47,-50],[15.86,-41.5]]);
  function dashes(a,b,f,phase,begin=-80,period=12.2,half=1.52) {
    const at = v => [lane(v,a)*(1-f)+lane(v,b)*f,v];
    for (let v=phase; v<100; v+=period) {
      if (v-half<begin) continue;
      stripe([at(v-half),at(v+half)]);
    }
  }
  dashes(1,2,1/3,4.9-6*12.2);
  dashes(1,2,2/3,3.65-6*12.2);
  dashes(2,2,0,9.55-2*12.2,-17.6);
  dashes(2,3,.5,3.9-6*12.2);
  dashes(4,5,1/3,-73.2);
  dashes(4,5,2/3,-73.2);
  dashes(5,5,0,-39.2,-41.5,3.6,.56);
  // The paired westbound arrows and the short arrow into the exit.
  for (const u of [-20.6,-16.92]) {
    stripe([[u,-17.75],[u,-15.12]],.51);
    stripe([[u-.93,-15.2],[u,-13.76],[u+.93,-15.2]],.4);
    stripe([[u-.87,-15.18],[u+.87,-15.18]],.32);
  }
  stripe([[15.42,10.45],[18.48,4.38]],.36);
  stripe([[16.61,6.44],[18.48,4.38],[18.12,7.15]],.34);
}
