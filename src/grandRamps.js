// Eastbound ramps above the rail yard at Grand, references/stripes/interstates.md.
// Each mapped break falls within one continuous rolled slab. Centre
// height, crossfall and two signed distances to the outer parapets.
import { deckShapes, sampleDeck } from './decks.js';
import { parapets } from './i40.js';
import { paintChevrons } from './henleyGores.js';

const profiles = [
  {
    start:[-8732,-7942], join:[-5675,-3990], end:[-4716,-3462], count:86, first:72,
    rows:[
      [33.45, .032,-5.60,4.54], [33.44, .034,-5.84,4.64],
      [33.41, .023,-5.82,4.48], [33.40, .017,-6.11,4.33],
      [33.41, .014,-6.13,4.20], [33.35, .004,-6.16,4.24],
      [33.31,-.003,-6.23,4.14], [33.30,-.010,-6.10,4.13],
      [33.30,-.018,-6.06,4.17], [33.27,-.019,-6.04,4.24],
      [33.22,-.019,-6.07,4.21], [33.16,-.018,-6.05,4.20],
      [33.11,-.017,-6.10,4.19], // join
      [33.04,-.017,-6.04,4.16], [33.00,-.017,-6.11,4.12],
      [32.96,-.019,-6.06,4.31], [32.93,-.019,-6.06,4.23],
      [32.89,-.021,-6.13,4.19], [32.85,-.022,-6.01,4.18],
      [32.75,-.021,-6.08,4.21], [32.61,-.018,-6.06,4.11]
    ]
  },
  {
    start:[-6632,-5187], join:[-5571,-4130], end:[-4679,-3519], count:26, first:10,
    rows:[
      [28.66,.030,-5.78,4.37], [29.00,.032,-5.93,4.14],
      [29.34,.031,-6.31,4.01], [29.65,.035,-5.85,4.15],
      [29.99,.036,-6.04,4.16], [30.35,.038,-5.97,4.19],
      [30.70,.037,-5.97,4.21], [31.02,.034,-6.04,4.02],
      [31.32,.034,-6.19,3.87], [31.60,.034,-6.49,3.76],
      [31.90,.034,-6.80,3.41], [32.15,.032,-6.90,3.36],
      [32.37,.037,-6.60,3.58], [32.55,.037,-6.47,3.83],
      [32.69,.037,-6.36,3.83], // join
      [32.80,.035,-6.23,3.89], [32.89,.029,-6.29,3.97],
      [32.95,.025,-6.39,3.80], [32.97,.022,-6.53,3.70],
      [32.95,.017,-6.66,3.68], [32.89,.012,-6.29,3.83],
      [32.80,.004,-6.23,4.34], [32.69,-.001,-5.68,4.50]
    ]
  }
];

const match = ([p,w,c], [x,z], [u,v], n) => w===56 && c===0 &&
  p.length===3*n && p[0]===x && p[1]===z && p.at(-3)===u && p.at(-2)===v;
const blend = (a,b,t) => a+(b-a)*t;
export const grandSection = (d,i) => d.grand && i>=d.grand.first && i<d.grand.last;

// At the end of the paired parapets the pavement carries on under
// six chevrons. All distances below use the south ramp's normal.
// Height, crossfall, north exterior, shared seam, south exterior,
// left and right edges of the painted gore.
const join = 9;
const tail = [
  [32.44,-.018,-17.09,-6.26,4.23,-9.25,-3.39],
  [32.24,-.018,-16.31,-5.95,4.07,-8.56,-3.45],
  [32.03,-.017,-15.41,-5.63,4.06,-7.98,-3.52],
  [31.83,-.018,-14.80,-5.33,4.02,-7.43,-3.56],
  [31.59,-.017,-14.18,-5.04,4.00,-6.85,-3.62],
  [31.34,-.014,-13.43,-4.75,3.98,-6.26,-3.64],
  [31.04,-.019,-12.48,-4.46,3.95,-5.70,-3.65],
  [30.67,-.026,-11.80,-4.17,3.86,-5.05,-3.50],
  [30.25,-.033,-11.10,-3.88,4.15,-4.58,-3.16]
];

