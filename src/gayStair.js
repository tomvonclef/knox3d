import { deckShapes } from "./decks.js";
import { stairSign } from './stairSign.js';
// East side of North Gay. Local x points toward Jackson Terminal,
// z back toward Jackson Avenue. The nine runs share four landings
// in plan. Keep the heights distinct for people passing underneath.
const angle = Math.atan2(.64,.768), c = Math.cos(angle), s = Math.sin(angle);
const offset = 9.45 + 1.8; // Align the outer landing edge with the deck.
const point = (x,z) => [-8+c*(offset+x)+s*(z-9.85),-682.7-s*(offset+x)+c*(z-9.85)];
export function stairFootprint(x,z) {
  // Keep the same 2.5 m buffer on each side of the asymmetric runs.
  const u=(x+8)*c-(z+682.7)*s-offset;
  return u > -1.8-2.5 && u < 2.3+2.5 &&
    Math.abs((x+8)*s+(z+682.7)*c+9.85)<4.8;
}

// The top landing flares toward Jackson. Use the same opening for the
// visible parapet and its walking boundary on the second bridge segment.
const flare=.54;
const openingIntervals=[[0,.24-flare/6.08],[.49,1]];
export function gayStair(g) {
  const decks = [], walls = [], base = 23.68, top = 30.64, rise = (top-base)/9;
  const concrete = '#aa9280', metal = '#1b2028';
  const [X,Z] = point(0,0);
  g?.push(X,0,Z,0,angle,0);
  const box = (x,y,z,w,h,d,col=concrete) => g?.set(col,.83,0,0,5).box(x,y,z,w,h,d);
  const line = (a,b,r) => g?.set(metal,.52,.35).bar(a,b,r,8);
  const world = ([x,y,z]) => { const [u,v] = point(x,z); return [u,y,v]; };
  const deck = (a,b,width=1.5) => decks.push([...world(a),...world(b),width]);
  function rail(a,b,entry=false) {
    const [x,y,z] = a, dx=b[0]-x, dy=b[1]-y, dz=b[2]-z;
    const p = (t,h) => [x+t*dx,y+t*dy+h,z+t*dz];
    const n = entry ? Math.round(Math.hypot(dx,dz)/.11) : Math.ceil(Math.hypot(dx,dz)/.14);
    for (let j=0;j<=n;j++) line(p(j/n,-.06),p(j/n,1.04),j===0||j===n?.026:.014);
    for (const h of (entry ? [.055,1.04] : [.82,1.04])) line(p(0,h),p(1,h),.025);
    walls.push([...point(x,z),...point(b[0],b[2]),Math.min(y,b[1]),1.05+Math.abs(dy)]);
  }
  box(0,27.47,0,1.6,8.6,1.6);
  if (g) paintedHead(g,top);
  const corners = [[1,1],[-1,1],[-1,-1],[1,-1]];
  const centre=u=>u<0?-1.3:1.55;
  for (let i=0;i<=9;i++) {
    const [u,v] = corners[i%4], y=base+rise*i, x=centre(u), z=v*1.55;
    const extra=i===9?flare:0, width=u<0?1:1.5, outer=u*(.8+width);
    box(x,y-.15,z+extra/2,width,.3,1.5+extra,tiles[i]);
    if (i>0) box(x,y-.32,z,.42,.05,.28,'#ece1c6');
    if (i!==0 && i!==9) rail([outer,y,.8*v],[outer,y,2.3*v]);
    rail([.8*u,y,2.3*v+extra],[outer,y,2.3*v+extra]);
    if(extra) rail([-.8,y,2.3],[-.8,y,2.3+extra]);
    if (i===9) break;
    const dx=i%2?0:-u, dz=i%2?-v:0;
    const span=dx?1.5:width;
    const p=(t,d=0,h=0)=>[dx?u*(.8-1.6*t):x+u*d,y+t*rise+h,z+dz*(.75+1.6*t)+v*d*Math.abs(dx)];
    deck([x,y,z],p(0),span);
    deck(p(0),p(1),span);
    deck(p(1),[dx?centre(-u):x,y+rise,z+3.1*dz],span);
    for(let j=0;j<5;j++) {
      const [a,b,f]=p((j+.5)/5);
      box(a,b+rise/10-.18,f,dx?.32:span,.36,dx?1.5:.32,tiles[i]);
      g?.set(i===8 ? '#60aed2' : tiles[i]).box(a,b+rise/10+.004,f,dx?.315:span-.01,.009,dx?1.49:.315);
    }
    // Sloping soffit and the continuous strip underneath each run.
    if (g) {
      const [a,b,f]=p(.5,0,-.37), pitch=Math.atan2(rise,1.6);
      g.push(a,b,f,0,Math.atan2(-dz,dx),0);
      g.set('#635869').box(0,0,0,Math.hypot(1.6,rise),.13,span-.01,0,0,pitch);
      g.set('#fff0cd',.4,0,1.6).box(0,-.08,0,Math.hypot(1.6,rise),.032,.055,0,0,pitch);
      g.pop();
    }
    rail(p(0,span/2),p(1,span/2));
    // The inner tube follows the painted wall. Offset the fixing arm
    // below the grip, with a round flange seated against the wall.
    const anchor=(t,d,h)=>{
      const a=p(t,d+.75-span/2,h);
      if(i===8) { a[0]+=.36*t; a[1]-=.085; }
      return a;
    };
    const grip=t=>anchor(t,-.66,.9);
    line(grip(0),grip(1),.024);
    for(const t of [.13,.87]) {
      const elbow=anchor(t,-.66,.815);
      line(grip(t),elbow,.012);
      line(elbow,anchor(t,-.733,.815),.012);
      line(anchor(t,-.712,.815),anchor(t,-.759,.815),.043);
      g?.sph(...elbow,.014,8,6);
    }
    if(i===8) {
      // Level lead-in from the signed guard to the first descending tread.
      const bend=grip(1), end=[-.8,bend[1],bend[2]];
      line(end,bend,.024);
      line(end,[-.8,bend[1],.8],.024);
      for(const q of [end,bend]) g?.set(metal,.52,.35).sph(...q,.024,12,8);
    }
  }
  // Concrete stays on the bridge. Only the steel guard runs to the pillar.
  if(g) {
    g.set('#5175b4').box(-1.68,top+.005,1.55+flare/2,.21,.012,1.48+flare);
    for (let i=0;i<4;i++) g.set('#d1f0e8').box(-1.48+i*.096,top+.005,2.11,.042,.012,.32);
  }
  deck([-1.3,top,1.55],[-3.3,top,1.55]);
  rail([-.8,top,.8],[-1.8,top,.8],true);
  deck([-1.8,top,1.55+flare],[-.8,top,1.55+flare]);
  deck([2.95,base,1.55],[1.55,base,1.55]);
  for (const u of [-1,1]) walls.push([...point(u*.8,-.8),...point(u*.8,.8),23,7.7],
    [...point(-.8,u*.8),...point(.8,u*.8),23,7.7]);
  g?.pop();
  return [decks,walls];
}

