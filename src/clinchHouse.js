// South side of Clinch, west of 13th Street. See references/roof-layouts/campus.md.
const angle = Math.atan2(3.3,7.4), c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+663.3)*c-(z-255.8)*s,(x+663.3)*s+(z-255.8)*c];
const world = ([u,v]) => [-663.3+c*u+s*v,255.8-s*u+c*v];
const matches = ([[p], , , ,seed]) => seed === 295 && p.length === 16 && p[0] === -6633 && p[1] === 2558;
const eave = 42.25, pitch = .825, low = 38.36, wall = eave-.15;
const north = 3.29, south = 13.3, west = .05, east = 8.75;
const center = (west+east)/2, run = center-west, peak = eave+pitch*run;
const dormer = 4.34, brow = 45.22, half = 2.02;
const back = 4.66, tail = 17.15, reach = 2.56, rear = eave+reach*pitch;
const porch = v => 38.74+.233*v, shed = u => 38.53+.32*u;

function level(u,v) {
  if (Math.abs(u-6.42) <= .88 && Math.abs(v-8.16) <= .41) return 46.73;
  if (v >= north && v <= south && u >= -.52 && u <= east) {
    const h = eave+pitch*Math.max(0,Math.min(u-west,east-u,v-north,south-v));
    if (v < north+run && Math.abs(u-dormer) <= half)
      return Math.max(h,brow-pitch*Math.abs(u-dormer));
    if (v > south-run) return Math.max(h,rear-pitch*Math.abs(u-back));
    return h;
  }
  if (v > south && v <= tail && Math.abs(u-back) <= reach) return rear-pitch*Math.abs(u-back);
  if (v > south && v <= 17.1 && u >= -.21 && u <= 2.4) return shed(u);
  if (v >= -.11 && v < north && u >= -.47 && u <= 8.49) return porch(v);
}

export function clinchHouseLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  // Mirror the aerial_roofs row when loading the earlier baked skirt.
  part[2] = 423;
  part[6] = 36;
  part[7] = [3,66,0,...part[5]];
  for (let x = -665; x <= -647; x += 2) for (let z = 251; z <= 273; z += 2) {
    const h = level(...local(x,z));
    if (h !== undefined) W.surf[(z+1023)/2*1024+(x+1023)/2] = h;
  }
}

export function clinchHouse(part,g,spans,facade) {
  if (!matches(part)) return false;
  const ring = part[0][0], bottom = part[1]/10-1.5;
  const p = Array.from({length:8}, (_,i) => local(ring[2*i]/10,ring[2*i+1]/10));
  g.push(-663.3,0,255.8,0,angle);
  // Split the mapped walls where each lower roof meets the upper storey.
  const cut = (i,axis,t) => {
    const a = p[i], b = p[(i+1)%8], k = (t-a[axis])/(b[axis]-a[axis]);
    return a.map((x,j) => x+(b[j]-x)*k);
  };
  const left = cut(5,1,3.5), right = cut(1,1,3.5);
  const corner = cut(5,1,13.16), step = cut(4,0,2.36), notch = [2.36,13.16];
  const runWall = (row,h) => {
    for (let i = 1; i < row.length; i++) {
      const a = row[i-1], b = row[i];
      facade(world(a),world(b),bottom,h);
      if (Math.hypot(a[0]-b[0],a[1]-b[1]) >= 6) g.recordWall(spans,...a,...b,bottom,h);
    }
  };
  runWall([left,p[6],p[7],p[0],p[1],right],low);
  runWall([right,p[2],p[3],p[4],step],wall);
  runWall([step,p[5],corner],low);
  runWall([corner,left],wall);
  for (const [a,b] of [[left,right],[step,notch],[notch,corner]]) facade(world(a),world(b),low,wall);

  const roof = () => g.set('#93999c',.9), trim = () => g.set('#e3dfd5');
  const lower = (u,x,v,z,H) => {
    const edge = [[u,v],[x,v],[x,z],[u,z]].map(([a,b]) => [a,H(a,b),b]);
    roof().quad(edge[0],edge[3],edge[2],edge[1]);
    for (let i=0;i<4;i++) {
      const a = edge[i], b = edge[(i+1)%4];
      trim().quad([a[0],low,a[2]],a,b,[b[0],low,b[2]]);
    }
    trim().quad(...edge.map(([a,,b]) => [a,low,b]));
  };
  lower(-.47,8.49,-.11,3.52,(_,v) => porch(v));
  lower(-.21,2.4,13.14,17.1,shed);

  const A = [west,eave,north], B = [east,eave,north], C = [east,eave,south], D = [west,eave,south];
  const P = [center,peak,north+run], Q = [center,peak,south-run];
  trim().box((east-.52)/2,(wall+eave)/2,(north+south)/2,east+.52,eave-wall,south-north);
  roof().tri(A,P,B).quad(B,P,Q,C).tri(C,Q,D).quad(D,Q,P,A);

  // The front dormer springs above the eave. The lower rear gable
  // extends over the narrow wing. Both valleys end on the hip planes.
  const face = brow-pitch*half, meet = north+(face-eave)/pitch;
  const L = [dormer-half,face,north], R = [dormer+half,face,north], T = [dormer,brow,north];
  const U = [L[0],face,meet], V = [R[0],face,meet], W = [dormer,brow,meet+half];
  const F = [L[0],eave,north], G = [R[0],eave,north];
  trim().quad(F,L,R,G).tri(L,T,R).tri(F,U,L).tri(G,R,V);
  roof().quad(L,U,W,T).quad(T,W,V,R);

  const J = [back-reach,eave,south], K = [back+reach,eave,south];
  const M = [J[0],eave,tail], N = [K[0],eave,tail], O = [back,rear,tail];
  const Y = [back,rear,south-reach];
  trim().box(back,(wall+eave)/2,(south+tail)/2,2*reach,eave-wall,tail-south).tri(M,N,O);
  roof().quad(J,M,O,Y).quad(Y,O,N,K);
  g.set('#925d46').box(6.42,44.65,8.16,1.6,3.86,.66);
  trim().box(6.42,46.655,8.16,1.76,.15,.82);
  g.pop();
  return true;
}
