// The three parallel ridges north of the Mimosa bend. u follows the
// ridges toward the east, v runs downhill. See references/riverfront/south-hills.md.
import { inside } from './campusPlan.js';

const angle = 20.65*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [732.6+c*u+s*v,847.1-s*u+c*v];
const local = (x,z) => [c*(x-732.6)-s*(z-847.1),s*(x-732.6)+c*(z-847.1)];
const left = -9.55, right = 9.8, end = -1.9, back = -13.55, notch = -9.35, front = 7.85;
const corners = [[left,back],[end,back],[end,notch],[right,notch],[right,front],[left,front]];
const ring = corners.flatMap(p => world(...p).map(x => Math.round(10*x)));
const old = [7193,8410,7389,8339,7459,8532,7263,8603];
const matches = ([[p], , , ,seed]) => seed === 691 &&
  [ring,old].some(r => r.length === p.length && r.every((x,i) => p[i] === x));

// [back, front, height at back and front, east end, metal color].
// The reddish rear bay is visible in both aerials. Its height is estimated.
const panels = [
  [back,-11.45,42.82,43.33,end,'#a8776a'],
  [-11.45,notch,43.33,42.82,end,'#c0a596'],
  [notch,-6.02,42.99,43.84,right,'#c5b29b'],
  [-6.02,-3.15,43.84,42.89,right,'#ede1c8'],
  [-3.15,-1.33,43.92,44.40,right,'#d2bfaa'],
  [-1.33,.18,44.40,43.94,right,'#ecdec3'],
  [.18,3.64,44.15,45.12,right,'#dbd3c3'],
  [3.64,front,45.12,43.80,right,'#f0e6d1']
];
const level = ([a,b,h,k],u,v) => h+(v-a)*(k-h)/(b-a)+.004*u;

export function mimosaRoofLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[0] = [ring.slice()];
  part[2] = 438;
  part[6] = 13;
  part[7] = [1,159,0,...part[5]];
  for (let z = 829; z <= 863; z += 2) for (let x = 715; x <= 749; x += 2) {
    const [u,v] = local(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    const panel = panels.find(([a,b,,,r]) => u >= left && u <= r && v >= a && v <= b);
    if (panel) W.surf[k] = level(panel,u,v);
    else if (Math.abs(W.surf[k]-43.87) < .01) W.surf[k] = W.groundAt(x,z);
  }
  // Leave the former south wall open to the verge. Block the new rear bay.
  for (let z = 830; z <= 862; z += 4) for (let x = 718; x <= 750; x += 4) {
    const [u,v] = local(x,z), k = W.cell(x,z);
    if (u >= left-.55 && u <= right+.55 && v >= back-.55 && v <= front+.55 &&
        (u <= end+.55 || v >= notch-.55)) W.cost0[k] = 0;
    else if (!W.cost0[k] && inside(old,x,z)) {
      W.cost0[k] = 13;
      W.navH[k] = W.groundAt(x,z);
    }
  }
}

export function mimosaRoof(part,g,walls,facade) {
  if (!matches(part)) return false;
  const foot = part[1]/10-1.5, base = 42.65;
  g.push(732.6,0,847.1,0,angle);
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    facade(world(...a),world(...b),foot,base);
    g.recordWall(walls,...a,...b,foot,base);
  }
  const side = (a,b,low) => {
    const under = ([u,,v]) => [u,low === undefined ? base : low+.004*u,v];
    g.set('#cbb99f',.88).quad(under(a),a,b,under(b));
  };
  for (const [i,p] of panels.entries()) {
    const [a,b,,,r,color] = p, point = (u,v) => [u,level(p,u,v),v];
    const A = point(left,a), B = point(left,b), C = point(r,b), D = point(r,a);
    // Carry the color seam across both slopes. A vertex on just one
    // side of a ridge can leave a hairline gap after float conversion.
    const seam = a === notch || b === -3.15 ? 3.65 : a === -3.15 || b === .18 ? -2.1 : r;
    g.set(color,.8,.12,0,19).quad(A,B,point(seam,b),point(seam,a));
    if (seam < r) g.set('#f1ebdb',.8,.12,0,19).quad(point(seam,a),point(seam,b),C,D);
    side(B,A);
    side(D,C);
    if (!i) side(A,D);
    // A single upright face closes each step between adjacent gables.
    const prior = panels[i-1];
    if (prior && p[2] > prior[3]) side(A,point(prior[4],a),prior[3]);
    if (a === notch) side(point(end,a),D);
    if (b === front) side(C,B);
  }
  g.pop();
  return true;
}
