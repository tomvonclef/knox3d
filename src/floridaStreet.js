// The 2025 turning circle beside Yardley Flats is painted on the road.
// The 2016 elevations predate it. See references/old-city/regas-and-north.md.
import outline from './floridaPavement.json' with { type: 'json' };
import { inside } from './ballparkPlan.js';

const x = 773.04, z = -993.9, radius = 7.12;

// Include the full turning lane across the overlap with the mapped street.
export const onFlorida = (a,b) => a>748 && a<788 && b> -1018 && b< -976 &&
  (Math.hypot(a-x,b-z)<=12.1 || inside(outline,a,b));

export function floridaPaint(bar,vert,groundAt) {
  // Use common radial edges so that the ring closes without gaps.
  for (let i=0; i<80; i++) {
    for (const j of [0,1,3,0,3,2]) {
      const a = (i + (j>>1))*Math.PI/40, edge = j%2 ? .1 : -.1;
      const X = x+(radius+edge)*Math.cos(a), Z = z-(radius+edge)*Math.sin(a);
      vert(X,groundAt(X,Z)+.055,Z,[edge,0,.1,-5],[0,0,0,0]);
    }
  }

  // Six parallel bars. Inset their ends to keep the corners inside the ring.
  const c = Math.cos(.094), s = Math.sin(.094);
  for (let i=0; i<6; i++) {
    const v = -4.86+2.19*i;
    const u = Math.sqrt((radius-.11)**2-(Math.abs(v)+.23)**2);
    const a = x-s*v, b = z+c*v;
    bar(a-c*u,b-s*u,a+c*u,b+s*u,.46,null,5);
  }
  bar(748.5,-1012.1,756.4,-1005.1,.2,null,5);
  bar(756.4,-1005.1,766.84,-997.63,.2,null,5);
}
