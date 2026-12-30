// The covered slips at Volunteer Landing. Preserve the footprint and
// open sides. The small hipped roof east of the slips is separate.
export function marinaCanopy([[p],,,[style],seed]) {
  return seed===554 && style===8 && p[0]===7474 && p[1]===2495;
}

export function marinaRoofLevels(W) {
  slipLevels(W);
  const part = W.city.parts.find(marinaCanopy);
  if (!part || part[2]!==51 || part[6]) return;
  const angle = Math.atan2(30.6,14.2), s = Math.sin(angle), c = Math.cos(angle);
  // Keep the existing 60 cm canopy section below the new eaves.
  part[1] = 36;
  part[2] = 42;
  part[6] = 11;
  part[7] = [1,angle*180/Math.PI,0,...part[5]];
  // Match the ordinary gable in city.js, including its 42 cm overhang.
  const half = (23*s+10.6*c)/2, length = Math.hypot(30.6,14.2)/2+Math.abs(23*c-10.6*s)/2;
  for (let z=249; z<=291; z+=2) for (let x=723; x<=763; x+=2) {
    const u = Math.abs((x-743)*s-(z-270.1)*c);
    const v = Math.abs((x-743)*c+(z-270.1)*s);
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (u<=half+.42 && v<=length+.42) W.surf[k] = 5.3-1.1*u/half;
    // Six cells from the old flat lid extend beyond the new roof.
    else if (u<half+1.5 && v<length+1.5 && Math.abs(W.surf[k]-5.09)<.005)
      W.surf[k] = W.groundAt(x,z);
  }
}

// Upstream slip roofs. Each riverward eave steps in at the
// connector, as in both aerials. See references/landing.md.
const west={x:815.2,z:216.9,angle:Math.atan2(38.5,75.8),seed:397,
  start:.13,step:36.5,end:85.7,near:.4,far:[26.18,23.5],
  peak:7.08,axis:13.206,skew:-.0014,inward:.09,outward:.089};
const east={x:896,z:175.4,angle:Math.atan2(83.7,113.8),seed:340,
  start:-.78,step:34.2,end:140.97,near:.57,far:[23.55,26.35],
  peak:7.07,axis:13.474,skew:-.00252,inward:.0924,outward:.0857};
const spans=[west,east];
function world(r,u,y,v) {
  const c=Math.cos(r.angle), s=Math.sin(r.angle);
  return [r.x+c*u+s*v,y,r.z-s*u+c*v];
}
function outline(r) {
  return [[r.start,r.near],[r.end,r.near],[r.end,r.far[1]],
    [r.step,r.far[1]],[r.step,r.far[0]],[r.start,r.far[0]]].flatMap(([u,v])=>{
      const [x,,z]=world(r,u,0,v);
      return [Math.round(10*x),Math.round(10*z)];
    });
}
const ridge=(r,u)=>r.axis+r.skew*u;
const top=(r,u,v)=>r.peak+Math.min((v-ridge(r,u))*r.inward,(ridge(r,u)-v)*r.outward);
// The surveyed deck is 0.57–0.64 m above the 2016 water.
// Keep the same freeboard over the model's +0.15 m river.
const decks=[[-6.85,1.86,.72,4,.72],[-1.47,4,.22,22.3,.79]];
const beams=[1.21,2.47,3.66];
const supports=[[-5.62,2],[-5.62,3.7],[.54,2],[.54,3.7]];
export function slipWalk() {
  const floors=decks.map(([a,b,p,q,y])=>
    [...world(east,(a+p)/2,y,b),...world(east,(a+p)/2,y,q),p-a]);
  const walls=[];
  for (const [u,v] of supports) {
    const [x,,z]=world(east,u-.083,0,v), [p,,q]=world(east,u+.083,0,v);
    walls.push([x,z,p,q,.72,5]);
  }
  return [floors,walls];
}

