// Two adjoining roofs at State and Commerce. The survey slopes are in
// the local frame of the white roof. See references/roof-layouts/downtown.md.
import { inside } from './campusPlan.js';

const angle = Math.atan2(.399,.917), c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [c*(x-200.4)-s*(z+528),s*(x-200.4)+c*(z+528)];
const white = { base:62.01, du:0, dv:-.0718, parapet:.5 };
const dark = { base:56.662, du:.02756, dv:-.04453, parapet:.68 };
const height = (r,u,v) => r.base+r.du*u+r.dv*v;
function profile([[p], , h, , seed]) {
  if (seed !== 698) return;
  if (h===604 && p[0]===1999 && p[1]===-5281) return white;
  if (h===554 && p[0]===2180 && p[1]===-4875) return dark;
}

// Local rectangles with a level or sloping top. The short lengths of the
// long divider stop at the taller upstand. No generic condensers here.
white.caps = [[-4.48,-.3,37.65,41.6,v => 61.45-.06*(v-39.6),'#f1eee4']];
const seam = v => 56.5-.032*v;
dark.caps = [
  [-23.65,-23.16,.55,32.91,seam,'#c3c1b6'],
  [-23.65,-23.16,39.21,43.8,seam,'#c3c1b6'],
  [-31.6,-31.12,26.28,43.8,v => 57.46-.061*v,'#b6b6ae'],
  [-34.33,-31,22.11,26.28,() => 57.08,'#555862'],
  [-27.7,-25.37,21.46,24.23,() => 55.12,'#cfbea4'],
  [-23.81,-23.06,32.91,38.04,() => 57.88,'#767578'],
  [-24.36,-23.06,38.04,39.21,() => 57.57,'#e3e0d0'],
  [-23.06,-20.9,33.75,37.05,() => 57.08,'#56585d'],
  [-27.55,-24.14,41.53,43.8,() => 55.79,'#545860']
];

export function commerceLevels(W) {
  const parts = W.city.parts.filter(profile);
  for (const r of [dark,white]) {
    const part = parts.find(p => profile(p)===r);
    if (!part) continue;
    for (let z=-529; z<=-471; z+=2) for (let x=163; x<=219; x+=2) {
      if (!inside(part[0][0],x,z)) continue;
      const [u,v] = local(x,z);
      const cap = r.caps.find(([a,b,l,h]) => u>=a && u<=b && v>=l && v<=h);
      W.surf[(z+1023)/2*1024+(x+1023)/2] = cap ? cap[4](v) : height(r,u,v);
    }
  }
}

export function commerceRoof(part,g,tile) {
  const r = profile(part);
  if (!r) return;
  const top = part[2]/10, offset = (x,z) => height(r,...local(x,z))+r.parapet-top;
  const dx = r.du*c+r.dv*s, dz = r.dv*c-r.du*s;
  const start = tile.p.length, fine = tile.x.p.length, walls = tile.walls?.length || 0;
  // Take the roof skin, parapet and existing cornice profile up the
  // same slope. The facade base, material and plan stay in place.
  function pitch({p,n,w,s},first) {
    for (let i=first;i<p.length;i+=3) {
      if (p[i+1]<top-2) continue;
      const rise = offset(p[i],p[i+2]);
      p[i+1]+=rise;
      // Retain masonry courses and sill heights in metres above the floor.
      const attr = i/3*4;
      if (s[attr] === 1) w[attr+1]+=rise;
      if (!n[i+1]) continue;
      n[i]-=dx*n[i+1];
      n[i+2]-=dz*n[i+1];
      const length=Math.hypot(n[i],n[i+1],n[i+2]);
      for (let j=i;j<i+3;j++) n[j]/=length;
    }
  }
  g.push(200.4,0,-528,0,angle);
  for (const [a,b,l,h,cap,color] of r.caps) {
    const loop = [[a,l],[a,h],[b,h],[b,l]];
    const base = loop.map(([u,v]) => [u,height(r,u,v)-.02,v]);
    const cover = loop.map(([u,v]) => [u,cap(v),v]);
    g.set(color,.87).quad(...cover);
    for (let i=0;i<4;i++) {
      const j = (i+1)%4;
      g.quad(cover[i],base[i],base[j],cover[j]);
    }
  }
  g.pop();
  return {
    bare:1, parapet:r.parapet,
    finish() {
      pitch(tile,start);
      pitch(tile.x,fine);
      for (let k=walls;k<(tile.walls?.length || 0);k++) {
        const w = tile.walls[k];
        w[5]+=Math.min(offset(w[0],w[1]),offset(w[2],w[3]));
      }
    }
  };
}
