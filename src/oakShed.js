// Red shed in the yard south of the Oak Avenue viaduct.
// The five paired light panels lie flush with both pitches.
const angle = Math.atan(.615), c = Math.cos(angle), s = Math.sin(angle);
const world = ([u,v]) => [-509.4+c*u-s*v,-533.4+s*u+c*v];
const left = .06, right = 14.62, north = -1.66, south = 23.55;
const mid = (left+right)/2, height = u => 27.14-.5*Math.abs(u-mid);
const corners = [[left,north],[right,north],[right,south],[left,south]];
const ring = corners.flatMap(p => world(p).map(x => Math.round(x*10)));
const matches = p => p.length === ring.length && ring.every((x,i) => x === p[i]);

export function oakShedLevels(W) {
  const part = W.city.parts.find(([[p], , , ,seed]) => seed === 748 &&
    (p[0] === -5234 && p[1] === -5136 || matches(p)));
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 235;
  part[5] = [149,91,82];
  part[6] = 36;
  part[7] = [1,122,0,...part[5]];
  for (let z = -537; z <= -501; z += 2) for (let x = -525; x <= -493; x += 2) {
    const u = (x+509.4)*c+(z+533.4)*s, v = (z+533.4)*c-(x+509.4)*s;
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (u >= left && u <= right && v >= north && v <= south) W.surf[k] = height(u);
    else if (W.surf[k] >= 23.7 && W.surf[k] <= 26.8) W.surf[k] = W.groundAt(x,z);
  }
  // The old western extension blocked the yard. The new north gable
  // reaches one cell previously marked as open pavement.
  for (const [x,z] of [[-522,-518],[-522,-514],[-518,-510]]) W.cost0[W.cell(x,z)] = 13;
  W.cost0[W.cell(-502,-530)] = 0;
}

export function oakShed([[p],floor, , ,seed],g,spans,facade) {
  if (seed !== 748 || !matches(p)) return false;
  const bottom = floor/10-1.5, eave = height(left);
  g.push(-509.4,0,-533.4,0,-angle);
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    facade(world(a),world(b),bottom,eave);
    g.recordWall(spans,...a,...b,bottom,eave);
  }
  const point = (u,v) => [u,height(u),v];
  g.set('#b9a995',.88)
    .tri(point(left,north),point(mid,north),point(right,north))
    .tri(point(right,south),point(mid,south),point(left,south));
  const metal = '#7c655e', light = '#dbdcd0';
  const rows = [north,1.22,5.02,8.82,12.62,16.42,south];
  const cuts = [north,...rows.slice(1,-1).flatMap(v => [v-.51,v+.51]),south];
  const bands = [left,mid-2.95,mid-.17,mid,mid+.17,mid+2.95,right];
  // Subdivide the roof so the panels and ridge cap share their edges.
  for (let i = 1; i < cuts.length; i++) for (let j = 1; j < bands.length; j++) {
    const a = cuts[i-1], b = cuts[i], u = bands[j-1], w = bands[j];
    const pale = j === 3 || j === 4 || i%2 === 0 && (j === 2 || j === 5);
    g.set(pale ? light : metal,.81).quad(point(u,a),point(u,b),point(w,b),point(w,a));
  }
  g.pop();
  return true;
}