const tiles=['#38c5ae','#ed5056','#426cab','#e4aa35','#dfa43d','#35b8b5','#485799','#eabf87','#4487b4','#75e1db'];
function circleDetail(g) {
  g.set('#90d7e6').cyl(-.13,-.012,.824,.042,.005,12,1,Math.PI/2);
}
function paintedHead(g,h) {
  const navy='#283457', pink='#f99398', cream='#ffefd7', blue='#91d9f1', sand='#d6a678';
  g.push(0,h,0);
  // Wrap the painted concrete core, with the peaked cap above the handrail.
  for (let i=0;i<4;i++) {
    g.push(0,0,0,0,i*Math.PI/2,0);
    g.set('#e8c3c0').box(0,-.07,.801,1.6,2.48,.007);
    const band=(col,d,low,high)=>{
      for(let j=1;j<low.length;j++) {
        const p=(a,k)=>[-.8+1.6*k/(low.length-1),a[k],.806+d];
        g.set(col).quad(p(low,j-1),p(low,j),p(high,j),p(high,j-1));
      }
    };
    const bottom=Array(9).fill(-1.34);
    band(sand,0,bottom,[.65,.59,.62,.8,.74,.87,.97,.92,1.06]);
    band(pink,.003,bottom,[.03,.14,.22,.39,.52,.69,.8,.91,.83]);
    band(blue,.006,[-.84,-.72,-.57,-.63,-.48,-.33,-.42,-.31,-.21],[.05,.2,.35,.48,.39,.62,.74,.72,.61]);
    band(navy,.009,bottom,[-.81,-.74,-.62,-.55,-.63,-.74,-.61,-.7,-.8]);
    for(const x of [-.36,.1,.46]) g.set(cream).box(x,-.83,.819,.08,.14,.007);
    // The blue silhouette also rises above the last landing.
    band(navy,.015,bottom,[-.24,-.16,-.07,.06,.12,.09,-.03,-.08,-.17]);
    // Pale blue field and the smaller pink and ivory peaks visible
    // above the top tread in the Jackson-facing close-up.
    if(i===0) {
      band(blue,.018,[0,.06,.17,.26,.19,.21,.15,.21,.12],[.34,.52,.78,.87,.91,.84,.95,.93,.83]);
      band(pink,.021,[0,.02,.07,.11,.12,.1,.02,0,0],[.01,.14,.35,.19,.14,.12,.05,.03,.02]);
      band(cream,.024,[.07,.12,.06,.18,.14,.18,.05],[.08,.13,.19,.44,.22,.29,.14]);
    }
    circleDetail(g);
    lowerPaint(g,i);
    const apex=[0,1.93,0], left=[-.88,1.22,.88], right=[.88,1.22,.88];
    g.set(i%2 ? cream : '#ead3b4').tri(left,right,apex);
    g.set(i%2 ? '#aecae5' : '#f2c6c3').tri([-.48,1.223,.883],[.32,1.223,.883],[0,1.934,0]);
    g.pop();
  }
  g.set('#fff0d4',.45,0,1.4).box(0,1.094,0,1.67,.025,1.67);
  g.set('#60575b').box(0,1.15,0,1.76,.1,1.76);
  g.set('#f0cfba').box(0,1.215,0,1.79,.04,1.79);
  stairSign(g);
  g.pop();
}

