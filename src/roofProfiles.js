import { Mesh } from 'three';
import { Geo } from './common.js';
import { BRICK } from './kaoWalls.js';
import profiles from './roofProfiles.json' with { type: 'json' };

const steel = '#788490', edge = '#545e69', brick = '#985d47';

// The parts of a convex polygon that lie outside a plan rectangle.
function outside(points, rect) {
  if (!rect) return [points];
  const [u0,v0,u1,v1]=rect, pieces=[];
  const half=(poly,axis,at,sign) => {
    const keep=[];
    poly.forEach((p,i) => {
      const q=poly[(i+1)%poly.length], a=sign*(p[axis]-at), b=sign*(q[axis]-at);
      if (a>=0) keep.push(p);
      if (a*b<0) keep.push(p.map((n,k) => n+(q[k]-n)*a/(a-b)));
    });
    return keep;
  };
  let rest=points;
  for (const [axis,at,sign] of [[0,u0,-1],[0,u1,1],[2,v0,-1],[2,v1,1]]) {
    const piece=half(rest,axis,at,sign);
    if (piece.length>2) pieces.push(piece);
    rest=half(rest,axis,at,-sign);
    if (rest.length<3) break;
  }
  return pieces;
}

// Each run gives the direction (1 crosses the main ridge), centre, half
// span, ends, eave and ridge heights. The pipeline samples the upper
// envelope of these planes. Overlapping valleys meet by intersection.
// An open well is cut out of every plane.
function gable(g, base, run, skin, wall, spacing, well) {
  const [across,center,w,start,end,low,high] = run;
  const length = end-start;
  const P=(x,y,z) => across ? [z,y,center-x] : [center+x,y,z];
  const face=(...points) => {
    for (const p of outside(points,well))
      for (let i=1;i+1<p.length;i++) g.tri(p[0],p[i],p[i+1]);
  };
  // A thin rib, broken where it would cross the well.
  const rib=(a,b,r,sides) => {
    let from=0, to=1, inside=!!well;
    if (well) for (const [k,lo,hi] of [[0,well[0],well[2]],[2,well[1],well[3]]]) {
      const d=b[k]-a[k];
      if (Math.abs(d)<1e-6) { if (a[k]<lo+.01 || a[k]>hi-.01) inside=false; continue; }
      const s=(lo-a[k])/d, t=(hi-a[k])/d;
      from=Math.max(from,Math.min(s,t)); to=Math.min(to,Math.max(s,t));
    }
    const at=t => a.map((n,k) => n+(b[k]-n)*t);
    if (!inside || from>=to) { g.bar(a,b,r,sides); return; }
    if (from>.01) g.bar(a,at(from),r,sides);
    if (to<.99) g.bar(at(to),b,r,sides);
  };
  const front=P(0,high,start), back=P(0,high,end);
  g.set(...[wall].flat());
  for (const [x0,z0,x1,z1] of [[-w,start,-w,end],[w,end,w,start],[w,start,-w,start],[-w,end,w,end]])
    face(P(x0,base,z0),P(x1,base,z1),P(x1,low,z1),P(x0,low,z0));
  face(P(-w,low,start),front,P(w,low,start));
  face(P(w,low,end),back,P(-w,low,end));
  for (const side of [-1,1]) {
    const a=P(side*w,low,start), b=P(side*w,low,end);
    g.set(skin);
    if (side>0) face(front,back,b,a);
    else face(a,b,back,front);
    g.set(edge);
    rib(a,b,.095); rib(a,front,.085); rib(b,back,.085);
    const n=Math.ceil(length/spacing);
    for (let i=1;i<n;i++) {
      const z=start+i*length/n;
      g.set(skin,.5,.25);
      rib(P(side*w,low,z),P(0,high,z),.032);
    }
  }
  g.set(edge);
  rib(front,back,.135,6);
}

