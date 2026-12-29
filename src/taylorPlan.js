import { inside } from './campusPlan.js';

// Taylor Law Center. Local u runs along the low east wing, v along
// the high gable. Elevations in metres above the river.
export const taylor = [-835,475,.394];
const [cx,cz,a] = taylor, c = Math.cos(a), s = Math.sin(a);

export function taylorPart([rings,,top,,seed]) {
  if (seed !== 199) return;
  const x = rings[0][0];
  if (top === 440 && x === -8224) return 'base';
  if (top === 480 && [-8620,-8365,-8567].includes(x)) return 'upper';
}

// Keep the surveyed wall jogs, including the two notches against the
// rotunda. The short link to the east crosses between vertices 75 and 25.
export function taylorOutline(parts) {
  const ring = parts.find(p => taylorPart(p) === 'base')?.[0][0];
  if (!ring) return;
  const outline = [];
  for (let i=0; i<ring.length; i+=2) {
    const x = ring[i]/10-cx, z = ring[i+1]/10-cz;
    outline.push([x*c-z*s, x*s+z*c]);
  }
  return outline;
}

// Cross sections from eave to ridge to eave. Only the middle runs across v.
export const west = [[-25.3,47.35],[-20.7,51.1],[-16.2,47.2]];
export const nearEnd = [[12.2,40],[18.9,44.75],[24.9,40.15]];
export const farEnd = [[46.8,40.15],[53,44.4],[58.4,40]];
export const middle = [[6.6,40.92],[12.4,44.4],[18.6,40.15]];
export const entry = [[33.6,40.15],[36.2,42.05],[38.8,40.15]];
export const banks = [-2.8,0,2.8];
export const setback = -33.5;

function pitch(t, section) {
  const [[l,a],[m,b],[r,c]] = section;
  if (t < l || t > r) return 0;
  return t < m ? a+(b-a)*(t-l)/(m-l) : b+(c-b)*(t-m)/(r-m);
}

// The two-metre grid follows the major slopes. Omit the individual
// skylights and coping. Resolve the valleys by taking the higher slope.
function height(u,v,upper) {
  const well = Math.hypot(u+14,v+29.75);
  if (well >= 5.67 && well < 6.18) return 49.15;
  if (Math.abs(v+29.75) < 3.25)
    for (const offset of banks) if (Math.abs(u+14-offset) < 1.18) return offset ? 48 : 49;
  if (v < setback && well < 5.67) return 43.6;
  if (v < setback && u > -19.8 && u < -8.9) {
    if (u > -17.1 && u < -11 && v >= -37.55 && v < -35.63) return 45.93;
    return 39.3;
  }
  const r = Math.hypot(u,v-13.5);
  if (r < 4.25) return Math.max(47.37,49.1-.6*r);
  if (r < 8.4) return 45.5;
  if (upper) {
    if (v >= -20.5 && v <= 35.9) {
      if (u >= -29.5 && u < -25.3 && v <= 19.7) return 47.35;
      return Math.max(43.6,pitch(u,west));
    }
    return 43.6;
  }
  if (Math.abs(u-25.5) < 1.59 && Math.abs(v-4) < 2.49) return 44.75;
  if (u < 12.2) return 39.8;
  const across = u >= 18.9 && u <= 53 ? pitch(v,middle) : 0;
  const service = u > 23 && u < 48 && v < 6.6 ? 40.92 : 39.8;
  return Math.max(across,service,pitch(u,nearEnd),pitch(u,farEnd),v >= 16 ? pitch(u,entry) : 0);
}

export function taylorLevels(W) {
  const ring = W.city.parts.find(p => taylorPart(p) === 'base')?.[0][0];
  if (!ring) return;
  const upper = ring.slice(2*25);
  for (let z=cz-50; z<=cz+50; z+=2) {
    for (let x=cx-50; x<=cx+64; x+=2) {
      if (!inside(ring,x,z)) continue;
      const u = (x-cx)*c-(z-cz)*s, v = (x-cx)*s+(z-cz)*c;
      W.surf[((z+1024)>>1)*1024+((x+1024)>>1)] = height(u,v,inside(upper,x,z));
    }
  }
}
