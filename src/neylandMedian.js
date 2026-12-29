// Eastbound Neyland at the end of the grassy median by Henley.
// The turning lane begins beyond the last diagonal. See references/stripes.md.
import pavement from './neylandPavement.json' with { type: 'json' };

export function onNeylandApron(x,z) {
  if (x<115 || x>201 || z<445 || z>511) return false;
  let hit = false;
  for (let i = 0, j = pavement.length-1; i < pavement.length; j = i++) {
    const [a,b] = pavement[i], [c,d] = pavement[j];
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
