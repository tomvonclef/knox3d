// Main Street Garage at Locust and West Hill. See references/parking.md.
import { inside } from './campusPlan.js';

const matches = p => p[4] === 247 && p[0][0][0] === 1392 && p[0][0][1] === 3287;
const u = .9125, v = .409, x0 = 147.6, z0 = 299.9;
const east = ([x,z]) => (x-x0)*u - (z-z0)*v;
const south = ([x,z]) => (x-x0)*v + (z-z0)*u;
const turn = 10.83;
const lower = (e,s) => 42.164 - .0407*e - .0506*s;
const upper = (e,s) => 44.127 + .0487*s;
const landing = (e,s) => upper(e,turn) + .033*(s-turn);
export const mainCap = [10.85, 19.2, 18.2, 22.89, 47.52, 0, 44.66];

export function mainDeck(part, seedAt) {
  if (!matches(part)) return;
  const outline = part[0][0];
  const [sw,nw,n,step,ne,se] = Array.from({length:6}, (_,i) =>
    outline.slice(i*2,i*2+2).map(x => x/10));
  const divider = east(n);
  function cut(a,b,axis,t) {
    return a.map((x,i) => x+(b[i]-x)*(t-axis(a))/(axis(b)-axis(a)));
  }
  const bottom = cut(sw,se,east,divider);
  const center = cut(n,bottom,south,turn);
  const left = cut(nw,sw,south,turn), right = cut(ne,se,south,turn);
  function slab(ring, grade) {
    const y = grade(0,0), a = grade(1,0)-y, b = grade(0,1)-y;
    const B = a*u+b*v, C = b*u-a*v;
    return [[ring], (x,z) => grade(east([x,z]),south([x,z])), y-B*x0-C*z0, B, C];
  }
  // The high return across the west aisle loses its crossfall as
  // it turns. Four triangles share the middle point. The east edge
  // meets the adjoining aisle without a step.
  const corners = [left,center,bottom,sw];
  const heights = [45.32, upper(0,turn), landing(0,south(bottom)), 45.07];
  const mid = left.map((x,i) => (x+bottom[i])/2);
  const cross = (a,b,x,z) => (b[0]-a[0])*(z-a[1]) - (b[1]-a[1])*(x-a[0]);
  const fan = corners.map((a,i) => {
    const j = (i+1)%4, b = corners[j], det = cross(mid,a,...b);
    const h = (x,z) => 44.98 + ((heights[j]-44.98)*cross(mid,a,x,z) -
      (heights[i]-44.98)*cross(mid,b,x,z))/det;
    return [[[a,b,mid]],h,h(0,0),h(1,0)-h(0,0),h(0,1)-h(0,0)];
  });
  const at = (x,z) => {
    const e = east([x,z]), s = south([x,z]);
    if (s < turn) return (e < divider ? lower : upper)(e,s);
    if (e >= divider) return landing(e,s);
    for (const [[[a,b]],h] of fan) if (cross(mid,a,x,z) >= 0 && cross(mid,b,x,z) <= 0) return h(x,z);
    return 44.98;
  };
  return {at, seedAt, soffit:true, split:[
    slab([nw,n,center,left],lower), slab([n,step,ne,right,center],upper),
    slab([center,right,se,bottom],landing), ...fan
  ]};
}

export function mainGarageLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  const {at} = mainDeck(part);
  const [a,b,c,d,y] = mainCap;
  // A cell on the divider now reads the lower slab instead of the
  // upper one. Keep the previous clearance test for seeded deck cars.
  const original = new Map();
  W.deckSeedAt = (x,z) => original.get(((z+1024)>>1)*1024 + ((x+1024)>>1)) ?? W.surfAt(x,z);
  for (let x=125; x<=175; x+=2) for (let z=281; z<=329; z+=2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (W.surf[k]<41 || W.surf[k]>45 || !inside(part[0][0],x,z)) continue;
    const e = east([x,z]), s = south([x,z]);
    original.set(k,W.surf[k]);
    W.surf[k] = e>a && e<b && s>c && s<d ? y+.185 : at(x,z);
  }
}

// Preserve the deck-car draws, then omit positions crossing either
// raised edge. No generated row reaches the southeast enclosure.
export function mainGarageParking(parts,spots) {
  const part = parts.find(matches);
  if (!part) return;
  const {at} = mainDeck(part);
  for (const p of spots) {
    const [x,z,a,y] = p;
    if (!(y >= 41 && y < 45 && x>125 && x<175 && z>280 && z<329 && inside(part[0][0],x,z))) continue;
    const e = east(p), s = south(p);
    if (e < -17.8 || Math.abs(e-.36)<1.7 || e<0 && Math.abs(s-turn)<2.85 || e>9.6 && s>15.4) {
      p[3] = -99;
      continue;
    }
    p[3] = at(x,z);
    const sx = Math.sin(a), cz = Math.cos(a);
    const px = Math.atan((at(x-sx,z-cz) - at(x+sx,z+cz))/2);
    const rz = Math.atan((at(x+cz,z-sx) - at(x-cz,z+sx))*Math.cos(px)/2);
    p[5] = {...p[5], slope:{px,rz}};
  }
}
