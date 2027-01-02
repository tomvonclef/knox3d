// East side of James Agee Street, south of Forest. The two gables
// face the street. Heights and extents in references/roof-layouts/campus.md.
const angle = Math.atan(-.383), c = Math.cos(angle), s = Math.sin(angle);
const world = ([u,v]) => [-907.8+c*u-s*v,15.9+s*u+c*v];
const left = 1.56, right = 11.62, ridge = (left+right)/2;
const eave = 49.27, peak = 51.77, cross = 50.5, base = 49.12;
const south = 18.5, bays = [[0,3.45,5.9],[13.6,16.07,south]];
const corners = [[0,0],[right,0],[right,south],[10.08,south],[10.08,21.2],
  [4.1,21.2],[4.1,20.1],[.65,20.1],[.65,south],[0,south],[0,13.6],
  [left,13.6],[left,5.9],[0,5.9]];
const ring = corners.flatMap(p => world(p).map(x => Math.round(10*x)));

function height(u,v) {
  if (v > south) {
    if (u >= .65 && u <= 10.08 && v <= (u < 4.1 ? 20.1 : 21.2)) return base;
    return;
  }
  if (u < 0 || u > right || v < 0) return;
  const main = peak - Math.abs(u-ridge)*(peak-eave)/(right-ridge);
  if (u >= ridge) return main;
  for (const [a,m,b] of bays) if (v >= a && v <= b)
    return Math.max(main,cross-(cross-eave)*Math.abs(v-m)/(v < m ? m-a : b-m));
  if (u >= left) return main;
  if (u >= .45 && v >= 8.45 && v <= 10.95) return 47.1-.5*Math.abs(v-9.7);
}

export function ageeLevels(W) {
  const part = W.city.parts.find(([[p], , , ,seed]) => seed === 789 && p[0] === -9078 && p[1] === 159);
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 493;
  part[6] = 25;
  part[7] = [1,69,0,...part[5]];
  for (let x = -909; x <= -887; x += 2) for (let z = 11; z <= 37; z += 2) {
    const u = (x+907.8)*c+(z-15.9)*s, v = (z-15.9)*c-(x+907.8)*s;
    const y = height(u,v);
    if (y !== undefined) W.surf[(z+1023)/2*1024+(x+1023)/2] = y;
  }
}

export function ageeRoof([[p],floor, , ,seed],g,spans,facade) {
  if (seed !== 789 || p.length !== ring.length || !ring.every((x,i) => x === p[i])) return false;
  const bottom = floor/10-1.5;
  g.push(-907.8,0,15.9,0,-angle);
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    facade(world(a),world(b),bottom,base);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) >= 6) g.recordWall(spans,...a,...b,bottom,base);
  }
  const roof = () => g.set('#8d9ea0',.86);
  const trim = () => g.set('#e0dfd9',.84);
  const E = (u,v) => [u,eave,v], R = v => [ridge,peak,v];
  const fascia = (a,b) => trim().quad([a[0],base,a[2]],a,b,[b[0],base,b[2]]);
  for (const [a,b] of [[E(0,0),E(right,0)],[E(right,0),E(right,south)],
    [E(right,south),E(0,south)],[E(0,13.6),E(left,13.6)],
    [E(left,13.6),E(left,5.9)],[E(left,5.9),E(0,5.9)]]) fascia(a,b);
  trim().tri(E(left,0),R(0),E(right,0)).tri(E(right,south),R(south),E(left,south));
  roof().quad(R(0),R(south),E(right,south),E(right,0))
    .quad(E(left,5.9),E(left,13.6),R(13.6),R(5.9));
  // Cut both valleys into the west pitch at the measured cross ridge.
  const valley = left+(ridge-left)*(cross-eave)/(peak-eave);
  for (const [a,m,b] of bays) {
    const A = E(left,a), B = E(left,b), C = E(0,a), D = E(0,b);
    const P = [valley,cross,m], Q = [0,cross,m];
    roof().quad(A,P,R(m),R(a)).quad(P,B,R(b),R(m))
      .quad(C,Q,P,A).quad(Q,D,B,P);
    fascia(D,C);
    trim().tri(D,Q,C);
  }
  // Short rear projection and the lower, open canopy at the entrance.
  const flat = (a,b,v) => roof().quad([a,base,south],[a,base,v],[b,base,v],[b,base,south]);
  flat(.65,4.1,20.1);
  flat(4.1,10.08,21.2);
  const at = (u,v) => [u,47.1-.5*Math.abs(v-9.7),v];
  for (const [a,b] of [[8.45,9.7],[9.7,10.95]]) {
    const [A,B,C,D] = [at(.45,a),at(.45,b),at(left,b),at(left,a)];
    const [F,G,H,J] = [A,B,C,D].map(([x,y,z]) => [x,y-.1,z]);
    roof().quad(A,B,C,D);
    trim().quad(F,J,H,G).quad(G,B,A,F);
    if (a < 9.7) trim().quad(F,A,D,J);
    else trim().quad(H,C,B,G);
  }
  g.pop();
  return true;
}
