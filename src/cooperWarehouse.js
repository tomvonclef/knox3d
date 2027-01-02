// Low roof along the siding west of the white warehouse. The ground
// survey continues under its outer lip. See references/roof-layouts/north.md.
import { inside } from './campusPlan.js';

const warehouse = ([[r], , h, , seed]) => seed === 501 && h === 308 && r[0] === -4014 && r[1] === -6824;
const wing = ([[r], , h, , seed]) => seed === 840 && h === 284 && r[0] === -4041 && r[1] === -6824;
// Share the long seam and both corners of the south return exactly.
// Keep the long western wall clear of rail vehicles under the overhang.
const walls = [-4014,-6824, -4163,-5425, -4214,-5422, -4190,-5658,
  -4197,-5659, -4072,-6830];
const angle = Math.atan2(-14.9,139.9), c = Math.cos(angle), s = Math.sin(angle);
const plantX = -386.83, plantZ = -660.2;

export function cooperWarehouseLevels(W) {
  if (!W.city.parts.some(warehouse)) return;
  const part = W.city.parts.find(wing);
  if (!part) return;
  const old = part[0][0];
  part[0][0] = walls.slice();
  // The siding stays navigable. Only the enclosed part occupies cells
  // below the low roof, preserving the freight placement under the lip.
  for (let z = -683; z <= -541; z += 2) for (let x = -423; x <= -401; x += 2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (inside(walls,x,z)) W.surf[k] = 28.4;
    else if (inside(old,x,z) && Math.abs(W.surf[k]-28.4)<.01) W.surf[k] = W.groundAt(x,z);
  }
  for (let z = -682; z <= -542; z += 4) for (let x = -422; x <= -402; x += 4) {
    const cell = W.cell(x,z);
    if (inside(walls,x,z)) W.cost0[cell] = 0;
    else if (!W.cost0[cell] && inside(old,x,z)) {
      W.cost0[cell] = 13;
      W.navH[cell] = W.groundAt(x,z);
    }
  }
  for (let z = -665; z <= -655; z += 2) for (let x = -389; x <= -385; x += 2) {
    const dx = x-plantX, dz = z-plantZ;
    if (Math.abs(dx*c-dz*s)<1.2 && Math.abs(dx*s+dz*c)<3.35)
      W.surf[(z+1023)/2*1024+(x+1023)/2] = 32.9;
  }
}

export function cooperWarehouseRoof(part,g) {
  if (warehouse(part)) {
    // A low transverse wall appears in both flights. Its 52 returns
    // have a median height of 31.55 m.
    g.set('#b8ae98',.8).box(-389.75,31.08,-632.86,32.7,.94,.55,0,angle);
    g.push(plantX,0,plantZ,0,angle);
    g.set('#737773',.7,.15).box(0,30.8,0,2.44,.4,6.74);
    g.set('#c6c4bd',.7,.14).box(0,31.89,0,2.34,1.78,6.62);
    g.set('#aba69b',.7,.2).box(0,32.81,0,2.39,.06,6.67);
    for (const z of [-2.22,2.22]) {
      g.set('#777473',.7,.2).cyl(0,32.85,z,.82,.04,20);
      g.set(z < 0 ? '#999d9e' : '#665143',.9).cyl(0,32.88,z,.7,.04,20);
    }
    g.pop();
    // Preserve the authored top. The generic 1.1 m parapet left the
    // membrane nearly a metre below the laser returns.
    return { bare: 1, parapet: .16 };
  }
  if (part[4] !== 840 || part[0][0][0] !== walls[0] || part[0][0][1] !== walls[1]) return;
  const lip = [[-407.2,-683],[-409.4,-683.2],[-421.9,-566.1],[-419.7,-565.9]];
  const top = lip.map(([x,z]) => [x,28.4,z]), bottom = lip.map(([x,z]) => [x,28.12,z]);
  g.set('#636d75',.83).quad(...top);
  g.set('#827e79',.9).quad(bottom[3],bottom[2],bottom[1],bottom[0]);
  for (let i = 0; i < 3; i++)
    g.set('#b4afa6',.73).quad(top[i],bottom[i],bottom[i+1],top[i+1]);
}
