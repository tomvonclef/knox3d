// The upper profiles and cooling terrace use the north connector's frame.
// See references/university/the-hill.md for survey sections and estimated details.
import { Mesh, Vector2 } from 'three';
import { Geo } from './common.js';
import { bayAngle, bayPoint, deck, fanCenter, membrane, sections, well } from './northBay.js';
import { span } from './surveyProfiles.js';

const tile = '#b37665', shell = '#bba491', pale = '#d1cec1', steel = '#828886';

// Split off the last wing after the north recess has been cut. Use the
// mapped corners for the lower floor, including the slight taper on the east.
function terrace(G, ring) {
  const southWest = ring.shift();
  const edge = [ring[0],...ring.splice(-2),southWest];
  const at = (i,h) => [edge[i].x,h,edge[i].y];
  G.set('#b3b3ab',.82,0,0,5).quad(at(0,deck),at(3,deck),at(2,deck),at(1,deck));
  for (let i = 0; i < 4; i++) {
    const j = (i+1)%4;
    G.set('#a89987',.8,0,0,15).quad(at(i,24),at(i,deck),at(j,deck),at(j,24));
  }
}

// Cut only the roof triangles. The walls below the well remain opaque.
export function wellRing() {
  return well.map(([u,t]) => new Vector2(...bayPoint(u,t)));
}

function recess(G) {
  const p = (i,y) => [well[i][0],y,well[i][1]];
  G.set('#8d8b83',.82,0,0,5).quad(...well.map((_,i) => p(i,43.65)));
  for (let i=0; i<4; i++) {
    const j=(i+1)%4;
    G.set(shell).quad(p(i,43.65),p(i,membrane),p(j,membrane),p(j,43.65));
  }
  for (const u of [-5.3,-2.4,.5])
    G.set(pale).cyl(u,44,71.3,.24,.73,10);
}

// A gable facing east. The ridge runs back into the adjacent roof plane.
function gable(G, x, t, w, eave, peak, depth) {
  G.push(x,0,t,0,Math.PI/2);
  const A = [-w,eave,0], B = [w,eave,0], C = [0,peak,0], D = [0,peak,-depth];
  const left = [-w,eave,-depth], right = [w,eave,-depth];
  const foot = ([u,,v]) => [u,membrane,v];
  G.set(tile,.78,0,0,19).quad(A,C,D,left).quad(C,B,right,D);
  G.set(shell).tri(A,B,C).quad(foot(A),foot(B),B,A)
    .quad(foot(left),foot(A),A,left).quad(foot(B),foot(right),right,B);
  G.set('#504a46',.82,0,0,17).box(0,eave+.33,.02,w*.72,.82,.08);
  G.set(pale).box(0,eave-.11,.06,w*.85,.12,.18);
  G.pop();
}

