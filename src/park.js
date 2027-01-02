// World's Fair Park. All heights are relative to the river.
import { Geo, rng } from './common.js';
import { offBed } from './railBeds.js';
import { PAVED } from './pavedShrubs.js';
export const SITE = [-254,101];
const X=-253.15, Z=101.62, R=19.35, base=15.36;
const at=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];
const stone='#9c8876', cap='#c1b5a3', silver='#acb2b1';

// One lower stair across the south end, then a landing and an upper
// flight curving toward the convention center. Shared by mesh and walk.
function flights(draw) {
  for (let i=0;i<20;i++) {
    const step=k=>-10.55+k*.436+(k>=10?.93:0);
    const left=i===10?step(i)-.93:step(i);
    const right=i===9?step(i+1)-.93:step(i+1);
    const point=(x,v,y)=>[x,y,18.85+v*10.6];
    if(i===10) draw((v,y)=>point(left,v,y),(v,y)=>point(step(i),v,y),16.92,16.92,10.6);
    draw((v,y)=>point(step(i),v,y),(v,y)=>point(right,v,y),base+i*.156,base+(i+1)*.156,10.6);
  }
  const edge=(i,v,y)=>at(.962-i*.023,R+v*4.3,y);
  for(let i=0;i<32;i++) draw((v,y)=>edge(i,v,y),(v,y)=>edge(i+1,v,y),
    18.48+i*.16,18.48+(i+1)*.16,4.3);
}

export function courtWalk() {
  const decks=[], fences=[];
  const world=([x,y,z])=>[X+x,y,Z+z];
  flights((a,b,lo,hi,w)=>{
    decks.push([...world(a(.5,lo)),...world(b(.5,hi)),w]);
    for(const v of [0,1]) {
      const [x,,z]=world(a(v,lo)),[u,,q]=world(b(v,hi));
      fences.push([x,z,u,q,15,hi-14]);
    }
  });
  decks.push([X-.94,18.48,Z+23.65,X+13.6,18.48,Z+23.65,11.6]);
  decks.push([X+12,18.48,Z+23.65,X+12,18.48,Z+16.96,4.2]);
  for(let k=0;k<6;k++) {
    const [x,,z]=at(.108+k*Math.PI/3,15.5,0);
    fences.push([X+x-.68,Z+z,X+x+.68,Z+z,15,1.28]);
  }
  return [decks,fences];
}

