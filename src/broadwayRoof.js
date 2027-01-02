// West side of North Broadway. The upper storey is offset to the west.
// Dimensions follow the USGS returns in references/roof-layouts/north.md.
const angle = .083, c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [c*(x+339) + s*(z+993), c*(z+993) - s*(x+339)];
const base = 32.4, pitch = 2/3;
function section(part) {
  if (part[4] !== 586) return;
  const [x,z] = part[0][0];
  if (x === -3522 && z === -9482) return 'main';
  if (x === -3460 && z === -9980) return 'skip';
}

// Ridge, height, half width, beginning and end along the ridge, bottom.
// Cross roofs use (v,-u) so the same faces wind outwards on all slopes.
const main = [
  [.16,39.56,10.56,-41.25,46.5,base],
  [-1.72,43.93,7.66,-41.15,-9.35,33.05],
  [-1.72,43.93,3.7,-9.35,-6.62,36.9],
  [-3.2,43,3.7,-44.7,-41.15,base],
  [-1.2,35.52,3.55,46.5,48.42,base]
];
const across = [
  [1.49,39.22,6.96,-20.45,-.28,base-.02],
  ...[-35.6,-31.35,-24.9,-19.1,-14.65].map(v => [v,40.8,1.46,-5.8,-2.75,38.72]),
  ...[20.5,26.7,32.6,38.55].map(v => [v,36.8,1.6,-8.38,-4.14,33.7])
];

function top(rows,x,z) {
  let y = -Infinity;
  for (const [u,h,w,a,b] of rows) {
    if (Math.abs(x-u) <= w && z >= a && z <= b) y = Math.max(y,h-pitch*Math.abs(x-u));
  }
  return y;
}

export function broadwayLevels(W) {
  if (!W.city.parts.some(p => section(p) === 'main')) return;
  for (let x = -355; x <= -317; x += 2) for (let z = -1023; z <= -943; z += 2) {
    const [u,v] = local(x,z);
    const y = Math.max(top(main,u,v), top(across,v,-u));
    if (Number.isFinite(y)) W.surf[(z+1023)/2*1024+(x+1023)/2] = y;
  }
}

function gable(g,[u,h,w,a,b,bottom],cross) {
  const edge = h-pitch*w;
  const point = (x,y,z) => cross ? [-z,y,x] : [x,y,z];
  const left = u-w, right = u+w;
  const corners = (x,y,t,r) => [point(x,y,a),point(x,y,b),point(t,r,b),point(t,r,a)];
  g.set('#907069',.87).quad(...corners(left,edge,u,h)).quad(...corners(u,h,right,edge));
  g.set('#d8d0bd',.92,0,0,41);
  g.quad(...corners(left,bottom,left,edge));
  g.quad(...corners(right,edge,right,bottom));
  g.quad(...corners(right,bottom,left,bottom));
  for (const z of [a,b]) {
    const [l,r] = z === a ? [left,right] : [right,left];
    const p = (x,y) => point(x,y,z);
    g.quad(p(l,bottom),p(l,edge),p(r,edge),p(r,bottom));
    g.tri(p(l,edge),p(u,h),p(r,edge));
  }
}

export function broadwayRoof(part,g) {
  const kind = section(part);
  if (kind !== 'main') return kind;
  g.push(-339,0,-993,0,-angle);
  for (const row of main) gable(g,row,false);
  for (const row of across) gable(g,row,true);
  g.pop();
  return { lid:1, bare:1, y1:base };
}
