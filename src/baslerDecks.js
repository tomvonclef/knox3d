// Basler Boathouse on the north bank. Same frame as boathouse.js.
// u is positive out into the river, v positive downstream.
import { baslerAccess } from './baslerAccess.js';

const yaw=-.57594, c=Math.cos(yaw), s=Math.sin(yaw);
const at=(u,h,v)=>[-156.096+u*c+v*s,h,811.075-u*s+v*c];

function layout(g) {
  const walks=[], fences=[];
  if (g) g.push(-156.096,0,811.075,0,yaw);
  function deck(u,h,v,x,k,z,width,depth=.23,color='#b8af9e') {
    walks.push([...at(u,h,v),...at(x,k,z),width]);
    if (!g) return;
    const len=Math.hypot(x-u,z-v), pitch=Math.atan2(h-k,len);
    g.push((x+u)/2,(k+h)/2,(z+v)/2,0,Math.atan2(x-u,z-v));
    g.set(color,.84).box(0,-depth/2/Math.cos(pitch),0,width,depth,Math.hypot(len,h-k),pitch);
    g.pop();
  }
  function rail(u,h,v,x,k,z) {
    const n=Math.max(1,Math.ceil(Math.abs(k-h)/.32));
    const point=t=>at(u+(x-u)*t,h+(k-h)*t,v+(z-v)*t);
    for (let i=0;i<n;i++) {
      const [a,b,d]=point(i/n),[p,q,r]=point((i+1)/n);
      fences.push([a,d,p,r,Math.min(b,q),1.06+Math.abs(q-b)]);
    }
    if (!g) return;
    const posts=Math.ceil(Math.hypot(x-u,z-v)/1.96);
    g.set('#64625a',.55,.27);
    for (let i=0;i<=posts;i++) {
      const t=i/posts;
      g.cyl(u+(x-u)*t,h+(k-h)*t+.51,v+(z-v)*t,.044,1.08,7);
    }
    for(const dy of [.31,.67,1.06]) g.bar([u,h+dy,v],[x,k+dy,z],dy===1.06?.057:.026);
  }

  // Northern apron. A 2 m transition meets the raised sill on the
  // existing building, above the adjacent survey points.
  deck(3.12,4.02,-43,3.12,3.55,-28.18,11.86,.37,'#c0b9aa');
  deck(1.65,3.55,-28.18,1.65,3.82,-26.18,8.92,.37,'#c0b9aa');
  deck(7.58,3.55,-28.18,7.58,3.55,-24.7,2.94,.37);
  rail(-2.81,4.02,-43,6.48,4.02,-43);
  rail(-2.81,4.02,-43,-2.81,3.58,-29.1);
  // Short return to the rail-side corner of the building. A second
  // landing below it spans the mouth of Second Creek.
  deck(-4.1,3.58,-29.1,-4.1,3.82,-26.18,2.58,.36,'#9b9181');
  rail(-5.39,3.58,-29.1,-2.81,3.58,-29.1);
  rail(-5.39,3.58,-29.1,-5.39,3.82,-26.18);
  deck(-9.2,.49,-30.81,-2.81,.68,-30.81,2.68,.27,'#948a73');
  rail(-9.2,.49,-32.15,-2.81,.68,-32.15);
  rail(-9.2,.49,-29.47,-5.39,.60,-29.47);

  // The paved path alongside the track is carried across the creek.
  deck(-11.03,3.16,-49,-11.03,3.11,-27,3.26,.34,'#b1aa99');
  deck(-11.03,3.11,-27,-11.03,3.40,-14.1,3.26,.34,'#b1aa99');
  rail(-9.4,3.15,-44,-9.4,3.11,-27);
  if (g) {
    for (const v of [-40,-33,-26,-20])
      g.set('#817c6f',.9).box(-11.03,1.1,v,3.2,3.42,.4);
  }
  rail(9.05,4.02,-43,9.05,3.55,-28.18);
  rail(9.05,3.55,-28.18,9.05,3.55,-24.7);
  rail(6.11,3.55,-24.7,9.05,3.55,-24.7);
  if (g) {
    for (const v of [-41.45,-35.1,-28.4]) {
      const h=4.02-.47*(v+43)/14.82;
      g.set('#7f796d',.92).box(3.12,h-.65,v,11.7,.58,.57);
      for (const u of [-2.06,3.12,8.25]) g.cyl(u,h/2-1,v,.28,h+1,9);
    }
  }
  // South loading apron. The outside rail follows the slant of the
  // bank to the narrow projecting platform. Blend the inner side into
  // the paved approach at its current height.
  deck(-.85,3.82,26.18,-.85,3.59,28.35,10.24,.36,'#c4bab0');
  deck(-.85,3.59,28.35,-.85,3.62,30.16,10.24,.36,'#c4bab0');
  deck(-2,3.62,30.16,-2,3.64,33.45,7.94,.36,'#c4bab0');
  deck(1.97,3.62,31.805,9.84,3.55,31.805,3.29,.4,'#b8b1a8');
  rail(4.27,3.82,26.18,4.27,3.59,28.35);
  rail(4.27,3.59,28.35,4.27,3.62,30.16);
  rail(4.27,3.62,30.16,9.84,3.55,30.16);
  rail(9.84,3.55,30.16,9.84,3.55,33.45);
  rail(9.84,3.55,33.45,1.97,3.64,33.45);
  rail(1.97,3.64,33.45,-5.97,3.76,38.14);
  // Stair-step the walking strips inside the triangular return.
  for (let i=0;i<8;i++) {
    const u=-5.97+(i+.5)*.9925, t=(8-i)/8;
    walks.push([...at(u,3.64,33.45),...at(u,3.64+.12*t,33.45+4.69*t),.9925]);
  }
  if (g) {
    const a=[-5.97,3.64,33.45],b=[-5.97,3.76,38.14],d=[1.97,3.64,33.45];
    const under=([x,y,z])=>[x,y-.42,z];
    g.set('#c4bab0',.84).tri(a,b,d).tri(under(a),under(d),under(b));
    g.set('#837769',.9).quad(b,under(b),under(d),d).quad(a,under(a),under(b),b);
    for(const u of [1.5,5.1,9.25]) {
      g.box(u,3.04,31.805,.46,.39,3.24);
      for(const v of [30.61,33]) g.cyl(u,1.1,v,.22,3.61,9);
    }
  }
  baslerAccess(deck,rail,g);
  if (g) g.pop();
  return [walks,fences];
}

