import { Geo, rng } from './common.js';
import { east, south, heslerHeight, stairCentre, stairRuns, parapets, landings, eastHeight, eastCentre } from './heslerPlan.js';

const brick = g => g.set('#924f3c',.89,0,0,27);
const stone = g => g.set('#e5d7bb',.86,0,0,15);
const trim = g => g.set('#d2c5a7',.67);
const dark = g => g.set('#3d3733',.62,.21);
const sides = [-1,1];

function windows(g,x,y,count,width,height,z,transom=true) {
  const pitch = width/count;
  stone(g).box(x,y,z,width+.16,height+.18,.132);
  for (let j=0;j<count;j++) {
    const u=x+(j-(count-1)/2)*pitch;
    g.set(j%3===0?'#343537':'#292727',.18,.37).box(u,y,z+.079,pitch-.106,height-.08,.035);
    if (transom) trim(g).box(u,y+height*.175,z+.112,pitch-.052,.104,.089);
  }
  stone(g).box(x,y-height/2-.072,z+.075,width+.274,.121,.181);
}

function gable(g,x,w,z) {
  const crown=53.58, base=52.66;
  brick(g).box(x,45.49,z-.35,w,14.34,.7);
  g.tri([x-w/2,base,z],[x+w/2,base,z],[x,crown,z]);
  for (const d of sides) {
    dark(g).quad([x,crown,z],[x+d*w/2,base,z],[x+d*w/2,base,z-3.7],[x,crown,z-3.7]);
    stone(g).bar([x, crown,z],[x+d*w/2,base,z],.113,4);
    brick(g).tri([x+d*w/2,base,z],[x+d*w/2,base,z-3.7],[x+d*w/2,49.7,z]);
    stone(g).box(x+d*(w/2-.09),52.57,z,.21,.26,.21);
  }
  windows(g,x,51.63,3,2.055,1.37,z+.012,false);
}

function eastEntry(g) {
  g.push(-eastCentre,0,0);
  for (const [a,b] of [[0,15],[15,17]]) {
    const p=(x,v,h=0)=>[x,eastHeight(v)+h,v];
    stone(g).quad(p(-2.06,a),p(-2.06,b),p(2.06,b),p(2.06,a));
    for(const x of [-2.06,2.06]) stone(g).quad(p(x,a),p(x,b),p(x,b,-.48),p(x,a,-.48));
  }
  brick(g).box(0,39,6.4,4.08,6.96,12.8);
  for(const d of sides) {
    brick(g).box(d*1.86,eastHeight(6.4)+.21,6.4,.38,1.3,12.8,Math.atan(.019));
    stone(g).box(d*1.86,eastHeight(6.4)+.914,6.4,.46,.11,12.8,Math.atan(.019));
  }
  brick(g).box(0,42.004,-.21,4.09,16.6,.98);
  for(const d of sides) {
    stone(g).box(d*1.14,43.66,.327,.24,1.86,.244);
    dark(g).box(d*.501,43.73,.34,.977,2.01,.11);
  }
  for(let j=0;j<24;j++) {
    const arch=(i,r,z)=>[Math.sin(i)*r,44.54+Math.cos(i)*r,z];
    const a=(j-12)*Math.PI/24,b=(j-11)*Math.PI/24;
    dark(g).tri([0,44.54,.391],arch(a,1.055,.393),arch(b,1.055,.393));
    stone(g).quad(arch(a,1.04,.41),arch(b,1.04,.41),arch(b,1.26,.49),arch(a,1.26,.49));
  }
  windows(g,0,48.71,3,2.03,1.97,.298);
  g.pop();
  // The taller brick laboratory has paired lights and a projecting bay.
  brick(g).box(-53.49,44.72,1.245,27.99,19.16,.684);
  for(const d of sides) {
    const x=-53.49+d*8.63;
    for (const dx of [-3.09,0,3.09]) {
      for (const y of [41.654,45.208,48.71,52.29]) windows(g,x+dx,y,2,1.415,1.976,1.618);
    }
  }
  brick(g).box(-53.49,44.71,1.76,6.91,19.2,.811);
  for(const y of [41.654,45.208,48.71,52.29]) windows(g,-53.49,y,4,3.19,2.06,2.183);
  dark(g).box(-53.49,54.22,1.68,28,.2,.36);
}

