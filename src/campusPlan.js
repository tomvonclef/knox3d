// Local metres. See references/university.md for the two surveys.
export const library = [-875,823,.402], business = [-760,750,.4];

export function campusPart([rings, , top, , seed]) {
  const [x, z] = rings[0];
  if (seed === 541 && x >= -9200 && x <= -8300 && z >= 7700 && z <= 8600)
    return top === 447 ? 44.5 : 'skip';
  if (seed === 598) {
    if (x === -7989 && top === 436) return 43.6;
    if (x === -7493 && top === 536) return 52.2;
    if (x === -7727 && top === 566) return 'skip';
  }
}

// The wide spine interrupts the regular bays. Read each row west to east.
// Zero leaves the existing podium exposed. Only build the difference between
// neighbours, so the stepped elevations have no buried storeys.
export const columns = [-46.1,-37.7,-29.7,-21.3,-12.7,-4.7,4.5,12.7,20.95,29.15,37.4,45.5];
export const rows = [-41,-33.8,-25.8,-17.8,-9.8,.1,8.35,16.55,24.75,32.95,41.1,45.2,48,50.9];
export const levels = [44.5,50.1,54.5,58.8,62.9,67.3,74.16];
export const bays = [
  '00044432100',
  '00555643210',
  '04566654321',
  '35566655432',
  '35666655432',
  '05566655432',
  '04566654321',
  '00555643210',
  '00455432100',
  '00044321000',
  '00033300000',
  '00033000000',
  '00030000000',
];

export const height = (i,j) => levels[bays[j]?.[i] ?? 0];

// Centre, start, end, half width, base, eave, ridge, hip length.
export const ridges = {
  west: [-27.9,-23.25,29.15,4.25,43.6,43.93,46.9,2.1],
  atrium: [-18.4,-14.3,20.8,4.65,43.6,45.1,48.3,0],
  hall: [0,-13.25,29.5,4.95,52.2,55.2,59.48,0],
  north: [3.8,-23.7,.6,3.12,52.2,54.35,56.95,0],
  south: [3.8,6.5,24.25,3.12,52.2,54.35,56.95,0],
};

// The upper storeys set back from the atrium and the perimeter ledge.
// Preserve the full-width gable ends where the two ridges reach the walls.
const outline = [[-11,-22.8],[.68,-22.8],[.68,-23.7],[6.92,-23.7],[6.92,-22.8],
  [28.2,-22.8],[28.2,-1.4],[29.25,-1.4],[29.25,8.5],[28.2,8.5],
  [28.2,23.2],[6.92,23.2],[6.92,24.25],[.68,24.25],[.68,23.2],[-11,23.2],
  [-11,8.5],[-13.15,8.5],[-13.15,-1.4],[-11,-1.4]];
export const upperPlan = outline.map(([u,v]) => {
  const [x,z,a] = business;
  return [x + u*Math.cos(a) + v*Math.sin(a), z - u*Math.sin(a) + v*Math.cos(a)];
});

function pitch(u,v,[x,a,b,w,,eave,peak,hip]) {
  if (v < a || v > b || Math.abs(u-x) > w) return 0;
  const rise = 1 - Math.abs(u-x)/w;
  return eave + (peak-eave) * (hip ? Math.min(rise,(v-a)/hip,(b-v)/hip) : rise);
}

export function inside(r, x, z) {
  let hit = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const b = r[i + 1], d = r[j + 1];
    if ((b > z * 10) !== (d > z * 10) && x * 10 < r[i] + (r[j] - r[i]) * (z * 10 - b) / (d - b)) hit = !hit;
  }
  return hit;
}

// Change only cells centred over the two buildings. Ignore small fittings.
export function campusLevels(W) {
  const find = h => W.city.parts.find(p => campusPart(p) === h)?.[0][0];
  const upper = upperPlan.flat().map(t => t*10);
  for (const frame of [library,business]) {
    const [cx,cz,angle] = frame;
    const c = Math.cos(angle), s = Math.sin(angle);
    const isLibrary = frame === library;
    const base = find(isLibrary ? 44.5 : 43.6);
    if (!base) continue;
    for (let z = (cz | 1) - 70; z <= cz+70; z+=2) {
      for (let x = (cx | 1) - 70; x <= cx+70; x+=2) {
        if (!inside(base,x,z)) continue;
        const u = (x-cx)*c - (z-cz)*s, v = (x-cx)*s + (z-cz)*c;
        const k = ((z+1024)>>1)*1024 + ((x+1024)>>1);
        if (isLibrary) {
          W.surf[k] = height(columns.findIndex(a => a > u)-1, rows.findIndex(a => a > v)-1);
          if (u > 5.2 && u < 16.45 && v > -9.4 && v < -.5) W.surf[k] = 73.15;
        } else {
          W.surf[k] = Math.max(inside(upper,x,z) ? 52.2 : 43.6,
            pitch(u,v,ridges.west), pitch(u,v,ridges.atrium), pitch(3.55-v,u,ridges.hall),
            pitch(u,v,ridges.north), pitch(u,v,ridges.south));
        }
      }
    }
  }
}
