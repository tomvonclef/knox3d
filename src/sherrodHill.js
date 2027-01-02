// Uphill house near the southern edge of the map. The old outline
// extended into the next yard. See references/riverfront/south-hills.md.
import { inside } from './campusPlan.js';

const angle = .493, c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [805+c*u+s*v,1012-s*u+c*v];
const local = (x,z) => [(x-805)*c-(z-1012)*s,(x-805)*s+(z-1012)*c];
const corners = [[-6.2,-4.9],[8.8,-4.9],[8.8,3.2],[-6.2,3.2]];
const wall = corners.flatMap(p => world(...p).map(v => Math.round(10*v)));
const eave = 66.7, ridge = 69.25, run = 3.1;
const axis = .55, west = 1.34, east = -1.44, hip = 5.85;
const left = -6.75, right = 9.3, front = -5.45, rear = west+run;

function height(u,v) {
  const center = Math.max(Math.abs(u-axis),v-west);
  const wing = u <= axis ? Math.abs(v-west) : Math.max(Math.abs(v-east),u-hip);
  return ridge-(ridge-eave)*Math.min(center,wing,run)/run;
}

export function sherrodHillLevels(W) {
  const part = W.city.parts.find(([[p], , , , seed]) => seed === 916 && p[0] === 7999 && p[1] === 10252);
  if (!part) return;
  const old = part[0][0];
  part[0] = [wall.slice()];
  part[1] = 637;
  part[6] = 26;
  for (let x = 795; x <= 817; x += 2) for (let z = 1001; z <= 1023; z += 2) {
    const [u,v] = local(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    if (u >= left && u <= right && v >= front && v <= rear) W.surf[k] = height(u,v);
    // Preserve the roof of the neighboring house where the old outlines overlap.
    else if (inside(old,x,z) && W.surf[k] <= 68.41) W.surf[k] = W.groundAt(x,z);
  }
  for (let x = 798; x <= 814; x += 4) for (let z = 1002; z <= 1022; z += 4) {
    const [u,v] = local(x,z), k = W.cell(x,z);
    if (u >= -6.8 && u <= 9.4 && v >= -5.5 && v <= 3.8) W.cost0[k] = 0;
    else if (!W.cost0[k] && inside(old,x,z) && x < 812) {
      W.navH[k] = W.groundAt(x,z);
      W.cost0[k] = 22;
    }
  }
}

export function sherrodHillRoof([[ring],floor, , ,seed],g,spans,facade) {
  if (seed !== 916 || !wall.every((v,i) => v === ring[i])) return false;
  g.push(805,0,1012,0,angle);
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length], bottom = floor/10-1.5;
    facade(world(...a),world(...b),bottom,eave);
    g.recordWall(spans,...a,...b,bottom,eave);
  }
  g.set('#a5a09a',.84).box((left+right)/2,eave-.07,(front+rear)/2,right-left,.14,rear-front);
  // The north and west pitches terminate in gables. Close the east
  // end with a hip. The intersecting pitches meet in two valleys.
  g.set('#a19d98',.84);
  const a = axis-run, b = axis+run, edge = hip+run;
  for (const sign of [-1,1]) {
    const u = axis+sign*run, v = west+sign*run, w = east+sign*run;
    const face = (...pts) => g.quad(...(sign < 0 ? pts : pts.reverse()));
    face([u,eave,front],[u,eave,rear],[axis,ridge,west],[axis,ridge,front]);
    face([left,eave,v],[left,ridge,west],[axis,ridge,west],[axis,eave,v]);
    face([axis,eave,w],[axis,ridge,east],[hip,ridge,east],[edge,eave,w]);
  }
  g.tri([a,eave,rear],[b,eave,rear],[axis,ridge,west]);
  g.tri([edge,eave,east-run],[hip,ridge,east],[edge,eave,east+run]);
  g.set('#dad1be',.84,0,0,15);
  g.tri([a,eave,front],[axis,ridge,front],[b,eave,front]);
  g.tri([left,eave,west-run],[left,eave,rear],[left,ridge,west]);
  g.pop();
  return true;
}
