import { ShapeUtils, Vector2 } from 'three';

// Volunteer Landing Lane. u follows the long north wall toward the east.
// v runs through the building to the pool. See references/roof-layouts/riverfront.md.
const angle = Math.atan2(12.7,41.9), c = Math.cos(angle), s = Math.sin(angle);
const x0 = 765.3, z0 = 139.1;
const local = (x,z) => [c*(x-x0)-s*(z-z0), s*(x-x0)+c*(z-z0)];
const main = ([[p],,,,seed]) => seed === 498 && p[0] === 7653 && p[1] === 1391;
const shelf = 41.4;
const fans = [7.45,8.97,10.81,12.32,13.66,15.01,16.32,17.55,
  23.78,25.49,27.15,28.88,30.48,32.05,33.9,35.86,37.47];

// The steep inner face stops above a recessed service shelf. The
// cross-gable in the center terminates at the same vertical step.
// [u0, v0, u1, v1, start and end levels, slope along u instead of v].
const slopes = [
  [4.38,-.08,41.12,6.08,38,44.02],
  [4.38,6.08,41.12,8.26,shelf,shelf],
  [4.38,.61,10.29,6.11,43.97,38.06,true],
  [35.2,.61,41.12,6.11,38.05,43.97,true],
  [4.38,8.26,41.12,16.73,shelf,38.65],
  [15.3,-2.9,22.85,6.14,37.98,45.27,true],
  [22.85,-2.9,28.12,6.14,45.27,40.02,true]
];
// Three lower gables run down the shallow slope above the pool.
for (const [u,h] of [[6.91,42.08],[22.87,42.02],[38.77,42.05]]) {
  slopes.push([u-3.52,8.28,u,16.82,h-3.5,h,true],
              [u,8.28,u+3.52,16.82,h,h-3.5,true]);
}
const faces = slopes.map(([a,b,r,t,lo,hi,across]) =>
  [[a,lo,b],[a,across ? lo : hi,t],[r,hi,t],[r,across ? hi : lo,b]]);

// A short hip points out of each end wing toward the side wall.
// The main end ridges continue north to the two side projections.
for (const [sign,u,inner,edge] of [[-1,-5.06,4.38,-13.45],[1,50.82,41.12,57.46]]) {
  const add = (...points) => faces.push(sign<0 ? points : points.reverse());
  const base = 38.8, high = 43.97;
  const ridge = v => [u,high,v];
  const wall = u + sign*5.17;
  const corner = inner - sign*5.17;
  const end = sign<0 ? 8.45 : 34.84;
  // Low flashing around the steep slopes.
  add([edge,base,-6.41],[edge,base,16.88],[u,base,16.88],[u,base,-6.41]);
  add([u,base,-6.41],[u,base,-5.88],[u-sign*5.17,base,-5.88],[u-sign*5.17,base,-6.41]);
  add([u,base,-5.88],[u,base,.61],[end,base,.61],[end,base,-5.88]);
  add([wall,base,-5.08],[wall,base,16.86],ridge(16.86),ridge(-5.08));
  add(ridge(-5.08),ridge(16.86),[u-sign*5.17,base,16.86],[u-sign*5.17,base,-5.08]);
  add([u,base,-4.56],ridge(.61),[inner,high,.61],[inner,base,-4.56]);
  const stop = sign<0 ? end : corner;
  const low = sign<0 ? high-Math.abs(stop-inner) : base;
  const join = [stop,low,low-base-4.56];
  add([inner,base,-4.56],[inner,high,.61],join);
  if (low>base+.01) add([inner,base,-4.56],join,[stop,base,-4.56]);
  add(join,[inner,high,.61],[stop,low,.61]);
  add(ridge(.61),[u,38.62,16.73],[inner,38.62,16.73],[inner,high,.61]);
  const hip = v => [u+sign*6.42,base,v];
  const tip = [u+sign*1.25,high,6.02];
  add(hip(.85),hip(11.19),tip);
  add(hip(.85),tip,ridge(6.02),[u,base,.85]);
  add(hip(11.19),[u,base,11.19],ridge(6.02),tip);
}
const triangles = faces.flatMap(([a,b,d,e]) => e ? [[a,b,d],[a,d,e]] : [[a,b,d]]);

const deck = 22.035;
const onDeck = (u,v) => u>=3.42 && u<=23.62 && v>=16.48 && v<=26.86;

export function landingWalk(x,z) {
  if (x>772 && x<797 && z>147 && z<165) return deckTop(...local(x,z));
}

export function landingResidenceLevels(W) {
  if (!W.city.parts.some(main)) return;
  for (let x=774; x<=794; x+=4) for (let z=150; z<=162; z+=4) {
    const h = landingWalk(x,z);
    if (h !== undefined && W.cost0[W.cell(x,z)]) W.navH[W.cell(x,z)] = h;
  }
  for (let x=749; x<=827; x+=2) for (let z=115; z<=165; z+=2) {
    const [u,v] = local(x,z);
    let top = deckTop(u,v) ?? -Infinity;
    for (const [p,q,r] of triangles) {
      const a = q[0]-p[0], b = q[2]-p[2], d = r[0]-p[0], e = r[2]-p[2];
      const det = a*e-b*d;
      const i = ((u-p[0])*e-(v-p[2])*d)/det, j = (a*(v-p[2])-b*(u-p[0]))/det;
      if (i>=0 && j>=0 && i+j<=1) top = Math.max(top,p[1]+i*(q[1]-p[1])+j*(r[1]-p[1]));
    }
    if (Math.abs(v-6.86)<.39 && fans.some(q => Math.abs(u-q)<.39)) top = shelf+1.04;
    if (Number.isFinite(top)) W.surf[(z+1023)/2*1024+(x+1023)/2] = top;
  }
}

