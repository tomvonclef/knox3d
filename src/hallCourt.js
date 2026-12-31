// The two attached parts north of the white-roofed hill flats.
// Keep the split and set back two north entrances. Use the survey axes for the
// separate shed slopes, which differ from the wall bearings by 3°.
import { inside as contains } from './campusPlan.js';
import { ShapeUtils, Vector2 } from 'three';

const c = .99198, s = Math.sqrt(1-c*c);
const east = ([[p],,,,seed]) => seed===754 && p?.length===14 && p[0]===6061 && p[1]===-6424;
const original = [5937,-6654,5967,-6490,5932,-6483,5916,-6569,5849,-6556,5852,-6542,
  5886,-6549,5898,-6484,5856,-6476,5869,-6411,5804,-6399,5759,-6631,5837,-6646,5839,-6635];
const restored = [...original.slice(0,22),5767,-6589,5796,-6593,5790,-6637,...original.slice(24),
  5846,-6636,5849,-6614,5880,-6618,5877,-6642];
const west = ([[p],,,,seed]) => seed===754 &&
  [original,restored].some(r => p?.length===r.length && r.every((v,i) => p[i]===v));
const local = ([x,z]) => [c*(x-575.9)-s*(z+663.1), s*(x-575.9)+c*(z+663.1)];

function panels(parts) {
  const e = parts.find(east), w = parts.find(west);
  if (!e || !w || w[0][0].length!==restored.length) return [];
  const ring = ([[p]]) => Array.from({length:p.length/2}, (_,i) => [p[2*i]/10,p[2*i+1]/10]);
  const [SE,SW,junction,,NE,notch,tip] = ring(e);
  const [joint,,right,inside,corner,recess,bay,front,back,heel,toe,NW,fold,turnNW,top,inset,entry,innerL,innerR,exit] = ring(w);
  // Split a mapped wall at a step in roof height, then use the same
  // split for the adjacent slope, wall, trim and surface lookup.
  const cut = (a,b,n,k=1) => {
    const t = (n-local(a)[k])/(local(b)[k]-local(a)[k]);
    return a.map((x,i) => x+t*(b[i]-x));
  };
  const crest = cut(joint,NE,19.64,0), cross = cut(tip,SE,4.12);
  const high = cut(SW,junction,20.46), end = cut(tip,SE,20.46);
  const left = cut(NW,toe,20.52), step = cut(back,heel,20.52);
  const inner = cut(inside,right,10.61);
  const at = (u,v) => [575.9+c*u+s*v,-663.1-s*u+c*v];
  const a=cut(inset,entry,8.49,0), b=cut(corner,inside,8.49,0);
  const d=cut(recess,bay,8.49,0), f=cut(back,front,8.49,0);
  const shoulder=at(19.64,4.12), neck=at(19.64,8.3), rise=at(19.64,10.61);
  const hip=at(19.64,16.62), turn=at(19.64,20.46);
  // Plane equations use the easting and southing in the survey frame.
  return [
    [[NW,fold,turnNW,top,inset,a,b,corner,recess,d,f,back,step,left], u=>44.50+.332*u],
    [[d,bay,front,f], u=>49.21-.33*u],
    [[left,step,heel,toe], (u,v)=>49.74-.323*v],
    [[a,entry,innerL,innerR,exit,joint,crest,shoulder,neck,inside,b], (u,v)=>43.17+.329*v],
    [[crest,NE,notch,tip,cross,shoulder], (u,v)=>44.56+.335*v],
    [[inside,neck,rise,inner], (u,v)=>46.76-.3188*v],
    [[inner,rise,hip,junction,right], u=>42.63+.336*u],
    [[junction,hip,turn,high], u=>42.63+.336*u],
    [[shoulder,cross,end,turn,hip,rise,neck], u=>56.69-.332*u],
    [[high,turn,end,SE,SW], (u,v)=>53.04-.325*v]
  ].map(([points,f]) => {
    // Step junctions split the edge trim. Avoid a collinear sliver
    // when triangulating the otherwise straight roof edge.
    const vertices = points.filter(([x,z],i) => {
      const [a,b] = points[(i+points.length-1)%points.length], [u,v] = points[(i+1)%points.length];
      return Math.abs((a-x)*(v-z)-(b-z)*(u-x))>1e-7;
    });
    const contour = vertices.map(p => new Vector2(...p));
    const top = p => f(...local(p));
    return {points,top,tiles:ShapeUtils.triangulateShape(contour,[]).map(face=>face.map(i=>vertices[i]))};
  });
}

