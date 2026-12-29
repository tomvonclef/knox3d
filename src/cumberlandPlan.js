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
export const entranceBack = 12.4;
export const entrance = [-10.5,1.8,20.6,39.45,46.6];

// The side roofs stop short of the masonry and turn in behind the
// two long transverse ridges. Locations are measured from the 2025 image.
export const sideEdges = [-26.15,25.55], valley = 5.35;
export const plenum = [-10.5,-1.1,-7.45,3.9,51.3];
export const platform = [-5.8,52.37,-1.91,8.25,.17,1.36];
export const fanRows = [-4.74,.92], fanColumns = [-7.46,-3.94];
export const ventRuns = [
  [-18.42,.51,[-6.78,-5.54,-4.21,-2.85]],
  [2.84,.75,[-6.61,-4.38,-1.82,.93,3.61]],
];
export const cabinets = [
  [-17.55,-12.65,-7.38,-1.35,52.65],
  [-15.6,-12.65,-10.25,-7.38,52.1],
  [1.78,8.64,-10.28,-7.54,52.7],
  [6.32,8.64,-7.54,4.36,52.7],
  [3.82,6.32,-6.9,1.48,52.12],
];
export const frontDecks = [
  [-21.03,-10.95,16.1,33.74,46.05],
  [2.28,26.5,16.55,33.74,46.05],
  [6.2,26.5,10.96,15.05,46.35],
];

export function roofHeight(site,u,v) {
  const covers = ([l,r,a,b], margin=0) =>
    u >= l-margin && u <= r+margin && v >= a-margin && v <= b+margin;
  if (site === hoskins) return terraces.find(rect => covers(rect))?.[4] ?? libraryBase;
  // The rim and runs of exhaust stacks are several metres above the
  // floor. A cell centred on one should not fall through to the yard.
  if (covers(well)) {
    const [l,r,a,b] = well;
    if (Math.min(u-l,r-u,v-a,b-v) <= .13) return crest[4]+.22;
    for (const [x,radius,stations] of ventRuns) {
      if (Math.abs(x-u) > radius*1.075) continue;
      if (stations.some(z => Math.hypot(x-u,z-v) <= radius*1.08)) return 53.65;
      if (v >= stations[0]-radius && v <= stations.at(-1)+radius) return 51.7;
    }
    const [x,y,z,width,h,depth] = platform;
    if (Math.abs(u-x) <= width/2 && Math.abs(v-z) <= depth/2) return y+h/2;
    if (covers(plenum,.05)) {
      const onBank = fanRows.some(z => Math.abs(v-z)<2.12) && fanColumns.some(x => Math.abs(u-x)<1.74);
      return onBank ? 53 : plenum[4];
    }
    return cabinets.find(rect => covers(rect))?.[4] ?? well[4];
  }
  if (covers(eaves,.08)) {
    const [,,a,b,h] = eaves, [L,R,A,B,H] = crest, [l,r] = sideEdges;
    if (!covers(eaves)) return h;
    if (v < A) return h+(H-h)*(v-a)/(A-a);
    if (v > B) return h+(H-h)*(b-v)/(b-B);
    const side = Math.min(1,(u-l)/(L-l),(r-u)/(r-R));
    const end = 1-Math.min(v-A,B-v)/valley;
    return h+(H-h)*Math.max(0,side,end);
  }
  const [l,r,a,b,h] = entrance;
  if (v >= a && v <= b && u >= l-.12 && u <= r+.12 && !covers(entrance)) return h;
  if (u >= l && u <= r && v >= entranceBack && v <= b) {
    const rise = Math.min(1-Math.abs(2*u-l-r)/(r-l),(v-entranceBack)/(a-entranceBack));
    return h+3.2*rise;
  }
  return frontDecks.find(rect => covers(rect))?.[4] ?? labBase;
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