// Each interval follows the longitudinal grade. The gap is measured
// from the start of the second deck segment on the terminal side.
export function gayParapet(g,a,b,side,opening,start) {
  const dx=b[0]-a[0], dz=b[2]-a[2], len=Math.hypot(dx,dz);
  const grade=Math.atan2(b[1]-a[1],len);
  g.push(...a,0,Math.atan2(-dz,dx),0);
  function part(from,to,y,w,h,offset,col='#b59e82') {
    const x=(from+to)/2;
    g.set(col,.86,0,0,5).box(x,y+x*Math.tan(grade),side*offset,(to-from)/Math.cos(grade),h,w,0,0,grade);
  }
  const begin=start ? len*.25 : 0;
  part(begin,len,.058,1.31,.145,-.655,'#cbbba7');
  for (const [l,r] of opening ? openingIntervals.map(([l,r])=>[l*len,r*len]) : [[begin,len]]) {
    const left=start||l>0, right=r<len;
    const u=l+(left?.29:0), v=r-(right?.29:0);
    part(l,r,.2,.27,.17,-.09);
    part(l,r,1.055,.29,.18,-.09);
    part(l,r,1.16,.33,.052,-.09,'#d0b89b');
    const n=Math.max(1,Math.round((v-u)/.32));
    for(let j=0;j<n;j++) {
      const t=u+(j+.5)*(v-u)/n;
      part(t-.073,t+.073,.625,.21,.73,-.09);
    }
    for(const t of [left?l+.145:null,right?r-.145:null]) if(t!==null) {
      part(t-.145,t+.145,.635,.33,1.03,-.09);
      part(t-.17,t+.17,.21,.39,.16,-.09);
    }
  }
  g.pop();
}

