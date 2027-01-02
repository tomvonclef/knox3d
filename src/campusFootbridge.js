// The west campus footbridge over Cumberland, measured in the 2016
// point cloud. See references/university/cumberland-and-west.md. Stations run south from
// the crown, with positive offsets toward the east rail.
import { sampleDeck } from './decks.js';

const s = .3772, c = Math.sqrt(1 - s*s), half = 1.5, rail = 1.35;
export const campusPoint = (u, v = 0) => [-973.12 + s*u + c*v, 599.84 + c*u - s*v];
const profile = [
  [-22,38.47], [-20,38.46], [-17,38.86], [-15,39.16], [-11,39.59],
  [-9,39.79], [-7,39.93], [-5,40.02], [-3,40.07], [5,40.07],
  [7,40.04], [9,39.97], [11,39.85], [13,39.67], [15,39.45],
  [17,39.24], [19,38.95], [21,38.61], [23,38.25], [25,37.83],
  [26,37.64], [28,37.48], [29,37.4]
];
const point = (i, v = 0, h = 0) => {
  const [u, y] = profile[i], [x, z] = campusPoint(u, v);
  return [x, y + h, z];
};
const name = 'West campus footbridge';
export const campusFootbridge = d => d[3] === name;

export function campusFootbridgeLevels(W) {
  const row = W.city.decks.find(([p, w]) => w === 52 && p[0] === -9801 && p[1] === 5804);
  if (!row) return;
  // Remove the old six-meter strip before sampling the narrower deck.
  // Leave the navigation grid on Cumberland below the bridge.
  const old = row[0];
  for (let z = 577; z <= 631; z += 2) for (let x = -985; x <= -957; x += 2) {
    const k = ((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1);
    for (let j = 0; j + 5 < old.length; j += 3) {
      const a = old[j]/10, b = old[j+1]/10, dx = old[j+3]/10-a, dz = old[j+4]/10-b;
      const t = Math.min(1, Math.max(0, ((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      if (Math.hypot(x-a-t*dx, z-b-t*dz) > 4) continue;
      const y = (old[j+2]*(1-t)+old[j+5]*t)/10;
      if (Math.abs(W.surf[k]-y) < .6) W.surf[k] = W.groundAt(x, z);
      break;
    }
  }
  const P = profile.map((_, i) => point(i));
  row[0] = P.flatMap(([x, y, z]) => [x, z, y].map(v => Math.round(v*10)));
  row[1] = 27;
  row[3] = name;
  sampleDeck({ P, side: P.map(() => [c,-s]), lo: P.map(() => -half), hi: P.map(() => half) },
    0, (k, y) => { W.surf[k] = Math.max(W.groundAt(k%1024*2-1023, (k>>10)*2-1023), y); });
}

export function campusFootbridgeWalk() {
  const decks = [], fences = [];
  for (let i = 1; i < profile.length; i++) {
    decks.push([...point(i-1), ...point(i), 2*rail]);
    for (const v of [-rail, rail]) {
      const [x,y,z] = point(i-1, v), [a,b,d] = point(i, v);
      fences.push([x,z,a,d,Math.min(y,b),1.05+Math.abs(b-y)]);
    }
  }
  return [decks, fences];
}

export function drawCampusFootbridge(g) {
  const low = (i, v) => point(i, v, -.52 - .07*Math.max(0, Math.abs(profile[i][0])-8));
  for (let i = 1; i < profile.length; i++) {
    const j = i-1;
    g.set('#ccb79c', .9, 0, 0, 5).quad(point(j,-half), point(i,-half), point(i,half), point(j,half));
    g.set('#958572', .88).quad(low(j,-half), low(j,half), low(i,half), low(i,-half));
    for (const v of [-half, half]) {
      const [a,b] = v > 0 ? [i,j] : [j,i];
      g.set('#b59977', .88).quad(point(a,v), low(a,v), low(b,v), point(b,v));
    }
    const count = Math.ceil((profile[i][0] - profile[j][0])/1.8);
    for (const v of [-rail, rail]) {
      g.set('#816c56', .67, .18);
      for (const h of [.12, .58, 1.02]) g.bar(point(j,v,h), point(i,v,h), .07, 6);
      const a = point(j,v), b = point(i,v);
      for (let k = 0; k < count || (k === count && i === profile.length-1); k++) {
        const [x,y,z] = a.map((p,m) => p+(b[m]-p)*k/count);
        g.bar([x,y,z], [x,y+1.04,z], .08, 6);
      }
    }
  }
}
