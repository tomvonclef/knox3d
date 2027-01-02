// The two mapped ramps share one slab across the lower northbound
// carriageway. USGS cross sections and NAIP views in references/stripes/interstates.md.
import apron from './callawayApron.json' with { type: 'json' };
import { deckShapes, sampleDeck } from './decks.js';
import { parapets } from './i40.js';
import { terrainLine } from './parkwayBend.js';
import { signFrame } from './blackstockFork.js';

const west = ([p,w,c]) => c===0 && w===56 && p.length===258 && p[0]===-8732 && p[1]===-7942;
const east = ([p,w,c]) => c===0 && w===56 && p.length===222 && p[0]===-8684 && p[1]===-7954;

export const hasCallaway = decks => decks?.some(west) && decks.some(east);

// x, z, y, normal towards the east, outside edges and the two inside
// edges measured along that normal. The shared seam first opens at
// the nose of the divider. Ease into the existing downstream slabs.
const sections = [
  [-874.93,-811.43,40.12,.958,-.287,-7.25,7.15,0,0],
  [-872.70,-804,40.42,.960,-.280,-7.68,7.45,0,0],
  [-871.00,-798,40.67,.960,-.280,-7.79,7.82,0,0],
  [-869.20,-792,40.89,.951,-.309,-8.02,8.04,0,0],
  [-867.10,-786,41.10,.941,-.337,-8.49,8.23,0,0],
  [-864.90,-780,41.30,.934,-.358,-8.91,8.42,0,0],
  [-862.50,-774,41.50,.928,-.371,-9.38,8.65,0,0],
  [-860.10,-768,41.69,.923,-.385,-9.86,8.91,0,0],
  [-857.50,-762,41.86,.920,-.391,-10.32,9.24,0,0],
  [-855.00,-756,42.04,.920,-.391,-10.78,9.70,0,0],
  [-852.40,-750,42.21,.920,-.391,-11.04,10.33,0,0],
  [-851.10,-746.8,42.29,.919,-.395,-11.16,10.75,0,0],
  [-847.10,-738,42.48,.912,-.410,-11.49,11.70,-1.31,1.98],
  [-844.50,-732,42.59,.918,-.398,-11.56,12.61,-1.50,2.95],
  [-841.90,-726,42.70,.918,-.398,-11.38,14.16,-1.38,3.68]
];
const split = 11, end = sections.length;

export function callawaySpans(decks) {
  const pair = [west,east].map(match => decks.find(d => match(d.src)));
  if (pair.some(d => !d)) return [];
  pair.forEach((d, j) => {
    d.inside = j ? 1 : -1;
    d.roll = [];
    d.axis = d.P.slice();
    sections.forEach(([x,z,y,u,v,a,b,c,e], i) => {
      const [lo,hi] = j ? [e,b] : [a,c], offset = (lo+hi)/2;
      d.side[i] = [-u,-v];
      d.P[i] = [x+u*offset, y-.046*offset, z+v*offset];
      d.lo[i] = -(hi-lo)/2;
      d.hi[i] = -d.lo[i];
      d.roll[i] = .046;
    });
    d.box[0] = Math.min(d.box[0], -883);
    d.box[2] = -814;
  });
  return pair;
}

export const callawayJoint = (d,i,s) => d.inside === s && i < end-1;

// The paired parapets begin at a crosspiece behind the crash cushion.
// The slab continues under it until the expansion joint 23 m from the tip.
function divider() {
  const d = { P:[], side:[], lo:[], hi:[], roll:[] };
  for (const [x,z,y,u,v,,,a,b] of sections.slice(split)) {
    d.P.push([x,y,z]);
    d.side.push([-u,-v]);
    d.lo.push(-b);
    d.hi.push(-a);
    d.roll.push(.046);
  }
  return d;
}