// Broad fields and silhouettes from the illuminated 2018 east view.
// Occluded returns use the same palette. All offsets are in metres
// from the core centre, relative to the upper landing.
function lowerPaint(g,face) {
  const ink='#242f58', gold='#efa926', coral='#e83d43', teal='#27b8ac', ivory='#ffe5bd';
  const bands=[ink,teal,coral,gold];
  g.set(bands[face]).box(0,-4.19,.803,1.6,5.7,.008);
  function ribbon(col,z,points) {
    for(let i=1;i<points.length;i++) {
      const [y,l,r]=points[i-1], [v,a,b]=points[i];
      g.set(col).quad([l,y,z],[r,y,z],[b,v,z],[a,v,z]);
    }
  }
  const circle=(x,y,r,z,col)=>g.set(col).cyl(x,y,z,r,.003,16,1,Math.PI/2);
  ribbon(ink,.81,[[-7,-.8,.05],[-6,-.8,.65],[-5,-.8,.8],[-4,-.8,.8],[-3,-.8,-.1],[-2,-.8,.65],[-1.34,-.8,.75]]);
  ribbon(ivory,.813,[[-5,-.8,-.45],[-4.5,-.8,.08],[-4,-.8,.76],[-3.6,-.8,.75],[-2,-.8,.55],[-1.34,-.8,.04]]);
  ribbon(gold,.816,[[-7,-.15,.55],[-6,-.5,.7],[-5.4,-.4,.25],[-5.1,-.2,.08]]);
  ribbon(coral,.819,[[-7,-.8,-.44],[-6.3,-.8,-.06],[-5.45,-.8,-.48],[-4.4,-.8,-.63],[-3,-.8,-.59],[-2,-.8,.17],[-1.34,-.8,.2]]);
  ribbon(teal,.822,[[-4.5,-.77,-.25],[-4.1,-.63,.29],[-3.85,-.58,.8],[-3.66,-.52,.8],[-3.42,-.48,.02],[-3.15,-.35,-.06]]);
  ribbon(teal,.824,[[-7,.04,.8],[-6.76,.22,.8],[-6.2,.73,.8]]);
  if (face===1) {
    // Three overlapping profiles on the terminal side.
    for(const [x,y,r] of [[-.17,-2.76,.17],[-.37,-3.05,.15],[.08,-3.25,.22]]) {
      circle(x,y,r+.034,.829,coral);
      circle(x,y,r,.833,ink);
      circle(x+.08,y+.02,.028,.837,ivory);
    }
    g.set(gold).box(.48,-2.9,.84,.37,.064,.005,0,0,-.62);
  }
  for(let i=0;i<8;i++) circle(.35+.27*Math.sin(i*7+face),-4.77-i*.095,.016+i%3*.012,.84,ivory);
}

// Provide the raised footways separately from the 16.5 m carriageway.
// Narrow adjacent strips avoid a gap where riders inset the road edge.
export function gaySidewalks(W) {
  const [src] = W.city.decks.filter(d=>d[3]==='North Gay Street');
  const {P,side} = deckShapes([src]).D[0];
  const runs=[], rails=[];
  for(let i=1;i<P.length;i++) for(const sign of [-1,1]) {
    const p=(j,w)=>[P[j][0]+sign*w*side[j][0],P[j][1]+.13,P[j][2]+sign*w*side[j][1]];
    // End before the transverse Jackson lane at the south abutment.
    const start = w => p(i-1,w).map((v,k)=>i===1 ? v*.75+p(i,w)[k]*.25 : v);
    for(const w of [7.97,8.47,8.97]) runs.push([...start(w),...p(i,w),.52]);
    const a=start(9.36), b=p(i,9.36);
    const along=t=>[0,2].map(j=>a[j]+(b[j]-a[j])*t);
    for(const [l,r] of (sign===1 && i===2 ? openingIntervals : [[0,1]]))
      rails.push([...along(l),...along(r),Math.min(a[1],b[1]),1.06+Math.abs(a[1]-b[1])]);
  }
  return [runs,rails];
}