function carving(g,x,y,z,r) {
  const p=(a,k)=>[x+r*k*Math.cos(a),y+r*k*Math.sin(a),z];
  for(let i=0;i<18;i++) {
    const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
    const k=t=>1+.25*Math.sin(5*t);
    const inner=t=>[x+r*k(t)*Math.cos(t),y+r*k(t)*Math.sin(t),z-.078];
    g.set('#8e795e',.89).quad(inner(a),inner(b),p(b,k(b)),p(a,k(a)));
    if(y<48) g.set('#ae9676',.86).tri([x,y,z-.014],p(a,k(a)),p(b,k(b)));
    stone(g).quad(p(a,k(a)),p(b,k(b)),p(b,1.56),p(a,1.56));
  }
}

function entrance(g,x) {
  g.push(x,0,.25);
  const floor=heslerHeight(.45);
  stone(g).box(0,floor+2.025,0,3.56,4.15,.27);
  dark(g).box(0,floor+1.09,.162,2.432,2.24,.08);
  for (const d of sides) {
    g.set('#553831',.68).box(d*.487,floor+1.021,.21,.957,2.045,.068);
    for (const i of [-1,0,1]) for (const h of [.728,.986,1.244,1.502,1.76]) {
      g.set('#29292b',.21,.24).box(d*.487+i*.234,floor+h,.258,.205,.221,.03);
    }
    g.set('#ba9450',.4,.64).box(d*.092,floor+.993,.321,.045,.337,.069);
  }
  const arch=(t,r,z)=>[Math.sin(t)*r,floor+1.597+Math.cos(t)*(1-.22*Math.abs(Math.sin(t)))*r,z];
  for (let j=-12;j<12;j++) {
    const a=Math.PI*j/24,b=Math.PI*(j+1)/24;
    dark(g).tri([0,floor+1.599,.199],arch(a,1.22,.2),arch(b,1.22,.2));
    for (let i=0;i<4;i++) {
      const r=1.197+i*.11,z=.252+i*.036;
      g.set('#997f62',.88).quad(arch(a,r,z-.014),arch(b,r,z-.014),arch(b,r+.026,z+.018),arch(a,r+.026,z+.018));
      stone(g).quad(arch(a,r+.026,z+.018),arch(b,r+.026,z+.018),arch(b,r+.111,z+.022),arch(a,r+.111,z+.022));
    }
  }
  for (const d of sides) for(let i=0;i<4;i++) stone(g).box(d*(1.252+i*.11),floor+.79,.23+i*.036,.11,1.614,.111);
  for(const d of sides) stone(g).box(d*1.438,floor+4.22,.023,.576,.711,.269);
  dark(g).bar([0,floor+3.78,.178],[0,floor+3.5,.747],.052,6);
  // This mesh uses the shared landmark material, with additive emission.
  // Keep the small luminous centre distinct from the four amber panes.
  g.set('#bb721c',.34,.13,.71).cyl(0,floor+3.193,.742,.168,.512,4,1.235,0,Math.PI/4,0);
  for (const d of sides) {
    g.set('#fff3bc',.25,.05,2.1).sph(.134*d,floor+3.212,.742,.037,8,5,1.38);
    g.sph(0,floor+3.212,.742+.134*d,.037,8,5,1.38);
  }
  for(const h of [2.914,3.483]) dark(g).cyl(0,floor+h,.742,.196,.072,8);
  dark(g).cyl(0,floor+3.57,.742,.197,.143,4,.25,0,Math.PI/4,0);
  for(const d of sides) {
    for(const e of sides) dark(g).bar([d*.121,floor+2.928,.742+e*.121],[d*.153,floor+3.483,.742+e*.153],.017,4);
    carving(g,d*1.429,floor+4.142,.187,.161);
    for (const i of [0,1]) {
      const u=d*(.281+.562*i);
      carving(g,u,floor+3.704,.234,.175);
      stone(g).box(u,floor+4.012,.217,.559,.241,.094);
    }
  }
  stone(g).box(0,47.053,.025,1.816,.499,.246);
  windows(g,0,48.49,2,1.56,2.44,.018);
  for(const x of [-.391,.391]) {
    g.set('#98abb1',.26,.23).box(x,48.1,.13,.654,1.553,.02);
    for(const u of [-.129,.129]) dark(g).box(x+u,48.1,.148,.012,1.55,.016);
    for(let j=-3;j<=3;j++) dark(g).box(x,48.1+j*.208,.15,.654,.012,.016);
    carving(g,x,49.283,.17,.244);
  }
  g.pop();
}

