import { ShapeUtils, Vector2 } from 'three';
import { bank, siteRoofs } from './campusRoofs.js';
import { taylor, taylorOutline, west, nearEnd, farEnd, middle, banks, entry, setback } from './taylorPlan.js';

const stone = '#c5b7a5', cap = '#e5decd', tile = '#996e64', membrane = '#babbb8';
const at = ([x,z],y) => [x,y,z];

// Horizontal membrane and exposed returns. The walls below this level
// keep their original window and entrance treatment in city.js.
function deck(G, outline, y, holes = [], base = 39.8) {
  const vectors = ring => ring.map(p => new Vector2(...p));
  const points = outline.concat(...holes).map(p => at(p,y));
  G.set(membrane,.86,0,0,5);
  for (const [i,j,k] of ShapeUtils.triangulateShape(vectors(outline), holes.map(vectors)))
    G.tri(points[i],points[k],points[j]);
  if (y === base) return;
  G.set(stone);
  outline.forEach((a,i) => {
    const b = outline[(i+1)%outline.length];
    G.quad(at(a,base),at(a,y),at(b,y),at(b,base));
  });
}

function wall(G, a, b, base) {
  G.set(stone).quad([a[0],base,a[2]],a,b,[b[0],base,b[2]]);
}

// The north recess drops below the wall heads. Return the raised membrane
// around the outside of the circular screen and leave a low coping in front.
function northRecess(G, outline) {
  const [left,right] = outline.slice(69,71);
  const arc = [];
  for (let i=-6; i<=6; i++) {
    const t = i*Math.PI/20;
    arc.push([-14+5.96*Math.sin(t),-29.75-5.96*Math.cos(t)]);
  }
  const edge = [[left[0],setback],...arc,[right[0],setback]];
  deck(G,[left,right,...edge.slice().reverse()],39.3,[],39.3);
  const inset = [left,...edge,right];
  for (let i=1; i<inset.length; i++)
    wall(G,at(inset[i-1],39.8),at(inset[i],39.8),39.3);
  const angle = Math.atan2(left[1]-right[1],right[0]-left[0]);
  G.set(cap).box(-14.35,39.66,-38.24,10.9,.78,.41,0,angle);
  G.set(stone).box(-14.05,42.6,-36.59,6.1,6.66,1.92);
  G.set(membrane).box(-14.05,45.9,-36.59,6.14,.1,1.94);
  G.set(cap).box(-14.05,46.2,-37.43,6.14,.55,.26);
  for (const x of [-16.98,-11.12])
    G.box(x,46.2,-36.5,.26,.55,1.6);
  return [...outline.slice(25,70),...edge,...outline.slice(70)];
}

// Narrow raised shelf against just the northern part of the gable.
function highWing(G, outline) {
  const start = -20.5, end = 35.9, shelf = 19.7;
  const [[l,y],[m,h],[r,w]] = west;
  const cut = [[-29.5,start],[r,start],[r,end],[l,end],[l,shelf],[-29.5,shelf]];
  deck(G,outline,43.6,[cut]);
  const A = [l,y,start], B = [m,h,start], C = [r,w,start];
  const D = [l,y,end], E = [m,h,end], F = [r,w,end];
  const L = [-29.5,y,start], M = [-29.5,y,shelf], N = [l,y,shelf];
  G.set(tile,.78,0,0,19).quad(A,D,E,B).quad(B,E,F,C);
  G.set(membrane,.86,0,0,5).quad(L,M,N,A);
  for (const [a,b] of [[L,A],[A,B],[B,C],[C,F],[F,E],[E,D],[D,N],[N,M],[M,L]])
    wall(G,a,b,43.6);
  G.set('#79574e').bar(B,E,.105,6);
  G.set(cap).box(-29.4,47.55,-.4,.24,.44,40.2)
    .box(-27.28,47.55,shelf-.12,4,.44,.24)
    .box(-27.28,47.55,start+.12,4,.44,.24);
}

