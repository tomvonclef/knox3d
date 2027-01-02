// James Agee Street, south of Highland. See references/roof-layouts/campus.md.
const angle = Math.atan2(3.7,9.8), c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+863.8)*c-(z-122.5)*s,(x+863.8)*s+(z-122.5)*c];
const world = ([u,v]) => [-863.8+c*u+s*v,122.5-s*u+c*v];
const matches = ([[p],,,,seed]) => seed === 616 && p.length === 24 && p[0] === -8638 && p[1] === 1225;
const peak = 56.81, pitch = .96, ridge = 5.75, cross = 5.04, run = 4.3;
const eave = peak-run*pitch, west = ridge-run, east = ridge+run, front = -.47;
const north = -.8, south = cross+run, valley = cross-run, wall = eave-.15, low = 49.47;
const faces = [], trim = '#e8e2d2', roof = '#888d8b';
const quad = (color,a,b,c,d) => faces.push([color,a,b,c],[color,a,c,d]);
const E = (u,v) => [u,eave,v], R = v => [ridge,peak,v];
const A = E(west,north), B = E(east,north), C = E(east,south), D = E(west,south);
const P = E(west,valley), L = E(front,valley), M = [front,peak,cross], N = E(front,south);
const T = R(cross);

// The two measured ridges meet at the same height. Split both valleys
// at the junction so the pitches meet without overlapping.
quad(roof,A,P,T,R(north));
faces.push([roof,T,D,R(south)]);
quad(roof,R(north),R(south),C,B);
quad(roof,L,M,T,P);
quad(roof,M,N,D,T);
faces.push([trim,A,R(north),B],[trim,C,R(south),D],[trim,N,M,L]);

// The shallower end roofs drain in three directions. The measured slope
// along the south end also changes at the short extension on the west.
const row = (v,...points) => points.map(([u,y]) => [u,y,v]);
function lower(a,b) {
  const foot = ([x,,y]) => [x,low,y];
  for (let i=1; i<a.length; i++) {
    const j = i-1;
    quad(roof,a[j],b[j],b[i],a[i]);
    quad(trim,foot(a[j]),a[j],a[i],foot(a[i]));
    quad(trim,foot(b[i]),b[i],b[j],foot(b[j]));
  }
  quad(trim,foot(b[0]),b[0],a[0],foot(a[0]));
  quad(trim,foot(a.at(-1)),a.at(-1),b.at(-1),foot(b.at(-1)));
  quad(trim,foot(a[0]),foot(a.at(-1)),foot(b.at(-1)),foot(b[0]));
}
lower(row(-4.21,[1.05,49.69],[1.45,49.78],[9.3,49.78],[9.65,49.72]),
      row(-.57,[1.05,49.69],[4.47,50.81],[7.19,50.81],[9.65,49.95]));
lower(row(8.88,[-.56,49.6],[2.9,50.22],[4.19,51.36],[5.31,51.36],[7.2,50.47],[10.4,49.64]),
      row(12.39,[-.56,49.6],[2.49,50.15],[3.4,50.15],[7.2,50.15],[8.46,50.15],[10.4,49.64]));

export function ageeGables(part,g,spans,facade) {
  if (!matches(part)) return false;
  const ring = part[0][0], bottom = part[1]/10-1.5;
  const p = Array.from({length:12}, (_,i) => local(ring[2*i]/10,ring[2*i+1]/10));
  const cut = (i,v) => {
    const [a,b] = p[i], [x,z] = p[(i+1)%12];
    return [a+(x-a)*(v-b)/(z-b),v];
  };
  const nw = cut(1,-.65), ne = cut(7,-.65), se = cut(9,9), sw = cut(11,9);
  g.push(-863.8,0,122.5,0,angle);
  const runWall = (row,h) => {
    for (let i=1; i<row.length; i++) {
      const a = row[i-1], b = row[i];
      facade(world(a),world(b),bottom,h);
      if (Math.hypot(a[0]-b[0],a[1]-b[1]) >= 6) g.recordWall(spans,...a,...b,bottom,h);
    }
  };
  runWall([nw,...p.slice(2,8),ne],low);
  runWall([ne,p[8],p[9],se],wall);
  runWall([se,p[10],p[11],sw],low);
  runWall([sw,p[0],p[1],nw],wall);
  facade(world(nw),world(ne),low,wall);
  facade(world(se),world(sw),low,wall);
  const lip = (u,v,z) => g.set(roof).box((u+east)/2,(wall+eave)/2,(v+z)/2,east-u,eave-wall,z-v);
  lip(1.05,north,0);
  lip(front,0,south);
  for (const [color,a,b,d] of faces) g.set(color,.9).tri(a,b,d);
  g.pop();
  return true;
}

export function ageeGableLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  // Only the older bake combines both storeys in a single long pitch.
  if (part[2] === 488 && part[6] === 76) {
    part[2] = 527;
    part[6] = 41;
    part[7] = [1,69,0,...part[5]];
  }
  for (let x=-865; x<=-849; x+=2) for (let z=115; z<=135; z+=2) {
    const [u,v] = local(x,z);
    let h = v >= north && v <= south && u >= (v<0 ? 1.05 : front) && u <= east ? eave : -Infinity;
    for (const [,a,b,d] of faces) {
      const dx=b[0]-a[0], dz=b[2]-a[2], t=d[0]-a[0], f=d[2]-a[2], det=dx*f-dz*t;
      if (Math.abs(det)<1e-8) continue;
      const i=((u-a[0])*f-(v-a[2])*t)/det, j=((v-a[2])*dx-(u-a[0])*dz)/det;
      if (i>=0 && j>=0 && i+j<=1) h=Math.max(h,a[1]+i*(b[1]-a[1])+j*(d[1]-a[1]));
    }
    if (Number.isFinite(h)) W.surf[(z+1023)/2*1024+(x+1023)/2]=h;
  }
}
