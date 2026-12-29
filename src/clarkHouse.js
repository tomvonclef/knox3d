// West side of Clark, between McGhee and Cinderella. The main hip
// follows the road, with a cross gable over the southern rooms.
const angle = Math.atan(.325), c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [-915.2+c*u-s*v,-747.5+s*u+c*v];
const left = -18.86, right = -8.8, north = 24.6, south = 36.83;
const west = -20.65, east = -7.05, wing = 31.07, porch = -5.9;
const base = 36.88, eave = 37.03;
const mid = (left+right)/2, half = (right-left)/2, run = (south-wing)/2;
const corners = [[left,north],[right,north],[right,wing],[east,wing],
  [east,south],[west,south],[west,wing],[left,wing]];
const ring = corners.flatMap(p => world(...p).map(x => Math.round(x*10)));

function height(u,v) {
  if (v < north || v > south) return;
  if (v < wing) {
    if (u < left || u > porch) return;
    if (u > right) return eave-.11*(u-right);
  } else if (u < west || u > east) return;
  const main = Math.min(u-left,right-u);
  return eave+Math.min(v-north,south-v,Math.max(main,v-wing));
}

export function clarkHouseLevels(W) {
  const part = W.city.parts.find(([[p], , , ,seed]) => seed === 204 && p[0] === -9276 && p[1] === -7161);
  if (!part) return;
  part[0] = [ring.slice()];
  part[1] = 330;
  part[2] = 370;
  part[6] = 50;
  for (let x = -949; x <= -925; x += 2) for (let z = -733; z <= -707; z += 2) {
    const u = (x+915.2)*c+(z+747.5)*s, v = (z+747.5)*c-(x+915.2)*s;
    const y = height(u,v), k = (z+1023)/2*1024+(x+1023)/2;
    if (y !== undefined) W.surf[k] = y;
    else if (Math.abs(W.surf[k]-37.08) < .01) W.surf[k] = W.groundAt(x,z);
  }
  // The previous corner blocked a parking space and both side yards.
  for (const [x,z] of [[-934,-730],[-942,-714],[-938,-714],[-934,-714]]) W.cost0[W.cell(x,z)] = 17;
  W.cost0[W.cell(-930,-718)] = 13;
  W.cost0[W.cell(-930,-726)] = 0;
}

export function clarkHouse([[p],floor, , ,seed],g,spans,facade) {
  if (seed !== 204 || p.length !== ring.length || !p.every((x,i) => x === ring[i])) return false;
  const bottom = floor/10-1.5;
  g.push(-915.2,0,-747.5,0,-angle);
  const trim = () => g.set('#dcdad2',.85);
  const foot = ([u,v]) => [u,base,v];
  const edge = ([u,v]) => [u,eave,v];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    facade(world(...a),world(...b),bottom,base);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 6) g.recordWall(spans,...a,...b,bottom,base);
    trim().quad(foot(a),edge(a),edge(b),foot(b));
  }
  const [A,B,C,D,E,F,G,H] = corners.map(edge);
  const P = [mid,eave+half,north+half], Q = [mid,eave+half,south-half];
  const ridge = u => [u,eave+run,wing+run];
  const L = ridge(left+run), R = ridge(right-run), U = ridge(west), V = ridge(east);
  // Share the four valley vertices between the slopes. The whole
  // southern pitch drains down to one continuous eave.
  g.set('#465866',.86)
    .tri(A,P,B).quad(A,H,Q,P).tri(H,L,Q).quad(B,P,Q,C).tri(C,Q,R)
    .quad(G,U,L,H).quad(C,R,V,D).quad(U,F,E,V).tri(L,R,Q);
  trim().tri(G,F,U).tri(E,D,V);

  // Low porch beside the projecting gable. The posts extend below
  // grade so their bases remain attached on the sloping lawn.
  const low = eave-.11*(porch-right), a = [porch,low,north], b = [porch,low,wing];
  g.set('#546570',.86).quad(B,C,b,a);
  const [I,J,K,M] = [B,C,b,a].map(([u,y,v]) => [u,y-.14,v]);
  const y = eave-.11*(east-right);
  trim().quad(I,M,K,J).quad(B,a,M,I).quad(a,b,K,M).quad(b,[east,y,wing],[east,y-.14,wing],K);
  for (const v of [north+.2,wing-.2]) g.box(porch-.15,(bottom+low-.11)/2,v,.15,low-.11-bottom,.15);
  g.pop();
  return true;
}
