// Gay Street at Hill and the short approach to the north abutment.
// No new traffic link across the bridge. See references/riverfront/bridges.md.
import outline from './hillApproach.json' with { type: 'json' };
import { inside } from './campusPlan.js';

const [apron, island] = outline.map(p => p.flat().map(x => Math.round(x*10)));
export const onHillApproach = (x,z) => x > 411 && x < 449 && z > 196 && z < 241 &&
  inside(apron,x,z) && !inside(island,x,z);

export function hillGrade(W) {
  // Restore only road-side samples where the terrain follows the drop
  // below the retaining wall. The last row meets the flat 27.8 m deck.
  for (const [x,z,y] of [[424,228,28],[428,236,27.88],[428,240,27.8],[440,240,27.8]]) {
    W.ground[(z+1024)/4*513+(x+1024)/4] = y;
  }
  for (let x=421; x<=443; x+=2) for (let z=225; z<=243; z+=2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    W.surf[k] = Math.max(W.surf[k], W.groundAt(x,z));
  }
  for (let x=422; x<=442; x+=4) for (let z=226; z<=238; z+=4) {
    if (onHillApproach(x,z) && z < 236) W.navH[W.cell(x,z)] = W.groundAt(x,z);
  }
}

export function hillCrosswalks(bar) {
  // First and last stripe centers. The eastern walk stops at the island,
  // then bends to cross the slip lane. Keep the posts on the mapped arms.
  const walk = (x,z,u,v,dx,dz,n) => {
    for (let i=0; i<n; i++) {
      const a=x+(u-x)*i/(n-1), b=z+(v-z)*i/(n-1);
      bar(a-dx,b-dz,a+dx,b+dz,.31,null);
    }
  };
  walk(414.69,202.96,426.94,199.02,.59,1.35,22);
  walk(412.8,204.1,419.02,216.02,1.33,-.6,23);
  walk(421.33,219.09,431.41,216.36,.54,1.33,18);
  walk(429.36,199.75,434.65,208.92,1.38,-.48,18);
  walk(436.64,215.69,438.43,217.34,.7,-1.22,5);
  bar(411.5,196.7,416.9,194,.55,null);
  bar(433,198.6,436,204.6,.55,null);
  bar(427,222.2,432.72,219.58,.55,null);
  bar(430.08,221.46,434.8,235,.16,null);
}
