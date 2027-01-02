// Between the Middle Drive bend and Estabrook Road. Local u runs toward
// Estabrook, v toward the bend. See references/university/the-hill.md for surveys.
import { inside } from './campusPlan.js';

const angle = .4274, c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+316)*c - (z-578)*s, (x+316)*s + (z-578)*c];
const low = 20.82, wing = 31.79, well = 39.07, rim = 41.51, high = 42.75;
const levels = [
  [-3683,4803,low], [-3460,4858,wing], [-3345,5126,well], [-3350,5430,'skip']
];

function level([[p], , , , seed]) {
  if (seed === 655) return levels.find(([x,z]) => x === p[0] && z === p[1])?.[2];
}

// Rectangles in the roof frame. The taller east return leaves an L-shaped
// plant well. The small dark cap replaces the GIS rectangle on city axes.
const blocks = [
  [-1,-62,9.1,-39.2,well,high],
  [6.6,-39.2,9.1,-25.1,well,high],
  [1.55,-47.35,5.9,-39.55,high,46.41]
];
// Raised border around the dark cap, visible in the high returns.
const curb = [
  [1.55,-47.35,5.9,-47.06,46.41,46.91], [1.55,-39.84,5.9,-39.55,46.41,46.91],
  [1.55,-47.06,1.84,-39.84,46.41,46.91], [5.61,-47.06,5.9,-39.84,46.41,46.91]
];
const machines = [
  [-1.2,-36.85,1.9,-27.4,well,41.9],
  [-5.95,-54.65,-3.68,-50.7,well,42.06],
  [-3.3,-49,-2.32,-28.9,well,40.58],
  [-.96,-10.73,2.7,-2.56,wing,35.41],
  [-.47,-1.9,1.35,2.86,wing,35.38],
  [1.58,1.04,2.97,3.18,wing,34.91],
  [-4.27,-12.56,-3.09,1.42,wing,33.81]
];

function box(g, [a,b,d,e,y,t], color) {
  g.set(color,.73,.1).box((a+d)/2,(y+t)/2,(b+e)/2,d-a,t-y,e-b);
}

// Only the upper storeys step back at these lines. Keep the GIS ground
// footprint. The west screen projects past the wall over the service side.
const outer = [[9.39,-65.9],[9.39,-21.06],[-7.24,-21.06],[-7.24,-65.9]];
const west = -8.04;
const inner = [[9.1,-63.6],[9.1,-23.54],[-6.1,-23.54],[-6.1,-63.6]];
function screen(g) {
  const at = ([u,v],y) => [u,y,v];
  const edge = outer.map(([u,v]) => [u < 0 ? west : u,v]);
  g.set('#827e75').quad(at(edge[3],well),at(outer[3],well),at(outer[2],well),at(edge[2],well));
  for (let i = 0; i < 4; i++) {
    const j = (i+1)%4, a = edge[i], b = edge[j], p = inner[i], q = inner[j];
    g.set('#9c6153',.9,0,0,15).quad(at(a,well),at(a,rim),at(b,rim),at(b,well));
    g.set('#7a7670').quad(at(q,well),at(q,rim),at(p,rim),at(p,well));
    g.set('#bcb9af').quad(at(a,rim),at(p,rim),at(q,rim),at(b,rim));
  }
}

export function middleRoof(part,g,ring) {
  const y1 = level(part);
  if (!y1 || y1 === 'skip') return y1;
  g.push(-316,0,578,0,angle);
  if (y1 === well) {
    outer.forEach(([u,v],i) => ring[i].set(-316 + c*u + s*v,578 - s*u + c*v));
    screen(g);
    for (const b of curb) box(g,b,'#999b98');
    for (const b of blocks) box(g,b,b[4] === high ? '#59606a' : '#c2bfb7');
  }
  for (const m of machines) if (m[4] === y1) {
    const [a,b,d,e,y,t] = m;
    g.roofUnit(() => {
      box(g,m,'#d6d6cf');
      box(g,[a-.02,b+.18,d+.02,e-.18,y+.27,t-.19],'#7f8787');
    });
  }
  g.pop();
  return { lid: 1, bare: 1, y1 };
}

export function middleLevels(W) {
  const parts = W.city.parts.filter(level).map(p => [p[0][0],level(p)]);
  const fittings = [...blocks,...curb,...machines];
  if (!parts.length) return;
  for (let x = -369; x <= -281; x += 2) for (let z = 471; z <= 589; z += 2) {
    let top = 0;
    const [u,v] = local(x,z);
    const within = (r,left = r[2][0]) => u >= left && u <= r[0][0] && v >= r[0][1] && v <= r[2][1];
    for (const [ring,y] of parts) {
      if (y === 'skip') continue;
      if (y === well ? within(outer,west) : inside(ring,x,z)) top = Math.max(top,y);
    }
    if (!top) continue;
    if (top === well && !within(inner)) top = rim;
    for (const [a,b,d,e,,t] of fittings) {
      if (u >= a && u <= d && v >= b && v <= e) top = Math.max(top,t);
    }
    W.surf[(z+1023)/2*1024 + (x+1023)/2] = top;
  }
}