// Four valleys meet the long east-west ridge. Share each valley edge
// with the return pitch instead of running three gables through one another.
function lowWing(G, outline) {
  deck(G,[outline[75],...outline.slice(0,26)],39.8);
  const [[north,deckY],[centre,peak],[south,eave]] = middle;
  const [a,b,c] = nearEnd, [d,e,f] = farEnd;
  const L = [b[0],b[1],centre], R = [e[0],peak,centre];
  const A = [c[0],deckY,north], B = [d[0],deckY,north];
  const C = [c[0],eave,south], D = [d[0],eave,south];
  G.set(tile,.78,0,0,19).quad(A,L,R,B);
  // Short cross gable above the entrance. Split the south slope along
  // its two valleys and close the soffit where it projects past the wall.
  const [l,m,r] = entry;
  const left = [...l,south], right = [...r,south], tip = [...m,16];
  const X = [...l,19.5], Y = [...m,19.5], Z = [...r,19.5];
  G.tri(L,C,left).tri(L,left,tip).tri(L,tip,R).tri(R,tip,right).tri(R,right,D)
    .quad(left,X,Y,tip).quad(tip,Y,Z,right);
  for (const [i,j] of [[D,right],[right,Z],[Z,Y],[Y,X],[X,left],[left,C]])
    wall(G,i,j,39.8);
  G.quad(at([l[0],south],39.8),at([r[0],south],39.8),at([r[0],19.5],39.8),at([l[0],19.5],39.8));
  deck(G,[[c[0],.2],...outline.slice(4,12),[d[0],-2.8],[d[0],north],[c[0],north]],deckY);
  for (const [outer,ridge,inner,P,Q,S,reverse] of [[a,b,c,L,A,C,false],[f,e,d,R,B,D,true]]) {
    const top = -2.8, end = 23.25;
    const T = [...outer,top], U = [...ridge,top], V = [inner[0],deckY,top];
    const X = [...outer,end], Y = [...ridge,end], Z = [...inner,end];
    const face = (...points) => G.set(tile,.78,0,0,19).quad(...(reverse ? points.reverse() : points));
    face(T,X,Y,U);
    face(U,P,Q,V);
    face(P,Y,Z,S);
    for (const [i,j] of [[T,U],[U,V],[Z,Y],[Y,X],[X,T],[S,Z]])
      wall(G,reverse ? j : i,reverse ? i : j,39.8);
    if (!reverse) wall(G,V,[V[0],deckY,.2],39.8);
    G.set('#79574e').bar(U,Y,.09,6);
  }
  G.set('#79574e').bar(L,R,.09,6);
  G.set(stone).box(25.5,42.78,4,3,3.78,4.8);
  G.set(cap).box(25.5,44.7,4,3.18,.13,4.98);
}

function skylight(G, x, z, y, half, rise, yaw) {
  G.push(x,y,z,0,yaw);
  G.set('#827f74').box(0,.08,0,2*half+.16,.2,2*half+.16);
  const apex = [0,rise,0];
  for (let i=0; i<4; i++) {
    const a = [-half,.18,-half], b = [half,.18,-half];
    G.push(0,0,0,0,i*Math.PI/2);
    G.set('#b3c9ca',.32,.27).tri(a,apex,b);
    G.set('#747570').bar(a,apex,half*.035,4,1,true);
    G.pop();
  }
  G.pop();
}

function rotunda(G) {
  G.push(0,0,13.5);
  G.set(stone).cyl(0,42.625,0,8.4,5.75,48);
  G.set(cap).lathe([[8.4,45.5],[8.4,45.95],[8.08,45.95],[8.08,45.5]],48);
  G.set('#918e84').cyl(0,46.43,0,4.25,1.88,40);
  G.set(cap).lathe([[4.25,47.37],[4.25,47.79],[4,47.79],[4,47.37]],40);
  skylight(G,0,0,47.37,2.55,1.73,-.57);
  G.pop();
  for (let i=0; i<7; i++)
    skylight(G,-11.2+i*1.04,-16.95+i*3.07,43.6,1.24,1.02,.33);
}

function equipment(G, plant) {
  // Open service enclosure. The casings and fan arrangement
  // inside the surveyed rim are estimates from the overhead view.
  G.push(-14,0,-29.75);
  G.set(stone).lathe([[6.1,43.6],[6.1,48.95],[5.75,48.95],[5.75,43.6]],40);
  G.set(cap).lathe([[6.18,48.95],[6.18,49.15],[5.68,49.15],[5.68,48.95]],40);
  G.pop();
  plant.push(-14,0,-29.75,0,Math.PI/2);
  for (const z of banks) bank(plant,0,z,43.6,z ? 48 : 49,6.5,2.3,3);
  plant.pop();
  G.set('#8f8e84').box(.3,44.17,-8.4,1.38,1.2,1.38);
  G.set('#dadbd3').cyl(.3,44.9,-8.4,.54,.3);
}

export function taylorRoofs(yard, material, parts) {
  const outline = taylorOutline(parts);
  function draw(G,plant) {
    if (!outline) return;
    highWing(G,northRecess(G,outline));
    lowWing(G,outline);
    rotunda(G);
    equipment(G,plant);
  }
  return siteRoofs(yard,material,[[draw,...taylor]])[0];
}