export const baslerWalk = () => layout();
export function baslerDecks(g) { layout(g); }

// Retain both walking strips through the underpass. The pedestrian
// query starts at the lower level, the overhead map at the higher one.
let spans;
export function baslerHeight(x,z,upper=false) {
  if (x< -195 || x> -59 || z<700 || z>860) return;
  spans ??= baslerWalk()[0].map(([a,h,b,p,k,q,w])=>{
    const dx=p-a,dz=q-b,d=dx*dx+dz*dz;
    return {a,h,b,dx,dz,d,r:w*.5*Math.sqrt(d),rise:k-h};
  });
  let height;
  for (const {a,h,b,dx,dz,d,r,rise} of spans) {
    const u=x-a,v=z-b;
    if (Math.abs(u*dz-v*dx)>r) continue;
    const t=(u*dx+v*dz)/d;
    if (t<0 || t>1) continue;
    const y=h+t*rise;
    height=height===undefined?y:upper?Math.max(height,y):Math.min(height,y);
  }
  return height;
}

export function baslerLevels(W) {
  for (let x=-195;x<=-59;x+=2) for (let z=701;z<860;z+=2) {
    const y=baslerHeight(x,z,true);
    if (y===undefined) continue;
    const i=((z+1023)>>1)*1024+((x+1023)>>1);
    W.surf[i]=Math.max(W.surf[i],y);
  }
}
