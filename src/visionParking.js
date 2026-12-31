// The two angled rows southwest of Vision on East Hill Avenue.
// u follows the short side of the lot, v runs southeast along the rows.
// Use the same slight skew along both raised dividers.
const c = .8696, s = Math.sqrt(1-c*c), west = -12.16, east = 6.88;
function point(a, v) {
  const u = a+.011*v;
  return [929+c*u+s*v,-60-s*u+c*v];
}

// Distances from the median at the top of each row. The rounded end
// beds and the four staggered tree beds interrupt the line of stalls.
const beds = [
  [west, [[-5.75,-54.3],[-5.5,-57.85],[-4.1,-59.75],[-1,-60.6],[2.8,-60.2],[5,-58.7],[5.65,-54.3]]],
  [east, [[-5.32,-56.45],[-4.4,-58.2],[-2.8,-59.75],[-.3,-60.55],[2,-60.35],[4.1,-59.2],[5.38,-56.45]]],
  [west, [[-5.45,31.15],[5.48,31.15],[4.75,33.08],[2.91,34.62],[.55,35.23],[-1.72,35.12],[-4.42,33.83]]],
  [east, [[-5.4,31.15],[5.6,31.15],[4.8,33.02],[2.56,34.69],[-.25,35.27],[-2.41,34.89],[-4.67,33.6]]],
  [west, [[-5.5,-27.92],[-.7,-30.6],[-.7,-23.73],[-5.5,-21.04]]],
  [west, [[.7,-31.8],[5.55,-34.56],[5.55,-27.18],[.7,-24.42]]],
  [east, [[-5.45,-41.99],[-.7,-39.23],[-.7,-31.32],[-5.45,-34.0]]],
  [east, [[.7,-44.6],[5.31,-42.1],[5.31,-24.66],[.7,-27.3]]]
];
// The planted strip between the two west driveways is slightly oblique
// to the rows. Keep its curbs clear of both 4.6 m approaches.
const spans = [[west,-54.3,31.15,.7,0],[east,-56.45,31.15,.7,0],[-24.72,-3.45,36.4,.62,.021]];
const height = .17;
const islands = beds.map(([center,ring]) => ring.map(([u,v]) => point(center+u,v)));

export function visionParking() {
  const lines = [];
  function row(center,side,start,pitch,count,first=5.78) {
    for (let j=0; j<count; j++) {
      const v = start+j*pitch, offset = center === west ? -.57 : .566;
      const at = t => point(center+t*side,v+t*side*offset);
      lines.push([...at(.88),...at(j===0 ? first : 5.78)]);
    }
  }
  row(west, -1, -51.78,3.42,7);
  row(west,  1, -52.01,3.39,7,3.68);
  row(west, -1, -23.59,3.402,16);
  row(west,  1, -23.69,3.402,17);
  row(east, -1, -52.808,3.392,5);
  row(east,  1, -55.9,3.37,4);
  row(east, -1, -30.54,3.404,19);
  row(east,  1, -25.23,3.516,16);
  // Striped access aisles beside the two wider stalls.
  row(east,  1, -26.94,1,1);
  // The diagonal hatching slopes back toward the median.
  for (const [base,step,n] of [[-49.16,3.37,6],[-26.94,1.71,5]]) {
    for(let i=0;i<n;i++) {
      const start = 1.68+5*i/(n-1), end = start-step*.92;
      const p = Math.min(5.62,start), u = Math.max(.96,end);
      lines.push([...point(east+p,base+.566*p+.1+(start-p)/.92),
        ...point(east+u,base+step+.566*u-.1-(u-end)/.92)]);
    }
  }
  return lines;
}

export function visionBed(x,z) {
  if (x < 882 || x > 959 || z < -119 || z > -14) return false;
  const v = s*(x-929)+c*(z+60), u = c*(x-929)-s*(z+60)-.011*v;
  for (const [center,a,b,w,drift] of spans) {
    if (v>=a && v<=b && Math.abs(u-center-v*drift)<=w+1e-8) return true;
  }
  for (const loop of islands) {
    if (loop.every(([a,b],i) => {
      const [p,q] = loop[(i+1)%loop.length];
      return (p-a)*(z-b) >= (q-b)*(x-a)-1e-8;
    })) return true;
  }
  return false;
}

