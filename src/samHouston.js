// East side of Sam Houston Street. The 2016 laser returns resolve a
// gable and a shallower porch roof. The 2025 aerial confirms both.
const angle = 25.4 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
const x0 = 992.825, z0 = 999.05, ridge = 1.88, halfWidth = 4.8;
const house = (u,v) => Math.abs(u - ridge) <= halfWidth && v >= -6.5 && v <= 5.96;
const a = -5.1, b = .32, start = -3.9, end = 3.25;
const porch = u => 48.865 + .185*u;
const corner = (u,v) => [Math.round(10*(x0 + c*u + s*v)), Math.round(10*(z0 - s*u + c*v))];
const west = ridge - halfWidth, east = ridge + halfWidth;
const wall = [...corner(west,-6.5), ...corner(east,-6.5), ...corner(east,5.96), ...corner(west,5.96)];

const measured = ([[ring], , , , seed]) =>
  seed === 460 && ring.length === wall.length && wall.every((v,i) => ring[i] === v);

export function samHoustonLevels(W) {
  const part = W.city.parts.find(([[ring], , , , seed]) => seed === 460 && ring[0] === 9841 && ring[1] === 9949);
  // Maps baked before the updated aerial_roofs.json still have the flat
  // slab. Preserve the part number, materials and foundation on those maps.
  if (part) {
    part[0] = [wall.slice()];
    part[2] = 479;
    part[6] = 16;
    part[7] = [1,64.6,0,...part[5]];
  } else if (!W.city.parts.some(measured)) return;
  for (let z = 989; z <= 1009; z += 2) for (let x = 983; x <= 1003; x += 2) {
    const u = (x-x0)*c - (z-z0)*s, v = (x-x0)*s + (z-z0)*c;
    const index = (z+1023)/2*1024 + (x+1023)/2;
    // Only clear samples of the old flat roof. The pitched roof has
    // the standard 42 cm overhang at both the gable and the eaves.
    if (Math.abs(W.surf[index] - 48.7) < .01) W.surf[index] = W.groundAt(x,z);
    if (Math.abs(u-ridge) <= halfWidth+.42 && v >= -6.92 && v <= 6.38)
      W.surf[index] = 49.54 - Math.abs(u-ridge)/3;
    if (u >= a && u <= b && v >= start && v <= end)
      W.surf[index] = Math.max(W.surf[index],porch(u));
  }
  for (let z = 990; z <= 1006; z += 4) for (let x = 986; x <= 1002; x += 4) {
    if (house((x-x0)*c - (z-z0)*s, (x-x0)*s + (z-z0)*c)) W.cost0[W.cell(x,z)] = 0;
  }
  // Apron exposed beyond the porch ends. Keep the cells alongside
  // the posts blocked and leave the street alone.
  for (const [x,z] of [[986,994], [990,1006]]) W.cost0[W.cell(x,z)] = 13;
}

export function samHoustonPorch(part, g) {
  if (!measured(part)) return;
  g.push(x0,0,z0,0,angle);
  const eave = porch(a);
  const skin = (u,v) => [u,porch(u),v];
  const top = [skin(a,start), skin(a,end), skin(b,end), skin(b,start)];
  g.set('#aba89c', .84).quad(...top);
  g.set('#d7d3ca', .82).quad(...top.map(([x,y,z]) => [x,y-.14,z]).reverse());
  for (let i = 0; i < 4; i++) {
    const [x,y,z] = top[i], [u,v,w] = top[(i+1)%4];
    g.quad(top[i], [x,y-.14,z], [u,v-.14,w], top[(i+1)%4]);
  }
  // The aerial fixes the porch extent. Support spacing and trim are inferred.
  for (const v of [start+.26, (start+end)/2, end-.26])
    g.box(a+.27,(eave+44)/2-.06,v,.15,eave-44-.12,.15);
  g.box(a+.27,eave-.17,(start+end)/2,.18,.22,end-start-.22);
  g.pop();
}
