// Jackson runs along u. The two corners in IMG_8377 are on opposite
// sides of the same west crossing. Distances in the street frame, metres.
const c = Math.cos(.67), s = Math.sin(.67);
const world = (u, v) => [207.4 + u*c + v*s, -855.6 - u*s + v*c];
const local = (x, z) => [(x-207.4)*c - (z+855.6)*s, (x-207.4)*s + (z+855.6)*c];

// The round court faces slightly across Jackson. Use the survey axis for the
// building and rotate the expansion joints independently in this frame.
export const courtTurn = .73;
const cx = Math.cos(courtTurn), cz = Math.sin(courtTurn);
export const courtPoint = (x,z) => [189.7 + cx*(x+.67) + cz*(z+.94), -869.5 - cz*(x+.67) + cx*(z+.94)];
export const toeHeight = (x,z) => 23.105 + .009*x - .03*(z-11.144);

// IMG_8379. Three transverse cuts meet one continuous lengthwise joint.
// Splay the outer rows into the existing corner ramp and street grade.
function courtWalk(emit, detail) {
  const cols = [-7.95,-6.72,-5.74,-3.892,-1.896,-.132,1.511,1.79,2.84];
  const rows = [10.51,11.1,11.687,12.225,13.53];
  const pos = (u,t,depth) => {
    // The saw cut turns gently towards the last leaf pocket.
    const row=t-.032*Math.max(0,Math.min(1,(-u-1.91)/1.982));
    const x=(u+.06*(row-11))/1.0036, z=row-.06*x;
    const [a,b]=local(...courtPoint(x,z));
    const fall=.17*Math.max(0,t-12.225)+.26*Math.max(0,u-1.79,-6.72-u)
      +.27*Math.max(0,11.1-t)*Math.max(0,Math.min(1,u-1));
    return [a,toeHeight(x,z)-fall-depth,b];
  };
  // Cut the joint into the concrete. The two sloping lips share their
  // boundaries with the bottom, so no lines are painted over the slab.
  const split=(arr,cut) => arr.flatMap(x=>detail && cut(x)
    ? [[x-.012,0],[x-.008,.006],[x+.008,.006],[x+.012,0]] : [[x,0]]);
  const U=split(cols,u=>u>=-5.74 && u<1.79), V=split(rows,t=>t===11.687);
  for(let i=1;i<U.length;i++) for(let j=1;j<V.length;j++){
    const vertex=(p,q)=>pos(U[p][0],V[q][0],Math.max(U[p][1],V[q][1]));
    const lip=Math.min(U[i][0]-U[i-1][0],V[j][0]-V[j-1][0]);
    emit(vertex(i-1,j-1),vertex(i-1,j),vertex(i,j),vertex(i,j-1),lip);
  }
}

// The 4 m ground samples blend the kerbs into the asphalt. Restore the
// gutter below the walk. Fade the adjustment before the shop foundations.
export function jacksonGrade(grid, half) {
  const stride = half / 2 + 1;
  for (let x = 184; x <= 224; x += 4) for (let z = -880; z <= -832; z += 4) {
    const [u,v] = local(x,z);
    const weight = Math.min(1,(u+17)/8,(10-u)/6,(16-v)/7,(v+13)/5);
    if (weight > 0) grid[(z+half)/4*stride+(x+half)/4] -= .187 * weight;
  }
}

