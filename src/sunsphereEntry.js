// Clinch-level arrival, in metres east and south of the steel centre.
// The lower promenade passes underneath the overlook and approach.
const X = -253.15, Z = 101.62, floor = 22.62;
const rim = [[6.9,.62],[3,6.4],[-3.8,6.4],[-10.9,10],[-13.65,6.1],
  [-13.65,0],[-6.9,0],[-3.1,-6.55],[3.55,-6.55],[6.9,-2.65]];
// x, north edge, floor height. Ease the far end into the model's terrain.
const path = [[6.9,-2.65,floor],[9,-3.1,22.66],[12,-4.45,22.86],
  [14,-5.35,23.17],[16,-6.2,23.61],[20,-6.2,23.61],[25,-6.2,23.04]];
const south = .62;
const at = ([x,z],y) => [x,y,z];
const between = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const edges = ring => ring.map((a,i)=>[a,ring[(i+1)%ring.length]]);
const silver = '#adb6b8', blue = '#194484';

export function entryWalk() {
  const decks = [], fences = [];
  const fence = (a,b,y) => fences.push([X+a[0],Z+a[1],X+b[0],Z+b[1],y-.08,1.28]);
  for (let i=1;i<path.length;i++) {
    const [a,z,y]=path[i-1], [b,q,h]=path[i];
    decks.push([X+a,y,Z+(south+z)/2,X+b,h,Z+(south+q)/2,south-(z+q)/2]);
    for(const [v,w] of [[z,q],[south,south]]) fence([a,v],[b,w],y);
  }
  // The ticket office is closed to walking. Continue to the doors.
  decks.push([X+4.5,floor,Z-1,X+6.95,floor,Z-1,3.3]);
  fence([4.55,-2.65],[4.55,south],floor);
  for(const z of [-2.65,south]) fence([4.55,z],[6.9,z],floor);
  return [decks,fences];
}

export function welcomeCentre(G, [originX, originZ]) {
  G.push(X-originX,0,Z-originZ);
  function rail(a,b) {
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.145);
    const lift=([x,y,z],h)=>[x,y+h,z];
    G.set(silver,.4,.46);
    for (const h of [.12,1.08]) G.bar(lift(a,h),lift(b,h),.044,6);
    for(let i=0;i<n;i++) {
      const p=between(a,b,i/n);
      G.bar(p,lift(p,1.08),i%9?.018:.039,4,1,true);
    }
  }
  for(let i=1;i<path.length;i++) {
    const [a,z,y]=path[i-1], [b,q,h]=path[i];
    const A=[a,y,z], B=[b,h,q], C=[b,h,south], D=[a,y,south];
    const low=([x,v,w])=>[x,v-.49,w];
    G.set('#b0a99d',.9,0,0,15).quad(A,D,C,B)
      .set('#878787',.85).quad(low(A),low(B),low(C),low(D));
    for(const [p,r] of [[A,B],[C,D]]) {
      G.quad(p,r,low(r),low(p));
      rail(p,r);
    }
  }
  G.set('#998f7b',.94,0,0,15).box(18.8,19.3,-2.79,7.6,7.38,6.82);
  // Fan around the core. The west wing occupies the old overlook.
  const roof = ([x,z]) => [x,28.84-Math.max(0,-x-6)*.36,z];
  for (const [i,[a,b]] of edges(rim).entries()) {
    const A=at(a,floor), B=at(b,floor), U=roof(a), V=roof(b);
    G.set('#b8b2a3',.88,0,0,15).tri([0,floor,1],B,A)
      .quad(A,B,at(b,22.12),at(a,22.12))
      .tri([0,22.12,1],at(a,22.12),at(b,22.12));
    G.set(blue,.48,.4).bar(at(a,22.04),at(b,22.04),.14,4)
      .bar([0,21.92,0],at(a,21.92),.15,4);
    if(i!==9) rail(A,B);
    G.set('#d2d1c8',.64,.22).tri([0,28.84,1],V,U)
      .bar(U,V,.13,4).bar([0,28.84,1],U,.066,4);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.3);
    for(let j=0;j<=n;j++) {
      const p=between(a,b,j/n), top=roof(p);
      if(i>=2 && i<=5) {
        const glass=[p[0]+.45,p[1]*.91+.14];
        const r=at(glass,top[1]);
        G.set('#495862',.37,.46).bar(at(glass,floor),r,.047,4);
        if(j) {
          const t=between(a,b,(j-1)/n), last=[t[0]+.45,t[1]*.91+.14];
          G.set('#385866',.2,.44).quad(at(last,floor),at(glass,floor),r,at(last,roof(t)[1]));
          G.set(silver,.52,.36).bar(at(last,25.25),at(glass,25.25),.04);
        }
      } else if(j===0) G.set(silver,.46,.4).bar(at(p,floor),top,.095,6);
    }
  }
  G.set('#d3d5cc',.44,.25).cyl(-8.4,28.04,3.7,1.05,.68,32)
    .set('#557582',.24,.5).dome(-8.4,28.38,3.7,.87,32,8,.35);
  // Solar entry canopy and paired door leaves facing the approach.
  G.set('#b8babc',.42,.3).box(6.51,25.68,-1,4.42,.14,3.44);
  for(let i=0;i<4;i++) for(let j=0;j<2;j++)
    G.set('#263f5b',.2,.5).box(4.93+i*1.055,25.77,-1.8+j*1.6,1.01,.05,1.55);
  for(const z of [-2.51,.51]) G.set(silver,.42,.3).cyl(8.45,24.15,z,.079,3.04);
  G.set('#253847',.45,.25).box(4.25,24.12,-1,.56,3,3.15);
  for(const s of [-1,1]) {
    G.set('#577984',.24,.45).box(4.54,23.8,-1+s*.56,.05,2.34,1.07);
    G.set(silver,.34,.6).box(4.62,23.72,-1+s*.105,.055,.68,.04);
  }
  G.pop();
}
