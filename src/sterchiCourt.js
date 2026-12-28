import { Float32BufferAttribute } from 'three';

// Sterchi's frame. u runs away from Gay, v south along the storefronts.
const c = Math.cos(.61), s = Math.sin(.61);
export const courtPoint = (u, v) => [64 + c*u + s*v, -644 - s*u + c*v];
const local = (x, z) => [c*(x-64) - s*(z+644), s*(x-64) + c*(z+644)];
export const edge = -19.92;
const street = v => 30.8 + .021*(v+19);
const court = u => 23.36 - .012*u + Math.max(0, -u-10)*.042;

export function courtHeight(x, z) {
  if (x < 26 || x > 47 || z < -661 || z > -636) return;
  const [u,v] = local(x,z);
  if (v > -27 && v < -10 && Math.abs(u-edge) < 5.7)
    return u < edge ? street(v) : court(u);
}

export function gradeCourt(W) {
  // Carry the two grades under the flanking buildings. Keep the lower
  // drive's existing tie to the lot at the open end.
  for (let x=24; x<=68; x+=4) for (let z=-676; z<=-632; z+=4) {
    const [u,v] = local(x,z);
    if (v < -32 || v > -5 || u < edge-5.7 || u > 9) continue;
    W.ground[(z+1024)/4*513+(x+1024)/4] = u < edge ? street(v) : court(u);
  }
  for (let x=29; x<68; x+=2) for (let z=-675; z<-637; z+=2) {
    const [u,v] = local(x,z);
    if (v < -27 || v > -10 || u < edge-4 || u > 6) continue;
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (W.surf[k] < 32) W.surf[k] = W.groundAt(x,z);
    if (x%4===1 && (z+1024)%4===1) {
      const cell = W.cell(x,z);
      if (W.cost0[cell]) W.navH[cell] = W.groundAt(x+1,z+1);
    }
  }
}

// Split the crossing triangles at the brick wall, with a separate lip
// on each side. The retaining wall itself belongs to the Sterchi mesh.
export function cutCourt(g) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array];
  const ids = g.index.array, result = [];
  for (let i=0; i<ids.length; i+=3) {
    const a = ids[i], b = ids[i+1], d = ids[i+2];
    const x = p[3*a], z = p[3*a+2];
    if (x<21 || x>53 || z< -666 || z> -630) { result.push(a,b,d); continue; }
    const tri = [a,b,d].map(k => [k,...local(p[3*k],p[3*k+2])]);
    for (const [k,u,v] of tri) {
      if (Math.abs(u-edge)<5.7 && v> -30 && v< -7) {
        n[3*k] = n[3*k+2] = 0;
        n[3*k+1] = 1;
      }
    }
    if (tri.every(([,u]) => u<edge) || tri.every(([,u]) => u>=edge) ||
        tri.every(([,,v]) => v< -27) || tri.every(([,,v]) => v> -10)) {
      result.push(a,b,d); continue;
    }
    for (const upper of [true,false]) {
      const poly = [];
      for (let j=0; j<3; j++) {
        const [k,u,v] = tri[j], [,U,V] = tri[(j+1)%3];
        if ((u<edge) === upper) poly.push(k);
        if ((u<edge) === (U<edge)) continue;
        const t = v + (V-v)*(edge-u)/(U-u), [X,Z] = courtPoint(edge,t);
        poly.push(p.length/3);
        p.push(X,upper ? street(t) : court(edge),Z);
        n.push(0,1,0);
      }
      for (let j=2; j<poly.length; j++) result.push(poly[0],poly[j-1],poly[j]);
    }
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('normal',new Float32BufferAttribute(n,3));
  g.setIndex(result);
}