// Front edge, height above asphalt, inner edge. The radii and joint
// endpoints come from the two pub views, with a falling grade along Central.
// Carry the slabs to the building line behind both steps. The baskets
// were beyond the old strip and sat over the bare earth of the lot.
const pub = [
  [-20,3.37,.012, -20,6.31], [-17,3.32,.062, -17,7.99],
  [-14,3.26,.132, -14,7.89], [-11.34,3.16,.163, -12.15,7.71],
  [-9.66,3.13,.169, -11.84,7.99], [-9.13,3.18,.087, -11.72,8.18],
  [-8.92,3.27,.067, -11.61,8.39], [-7.46,4.02,.067, -11.26,8.98],
  [-7.15,4.25,.087, -11.11,9.22], [-6.67,4.91,.165, -10.95,9.56],
  // IMG_8406 looks down Central. Carry the curb out around the
  // round planter and turn the second ramp towards the crosswalk.
  [-6.21,5.72,.173, -10.83,9.99], [-5.83,6.82,.176, -11.04,10.51],
  [-5.55,7.94,.167, -11.29,11.13], [-5.49,8.89,.097, -11.51,11.64],
  [-5.53,9.38,.065, -11.67,12.01], [-5.94,10.97,.065, -12.22,13.36],
  [-6.12,11.47,.106, -12.48,13.96], [-6.43,12.25,.162, -12.77,14.66],
  [-7.01,13.64,.154, -13.38,16.08], [-7.76,15.26,.11, -14.02,17.58],
  [-8.72,16.78,.078, -14.44,18.71], [-10.7,19.96,.016, -13.72,21.89]
];
const lot = [
  [-15,-3.96,.012, -15,-7.04], [-12,-3.79,.092, -12,-7.21],
  [-9,-4.87,.147, -9,-7.4], [-7.08,-5.12,.177, -7.44,-7.47],
  [-5.83,-5.18,.178, -6.99,-7.56], [-5.31,-5.28,.123, -6.62,-7.72],
  [-4.56,-5.27,.054, -6.26,-7.91], [-3.09,-5.98,.041, -5.18,-8.68],
  [-2.58,-6.26,.06, -4.81,-9.07], [-2.05,-6.66,.117, -4.51,-9.41],
  [-1.18,-7.61,.131, -4.01,-10.13], [-.29,-8.97,.121, -3.41,-11.25],
  [.33,-10.38,.098, -2.83,-12.63],
  // IMG_8376 follows the lowered approach to the full-height Central
  // curb. Pair the transverse joints with the edge against the terrace.
  [.899,-11.145,.132, -1.769,-12.259],
  [1.397,-12.337,.141, -1.271,-13.451],
  [2.019,-13.477,.178, -.541,-14.546],
  [2.517,-14.669,.178, -.044,-15.738],
  [3.015,-15.861,.178, .454,-16.93],
  [3.513,-17.053,.178, .952,-18.122],
  [4.011,-18.245,.178, 1.45,-19.314],
  [4.508,-19.437,.178, 1.948,-20.506],
  [5.006,-20.629,.178, 2.446,-21.698],
  [5.504,-21.821,.178, 2.943,-22.89],
  [6.002,-23.013,.178, 3.441,-24.082],
  [6.5,-24.205,.178, 3.939,-25.274],
  [6.997,-25.397,.178, 4.437,-26.466],
  [7.495,-26.589,.141, 4.935,-27.658],
  [7.993,-27.781,.141, 5.433,-28.85],
  [8.491,-28.973,.127, 5.93,-30.042],
  [8.989,-30.165,.048, 6.428,-31.234],
  [9.487,-31.357,.028, 6.926,-32.426]
];
const mix = (a,b,t) => a.map((x,i) => x + (b[i]-x)*t);

// Use the same ruled surfaces for the slab triangles and walk query.
// Subdivide the edges where they cross the sloping 4 m terrain cells.
function paving(W, draw) {
  const triangles = [];
  const point = (u,v,h) => [u,W.groundAt(...world(u,v))+h,v];
  for (const rows of [pub,lot]) {
    const sample = ([x,z,h,a,b]) => {
      const w = Math.hypot(a-x,b-z);
      const inside = t => point(x+(a-x)*t,z+(b-z)*t,h+((rows===lot && z< -11 ? .031 : .023)-h)*t);
      if (rows===pub) {
        // Leave the curb and warning pads at street grade. The inner
        // strip follows a second grade fitted to the three basket feet.
        const ramp=inside(.86/w);
        const top=t=>{
          const [u,y,v]=inside(t);
          const weight=Math.max(0,Math.min(1,(u+19)/3,(17-v)/5));
          const level=22.838-.019*(u+11.222)-.023*(v-7.056);
          return [u,y+weight*(level-y),v];
        };
        return [point(x,z,h),inside(.164/w),ramp,top(1-1.65/w),top(1)];
      }
      return [point(x,z,h), inside(.164/w), inside(.48), inside(1)];
    };
    for (let i=1; i<rows.length; i++) {
      const a=rows[i-1], b=rows[i], n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.47);
      let L=sample(a);
      for (let j=1; j<=n; j++) {
        const R=sample(mix(a,b,j/n));
        for (let k=0; k<L.length-1; k++) {
          const A=L[k], B=R[k], C=R[k+1], D=L[k+1];
          if (draw) draw(A,B,C,D,k,i,j===1,rows===lot);
          else triangles.push([A,B,C],[A,C,D]);
        }
        L=R;
      }
    }
  }
  courtWalk((A,B,C,D,lip) => {
    if (draw) draw(A,B,C,D,3,0,false,false,lip);
    else triangles.push([A,B,C],[A,C,D]);
  }, !!draw);
  return triangles;
}