export function court(W,add) {
  const G=new Geo(), random=rng(1982);
  const ground=(x,z)=>W.groundAt(X+x,Z+z);
  // Paving, expansion joints and the darker concentric aggregate bands.
  for(let i=0;i<144;i++) {
    const t=i*Math.PI/72, u=(i+1)*Math.PI/72;
    const p=(angle,r,dy=0)=>{
      const [x,,z]=at(angle,r,0);
      return [x,Math.max(base,ground(x,z)+.057)+dy,z];
    };
    G.set('#aca399',.9,0,0,15).tri([0,base,0],p(u,5),p(t,5));
    for(const r of [5,8,11,14,17]) {
      const q=r===17?19.4:r+3;
      G.set(i%3?'#b3aaa1':'#b1a89e',.92,0,0,15).quad(p(t,r),p(u,r),p(u,q),p(t,q));
      const w=r===17?.26:.024;
      G.set('#776e65',.94).quad(p(t,r,.009),p(u,r,.009),p(u,r+w,.009),p(t,r+w,.009));
      if(i%4===0) G.bar(p(t,r,.009),p(t,q,.009),.013,4,1,true);
    }
    G.set('#968d82',.94).quad(p(t,19.4),p(u,19.4),at(u,19.4,14.78),at(t,19.4,14.78));
  }
  // A low, level plaza behind the first flight.
  G.set('#ac9e90',.91,0,0,15).box(6.36,16.65,24.14,14.59,3.66,10.65);
  for(let i=0;i<50;i++) {
    const a=.226+i*(1.619-.226)/50,b=.226+(i+1)*(1.619-.226)/50;
    const h=a<.962?18.47:18.48;
    const point=(t,y)=>at(t,R,y);
    const rear=(t,y)=>at(t,Math.min(24,25/Math.sin(t)),y);
    G.set(stone,.88,0,0,15).quad(point(a,14.9),point(b,14.9),point(b,h),point(a,h));
    G.set('#ac9e90',.92).quad(point(a,h),point(b,h),rear(b,h),rear(a,h));
    if(a>=.962) {
      G.set(stone).quad(point(a,h),point(b,h),point(b,h+.86),point(a,h+.86));
      G.set(cap).bar(point(a,h+.86),point(b,h+.86),.13,4,1,true);
    }
  }
  // Return at the top of the upper stair.
  G.set(stone,.88,0,0,15).box(21.35,19.39,2.96,4.75,8.38,4.72);
  flights((a,b,lo,hi,w)=>{
    G.set('#ab9e91',.92,0,0,15).quad(a(0,hi),a(1,hi),b(1,hi),b(0,hi));
    if(hi>lo) G.quad(a(0,lo),a(1,lo),a(1,hi),a(0,hi));
    G.set('#c7bba6').bar(a(0,hi),a(1,hi),.022,4,1,true);
    for(const v of [0,1]) {
      const q=v+(v?1:-1)*.29/w;
      for(const side of [v,q]) G.set(stone,.9,0,0,15)
        .quad(a(side,14.88),b(side,14.88),b(side,hi+.77),a(side,lo+.77));
      G.set(cap).quad(a(v,lo+.77),a(q,lo+.77),b(q,hi+.77),b(v,hi+.77));
    }
    for(const v of w>5?[.25,.5,.75]:[.5]) {
      G.set(silver,.32,.57).bar(a(v,lo+1.09),b(v,hi+1.09),.038,6,1,true);
      if(Math.round((hi-base)/.16)%4===0) G.bar(a(v,hi),a(v,lo+1.09),.037,6);
    }
  });
  for(const z of [18.85,29.45]) {
    const sign=z<20?-1:1;
    G.set(stone).box(-10.55,15.64,z+sign*.145,.04,.98,.29);
  }
  // Planted pockets between the steel anchors and the paving.
  for(let i=0;i<6;i++) {
    const a=.108+i*Math.PI/3;
    G.push(0,0,0,0,-a);
    G.set('#403a2a').box(13.58,15.38,0,2.99,.085,2.88);
    for(let j=0;j<25;j++) {
      const x=12.24+random()*2.24,z=(random()-.5)*2.52;
      G.set(j%3?'#344625':'#47572f').sph(x,15.5,z,.31+random()*.23,8,5,.78);
    }
    G.pop();
  }
  for(const t of [2.28,2.46,2.64,2.82,3,3.18,3.36]) {
    const [x,,z]=at(t,17.76,0);
    G.push(x,base,z,0,-t);
    if(t===2.82) G.set('#807365').box(0,.32,0,.64,.64,1.1);
    else G.set('#948877').cyl(0,.32,0,.39,.64,24,1.15);
    G.set('#493e2a').cyl(0,.642,0,.31,.016,18);
    for(let j=0;j<8;j++) G.set(j%2?'#a27433':'#62703f').sph((random()-.5)*.42,.67,(random()-.5)*.43,.083,6,4);
    G.pop();
  }
  add(G,X,0,Z).name='sunsphere_plaza';
}
// round planters on the brick plaza on Summit Hill (built in places.js): x, z, radius
export const SUMMIT = [[26, -425, 2.1], [33.4, -429.3, 2.1], [36.9, -421.6, 1.9], [29.5, -418.1, 1.9]];
/** `all` keeps the shrubs that stand on paving, for pipeline/2n_shrubs.mjs. */
export function shrubs(W, edge, banks, all = false) {
  const out = [], y = (x, z) => W.groundAt(x, z);
  // Preserve the bank and Summit plantings when the court changes.
  const r = rng(70237083);
  const n0 = out.length; for (let i = 0; banks && i < 26000 && out.length - n0 < 2400; i++) { const x = -620 + r() * 560, z = -260 + r() * 640; if (Math.hypot(x - SITE[0], z - SITE[1]) < 26) continue; const s = Math.hypot(y(x + 2, z) - y(x - 2, z), y(x, z + 2) - y(x, z - 2)) / 4; if (s < .24 || s > 1.3) continue; const cl = Math.sin(x * .11 + Math.sin(z * .07) * 2) + Math.sin(z * .13 + x * .05); if (cl < -.1 || y(x, z) < 12.2 || W.surfAt(x, z) - y(x, z) > .8 || edge(x, z) < 2.2) continue; out.push([x, z, .8 + r() * r() * 1.5, null]); }
  // scrub above the rocks along the river
  const above = W.bankSeedSurface ?? W.surfAt, grade = W.bankSeedGround ?? y;
  const n1 = out.length; for (let i = 0; banks && i < 90000 && out.length - n1 < 1100; i++) { const x = -620 + r() * 1620, z = 200 + r() * 800, h = grade(x, z); if (h < 1.5 || h > 5.2) continue; const s = Math.hypot(grade(x + 2, z) - grade(x - 2, z), grade(x, z + 2) - grade(x, z - 2)) / 4; if (s < .2 || above(x, z) - h > .8 || edge(x, z) < 2.2 || Math.hypot(x - 313, z - 438) < 42 || Math.sin(x * .09 + z * .05) + Math.sin(z * .17 - x * .06) < -.5) continue; out.push([x, z, .7 + r() * r() * 1.6, null]); }
  // The inset shore below Henley leaves three candidates in water.
  // Move only those roots inland after the seeded pass.
  for (let i=n1; i<out.length; i++) {
    const [x,z] = out[i];
    if (x>161 && x<168 && z>884 && z<888 && y(x,z)<=.15) {
      for (let d=.5; d<=8; d+=.5) if (y(x,z+d)>.4) {
        out[i][1] = z+d;
        break;
      }
    }
  }
  for (const s of out) [s[0], s[1]] = offBed(W, s);
  // The slope says nothing about paving: see pipeline/2n_shrubs.mjs.
  if (all) return out;
  const kept = out.filter(([x, z]) => !PAVED.has(`${Math.round(x)},${Math.round(z)}`));
  // The number of riverside shrubs depends on the shoreline. Resume
  // the plaza's own sequence so a new bank cannot move its plantings.
  const plaza = banks ? rng(1889610237) : r;
  for (const [x, z, q] of SUMMIT) for (let k = 0; k < 5; k++) { const a = k * 1.4 + plaza(), d = k ? q * .55 : 0; kept.push([x + Math.cos(a) * d, z + Math.sin(a) * d, (k ? .55 : 1.1) + plaza() * .35, y(x, z) + .5]); }
  return kept;
}