export function hallCourt(W,part,g,spans,facade) {
  if (!west(part) && !east(part)) return false;
  const roofs = panels(W.city.parts);
  if (!roofs.length) return false;
  // Build both parts once so the former party wall has no double face.
  if (east(part)) return true;
  const bottom=part[1]/10-1.5, edges = new Map();
  const lift = ([x,z],h) => [x,h,z];
  for (const {points,top,tiles} of roofs) {
    g.set('#969e9f',.92);
    for (const [a,b,d] of tiles) {
      const up = (b[1]-a[1])*(d[0]-a[0]) > (d[1]-a[1])*(b[0]-a[0]);
      g.tri(...(up ? [a,b,d] : [a,d,b]).map(p => lift(p,top(p))));
    }
    for (const [i,p] of points.entries()) {
      const q=points[(i+1)%points.length], key=[p,q].sort().join();
      const edge=edges.get(key);
      if (!edge) edges.set(key,{p,q,top});
      else if (top(p)>edge.top(p)) edges.set(key,{p,q,top,lower:edge.top});
      else edge.lower=top;
    }
  }
  for (const {p,q,top,lower} of edges.values()) {
    const a=top(p), b=top(q), wall=Math.min(a,b)-.18;
    if (lower && Math.abs(a-lower(p))+Math.abs(b-lower(q))<1e-6) continue;
    if (!lower) {
      facade(p,q,bottom,wall);
      if (Math.hypot(p[0]-q[0],p[1]-q[1])>=6) g.recordWall(spans,...p,...q,bottom,wall);
    }
    const base = p => lower ? lower(p) : wall;
    g.set('#c9c8ba',.91).quad(lift(p,a),lift(q,b),lift(q,b-.13),lift(p,a-.13));
    g.set('#965f4d',.92,0,0,16).quad(lift(p,a-.13),lift(q,b-.13),lift(q,base(q)),lift(p,base(p)));
  }
  return true;
}

export function hallCourtLevels(W) {
  const w = W.city.parts.find(west);
  if (!w || !W.city.parts.some(east)) return;
  w[0] = [restored.slice()];
  for (let x=575; x<=589; x+=2) for (let z=-665; z<=-657; z+=2) {
    if (contains(original,x,z) && !contains(restored,x,z)) {
      W.surf[(z+1023)/2*1024+(x+1023)/2] = W.groundAt(x,z);
    }
  }
  // Only this center clears both walls by .55 m. The central recess
  // ends .4 m beyond (586,-662), so leave that cell blocked.
  const k = W.cell(578,-662);
  if (!W.cost0[k]) {
    W.cost0[k] = 13;
    W.navH[k] = W.groundAt(578,-662);
  }
  for (const {top,tiles} of panels(W.city.parts)) for (const [a,b,d] of tiles) {
    const [u,v]=a, x=b[0]-u, z=b[1]-v, p=d[0]-u, q=d[1]-v, det=x*q-z*p;
    for (let i=575; i<=607; i+=2) for (let j=-667; j<=-639; j+=2) {
      const r=((i-u)*q-(j-v)*p)/det, t=((j-v)*x-(i-u)*z)/det;
      if (r>=0 && t>=0 && r+t<=1) W.surf[(j+1023)/2*1024+(i+1023)/2] = top([i,j]);
    }
  }
}
