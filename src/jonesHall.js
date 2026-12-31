// The flat industrial roof inland from the Jones Street quay.
// See references/jones-pier.md for the survey and seam positions.
import {inside} from './campusPlan.js';

const plan = [8740,4659, 8860,4939, 8690,5012, 8570,4732];
const angle=.4036, c=Math.cos(angle), s=Math.sin(angle);
const frame=(x,z)=>[(x-870.9)*c-(z-482.75)*s,(x-870.9)*s+(z-482.75)*c];
const west=-9.38, east=9.67, north=-14.48, south=16.37;
const height=(u,v)=>11.247+.00630*u+.00165*v-.16*Math.max(0,-8.68-u);
const base=11.02;
const match=([[p],,,[kind],seed])=>
  seed===351 && kind===0 && p.length===8 && p[0]===8734 && p[1]===4651;

export function jonesHallLevels(W) {
  const part=W.city.parts.find(match);
  if (!part) return;
  const [old]=part[0];
  part[0]=[plan.slice()];
  part[2]=113;
  for (let z=463; z<=503; z+=2) for (let x=855; x<=887; x+=2) {
    const k=(z+1023)/2*1024+(x+1023)/2;
    const [u,v]=frame(x,z);
    if (u>=west && u<=east && v>=north && v<=south) W.surf[k]=height(u,v);
    else if (Math.abs(W.surf[k]-11.11)<.01) W.surf[k]=W.groundAt(x,z);
  }
  for (let z=466; z<=502; z+=4) for (let x=854; x<=886; x+=4) {
    const k=W.cell(x,z);
    if (inside(plan,x,z)) W.cost0[k]=0;
    else if (inside(old,x,z) && !W.cost0[k]) W.cost0[k]=13;
  }
}

export function jonesHallRoof([[p],,,[kind],seed],g) {
  if (seed!==351 || kind!==0 || p.length!==8 || !p.every((v,i)=>v===plan[i])) return;
  const point=(u,v)=>[u,height(u,v),v];
  // Inlay the light joints on the roof plane. The outer west edge
  // sits about 10 cm below the continuation of that plane.
  const edges=[west,-8.68];
  for (let i=-2; i<=2; i++) edges.push(.16+2.9*i, .29+2.9*i);
  edges.push(east);
  const down=([u,,v])=>[u,base,v];
  const fascia=(a,b)=>g.set('#72726b').quad(a,b,down(b),down(a));
  g.push(870.9,0,482.75,0,angle);
  for (let i=1; i<edges.length; i++) {
    const a=point(edges[i-1],north), b=point(edges[i-1],south);
    const c=point(edges[i],south), d=point(edges[i],north);
    g.set(i===1 ? '#75797e' : i%2 ? '#848a90' : '#646b72',.9).quad(a,b,c,d);
    fascia(a,d);
    fascia(c,b);
    if (i===1) fascia(b,a);
    if (i===edges.length-1) fascia(d,c);
  }
  g.set('#675e57').quad([west,base,north],[east,base,north],
    [east,base,south],[west,base,south]);
  g.pop();
  return {lid:1,bare:1,y1:base};
}
