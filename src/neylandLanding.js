// The pavilion between the long floating docks below Neyland Drive.
// Local u follows the bank upstream. v increases towards the river.
// See references/riverfront/north-bank.md for survey heights and seasonal water level.
const yaw = .624, c = Math.cos(yaw), s = Math.sin(yaw);
const at = (u,h,v) => [15+c*u+s*v,h,612-s*u+c*v];
const high = 2.91, low = .85, floating = 1.05;
// Metal aprons just above the timber at the shore ends of both floats.
// The two post rows start beyond the aprons, leaving both entries clear.
const joints = [
  [10.65,631, -50.95,699.25,2.60,2.12],
  [32.3,614.6, 103,566.4,2.72,2.94]
];
export const pavilionPier = r => r.length===8 &&
  (r[0]===-500&&r[1]===7001||r[0]===1022&&r[1]===5653);
const center = [-1.31,.1], turn = .036;
const roof = (u,v) => [center[0]+u*Math.cos(turn)+v*Math.sin(turn),
  center[1]-u*Math.sin(turn)+v*Math.cos(turn)];
const columns = [-2.56,2.56].flatMap(u => [-2.56,2.56].map(v=>roof(u,v)));
const lights = [[4.71,-6.6],[-6.16,4.12],[4.4,3.75]];
// Start and end (u, height, v), then width. Both side walks land on
// a common lower platform. The outer gangways meet the two mapped piers.
const paths = [
  [-1.4,high,-8.6, -1.4,high,4.75, 12.9],
  [-9,high,-8.6, -9,2.8,-.36, 2.3],
  [-9,2.8,-.36, -9,low,2.94, 2.3],
  [-9,low,2.94, -9,low,4.75, 2.3],
  [27,3.04,-5.25, 7.35,1.35,-5.25, 2.3],
  [6.2,1.35,-6.4, 6.2,1.35,-4.1, 2.3],
  [6.2,1.35,-4.1, 6.2,low,2.52, 2.3],
  [6.2,low,2.52, 6.2,low,4.75, 2.3],
  [16.03,3.04,-8.6,16.03,2.97,-6.4,21.96],
  [-10.15,low,6.1, 7.35,low,6.1, 2.7],
  [-9.11,low,6.53, -15.04,1.13,13.43, 2.22],
  [6.3,low,6.53, 13.56,1.13,12.86, 2.22]
];
const rails = [
  [-7.85,high,-5.9, -7.85,high,4.75],
  [5.05,high,-6.4, 5.05,high,4.75],
  [-7.85,high,4.75, 5.05,high,4.75],
  [-10.15,high,-6, -10.15,2.8,-.36],
  [-10.15,2.8,-.36, -10.15,low,2.94],
  [-10.15,low,2.94, -10.15,low,4.75],
  [5.05,2.95,-6.4, 26.9,3.02,-6.4],
  [27,3.04,-4.1, 7.35,1.35,-4.1],
  [7.35,1.35,-4.1, 7.35,low,2.52],
  [7.35,low,2.52, 7.35,low,4.75],
  [-10.15,low,4.75, -10.15,low,6.04],
  [7.35,low,4.75, 7.35,low,5.97],
  [-8.54,low,7.45, 5.65,low,7.45]
];
for (const [u,h,v,x,k,z,w] of paths.slice(-2)) {
  const d = .5*w/Math.hypot(x-u,z-v);
  for (const sign of [-1,1]) {
    const a=sign*d*(z-v), b=sign*d*(u-x);
    rails.push([u+a,h,v+b,x+a,k,z+b]);
  }
}

export function pavilionWalk() {
  const decks = paths.map(([u,h,v,x,k,z,w])=>[...at(u,h,v),...at(x,k,z),w]);
  for (const [x,z,a,b,w,n] of joints) {
    const d=n/Math.hypot(a-x,b-z), u=x+d*(a-x), v=z+d*(b-z);
    decks.push([x,1.12,z,u,1.12,v,w],[u,floating,v,a,floating,b,w]);
  }
  const walls = [];
  for (const [u,h,v,x,k,z] of rails) {
    const n = Math.max(1,Math.ceil(Math.abs(h-k)/.32));
    const point = i => {
      const [a,,b] = at(u+(x-u)*i/n,0,v+(z-v)*i/n);
      return [a,b];
    };
    for (let i=0;i<n;i++) walls.push([...point(i),...point(i+1),h+(k-h)*(k<h?i+1:i)/n,1.06+Math.abs(h-k)/n]);
  }
  for (const [u,v] of [...columns,...lights]) {
    const [x,,z]=at(u,0,v);
    walls.push([x-.1,z,x+.1,z,high,3.2]);
  }
  return [decks,walls];
}

