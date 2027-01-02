// The red roof between Cooper and Broadway, just north of I-40.
// Both sections rise from the same south eave. Measure north from
// that wall to the two ridges in references/roof-layouts/north.md.
import { inside } from './campusPlan.js';

const matches = p => p[4] === 350 && p[0][0][0] === -3583 && p[0][0][1] === -8981;
const main = 10.49, wing = 6.45, wall = 31.35;
const depth = ([x,z]) => ((x+358.3)*2.9 - (z+898.1)*32.9)/Math.hypot(2.9,32.9);
const top = (p,r) => 31.885 + .248*(r-Math.abs(depth(p)-r));
const at = (a,b,d) => a.map((x,i) => x+(b[i]-x)*(d-depth(a))/(depth(b)-depth(a)));

export function broadwayWingRoof(part,g) {
  if (!matches(part)) return;
  const ring = part[0][0];
  const [sw, back, corner, nw, ne, se] = [0,2,4,6,8,10].map(i => [ring[i]/10,ring[i+1]/10]);
  const left = at(sw,back,wing), joint = at(corner,nw,wing), right = at(se,ne,wing);
  const west = at(corner,nw,main), east = at(se,ne,main);
  const high = (p,r=main) => [p[0],top(p,r),p[1]];
  const base = p => [p[0],wall,p[1]];
  const edge = (a,b,r) => g.quad(base(a),high(a,r),high(b,r),base(b));

  // Share the continuous south plane up to the lower ridge.
  g.set('#8e6f69',.78);
  g.tri(high(sw),high(se),high(joint));
  g.tri(high(sw),high(joint),high(left));
  g.tri(high(se),high(right),high(joint));
  g.quad(high(left),high(joint),high(corner,wing),high(back,wing));
  g.quad(high(joint),high(right),high(east),high(west));
  g.quad(high(west),high(east),high(ne),high(nw));

  g.set('#cdc6b8',.9);
  edge(sw,left);
  edge(left,back,wing);
  edge(back,corner,wing);
  // Close only the exposed face between the two slopes.
  g.tri(high(joint),high(west),high(corner,wing));
  g.tri(high(corner,wing),high(west),high(corner));
  edge(corner,nw);
  edge(nw,ne);
  edge(ne,east);
  edge(east,right);
  edge(right,se);
  edge(se,sw);
  return {lid:1,bare:1,y1:wall};
}

export function broadwayWingLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  const ring = part[0][0];
  for (let x=-359; x<=-323; x+=2) for (let z=-921; z<=-895; z+=2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (inside(ring,x,z)) {
      const west = x < -349.9-(z+912)*.7/8;
      W.surf[k] = top([x,z],west ? wing : main);
    } else if (W.surf[k]>31.8 && W.surf[k]<34.5) {
      // Clear the old overhang just outside the mapped walls.
      W.surf[k] = W.groundAt(x,z);
    }
  }
}