function kao(g) {
  // High louvres in the three east gables. src/kaoWalls.js draws the walls
  // and window stacks below the eaves.
  for (const z of [-15.9,3.4,22.6]) {
    g.set('#423c3b').box(15.05,40.15,z,.17,2.6,3.1);
    for (let j=0;j<12;j++)
      g.set('#686163').box(15.16,39.02+j*.206,z,.15,.085,3.02);
  }
  plantWell(g,profiles.kao.well);
}

// The mechanical well sinks about 7 m between the wings. An open grille of
// beams carries the equipment above its floor.
function plantWell(g, {rect,floor,deck,ledge,grille,units}) {
  const [u0,v0,u1,v1]=rect, metal=['#c9cfd0',.55,.2], dull=['#8d9291',.8];
  const slab=([a,b,c,d],y,h) => g.box((a+c)/2,y-h/2,(b+d)/2,c-a,h,d-b);
  const wall=(a,b,c,d,low,high) => g.box((a+c)/2,(low+high)/2,(b+d)/2,Math.max(c-a,.12),high-low,Math.max(d-b,.12));
  g.set('#8f918c',.95); slab([u0,v0,ledge[0],v1],floor,.2);
  // roof slopes meet the walls: pale metal to the north, plain elsewhere
  g.set(...metal); wall(u0,v0+.06,u1,v0+.06,floor,44.3);
  g.set('#b5b9b8',.7); wall(u0,v1-.06,u1,v1-.06,floor,44.35);
  wall(u0+.06,v0,u0+.06,v1,floor,42.6);
  wall(ledge[0]+.06,v0,ledge[0]+.06,v1,floor,ledge[4]-.02);
  g.set(...metal); wall(u1-.06,v0,u1-.06,v1,ledge[4]-.1,44.02);
  g.set('#a9aaa4',.95); slab(ledge,ledge[4],.2);
  g.set('#e1e4e1',.6); g.box(-6.3,ledge[4]+.2,-7.3,2.9,.4,2.8);
  for (const [u,v] of [[-7,-9.6],[-5.2,-14.5]]) g.cyl(u,ledge[4]+.25,v,.34,.5,10);
  // sloping deck under the north wall, with pale raised strips
  const [a,b,c,d,high,low]=deck, tilt=Math.atan2(high-low,d-b), run=Math.hypot(high-low,d-b);
  g.push((a+c)/2,(high+low)/2,(b+d)/2,tilt);
  g.set('#97958a',.85).box(0,-.1,0,c-a,.2,run);
  g.set('#dfe4e8',.45,.1);
  for (let u=a+.75;u<c-.3;u+=1.22) g.box(u-(a+c)/2,.03,0,.62,.08,run-.1);
  g.pop();
  g.set(...dull); wall(a,d-.06,c,d-.06,floor,low);
  // Beams about a metre apart, open to the floor between them.
  for (const [k,[p,q,r,s,top]] of grille.entries()) {
    g.set('#b9bcb3',.75,.1);
    for (let v=s-.3;v>q;v-=.95) g.box((p+r)/2,top-.14,v,r-p,.28,.42);
    g.set('#7f8584',.6,.3);
    for (const u of k ? [r-.15] : [p+.15,r]) {
      g.box(u,top-.48,(q+s)/2,.24,.4,s-q);
      for (let v=s-.6;v>q;v-=5.2) g.box(u,(floor+top-.6)/2,v,.24,top-.6-floor,.24);
    }
  }
  // ducts from the floor to the ribbed units, and pipes along their east end
  g.set('#a7abaa',.6,.3);
  for (const [p,q,r,s,top] of units) g.box((p+r)/2,(floor+top-2.3)/2,(q+s)/2,r-p-1.4,top-2.3-floor,s-q-1);
  g.set('#8b8a7e',.6,.2);
  for (const u of [-16.25,-15.9]) g.bar([u,41.6,-21],[u,41.6,-4.2],.12,8);
  for (const v of [-21.3,-20.9]) g.bar([-15.9,41.6,v],[-10.2,41.6,v],.12,8);
}