export function neylandLanding(g) {
  for (const [x,z,a,b,w,n] of joints) {
    g.push(x,0,z,0,Math.atan2(a-x,b-z));
    g.set('#b4b6af',.72).box(0,1.08,n/2-.22,w,.08,n+.44);
    g.pop();
  }
  g.push(15,0,612,0,yaw);
  for (const [i,[u,h,v,x,k,z,w]] of paths.entries()) {
    const d=Math.hypot(x-u,z-v), a=Math.atan2(x-u,z-v);
    const pitch=Math.atan2(h-k,d), depth=i===0 ? .46 : .24;
    if (i===2) {
      for (let j=0;j<11;j++) {
        const y=h+(k-h)*(j+1)/11;
        g.set('#aca38f',.9).box(u,y-.17,v+(j+.5)*.3,w,.34,.30);
      }
      continue;
    }
    g.push((x+u)/2,(k+h)/2,(z+v)/2,0,a);
    g.set(i>=paths.length-2?'#bcc4c1':'#baae98',.84)
      .box(0,-depth/2/Math.cos(pitch),0,w,depth,Math.hypot(d,h-k),pitch);
    if (i>=paths.length-2) {
      for (const side of [-1,1]) g.set('#d1d7d0',.6,.22)
        .box(side*(w/2-.08),.025,0,.16,.12,d-.12,pitch);
    }
    g.pop();
  }
  // A solid apron backs the high walk and the accessible ramp to the east.
  g.set('#8d8579',.88).box(16,1.43,-7.5,21.92,2.8,2.03);
  for (const v of [-6.32,-4.18])
    g.quad([7.35,0,v],[27,0,v],[27,2.91,v],[7.35,1.19,v]);
  g.box(6.2,.58,-5.25,2.28,1.16,2.21);
  // Foundations under the fixed terrace, floats under the lower walkway.
  g.set('#8a8278',.91).box(-1.4,1.31,-1.91,12.82,2.32,13.21);
  g.set('#413f3a',.87).box(-1.4,.34,6.1,17.26,.56,2.35);
  for (const [u,h,v,x,k,z] of rails) {
    const n=Math.ceil(Math.hypot(x-u,z-v)/1.8);
    g.set('#777e78',.55,.28);
    for (let i=0;i<=n;i++) {
      const t=i/n;
      g.cyl(u+(x-u)*t,h+(k-h)*t+.51,v+(z-v)*t,.046,1.1,7);
    }
    for (const dh of [.33,.7,1.06]) g.bar([u,h+dh,v],[x,k+dh,z],dh===1.06?.055:.024);
  }
  for (const [u,v] of lights) {
    g.set('#414849',.55,.4).cyl(u,5.02,v,.076,4.24,9).cyl(u,3.31,v,.155,.8,9);
    g.set('#ebe5d7',.46).cyl(u,7.36,v,.19,.46,8,.28);
    g.set('#414849',.55,.4).cyl(u,7.66,v,.33,.16,8,.06);
  }
  for (const [u,v] of columns) {
    g.set('#a19684',.9).box(u,4.62,v,.34,3.48,.34,0,turn);
    g.set('#cec3af',.86).box(u,3.21,v,.52,.6,.52,0,turn);
  }
  g.push(center[0],0,center[1],0,turn);
  const eave=3.13, tip=8.57, edge=tip-.813*eave;
  for (let i=0;i<4;i++) {
    g.push(0,0,0,0,i*Math.PI/2);
    g.set('#74a094',.69,.17).tri([-eave,edge,eave],[eave,edge,eave],[0,tip,0]);
    g.set('#51766f',.58,.21).box(0,edge-.08,eave,2*eave,.17,.12)
      .bar([0,tip,0],[eave,edge,eave],.05);
    for(let j=-5;j<=5;j++) {
      const u=j*.52, d=Math.max(.08,Math.abs(u));
      g.bar([u,edge,eave],[u,tip-.813*d,d],.018);
    }
    g.set('#887660',.86).box(0,6.11,2.56,5.4,.22,.24);
    g.pop();
  }
  g.pop().pop();
}

