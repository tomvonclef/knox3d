import { bank, siteRoofs } from './campusRoofs.js';
import { hoskins, mossman, terraces, libraryBase, labBase, roofHeight,
  eaves, crest, well, entrance } from './cumberlandPlan.js';

const stone = '#bcab91', cap = '#ded6c8', membrane = '#b0aaa2', tile = '#996e64';
const corners = ([l,r,a,b,y]) => [[l,y,a],[l,y,b],[r,y,b],[r,y,a]];
function ring(G, outer, inner) {
  for (let i=0; i<4; i++) {
    const j = (i+1)%4;
    G.quad(outer[i],outer[j],inner[j],inner[i]);
  }
}

function coping(G, l,r,a,b,y, h=.34,w=.22) {
  G.set(cap);
  for (const z of [a+w/2,b-w/2]) G.box((l+r)/2,y+h/2,z,r-l,h,w);
  for (const x of [l+w/2,r-w/2]) G.box(x,y+h/2,(a+b)/2,w,h,b-a-2*w);
}

// Split each edge at the ends of adjacent terraces. Only expose masonry
// down to the next roof, continuing coping past changes of level below.
function terrace(G, rect) {
  const top = corners(rect), y = rect[4];
  G.set(membrane,.9,0,0,5).quad(...top);
  for (let i=0; i<4; i++) {
    const [x,,z] = top[i], [X,,Z] = top[(i+1)%4];
    const alongX = x !== X;
    const cuts = new Set([0,1]);
    for (const [l,r,a,b] of terraces) {
      if (alongX ? z !== a && z !== b : x !== l && x !== r) continue;
      for (const t of alongX ? [(l-x)/(X-x),(r-x)/(X-x)] : [(a-z)/(Z-z),(b-z)/(Z-z)])
        if (t>0 && t<1) cuts.add(t);
    }
    const stops = [...cuts].sort((a,b) => a-b);
    const at = (t,h) => [x+t*(X-x),h,z+t*(Z-z)];
    for (let j=1; j<stops.length; j++) {
      const start = stops[j-1], end = stops[j];
      const [u,,v] = at((start+end)/2,y);
      const low = roofHeight(hoskins,u-.001*(Z-z),v+.001*(X-x));
      if (low >= y) continue;
      G.set(stone,.94,0,0,15).quad(at(start,low),at(end,low),at(end,y),at(start,y));
      if (y === 54) continue; // a deeper parapet around the tower
      const d = end-start;
      G.set(cap).box(u+.09*Math.sign(Z-z),y+.18,v-.09*Math.sign(X-x),
        alongX ? Math.abs(X-x)*d : .18,.36,alongX ? .18 : Math.abs(Z-z)*d);
    }
  }
}

function library(G, plant) {
  for (const rect of terraces) terrace(G,rect);
  // Close the small projecting corners back to the irregular wall line.
  for (const [l,r,a,b] of [[-37.45,-37.3,11.16,11.2],[26,26.18,-16.95,-14.08],
    [9.6,19.35,22.16,22.25],[19,19.35,20.7,22.16],[9.6,9.65,21.3,22.16]])
    G.set(stone).quad(...corners([l,r,a,b,libraryBase]).reverse());
  // The tower has a sunken flat centre and a higher southwest turret.
  coping(G,9.6,19.35,11.3,22.25,54,1.37,.44);
  for (const s of [-1,1]) {
    const x = 14.475+s*4.655, z = 16.775+s*5.255;
    G.set(stone);
    for (let i=-3; i<=3; i++) {
      if (s < 0 || i > -2) G.box(14.475+i*1.49,55.68,z,.88,.62,.5);
      if (s > 0 || i < 3) G.box(x,55.68,16.775+i*1.42,.5,.62,.88);
    }
    // Narrow buttresses rising to a projecting cornice.
    for (const u of [10.05,18.9]) {
      const low = s > 0 ? libraryBase : u < 13.4 ? 47.82 : 44.85;
      G.set(stone).box(u,(low+53.91)/2,z+s*.24,.62,53.91-low,.5);
      G.set(cap).box(u,53.88,z+s*.24,.8,.28,.64);
    }
  }
  G.set(stone).cyl(10.84,54.99,21.44,1.36,4.1,10);
  G.set(cap).cyl(10.84,52.73,21.44,1.08,.5,10,1.27);
  G.set(cap).cyl(10.84,57.14,21.44,1.45,.26,10);
  G.set('#83796b').cyl(10.84,57.47,21.44,1.28,.42,10,.79);
  // Narrow stone caps outline the low north and south roofs.
  G.set(cap).box(-16,43.11,-24.91,38,.42,.2);
  G.box(-12.15,43.08,17.77,43.2,.36,.21);
  G.box(-27.23,43.08,20.76,6.5,.36,.21);
  for (const u of [-30.56,-23.98]) G.box(u,43.08,19.24,.2,.36,2.91);
  // Low returns across the east connector and the north service edge.
  for (const v of [2.25,6.5,10.8,15.1]) G.set(cap).box(23.2,44.96,v,5.6,.32,.21);
  for (let i=0; i<6; i++) G.set(cap).box(-31+i*5.5,libraryBase+.21,-24.5,4.1,.42,.62);
  for (const x of [-9,-5.8]) bank(plant,x,-13.76,47,50.95,2.84,3.1,1);
  bank(plant,.54,-7.3,51.28,52.91,2.04,4.28,1);
  for (const x of [-14.4,-12.25]) bank(plant,x,-3.55,51.28,52.85,1.55,1.83,1);
  bank(plant,-10,2.61,51.28,52.64,2.14,1.86,1);
}