export function dabneyRoofs(G, ring) {
  terrace(G,ring);
  G.push(-454,0,439,0,bayAngle);
  recess(G);
  for (const {a,b,profile,across} of sections) {
    const l = across ? a : -b, r = across ? b : -a;
    if (!across) G.push(0,0,0,0,Math.PI/2);
    for (let i=1; i<profile.length; i++) {
      const [p,h] = profile[i-1], [q,k] = profile[i];
      const color = h === k ? '#a77567' : Math.abs(k-h) < 1.65 ? '#b7b6b0' : tile;
      span(G,l,r,p,q,h,k,membrane,color,shell,i===1,i===profile.length-1,
        color === tile ? 19 : 5);
    }
    if (!across) G.pop();
  }
  for (const t of [66.1,73.35,80.6,87.85]) gable(G,22.45,t,2.9,45.74,47.62,6.55);
  for (const t of [103.5,112.3,121.1]) gable(G,-9.4,t,3.04,49.29,51.43,4.85);

  // Short headhouse, vents grouped along the edge of the north recess,
  // and paired ducts beside the mechanical room over the link.
  G.set(shell).box(10.05,47.35,53.25,4.9,4.04,8.5);
  G.set('#626666').box(10.05,49.38,53.25,5.02,.12,8.64);
  for (const x of [-2.1,.4,2.9,5.4]) {
    G.set(steel).cyl(x,46.04,41.6,.36,1.42,10);
    G.set(pale).cyl(x,46.79,41.6,.45,.13,10);
  }
  for (const t of [45.3,47.05]) G.set(pale).box(-11.2,46.13,t,3.1,1.6,1.59);
  for (const x of [15.1,16.6,18.1]) G.set(pale).box(x,46.58,54.4,.9,2.48,3.5);
  for (const u of [7.2,8.65,10.1]) {
    const y = 48.14 + .22*(u-6.55);
    G.set(pale).bar([u,y,62.5],[u,y,79.7],.32,4);
    for (let t=63; t<80; t+=3) G.set(steel).box(u,y,t,.53,.54,.13);
  }
  for (const x of [-2.9,-1.25,.4])
    G.set('#a4a69f').box(x,50.74,86.7,1.47,1.44,2.8);
  // Low deck with the delivery pipe and perimeter shields on the street.
  G.set('#aaa69b').box(19.38,35.82,131.98,17.02,2.12,.32);
  G.set(pale).box(19.38,36.93,131.98,17.07,.135,.43);
  for (const t of [104,110,116,122,128]) {
    G.set(steel).box(25.9,35.14,t,2.3,.77,.37);
    G.set(pale).box(25.9,35.68,t,1.9,.36,.44);
  }
  for (const u of [25.28,26.52])
    G.set('#bfc2b8').bar([u,35.94,102],[u,35.94,130],.27,10);
  G.pop();
}

// Keep the supporting plinth and pipes when a single fan cell is replaced.
export function dabneyPlant(material) {
  const G = new Geo();
  G.push(-454,0,439,0,bayAngle);
  G.set('#747874').box(19,35.17,116.95,6.86,.78,30.5);
  for (let i=0; i<8; i++) {
    const t = fanCenter(i);
    G.set(steel).bar([22.15,37.2,t],[25.25,36,t],.25,8);
    G.roofUnit(() => {
      G.set('#999b92',.65,.18).box(19,38.58,t,7,6.18,3.73);
      for (const side of [-1,1]) {
        G.push(19+side*3.5,38.2,t,0,side*Math.PI/2);
        G.set('#525c5b',.8,0,0,17).quad([-1.7,-2,.01],[1.7,-2,.01],[1.7,2,.01],[-1.7,2,.01]);
        // Folded louvres face out and up, with the rear edges in the panel.
        for (let q=0; q<6; q++) {
          const h = q*.6-1.6;
          G.set('#a2a89f').quad([-1.7,h,.13],[1.7,h,.13],[1.7,h+.16,0],[-1.7,h+.16,0]);
        }
        G.pop();
      }
      // Open tapered stack. The grille sits below the folded rim.
      G.set(pale).cyl(19,42.4,t,1.86,1.5,20,.94,0,0,0,true);
      const point = (j,r,y) => [19 + r*Math.cos(j*Math.PI/10),y,t + r*Math.sin(j*Math.PI/10)];
      for (let j=0; j<20; j++) {
        const a = point(j,1.58,43.15), b = point(j+1,1.58,43.15);
        const c = point(j,1.58,42.94), d = point(j+1,1.58,42.94);
        G.set(pale).quad(point(j,1.86*.94,43.15),a,b,point(j+1,1.86*.94,43.15));
        G.set(steel).quad(a,c,d,b);
        G.set('#424d4e').tri([19,42.94,t],d,c);
      }
      G.set('#98998d').cyl(19,43.09,t,.32,.34,10);
      for (let q=0; q<3; q++)
        G.set(pale).box(19,43.17,t,3.4,.07,.1,0,q*Math.PI/3);
    });
  }
  G.pop();
  const mesh = new Mesh(G.done(),material);
  mesh.name = 'dabney_cooling_terrace';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