function unite(south,north) {
  south.grand.inner = -1;
  north.grand.inner = 1;
  for (const d of [south,north]) {
    d.grand.last = d.P.length-1;
    d.grand.center = [];
  }
  for (const [j,[y,m,lo,seam,hi,left,right]] of tail.entries()) {
    const i = j+join, [x,,z] = south.P[i], [u,w] = south.side[i];
    const [a,,b] = north.P[i], across = (a-x)*u+(b-z)*w;
    // Project the two mapped axes onto one survey section. The seam
    // is then the same 3D segment for both triangulations.
    south.P[i] = [x,y,z];
    north.P[i] = [x+u*across,y+across*m,z+w*across];
    north.side[i] = south.side[i];
    south.roll[i] = north.roll[i] = m;
    north.lo[i] = lo-across;
    north.hi[i] = seam-across;
    south.lo[i] = seam;
    south.hi[i] = hi;
    north.grand.center[i] = left-across-1.85;
    south.grand.center[i] = right+1.85;
  }
  // At the abutment retain both mapped lane locations and heights.
  const i = south.grand.last;
  const [x,y,z] = south.P[i], [a,h,b] = north.P[i], width = Math.hypot(a-x,b-z);
  north.side[i] = south.side[i] = [(x-a)/width,(z-b)/width];
  north.roll[i] = south.roll[i] = (y-h)/width;
  south.lo[i] = -width/2;
  north.hi[i] = width/2;
  south.grand.center[i] = 1.85-width/2;
  north.grand.center[i] = width/2-1.85;
}

export const grandJoint = (d,i,s) => d.grand?.inner===s && i>=join;

function rails(g,a,b) {
  const {first} = a.grand, {inner,last} = b.grand;
  const slab = {};
  for (const key of ['P','side','roll','lo','hi'])
    slab[key] = a[key].slice(first).concat(b[key].slice(1,last+1));
  // Each run has only its two exposed end caps.
  for (const side of [-1,1])
    parapets(g,slab,.018,(_,s)=>s===side,a.P.length-first-1+(side===inner ? join : last));
}

export function grandSpans(decks, g) {
  const spans = profiles.flatMap(({start,join,end,count})=>[
    decks.find(d => match(d.src,start,join,count)),
    decks.find(d => match(d.src,join,end,19))
  ]);
  if (spans.some(d => !d)) return [];

  for (const [k,{count,first,rows}] of profiles.entries()) {
    const a = spans[2*k], b = spans[2*k+1];
    const [x,,z] = a.P.at(-2), [u,,v] = b.P[1], len = Math.hypot(u-x,v-z);
    a.side[count-1] = b.side[0] = [(z-v)/len,(u-x)/len];
    for (const d of [a,b]) {
      // The head of the long span has its own profile at Callaway.
      d.roll ??= [];
      d.axis ??= d.P.slice();
      d.grand = d===a ? {first,last:count-1} : {first:0,last:join};
      for (let i=d.grand.first; i<=d.grand.last; i++) {
        const j = (d===a ? i : i+count-1)-first-1;
        if (!rows[j]) continue; // unchanged terminal section
        const [h,m,lo,hi] = rows[j], [x,y,z] = d.P[i];
        const t = Math.min(1,(j+1)/3);
        d.P[i] = [x,blend(y,h,t),z];
        d.roll[i] = t*m;
        d.lo[i] = blend(d.lo[i],lo,t);
        d.hi[i] = blend(d.hi[i],hi,t);
      }
      // The most distant parapet is 6.9 m from the axis.
      for (let k=0;k<4;k++) d.box[k] += k%2 ? 3 : -3;
    }
  }
  const [a,b,c,d] = spans;
  unite(b,d);
  if (g) {
    rails(g,a,b);
    rails(g,c,d);
  }
  return spans;
}

function local(decks = []) {
  return deckShapes(decks.filter(src => profiles.some(({start,join,end,count}) =>
    match(src,start,join,count) || match(src,join,end,19)))).D;
}