export function jacksonWalk(W) {
  // Index in 2 m squares so a footstep tests only the nearest slabs.
  const cells = new Map(), key = (x,z) => x * 1024 + z;
  for (const tri of paving(W)) {
    const U=tri.map(p=>Math.floor(p[0]/2)), V=tri.map(p=>Math.floor(p[2]/2));
    for(let a=Math.min(...U);a<=Math.max(...U);a++) for(let b=Math.min(...V);b<=Math.max(...V);b++) {
      const k=key(a,b);
      if (!cells.has(k)) cells.set(k,[]);
      cells.get(k).push(tri);
    }
  }
  return (x,z) => {
    if (x<190 || x>215 || z< -893 || z> -829) return;
    const [u,v]=local(x,z);
    const nearby=cells.get(key(Math.floor(u/2),Math.floor(v/2)));
    if (!nearby) return;
    let highest = -Infinity;
    for (const [a,b,d] of nearby) {
      const X=b[0]-a[0], Z=b[2]-a[2], Y=d[0]-a[0], T=d[2]-a[2], det=X*T-Y*Z;
      const i=((u-a[0])*T-(v-a[2])*Y)/det, j=((v-a[2])*X-(u-a[0])*Z)/det;
      if (i>=0 && j>=0 && i+j<=1) highest = Math.max(highest,a[1]+i*(b[1]-a[1])+j*(d[1]-a[1]));
    }
    if (highest > -Infinity) return Math.max(highest,W.groundAt(x,z));
  };
}

export function jacksonPaving(g,W) {
  const lower = ([x,y,z]) => [x,y-.23,z];
  const joint = (a,b) => g.set('#655e59',.94).bar(a,b,.006,4,1,true);
  const slabs = ['#b9b3ad','#c2bcb1','#b9b2a7','#c6beb4'];
  const central = ['#aaa49e','#b2aca2','#aaa399','#b5aea5'];
  paving(W,(A,B,C,D,k,i,first,lotSide,lip) => {
    if (lip!==undefined) {
      g.set(lip<.01 ? '#77736c' : lip<.02 ? '#493c34' : '#8b8b87',.96,0,0,35).quad(A,B,C,D);
      return;
    }
    const palette = lotSide && i>14 ? central : slabs;
    const pubCorner = !lotSide && i>=3 && i<=17;
    const shopWalk = lotSide && i>=22 && i<=28;
    const concrete = pubCorner ? '#bdbab2' : palette[(i+k)%4];
    g.set(k ? concrete : '#958e88',.93,0,0,35).quad(A,B,C,D);
    if (!k) {
      const edge = ([x,y,z]) => [x,y-.026,z];
      g.set('#8c8784',.95,0,0,35).quad(A,edge(A),edge(B),B);
      g.set('#4e4a48',.95,0,0,35).quad(edge(A),lower(A),lower(B),edge(B));
      if (first) joint(A,lower(A));
    }
    if (k===(lotSide ? 2 : 3)) g.set('#8c8379',.96).quad(D,C,lower(C),lower(D));
    if (first && (!(pubCorner || shopWalk) || !k)) joint(A,D);
    if (k && (!(pubCorner || shopWalk) || k===1)) joint(A,B);
  });
  // The control cuts in IMG_8378 cross several sloping strips. Follow
  // the surface along each cut, independently of the curb subdivisions.
  const cut=(a,b)=>{
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.105);
    const at=i=>{
      const [u,v]=mix(a,b,i/count);
      return [u,W.walkAt(...world(u,v))+.001,v];
    };
    let start=at(0);
    for(let i=1;i<=count;i++){
      const end=at(i);
      g.set('#847c71',.97).bar(start,end,.006,4,1,true);
      start=end;
    }
  };
  // Central slab cuts do not coincide with the stone curb joints.
  // Across the pink store the seams converge slightly toward the sill.
  for (const station of [21.1,22.07,22.94,23.96,24.88,25.73,26.58]) {
    const i=Math.floor(station);
    const edge=(s,t)=>{
      const [u,v,,x,z]=mix(lot[i],lot[i+1],s-i);
      return mix([u,v],[x,z],t);
    };
    cut(edge(station,.06),edge(station+(station>26?.052:0),.98));
  }
  const joints=[[-12.84,6.57],[-10.306,5.025],[-9.178,6.342],[-8.173,8.712],[-9.039,11.138],[-10.35,13.48]];
  for(let i=1;i<joints.length;i++) cut(joints[i-1],joints[i]);
  for(const [i,p] of [[0,[-13.2,3.46]],[1,[-9.34,3.42]],[2,[-6.63,5.47]],
    [3,[-5.94,6.96]],[4,[-6.14,10.87]],[5,[-7.19,13.66]]]) cut(joints[i],p);
  // The tree bed extends along the inside of the lot-side curb.
  // Follow the grade under the exposed roots and taper into the walk.
  const mulch=(i,rise)=>{
    const a=i*Math.PI/18, u=-12.704+(1.78-rise)*Math.cos(a);
    const v=-4.981+(.848-rise)*Math.sin(a)-.139*(u+12.704);
    return [u,W.walkAt(...world(u,v))+.011+rise*.14,v];
  };
  for(let i=0;i<36;i++){
    const a=mulch(i,.137), b=mulch(i+1,.137);
    g.set('#55372c',.99,0,0,35).quad(mulch(i,0),a,b,mulch(i+1,0));
    g.set(i%4===1?'#412c25':'#493129',.97,0,0,35)
      .tri(a,[-12.704, W.walkAt(...world(-12.704,-4.981))+.057,-4.981],b);
  }
  // Round inspection covers in the asphalt. Sample the slope of the
  // underlying triangles at each rim instead of using a level disk.
  for(const [u,v,r] of [[-4.855,5.079,.373],[-3.475,6.527,.326]]) {
    const point=(j,size,h) => {
      const t=j*Math.PI/16, x=u+size*Math.cos(t), z=v+size*Math.sin(t);
      return [x,W.groundAt(...world(x,z))+h,z];
    };
    for(let j=0;j<32;j++){
      g.set('#524e4d',.75,.41).quad(point(j,r,.014),point(j+1,r,.014),
        point(j+1,r-.047,.019),point(j,r-.047,.019));
      g.set('#77716e',.9,.28,0,35).tri(point(j,r-.047,.019),point(j+1,r-.047,.019),point(0,0,.02));
    }
  }
  // Truncated domes stand normal to each sloped warning panel.
  for (const [rows,i,width,f] of [[pub,6,1.4,.34],[pub,14,1.42,.54],[lot,6,1.43,.67]]) {
    const [x,z]=rows[i], [a,b]=rows[i+1], yaw=Math.atan2(z-b,a-x);
    const side=rows===pub ? 1 : -1;
    const center=mix(rows[i],rows[i+1],f);
    const inset=rows===lot ? .568 : .5;
    const u=center[0]+side*inset*Math.sin(yaw), v=center[1]+side*inset*Math.cos(yaw);
    const at = (x,z) => W.walkAt(...world(u+x*Math.cos(yaw)+z*Math.sin(yaw),v-x*Math.sin(yaw)+z*Math.cos(yaw)));
    const y=at(0,0), tilt=Math.atan2(at(width/2,0)-at(-width/2,0),width);
    g.push(u,y+.011,v,0,yaw);
    g.push(0,0,0,Math.atan2(at(0,-.27)-at(0,.27),.54),0,tilt);
    g.set('#ffb827',.86).box(0,0,0,width,.016,.578);
    for(let j=-10;j<=10;j++)for(let k=0;k<8;k++)
      g.set('#e49c23',.81).cyl(j*.065,.012,(k-3.5)*.069,.017,.009,6,.65);
    g.pop(); g.pop();
  }
}