// Below the landing the old bank followed the ends of the dock ramps
// instead of the water. Lower the 4 m vertices under the walkways and
// feather into the original slope beyond the two exposed edges.
export function pavilionBank(W,half,cells,tri) {
  const seed = W.bankSeedGround, top = W.bankSeedSurface;
  const heights = new Float32Array(21*21), levels = new Float32Array(40*40);
  for (let j=0;j<21;j++) for (let i=0;i<21;i++)
    heights[j*21+i] = W.groundAt(-24+4*i,568+4*j);
  for (let j=0;j<40;j++) for (let i=0;i<40;i++)
    levels[j*40+i] = W.surfAt(-23+2*i,569+2*j);
  W.bankSeedGround = (x,z) => x>=-24&&x<56&&z>=568&&z<648 ?
    tri(heights,21,(x+24)/4,(z-568)/4) : seed(x,z);
  W.bankSeedSurface = (x,z) => x>=-24&&x<56&&z>=568&&z<648 ?
    levels[((z-568)>>1)*40+((x+24)>>1)] : top(x,z);
  const changed = new Set();
  for (let z=580;z<644;z+=4) for (let x=-20;x<48;x+=4) {
    const u=(x-15)*c-(z-612)*s, v=(x-15)*s+(z-612)*c;
    if (v<-8.5 || v>16 || u<-40 || u>32) continue;
    const k=(z+half)/4*513+(x+half)/4;
    const fade=Math.min(1,(u+40)/10,(32-u)/8);
    // Ground returns put the waterline about 1 m inland of v=0 at
    // u=-20. The bank turns outwards as it runs downstream.
    const bend=Math.max(0,-20-u)*.095;
    const level=u>1 ? Math.min(2.82,-.8-.53*(v+2)) : Math.min(2.81,-.6+bend-.62*v);
    // Three grid corners can otherwise poke through the slab, particularly
    // at the hairpin where the low walk runs beside the higher path.
    const cap=x===16&&z===604 ? 1 : x===20&&z===600 ? 1.47 :
      x===8&&z===608 ? 2.78 : Infinity;
    const cut=Math.min(0,Math.min(cap,Math.max(-2,level))-W.ground[k]);
    if (!cut) continue;
    W.ground[k]+=cut*fade;
    for (const a of [x-2,x+2]) for (const b of [z-2,z+2]) changed.add(W.cell(a,b));
  }
  for (const k of changed) {
    const x=(k%512)*4-half+2,z=Math.floor(k/512)*4-half+2;
    cells.add(k);
    W.navH[k]=W.groundAt(x,z);
    for(const a of [x-1,x+1]) for(const b of [z-1,z+1])
      W.surf[(b+half>>1)*1024+(a+half>>1)]=W.groundAt(a,b);
  }
  for(let x=-5;x<45;x+=2) for(let z=585;z<635;z+=2) {
    const y=pavilionHeight(x,z);
    if(y===undefined) continue;
    const u=(x-15)*c-(z-612)*s-center[0], v=(x-15)*s+(z-612)*c-center[1];
    const d=Math.max(Math.abs(u*Math.cos(turn)-v*Math.sin(turn)),Math.abs(u*Math.sin(turn)+v*Math.cos(turn)));
    W.surf[(z+half>>1)*1024+(x+half>>1)]=d<=3.13 ? 8.57-.813*d : Math.max(y,W.groundAt(x,z));
  }
}

export function pavilionHeight(x,z) {
  if (x < -53 || x>105 || z<564 || z>702) return;
  for (const [a,b,p,q,w,n] of joints) {
    const dx=p-a,dz=q-b,len=Math.hypot(dx,dz);
    const t=((x-a)*dx+(z-b)*dz)/len;
    if (t>=0 && t<=len && Math.abs((x-a)*dz-(z-b)*dx)<=.5*w*len)
      return t<n ? 1.12 : floating;
  }
  if (x<0 || x>41 || z<588 || z>634) return;
  const u=(x-15)*c-(z-612)*s, v=(x-15)*s+(z-612)*c;
  for (const [a,h,b,p,k,q,w] of paths) {
    const dx=p-a,dz=q-b,len=dx*dx+dz*dz;
    const t=((u-a)*dx+(v-b)*dz)/len;
    if (t>=0 && t<=1 && Math.abs((u-a)*dz-(v-b)*dx)<=.5*w*Math.sqrt(len)) return h+(k-h)*t;
  }
}
