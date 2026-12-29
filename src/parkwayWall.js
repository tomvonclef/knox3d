// Historic Preservation Drive above James White Parkway. Fit the road
// profiles in the survey frame used in references/stripes.md.
const c = Math.cos(.55), s = Math.sin(.55);
const uv = (x,z) => [(x-980)*c-(z+225)*s,(x-980)*s+(z+225)*c];
const wall = u => 5.98-.005*u;
const point = (u,d) => [980+c*u+s*(wall(u)+d),-225-s*u+c*(wall(u)+d)];
const key = (x,z) => (z+1024)/4*513+(x+1024)/4;

// Give each terrain vertex at the break one elevation per street.
// Blend back to the uncut terrain at the ends of this measured reach.
export function gradeParkway(W) {
  const levels = W.parkway = new Map();
  for (let x = 944; x < 1024; x += 4) for (let z = -248; z <= -192; z += 4) {
    const [u,v] = uv(x,z), d = v-wall(u);
    const t = Math.min(1,(40-Math.abs(u))/11,5.5-Math.abs(d));
    if (t <= 0) continue;
    const k = key(x,z), h = W.ground[k];
    const high = 27.739+.027*v+u*(.07021-u*(.0001974+.000005817*u));
    const low = 23.975+.03553*u+.0214*v;
    const pair = [h+t*(high-h),h+t*(low-h)];
    W.ground[k] = pair[+(d>0)];
    levels.set(k,pair);
  }
  for (let x = 941; x <= 1023; x += 2) for (let z = -251; z <= -189; z += 2) {
    const [u,v] = uv(x,z);
    if (Math.abs(u)>44 || Math.abs(v-wall(u))>9) continue;
    const i = (z+1023)/2*1024+(x+1023)/2;
    if (W.surf[i] < 32) W.surf[i] = W.groundAt(x,z);
    if (x%4===1 && (z+1024)%4===1) {
      const k = W.cell(x,z);
      if (W.navH[k] < 32) W.navH[k] = W.groundAt(x+1,z+1);
    }
  }
}

export function parkwayHeight(W,x,z) {
  if (x<940 || x>=1024 || z< -252 || z> -188 || !W.parkway) return;
  const [u,v] = uv(x,z), side = +(v>wall(u));
  if (Math.abs(u)>46 || Math.abs(v-wall(u))>11) return;
  const X = Math.floor(x/4)*4, Z = Math.floor(z/4)*4;
  const k = key(X,Z), a = (x-X)/4, b = (z-Z)/4;
  const y = i => W.parkway.get(i)?.[side] ?? W.ground[i];
  return a+b<1 ? y(k)*(1-a-b)+y(k+1)*a+y(k+513)*b :
    y(k+514)*(a+b-1)+y(k+513)*(1-a)+y(k+1)*(1-b);
}

// Clip each affected triangle on the wall centerline. The intersection
// has two heights interpolated on the same faces used by parkwayHeight.
export function cutParkway(g,W) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array];
  const ids = g.index.array, result = [];
  for (let i = 0; i < ids.length; i += 3) {
    const a = ids[i], b = ids[i+1], r = ids[i+2];
    if (p[3*a]<936 || p[3*a+2]>-184) { result.push(a,b,r); continue; }
    const tri = [a,b,r].map(j => {
      const x = p[3*j], z = p[3*j+2], [u,v] = uv(x,z);
      const levels = W.parkway.get(key(x,z));
      if (levels) { n[3*j] = n[3*j+2] = 0; n[3*j+1] = 1; }
      return { j,x,z,d:v-wall(u),levels };
    });
    if (!tri.some(t => t.levels) || tri.every(t => t.d<=0) || tri.every(t => t.d>0)) {
      result.push(a,b,r);
      continue;
    }
    for (const side of [0,1]) {
      const poly = [];
      for (let j = 0; j < 3; j++) {
        const A = tri[j], B = tri[(j+1)%3];
        if (+(A.d>0)===side) poly.push(A.j);
        if ((A.d>0)===(B.d>0)) continue;
        const f = A.d/(A.d-B.d);
        const y = t => t.levels?.[side] ?? p[3*t.j+1];
        poly.push(p.length/3);
        p.push(A.x+f*(B.x-A.x),y(A)+f*(y(B)-y(A)),A.z+f*(B.z-A.z));
        n.push(0,1,0);
      }
      for (let j = 2; j < poly.length; j++) result.push(poly[0],poly[j-1],poly[j]);
    }
  }
  for (const [k,arr] of [['position',p],['normal',n]])
    g.setAttribute(k,new g.attributes[k].constructor(new Float32Array(arr),3));
  g.setIndex(result);
}

// Concrete retaining face with a narrow rust-colored parapet and cap.
// Continue through the short tie-ins where the split triangles meet.
export function parkwayWall(W,g) {
  const fences = [];
  function section(u) {
    const foot = W.groundAt(...point(u,.005))-.4, top = W.groundAt(...point(u,-.005))+.8;
    const at = (d,y) => { const [x,z] = point(u,d); return [x,y,z]; };
    return { u,foot,top,p:[at(-.32,foot),at(-.32,top-.74),at(-.2,top-.1),at(-.2,top),
      at(.2,top),at(.2,top-.1),at(.29,top-.74),at(.29,foot)] };
  }
  let a = section(-45);
  for (let u = -44; u <= 45; u++) {
    const b = section(u);
    if (g) {
      for (let j = 0; j < 7; j++) {
        g.set(j===3 ? '#c69c74' : j===0 || j===6 ? '#93887b' : '#9a623e',.88);
        g.quad(a.p[j],a.p[j+1],b.p[j+1],b.p[j]);
      }
      if (u===-44 || u===45) {
        const p = u===-44 ? [...a.p].reverse() : b.p;
        for (let j = 0; j < 3; j++) g.quad(p[j],p[j+1],p[6-j],p[7-j]);
      }
    }
    const y = Math.min(a.foot,b.foot);
    fences.push([...point(a.u,0),...point(b.u,0),y,Math.max(a.top,b.top)-y]);
    a = b;
  }
  return fences;
}

export function parkwaySurface(W,x,z) {
  if (x<940 || x>=1024 || z< -252 || z> -188) return;
  const [u,v] = uv(x,z);
  if (Math.abs(u)<=45 && Math.abs(v-wall(u))<.2)
    return W.groundAt(...point(u,-.005))+.8;
  return parkwayHeight(W,x,z);
}

// Keep the upper road's translucent wear ribbon on its own side of the
// wall. Its nominal 13 m width otherwise puts the last row on the parkway.
export function parkwayShoulder(x,z) {
  const [u,v] = uv(x,z);
  return Math.abs(u)<45 && v>wall(u)-.02 ? point(u,-.02) : [x,z];
}