// Keep these ranges out of chunk(), which splits the yard by triangle.
// The block exporter and Explorer both read ranges on the final mesh.
export function kaoEquipment(material) {
  const g=new Geo();
  const [x,z,yaw]=profiles.kao.frame;
  g.push(x,0,z,0,yaw);
  for(const [a,b,c,d,top] of profiles.kao.well.units) {
    const u=(a+c)/2,v=(b+d)/2,w=c-a,l=d-b,low=41.32;
    g.roofUnit(()=>{
      g.set('#c3c8c6',.55,.25).box(u,(low+top-.3)/2,v,w,top-.3-low,l);
      g.set('#454c4e',.8).box(u,top-.27,v,w-.2,.06,l-.2);
      // six pale ribs across the open top
      g.set('#dde1df',.5,.15);
      for(let j=0;j<6;j++) g.box(a+w*(j+.5)/6,top-.16,v,.42,.32,l);
      for(const s of [-1,1]) g.box(u,top-.15,v+s*(l/2-.06),w,.3,.12);
      // louvred long sides, and a cabinet at the east end
      g.set('#7b8383',.7,.2);
      for(const s of [-1,1]) for(let j=0;j<6;j++) g.box(u,low+.3+j*.25,v+s*(l/2+.02),w-.4,.09,.06);
      g.set('#aeb3b0',.6,.2).box(c+.36,(low+42.9)/2,v,.7,42.9-low,l*.6);
    });
  }
  for(const [a,b,c,d,top] of profiles.kao.well.fans) {
    const u=(a+c)/2,v=(b+d)/2,w=c-a,l=d-b,low=41.32;
    g.roofUnit(()=>{
      g.set('#cfd1c8',.6,.2).box(u,(low+top-.1)/2,v,w,top-.1-low,l);
      for(let j=0;j<3;j++) {
        const z=b+l*(j+.5)/3;
        g.set('#dcddd4',.6,.2).cyl(u,top-.05,z,.6,.18,20);
        g.set('#3f4545',.8).cyl(u,top+.045,z,.48,.02,20);
        g.set('#a4a89f',.6,.3).cyl(u,top+.06,z,.13,.05,8).box(u,top+.06,z,.98,.03,.05).box(u,top+.06,z,.05,.03,.98);
      }
    });
  }
  g.pop();
  const mesh=new Mesh(g.done(),material);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

export function surveyedRoofs(g) {
  for(const [name,profile] of Object.entries(profiles)) {
    const [x,z,yaw]=profile.frame;
    g.push(x,0,z,0,yaw);
    const works=name==='works', union=name==='union';
    for(const run of profile.runs) {
      // The aerial distinguishes the pale cross roof from weathered sheds.
      let skin=union?'#995d4e':steel;
      if(works) {
        const [across,,,,,eave]=run;
        skin=eave<12?'#a7a69e':across?'#e5e2d9':'#cbc8ba';
      }
      gable(g,profile.base,run,skin,
        works?'#c6b49a':name==='kao'?BRICK:brick,works ? .86 : union ? 1.6 : 1.05,profile.well?.rect);
    }
    if(name==='kao') kao(g);
    if(union) {
      // Follow the measured pitch axis independently of the base polygon.
      const [,axis,half,start,end,eave]=profile.runs[0];
      for(const z of [start,end])
        g.set('#d3c4ae').box(axis,eave-.15,z,2*half+.18,.3,.3);
      for(const side of [-1,1]) {
        const x=axis+side*half;
        g.set('#d3c4ae').box(x,eave-.16,(start+end)/2,.34,.28,end-start);
        g.set(edge).box(x+side*.18,eave-.04,(start+end)/2,.15,.16,end-start);
      }
    }
    if(works) {
      // End panels and flashing visible from the north bank.
      g.set('#c0ac92').box(-10.7,9.1,-30.07,18.2,7.6,.22);
      g.set('#8d806e').box(-10.7,5.55,-30.24,18.3,.32,.18);
      for(const x of [-13.85,-6.75]) {
        g.set('#887f71').box(x,15.85,-16.65,.21,.24,26.8);
        for(let j=0;j<13;j++)
          g.set('#a49a85').box(x,14.92,-29+j*2,.13,2.08,.1);
      }
    }
    g.pop();
  }
}