// Trim the two strips at the actual curb profiles. The paint material
// uses a depth offset. Letting it run under a ramp can paint over the
// warning domes at a shallow viewing angle even when the deck is higher.
function intersection(P,Q,rows) {
  const dx=Q[0]-P[0], dz=Q[1]-P[1];
  for (let j=1; j<rows.length; j++) {
    const [x,z]=rows[j-1], ex=rows[j][0]-x, ez=rows[j][1]-z;
    const d=dx*ez-dz*ex;
    if (Math.abs(d)<1e-8) continue;
    const t=((x-P[0])*ez-(z-P[1])*ex)/d;
    const k=((x-P[0])*dz-(z-P[1])*dx)/d;
    if (k>=0 && k<=1 && t>=0 && t<=1) return t;
  }
}

export function jacksonMitre(west, vert, groundAt) {
  // The inside and outside corners are shared. Each division across
  // the stripe finds its own intersections with the two rounded walks.
  const A=[-3.053,-3.791], B=[-4.66,-7.46];
  const C=west ? [-7.44,5.78] : [9.49,-3.72], D=west ? [-10.42,4.33] : [9.59,-7.03];
  const sections=12, steps=12;
  const edge = n => {
    const f=n/sections, P=mix(A,B,f), Q=mix(C,D,f);
    const lo=intersection(P,Q,lot) ?? 0, hi=west ? intersection(P,Q,pub) ?? 1 : 1;
    const length=Math.hypot(Q[0]-P[0], Q[1]-P[1]);
    return Array.from({length:steps+1},(_,i) => {
      const t=lo+(hi-lo)*i/steps, [x,z]=world(...mix(P,Q,t));
      return [x,groundAt(x,z)+.021,z,[(f-.5)*3.31,t*length,1.655,-6],[0,0,0,0],[-1,0,0,1]];
    });
  };
  let L=edge(0);
  for(let n=1; n<=sections; n++) {
    const R=edge(n);
    for(let j=0; j<steps; j++) {
      const V=[L[j],R[j],L[j+1],R[j+1]];
      for(const k of west ? [0,1,3,0,3,2] : [0,3,1,0,2,3]) vert(...V[k]);
    }
    L=R;
  }
}
