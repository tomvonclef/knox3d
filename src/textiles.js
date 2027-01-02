// Textiles and Non-Wovens Development Center, east of 14th Street.
// The west ridge joins four raised gables. See references/university/cumberland-and-west.md.
import { inside } from './campusPlan.js';

const matches = ([[p], , , , seed]) => seed === 739 && p.length === 8 && p[0] === -6873 && p[1] === 3130;
const angle = Math.atan2(13.8,31.8), c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+687.3)*c-(z-313)*s, (x+687.3)*s+(z-313)*c];
const deck = (u,v) => 44.86-.0101*u+.0006*v;
const wall = 44.4, ridge = 3.74, peak = 47.69, half = 2.77, eave = peak-half;
const tower = 3.84, cross = 23.32, radius = 3.44, inner = 2.69;
const high = 48.8, rim = .54, base = high-inner;
const cap = .065, north = .36, joint = cross-radius, metal = '#619e96', trim = '#95b9a9';

// Center, span and top of each housing in the survey frame. The long
// central cabinet has dark panels running down the middle of its lid.
const panels = [-3.2,-1.6,0,1.6,3.2];
const units = [
  [23.8,13.65,8.7,2.62,46.06], [9.09,10.58,2.36,1.43,45.88],
  [12.64,8.93,2.12,1.43,45.81], [15.22,2.95,1.77,1.19,45.91],
  [8.95,20.98,1.78,1.27,45.82], [19.07,9.85,1.46,1.2,46.51],
  [24.98,4.72,1.97,1.79,45.81], [31.56,4.31,1.84,1.85,45.9],
  [31.58,7.72,1.69,2.22,46.09], [17.56,15.73,1.48,1.96,45.86],
  [24.8,23.61,1.86,2.14,46.43], [26.97,23.61,1.86,2.14,46.42],
  [29.99,21.45,1.94,1.88,46.32], [32.31,23.55,1.3,1.18,46.5]
];

function greenRoofs(g) {
  const left = ridge-half, right = ridge+half;
  g.set('#9a907e').box(ridge,(eave+wall)/2,(north+joint)/2,2*half,eave-wall,joint-north);
  g.set('#b4a793').tri([left,eave,north],[ridge,peak,north],[right,eave,north]);
  const a = [ridge,peak,north], b = [ridge,peak,joint];
  g.set(metal,.67,.15)
    .quad([left,eave,north],[left,eave,joint],b,a)
    .quad(a,b,[right,eave,joint],[right,eave,north]);
  g.set(trim,.73,.15).bar(a,b,cap);

  // Four 1:1 gables meet at the center. Each rises another 54 cm at
  // the thick outer rim, ending in a flat shelf at the two corners.
  g.set('#a3907c').box(tower,(base+wall)/2,cross,2*radius,base-wall,2*radius);
  for (let i = 0; i < 4; i++) {
    g.push(tower,0,cross,0,i*Math.PI/2);
    const center = [0,high,0], a = [-inner,base,-inner], m = [0,high,-inner], b = [inner,base,-inner];
    g.set(metal,.67,.15).tri(a,center,m).tri(m,center,b);
    const raised = (x,d) => [x,high+rim-Math.min(Math.abs(x),inner),-d];
    const edge = [-radius,-inner,0,inner,radius].map(x => raised(x,radius));
    const [l,t,r] = [-inner,0,inner].map(x => raised(x,inner));
    g.set(trim).quad(a,m,t,l).quad(m,b,r,t);
    g.set(metal,.67,.15).tri(l,edge[1],edge[0]).quad(l,t,edge[2],edge[1])
      .quad(t,r,edge[3],edge[2]).tri(r,edge[4],edge[3]);
    for (let j = 0; j < 4; j++) {
      const p = edge[j], q = edge[j+1];
      g.set('#b7aa93').quad([p[0],base,-radius],p,q,[q[0],base,-radius]);
    }
    g.pop();
  }
}

export function textilesRoof(part,g) {
  if (!matches(part)) return;
  const [[p]] = part, edge = [];
  g.push(-687.3,0,313,0,angle);
  for (let i = 0; i < p.length; i += 2) {
    const [u,v] = local(p[i]/10,p[i+1]/10);
    edge.push([u,deck(u,v),v]);
  }
  g.set('#bab9b4',.93).quad(edge[0],edge[3],edge[2],edge[1]);
  for (let i = 0; i < 4; i++) {
    const a = edge[i], b = edge[(i+1)%4];
    g.set('#938979').quad([a[0],wall,a[2]],a,b,[b[0],wall,b[2]]);
  }
  greenRoofs(g);
  for (const [u,v,w,d,y] of units) g.roofUnit(() => {
    const foot = deck(u+w/2,v-d/2)-.03;
    g.set('#747778',.76,.14).box(u,(y+foot-.12)/2,v,w-.06,y-foot-.12,d-.06);
    g.set('#dedcd3').box(u,y-.06,v,w,.12,d);
    if (w > 8) for (const offset of panels)
      g.set('#505354',.77,.12).box(u+offset,y,v,1.5,.08,1.42);
  });
  g.pop();
  return { lid: 1, bare: 1, y1: wall };
}

export function textilesLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  for (let x = -689; x <= -643; x += 2) for (let z = 297; z <= 339; z += 2) {
    const [u,v] = local(x,z), a = Math.abs(u-ridge), b = Math.abs(v-cross);
    let h = inside(part[0][0],x,z) ? deck(u,v) : 0;
    if (a <= half && v >= north && v <= joint) h = peak-a + (a < cap ? cap : 0);
    const dx = Math.abs(u-tower), d = Math.max(dx,b);
    if (d <= radius) h = high-Math.min(dx,b,inner) + (d >= inner ? rim : 0);
    for (const [i,j,w,d,y] of units) if (Math.abs(u-i) <= w/2 && Math.abs(v-j) <= d/2) {
      h = y;
      if (w > 8 && Math.abs(v-j) <= .71) for (const offset of panels)
        if (Math.abs(u-i-offset) <= .75) h = y+.04;
    }
    if (h) W.surf[(z+1023)/2*1024+(x+1023)/2] = h;
  }
}
