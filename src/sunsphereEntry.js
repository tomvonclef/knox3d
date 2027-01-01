import { terraceEnd } from './clinch.js';
import { lowerTower, entrance } from './sunsphereBase.js';
// Clinch-level arrival, in meters east and south of the steel center.
// The lower promenade passes underneath the overlook and approach.
const X = -253.15, Z = 101.62, floor = 22.62;
const rim = [[6.9,.62],[3,6.4],[-3.8,6.4],[-11.3,9.6],[-13.6,5.5],
  [-13.6,-1.6],[-6.9,0],[-3.1,-6.55],[3.55,-6.55],[6.9,-2.65]];
// x, north edge, floor height. Ease the far end into the model's terrain.
const path = [[6.9,-2.65,floor],[9,-3.1,22.66],[12,-4.45,22.86],
  [14,-5.35,23.17],[16,-6.2,23.61],[20,-6.2,23.61],[25,-6.2,23.55]];
const south = .62;
// Within the ticket approach use the actual rails and doors in FENCES
// instead of the broad cylinder used for the rest of the tower.
export function onTicketApproach(x,y,z) {
  return y >= floor-.22 && y < floor+2.98 && x > X+4.5 && x <= X+path[2][0]
    && z > Z+path[0][1] && z < Z+south;
}
const at = ([x,z],y) => [x,y,z];
const between = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const edges = ring => ring.map((a,i)=>[a,ring[(i+1)%ring.length]]);
const silver = '#adb6b8', blue = '#194484';

// Survey returns rise from 23.5 to 23.6 m across the former gap.
// The two sloping edges are shared by the slab, railing and walk.
const northWest = terraceEnd[0], northEast = terraceEnd[1];
const southWest = [X+16,23.61,Z-6.2], southEast = [X+25,23.55,Z-6.2];
function landing(draw) {
  for (let j=0;j<24;j++) {
    const t=j/24, u=(j+1)/24;
    draw(between(northWest,northEast,t),between(northWest,northEast,u),
      between(southWest,southEast,t),between(southWest,southEast,u));
  }
}
export function clinchLandingWalk() {
  const decks=[];
  // Overlap both adjoining walk strips by the rider inset (48 cm).
  landing((a,b,c,d)=>{
    const start=between(a,b,.5), end=between(c,d,.5);
    start[2]-=.52; end[2]+=.52;
    decks.push([...start,...end,.57]);
  });
  return [decks,[[northWest[0],northWest[2],southWest[0],southWest[2],23.4,1.4]]];
}

export function entryWalk() {
  const decks = [], fences = [];
  const fence = (a,b,y) => fences.push([X+a[0],Z+a[1],X+b[0],Z+b[1],y-.08,1.28]);
  for (let i=1;i<path.length;i++) {
    const [a,z,y]=path[i-1], [b,q,h]=path[i];
    decks.push([X+a,y,Z+(south+z)/2,X+b,h,Z+(south+q)/2,south-(z+q)/2]);
    if(a<16) fence([a,z],[b,q],y);
    if(a<20) fence([a,south],[b,south],y);
  }
  // The ticket office is closed to walking. Continue to the doors.
  decks.push([X+4.5,floor,Z-1,X+6.95,floor,Z-1,3.3]);
  fence([4.55,-2.65],[4.55,south],floor);
  for(const z of [-2.65,south]) fence([4.55,z],[6.9,z],floor);
  return [decks,fences];
}

