import { inside } from './campusPlan.js';

// Local metres along Cumberland and away from it. See references/university.md.
export const hoskins = [-687,413,.417], mossman = [-616,378,.4];
export const libraryBase = 42.9, labBase = 45.2;

export function cumberlandPart([rings,,top,,seed]) {
  const x = rings[0][0];
  if (seed === 484) {
    if (x === -7296 && top === 427) return libraryBase;
    if ([-7170,-6680,-7010,-6716].includes(x)) return 'skip';
  }
  if (seed === 280 && x === -6211 && top === 539) return labBase;
}

// Exposed terraces [left, right, north, south, height]. The returns
// beside the library tower are several metres below the long east wing.
export const terraces = [
  [-37.45,-3.25,-17.7,-10,47],
  [-37.45,-17.6,-10,4.6,47],
  [-37.45,-3.25,4.6,11.2,47],
  [-17.6,2.5,-10,4.6,51.28],
  [2.5,20.4,-8.65,-1.5,45.93],
  [20.4,26,-13.55,-8,44.8],
  [20.4,26,-8,-2,49.45],
  [20.4,26,-2,18.25,44.8],
  [26,37.3,-16.95,23.4,47.35],
  [9,13.4,3,11.3,47.82],
  [13.4,20.4,3,11.3,44.85],
  [19.35,20.4,11.3,18.25,44.85],
  [9.6,19.35,11.3,22.25,54],
];

// Mossman postdates the laser survey. Preserve the mapped high roof
// level and estimate the lower terraces, pitches and equipment well.
export const eaves = [-28.25,27,-34.85,10.55,49.6];
export const crest = [-20.45,20.55,-27.25,5.25,53.9];
export const well = [-19.5,10.6,-10.8,5.25,47.1];
export const entrance = [-10.5,1.8,20.6,39.45,46.6];

export function roofHeight(site,u,v) {
  const covers = ([l,r,a,b]) => u >= l && u <= r && v >= a && v <= b;
  if (site === hoskins) return terraces.find(covers)?.[4] ?? libraryBase;
  if (covers(well)) return well[4];
  if (covers(eaves)) {
    const [l,r,a,b,h] = eaves, [L,R,A,B,H] = crest;
    return h+(H-h)*Math.min(1,(u-l)/(L-l),(r-u)/(r-R),(v-a)/(A-a),(b-v)/(b-B));
  }
  if (covers(entrance)) {
    const [l,r,,,h] = entrance;
    return h+3.2*(1-Math.abs(2*u-l-r)/(r-l));
  }
  return labBase;
}

export function cumberlandLevels(W) {
  for (const site of [hoskins,mossman]) {
    const base = site === hoskins ? libraryBase : labBase;
    const ring = W.city.parts.find(p => cumberlandPart(p) === base)?.[0][0];
    if (!ring) continue;
    const [cx,cz,a] = site, c = Math.cos(a), s = Math.sin(a);
    for (let z=(cz|1)-50; z<=cz+50; z+=2) {
      for (let x=(cx|1)-50; x<=cx+50; x+=2) {
        if (!inside(ring,x,z)) continue;
        const u = (x-cx)*c-(z-cz)*s, v = (x-cx)*s+(z-cz)*c;
        W.surf[((z+1024)>>1)*1024+((x+1024)>>1)] = roofHeight(site,u,v);
      }
    }
  }
}
