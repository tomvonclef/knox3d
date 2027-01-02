// Eastbound Neyland at the end of the grassy median by Henley.
// The turning lane begins beyond the last diagonal. See references/stripes/riverfront.md.
import pavement from './neylandPavement.json' with { type: 'json' };
import walnut from './walnutMouth.json' with { type: 'json' };

export function onNeylandApron(x,z) {
  const polygon = x>=276 && x<=298 && z>=397 && z<=415 ? walnut :
    x>=115 && x<=201 && z>=445 && z<=511 ? pavement : null;
  if (!polygon) return false;
  let hit = false;
  for (let i = 0, j = polygon.length-1; i < polygon.length; j = i++) {
    const [a,b] = polygon[i], [c,d] = polygon[j];
    if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) hit = !hit;
  }
  return hit;
}

export const neylandEast = r => r.name === 'Neyland Drive' && r.p[0][0]===-31.3 && r.p[0][1]===611.7;
export const medianStart = 182, medianEnd = 280;
const c = Math.cos(.609), s = Math.sin(.609);
const point = (u,v) => [146+c*u+s*v,489-s*u+c*v];

// Fit the yellow edge and white shoulder independently of the mapped
// centerline. The ends join the ordinary road at stations 182 and 280.
const yellow = [[-33.733,-3.665],[-29,-2.48],[-18,-2.3],[-4,-2.08],[7,-1.94],
  [16,-2.12],[22,-2.4],[29,-3.1],[38,-4.1],[45,-5.15],[52,-6.5],[63.802,-6.951]];
const white = [[-33.99,2.329],[-29,4.6],[-16,4.94],[-5,5.12],[6,5.16],[19,4.85],
  [32,4.55],[39,4.7],[49,5.15],[54,4.63],[64.268,1.543]];
const dashes = [[-28.9,1.12],[-16.85,1.4],[-4.7,1.56],[7.85,1.55],
  [20.4,1.3],[32.8,.87],[45.1,.28],[57.35,-.74]];
const diagonal = [[-19.98,-5.59,-17.3,-2.55],[-4.92,-5.75,-1.75,-2.3],
  [10.16,-6.18,13.78,-2.3],[24.91,-6.54,28.9,-3.36],[41.1,-6.77,43.68,-5.2]];

export function neylandMedianPaint(bar,vert,groundAt) {
  function edge(path,kind) {
    let previous;
    for (let i = 0; i < path.length; i++) {
      const [a,b] = path[i];
      const [u,v] = path[Math.max(0,i-1)], [p,q] = path[Math.min(path.length-1,i+1)];
      const w = .075/Math.hypot(p-u,q-v);
      const row = [-1,1].map(t => point(a-t*(q-v)*w,b+t*(p-u)*w));
      if (previous) {
        const n = Math.ceil(Math.hypot(a-u,b-v)/1.25);
        for (let k = 0; k < n; k++) for (const j of [0,1,3,0,3,2]) {
          const side = j%2, t = (k+(j>>1))/n;
          const [X,Z] = previous[side].map((v,i) => v+t*(row[side][i]-v));
          vert(X,groundAt(X,Z)+.055,Z,[side ? .075 : -.075,0,.075,-kind],[0,0,0,0]);
        }
      }
      previous = row;
    }
  }
  edge(yellow,5);
  edge(white,1);
  for (const [u,v] of dashes) bar(...point(u-1.49,v),...point(u+1.49,v),.15,null);
  for (const [a,b,p,q] of diagonal) bar(...point(a,b),...point(p,q),.41,null,5);
}

// Along the stadium frontage the inside yellow lines enclose a
// painted island. Positive station runs northeast, v points to the river.
// The two lines join in a point at the railroad crossing and
// meet the generic left edges at u = 46.
const stadiumLines = [
  [-73,6.9,7.04],[-66.3,5.93,6.28],[-58.8,5.08,6.1],[-49,3.72,5.53],[-42,3.29,5.25],[-36,2.96,5.02],
  [-28,2.48,4.72],[-21,2.23,4.66],[-14,2.1,4.72],[-6,2.08,4.79],
  [0,2.17,4.81],[7,2.26,4.4],[12,2.54,3.98],[18,3.04,3.46]
];
const scale = 1/Math.hypot(1,2.25);
const stadiumPoint = (u,v) => [-237+(u+2.25*v)*scale,887+(v-2.25*u)*scale];

export function stadiumMedianPaint(bar) {
  const yellow = (a,b,p,q,w=.15) => bar(...stadiumPoint(a,b),...stadiumPoint(p,q),w,null,5);
  for (let i = 1; i < stadiumLines.length; i++) {
    const [u,l,r] = stadiumLines[i-1], [b,p,q] = stadiumLines[i];
    yellow(u,l,b,p);
    yellow(u,r,b,q);
  }
  // End each diagonal inside both yellow lines as the width changes.
  function edge(u,k) {
    const i = stadiumLines.findIndex(([b]) => b>=u);
    const a = stadiumLines[i-1], b = stadiumLines[i];
    return a[k]+(b[k]-a[k])*(u-a[0])/(b[0]-a[0]);
  }
  for (const u of [-39.3,-36.65,-33.42,-30.1,-26.95,-23.83,-21.12,-18.1,
    -15.3,-12.11,-8.97,-6.11,-2.83,.04,3.2,6.4]) {
    const a = u-.76, b = u+.76;
    yellow(a,edge(a,1)+.19,b,edge(b,2)-.19,.4);
  }
  // The eastbound left turn opens beyond the taper.
  yellow(18,3.04,31,3.76);
  yellow(31,3.76,46,4.301);
  yellow(18,3.46,25,3.78);
  yellow(25,3.78,31,4.08);
  yellow(31,4.08,42,4.48);
  bar(...stadiumPoint(25,6.34),...stadiumPoint(35,7.12),.15,null);
  bar(...stadiumPoint(35,7.12),...stadiumPoint(46,8.382),.15,null);
}
