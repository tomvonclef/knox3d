// Local x follows the river frontage, z points out over the water.
// Survey, photograph and limits of the reconstruction in references/riverfront/north-bank.md.
import { Geo } from './common.js';

const yaw = .417, floor = 3.68, balcony = 8.5;
const patio = [-19.5, 0, 15.5, 29.8];
const canopyPosts = [-18.8,-12.6,-6.4,-.2];
const rails = [
  [-19.4, 15.6, -19.4, 29.7], [-19.4, 29.7, 0, 29.7],
  [-19.4, 15.6, -10, 15.6], [-2, 15.6, 0, 15.6],
  [.1, 29.7, .1, 31.6], [.1, 31.6, 35.4, 31.6], [35.4, 31.6, 35.4, 15.6]
];

export function calhounPart([rings, , top, , seed]) {
  return seed === 681 && ((top === 84 && rings[0][0] === 3930) ||
    (top === 119 && rings[0][0] === 4240));
}

export function calhounWalk() {
  function point(x, z) {
    return [392.9 + Math.cos(yaw)*x + Math.sin(yaw)*z, 396.1 - Math.sin(yaw)*x + Math.cos(yaw)*z];
  }
  const decks = [patio, [0, 35.5, 15.5, 31.7]].map(([a,b,c,d]) => {
    const [x,z] = point(a,(c+d)/2), [u,v] = point(b,(c+d)/2);
    return [x,floor,z,u,floor,v,d-c];
  });
  const fences = rails.map(([x,z,u,v]) => [...point(x,z), ...point(u,v), floor, 1.05]);
  for (const z of [16.4,28.7]) {
    for (const x of canopyPosts) fences.push([...point(x-.1,z), ...point(x+.1,z), floor, 3.3]);
  }
  for (const [a,b,c,d] of [[-19,13,-10,13],[-19,13,-19,15.5],[-10,13,-10,15.5],[-19,15.5,-10,15.5]]) {
    fences.push([...point(a,b), ...point(c,d), 2.6, 3.9]);
  }
  return [decks, fences];
}