function cushion(g,lift) {
  const d = divider();
  const point = (i, w, h) => {
    const [x,y,z] = d.P[i], [u,v] = d.side[i];
    return [x+u*w,y+.046*w+h,z+v*w];
  };
  for (let i=1; i<d.P.length; i++) {
    const edge = h => [point(i-1,d.lo[i-1],h),point(i-1,d.hi[i-1],h),point(i,d.hi[i],h),point(i,d.lo[i],h)];
    const [a,b,c,e] = edge(lift), [A,B,C,E] = edge(-1.5);
    g.set('#89837b',.9);
    if (i>1) g.tri(a,b,c);
    g.tri(a,c,e);
    g.set('#6d685f',.95);
    if (i>1) g.tri(A,C,B);
    g.tri(A,E,C);
    if (i===d.P.length-1) g.set('#b9b1a2',.8).quad(c,e,E,C);
  }
  // Surveyed top levels. The segmentation and sign face are schematic.
  const at = (u,s,h) => [-851.10+.918*u+.398*s,42.29+.019*s-.046*u+h,-746.8-.398*u+.918*s];
  for (let i=0; i<10; i++) {
    const u=-.49+.087*i, w=.48+.095*i;
    g.push(...at(u,i+.25,.35),0,.41, -.046);
    g.set('#55514b',.83).box(0,0,0,w*2,.67,.8);
    g.pop();
    g.set('#a19989',.65).bar(at(u-w,i+.25,.68),at(u+w,i+.25,.68),.076,6);
  }
  g.push(...at(.3,10,.5),0,.41,-.046);
  g.set('#a9a397',.9).box(0,0,0,4,1,.96);
  g.pop();
  for (const u of [-.75,1.22]) g.set('#858782',.7).bar(at(u,10,.6),at(u,10,3.6),.09,6);
  g.push(...at(.25,10,2.93),0,.41);
  g.set('#939891',.7).box(0,0,0,2.6,1.48,.12);
  g.set('#235849',.72).box(0,0,-.075,2.48,1.36,.04);
  g.pop();
}

export function callawayRails(g,d,lift) {
  parapets(g,d,lift,(i,s) => d.inside!==s || i>split,end);
  if (d.inside === -1) {
    cushion(g,lift);
    // Close the high shoulder at the abutment where the embankment
    // falls away beneath the edge of the slab.
    const [x,z,y,u,v,a,b] = sections[0];
    const at = (q,h) => [x+u*q,y-.046*q+h,z+v*q];
    g.set('#aca699',.9).quad(at(a,-1.5),at(a,lift),at(b,lift),at(b,-1.5));
  }
}

export function callawaySurface(W) {
  const list = (W.city.decks ?? []).filter(d => west(d) || east(d));
  if (list.length !== 2) return;
  const {D} = deckShapes(list);
  const sample = (d,emit) => sampleDeck({...d,P:d.P.slice(0,end+1)},0,emit);
  for (const d of D) sample(d,(k,h) => {
    if (Math.abs(W.surf[k]-h)<.42)
      W.surf[k] = W.groundAt((k%1024)*2-1023,(k>>10)*2-1023);
  });
  for (const d of [...callawaySpans(D),divider()]) sample(d,(k,h) => {
    // At the new abutment the pre-baked 2 m cells can sit a few cm
    // higher than the terrain interpolation used by the renderer.
    if (W.surf[k]<h+.15)
      W.surf[k] = Math.max(W.groundAt((k%1024)*2-1023,(k>>10)*2-1023),h);
  });
}

export function callawayGantry(W,g) {
  signFrame(W,g,-876.85,-820.33,Math.PI+.188,8.38,16,48.25,[[-2.36,49.2,3.94],[1.76,49.18,3.89]],.82);
}

export function onCallaway(x,z) {
  if (x < -897 || x > -867 || z < -902 || z > -808) return false;
  let hit = false;
  for (let i=0,j=apron.length-1; i<apron.length; j=i++) {
    const [a,b] = apron[i], [c,d] = apron[j];
    if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) hit = !hit;
  }
  return hit;
}

