// North of Middle Drive opposite the stadium. USGS sections along local
// v, checked against both NAIP frames. See references/university/the-hill.md.
import { inside } from './campusPlan.js';

const yaw = .445, c = Math.cos(yaw), s = Math.sin(yaw);
const west = -26.56, east = 27.62, north = -9.55, south = 7.28;
const eave = 51.98, deck = 55.59;
const profile = [[north,eave],[-3.94,deck],[1.89,deck],[south,eave]];
const slope = (deck-eave)/(-3.94-north);
const dormers = [-18.27,-8.57,1.09,20.64];
const peak = 54.82, width = 1.6, front = -9.04;
const ridge = (u,d) => peak-.61*Math.abs(u-d);

// The stair tower projects north. The plant is on the south platform.
const tower = [7.48,-11.96,13.48,-.34,55.78];
const platform = [-11.53,-.34,13.51,6.5,55.79];
const units = [[-5.02,3.82,-.59,6.04,58.21],[3.16,2.08,8.25,6.38,59.12],[8.36,3.15,13.38,6.38,59.1]];
const covers = [tower,platform,...units];

function height([[ring], , , , seed]) {
  if (seed !== 370) return;
  if (ring[0] === -5023 && ring[1] === 6662) return 36.69;
  if (ring[0] === -4950 && ring[1] === 6800) return 40.35;
  if (ring[0] === -4942 && ring[1] === 6823) return eave;
}

function roof(g) {
  for (let i = 1; i < profile.length; i++) {
    const [a,b] = profile[i-1], [d,h] = profile[i];
    g.set(i === 2 ? '#d3cec7' : '#ac6958',.81)
      .quad([west,b,a],[west,h,d],[east,h,d],[east,b,a]);
    for (const u of [west,east]) {
      const p = [[u,eave,a],[u,eave,d],[u,h,d],[u,b,a]];
      if (u === east) p.reverse();
      g.set('#985b4c',.88,0,0,15);
      // The first and last spans reach the eave at one end.
      if (i !== 2) g.tri(p[0],p[i === 1 ? 1 : 2],p[i === 1 ? 2 : 3]);
      else g.quad(...p);
    }
  }
  // Close the overhang above the narrow slot between the west roofs.
  g.set('#766a61').quad([west,36.5,6],[-12.25,36.5,6],[-12.25,36.5,south],[west,36.5,south]);
  for (const d of dormers) {
    const l = d-width, r = d+width, y = ridge(l,d);
    const end = u => [u,ridge(u,d),north+(ridge(u,d)-eave)/slope];
    const edge = u => [u,ridge(u,d),front];
    g.set('#ad6c58').quad(edge(l),end(l),end(d),edge(d)).quad(edge(d),end(d),end(r),edge(r));
    g.set('#b5a795').quad([l,eave,front],edge(l),edge(r),[r,eave,front])
      .tri(edge(l),edge(d),edge(r)).tri([l,eave,front],end(l),edge(l)).tri([r,eave,front],edge(r),end(r));
    g.set('#655b52').box(d,y-.51,front-.03,1.33,.86,.07);
  }
  for (const [a,b,d,t,y] of [tower,platform]) {
    const w = d-a, depth = t-b, x = (a+d)/2, z = (b+t)/2;
    g.set('#996151',.86,0,0,15).box(x,(eave+y-.16)/2,z,w,y-.16-eave,depth);
    g.set('#c1beb4').box(x,y-.08,z,w,.16,depth);
  }
  for (const [a,b,d,t,y] of units) g.roofUnit(() => {
    const w = d-a, depth = t-b, x = (a+d)/2, z = (b+t)/2, h = y-platform[4];
    g.set('#787d7c',.73,.19).box(x,y-h/2,z,w-.08,h,depth-.08);
    g.set('#d8d6cc').box(x,y-.11,z,w,.22,depth);
  });
}

export function stadiumHillRoof(part,g,ring) {
  const y1 = height(part);
  if (!y1) return;
  if (y1 === eave) {
    // Straighten the top wall only. Lower wings follow the original rings.
    const plan = [[west,north],[tower[0],north],[tower[0],tower[1]],[tower[2],tower[1]],
      [tower[2],north],[east,north],[east,south],[west,south]];
    ring.length = plan.length;
    plan.forEach(([u,v],i) => ring[i].set(-474+c*u+s*v,664-s*u+c*v));
    g.push(-474,0,664,0,yaw);
    roof(g);
    g.pop();
  }
  return { lid: 1, bare: 1, y1 };
}

function top(u,v) {
  let y = 0;
  if (u >= west && u <= east && v >= north && v <= south) {
    y = Math.min(deck, eave+slope*(v-north), eave+(deck-eave)*(south-v)/(south-1.89));
    if (v >= front && v < -3.94)
      for (const d of dormers) if (Math.abs(u-d) <= width) y = Math.max(y,ridge(u,d));
  }
  for (const [a,b,d,t,h] of covers) if (u >= a && u <= d && v >= b && v <= t) y = Math.max(y,h);
  return y;
}

export function stadiumHillLevels(W) {
  const parts = W.city.parts.filter(height);
  if (!parts.length) return;
  for (let x = -505; x <= -443; x += 2) for (let z = 641; z <= 695; z += 2) {
    const u = (x+474)*c-(z-664)*s, v = (x+474)*s+(z-664)*c;
    let h = top(u,v);
    for (const part of parts) if (height(part) !== eave && inside(part[0][0],x,z)) h = Math.max(h,height(part));
    if (h) W.surf[(z+1023)/2*1024+(x+1023)/2] = h;
  }
}
