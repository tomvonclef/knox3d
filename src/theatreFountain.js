// Alpha Delta Pi fountain, Clarence Brown Theatre. Model metres, from
// the 2016 radial section and the two USDA frames in references/university/cumberland-and-west.md.
const X = -904.22, Z = 987.1, N = 64, plaza = 10.35;
const radius = (x,z) => Math.hypot(x-X,z-Z);
function point(i,r,h) {
  const a = i % N * (2*Math.PI/N);
  return [X + Math.cos(a)*r, h, Z + Math.sin(a)*r];
}

// From the drain out over the rolled lip, then the visible return
// beneath the lip. No spray is visible in either flight.
const bowl = [[0,42.13],[.54,42.13],[.81,42.39],[1.18,42.62],
  [1.64,42.8],[2.04,42.94],[2.5,43.06],[2.7,43.05],[2.94,43],[3.07,42.9]];
const rim = [[4.56,42.42],[4.68,42.46],[4.93,42.47],[5.08,42.45],
  [5.32,42.4],[5.4,42.36]];

function top(r) {
  if (r > 5.4) return 42.36;
  if (r > 3.07 && r < 4.56) return 41.65;
  const profile = r <= 3.07 ? bowl : rim;
  for (let i=1; i<profile.length; i++) {
    const [a,h] = profile[i-1], [b,k] = profile[i];
    if (r <= b) return h+(k-h)*(r-a)/(b-a);
  }
}

// Clip only whole triangles covered by the circular paving. The
// closest surviving edge lies under the stone rim, clear of the pool.
export function cutTheatre(g) {
  const p = g.attributes.position, ids = g.index.array, out = [];
  const inPad = i => radius(p.getX(i),p.getZ(i)) < 9.8;
  for (let i=0; i<ids.length; i+=3) {
    const a=ids[i], b=ids[i+1], c=ids[i+2];
    if (!(inPad(a) && inPad(b) && inPad(c))) out.push(a,b,c);
  }
  g.setIndex(out);
}

export function theatreGrade(W) {
  // Replace the coarse hollow left by the survey's mixed basin and
  // pavement samples. Leave a few centimetres under the paving.
  for (let x=-916; x<=-892; x+=4) for (let z=976; z<=1000; z+=4) {
    const r=radius(x,z), k=(z+1024)/4*513+(x+1024)/4;
    // The southwest approach slopes up. Three triangles from its
    // high side reach under the paving even with their far vertices
    // outside the cut. Ease their inner vertices below the slab.
    if (r<13) W.ground[k]=x<=-904 && z>=992 ? 42.25 : 42.32;
  }
  for (let x=-917; x<=-891; x+=2) for (let z=973; z<=1001; z+=2) {
    const r=radius(x,z);
    if (r>13) continue;
    W.surf[(z+1023)/2*1024+(x+1023)/2]=r<=plaza ? top(r) : W.groundAt(x,z);
  }
  for (let x=-918; x<=-890; x+=4) for (let z=974; z<=1002; z+=4) {
    const r=radius(x,z), k=W.cell(x,z);
    if (r>13) continue;
    if (r<4.56) W.cost0[k]=0;
    W.navH[k]=W.groundAt(x,z);
  }
}

export function theatreHeight(x,z) {
  if (x < -915 || x > -893 || z < 976 || z > 998) return;
  const r=radius(x,z);
  if (r <= plaza) return top(r);
}

// The pool's floor, which runs on under the raised bowl.
export const theatrePool = (x,z) => radius(x,z) < 4.56 ? 41.65 : undefined;

export function theatreFence() {
  const edges=[];
  for (let i=0; i<N; i+=2) {
    const [x,,z]=point(i,4.93), [u,,v]=point(i+2,4.93);
    edges.push([x,z,u,v,41.65,.82]);
  }
  return edges;
}

export function theatreFountain(g) {
  const section=(profile,colour,rough=.82) => {
    g.set(colour,rough);
    for (let j=1; j<profile.length; j++) {
      const u=profile[j-1], v=profile[j];
      for (let i=0; i<N; i++) {
        const a=point(i,...u), b=point(i+1,...u), c=point(i+1,...v), d=point(i,...v);
        if (!u[0]) g.tri(a,c,d);
        else g.quad(a,b,c,d);
      }
    }
  };
  section(bowl,'#cccdbd');
  section([[3.07,42.9],[3.01,42.76],[2.73,42.63],[1.26,42.08],
           [.92,41.9],[.92,41.65]],'#aaab97');
  section([[.92,41.65],[4.56,41.65]],'#a5b4a6',.46);
  section([[4.56,41.65],...rim],'#d3ceba');
  section([[5.4,42.36],[plaza,42.36],[plaza,42]],'#aaa091');
}