// Read the upper faces directly, including the short transition back
// to the generic deck. Bridge paint must never follow the road below.
function deckLevel(pair) {
  const triangles = [];
  for (const d of pair) {
    const edge = (i,w) => {
      const [x,y,z] = d.P[i], [u,v] = d.side[i];
      return [x+u*w,y+w*(d.roll[i]??0),z+v*w];
    };
    for (let i=0; i<=end; i++) {
      const a=edge(i,d.lo[i]), b=edge(i,d.hi[i]), c=edge(i+1,d.hi[i+1]), e=edge(i+1,d.lo[i+1]);
      triangles.push([a,b,c],[a,c,e]);
    }
  }
  return (x,z) => {
    let best=Infinity, level;
    for (const [p,q,r] of triangles) {
      const u=q[0]-p[0], v=q[2]-p[2], a=r[0]-p[0], b=r[2]-p[2], det=u*b-v*a;
      const s=((x-p[0])*b-(z-p[2])*a)/det, t=((z-p[2])*u-(x-p[0])*v)/det;
      const outside=Math.max(-s,-t,s+t-1);
      if (outside>=best) continue;
      best=outside;
      level=p[1]+(q[1]-p[1])*s+(r[1]-p[1])*t;
      if (best<=0) break;
    }
    return level;
  };
}

export function callawayPaint(vert, W) {
  const pair = callawaySpans(deckShapes((W.city.decks ?? []).filter(d => west(d) || east(d))).D);
  if (!pair.length) return;
  const ground = terrainLine(vert,W.groundAt), deck = terrainLine(vert,deckLevel(pair));
  const joint = offset => {
    const [x,z,,u,v]=sections[0];
    return [x+u*offset,z+v*offset];
  };
  ground([[-894.647,-900.396],[-892.09,-890.1],[-888.48,-871.2],[-884.56,-847.9],
    [-881.04,-827.1],[-879.56,-819.3],joint(-3.6)],.15);
  ground([[-888.13,-901.44],[-885.08,-891.3],[-881.60,-872.4],[-877.63,-849.3],
    [-873.96,-828.9],[-872.34,-821.1],joint(3.6)],.15,5);
  for (let i=0;i<7;i++) {
    const at = v => [-891.389+v*16.459-.79*Math.sin(v*Math.PI),-900.918+v*89.488];
    ground([at((7+12.2*i)/91),at((10+12.2*i)/91)],.15);
  }
  // Quarter offsets mark deck paint for the texture atlas.
  deck([joint(-3.6), [-877.2, -805.9], [-875.2, -798.0], [-873.2, -791.0],
    [-870.7, -782.0], [-867.1, -770.0], [-863.7, -758.0], [-859.6, -745.9],
    [-855.2, -734.0], [-850.8, -722.7], [-847.24,-712.141]], .15, .75);
  deck([joint(3.6), [-869.5, -808.0], [-866.9, -800.2], [-863.5, -790.8],
    [-859.2, -781.0], [-854.1, -770.6], [-848.5, -760.0], [-842.8, -749.9],
    [-836.3, -739.6], [-834.0, -731.5], [-827.825,-720.169]], .15, 4.75);
  deck([joint(0), [-873.0, -806.1], [-869.8, -796.9], [-866.6, -787.9],
    [-864.2, -781.2]], .15, .75);
  deck([[-864.2, -781.2], [-861.9, -771.6], [-859.1, -764.3], [-856.7, -756.7],
    [-853.2, -747.1], [-849.7, -737.9], [-847.6, -728.5], [-844.55,-713.682]], .15, .75);
  deck([[-864.2, -781.2], [-859.2, -773.4], [-855.9, -766.5], [-851.9, -759.0],
    [-847.3, -750.2], [-842.2, -740.4], [-837.8, -732.1], [-830.216,-718.196]], .15, .75);
  deck([[-863.2, -776.9], [-862.9, -778.2], [-861.9, -777.4]], .4, .75);
  deck([[-861.9, -771.9], [-860.9, -772.9], [-858.8, -772.1]], .4, .75);
  deck([[-859.43, -765.2], [-858.6, -767.2], [-855.4, -765.5]], .4, .75);
  deck([[-857.8, -760.0], [-856.3, -761.7], [-852.5, -760.1]], .4, .75);
  deck([[-855.5, -753.5], [-854.1, -755.8], [-849.4, -753.9]], .4, .75);
  deck([[-853.2, -747.1], [-851.7, -750.3], [-846.4, -748.4]], .4, .75);
}