function pitch(g,ring) {
  const draw = loop => loop.length===4 ? g.quad(...loop) : g.tri(...loop);
  g.set(ring.every(p=>p[1]===ring[0][1]) ? '#625e58' : '#a29d95',.91);
  draw(ring);
  const foot = p => [p[0],37.88,p[2]];
  g.set('#c9bdac',.9);
  for (let i=0; i<ring.length; i++) {
    const p = ring[i], q = ring[(i+1)%ring.length];
    g.quad(p,foot(p),foot(q),q);
  }
  draw(ring.map(foot).reverse());
}

export function landingResidence(part,g,units) {
  if (part[4] !== 498) return;
  const p = part[0][0];
  // Retain the original wall footprints under all six roof volumes.
  if (p[0]===7792 && p[1]===1320) return {lid:1,bare:1,y1:37.9};
  if ([7508,8054,7636,7971].includes(p[0])) return {lid:1,bare:1,y1:38.55};
  if (!main(part)) return;
  g.push(x0,0,z0,0,angle);
  for (const face of faces) pitch(g,face);
  for (const u of fans) units.push(['cond',x0+c*u+s*6.86,shelf,z0-s*u+c*6.86,angle,.89,.92]);
  terrace(g);
  g.pop();
  return {lid:1,bare:1,y1:37.9};
}

// Two lobes, the east one turning back toward the apartments.
const basin = [
  [8.2,22],[8.51,20.99],[9.22,20.04],[10.23,19.49],[11.14,19.43],
  [12.71,19.85],[13.97,19.92],[15.11,19.63],[16.63,18.97],[17.71,18.98],
  [18.65,19.3],[19.39,19.96],[19.73,21.02],[19.38,22.27],[18.51,23.12],
  [16.43,23.88],[14.52,24.26],[12.64,24.39],[10.42,24.04],[9.18,23.65],[8.49,23]
];
const water = 21.98;
function deckTop(u,v) {
  if (!onDeck(u,v)) return;
  let inside = false;
  for (let i=0; i<basin.length; i++) {
    const [a,b] = basin[i], [r,t] = basin[(i+1)%basin.length];
    if ((b>v)!==(t>v) && u<a+(v-b)*(r-a)/(t-b)) inside = !inside;
  }
  return inside ? water : deck;
}

function terrace(g) {
  const slab = [[3.42,16.48],[23.62,16.48],[23.62,26.86],[3.42,26.86]];
  const rim = basin.map(([x,z]) => [14+1.062*(x-14),21.7+1.12*(z-21.7)]);
  const ring = loop => loop.map(([a,b]) => new Vector2(a,b));
  g.set('#baac94',.9).box(13.52,21.48,21.67,20.2,.91,10.38);
  g.set('#e0d8c9',.92);
  const vertices = slab.concat(basin).map(([x,z]) => [x,deck,z]);
  for (const [a,b,d] of ShapeUtils.triangulateShape(ring(slab),[ring(basin)]))
    g.tri(vertices[a],vertices[d],vertices[b]);
  for (let i=0; i<4; i++) {
    const [x,z] = slab[i], [a,b] = slab[(i+1)%4];
    g.quad([x,deck,z],[a,deck,b],[a,21.93,b],[x,21.93,z]);
  }
  for (let i=0; i<basin.length; i++) {
    const j = (i+1)%basin.length;
    const point = ([u,v],h) => [u,h,v];
    const a = point(basin[i],deck+.016), b = point(basin[j],deck+.016);
    const p = point(basin[i],water), q = point(basin[j],water);
    g.set('#f2ebe0',.84).quad(a,b,point(rim[j],deck+.016),point(rim[i],deck+.016));
    g.set('#6e9b9a',.5).quad(a,p,q,b);
    g.set('#7dced0',.18,.07).tri([14,water,21.7],q,p);
  }
  // The enclosure appears as a line of high returns on the three
  // exposed sides. Keep a gap on each side nearest the building.
  g.set('#675e53',.52,.24);
  for (const [u,v,a,b,n] of [[3.63,18.39,3.63,26.64,5],[3.63,26.64,23.41,26.64,12],[23.41,26.64,23.41,18.39,5]]) {
    for (const h of [.22,1.04]) g.bar([u,deck+h,v],[a,deck+h,b],.036);
    for (let k=0;k<n;k++) {
      const x=u+(a-u)*k/n, z=v+(b-v)*k/n;
      g.box(x,deck+.52,z,.07,1.04,.07);
    }
  }
  g.box(23.41,deck+.52,18.39,.07,1.04,.07);
}