export function grandSurface(W) {
  const decks = local(W.city.decks);
  const old = new Map(decks.map(d => [d.src,deckShapes([d.src]).D[0]]));
  const spans = grandSpans(decks);
  const sample = (d,{first,last},fn) => sampleDeck({...d,P:d.P.slice(0,last+1)},first,fn);
  for (const d of spans) sample(old.get(d.src),d.grand,(k,y)=>{
    if (Math.abs(W.surf[k]-y)<.35)
      W.surf[k] = W.groundAt((k%1024)*2-1023,(k>>10)*2-1023);
  });
  for (const d of spans) sample(d,d.grand,(k,y)=>{ W.surf[k] = Math.max(W.surf[k],y); });
}

export function grandRibbons(decks) {
  return new Map(grandSpans(local(decks)).map(d => [d.src[0],d]));
}

// The four one-way polylines were resampled at equal stations. Use
// the same edge vectors and crossfall at the two ends of each joint.
export function grandRibbon(d,t,v,x,y,z) {
  const q = t*(d.P.length-1), {first,last} = d.grand;
  if (q<first || q>last) return [x,y,z];
  const i = Math.min(Math.floor(q),last-1);
  const point = j => {
    const [X,Y,Z] = d.P[j], [u,w] = d.side[j];
    const gain = first ? Math.min(1,(j-first)/3) : 1;
    const center = d.grand.center?.[j] ?? (d.lo[j]+d.hi[j])/2;
    const off = center + v*(1+gain*.30/1.55);
    return [X+u*off,Y+.09+off*(d.roll[j]??0),Z+w*off];
  };
  const a = point(i), b = point(i+1);
  return a.map((value,k) => blend(value,b[k],q-i));
}

// The painted gore closes on the deck. The two mapped approaches
// continue separately for a further 57 m. Ease the paint back to
// those axes as soon as their inner lines would meet.
export function grandExit(r) {
  if (r.br || !r.one || r.w!==4.6 || r.p[1][0]!==-422.8 || r.p[1][1]!==-316.9) return 0;
  const [x,z] = r.p[0];
  if (x===-471.6 && z===-346.2) return 1;
  if (x===-467.9 && z===-351.9) return -1;
  return 0;
}

export function grandExitPoint(side,s,v,x,z) {
  const length = Math.hypot(3.7,5.7), t = Math.min(1,s/31);
  const d = (side+v/1.55)*1.85/length;
  return [blend(-469.75-3.7*d+5.7*s/length,x,t),
          blend(-349.05+5.7*d+3.7*s/length,z,t)];
}

// Widths decrease along the taper. The last two arms are shorter
// than the 2025 pixel smear to keep them within the two edge lines.
const bars = [
  [-511.0,-377.50,-513.75,-376.25,-513.47,-373.90],
  [-506.2,-374.10,-508.33,-373.42,-507.80,-370.64],
  [-501.0,-370.50,-503.42,-370.33,-502.94,-367.92],
  [-496.2,-367.20,-498.25,-367.08,-497.99,-364.99],
  [-491.25,-364.03,-493.00,-363.83,-492.65,-362.51],
  [-486.52,-360.80,-488.00,-360.50,-487.60,-359.69]
];

export function grandPaint(ribbons,vert) {
  const south = [...ribbons.values()].find(d=>d.grand.inner===-1);
  if (!south) return;
  const grade = (x,z) => {
    for (let i=join; i<south.grand.last; i++) {
      const [a,y,b] = south.P[i], [u,h,v] = south.P[i+1];
      const t = ((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2);
      if (t>1 && i<south.grand.last-1) continue;
      const [nx,nz] = south.side[i];
      return blend(y,h,t) + blend(south.roll[i],south.roll[i+1],t)*((x-a)*nx+(z-b)*nz) + .044;
    }
  };
  paintChevrons(new Set([bars]),(x,y,z,[d,s,w],b)=>vert(x,y,z,[d,s,w,-.75],b),grade);
}