export function calhouns(add) {
  const G = new Geo(), walls = [];
  const green = '#224840', glass = '#16282b', wood = '#653e33', trim = '#422c25';
  const silver = '#c1c4c1', rib = '#999f9d', red = '#bc3535';
  function block(color, a,b, y,h, c,d) {
    G.set(color).box((a+b)/2, (y+h)/2, (c+d)/2, b-a, h-y, d-c);
  }
  // Eave to ridge, including tapered standing seams and a deep edge.
  function sheet(a,b,c,d,color = silver, count = 0) {
    if ((b[2]-a[2])*(d[0]-a[0]) < (b[0]-a[0])*(d[2]-a[2])) [a,b,c,d] = [b,a,d,c];
    const down = p => [p[0],p[1]-.16,p[2]];
    G.set(color,.57,.14).quad(a,b,c,d);
    G.set('#514b43').quad(down(d),down(c),down(b),down(a));
    for (const [p,q] of [[a,b],[b,c],[c,d],[d,a]]) G.set(color).quad(p,down(p),down(q),q);
    for (let i=1; i<count; i++) {
      const at = (p,q) => p.map((n,j) => n+(q[j]-n)*i/count);
      G.set(color === red ? '#972629' : rib).bar(at(a,b),at(d,c),.027);
    }
  }
  function railing(x,z,u,v,y,ornate=false) {
    const len = Math.hypot(u-x,v-z), n = Math.ceil(len/2.1), w = len/n;
    G.push(x,y,z,0,-Math.atan2(v-z,u-x));
    G.set(wood).box(len/2,1,0,len,.09,.14).box(len/2,.14,0,len,.065,.08);
    for (let i=0; i<=n; i++) {
      G.box(i*w,.52,0,.105,1.05,.105);
      if (i===n) break;
      if (ornate && i%4===1) {
        G.bar([i*w,.15,0],[(i+1)*w,.97,0],.055).bar([i*w,.97,0],[(i+1)*w,.15,0],.055);
      } else {
        for (let j=1; j<11; j++) G.box((i+j/11)*w,.55,0,.035,.82,.035);
      }
    }
    G.pop();
  }
  // Main floor, patio, under-deck beams and pier line.
  for (const [a,b,c,d] of [patio,[0,35.5,15.5,31.7]]) block(trim,a,b,floor-.38,floor,c,d);
  for (const v of [21,29]) {
    block('#888379',2,33,2.36,3.3,v-.45,v+.45);
    for (const x of [4,17.75,31]) G.set('#79746d').cyl(x,-.3,v,.58,5.4);
    for (const x of [-18,-12,-6,0]) G.set(trim).cyl(x,-.1,v,.26,6.85);
  }
  for (let x=.5; x<35.5; x+=2) G.set(wood).bar([x,2.45,29.4],[x,3.32,31.5],.12);
  rails.forEach(r => railing(...r,floor));

  // Enclosed cross wing and lower side roofs.
  G.set(green).solidBox(walls, .45, 35.05, .8, 7.45, .65, 15.5);
  G.set(green).solidBox(walls, 3.2, 32.2, 7.45, 11.73, .65, 27.55);
  block(green,35.05,37.45,.7,8,.7,14.8);
  block(green,32.2,35.05,7.45,8.82,.7,14.8);
  block(green,37.45,39.7,.7,7.42,5,14);
  block(silver,37.45,39.9,7.42,7.6,5,14);
  // Keep the unphotographed landward walls plain, with board joints and trim.
  for (let i=0; i<=88; i++) {
    const x = .55+i*.39;
    const h = x>3.2 && x<32.2 ? 11.73 : 7.45;
    G.set('#1c3e38').box(x,(h+3.5)/2,.636,.033,h-3.5,.048);
  }
  G.set(trim).box(17.75,7.38,.58,34.6,.16,.18);
  for (const x of [3.2,32.2]) {
    for (let z=1; z<27.5; z+=.39) G.set('#193934').box(x,10.12,z,.055,3.21,.036);
    G.set(trim).box(x,11.62,14,.24,.22,26.9);
  }
  for (const x of [1,34.5]) {
    for (const z of [16.1,20,24,28,30.5]) G.set(trim).box(x,1.55,z,.31,3.8,.31);
  }
  sheet([0,7.55,15.5],[0,7.55,.4],[3.4,7.75,.4],[3.4,7.75,15.5]);
  sheet([37.6,8.2,.5],[37.6,8.2,15],[32,9.85,15],[32,9.85,.5]);
  for (const x of [3.2,32.2]) {
    G.set(green).tri([x,11.72,.65],[x,14.88,10],[x,11.72,10]);
  }
  sheet([32.65,11.9,.35],[2.65,11.9,.35],[2.65,15,10],[32.65,15,10],silver,54);
  block(rib,3.2,32.2,11.73,14.84,9.87,10);
  for (const [x,z,w] of [[19,5,1.6],[25,3,2.2],[29,3,2.4]]) {
    const h = 12.42+.32*z;
    block(rib,x-w/2,x+w/2,h-1.2,h,z-1,z+1);
    block('#777d79',x-w*.4,x+w*.4,h,h+.08,z-.8,z+.8);
  }

  // The dining room has an opaque backing behind the window frames.
  // Leave the projecting balcony and the gaps between the piers open.
  G.set(glass).solidBox(walls, 1, 34.5, floor, 7.32, 15.5, 30.55);
  block(trim,2.95,32.55,7.32,8.27,15.5,27.55);

  for (let i=0; i<=18; i++) G.set(trim).box(1+33.5*i/18,5.6,30.59,.13,3.84,.15);
  for (const y of [4.15,5.3,6.93]) G.set(wood).box(17.75,y,30.59,33.5,.095,.12);
  for (const x of [1,34.5]) {
    for (let z=16; z<31; z+=2) G.set(wood).box(x,5.6,z,.18,3.84,.14);
  }
  sheet([0,7.32,31.85],[35.5,7.32,31.85],[32.5,8.34,27.4],[3,8.34,27.4],red,87);
  for (const x of [0,35.5]) {
    const p = x===0 ? 3 : 32.5;
    sheet([x,7.32,15],[x,7.32,31.85],[p,8.34,27.4],[p,8.34,15],red,35);
  }
  for (const x of [5,10.1,15.2,20.3,25.4,30.5]) {
    G.push(x,7.6,30.8,Math.atan(1.02/4.45));
    G.set(trim).box(0,0,0,1.47,.09,1.32);
    for (const dx of [-.34,.34]) G.set('#677576',.32).box(dx,.05,0,.6,.06,1.17);
    G.pop();
  }
  block(wood,2,33.4,8.26,balcony,26.9,30.45);
  railing(2,30.35,33.4,30.35,balcony,true);
  for (const x of [2,33.4]) railing(x,27.4,x,30.35,balcony);
  G.set(green).tri([3.2,11.72,27.55],[32.2,11.72,27.55],[17.7,14.88,27.55]);
  G.set(glass,.33).box(17.7,10.21,27.58,24.8,3.42,.11);
  G.tri([5.3,11.92,27.64],[30.1,11.92,27.64],[17.7,14.43,27.64]);
  for (let i=0; i<=12; i++) {
    const x = 5.3+24.8*i/12, h = 14.77-Math.abs(x-17.7)*.212;
    G.set(green).box(x,(h+balcony)/2,27.74,.19,h-balcony,.23);
  }
  for (const y of [9.08,11.54,11.95]) G.set(green).box(17.7,y,27.71,25,.13,.18);
  for (const x of [2.65,32.75]) {
    const a = [x,11.82,28.6], b = [17.7,15,30.85];
    sheet(a,[x,11.82,10],[17.7,15,10],b,silver,37);
    G.set('#e3ded3').bar(a,b,.19);
    G.set(trim).bar([x,11.57,28.52],[17.7,14.75,30.77],.105);
  }
  G.set(silver).bar([17.7,15,10],[17.7,15,30.85],.105);

  // Canopy added after the laser survey. The 2025 aerial shows two rows of lights.
  for (const z of [16.4,28.7]) {
    G.set(trim).box(-9,6.87,z,20,.22,.21);
    for (const x of canopyPosts) G.box(x,5.35,z,.2,3.36,.2);
  }
  for (const z of [16,29.2]) {
    sheet([-19,7.15,z],[1,7.15,z],[1,8.8,22.6],[-19,8.8,22.6],silver,40);
    for (const x of [-14.6,-9,-3.4]) {
      G.push(x,8.02,(z+22.6)/2,Math.atan(1.65/(z-22.6)));
      G.set(rib).box(0,0,0,2.15,.1,1.65);
      G.set('#556668',.35).box(0,.07,0,1.96,.08,1.46);
      G.pop();
    }
  }
  block(green,-19,-10,2.6,6.38,13,15.5);
  sheet([-19.2,6.58,15.8],[-9.8,6.58,15.8],[-9.8,7,12.8],[-19.2,7,12.8],red,21);
  const mesh = add(G,392.9,0,396.1,yaw);
  mesh.name = 'calhouns_on_the_river';
  mesh.userData.solidWalls = walls;
}