function north(g) {
  // A continuous base behind the ramp and the two projecting gables.
  brick(g).box(-18.9,41.997,-.193,37.82,16.61,.796);
  for (const x of [-1.72,-9.47]) {
    gable(g,x,2.98,.724);
    for (const y of [41.654,45.208,48.71]) if(x!==-9.47 || y<48) windows(g,x,y,3,1.98,1.968,.74);
  }
  entrance(g,-5.68);
  for (const x of [13.32,17.17,21.02,24.87,28.72,32.57]) {
    for (const y of [41.654,45.208,48.71]) windows(g,-x,y,4,2.79,1.97,.22);
  }
  for (const x of [3.46,15.25,26.79]) {
    dark(g).bar([-x,37,.35],[-x,50.21,.35],.067,7);
    dark(g).box(-x,49.98,.35,.24,.351,.23);
  }
  for (const x of [15.25,22.94]) {
    brick(g).box(-x,51.19,-1.16,1.41,1.5,1.27);
    windows(g,-x,51.408,2,1.108,.912,-.508,false);
    dark(g).box(-x,52.042,-1.271,1.661,.11,1.86);
  }
  stone(g).box(-18.96,42.887,.26,37.9,.17,.243);
  dark(g).box(-18.92,50.17,.245,37.9,.145,.28);
}

// Viewed from the east stairs, the passage is an open arch through a
// brick abutment. Build the curved soffit as well as both elevations.
function passage(g) {
  const left=-7.615, right=-3.745, mid=3.04;
  const arch=(x,t,r)=>[x,39.746+Math.sin(t)*r,mid+Math.cos(t)*r];
  for (const [a,b] of [[0,1.28],[4.8,21]]) {
    brick(g).box(-5.68,38.5,(a+b)/2,3.86,6.8,b-a);
    for (const x of [left,right]) {
      const p=(v,h)=>[x,heslerHeight(v)+h,v];
      brick(g).quad(p(a,-.1),p(b,-.1),p(b,-1.1),p(a,-1.1));
    }
  }
  for (let j=0;j<24;j++) {
    const a=Math.PI*j/24,b=Math.PI*(j+1)/24;
    const l=arch(left,a,1.76),r=arch(left,b,1.76);
    brick(g).quad(l,r,arch(right,b,1.76),arch(right,a,1.76));
    for (const [x,d] of [[left,-1],[right,1]]) {
      const p=arch(x,a,1.76),q=arch(x,b,1.76);
      brick(g).quad(p,q,[x,42.5,q[2]],[x,42.5,p[2]]);
      g.set(j%3?'#844633':'#703c30',.88).quad(arch(x+d*.014,a,1.76),
        arch(x+d*.014,b-.004,1.76),arch(x+d*.014,b-.004,1.99),arch(x+d*.014,a,1.99));
    }
  }
  // Paired lights in the east wall and a door on the lower level.
  g.push(left,0,7.38,0,-Math.PI/2);
  windows(g,0,40.696,2,1.19,1.368,.024,false);
  g.pop();
  stone(g).box(-5.68,39.714,.222,1.82,2.46,.21);
  dark(g).box(-5.68,39.694,.343,1.62,2.32,.09);
  for(const x of [-6.067,-5.293]) g.set('#212021',.26,.24).box(x,40.07,.399,.69,1.24,.032);
  stone(g).box(-5.68,38.45,.85,2.04,.22,1.34);
}

function stairs(g) {
  for(const [a,y,b,h] of landings) {
    const p=(x,v,k)=>[x,k,v], l=-stairCentre-1.237,r=-stairCentre+1.237;
    stone(g).quad(p(l,a,y),p(l,b,h),p(r,b,h),p(r,a,y));
    for (const x of [l,r]) stone(g).quad(p(x,a,y),p(x,b,h),p(x,b,h-1),p(x,a,y-1));
  }
  for(const [a,y,b,h,n] of stairRuns) {
    const step=(b-a)/n;
    for(let i=1;i<=n;i++) {
      const top=y+(h-y)*i/n;
      stone(g).box(-stairCentre,top-.54,a+(i-.5)*step,2.474,1.08,step+.001);
    }
    for(const x of [-stairCentre-1.16,-stairCentre+1.16]) {
      for(const t of [.47,.946]) dark(g).bar([x,y+t,a],[x,h+t,b],.031,6);
      const m=Math.ceil((b-a)/1.5);
      for(let j=0;j<=m;j++) {
        if (j===m && b<16) continue;
        const v=a+(b-a)*j/m, top=y+(h-y)*j/m;
        dark(g).bar([x,top-.23,v],[x,top+.946,v],.036,6);
      }
    }
  }
}

