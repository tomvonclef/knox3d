// Grand Avenue east of 13th. Survey and aerial checks in references/roof-layouts/campus.md.
import { inside } from './campusPlan.js';

const angle = .528, c = Math.cos(angle), s = Math.sin(angle);
const x0 = -761.45, z0 = -147.15;
const local = (x,z) => [(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c];
const ring = [-7788,-1464,-7523,-1619,-7441,-1479,-7706,-1324];
// Use the same projection of the rounded corners and 42 cm roof
// extension as the ordinary gable in city.js.
const corners = [0,2,4,6].map(i => local(ring[i]/10,ring[i+1]/10));
const half = i => Math.max(...corners.map(p => Math.abs(p[i])));
const length = half(0)+.42, depth = half(1)+.42;
const pitch = 2.7/half(1), ridge = 35.5, peak = 34.85;
const center = 2.64, front = -8.48, run = 2.64;
const edge = ridge+pitch*front;

// The baked raster includes a fringe of cells just outside the wall.
// No other building touches this area between the two parking aprons.
const baked = (u,v) => Math.abs(u)<18.4 && Math.abs(v)<10.6;

export function grandGableLevels(W) {
  const part = W.city.parts.find(([[p], , , , seed]) => seed === 902 && p[0] === -7804 && p[1] === -1477);
  if (!part) return;
  part[0][0] = ring.slice();
  part[2] = 328;
  part[6] = 27;
  part[7][1] = 180-angle*180/Math.PI;
  for (let x = -783; x <= -741; x += 2) for (let z = -165; z <= -129; z += 2) {
    const [u,v] = local(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    const gable = ridge - pitch*Math.abs(v);
    const dormer = peak - (peak-edge)*Math.abs(u-center)/run;
    if (Math.abs(u) <= length && Math.abs(v) <= depth)
      W.surf[k] = v >= front && v < 0 ? Math.max(gable,dormer) : gable;
    else if (baked(u,v) && W.surf[k] >= 32.6 && W.surf[k] <= 35.55) W.surf[k] = W.groundAt(x,z);
  }
  for (let x = -782; x <= -742; x += 4) for (let z = -166; z <= -130; z += 4) {
    const k = W.cell(x,z), [u,v] = local(x,z);
    if (inside(ring,x,z)) W.cost0[k] = 0;
    else if (baked(u,v) && !W.cost0[k]) {
      // Paving at both ends, grass by the street, bank behind.
      W.cost0[k] = Math.abs(u)>15.4 ? 13 : v<0 ? 17 : 22;
      W.navH[k] = W.groundAt(x,z);
    }
  }
}

export function grandDormer(part,g) {
  if (part[4] !== 902 || !ring.every((p,i) => p === part[0][0][i])) return;
  const a = [center-run,edge,front], b = [center+run,edge,front];
  const p = [center,peak,front], q = [center,peak,(peak-ridge)/pitch];
  g.push(x0,0,z0,0,angle);
  g.set('#a86851',.84,0,0,15).tri(a,p,b);
  g.set('#777e83',.85).tri(a,q,p).tri(p,q,b);
  g.pop();
}