function slipLevels(W) {
  for (const r of spans) {
    const part=W.city.parts.find(([[ring],,,[kind],seed])=>kind===8 && seed===r.seed &&
      ring[0]===r.x*10 && ring[1]===r.z*10);
    if (!part) continue;
    part[0]=[outline(r)];
    part[1]=53;
    part[2]=59;
    part[6]=12;
    part[7]=[1,180-r.angle*180/Math.PI,0,...part[5]];
    const c=Math.cos(r.angle), s=Math.sin(r.angle);
    const [x0,z0,x1,z1]=r===west ? [813,175,905,243] : [889,89,1023,201];
    for (let x=x0;x<=x1;x+=2) {
      for (let z=z0;z<=z1;z+=2) {
        const u=(x-r.x)*c-(z-r.z)*s, v=(x-r.x)*s+(z-r.z)*c;
        const k=(z+1023)/2*1024+(x+1023)/2;
        if (u>=r.start && u<=r.end && v>=r.near && v<=r.far[u>r.step ? 1 : 0]) {
          W.surf[k]=top(r,u,v);
          continue;
        }
        // Drop the old rectangular western overhang and the eastern flat lid.
        if (u>=-1.3 && u<=r.end+1.5 && v>=-1.4 && v<=26.5 &&
            W.surf[k]>=5.95 && W.surf[k]<=7.08) W.surf[k]=W.groundAt(x,z);
        if (r!==east || u<decks[0][0] || u>=r.start) continue;
        for (const [a,b,p,q,h] of decks)
          if (u>=a && u<=p && v>=b && v<=q) W.surf[k]=Math.max(h,W.surf[k]);
        for (const w of beams) if (u>=-6.28 && Math.abs(v-w)<=.108)
          W.surf[k]=Math.max(W.surf[k],5.72+.108-Math.abs(v-w));
      }
    }
  }
}

export function slipRoof(g,[[ring],,,[kind],seed]) {
  if (kind!==8) return false;
  const r=spans.find(s=>s.seed===seed);
  if (!r) return false;
  const plan=outline(r);
  if (ring[0]!==plan[0] || ring[1]!==plan[1]) return false;
  g.push(r.x,0,r.z,0,r.angle);
  const end=(u,v)=>[u,top(r,u,v),v];
  const low=([u,y,v])=>[u,y-.19,v];
  const side=(a,b)=>g.set('#77918b',.63).quad(a,low(a),low(b),b);
  const color=r===east?'#96b3ac':'#91aea5';
  for (const [i,[a,b]] of [[r.start,r.step],[r.step,r.end]].entries()) {
    const front=r.near, back=r.far[i];
    const A=end(a,front), B=end(a,ridge(r,a)), C=end(a,back);
    const D=end(b,back), E=end(b,ridge(r,b)), F=end(b,front);
    g.set(color,.57,.1).quad(A,B,E,F).quad(B,C,D,E);
    g.set('#b3b6ab',.73).quad(low(A),low(F),low(E),low(B))
      .quad(low(B),low(E),low(D),low(C));
    side(F,A); side(C,D);
    if (!i) { side(A,B); side(B,C); }
    else { side(D,E); side(E,F); }
    // Keep clear of the short dock beside the western end of the east roof.
    const count=Math.round((b-a)/6.5);
    for (const v of [front+.5,back-.5]) {
      const left=a+(i ? .45 : 1.32), right=b-.45;
      const beam=u=>[u,top(r,u,v)-.32,v];
      g.set('#979c94',.7,.24).bar(beam(left),beam(right),.17,6);
      for (let j=0;j<=count;j++) {
        const u=left+(right-left)*j/count, y=beam(u)[1];
        g.box(u,(y-.6)/2,v,.22,y+.6,.22);
      }
    }
  }
  side(end(r.step,r.far[0]),end(r.step,r.far[1]));
  if (r===east) {
    for (const [a,b,p,q,h] of decks) {
      g.set('#dad7c8',.86).box((a+p)/2,h-.16,(b+q)/2,p-a,.32,q-b);
      g.set('#584e44',.84).box((a+p)/2,h-.59,(b+q)/2,p-a-.15,.55,q-b-.14);
    }
    g.set('#e4e2d5',.69);
    for (const v of beams) g.bar([-6.28,5.72,v],[.54,5.72,v],.108);
    for (const u of [-4.12,-2.23]) {
      g.bar([u,4.95,1.2],[u,4.95,3.66],.088);
      for (const v of [1.21,3.66]) g.bar([u,4.95,v],[u,5.72,v],.077);
    }
    for (const u of [-5.62,.54]) g.bar([u,5.72,1.17],[u,5.72,3.7],.11);
    for (const [u,v] of supports) g.bar([u,.72,v],[u,5.72,v],.083);
  }
  g.pop();
  return true;
}