function parapet(g,line) {
  // Miter the cap and wall at the same angle, with different overhangs.
  const angles=line.slice(1).map(([u,v],i)=>Math.atan2(u-line[i][0],v-line[i][1]));
  const station=(i,d,h)=>{
    const prev=angles[Math.max(i-1,0)], next=angles[Math.min(i,angles.length-1)];
    const t=(prev+next)/2, r=d/Math.cos((prev-next)/2);
    const [u,v]=line[i], z=v-r*Math.sin(t);
    return [-u-r*Math.cos(t),heslerHeight(z)+h,z];
  };
  for(const [width,lo,hi,paint] of [[.39,-.84,.814,brick],[.481,.814,.922,stone]]) {
    paint(g);
    const section=i=>[station(i,-width/2,lo),station(i,width/2,lo),station(i,width/2,hi),station(i,-width/2,hi)];
    let prev=section(0);
    g.quad(...prev);
    for(let i=1;i<line.length;i++) {
      const next=section(i);
      for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        g.quad(prev[j],next[j],next[k],prev[k]);
      }
      prev=next;
    }
    g.quad(...prev.reverse());
  }
  for(let i=1;i<line.length;i++) {
    const a=station(i-1,0,1.096), b=station(i,0,1.096);
    const length=Math.hypot(a[0]-b[0],a[2]-b[2]);
    const at=t=>a.map((x,k)=>x+(b[k]-x)*t);
    const start=i===1?.42/length:0,end=i===line.length-1?1-.28/length:1;
    trim(g).bar(at(start),at(end),.026,8);
    const count=Math.ceil((end-start)*length/1.46);
    for(let j=i===1?0:1;j<=count;j++) {
      const [x,y,z]=at(start+(end-start)*j/count);
      trim(g).bar([x,y-.183,z],[x,y,z],.02,6);
    }
  }
}

function bridge(g) {
  passage(g);
  stairs(g);
  // Upward winding. Join the inclined deck to the kerb at grade.
  const p=(x,v,h=0)=>[x,heslerHeight(v)+h,v];
  for (const [a,b] of [[0,23],[23,24.5]]) {
    stone(g).quad(p(-7.62,a),p(-7.62,b),p(-3.74,b),p(-3.74,a));
    for(const x of [-7.62,-3.74]) brick(g).quad(p(x,a),p(x,b),p(x,b,-.34),p(x,a,-.34));
    const dy=heslerHeight(a)-heslerHeight(b);
    g.set('#7d756a',.91).box(-5.68,(heslerHeight(a)+heslerHeight(b))/2-.162,(a+b)/2,
      3.81,.319,Math.hypot(b-a,dy),Math.atan2(dy,b-a));
  }
  // Widen the paved apron to the stair side. Its edge is buried beneath
  // the brickwork until the coping ends.
  const [, [u,a],[s,b]]=parapets[1];
  const edge=[[u+.2,a],[s+.21,b],[s+.21,23],[s+.21,24.5]];
  for(let i=1;i<edge.length;i++) {
    const [x,v]=edge[i-1], [y,w]=edge[i];
    if(i===1) stone(g).tri(p(-x,v),p(-y,w),p(-7.62,w));
    else stone(g).quad(p(-x,v),p(-y,w),p(-7.62,w),p(-7.62,v));
    brick(g).quad(p(-x,v),p(-y,w),p(-y,w,-.65),p(-x,v,-.65));
  }
  for(const line of parapets) parapet(g,line);

}

export function hesler(W,add) {
  const g = new Geo();
  g.r=rng(683);
  north(g);
  eastEntry(g);
  bridge(g);
  const angle=Math.atan2(south,-east);
  g.push(0,0,0,0,Math.atan2(13.2,-7.3)-angle);
  brick(g).box(7.51,41.997,-.121,15.064,16.61,.526);
  for (const x of [2.017,5.656,9.295,12.934]) {
    for (const y of [41.654,45.208,48.71]) windows(g,x,y,4,2.669,1.97,.159);
    if(x<11) {
      brick(g).box(x,51.19,-1.16,1.341,1.5,1.27);
      windows(g,x,51.408,2,1.067,.912,-.508,false);
      dark(g).box(x,52.042,-1.271,1.56,.11,1.86);
    }
  }
  stone(g).box(7.52,42.887,.19,15.04,.17,.228);
  dark(g).box(7.52,50.17,.18,15.04,.145,.28);
  g.pop();
  add(g,-571.7,0,646.2,angle).name='hesler_north';
}
