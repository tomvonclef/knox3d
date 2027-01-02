// West end of Volunteer Hall's elevated courtyard. See references/university/cumberland-and-west.md.
export const courtFrame = [-847,377,.395];
const [cx,cz,angle] = courtFrame, c = Math.cos(angle), s = Math.sin(angle);
const deck = 46.3, edge = -8.85, coping = 47.18;
// The two narrow returns fit the recesses in the west wing. The east seam
// meets the paving in hallDetail.js, just beyond the slanted garage wall.
const fields = [
  [-68.35,-54,-21,edge],
  [-68.35,-64.7,-24.55,-21],
  [-71.9,-68.35,-10.95,edge],
];

export function volunteerLevels(W) {
  // Only the top surface changes. Leave routing below the deck untouched.
  for (let z=373;z<=399;z+=2) for (let x=-925;x<=-897;x+=2) {
    const u = (x-cx)*c - (z-cz)*s, v = (x-cx)*s + (z-cz)*c;
    if (!fields.some(([l,r,a,b]) => l<=u && u<r && a<=v && v<b)) continue;
    const k = ((z+1024)>>1)*1024 + ((x+1024)>>1);
    if (W.surf[k] < deck) W.surf[k] = deck;
  }
}

export function westCourt(g) {
  // The survey resolves the paving and parapet. Estimate slab depth and
  // finish. The underside spans the passage between the two existing walls.
  const soffit = deck-.48, top = deck+.06;
  const cream = '#dbc1a1', stone = '#b9ab94';
  const panel = (l,r,a,b) => g.quad([l,top,a],[l,top,b],[r,top,b],[r,top,a]);
  for (const [l,r,a,b] of fields) {
    const end = r===-54 ? r+.2 : r;
    g.set(stone).quad([l,soffit,a],[end,soffit,a],[end,soffit,b],[l,soffit,b]);
    // Continue the paired paving fields across the court without layering
    // an extra surface over the joints.
    const cols = r-l>10 ? 2 : 1, rows = b-a>10 ? 2 : 1;
    const w = (r-l)/cols, d = (b-a)/rows;
    for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
      const x = l+i*w, z = a+j*d;
      g.set(cream);
      panel(x,x+w,z,z+.14);
      panel(x,x+w,z+d-.14,z+d);
      panel(x,x+.14,z+.14,z+d-.14);
      panel(x+w-.14,x+w,z+.14,z+d-.14);
      g.set((i+j)%2 ? '#d7a185' : '#dda38c');
      panel(x+.14,x+w-.14,z+.14,z+d-.14);
      if (cols === 2) {
        const cx = x+w/2, cz = z+d/2;
        for (const side of [-1,1]) {
          g.set('#bf8c77').box(cx+side*w/4,top+.004,cz,.037,.013,d-.34);
          g.box(cx,top+.004,cz+side*d/4,w-.35,.013,.036);
          for (const end of [-1,1])
            g.set('#f2d5ad').box(cx+side*(w/2-.35),top+.015,cz+end*(d/2-.35),.48,.04,.48);
        }
      }
    }
  }
  // Face the outside of the parapet down the service lane. Both ends
  // terminate inside the adjoining walls.
  const l = -71.9, r = -54, back = edge-.35, lip = coping-.11;
  g.set(stone).quad([l,soffit,edge],[r,soffit,edge],[r,lip,edge],[l,lip,edge])
    .quad([l,top,back],[l,lip,back],[r,lip,back],[r,top,back])
    .quad([l,soffit,back],[l,soffit,edge],[l,lip,edge],[l,lip,back]);
  g.set('#e3d9c5').box((l+r)/2,lip+.055,edge-.175,r-l,.11,.49);
  // A low circular planting bed is visible here. Keep it below the trees
  // in the adjoining court.
  g.set(stone).cyl(-59.1,46.55,-16.2,1.52,.4,16);
  g.set('#765744').cyl(-59.1,46.76,-16.2,1.36,.06,16);
  g.set('#627541').sph(-59.1,46.83,-16.2,1.27,12,6,.32);
}