function laboratory(G, plant) {
  // Four hips surround a U-shaped membrane. The plant yard opens right
  // up to the south pitch, with no continuous roof underneath the fans.
  const [l,r,a,b,h] = crest, [L,R,A,B,floor] = well;
  const edge = corners(eaves);
  ring(G.set('#9f5d48',.87,0,0,16),edge.map(([x,,z]) => [x,labBase,z]),edge);
  ring(G.set(tile,.82,0,0,19),edge,corners(crest));
  G.set('#bab5ab',.9,0,0,5)
    .quad(...corners([l,r,a,A,h])).quad(...corners([l,L,A,b,h])).quad(...corners([R,r,A,b,h]));
  G.set('#555651').quad(...corners(well));
  ring(G.set('#7b7771',.86,0,0,17),corners([L,R,A,B,h]),corners(well));
  coping(G,L-.13,R+.13,A-.13,B+.13,h,.22,.26);
  // Two banks of four fans, flanked by long cabinets and exhaust stacks.
  for (const v of [-5.65,.2]) bank(plant,-5.48,v,floor,52.65,11.2,4.57,4);
  for (const x of [-16.44,7.72]) {
    bank(plant,x,-4.35,floor,52.85,3.65,9.5,1);
    for (const z of [-8.2,-4.92,-1.64,1.64]) {
      const u = x+(x<0 ? 3.18 : -3.18);
      plant.roofUnit(() => {
        plant.set('#d5d3c6',.54,.24).cyl(u,50.54,z,.94,6.88,12);
        plant.set('#434643').cyl(u,54,z,.76,.08,12);
      });
    }
  }
  // Folded trim at the four eaves, just outside the brick line.
  coping(G,eaves[0]-.08,eaves[1]+.08,eaves[2]-.08,eaves[3]+.08,eaves[4]-.23,.25,.18);
  // The lower front wing projects beyond the tall north block.
  const [x,X,z,Z,y] = entrance, mid = (x+X)/2, peak = roofHeight(mossman,mid,z);
  const foot = corners([x,X,z,Z,labBase]);
  ring(G.set(stone),foot,corners(entrance));
  G.set(tile,.8,0,0,19)
    .quad([x,y,z],[x,y,Z],[mid,peak,Z],[mid,peak,z])
    .quad([mid,peak,z],[mid,peak,Z],[X,y,Z],[X,y,z]);
  G.set(cap).tri([x,y,z],[mid,peak,z],[X,y,z]).tri([X,y,Z],[mid,peak,Z],[x,y,Z]);
  G.set('#814b42').box(mid,peak,(z+Z)/2,.29,.18,Z-z);
  coping(G,-21.35,26.85,11.1,37.55,labBase,.52,.28);
  for (const [left,right] of [[-21,-10.95],[2.2,26.55]]) {
    for (const v of [16.5,33.75]) G.set(cap).box((left+right)/2,labBase+.32,v,right-left,.64,.46);
  }
}

export function cumberlandRoofs(yard, material) {
  return siteRoofs(yard,material,[[library,...hoskins],[laboratory,...mossman]]);
}
