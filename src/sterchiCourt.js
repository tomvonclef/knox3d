import { Float32BufferAttribute } from 'three';

// Sterchi's frame. u runs away from Gay, v south along the storefronts.
const c = Math.cos(.61), s = Math.sin(.61);
export const courtPoint = (u, v) => [64 + c*u + s*v, -644 - s*u + c*v];
const local = (x, z) => [c*(x-64) - s*(z+644), s*(x-64) + c*(z+644)];
export const edge = -19.92;
export const street = v => 30.8 + .021*(v+19);
const court = u => 23.36 - .012*u + Math.max(0, -u-10)*.042;

// Corners of the 4 m terrain grid. The lowered ones stand in the court and
// carry its grade under the buildings on either side. All others beside the
// edge carry the sidewalk. Along Sterchi's front the survey's grid had blurred
// the walk down to the basement, by up to 1.3 m. Its 2 m surface has the walk
// level with the rest. Farther out the survey is right.
const lowered = (u, v) => u >= edge && u <= 9 && v >= -32 && v <= -5;
const walk = (u, v) => !lowered(u,v) && v > -38 && v < 12 && Math.abs(u-edge) < (v < 0 ? 5.7 : 4.5);
// A triangle is split at the edge if it joins the two grades.
const split = corners => corners.some(([u]) => u < edge) && corners.some(([u,v]) => lowered(u,v));

export function courtHeight(x, z) {
  if (x < 21 || x > 53 || z < -670 || z > -630) return;
  const i = Math.floor(x/4)*4, j = Math.floor(z/4)*4, near = x-i + z-j < 4;
  const corners = near ? [[i,j],[i+4,j],[i,j+4]] : [[i+4,j+4],[i,j+4],[i+4,j]];
  if (!split(corners.map(p => local(...p)))) return;
  const [u,v] = local(x,z);
  if (u < edge) return street(v);
  // Under the lofts the lower part climbs back to the sidewalk.
  if (corners.every(p => { const [a,b] = local(...p); return a < edge || lowered(a,b); })) return court(u);
}

export function gradeCourt(W) {
  // Carry the two grades under the flanking buildings. Keep the lower
  // drive's existing tie to the lot at the open end.
  for (let x=20; x<=68; x+=4) for (let z=-676; z<=-616; z+=4) {
    const [u,v] = local(x,z), k = (z+1024)/4*513+(x+1024)/4;
    if (lowered(u,v)) W.ground[k] = court(u);
    else if (walk(u,v)) W.ground[k] = street(v);
  }
  for (let x=21; x<68; x+=2) for (let z=-675; z<-617; z+=2) {
    const [u,v] = local(x,z);
    if (v < -37 || v > 12 || u < edge-4 || u > 6) continue;
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (v < -27 || v > -10) {
      // In front of the buildings, only fill what the survey blurred.
      if (u < edge && W.surf[k] < 32) W.surf[k] = Math.max(W.surf[k], W.groundAt(x,z));
      continue;
    }
    if (W.surf[k] < 32) W.surf[k] = W.groundAt(x,z);
    if (x%4===1 && (z+1024)%4===1) {
      const cell = W.cell(x,z);
      if (W.cost0[cell]) W.navH[cell] = W.groundAt(x+1,z+1);
    }
  }
}

// Split the crossing triangles at the brick wall, with a separate lip
// on each side. The retaining wall itself belongs to the Sterchi mesh, and
// the fronts of the buildings hide the drop beyond its ends. The split runs
// on until both grades meet, so no triangle beside it is left open.
export function cutCourt(g) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array];
  const ids = g.index.array, result = [];
  for (let i=0; i<ids.length; i+=3) {
    const a = ids[i], b = ids[i+1], d = ids[i+2];
    const x = p[3*a], z = p[3*a+2];
    if (x<17 || x>57 || z< -674 || z> -626) { result.push(a,b,d); continue; }
    const tri = [a,b,d].map(k => [k,...local(p[3*k],p[3*k+2])]);
    for (const [k,u,v] of tri) {
      if (Math.abs(u-edge)<5.7 && v> -38 && v<1) {
        n[3*k] = n[3*k+2] = 0;
        n[3*k+1] = 1;
      }
    }
    if (!split(tri.map(([,u,v]) => [u,v]))) { result.push(a,b,d); continue; }
    for (const upper of [true,false]) {
      const poly = [];
      for (let j=0; j<3; j++) {
        const [k,u,v] = tri[j], [K,U,V] = tri[(j+1)%3];
        if ((u<edge) === upper) poly.push(k);
        if ((u<edge) === (U<edge)) continue;
        const s = (edge-u)/(U-u), t = v + (V-v)*s, [X,Z] = courtPoint(edge,t);
        // Where the inner corner keeps the sidewalk's grade, the next
        // triangle is whole. Meet it on their common side.
        const drop = u<edge ? lowered(U,V) : lowered(u,v);
        const level = p[3*k+1] + (p[3*K+1]-p[3*k+1])*s;
        poly.push(p.length/3);
        p.push(X,drop ? upper ? street(t) : court(edge) : level,Z);
        n.push(0,1,0);
      }
      for (let j=2; j<poly.length; j++) result.push(poly[0],poly[j-1],poly[j]);
    }
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('normal',new Float32BufferAttribute(n,3));
  g.setIndex(result);
}
