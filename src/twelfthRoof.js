// 12th Street just south of Forest. The parking-side eave continues
// through the offset in the middle of the block. See references/roof-layouts/campus.md.
const angle = Math.atan(-.785), c = Math.cos(angle), s = Math.sin(angle);
const world = ([u,v]) => [-680.8+c*u-s*v,-95+s*u+c*v];
const end = 50.44, low = 1.2, step = 17.3, back = 33.96;
const east = 17.86, outerWest = -.26, west = -2.42, eave = 47.36, base = 47.21, pitch = .415;
const corners = [[outerWest,low],[east,low],[east,end],[outerWest,end],[outerWest,back],[west,back],[west,step],[outerWest,step]];
const ring = corners.flatMap(p => world(p).map(x => Math.round(x*10)));

// Cross ridge v, crown, half-width, and position of the gable face.
// Four dormers sit above the street eave. The two large end gables
// overhang the parking wall.
const outer = (a,b,m,d,f) => ({
  a,b,left:outerWest,front:[[d,49.8,2.14,1.3],[f,49.8,2.14,1.3]],
  rear:[[m,eave+pitch*(east-outerWest)/2,4.68,19]]
});
const sections = [
  outer(low,step,9.02,5.27,12.46),
  { a:step,b:back,left:west,front:[[25.65,51.2,4.34,west]],rear:[[25.73,51.36,4.68,east]] },
  outer(back,end,42.38,38.93,45.93)
];
function height(u,v) {
  const block = sections.find(r => v >= r.a && v <= r.b);
  if (!block || u < block.left) return;
  const {left,front,rear} = block, street = u < (left+east)/2;
  const main = eave+pitch*Math.min(u-left,east-u);
  for (const [m,h,w,face] of street ? front : rear) {
    if (Math.abs(v-m) > w || (street ? u < face : u > face)) continue;
    const edge = eave+pitch*(street ? face-left : 0);
    return Math.max(main,h-(h-edge)*Math.abs(v-m)/w);
  }
  if (u <= east) return main;
}

export function twelfthLevels(W) {
  const part = W.city.parts.find(([[p], , , ,seed]) => seed === 334 &&
    (p[0] === -6808 && p[1] === -950 || ring.every((n,i) => n === p[i])));
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 474;
  part[6] = 42;
  // Restore access along the north wall beyond the former two-metre projection.
  W.cost0[W.cell(-678,-98)] = 13;
  W.cost0[W.cell(-674,-102)] = 13;
  for (let x = -685; x <= -631; x += 2) for (let z = -109; z <= -51; z += 2) {
    const u = (x+680.8)*c+(z+95)*s, v = (z+95)*c-(x+680.8)*s;
    const y = height(u,v), k = (z+1023)/2*1024+(x+1023)/2;
    if (y !== undefined) W.surf[k] = y;
    else if (u > -4 && u < 20 && v > -2 && v < 52 && W.surf[k] >= 47.6 && W.surf[k] <= 51.2)
      W.surf[k] = W.groundAt(x,z);
  }
}

export function twelfthRoof([[p],floor, , ,seed],g,spans,facade) {
  if (seed !== 334 || p.length !== ring.length || !ring.every((x,i) => x === p[i])) return false;
  const bottom = floor/10-1.5;
  g.push(-680.8,0,-95,0,-angle);
  const trim = () => g.set('#e2ddcd',.85);
  const E = ([u,v]) => [u,eave,v], B = ([u,v]) => [u,base,v];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    facade(world(a),world(b),bottom,base);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) >= 6) g.recordWall(spans,...a,...b,bottom,base);
    trim().quad(B(a),E(a),E(b),B(b));
  }
  const crown = (left,v) => [(left+east)/2,eave+pitch*(east-left)/2,v];
  trim().tri(E([outerWest,low]),crown(outerWest,low),E([east,low])).tri(E([east,end]),crown(outerWest,end),E([outerWest,end]));
  // Only the higher pitch shows above each neighbouring roof.
  for (const v of [step,back]) {
    const face = (...points) => {
      if (v === back) points.reverse();
      if (points.length === 3) trim().tri(...points);
      else trim().quad(...points);
    };
    const H = crown(west,v), J = [outerWest,eave+(outerWest-west)*pitch,v], K = [H[0],H[1]+(west-outerWest)*pitch,v];
    face(E([west,v]),J,E([outerWest,v]));
    face(E([outerWest,v]),J,H,K);
    face(K,H,crown(outerWest,v));
  }

  for (const block of sections) for (const street of [true,false]) {
    const {a,b,left,front,rear} = block, list = street ? front : rear;
    const from = street ? list[0][3] : east;
    const edge = eave + pitch*(street ? from-left : 0);
    const R = v => crown(left,v), L = v => [from,edge,v];
    // Same construction mirrored about the main ridge.
    const panel = (...points) => {
      if (!street) points.reverse();
      g.set('#aaa599',.87);
      if (points.length === 3) g.tri(...points);
      else g.quad(...points);
    };
    // Split both slopes at the same stations. Otherwise the independently
    // rounded vertices at a dormer can leave a narrow gap along the ridge.
    const cuts = [...front,...rear].flatMap(([m,,w]) => [m-w,m,m+w]).sort((p,q) => p-q);
    const strip = (A,D) => {
      const at = v => {
        const y = (v-A[2])/(D[2]-A[2]);
        return A.map((x,i) => x+y*(D[i]-x));
      };
      let p = A;
      for (const v of [...cuts.filter(t => t>A[2] && t<D[2]),D[2]]) {
        const q = at(v), r = R(v), t = R(p[2]);
        if (Math.abs(p[0]-t[0]) < .001) panel(t,q,r);
        else if (Math.abs(q[0]-r[0]) < .001) panel(p,r,t);
        else panel(p,q,r,t);
        p = q;
      }
    };
    if (from > left && street) {
      const points = [a,...front.flatMap(([m,,w]) => [m-w,m+w]),b];
      for (let i = 1; i < points.length; i++) {
        const p = points[i-1], q = points[i];
        panel(E([left,p]),E([left,q]),L(q),L(p));
      }
    }
    let start = a;
    for (const [m,h,w,face] of list) {
      const q = m-w, t = m+w, A = L(q), D = L(t), T = [face,h,m];
      const P = [from+(street ? 1 : -1)*(h-edge)/pitch,h,m];
      strip(L(start),A);
      strip(A,P);
      strip(P,D);
      if (face === from) {
        panel(A,T,P);
        panel(T,D,P);
      } else {
        const U = [face,edge,q], V = [face,edge,t];
        panel(A,U,T,P);
        panel(P,T,V,D);
        trim().quad(A,U,V,D);
      }
      const X = [face,edge,q], Y = [face,edge,t];
      if (street) trim().tri(Y,T,X);
      else trim().tri(X,T,Y);
      start = t;
    }
    strip(L(start),L(b));
  }
  g.pop();
  return true;
}
