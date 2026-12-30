// Three roofs around the Rock Street bend. USGS 2016 planes, 2025 NAIP
// outlines. The long roof by Neyland follows a tapered footprint.
import { inside } from './campusPlan.js';

const mapped = [65,5276,29,5175,287,5083,323,5184];
const tapered = [90,5334,33,5194,295,5077,316,5154];
const sites = [
  { seed: 446, corner: [-378,5139], wall: 28.72, x: -37.925, z: 523.475, run: [8.3,5.1], draw: gable },
  { seed: 104, corner: [-189,5372], wall: 22.7, x: -19.45, z: 547.75, run: [9.15,6.81], draw: rim },
  { seed: 927, wall: 21.1 }
];
const ridge = 1.02;
const rise = u => 30.866 - .33*Math.abs(u - ridge);

function siteOf(part) {
  const site = sites.find(s => s.seed === part[4]);
  if (site?.seed === 927) {
    const ring = part[0][0];
    return [mapped, tapered].some(p => p.length === ring.length && p.every((n,i) => n === ring[i])) ? site : undefined;
  }
  if (!site || site.corner.some((v, i) => v !== part[0][0][i])) return;
  return site;
}

export function rockRoof(part, g) {
  const site = siteOf(part);
  if (!site) return;
  if (site.draw) {
    const { x, z, run: [a, b] } = site;
    g.push(x, 0, z, 0, -Math.atan2(b, a));
    site.draw(g, site, part[0][0]);
    g.pop();
  }
  return { lid: 1, bare: 1, y1: site.wall };
}

// The roof extends farther over the parking side. Close the walls up to
// its underside along the original footprint, splitting both gable ends.
function gable(g, { x, z, run: [a, b], wall }, ring) {
  const l = Math.hypot(a,b), local = i => {
    const dx = ring[i]/10 - x, dz = ring[i+1]/10 - z;
    return [(a*dx + b*dz)/l, (a*dz - b*dx)/l];
  };
  const edge = ([u,v],[p,q]) => g.quad([u,wall,v], [u,rise(u)-.11,v], [p,rise(p)-.11,q], [p,wall,q]);
  g.set('#995e49', .9, 0, 0, 15);
  for (let i = 0; i < ring.length; i += 2) {
    const A = local(i), B = local((i+2)%ring.length);
    if ((A[0]-ridge)*(B[0]-ridge) < 0) {
      const C = [ridge, A[1] + (B[1]-A[1])*(ridge-A[0])/(B[0]-A[0])];
      edge(A,C); edge(C,B);
    } else edge(A,B);
  }
  for (const [u,p] of [[-5.1,ridge],[ridge,6.4]]) {
    const top = t => [t,rise(t),9.31], back = t => [t,rise(t),-8.56];
    const under = ([x,y,z]) => [x,y-.11,z];
    const corners = [back(u),top(u),top(p),back(p)];
    g.set('#aa9d8e', .8).quad(...corners);
    g.set('#70675c', .8).quad(...corners.map(under).reverse());
    corners.forEach((A,j) => {
      const B = corners[(j+1)%4];
      if (A[0] !== ridge || B[0] !== ridge) g.quad(A,under(A),under(B),B);
    });
  }
}

// A pale sloping skirt rises to a narrow cap around the dark membrane.
const eaves = [-5.95,-9.12,6.85,9.2], cap = [-4.1,-7.25,5.53,7.82], well = [-3.7,-6.8,5.16,7.39];
function rim(g, { wall }) {
  const band = (u,v,r,t,y) => [[u,y,v],[u,y,t],[r,y,t],[r,y,v]];
  const layers = [
    band(...eaves,wall-.12), band(...cap,24.1),
    band(...well,24.1), band(...well,wall)
  ];
  g.set('#837e76', .86).quad(...layers[0].slice().reverse());
  for (let i = 0; i < 3; i++) {
    const a = layers[i], b = layers[i+1];
    g.set(['#e1dfd7','#d5d4cd','#686668'][i], .75);
    for (let j = 0; j < 4; j++) {
      const k = (j+1)%4;
      g.quad(a[j],a[k],b[k],b[j]);
    }
  }
}

// The southwest end extends almost six metres beyond the rectangular
// outline. Replace only that ring and the old roof samples around it.
function taper(W, part, height) {
  part[0][0] = tapered.slice();
  part[2] = Math.round(height * 10);
  for (let x = 1; x <= 33; x += 2) for (let z = 507; z <= 535; z += 2) {
    const k = ((z+1023)/2)*1024 + (x+1023)/2;
    if (inside(tapered,x,z)) W.surf[k] = height;
    // The old mask extends half a grid cell past the rectangle.
    else if (Math.abs(W.surf[k]-21.18) < .001) W.surf[k] = W.groundAt(x,z);
  }
  if (!W.cost0) return;
  // Four cell centers now fall inside and a fifth is 46 cm from
  // the wall. Release the two old cells with at least 55 cm clearance.
  for (const [x,z] of [[30,510],[14,526],[18,526],[10,530],[14,530]])
    W.cost0[W.cell(x,z)] = 0;
  for (const [x,z] of [[14,514],[30,518]]) {
    const k = W.cell(x,z);
    if (!W.cost0[k]) {
      W.cost0[k] = 13;
      W.navH[k] = W.groundAt(x,z);
    }
  }
}

// Match the two-metre surface grid to the roof planes. Interpolating
// between the skirt rectangles gives the height of each sloping face.
export function rockLevels(W) {
  for (const part of W.city.parts) {
    const site = siteOf(part);
    if (!site) continue;
    if (site.seed === 927) {
      taper(W, part, site.wall);
      continue;
    }
    const { x, z, wall, draw, run: [a,b] } = site, l = Math.hypot(a,b);
    for (let i = -49; i <= 33; i += 2) for (let j = 507; j <= 559; j += 2) {
      const u = ((i-x)*a + (j-z)*b)/l, v = ((j-z)*a - (i-x)*b)/l;
      let top = wall;
      if (draw === gable) {
        if (u < -5.1 || u > 6.4 || v < -8.56 || v > 9.31) continue;
        top = rise(u);
      } else if (draw === rim) {
        const inside = ([p,q,r,t]) => u >= p && v >= q && u <= r && v <= t;
        if (!inside(eaves)) continue;
        if (!inside(well)) {
          const f = Math.min(1, ...eaves.map((e,k) => ((k%2 ? v : u) - e)/(cap[k] - e)));
          top = wall - .12 + f*(24.1 - wall + .12);
        }
      }
      W.surf[(j+1023)/2*1024 + (i+1023)/2] = top;
    }
  }
}
