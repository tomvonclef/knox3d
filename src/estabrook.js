// The eastern Estabrook exit is a service road in the map. Its drive
// flares into three lanes beside Neyland. See references/stripes/campus.md.
import { arrowShape } from './arrows.js';

const length = Math.hypot(41.8,68.9), c = 41.8/length, s = 68.9/length;
const point = (u,v) => [-214+c*u+s*v,827.1-s*u+c*v];

// Cover the gap between the mapped parking aisle and the flared
// driveway. u runs along the crossing and v points toward Neyland.
export const estabrookPavement = `
 if(w.x> -231. && w.x< -205. && w.y>811. && w.y<838.){
   vec2 p=w-vec2(-214.,827.1);
   float u=dot(p,vec2(${c},-${s})), v=dot(p,vec2(${s},${c}));
   float left=-6.25-.33*abs(v+5.6), right=7.+.135*min(v,0.)+.19*min(v+6.,0.);
   float edge=min(min(u-left,right-u),min(v+11.5,2.8-v));
   L.g=max(L.g,edge);
   L.b=min(L.b,-edge);
   sX=min(sX,-edge);
 }
`;

// The two cars captured turning through the bend occupy moving lanes.
export function onEstabrook(x,z) {
  if (x < -248 || x > -205 || z < 811 || z > 838) return false;
  const u = c*(x+214)-s*(z-827.1), v = s*(x+214)+c*(z-827.1);
  if (v >= -11.5 && v <= 2.8 && u >= -6.25-.33*Math.abs(v+5.6) &&
      u <= 7+.135*Math.min(v,0)+.19*Math.min(v+6,0)) return true;
  const radius = Math.hypot(x+227.3,z-837.8);
  return x < -222 && radius > 12.4 && radius < 19.5;
}

export function estabrookPaint(bar,vert,groundAt) {
  // The bright centers repeat every 92 cm in the October 2025 image.
  for (let i=0; i<16; i++) {
    const u = -7.59+.92*i;
    bar(...point(u,-.28),...point(u,1.44),.48,null);
  }
  bar(...point(-6.65,-1.92),...point(1.18,-1.92),.48,null);
  bar(-251.74,826.16,-252.87,830.71,.49,null);

  // The divider and the line between the two outbound lanes curve
  // independently. Join each pair of segments across a common edge.
  const stripe = (path,half,kind) => {
    let previous;
    for (const [i,[x,z]] of path.entries()) {
      const [a,b] = path[Math.max(i-1,0)], [d,e] = path[Math.min(i+1,path.length-1)];
      const scale = half/Math.hypot(d-a,e-b);
      const edge = [-1,1].map(k => [x-k*scale*(e-b),z+k*scale*(d-a)]);
      if (previous) for (const k of [0,1,3,0,3,2]) {
        const [X,Z] = (k < 2 ? previous : edge)[k%2];
        vert(X,groundAt(X,Z)+.055,Z,[k%2 ? half : -half,0,half,-kind],[0,0,0,0]);
      }
      previous = edge;
    }
  };
  stripe([[-236.38,823.31],[-234.19,822.38],[-232.12,821.69],[-229.62,821.25],
    [-227,821.19],[-224.94,821.19],[-223.12,821.38],[-220.38,822],[-217.94,823.06],
    [-215.44,824.62]],.08,5);
  stripe([[-237.25,828],[-235.56,826.88],[-233.12,825.68],[-230.25,825],
    [-227.38,824.69],[-224.56,824.88],[-221.94,825.63],[-219.5,826.69],
    [-217.16,827.88]],.095,1);

  // Paired arrows just before the fork.
  for (const [x,z,angle,turn] of [[-242.81,832.69,.34,'L'],[-239.19,833.5,.34,'R']]) {
    const dx = Math.sin(angle), dz = -Math.cos(angle);
    for (const tri of arrowShape(turn)) for (const [a,b] of tri) {
      const X = x+dx*a-dz*b, Z = z+dz*a+dx*b;
      vert(X,groundAt(X,Z)+.055,Z,[0,0,.5,-1],[0,0,0,0]);
    }
  }
}
