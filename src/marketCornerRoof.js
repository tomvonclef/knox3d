// Northwest corner of Market and Cumberland. The parallel gables have
// different heights. Two lower slopes close the ends of the equipment
// well. See references/roof-layouts/downtown.md for the fit to the 2016 survey.
const s = -.42, c = Math.sqrt(1-s*s);
const world = (u,v) => [208.5+c*u-s*v,40.5+s*u+c*v];
const west = .12, east = 16.48, north = 1.18, south = 23.05;
const notch = 6.22, rear = 20.3, low = 41.78, lip = 43.96, deck = 43.54;
const left = 2.54, right = 8.45, high = 11.38;
const outline = [[west,north],[east,north],[east,south],[notch,south],[notch,rear],[west,rear]];
const ring = outline.flatMap(p => world(...p).map(x => Math.round(x*10)));
const matches = ([[p], , , ,seed]) => seed === 841 && (p[0] === 2323 && p[1] === 536 ||
  p.length === ring.length && ring.every((v,i) => v === p[i]));

const tile = '#b97964', trim = '#d2bb9c';
const faces = [];
function panel(a,b,d,e,color = tile) {
  const add = (p,q,r) => {
    const cross = (q[2]-p[2])*(r[0]-p[0]) - (q[0]-p[0])*(r[2]-p[2]);
    faces.push(cross < 0 ? [r,q,p,color] : [p,q,r,color]);
  };
  add(a,b,d);
  if (e) add(a,d,e);
}
const strip = (a,b,y,h,n,d,color) => panel([a,y,n],[a,y,d],[b,h,d],[b,h,n],color);

// Cut each little hip into the slope at its actual meeting line. The
// ridge runs from the nose of the hip back to the taller roof.
function outer(edge,ridge,top,end,centers) {
  const at = y => edge + (ridge-edge)*(y-low)/(top-low);
  const sill = 42.96, peak = 43.83, a = at(sill), b = at(peak);
  let v = north;
  for (const mid of centers) {
    const l = mid-1.48, r = mid+1.48;
    strip(edge,ridge,low,top,v,l);
    const L = [edge,sill,l], R = [edge,sill,r], A = [a,sill,l], B = [a,sill,r];
    const nose = [a,peak,mid], back = [b,peak,mid];
    panel(L,nose,R);
    panel(L,A,back,nose);
    panel(R,B,back,nose);
    panel(A,[ridge,top,l],back);
    panel(B,[ridge,top,r],back);
    panel([ridge,top,l],[ridge,top,r],back);
    // Cheeks at the two sides of the dormer, facing away from its center.
    for (const [p,q] of [[L,A],[R,B]]) {
      const foot = [edge,low,p[2]];
      if ((edge < ridge) === (p === L)) panel(foot,p,q,null,trim);
      else panel(foot,q,p,null,trim);
    }
    v = r;
  }
  strip(edge,ridge,low,top,v,end);
}
outer(west,left,lip,rear,[5.1,10.2,15.3]);
outer(east,high,46.8,south,[4.7,9.7,14.65,19.7]);
strip(right,high,lip,46.8,north,south);

// At each end, two valleys flank a slope draining away from the well.
const valley = 4.74, end = 17.62;
for (const [v,w] of [[north,3.43],[end,15.39]]) {
  const a = [left,lip,w], b = [right,lip,w], p = [valley,low,v], q = [notch,low,v];
  panel(a,p,q,b);
  panel([left,lip,v],p,a);
  panel([right,lip,v],q,b);
}
strip(left,valley,lip,low,end,rear);
strip(valley,notch,low,low,end,rear);
strip(notch,right,low,lip,end,south);
strip(left,right,deck,deck,3.43,15.39,'#e7e5dd');
const equipment = [
  // u, v, width, length, top
  [6.25,6.76,1.82,1.18,44.74], [6.44,8.35,2.05,1.62,44.56],
  [6.74,9.89,1.26,.97,44.69], [3.81,9.3,.7,.68,44.46]
];

export function marketCornerLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 468;
  // Only two 4 m navigation samples change sides of the surveyed walls.
  W.cost0[W.cell(214,38)] = 13;
  W.cost0[W.cell(218,58)] = 0;
  for (let x = 207; x <= 235; x += 2) for (let z = 33; z <= 61; z += 2) {
    const u = (x-208.5)*c+(z-40.5)*s, v = (z-40.5)*c-(x-208.5)*s;
    const k = (z+1023)/2*1024+(x+1023)/2;
    let y = -Infinity;
    for (const [a,b,d] of faces) {
      const p = b[0]-a[0], q = b[2]-a[2], r = d[0]-a[0], t = d[2]-a[2], det = p*t-q*r;
      if (Math.abs(det) < 1e-9) continue;
      const i = ((u-a[0])*t-(v-a[2])*r)/det, j = ((v-a[2])*p-(u-a[0])*q)/det;
      if (i >= 0 && j >= 0 && i+j <= 1) y = Math.max(y,a[1]+i*(b[1]-a[1])+j*(d[1]-a[1]));
    }
    for (const [a,b,w,h,H] of equipment) if (Math.abs(u-a) <= w/2 && Math.abs(v-b) <= h/2) y = H;
    if (Number.isFinite(y)) W.surf[k] = y;
    else if (Math.abs(W.surf[k]-44.35) < .01) W.surf[k] = W.groundAt(x,z);
  }
}

export function marketCornerRoof(part,g,wallRing) {
  if (!matches(part)) return;
  // Pass the exact eave line to the normal facade builder. Keep the
  // street fronts, their entrances and the wall visibility spans.
  outline.forEach((p,i) => wallRing[i].set(...world(...p)));
  const cornice = 41.62;
  g.push(208.5,0,40.5,0,-Math.asin(s));
  for (const [a,b,d,color] of faces) g.set(color,.85).tri(a,b,d);
  const band = (a,b,y,h,base = cornice) =>
    g.set(trim,.88).quad([a[0],base,a[1]],[a[0],y,a[1]],[b[0],h,b[1]],[b[0],base,b[1]]);
  // End walls and the two long eaves, including each raised dormer face.
  const endWall = (v,points) => {
    for (let i = 1; i < points.length; i++) {
      const [x,y] = points[i-1], [u,h] = points[i];
      band([x,v],[u,v],y,h);
    }
  };
  endWall(north,[[west,low],[left,lip],[valley,low],[notch,low],[right,lip],[high,46.8],[east,low]]);
  endWall(south,[[east,low],[high,46.8],[right,lip],[notch,low]]);
  endWall(rear,[[notch,low],[valley,low],[left,lip],[west,low]]);
  band([notch,south],[notch,rear],low,low);
  for (const [a,b,d] of faces) {
    if (a[2] === b[2] && a[2] === d[2]) continue;
    for (const [p,q] of [[a,b],[b,d],[d,a]]) if (p[0] === q[0] && (p[0] === east || p[0] === west))
      band([q[0],q[2]],[p[0],p[2]],q[1],p[1]);
  }
  const well = [[left,3.43],[left,15.39],[right,15.39],[right,3.43]];
  well.forEach((a,i) => band(a,well[(i+1)%4],lip,lip,deck));
  for (const [u,v,w,h,y] of equipment)
    g.set('#928d83',.69,.16).box(u,(deck+y)/2,v,w,y-deck,h);
  g.pop();
  return { lid: 1, bare: 1, y1: cornice };
}