export function visionHeight(W,x,z) {
  if (visionBed(x,z)) return W.groundAt(x,z)+height;
}

export function visionIslands(W,g) {
  const pt = ([x,z],h=height) => [x,W.groundAt(x,z)+h,z];
  const curb = '#cac1ae';
  for (const [center,a,b,w,drift] of spans) {
    let prev;
    // The west strip crosses the steeper grade between the drives.
    const n=Math.ceil((b-a)*(drift ? 3 : 1));
    for (let i=0; i<=n; i++) {
      const v = a + i*(b-a)/n, at = offset => point(center+offset+v*drift,v);
      const row = [pt(at(-w),-.09),pt(at(-w)),pt(at(-w+.15)),pt(at(w-.15)),pt(at(w)),pt(at(w),-.09)];
      const fill = drift ? '#909453' : '#c4b08a', lip = drift ? curb : '#d9b666';
      if (drift && i===0) g.set(curb,.94).quad(row[0],row[1],row[4],row[5]);
      if (drift && i===n) g.set(curb,.94).quad(row[5],row[4],row[1],row[0]);
      if (drift) row.splice(3,0,pt(at(0)));
      if (prev) for (let k=0; k<row.length-1; k++) g.set(k>=2 && k<row.length-3 ? fill : lip,.94)
        .quad(prev[k],row[k],row[k+1],prev[k+1]);
      prev = row;
    }
  }
  for (const [index,ring] of islands.entries()) {
    const [,local] = beds[index];
    const m = [0,1].map(k => ring.reduce((v,p) => v+p[k]/ring.length,0));
    const inset = p => p.map((v,j)=>v*.953+.047*m[j]);
    for (let i=0;i<ring.length;i++) {
      // Keep only the spine wall along a shared edge.
      const u = local[i][0], shared = Math.abs(u) === .7 && local[(i+1)%ring.length][0] === u;
      const a=ring[i], b=ring[(i+1)%ring.length], n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]));
      const at=t=>a.map((v,k)=>v+(b[k]-v)*t/n);
      for(let j=0;j<n;j++) {
        const p=at(j), q=at(j+1), r=inset(p), t=inset(q);
        g.set(curb,.94);
        if (!shared) g.quad(pt(p),pt(q),pt(q,-.09),pt(p,-.09));
        g.quad(pt(p),pt(r),pt(t),pt(q));
        const inside = (p,f) => pt(p.map((x,k) => m[k]+(x-m[k])*f));
        g.set('#918963',1).tri(pt(m),inside(t,.2),inside(r,.2));
        for(let k=1;k<5;k++) g.quad(inside(r,k/5),inside(t,k/5),inside(t,(k+1)/5),inside(r,(k+1)/5));
      }
    }
  }
}

// A tree shadow and the shadow of the last white car, both northwest of
// the object casting them. Filter only after generating the parked fleet.
export function visionShadow(x,z) {
  return x === 900.2 && z === -78.2 || x === 934.8 && z === -35.2;
}

// Align the five remaining detections with the occupied angled stalls.
// Keep their seeded direction, type and paint, even in low detail.
export function visionCars(spots) {
  for (const spot of spots) {
    const [x,z,a] = spot;
    if (x < 891 || x > 936 || z < -110 || z > -32) continue;
    let v;
    if (x === 891.8 && z === -97.8) v = -50.07;
    else if (x === 892.8 && z === -92.8) v = -46.65;
    else if (x === 894.8 && z === -90.2) v = -43.23;
    else if (x === 935.2 && z === -32.2) v = 29.04;
    else if (x === 911.2 && z === -109.8) v = -54.14;
    else continue;
    const right = x === 911.2, center = right ? east : west, slope = right ? .566 : -.57;
    const u = x === 935.2 || right ? 3.91 : -3.91;
    const [p,q] = point(center+u,v+slope*u);
    const [r,t] = point(center,v);
    const angle = Math.atan2(p-r,q-t);
    spot[0] = p;
    spot[1] = q;
    spot[2] = Math.cos(a-angle) >= 0 ? angle : angle+Math.PI;
  }
}
