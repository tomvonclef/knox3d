// Northwest corner of Walnut and Clinch. Keep the mapped ground outline,
// with u along Clinch and v south along Walnut. See references/roof-layouts/downtown.md.
const s = -.414, c = Math.sqrt(1-s*s);
const world = (u,v) => [11.5+c*u-s*v,-97.8+s*u+c*v];
const outline = [[0,0],[10.6,0],[10.6,9.77],[33.6,9.77],[33.6,28.9],[0,28.9]];
const matches = ([[p], , , ,seed]) => seed === 692 && p[0] === 115 && p[1] === -978;
const wall = 39.05, white = '#e1e0d9', gray = '#87847e', dark = '#545960', cap = '#aa9282';

// The middle bay slopes toward Clinch. The corner roof drains the
// opposite way. Each function describes one patch in the measured frame.
const west = (u,v) => 42.01+.002*v;
const gutter = (u,v) => 41.26+.002*v;
const middle = (u,v) => 42.21+.045*Math.abs(v-20)+.063*Math.abs(u-14.7);
const low = (u,v) => 40.11-.03*v;
const corner = (u,v) => 42.92+.043*v;
const rim = y => () => y;
const parapet = rim(44.82);
const patches = [
  [0,.58,0,28.9,rim(42.19),cap],
  [.58,2.5,0,28.9,gutter,white],
  [2.5,3.22,0,28.9,(u,v) => gutter(u,v)+(u-2.5)/.72*(west(u,v)-gutter(u,v)),white],
  [3.22,8.65,0,28.9,west,white],
  [8.65,9.64,0,28.9,(u,v) => west(u,v)+(u-8.65)/.99*(gutter(u,v)-west(u,v)),white],
  [9.64,10.6,0,28.9,gutter,white],
  [10.6,11.55,9.77,28.9,gutter,white],
  [11.55,12.2,9.77,28.9,rim(43.12),cap],
  [12.2,17.15,9.77,28.9,middle,white],
  [17.15,17.6,9.77,28.9,rim(43.12),cap],
  [17.6,17.88,9.77,28.9,rim(40.15),cap],
  [17.88,23.12,9.77,28.9,low,gray],
  [23.12,23.58,9.77,28.9,parapet,cap],
  [23.58,33.22,9.77,10.18,parapet,cap],
  [23.58,33.22,10.18,28.5,corner,dark],
  [23.58,33.22,28.5,28.9,parapet,cap],
  [33.22,33.6,9.77,28.9,parapet,cap]
];
const patch = (u,v) => patches.find(([a,b,d,e]) => u >= a && u <= b && v >= d && v <= e);
// Distinct housings seen in both the overhead view and the laser data.
// [u, v, width, length, top] in meters.
const plant = [
  [19.28,18.56,1.05,1.18,41.5], [21.25,23.53,1.96,.93,40.34],
  [28.13,15.05,1.34,1.25,44.53], [31.1,16.89,1.69,1.47,44.79],
  [24.82,20.19,.86,1.82,45.81], [28.1,27.25,1.95,1.37,45.07]
];

export function walnutClinchLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[2] = 448;
  for (let x = 11; x <= 55; x += 2) for (let z = -105; z <= -71; z += 2) {
    const u = (x-11.5)*c+(z+97.8)*s, v = (z+97.8)*c-(x-11.5)*s;
    const k = (z+1023)/2*1024+(x+1023)/2, p = patch(u,v);
    if (!p) {
      if (Math.abs(W.surf[k]-41.77) < .01) W.surf[k] = W.groundAt(x,z);
      continue;
    }
    W.surf[k] = p[4](u,v);
    for (const [a,b,w,h,y] of plant) if (Math.abs(u-a) <= w/2 && Math.abs(v-b) <= h/2) W.surf[k] = y;
  }
}

export function walnutClinchRoof(part,g,ring) {
  if (!matches(part)) return;
  outline.forEach((p,i) => ring[i].set(...world(...p)));
  g.push(11.5,0,-97.8,0,-Math.asin(s));
  // Split at every shared edge and pitch change. Give each riser to
  // the higher roof, leaving the existing street-facing walls below.
  const U = [...new Set([...patches.flatMap(p => p.slice(0,2)),14.7])].sort((a,b) => a-b);
  const V = [0,9.77,10.18,20,28.5,28.9];
  const top = (p,f) => [p[0],f(...p),p[1]];
  const side = (p,q,f) => {
    const u = (p[0]+q[0])/2, v = (p[1]+q[1])/2;
    const other = patch(u+.001*(q[1]-p[1]),v-.001*(q[0]-p[0]));
    const lower = other ? other[4] : () => wall;
    if (f(u,v)-lower(u,v) < .001) return;
    g.set(other ? '#947361' : '#8e4b3b',.89,0,0,16)
      .quad(top(p,lower),top(p,f),top(q,f),top(q,lower));
  };
  for (let i = 1; i < U.length; i++) for (let j = 1; j < V.length; j++) {
    const a = U[i-1], b = U[i], d = V[j-1], e = V[j];
    const p = patch((a+b)/2,(d+e)/2);
    if (!p) continue;
    const f = p[4], corners = [[a,d],[b,d],[b,e],[a,e]];
    g.set(p[5],.86).quad(...corners.map(r => top(r,f)).reverse());
    corners.forEach((r,n) => side(r,corners[(n+1)%4],f));
  }
  for (const [u,v,w,h,y] of plant) {
    const base = patch(u,v)[4](u,v)-.065;
    g.set('#b0b4aa',.65,.17).box(u,(base+y)/2,v,w,y-base,h);
  }
  g.pop();
  return { lid: 1, bare: 1, y1: wall };
}
