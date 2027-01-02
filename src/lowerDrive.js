// Three joined ridges and a lower return above Lower Drive. Sections
// and the mechanical court follow the USGS survey in references/university/the-hill.md.
const angle = .43, c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [-335+c*u+s*v,680-s*u+c*v];
const wall = 42.75, high = 47.15, low = 39.06, cap = 43.5;
const axis = 4.55, north = -18.54, south = 9.1, d = 5.1;
const left = axis-d, right = axis+d, toe = 20.3;
const outer = [
  [-17.2,-24.85],[11.1,-24.85],[11.1,9.6],[18,9.6],[18,toe],[-19.25,toe],
  [-19.25,14.2],[-29.9,14.2],[-29.9,2.9],[-6.6,2.9],[-6.6,-14.1],[-17.2,-14.1]
];
const flats = [
  [-17.2,-24.85,-6.6,north+d],[-6.6,-24.85,11.1,toe],
  [-29.9,2.9,-6.6,14.2],[-19.25,14.2,-6.6,toe],[11.1,9.6,18,toe,low]
];
const matches = ([[p], , , , seed]) => seed === 313 && p[0] === -3610 && p[1] === 6645;

// Each pitch runs from eave to ridge. Cut the inside corners back to
// the two valleys. At the outer northeast corner they meet at a hip.
const planes = [
  [[-17.2,north-d],[-17.2,north],[axis,north],[right,north-d]],
  [[-17.2,north],[-17.2,north+d],[left,north+d],[axis,north]],
  [[left,north+d],[left,south-d],[axis,south],[axis,north]],
  [[axis,north],[axis,toe],[right,toe],[right,north-d]],
  [[-29.9,south-d],[-29.9,south],[axis,south],[left,south-d]],
  [[-29.9,south],[-29.9,south+d],[left,south+d],[axis,south]],
  [[left,south+d],[left,toe],[axis,toe],[axis,south]]
];
function height(u,v) {
  const wing = flats.find(([a,b,p,q]) => u >= a && u <= p && v >= b && v <= q);
  if (!wing) return;
  if (wing[4]) return cap-(cap-low)*Math.abs(v-15.29)/(v < 15.29 ? 15.29-9.6 : toe-15.29);
  const along = Math.abs(u-axis), across = Math.abs(v-north);
  const delta = v < north ? Math.max(across,u-axis) :
    u >= axis ? along : Math.min(along,across,Math.abs(v-south));
  return Math.max(wall,high-(high-wall)*delta/d);
}

export function lowerDriveRoof(part,g,walls,facade) {
  if (!matches(part)) return false;
  const bottom = part[1]/10-1.5;
  g.push(-335,0,680,0,angle);
  function face(a,b,y,t) {
    facade(world(...a),world(...b),y,t);
    if (Math.hypot(b[0]-a[0],b[1]-a[1]) > 6) g.recordWall(walls,...a,...b,y,t);
  }
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i], b = outer[(i+1)%outer.length];
    if (i === 4) {
      face(a,[11.1,toe],bottom,low);
      face([11.1,toe],b,bottom,wall);
    } else face(a,b,bottom,i === 2 || i === 3 ? low : wall);
  }
  face([11.1,9.6],[11.1,toe],low,wall);
  g.set('#bcbab0',.85);
  for (const [a,b,p,q,y=wall] of flats) g.quad([a,y,b],[a,y,q],[p,y,q],[p,y,b]);
  g.set('#936b64',.84);
  for (const plane of planes) g.quad(...plane.map(([u,v]) => [u,height(u,v),v]));
  const a = 9.6, b = toe;
  for (const [v,h,z,t] of [[a,low,15.29,cap],[15.29,cap,b,low]])
    g.quad([11.1,h,v],[11.1,t,z],[18,t,z],[18,h,v]);
  g.set('#cab79f',.89,0,0,15);
  for (const [u,v] of [[-17.2,north],[-29.9,south]])
    g.tri([u,wall,v-d],[u,wall,v+d],[u,high,v]);
  g.tri([left,wall,toe],[right,wall,toe],[axis,high,toe]);
  g.tri([18,low,b],[18,low,a],[18,cap,15.29]);
  g.tri([11.1,low,a],[11.1,low,b],[11.1,cap,15.29]);
  g.pop();
  return true;
}

export function lowerDriveLevels(W) {
  if (!W.city.parts.some(matches)) return;
  for (let x = -365; x <= -305; x += 2) for (let z = 649; z <= 711; z += 2) {
    const u = (x+335)*c-(z-680)*s, v = (x+335)*s+(z-680)*c;
    const y = height(u,v);
    if (y !== undefined) W.surf[(z+1023)/2*1024+(x+1023)/2] = y;
  }
}