// The building at the tower's foot and what hangs on it, apart from the landing at Clinch Avenue. Each piece is a mesh of its own, so
// that a game whose Sunsphere moves can put them away.
export const BASE_PIECES = ['house','bridge','canopy','struts'];
// pieces: a Geo for the `landing` and for each of BASE_PIECES
export function welcomeCentre(pieces, [originX, originZ]) {
  const {landing:G, house, bridge} = pieces, every = ['landing',...BASE_PIECES].map(name=>pieces[name]);
  for(const geo of every) geo.push(X-originX,0,Z-originZ);
  const silverRail = geo => function rail(a,b) {
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.145);
    const lift=([x,y,z],h)=>[x,y+h,z];
    geo.set(silver,.4,.46);
    for (const h of [.12,1.08]) geo.bar(lift(a,h),lift(b,h),.044,6);
    for(let i=0;i<n;i++) {
      const p=between(a,b,i/n);
      geo.bar(p,lift(p,1.08),i%9?.018:.039,4,1,true);
    }
  };
  for(let i=1;i<path.length;i++) {
    const [a,z,y]=path[i-1], [b,q,h]=path[i];
    const A=[a,y,z], B=[b,h,q], C=[b,h,south], D=[a,y,south];
    const low=([x,v,w])=>[x,v-.49,w], deck=a<path[4][0]?bridge:G;
    deck.set('#b0a99d',.9,0,0,15).quad(A,D,C,B)
      .set('#878787',.85).quad(low(A),low(B),low(C),low(D));
    for(const [p,r] of [[A,B],[C,D]]) {
      deck.quad(p,r,low(r),low(p));
      if(p===A ? a<16 : a<20) silverRail(deck)(p,r);
    }
  }
  // Carry the approach down to grade with a continuous retaining face.
  const foot=([x,,z])=>[x,14.9,z];
  const local=([x,y,z])=>[x-X,y,z-Z];
  const wall=(a,b)=>G.set('#998f7b',.94,0,0,15).quad(a,b,foot(b),foot(a));
  const nw=local(northWest), sw=local(southWest);
  landing((a,b,c,d)=>{
    G.set('#b0a99d',.9,0,0,15).quad(local(a),local(c),local(d),local(b));
  });
  wall(nw,sw);
  wall(local(northEast),local(southEast));
  silverRail(G)(nw,sw);
  wall([16,23.12,-6.2],[16,23.12,south]);
  // The end of the landing's slab, which shows once a game has put the bridge away
  G.set('#b0a99d',.9,0,0,15).quad([16,23.61,-6.2],[16,23.61,south],[16,23.12,south],[16,23.12,-6.2]);
  for(const z of [-6.2,south]) {
    wall([16,23.12,z],[20,23.12,z]);
    wall([20,23.12,z],[25,23.06,z]);
  }
  lowerTower(house,pieces.struts,silverRail(house));
  // West projection. Both fascias continue across the angled end.
  const top=26.78, white='#e4e4df';
  for (const [i,[a,b]] of edges(rim).entries()) {
    const A=at(a,floor), B=at(b,floor);
    if(i<2 || i>5) house.set('#b8b2a3',.88,0,0,15).quad(A,B,at(b,22.12),at(a,22.12));
    house.set('#b8b2a3',.88,0,0,15).tri([0,floor,1],B,A)
      .tri([0,22.12,1],at(a,22.12),at(b,22.12));
    if(i<2 || i>5) house.set(blue,.48,.4).bar(at(a,22.04),at(b,22.04),.14,4);
    house.set(blue,.48,.4).bar([0,21.92,0],at(a,21.92),.15,4);
    if(i<2 || i>5) {
      if(i!==9) silverRail(house)(A,B);
      continue;
    }
    house.set(white,.62,.15).tri([-6.5,top,2],at(b,top),at(a,top))
      .tri([-6.5,25.99,2],at(a,25.99),at(b,25.99));
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.19);
    const inset = p => between(p,[-6.5,2],.048);
    for(let j=0;j<n;j++) {
      const l=between(a,b,j/n),r=between(a,b,(j+1)/n),u=inset(l),v=inset(r);
      for(const [lo,hi,y] of [[21.9,22.77,22.77],[25.99,top,25.99]]) {
        house.set(white,.64,.13).quad(at(l,lo),at(r,lo),at(r,hi),at(l,hi))
          .quad(at(l,y),at(r,y),at(v,y),at(u,y));
        house.set('#a6a9aa').bar(at(l,lo),at(l,hi),.012);
      }
      if(i===5 || i===2 || (i===4 && j===n-1)) {
        house.set(white,.67,.16).quad(at(l,22.75),at(r,22.75),at(r,26),at(l,26));
      } else {
        house.set(j%2?'#476266':'#465e62',.18,.46).quad(at(u,22.75),at(v,22.75),at(v,23.54),at(u,23.54));
        house.set(j%2?'#668487':'#617e80',.24,.37).quad(at(u,23.54),at(v,23.54),at(v,26),at(u,26));
        house.set('#34464b',.37,.55).bar(at(u,22.75),at(u,26),.042)
          .bar(at(u,25.64),at(v,25.64),.026);
      }
    }
    for(const p of [a,b]) house.set(white).bar(at(p,22.56),at(p,26.1),.12);
  }
  house.set('#c9cccb').box(-8.4,26.95,3.7,1.38,.38,1.12);
  entrance(house,pieces.canopy);
  for(const geo of every) geo.pop();
}
