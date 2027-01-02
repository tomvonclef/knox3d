// The curved roof between World’s Fair Park Drive and the rail yard.
// Local coordinates run northeast along the long street edge, then
// southeast across the arch. See references/roof-layouts/campus.md.
import { inside } from './campusPlan.js';

const matches = p => p[4] === 413 && p[0][0][0] === -4089 && p[0][0][1] === -4279;
const angle = 35*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+405.1)*c-(z+411.6)*s, (x+405.1)*s+(z+411.6)*c];
const wall = 39.25, lip = .53, parapet = 41.12;
const lerp = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t);
const distance = ([a,b],[p,q]) => {
  const dx = p-a, dz = q-b, l = Math.hypot(dx,dz);
  return (x,z) => ((z-b)*dx-(x-a)*dz)/l;
};

function profile(part) {
  const ring = part[0][0];
  const [nw,ne,se,sw] = [0,2,4,6].map(i => local(ring[i]/10,ring[i+1]/10));
  const west = distance(sw,nw), east = distance(ne,se);
  function arch(x,z) {
    const y = 40.724 - .00601*x - .25848*z - .0000554*x*x - .0013165*x*z - .02124*z*z;
    // Both ends roll down more sharply than the main span.
    const w = z+8.5, e = z+14;
    const a = 39.63 + .049*w - .001*w*w + west(x,z)*(.508-.042*w-.00063*w*w);
    const b = 39.69 + .007*e + east(x,z)*(.727-.044*e);
    return Math.max(39.43, Math.min(y,a,b));
  }
  return {nw,ne,se,sw,east,arch};
}

// The older enclosure slopes towards the street. Heights for the
// smaller rows in the two later aerials are approximate.
const cover = z => 42.159-.133*(z+11.35);
const banks = [
  [26.48,30.78,-16.12,-11.35,cover],
  [19.45,26.2,-14.14,-13.55,()=>40.97],
  [19.45,26.2,-12.87,-12.25,()=>41.22],
];
for (let i=0; i<10; i++) {
  const x = 19.28 + 1.35*i;
  banks.push([x,x+.94,-5.74,-4.79,()=>42.04]);
  if (i<3 || i>=8) {
    banks.push([x,x+.94,-11.02,-9.96,()=>41.82]);
    banks.push([x,x+.94,-9.3,-8.24,()=>42.01]);
  }
}

export function fairBendRoof(part,g) {
  if (!matches(part)) return;
  const {nw,ne,se,sw,east,arch} = profile(part);
  g.push(-405.1,0,-411.6,0,angle);
  const point = ([x,z],h) => [x,h,z];
  const edge = (a,b,h=wall) => {
    g.set('#c9b699',.89).quad([a[0],h,a[2]],a,b,[b[0],h,b[2]]);
  };
  // Interpolate from one existing end wall to the other. Increase
  // sampling at the two hips, where the curvature changes quickly.
  const cuts = [0,.02,.04,.06,.08,.1,.13,.25,.5,.75,.87,.9,.92,.94,.96,.98,1];
  let last;
  for (let j=0; j<=20; j++) {
    const a = lerp(nw,sw,j/20), b = lerp(ne,se,j/20);
    const insideLip = lerp(b,a,lip/east(...a));
    const row = cuts.map(t => {
      const p = lerp(a,insideLip,t);
      return point(p,arch(...p));
    });
    const cap = point(insideLip,parapet), end = point(b,parapet);
    if (j===0 || j===20) {
      for (let i=1; i<row.length; i++) j ? edge(row[i],row[i-1]) : edge(row[i-1],row[i]);
      j ? edge(end,cap) : edge(cap,end);
    }
    if (last) {
      const [prev,p,q] = last;
      g.set('#ebefea',.86);
      for (let i=1; i<row.length; i++) g.quad(prev[i-1],row[i-1],row[i],prev[i]);
      edge(row[0],prev[0]);
      edge(q,end);
      g.set('#ddd7c7',.87).quad(p,cap,end,q);
      g.quad(row.at(-1),cap,p,prev.at(-1));
    }
    last = [row,cap,end];
  }
  for (const [x,u,z,v,y] of banks) {
    const corners = [[x,y(z),z],[u,y(z),z],[u,y(v),v],[x,y(v),v]];
    g.set('#dad9cf',.78).quad(...corners.slice().reverse());
    for (let i=0; i<4; i++) {
      const a = corners[i], b = corners[(i+1)%4];
      g.set('#979590',.73).quad([a[0],39.48,a[2]],a,b,[b[0],39.48,b[2]]);
    }
  }
  g.pop();
  return {lid:1,bare:1,y1:wall};
}

export function fairBendLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  const {arch,east} = profile(part);
  for (let x=-409; x<=-357; x+=2) for (let z=-455; z<=-411; z+=2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (!inside(part[0][0],x,z)) {
      // Cells just outside the wall retained the old skirt elevation.
      if (Math.abs(W.surf[k]-40.44)<.01) W.surf[k] = W.groundAt(x,z);
      continue;
    }
    const [u,v] = local(x,z);
    const plant = banks.find(([a,b,p,q]) => u>a && u<b && v>p && v<q);
    W.surf[k] = plant ? plant[4](v) : east(u,v)<lip ? parapet : arch(u,v);
  }
}
